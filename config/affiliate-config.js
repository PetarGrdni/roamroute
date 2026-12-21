/**
 * RoamRoute — Single Affiliate Configuration File
 * ------------------------------------------------
 * Replace the placeholder IDs below with your real Travelpayouts & Stay22 IDs.
 * Every affiliate link on the site automatically appends your marker + structured sub_id.
 *
 * IMPORTANT RULES FROM THE RESEARCH REPORT:
 * 1. Never enable Travelpayouts Drive "Targeted Offers" at the same time as Stay22 "Nova".
 * 2. Keep Travelpayouts Drive script & Stay22 script gated behind GDPR/TDDDG cookie consent
 *    (handled automatically by js/consent-and-affiliates.js).
 * 3. Create one Travelpayouts Project for your website and a separate Project for social media.
 */

window.ROAMROUTE_CONFIG = {
  siteName: "RoamRoute",
  siteDomain: "https://petargrdni.github.io/roamroute",
  contactEmail: "hello@roamroute.com",

  // 1. Travelpayouts IDs (find in Travelpayouts Dashboard -> Projects -> Tools)
  travelpayouts: {
    markerId: "610329",       // e.g. "543210"
    websiteProjectId: "621468",
    socialProjectId: "REPLACE_SOCIAL_PROJECT_ID",
    // Paste your Travelpayouts Drive script URL here once verified in your dashboard:
    // Example: "https://emrldtp.com/XXXXXX.js?t=YYYYYY"
    driveScriptUrl: "https://emrldtp.cc/NjIxNDY4.js?t=621468",
  },

  // 2. Stay22 ID (for hands-off hotel monetization via Nova; disable Drive Targeted Offers!)
  stay22: {
    lmaid: "6b286fe5a8e2aeb7719176f4",       // e.g. "65f1234567890abcdef12345"
    enableNovaScript: true,                       // Set true once lmaid is set
  },

  // 3. Brand Deep-Link Base URLs
  // Replace with your exact Travelpayouts / Stay22 / direct affiliate deep links.
  // The script automatically appends &sub_id=<channel>_<dest>_<vertical>_<placement>_<brand>.
  brands: {
    discovercars: {
      name: "DiscoverCars",
      code: "dc",
      vertical: "car",
      // Example TP deep link: "https://tp.media/r?marker=YOUR_MARKER&p=4481&u=https%3A%2F%2Fwww.discovercars.com%2F"
      baseUrl: "https://www.discovercars.com/",
      subIdParam: "sub_id",
    },
    localrent: {
      name: "Localrent",
      code: "lr",
      vertical: "car",
      baseUrl: "https://localrent.com/en/",
      subIdParam: "sub_id",
    },
    autoeurope: {
      name: "AutoEurope",
      code: "ae",
      vertical: "car",
      baseUrl: "https://www.autoeurope.eu/",
      subIdParam: "sub_id",
    },
    economybookings: {
      name: "EconomyBookings",
      code: "eb",
      vertical: "car",
      baseUrl: "https://www.economybookings.com/",
      subIdParam: "sub_id",
    },
    getyourguide: {
      name: "GetYourGuide",
      code: "gyg",
      vertical: "tour",
      baseUrl: "https://www.getyourguide.com/",
      subIdParam: "sub_id",
    },
    viator: {
      name: "Viator",
      code: "via",
      vertical: "tour",
      baseUrl: "https://www.viator.com/",
      subIdParam: "sub_id",
    },
    tiqets: {
      name: "Tiqets",
      code: "tiq",
      vertical: "tour",
      baseUrl: "https://www.tiqets.com/en/",
      subIdParam: "sub_id",
    },
    gocity: {
      name: "Go City",
      code: "gc",
      vertical: "tour",
      baseUrl: "https://gocity.com/en",
      subIdParam: "sub_id",
    },
    stay22_hotels: {
      name: "Booking.com via Stay22",
      code: "s22",
      vertical: "hotel",
      baseUrl: "https://www.booking.com/",
      subIdParam: "sub_id",
    },
    airalo: {
      name: "Airalo eSIM",
      code: "air",
      vertical: "esim",
      baseUrl: "https://www.airalo.com/",
      subIdParam: "sub_id",
    },
    airhelp: {
      name: "AirHelp",
      code: "ah",
      vertical: "claim",
      baseUrl: "https://www.airhelp.com/",
      subIdParam: "sub_id",
    },
    omio: {
      name: "Omio",
      code: "om",
      vertical: "rail",
      baseUrl: "https://www.omio.com/",
      subIdParam: "sub_id",
    },
    insurance: {
      name: "Travel Insurance",
      code: "ins",
      vertical: "ins",
      baseUrl: "https://ektatraveling.com/",
      subIdParam: "sub_id",
    },
  },
};
