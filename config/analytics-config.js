/**
 * RoamRoute — Consent-Gated Analytics Configuration (M006-T11)
 * ------------------------------------------------------------
 * Owner Action Required before enabling external reporting:
 * 1. Choose provider: "ga4" or "umami" (leave "none" until account is created).
 * 2. Replace the placeholder ID below with your real Measurement ID / Website ID.
 * 3. External scripts NEVER load until the visitor explicitly grants Analytics consent.
 */
window.ROAMROUTE_ANALYTICS_CONFIG = {
  provider: "none", // "none" | "ga4" | "umami"
  ga4MeasurementId: "REPLACE_WITH_GA4_MEASUREMENT_ID",
  umamiWebsiteId: "REPLACE_WITH_UMAMI_WEBSITE_ID",
  umamiScriptUrl: "https://cloud.umami.is/script.js",
};
