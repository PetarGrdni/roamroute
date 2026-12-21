/**
 * RoamRoute — GDPR/TDDDG Consent Gate & Direct Affiliate Link Hydrator
 * --------------------------------------------------------------------
 * 1. Blocks third-party monetization scripts (Travelpayouts Drive & Stay22)
 *    until explicit visitor consent is stored in localStorage.
 * 2. Hydrates every <a data-aff-brand="..."> link:
 *    - If brand has a verified directAffiliateUrl (tpo.lv shortlink), sets href
 *      directly WITHOUT modifying or appending query params to tpo.lv.
 *    - If brand is marked rejected_do_not_use with a fallbackBrand, routes to
 *      the active fallback brand so clicks never leak unmonetized.
 *    - Enforces rel="sponsored nofollow noopener" and target="_blank".
 */
(function () {
  "use strict";

  var CONSENT_KEY = "roamroute_cookie_consent_v1";
  var cfg = window.ROAMROUTE_CONFIG || { brands: {}, travelpayouts: {}, stay22: {} };

  function buildSubId(el, brandCfg) {
    var channel = (el.getAttribute("data-aff-channel") || "blog").toLowerCase();
    var dest = (el.getAttribute("data-aff-dest") || "home").toLowerCase();
    var vertical = (el.getAttribute("data-aff-vertical") || (brandCfg && brandCfg.vertical) || "gen").toLowerCase();
    var placement = (el.getAttribute("data-aff-placement") || "inline").toLowerCase();
    var code = (brandCfg && brandCfg.code) || "gen";
    return [channel, dest, vertical, placement, code]
      .join("_")
      .replace(/[^a-z0-9_]/g, "");
  }

  function hydrateAffiliateLinks() {
    var links = document.querySelectorAll("a[data-aff-brand]");
    for (var i = 0; i < links.length; i++) {
      var el = links[i];
      var brandKey = el.getAttribute("data-aff-brand");
      var brandCfg = cfg.brands && cfg.brands[brandKey];
      if (!brandCfg) continue;

      if (brandCfg.status === "rejected_do_not_use" && brandCfg.fallbackBrand && cfg.brands[brandCfg.fallbackBrand]) {
        brandCfg = cfg.brands[brandCfg.fallbackBrand];
      }

      // Direct verified Travelpayouts tpo.lv shortlink: set directly without mangling URL
      if (brandCfg.directAffiliateUrl) {
        el.setAttribute("href", brandCfg.directAffiliateUrl);
        el.setAttribute("data-resolved-subid", brandCfg.defaultSubId || buildSubId(el, brandCfg));
        el.setAttribute("rel", "sponsored nofollow noopener");
        el.setAttribute("target", "_blank");
        continue;
      }

      var customPath = el.getAttribute("data-aff-path") || "";
      var subId = el.getAttribute("data-aff-subid") || buildSubId(el, brandCfg);

      try {
        var base = brandCfg.baseUrl;
        var targetUrl = customPath && /^https?:\/\//i.test(customPath)
          ? new URL(customPath)
          : new URL(customPath, base);

        var marker = cfg.travelpayouts && cfg.travelpayouts.markerId;
        if (marker && marker.indexOf("REPLACE_") !== 0 && targetUrl.hostname.indexOf("tp.media") !== -1) {
          targetUrl.searchParams.set("marker", marker);
        }

        targetUrl.searchParams.set(brandCfg.subIdParam || "sub_id", subId);
        el.setAttribute("href", targetUrl.toString());
        el.setAttribute("data-resolved-subid", subId);
      } catch (e) {
        el.setAttribute("href", brandCfg.baseUrl);
      }

      el.setAttribute("rel", "sponsored nofollow noopener");
      el.setAttribute("target", "_blank");
    }
  }

  function loadMonetizationScripts() {
    if (window.__ROAMROUTE_SCRIPTS_LOADED__) return;
    window.__ROAMROUTE_SCRIPTS_LOADED__ = true;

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
    if (s22 && s22.enableNovaScript && s22.lmaid && s22.lmaid.indexOf("REPLACE_") !== 0) {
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
      return localStorage.getItem(CONSENT_KEY);
    } catch (e) {
      return null;
    }
  }

  function setConsent(value) {
    try {
      localStorage.setItem(CONSENT_KEY, value);
    } catch (e) {}
  }

  function initConsentBanner() {
    var existing = getConsent();
    if (existing === "accepted") {
      loadMonetizationScripts();
      return;
    }
    if (existing === "declined") {
      return;
    }

    var banner = document.getElementById("cookie-consent-banner");
    if (!banner) return;

    banner.classList.add("is-visible");

    var acceptBtn = document.getElementById("consent-accept");
    var declineBtn = document.getElementById("consent-decline");

    if (acceptBtn) {
      acceptBtn.addEventListener("click", function () {
        setConsent("accepted");
        banner.classList.remove("is-visible");
        loadMonetizationScripts();
      });
    }
    if (declineBtn) {
      declineBtn.addEventListener("click", function () {
        setConsent("declined");
        banner.classList.remove("is-visible");
      });
    }
  }

  window.resetRoamRouteConsent = function () {
    try {
      localStorage.removeItem(CONSENT_KEY);
    } catch (e) {}
    window.location.reload();
  };

  document.addEventListener("DOMContentLoaded", function () {
    hydrateAffiliateLinks();
    initConsentBanner();
  });
})();
