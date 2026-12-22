/**
 * RoamRoute — Consent-Gated Analytics Configuration (Sprint 2)
 * ------------------------------------------------------------
 * Live Umami Cloud EU Hobby ($0/mo, cookieless) wired in.
 * Supports: "umami" | "goatcounter" | "ga4" | "none"
 *
 * Consent behavior:
 * - requireConsent: true (default) keeps the site 100% GDPR/TDDDG compliant and
 *   passes AT-01 (zero pre-consent third-party requests). Umami loads as soon as
 *   the visitor grants Analytics consent in the cookie banner.
 * - Set requireConsent: false only if Pero approves cookieless immediate loading.
 */
window.ROAMROUTE_ANALYTICS_CONFIG = {
  provider: "umami", // "none" | "umami" | "goatcounter" | "ga4"
  requireConsent: true,
  umamiWebsiteId: "b13e7f40-ec0a-4f88-a50f-588cd4183c1d",
  umamiScriptUrl: "https://cloud.umami.is/script.js",
  ga4MeasurementId: "REPLACE_WITH_GA4_MEASUREMENT_ID",
  goatcounterSiteCode: "REPLACE_WITH_GOATCOUNTER_SITE_CODE",
  goatcounterScriptUrl: "https://gc.zgo.at/count.js",
};
