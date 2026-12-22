/**
 * RoamRoute — Consent-Gated Analytics, UTM Attribution & Outbound Affiliate Click Tracker (Sprint 2)
 * --------------------------------------------------------------------------------------------------
 * Guarantees:
 * - When requireConsent !== false (default), zero network requests, zero cookies,
 *   and zero localStorage writes happen before Analytics consent.
 * - Supports Umami Cloud ("umami"), GoatCounter ("goatcounter"), and GA4 ("ga4").
 * - Captures utm_source / utm_medium / utm_campaign / utm_content / utm_term in sessionStorage
 *   and propagates sanitized source/content prefixes into outbound affiliate SubIDs
 *   (data-resolved-subid + Travelpayouts tpo.lv / tp.media sub_id + Stay22 campaign)
 *   without breaking links or double-encoding query parameters.
 */
(function () {
  "use strict";

  var cfg = window.ROAMROUTE_ANALYTICS_CONFIG || { provider: "none", requireConsent: true };
  var UTM_SESSION_KEY = "roamroute_utm_v1";
  var UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
  var SOURCE_PREFIX_MAP = {
    x: "x",
    twitter: "x",
    tiktok: "tt",
    pinterest: "pin",
    medium: "med",
    youtube: "yt",
  };

  var enabled = false;
  var externalLoaded = false;
  var pageViewSent = false;
  var clickListenerAttached = false;
  var bufferedEvents = [];
  var pendingProviderEvents = [];

  function sanitizeToken(val, maxLen) {
    if (!val) return "";
    var clean = String(val)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
    return maxLen ? clean.slice(0, maxLen) : clean;
  }

  function sanitizeSubId(val) {
    if (!val) return "";
    return String(val)
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^[-_]+|[-_]+$/g, "")
      .slice(0, 96);
  }

  function readSessionUtms() {
    try {
      var raw = window.sessionStorage ? window.sessionStorage.getItem(UTM_SESSION_KEY) : null;
      if (!raw) return {};
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function captureUtmParams() {
    var incoming = {};
    var hasIncoming = false;
    try {
      var sp = new URLSearchParams(window.location.search || "");
      for (var i = 0; i < UTM_KEYS.length; i++) {
        var k = UTM_KEYS[i];
        var v = sp.get(k);
        if (v) {
          var clean = sanitizeToken(v, 48);
          if (clean) {
            incoming[k] = clean;
            hasIncoming = true;
          }
        }
      }
    } catch (e) {}

    if (hasIncoming) {
      try {
        if (window.sessionStorage) {
          window.sessionStorage.setItem(UTM_SESSION_KEY, JSON.stringify(incoming));
        }
      } catch (e) {}
      return incoming;
    }
    return readSessionUtms();
  }

  function getAttributionPrefix(utm) {
    if (!utm || !utm.utm_source) return "";
    var src = sanitizeToken(utm.utm_source, 16);
    if (!src) return "";
    var shortSrc = SOURCE_PREFIX_MAP[src] || src.slice(0, 12);
    var detail = sanitizeToken(utm.utm_content || utm.utm_campaign || "", 24);
    var prefix = detail ? shortSrc + "-" + detail : shortSrc;
    return prefix.slice(0, 36);
  }

  function decorateLinkElement(el, prefix) {
    if (!el || !el.getAttribute) return;
    var baseSubId = el.getAttribute("data-base-subid");
    if (!baseSubId) {
      baseSubId =
        el.getAttribute("data-resolved-subid") ||
        el.getAttribute("data-aff-subid") ||
        [
          el.getAttribute("data-aff-dest") || "site",
          el.getAttribute("data-aff-placement") || "inline",
          el.getAttribute("data-aff-brand") || "aff",
        ].join("_");
      baseSubId = sanitizeSubId(baseSubId);
      if (baseSubId) el.setAttribute("data-base-subid", baseSubId);
    }

    var finalSubId = prefix
      ? sanitizeSubId(prefix + "_" + baseSubId)
      : sanitizeSubId(baseSubId);

    if (finalSubId) {
      el.setAttribute("data-resolved-subid", finalSubId);
    }

    var href = el.getAttribute("href") || "";
    if (!href || !/^https?:\/\//i.test(href) || !finalSubId) return;

    try {
      var u = new URL(href);
      var host = u.hostname.toLowerCase();
      var isTpMedia = host === "tp.media" || host.slice(-9) === ".tp.media";
      var isTpoLv = host === "tpo.lv" || host.slice(-7) === ".tpo.lv";
      var isStay22 = host === "stay22.com" || host.slice(-11) === ".stay22.com";
      var hasSubIdParam = u.searchParams.has("sub_id") || u.searchParams.has("subid");

      if (isTpMedia) {
        var paramKey = u.searchParams.has("subid") && !u.searchParams.has("sub_id") ? "subid" : "sub_id";
        u.searchParams.set(paramKey, finalSubId);
        el.setAttribute("href", u.toString());
      } else if (isTpoLv && (prefix || hasSubIdParam)) {
        var tpoKey = u.searchParams.has("subid") && !u.searchParams.has("sub_id") ? "subid" : "sub_id";
        u.searchParams.set(tpoKey, finalSubId);
        el.setAttribute("href", u.toString());
      } else if (isStay22 && prefix) {
        u.searchParams.set("campaign", finalSubId);
        el.setAttribute("href", u.toString());
      } else if (hasSubIdParam && prefix) {
        var existingKey = u.searchParams.has("sub_id") ? "sub_id" : "subid";
        u.searchParams.set(existingKey, finalSubId);
        el.setAttribute("href", u.toString());
      }
    } catch (e) {}
  }

  function decorateAffiliateLinks() {
    var utm = captureUtmParams();
    var prefix = getAttributionPrefix(utm);
    var links = document.querySelectorAll("a[data-aff-brand]");
    for (var i = 0; i < links.length; i++) {
      decorateLinkElement(links[i], prefix);
    }
  }

  function dispatchToProvider(eventName, params) {
    if (cfg.provider === "ga4") {
      if (typeof window.gtag === "function") {
        window.gtag("event", eventName, params);
        return true;
      }
      return false;
    }

    if (cfg.provider === "umami") {
      if (window.umami && typeof window.umami.track === "function") {
        if (eventName === "page_view") {
          window.umami.track();
        } else {
          window.umami.track(eventName, params);
        }
        return true;
      }
      return false;
    }

    if (cfg.provider === "goatcounter") {
      if (window.goatcounter && typeof window.goatcounter.count === "function") {
        if (eventName === "page_view") {
          window.goatcounter.count({
            path: params.page_path || window.location.pathname,
            title: params.page_title || document.title,
            referrer: params.referrer && params.referrer !== "(direct)" ? params.referrer : "",
            event: false,
          });
        } else if (eventName === "affiliate_click") {
          var subid = sanitizeSubId(params.aff_subid || params.aff_brand || "unknown");
          window.goatcounter.count({
            path: "click/" + subid,
            title: (params.aff_brand || "aff") + " | " + (params.aff_placement || "inline"),
            event: true,
          });
        } else {
          window.goatcounter.count({
            path: "event/" + sanitizeToken(eventName, 48),
            title: eventName,
            event: true,
          });
        }
        return true;
      }
      return false;
    }

    return true;
  }

  function flushPendingProviderEvents() {
    if (!pendingProviderEvents.length) return;
    var remaining = [];
    for (var i = 0; i < pendingProviderEvents.length; i++) {
      var item = pendingProviderEvents[i];
      if (!dispatchToProvider(item.event, item.params)) {
        remaining.push(item);
      }
    }
    pendingProviderEvents = remaining;
  }

  function loadExternalProvider() {
    if (externalLoaded) return;
    if (cfg.provider === "ga4" && cfg.ga4MeasurementId && /^G-[A-Z0-9]+$/i.test(cfg.ga4MeasurementId)) {
      externalLoaded = true;
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag("js", new Date());
      window.gtag("config", cfg.ga4MeasurementId, {
        anonymize_ip: true,
        send_page_view: false,
      });
      var s = document.createElement("script");
      s.async = true;
      s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(cfg.ga4MeasurementId);
      s.addEventListener("load", flushPendingProviderEvents);
      document.head.appendChild(s);
    } else if (cfg.provider === "umami" && cfg.umamiWebsiteId && cfg.umamiWebsiteId.indexOf("REPLACE_") !== 0) {
      externalLoaded = true;
      var u = document.createElement("script");
      u.defer = true;
      u.src = cfg.umamiScriptUrl || "https://cloud.umami.is/script.js";
      u.setAttribute("data-website-id", cfg.umamiWebsiteId);
      u.setAttribute("data-auto-track", "false");
      u.addEventListener("load", flushPendingProviderEvents);
      document.head.appendChild(u);
    } else if (
      cfg.provider === "goatcounter" &&
      cfg.goatcounterSiteCode &&
      cfg.goatcounterSiteCode.indexOf("REPLACE_") !== 0
    ) {
      externalLoaded = true;
      window.goatcounter = window.goatcounter || {};
      window.goatcounter.no_onload = true;
      var g = document.createElement("script");
      g.async = true;
      g.src = cfg.goatcounterScriptUrl || "https://gc.zgo.at/count.js";
      g.setAttribute(
        "data-goatcounter",
        "https://" + encodeURIComponent(cfg.goatcounterSiteCode) + ".goatcounter.com/count"
      );
      g.addEventListener("load", flushPendingProviderEvents);
      document.head.appendChild(g);
    }
  }

  function emit(eventName, eventParams) {
    if (!enabled) return;
    var payload = {
      event: eventName,
      timestamp: new Date().toISOString(),
      params: eventParams || {},
    };
    bufferedEvents.push(payload);

    if (!dispatchToProvider(eventName, payload.params)) {
      pendingProviderEvents.push(payload);
    }
  }

  function trackPageView() {
    if (!enabled || pageViewSent) return;
    pageViewSent = true;
    var utm = captureUtmParams();
    var p = {
      page_path: window.location.pathname,
      page_title: document.title,
      landing_page: window.location.pathname,
      referrer: document.referrer || "(direct)",
    };
    for (var k in utm) p[k] = utm[k];
    emit("page_view", p);
  }

  function attachClickTracking() {
    if (clickListenerAttached) return;
    clickListenerAttached = true;
    document.addEventListener("click", function (e) {
      var target = e.target && e.target.closest ? e.target.closest("a[data-aff-brand]") : null;
      if (!target) return;

      // Ensure UTM prefix is applied right before navigation without blocking default click
      var utm = captureUtmParams();
      decorateLinkElement(target, getAttributionPrefix(utm));

      if (!enabled) return;

      var href = target.getAttribute("href") || "";
      var linkDomain = "";
      try { linkDomain = new URL(href).hostname; } catch (err) {}

      var resolvedSubId = target.getAttribute("data-resolved-subid") || "";
      var p = {
        sub_id: resolvedSubId,
        aff_subid: resolvedSubId,
        aff_brand: target.getAttribute("data-aff-brand") || "",
        aff_dest: target.getAttribute("data-aff-dest") || "",
        aff_page: window.location.pathname,
        aff_placement: target.getAttribute("data-aff-placement-key") || target.getAttribute("data-aff-placement") || "inline",
        link_domain: linkDomain,
      };
      for (var k in utm) p[k] = utm[k];
      emit("affiliate_click", p);
    });
  }

  function enableAnalytics() {
    enabled = true;
    loadExternalProvider();
    attachClickTracking();
    trackPageView();
  }

  function syncConsent(record) {
    if (cfg.requireConsent === false) {
      enableAnalytics();
      return;
    }
    var allowed = Boolean(record && record.categories && record.categories.analytics);
    enabled = allowed;
    if (!allowed) return;
    enableAnalytics();
  }

  window.RoamRouteAnalytics = {
    syncConsent: syncConsent,
    isEnabled: function () { return enabled; },
    getBufferedEvents: function () { return bufferedEvents.slice(); },
    getSessionUtms: captureUtmParams,
    getAttributionPrefix: function () { return getAttributionPrefix(captureUtmParams()); },
    decorateAffiliateLinks: decorateAffiliateLinks,
    buildUtmUrl: function (baseUrl, opts) {
      var u = new URL(baseUrl);
      if (opts && opts.source) u.searchParams.set("utm_source", sanitizeToken(opts.source, 48));
      if (opts && opts.medium) u.searchParams.set("utm_medium", sanitizeToken(opts.medium, 48));
      if (opts && opts.campaign) u.searchParams.set("utm_campaign", sanitizeToken(opts.campaign, 48));
      if (opts && opts.content) u.searchParams.set("utm_content", sanitizeToken(opts.content, 48));
      return u.toString();
    },
  };

  window.addEventListener("roamroute:consent-updated", function (e) {
    syncConsent(e.detail);
  });

  document.addEventListener("DOMContentLoaded", function () {
    captureUtmParams();
    attachClickTracking();
    // Run after consent-and-affiliates.js hydrates base data-resolved-subid
    setTimeout(decorateAffiliateLinks, 0);
    if (cfg.requireConsent === false) {
      enableAnalytics();
    } else if (window.RoamRouteConsent && typeof window.RoamRouteConsent.getConsent === "function") {
      syncConsent(window.RoamRouteConsent.getConsent());
    }
  });
})();
