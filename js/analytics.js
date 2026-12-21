/**
 * RoamRoute — Consent-Gated Analytics & Outbound Affiliate Click Tracker (M006-T11)
 * ---------------------------------------------------------------------------------
 * Guarantees:
 * - Zero network requests, zero cookies, zero localStorage writes before Analytics consent.
 * - Tracks page_view, landing_page, and outbound affiliate_click with brand, destination,
 *   page, placement, resolved SubID, link domain, and UTM attribution parameters.
 */
(function () {
  "use strict";

  var cfg = window.ROAMROUTE_ANALYTICS_CONFIG || { provider: "none" };
  var enabled = false;
  var externalLoaded = false;
  var pageViewSent = false;
  var clickListenerAttached = false;
  var bufferedEvents = [];

  function parseUtmParams() {
    var params = {};
    try {
      var sp = new URLSearchParams(window.location.search || "");
      ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach(function (k) {
        var v = sp.get(k);
        if (v) params[k] = v;
      });
    } catch (e) {}
    return params;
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
      document.head.appendChild(s);
    } else if (cfg.provider === "umami" && cfg.umamiWebsiteId && cfg.umamiWebsiteId.indexOf("REPLACE_") !== 0) {
      externalLoaded = true;
      var u = document.createElement("script");
      u.defer = true;
      u.src = cfg.umamiScriptUrl || "https://cloud.umami.is/script.js";
      u.setAttribute("data-website-id", cfg.umamiWebsiteId);
      document.head.appendChild(u);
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

    if (cfg.provider === "ga4" && typeof window.gtag === "function") {
      window.gtag("event", eventName, payload.params);
    } else if (cfg.provider === "umami" && window.umami && typeof window.umami.track === "function") {
      window.umami.track(eventName, payload.params);
    }
  }

  function trackPageView() {
    if (!enabled || pageViewSent) return;
    pageViewSent = true;
    var utm = parseUtmParams();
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
      if (!enabled) return;
      var target = e.target && e.target.closest ? e.target.closest("a[data-aff-brand]") : null;
      if (!target) return;

      var href = target.getAttribute("href") || "";
      var linkDomain = "";
      try { linkDomain = new URL(href).hostname; } catch (err) {}

      var utm = parseUtmParams();
      var p = {
        aff_brand: target.getAttribute("data-aff-brand") || "",
        aff_dest: target.getAttribute("data-aff-dest") || "",
        aff_page: window.location.pathname,
        aff_placement: target.getAttribute("data-aff-placement-key") || target.getAttribute("data-aff-placement") || "inline",
        aff_subid: target.getAttribute("data-resolved-subid") || "",
        link_domain: linkDomain,
      };
      for (var k in utm) p[k] = utm[k];
      emit("affiliate_click", p);
    });
  }

  function syncConsent(record) {
    var allowed = Boolean(record && record.categories && record.categories.analytics);
    enabled = allowed;
    if (!allowed) return;
    loadExternalProvider();
    attachClickTracking();
    trackPageView();
  }

  window.RoamRouteAnalytics = {
    syncConsent: syncConsent,
    isEnabled: function () { return enabled; },
    getBufferedEvents: function () { return bufferedEvents.slice(); },
    buildUtmUrl: function (baseUrl, opts) {
      var u = new URL(baseUrl);
      if (opts && opts.source) u.searchParams.set("utm_source", opts.source);
      if (opts && opts.medium) u.searchParams.set("utm_medium", opts.medium);
      if (opts && opts.campaign) u.searchParams.set("utm_campaign", opts.campaign);
      if (opts && opts.content) u.searchParams.set("utm_content", opts.content);
      return u.toString();
    },
  };

  window.addEventListener("roamroute:consent-updated", function (e) {
    syncConsent(e.detail);
  });

  document.addEventListener("DOMContentLoaded", function () {
    if (window.RoamRouteConsent && typeof window.RoamRouteConsent.getConsent === "function") {
      syncConsent(window.RoamRouteConsent.getConsent());
    }
  });
})();
