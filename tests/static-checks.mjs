import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = process.cwd();
const phaseArg = process.argv.find((a) => a.startsWith("--phase="));
const PHASE = phaseArg ? phaseArg.split("=")[1] : "ALL";

const ALL_HTML = [
  "index.html",
  "about.html",
  "affiliate-disclosure.html",
  "contact.html",
  "cookie-policy.html",
  "privacy-policy.html",
  "links.html",
  "links/index.html",
  "guides/sicily-car-rental-guide.html",
  "guides/sicily-car-rental-no-credit-card.html",
  "guides/crete-car-rental-no-credit-card.html",
  "guides/amalfi-coast-day-trips-tickets.html",
  "guides/index.html",
  "guides/rome-go-city-vs-single-tickets.html",
  "guides/7-day-portugal-road-trip.html",
];

const CONTENT_HTML = ALL_HTML.filter((f) => f !== "links/index.html");

let passed = 0;
const failures = [];

function check(name, cond, detail = "") {
  if (cond) {
    passed++;
  } else {
    failures.push(`FAIL: ${name}${detail ? " — " + detail : ""}`);
  }
}

// 1. No unconditional third-party tracking scripts in any HTML
for (const rel of ALL_HTML) {
  const html = fs.readFileSync(path.join(ROOT, rel), "utf8");
  const hasForbidden = /emrldtp\.cc|letmeallez\.js|googletagmanager\.com|google-analytics\.com/i.test(html);
  check(`[T01] No unconditional tracking script in ${rel}`, !hasForbidden);
}

// 2. Categorized consent banner + footer Cookie Settings on all content HTML pages
for (const rel of CONTENT_HTML) {
  const html = fs.readFileSync(path.join(ROOT, rel), "utf8");
  check(`[T02] Consent banner & controls in ${rel}`,
    html.includes('id="cookie-consent-banner"') &&
    html.includes('id="consent-accept"') &&
    html.includes('id="consent-customize"') &&
    html.includes('id="consent-decline"') &&
    html.includes("data-open-cookie-settings")
  );
}

// 3. No unverified hello@roamroute.com in public HTML
for (const rel of ALL_HTML) {
  const html = fs.readFileSync(path.join(ROOT, rel), "utf8");
  check(`[T03] No unverified hello@roamroute.com in ${rel}`, !html.includes("hello@roamroute.com"));
}

