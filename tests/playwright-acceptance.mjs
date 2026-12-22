import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const ROOT = process.cwd();
const CONTENT_PAGES = [
  "/index.html",
  "/about.html",
  "/affiliate-disclosure.html",
  "/contact.html",
  "/cookie-policy.html",
  "/privacy-policy.html",
  "/links.html",
  "/guides/sicily-car-rental-guide.html",
  "/guides/sicily-car-rental-no-credit-card.html",
  "/guides/crete-car-rental-no-credit-card.html",
  "/guides/amalfi-coast-day-trips-tickets.html",
  "/guides/index.html",
  "/guides/rome-go-city-vs-single-tickets.html",
  "/guides/7-day-portugal-road-trip.html",
];

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".svg": "image/svg+xml",
  ".xml": "application/xml",
  ".txt": "text/plain",
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || "/").split("?")[0];
      let filePath = path.join(ROOT, urlPath === "/" ? "index.html" : urlPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, "index.html");
      }
      if (!fs.existsSync(filePath)) {
        res.writeHead(404);
        res.end("Not Found");
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

function isThirdPartyTracking(url) {
  return /emrldtp\.cc|stay22\.com|googletagmanager\.com|google-analytics\.com|umami\.is/i.test(url);
}

function isAffiliateScript(url) {
  return /emrldtp\.cc|stay22\.com/i.test(url);
}

let passed = 0;
const failures = [];
function assert(name, cond, detail = "") {
  if (cond) {
    passed++;
  } else {
    failures.push(`FAIL: ${name}${detail ? " — " + detail : ""}`);
  }
}

const { server, baseUrl } = await startServer();
const chromePath = process.env.CHROME_PATH || (fs.existsSync("/usr/bin/google-chrome") ? "/usr/bin/google-chrome" : undefined);
const browser = await chromium.launch({
  headless: true,
  ...(chromePath ? { executablePath: chromePath } : {}),
  args: ["--no-sandbox", "--disable-setuid-sandbox"],
});

const thirdPartyAudit = {
  acceptedAllRequests: [],
  cookiesAfterAccept: [],
  storageKeysAfterAccept: [],
};

try {
  // AT-01: Fresh visitor across ALL 10 content pages
  for (const pagePath of CONTENT_PAGES) {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    const trackingReqs = [];
    page.on("request", (req) => {
      if (isThirdPartyTracking(req.url())) trackingReqs.push(req.url());
    });
    await page.goto(baseUrl + pagePath, { waitUntil: "networkidle" });
    const bannerVisible = await page.locator("#cookie-consent-banner.is-visible").isVisible();
    const lsLen = await page.evaluate(() => localStorage.length);
    assert(`[AT-01] Fresh visitor 0 tracking requests on ${pagePath}`, trackingReqs.length === 0, trackingReqs.join(", "));
    assert(`[AT-01] Banner visible & 0 pre-consent localStorage writes on ${pagePath}`, bannerVisible && lsLen === 0, `banner=${bannerVisible}, ls=${lsLen}`);
    await ctx.close();
  }

  // AT-02: Decline All -> reload -> 0 tracking requests, v2 schema persisted
  {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    const trackingReqs = [];
    page.on("request", (req) => {
      if (isThirdPartyTracking(req.url())) trackingReqs.push(req.url());
    });
    await page.goto(baseUrl + "/index.html", { waitUntil: "networkidle" });
    await page.click("#consent-decline");
    await page.reload({ waitUntil: "networkidle" });
    const bannerVisible = await page.locator("#cookie-consent-banner.is-visible").isVisible();
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("roamroute_cookie_consent_v2") || "null"));
    assert("[AT-02] Decline blocks all tracking after reload", trackingReqs.length === 0, trackingReqs.join(", "));
    assert("[AT-02] Banner stays hidden after Decline reload", !bannerVisible);
    assert("[AT-02] Versioned v2 consent stored on Decline",
      stored && stored.version === 2 && typeof stored.timestamp === "string" &&
      stored.categories.analytics === false && stored.categories.affiliate === false
    );
    await ctx.close();
  }

  // AT-03: Accept Analytics ONLY (reject Affiliate) via Customize modal
  {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    const affiliateReqs = [];
    page.on("request", (req) => {
      if (isAffiliateScript(req.url())) affiliateReqs.push(req.url());
    });
    await page.goto(baseUrl + "/links.html?utm_source=test&utm_medium=social&utm_campaign=m007", { waitUntil: "networkidle" });
    await page.click("#consent-customize");
    await page.check("#consent-toggle-analytics");
    await page.uncheck("#consent-toggle-affiliate");
    await page.click("#consent-save-prefs");
    await page.reload({ waitUntil: "networkidle" });
    const flags = await page.evaluate(() => ({
      analytics: window.__ROAMROUTE_ANALYTICS_CONSENT__,
      affiliate: window.__ROAMROUTE_AFFILIATE_CONSENT__,
      hasAnalyticsModule: Boolean(window.RoamRouteAnalytics),
      events: window.RoamRouteAnalytics ? window.RoamRouteAnalytics.getBufferedEvents() : [],
    }));
    assert("[AT-03] Analytics-only keeps emrldtp.cc & stay22.com blocked (0 requests)", affiliateReqs.length === 0, affiliateReqs.join(", "));
    assert("[AT-03] Analytics flag true & Affiliate flag false", flags.analytics === true && flags.affiliate === false);
    if (flags.hasAnalyticsModule) {
      // Trigger outbound affiliate click event without navigating away
      await page.evaluate(() => {
        const a = document.querySelector("a[data-aff-brand]");
        if (a) {
          a.addEventListener("click", (e) => e.preventDefault(), { once: true });
          a.click();
        }
      });
      const eventsAfter = await page.evaluate(() => window.RoamRouteAnalytics.getBufferedEvents());
      const hasPageView = eventsAfter.some((e) => e.event === "page_view");
      const hasClick = eventsAfter.some((e) => e.event === "affiliate_click" && e.params && e.params.aff_brand && e.params.utm_source === "test");
      assert("[T11] Analytics records page_view & affiliate_click with UTM after Analytics consent", hasPageView && hasClick, JSON.stringify(eventsAfter));
    }
    await ctx.close();
  }

  // AT-04: Accept All -> reload -> emrldtp.cc & letmeallez.js each load once + capture runtime behavior
  {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    const externalReqs = [];
    page.on("request", (req) => {
      const u = req.url();
      if (!u.startsWith(baseUrl)) externalReqs.push(u);
    });
    await page.goto(baseUrl + "/index.html", { waitUntil: "networkidle" });
    await page.click("#consent-accept");
    await page.waitForTimeout(2500);
    await page.reload({ waitUntil: "networkidle" });
    await page.waitForTimeout(2500);
    const scriptCounts = await page.evaluate(() => ({
      drive: document.querySelectorAll('script[src*="emrldtp.cc/NjIxNDY4.js"]').length,
      stay22: document.querySelectorAll('script[src*="letmeallez.js"]').length,
      lsKeys: Object.keys(localStorage),
    }));
    thirdPartyAudit.acceptedAllRequests = [...new Set(externalReqs)];
    thirdPartyAudit.cookiesAfterAccept = (await ctx.cookies()).map((c) => ({ name: c.name, domain: c.domain }));
    thirdPartyAudit.storageKeysAfterAccept = scriptCounts.lsKeys;
    assert("[AT-04] Travelpayouts Drive script tag injected exactly once", scriptCounts.drive === 1, `count=${scriptCounts.drive}`);
    assert("[AT-04] Stay22 script tag injected exactly once", scriptCounts.stay22 === 1, `count=${scriptCounts.stay22}`);

    // AT-05: Click footer Cookie Settings -> Withdraw / Reset -> reload -> 0 tracking requests & banner visible
    const postResetReqs = [];
    page.on("request", (req) => {
      if (isThirdPartyTracking(req.url())) postResetReqs.push(req.url());
    });
    await page.click("[data-open-cookie-settings]");
    await Promise.all([
      page.waitForNavigation({ waitUntil: "networkidle" }),
      page.click("#consent-modal-reset"),
    ]);
    const afterReset = await page.evaluate(() => ({
      consent: localStorage.getItem("roamroute_cookie_consent_v2"),
      bannerVisible: Boolean(document.querySelector("#cookie-consent-banner.is-visible")),
    }));
    assert("[AT-05] Withdraw/Reset clears consent, shows banner, 0 third-party scripts",
      afterReset.consent === null && afterReset.bannerVisible && postResetReqs.length === 0,
      JSON.stringify({ afterReset, postResetReqs })
    );
    await ctx.close();
  }

  // AT-06: JavaScript disabled -> 0 third-party scripts, all static a[data-aff-brand] have valid https href & rel
  for (const pagePath of ["/index.html", "/links.html", "/guides/sicily-car-rental-guide.html", "/guides/amalfi-coast-day-trips-tickets.html", "/guides/7-day-portugal-road-trip.html"]) {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    const trackingReqs = [];
    page.on("request", (req) => {
      if (isThirdPartyTracking(req.url())) trackingReqs.push(req.url());
    });
    await page.goto(baseUrl + pagePath, { waitUntil: "domcontentloaded" });
    const linkCheck = await page.evaluate(() => {
      const links = [...document.querySelectorAll("a[data-aff-brand]")];
      const bad = links.filter((a) => {
        const href = a.getAttribute("href") || "";
        const rel = a.getAttribute("rel") || "";
        return !/^https:\/\//i.test(href) || !rel.includes("sponsored") || !rel.includes("nofollow") || !rel.includes("noopener");
      }).map((a) => ({ brand: a.getAttribute("data-aff-brand"), href: a.getAttribute("href") }));
      return { total: links.length, bad };
    });
    assert(`[AT-06] JS-disabled 0 tracking on ${pagePath}`, trackingReqs.length === 0);
    assert(`[AT-06] JS-disabled all static affiliate links valid on ${pagePath}`, linkCheck.bad.length === 0, JSON.stringify(linkCheck.bad));
    await ctx.close();
  }
  // AT-10: Distinct data-resolved-subid across placements on /links.html and across pages
  {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    await page.goto(baseUrl + "/links.html", { waitUntil: "networkidle" });
    const linksSubIds = await page.evaluate(() => [...new Set([...document.querySelectorAll("a[data-aff-brand='localrent']")].map((a) => a.getAttribute("data-resolved-subid")))]);
    await page.goto(baseUrl + "/guides/sicily-car-rental-guide.html", { waitUntil: "networkidle" });
    const sicilySubIds = await page.evaluate(() => [...new Set([...document.querySelectorAll("a[data-aff-brand='localrent']")].map((a) => a.getAttribute("data-resolved-subid")))]);
    assert("[AT-10] Distinct Localrent SubIDs across placements on /links.html", linksSubIds.length >= 2, JSON.stringify(linksSubIds));
    assert("[AT-10] Distinct Localrent SubID between /links.html and Sicily guide", sicilySubIds.length >= 1 && !linksSubIds.includes(sicilySubIds[0]), JSON.stringify({ linksSubIds, sicilySubIds }));
    await ctx.close();
  }
} finally {
  await browser.close();
  server.close();
}

console.log(`Playwright acceptance tests: ${passed} passed, ${failures.length} failed.`);
console.log("THIRD_PARTY_RUNTIME_AUDIT:", JSON.stringify(thirdPartyAudit, null, 2));
if (failures.length > 0) {
  for (const f of failures) console.error(f);
  process.exit(1);
}
