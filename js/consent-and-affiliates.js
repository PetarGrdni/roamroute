/**
 * RoamRoute — Categorized GDPR/TDDDG Consent Manager & Direct Affiliate Hydrator
 * ------------------------------------------------------------------------------
 * Schema v2 (localStorage key: roamroute_cookie_consent_v2):
 *   { version: 2, timestamp: ISO8601, categories: { essential: true, analytics: bool, affiliate: bool } }
 *
 * Guarantees:
 * - 0 non-essential third-party scripts load before valid v2 consent.
 * - 0 localStorage writes happen before an explicit user choice.
 * - Analytics and Affiliate Monetization Scripts (Travelpayouts Drive & Stay22) are
 *   independently gated.
 * - Persistent Cookie Settings control in every footer allows viewing, updating, or
 *   withdrawing consent at any time.
 * - Direct verified tpo.lv links keep their exact URL intact without appending
 *   unsupported query parameters, while recording placement-specific data-resolved-subid.
 */
(function () {
  "use strict";

  var CONSENT_KEY = "roamroute_cookie_consent_v2";
  var LEGACY_CONSENT_KEY = "roamroute_cookie_consent_v1";
  var CONSENT_VERSION = 2;
  var cfg = window.ROAMROUTE_CONFIG || { brands: {}, travelpayouts: {}, stay22: {} };

  function buildSubId(el, brandCfg) {
    var channel = (el.getAttribute("data-aff-channel") || "site").toLowerCase();
    var dest = (el.getAttribute("data-aff-dest") || "home").toLowerCase();
    var vertical = (el.getAttribute("data-aff-vertical") || (brandCfg && brandCfg.vertical) || "gen").toLowerCase();
    var placement = (el.getAttribute("data-aff-placement") || "inline").toLowerCase();
    var code = (brandCfg && brandCfg.code) || "gen";
    return [channel, dest, vertical, placement, code]
      .join("_")
      .replace(/[^a-z0-9_-]/g, "");
  }

  function hydrateAffiliateLinks() {
    var links = document.querySelectorAll("a[data-aff-brand]");
    for (var i = 0; i < links.length; i++) {
      var el = links[i];
      var brandKey = el.getAttribute("data-aff-brand");
      var brandCfg = cfg.brands && cfg.brands[brandKey];
      if (!brandCfg) continue;

      if (brandCfg.status === "inactive") {
        continue;
      }

      if (brandCfg.status === "rejected_do_not_use") {
        if (brandCfg.fallbackBrand && cfg.brands[brandCfg.fallbackBrand] && cfg.brands[brandCfg.fallbackBrand].status === "active") {
          brandCfg = cfg.brands[brandCfg.fallbackBrand];
        } else {
          continue;
        }
      }

      var placementKey = el.getAttribute("data-aff-placement-key") || "";
      var placementCfg = brandCfg.placements && placementKey && brandCfg.placements[placementKey];
      var resolvedUrl = (placementCfg && placementCfg.url) || brandCfg.directAffiliateUrl || "";
      var resolvedSubId =
        el.getAttribute("data-aff-subid") ||
        (placementCfg && placementCfg.subId) ||
        buildSubId(el, brandCfg);

      if (resolvedUrl) {
        el.setAttribute("href", resolvedUrl);
        el.setAttribute("data-resolved-subid", resolvedSubId);
        el.setAttribute("rel", "sponsored nofollow noopener");
        el.setAttribute("target", "_blank");
        continue;
      }

      var customPath = el.getAttribute("data-aff-path") || "";
      try {
        var base = brandCfg.baseUrl;
        var targetUrl = customPath && /^https?:\/\//i.test(customPath)
          ? new URL(customPath)
          : new URL(customPath, base);

        var marker = cfg.travelpayouts && cfg.travelpayouts.markerId;
        if (marker && marker.indexOf("REPLACE_") !== 0 && targetUrl.hostname.indexOf("tp.media") !== -1) {
          targetUrl.searchParams.set("marker", marker);
        }
        if (brandCfg.appendSubIdToBaseUrl !== false) {
          targetUrl.searchParams.set(brandCfg.subIdParam || "sub_id", resolvedSubId);
        }
        el.setAttribute("href", targetUrl.toString());
        el.setAttribute("data-resolved-subid", resolvedSubId);
      } catch (e) {
        if (brandCfg.baseUrl) el.setAttribute("href", brandCfg.baseUrl);
      }

      el.setAttribute("rel", "sponsored nofollow noopener");
      el.setAttribute("target", "_blank");
    }
  }

  function loadAffiliateScripts() {
    if (window.__ROAMROUTE_AFFILIATE_SCRIPTS_LOADED__) return;
    window.__ROAMROUTE_AFFILIATE_SCRIPTS_LOADED__ = true;

    // 1. Travelpayouts Drive (Link Switching & Smart Previews; Targeted Offers = OFF)
    var driveUrl = cfg.travelpayouts && cfg.travelpayouts.driveScriptUrl;
    if (driveUrl && /^https:\/\//i.test(driveUrl) && !document.querySelector('script[src="' + driveUrl + '"]')) {
      var tpScript = document.createElement("script");
      tpScript.src = driveUrl;
      tpScript.async = true;
      tpScript.setAttribute("data-noptimize", "1");
      tpScript.setAttribute("data-cfasync", "false");
      tpScript.setAttribute("data-cmp-ab", "2");
      document.head.appendChild(tpScript);
    }

    // 2. Stay22 LMA (Hotels via Nova — Drive Targeted Offers MUST remain OFF)
    var s22 = cfg.stay22;
    if (s22 && s22.enableNovaScript && s22.lmaid && s22.lmaid.indexOf("REPLACE_") !== 0 && !document.querySelector('script[src="https://lma.stay22.com/letmeallez.js"]')) {
      window.Stay22 = window.Stay22 || {};
      window.Stay22.params = { lmaID: s22.lmaid, aid: s22.aid || "roamroutetravel" };
      var s22Script = document.createElement("script");
      s22Script.src = "https://lma.stay22.com/letmeallez.js";
      s22Script.async = true;
      document.head.appendChild(s22Script);
    }
  }

  function getConsent() {
    try {
      var raw = localStorage.getItem(CONSENT_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (
        !parsed ||
        parsed.version !== CONSENT_VERSION ||
        typeof parsed.timestamp !== "string" ||
        !parsed.categories ||
        typeof parsed.categories.analytics !== "boolean" ||
        typeof parsed.categories.affiliate !== "boolean"
      ) {
        return null;
      }
      return parsed;
    } catch (e) {
      return null;
    }
  }

  function saveConsent(categories, options) {
    var prev = getConsent();
    var record = {
      version: CONSENT_VERSION,
      timestamp: new Date().toISOString(),
      categories: {
        essential: true,
        analytics: Boolean(categories && categories.analytics),
        affiliate: Boolean(categories && categories.affiliate),
      },
    };
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify(record));
      localStorage.removeItem(LEGACY_CONSENT_KEY);
    } catch (e) {}

    var banner = document.getElementById("cookie-consent-banner");
    if (banner) banner.classList.remove("is-visible");
    closeSettingsModal();

    // If a previously enabled category was revoked, reload so active third-party scripts are unloaded.
    var revokedAffiliate = prev && prev.categories.affiliate && !record.categories.affiliate;
    var revokedAnalytics = prev && prev.categories.analytics && !record.categories.analytics;
    if ((revokedAffiliate || revokedAnalytics) && !(options && options.noReload)) {
      window.location.reload();
      return record;
    }

    applyConsent(record);
    return record;
  }

  function applyConsent(record) {
    var analyticsAllowed = Boolean(record && record.categories && record.categories.analytics);
    var affiliateAllowed = Boolean(record && record.categories && record.categories.affiliate);

    window.__ROAMROUTE_ANALYTICS_CONSENT__ = analyticsAllowed;
    window.__ROAMROUTE_AFFILIATE_CONSENT__ = affiliateAllowed;

    if (affiliateAllowed) {
      loadAffiliateScripts();
    }

    if (window.RoamRouteAnalytics && typeof window.RoamRouteAnalytics.syncConsent === "function") {
      window.RoamRouteAnalytics.syncConsent(record);
    }

    try {
      window.dispatchEvent(new CustomEvent("roamroute:consent-updated", { detail: record }));
    } catch (e) {}
  }

  function ensureSettingsModal() {
    var existing = document.getElementById("cookie-settings-modal");
    if (existing) return existing;

    var modal = document.createElement("div");
    modal.id = "cookie-settings-modal";
    modal.className = "consent-modal-backdrop";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "cookie-settings-title");
    modal.hidden = true;
    modal.innerHTML =
      '<div class="consent-modal">' +
        '<div class="consent-modal-header">' +
          '<h2 id="cookie-settings-title">Cookie &amp; Privacy Settings</h2>' +
          '<button id="consent-modal-close" type="button" class="consent-modal-close" aria-label="Close cookie settings">&times;</button>' +
        '</div>' +
        '<p class="consent-modal-intro">Choose which optional script categories RoamRoute may load. Essential storage (your consent record and optional /links language choice) stays active. Third-party scripts remain blocked unless you opt in.</p>' +
        '<div class="consent-cat">' +
          '<label class="consent-toggle"><input type="checkbox" checked disabled /> <span><strong>Strictly Necessary</strong> — Consent preference (<code>roamroute_cookie_consent_v2</code>) and optional <code>/links</code> language toggle (<code>roamroute_lang_v1</code>).</span></label>' +
        '</div>' +
        '<div class="consent-cat">' +
          '<label class="consent-toggle"><input id="consent-toggle-analytics" type="checkbox" /> <span><strong>Analytics (Optional)</strong> — Privacy-conscious page views and outbound affiliate CTA click measurement (GA4 / Umami, only when configured).</span></label>' +
        '</div>' +
        '<div class="consent-cat">' +
          '<label class="consent-toggle"><input id="consent-toggle-affiliate" type="checkbox" /> <span><strong>Affiliate Monetization Scripts (Optional)</strong> — Travelpayouts Drive (Go Travel Un Limited, Hong Kong) and Stay22 (Canada) for link switching, smart previews, and hotel attribution.</span></label>' +
        '</div>' +
        '<div class="consent-modal-actions">' +
          '<button id="consent-save-prefs" type="button" class="consent-btn-accept">Save Preferences</button>' +
          '<button id="consent-modal-accept-all" type="button" class="consent-btn-customize">Accept All</button>' +
          '<button id="consent-modal-decline-all" type="button" class="consent-btn-decline">Decline All</button>' +
          '<button id="consent-modal-reset" type="button" class="consent-btn-reset">Withdraw / Reset</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(modal);

    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeSettingsModal();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modal.hidden) closeSettingsModal();
    });

    var closeBtn = document.getElementById("consent-modal-close");
    var saveBtn = document.getElementById("consent-save-prefs");
    var acceptAllBtn = document.getElementById("consent-modal-accept-all");
    var declineAllBtn = document.getElementById("consent-modal-decline-all");
    var resetBtn = document.getElementById("consent-modal-reset");

    if (closeBtn) closeBtn.addEventListener("click", closeSettingsModal);
    if (saveBtn) {
      saveBtn.addEventListener("click", function () {
        var analyticsEl = document.getElementById("consent-toggle-analytics");
        var affiliateEl = document.getElementById("consent-toggle-affiliate");
        saveConsent({
          analytics: Boolean(analyticsEl && analyticsEl.checked),
          affiliate: Boolean(affiliateEl && affiliateEl.checked),
        });
      });
    }
    if (acceptAllBtn) {
      acceptAllBtn.addEventListener("click", function () {
        saveConsent({ analytics: true, affiliate: true });
      });
    }
    if (declineAllBtn) {
      declineAllBtn.addEventListener("click", function () {
        saveConsent({ analytics: false, affiliate: false });
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        window.resetRoamRouteConsent();
      });
    }

    return modal;
  }

  function openSettingsModal() {
    var modal = ensureSettingsModal();
    var current = getConsent();
    var analyticsEl = document.getElementById("consent-toggle-analytics");
    var affiliateEl = document.getElementById("consent-toggle-affiliate");
    if (analyticsEl) analyticsEl.checked = Boolean(current && current.categories.analytics);
    if (affiliateEl) affiliateEl.checked = Boolean(current && current.categories.affiliate);
    modal.hidden = false;
    modal.classList.add("is-open");
    var closeBtn = document.getElementById("consent-modal-close");
    if (closeBtn) closeBtn.focus();
  }

  function closeSettingsModal() {
    var modal = document.getElementById("cookie-settings-modal");
    if (!modal) return;
    modal.hidden = true;
    modal.classList.remove("is-open");
  }

  function resetConsent() {
    try {
      localStorage.removeItem(CONSENT_KEY);
      localStorage.removeItem(LEGACY_CONSENT_KEY);
    } catch (e) {}
    window.location.reload();
  }

  function initConsentUI() {
    // Wire persistent footer / page Cookie Settings triggers
    var triggers = document.querySelectorAll("[data-open-cookie-settings]");
    for (var i = 0; i < triggers.length; i++) {
      triggers[i].addEventListener("click", openSettingsModal);
    }

    var banner = document.getElementById("cookie-consent-banner");
    var acceptBtn = document.getElementById("consent-accept");
    var declineBtn = document.getElementById("consent-decline");
    var customizeBtn = document.getElementById("consent-customize");

    if (acceptBtn) {
      acceptBtn.addEventListener("click", function () {
        saveConsent({ analytics: true, affiliate: true });
      });
    }
    if (declineBtn) {
      declineBtn.addEventListener("click", function () {
        saveConsent({ analytics: false, affiliate: false });
      });
    }
    if (customizeBtn) {
      customizeBtn.addEventListener("click", openSettingsModal);
    }

    var existing = getConsent();
    if (existing) {
      applyConsent(existing);
      return;
    }

    if (banner) {
      banner.classList.add("is-visible");
    }
  }

  window.openRoamRouteCookieSettings = openSettingsModal;
  window.resetRoamRouteConsent = resetConsent;
  window.RoamRouteConsent = {
    version: CONSENT_VERSION,
    storageKey: CONSENT_KEY,
    getConsent: getConsent,
    saveConsent: saveConsent,
    openSettings: openSettingsModal,
    resetConsent: resetConsent,
    hasCategory: function (cat) {
      var c = getConsent();
      return Boolean(c && c.categories && c.categories[cat]);
    },
  };

  document.addEventListener("DOMContentLoaded", function () {
    hydrateAffiliateLinks();
    initConsentUI();
  });
})();
