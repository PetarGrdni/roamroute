/**
 * RoamRoute — Single Affiliate Configuration File
 * ------------------------------------------------
 * Updated: 2026-12-21 | Travelpayouts Project 621468 | Marker 610329
 *
 * IMPORTANT RULES:
 * 1. Never enable Travelpayouts Drive "Targeted Offers" at the same time as Stay22 "Nova".
 * 2. Keep Travelpayouts Drive script & Stay22 script gated behind GDPR/TDDDG cookie consent
 *    (handled automatically by js/consent-and-affiliates.js).
 * 3. Active Travelpayouts brands use verified direct tpo.lv links so 100% of clicks are
 *    attributed even before cookie consent or if JS/Drive is blocked.
 * 4. Rejected brands (discovercars, getyourguide, viator, omio) are disabled until reapply
 *    after 2026-12-22 and fall back to active verified alternatives.
 */

window.ROAMROUTE_CONFIG = {
  siteName: "RoamRoute",
  siteDomain: "https://petargrdni.github.io/roamroute",
  contactEmail: "hello@roamroute.com",
  lastChecked: "2026-12-21",

  // 1. Travelpayouts IDs (Project 621468 "Petargrdni", Marker 610329)
  travelpayouts: {
    markerId: "610329",
    websiteProjectId: "621468",
    socialProjectId: "621468",
    driveScriptUrl: "https://emrldtp.cc/NjIxNDY4.js?t=621468",
  },

  // 2. Stay22 ID (for hands-off hotel monetization via Nova; Drive Targeted Offers = OFF)
  stay22: {
    lmaid: "6b286fe5a8e2aeb7719176f4",
    aid: "roamroutetravel",
    enableNovaScript: true,
  },

  // 3. Brand Affiliate Configuration (8 verified active direct Travelpayouts links + Stay22 + AirHelp)
  brands: {
    gocity: {
      name: "Go City",
      code: "gc",
      vertical: "tour",
      status: "active",
      baseUrl: "https://gocity.com/en/rome",
      directAffiliateUrl: "https://gocity.tpo.lv/vIgLkeXt",
      defaultSubId: "site_links_gocity-rome_2026-12",
      subIdParam: "sub_id",
    },
    localrent: {
      name: "Localrent",
      code: "lr",
      vertical: "car",
      status: "active",
      baseUrl: "https://localrent.com/en/italy/",
      directAffiliateUrl: "https://localrent.tpo.lv/yy4XFuMy",
      defaultSubId: "site_links_localrent-italy_2026-12",
      subIdParam: "sub_id",
    },
    autoeurope: {
      name: "AutoEurope",
      code: "ae",
      vertical: "car",
      status: "active",
      baseUrl: "https://www.autoeurope.eu/",
      directAffiliateUrl: "https://autoeurope.tpo.lv/xJu2IyU4",
      defaultSubId: "site_links_autoeurope-eu_2026-12",
      subIdParam: "sub_id",
    },
    welcomepickups: {
      name: "Welcome Pickups",
      code: "wp",
      vertical: "transfer",
      status: "active",
      baseUrl: "https://www.welcomepickups.com/naples/",
      directAffiliateUrl: "https://tpo.lv/JbEIB4Wu",
      defaultSubId: "site_links_welcomepickups-naples_2026-12",
      subIdParam: "sub_id",
    },
    kiwitaxi: {
      name: "Kiwitaxi",
      code: "kt",
      vertical: "transfer",
      status: "active",
      baseUrl: "https://kiwitaxi.com/italy/naples+airport",
      directAffiliateUrl: "https://kiwitaxi.tpo.lv/dO6GO2lf",
      defaultSubId: "site_links_kiwitaxi-naples_2026-12",
      subIdParam: "sub_id",
    },
    tiqets: {
      name: "Tiqets",
      code: "tiq",
      vertical: "tour",
      status: "active",
      baseUrl: "https://www.tiqets.com/en/italy-c71631/",
      directAffiliateUrl: "https://tiqets.tpo.lv/kNPDKcE8",
      defaultSubId: "site_links_tiqets-italy_2026-12",
      subIdParam: "sub_id",
    },
    airalo: {
      name: "Airalo eSIM",
      code: "air",
      vertical: "esim",
      status: "active",
      baseUrl: "https://www.airalo.com/europe-esim",
      directAffiliateUrl: "https://airalo.tpo.lv/mpxvSZPD",
      defaultSubId: "site_links_airalo-europe_2026-12",
      subIdParam: "sub_id",
    },
    saily: {
      name: "Saily eSIM",
      code: "sly",
      vertical: "esim",
      status: "active",
      baseUrl: "https://saily.com/esim-europe/",
      directAffiliateUrl: "https://saily.tpo.lv/OGcjuWBd",
      defaultSubId: "site_links_saily-europe_2026-12",
      subIdParam: "sub_id",
    },
    stay22_hotels: {
      name: "Booking.com via Stay22",
      code: "s22",
      vertical: "hotel",
      status: "active",
      baseUrl: "https://www.booking.com/",
      subIdParam: "sub_id",
    },
    airhelp: {
      name: "AirHelp",
      code: "ah",
      vertical: "claim",
      status: "active",
      baseUrl: "https://www.airhelp.com/",
      subIdParam: "sub_id",
    },
    economybookings: {
      name: "EconomyBookings",
      code: "eb",
      vertical: "car",
      status: "inactive",
      baseUrl: "https://www.economybookings.com/",
      subIdParam: "sub_id",
    },
    insurance: {
      name: "Travel Insurance",
      code: "ins",
      vertical: "ins",
      status: "inactive",
      baseUrl: "https://ektatraveling.com/",
      subIdParam: "sub_id",
    },

    // Rejected programs — DO NOT USE until reapply after 2026-12-22
    discovercars: {
      name: "DiscoverCars",
      code: "dc",
      vertical: "car",
      status: "rejected_do_not_use",
      fallbackBrand: "localrent",
      baseUrl: "https://www.discovercars.com/",
      subIdParam: "sub_id",
    },
    getyourguide: {
      name: "GetYourGuide",
      code: "gyg",
      vertical: "tour",
      status: "rejected_do_not_use",
      fallbackBrand: "tiqets",
      baseUrl: "https://www.getyourguide.com/",
      subIdParam: "sub_id",
    },
    viator: {
      name: "Viator",
      code: "via",
      vertical: "tour",
      status: "rejected_do_not_use",
      fallbackBrand: "gocity",
      baseUrl: "https://www.viator.com/",
      subIdParam: "sub_id",
    },
    omio: {
      name: "Omio",
      code: "om",
      vertical: "rail",
      status: "rejected_do_not_use",
      fallbackBrand: "welcomepickups",
      baseUrl: "https://www.omio.com/",
      subIdParam: "sub_id",
    },
  },
};