// 4. Zero broken internal href/src links
for (const rel of ALL_HTML) {
  const html = fs.readFileSync(path.join(ROOT, rel), "utf8");
  const dir = path.dirname(path.join(ROOT, rel));
  const matches = [...html.matchAll(/(?:href|src)="([^"]+)"/g)];
  const broken = [];
  for (const m of matches) {
    const target = m[1];
    if (/^(https?:|mailto:|tel:|#|javascript:|data:)/i.test(target)) continue;
    const clean = target.split("#")[0].split("?")[0];
    if (!clean) continue;
    const resolved = path.resolve(dir, clean);
    if (!fs.existsSync(resolved)) broken.push(target);
  }
  check(`[AT-13] Zero broken internal links in ${rel}`, broken.length === 0, broken.join(", "));
}

if (PHASE === "ALL") {
  // 5. Registry drift check (AT-07)
  if (fs.existsSync(path.join(ROOT, "scripts/sync-affiliate-registry.mjs"))) {
    let driftOk = true;
    let driftErr = "";
    try {
      execFileSync("node", ["scripts/sync-affiliate-registry.mjs", "--check"], { cwd: ROOT, stdio: "pipe" });
    } catch (e) {
      driftOk = false;
      driftErr = (e.stderr || e.stdout || e.message).toString().trim();
    }
    check("[AT-07] Affiliate registry zero drift", driftOk, driftErr);
  } else {
    check("[AT-07] scripts/sync-affiliate-registry.mjs exists", false);
  }

  // 6. Zero rejected/inactive brands, zero href="#", zero raw airhelp/ektatraveling in a[data-aff-brand] (AT-08)
  const forbiddenBrandAttrs = new Set(["discovercars", "getyourguide", "viator", "omio", "insurance", "economybookings", "airhelp"]);
  for (const rel of CONTENT_HTML) {
    const html = fs.readFileSync(path.join(ROOT, rel), "utf8");
    const affTags = [...html.matchAll(/<a\b[^>]*data-aff-brand="([^"]+)"[^>]*>/gi)];
    const bad = [];
    for (const m of affTags) {
      const tag = m[0];
      const brand = m[1];
      if (forbiddenBrandAttrs.has(brand)) bad.push(`forbidden brand=${brand}`);
      const hrefM = tag.match(/href="([^"]*)"/i);
      const href = hrefM ? hrefM[1] : "";
      if (!href || href === "#" || !/^https:\/\//i.test(href)) bad.push(`invalid href=${href} (${brand})`);
      if (/ektatraveling\.com|airhelp\.com/i.test(href)) bad.push(`unmonetized href=${href}`);
      if (!/rel="[^"]*sponsored[^"]*nofollow[^"]*noopener[^"]*"/i.test(tag)) bad.push(`missing rel attrs (${brand})`);
    }
    check(`[AT-08] Valid active affiliate CTAs in ${rel}`, bad.length === 0, bad.join("; "));
  }

  // 7. Destination relevance checks (AT-09)
  const portugalHtml = fs.readFileSync(path.join(ROOT, "guides/7-day-portugal-road-trip.html"), "utf8");
  const portugalBad = [];
  for (const m of portugalHtml.matchAll(/<a\b[^>]*data-aff-brand="([^"]+)"[^>]*>/gi)) {
    const brand = m[1];
    if (["localrent", "tiqets", "gocity", "welcomepickups", "kiwitaxi"].includes(brand)) {
      portugalBad.push(`Italy/Rome/Naples-bound brand ${brand} on Portugal guide`);
    }
  }
  check("[AT-09] Zero Italy/Rome/Naples affiliate CTAs on Portugal guide", portugalBad.length === 0, portugalBad.join("; "));

  const amalfiHtml = fs.readFileSync(path.join(ROOT, "guides/amalfi-coast-day-trips-tickets.html"), "utf8");
  const amalfiBad = [];
  for (const m of amalfiHtml.matchAll(/<a\b[^>]*data-aff-brand="([^"]+)"[^>]*>/gi)) {
    if (m[1] === "gocity") amalfiBad.push("Rome-bound gocity on Amalfi guide");
  }
  check("[AT-09] Zero Rome-bound Go City CTAs on Amalfi guide", amalfiBad.length === 0, amalfiBad.join("; "));

  // 8. Zero rejected brand commercial mentions across all public HTML (AT-11)
  const rejectedRegex = /\b(DiscoverCars|GetYourGuide|Viator|Omio)\b/gi;
  for (const rel of ALL_HTML) {
    const html = fs.readFileSync(path.join(ROOT, rel), "utf8");
    const hits = html.match(rejectedRegex) || [];
    check(`[AT-11] Zero rejected brand mentions in ${rel}`, hits.length === 0, hits.join(", "));
  }

  // 9. Raster PNG og:image & twitter:image on all HTML pages (AT-13)
  const pngPath = path.join(ROOT, "assets/og-roamroute.png");
  check(
    "[AT-13] assets/og-roamroute.png exists and is non-empty",
    fs.existsSync(pngPath) && fs.statSync(pngPath).size > 0
  );
  for (const rel of ALL_HTML) {
    const html = fs.readFileSync(path.join(ROOT, rel), "utf8");
    const hasPngOg = html.includes('property="og:image" content="https://petargrdni.github.io/roamroute/assets/og-roamroute.png"');
    const hasPngTwitter = html.includes('name="twitter:image" content="https://petargrdni.github.io/roamroute/assets/og-roamroute.png"');
    const hasLegacySvg = html.includes("assets/og-roamroute.svg");
    check(`[AT-13] Raster PNG social image in ${rel}`, hasPngOg && hasPngTwitter && !hasLegacySvg);
  }

  // 10. Consent-gated analytics script included on all content pages (T11)
  for (const rel of CONTENT_HTML) {
    const html = fs.readFileSync(path.join(ROOT, rel), "utf8");
    check(`[T11] Analytics module referenced in ${rel}`, html.includes("js/analytics.js"));
  }
  // 11. Zero owner/contact placeholders on all 11 HTML pages
  for (const rel of ALL_HTML) {
    const html = fs.readFileSync(path.join(ROOT, rel), "utf8");
    check(`[AT-14] Zero owner placeholders in ${rel}`, !html.includes("[OWNER_") && !html.includes("[VERIFIED_CONTACT_EMAIL]"));
  }
}

console.log(`Static checks (${PHASE}): ${passed} passed, ${failures.length} failed.`);
if (failures.length > 0) {
  for (const f of failures) console.error(f);
  process.exit(1);
}
