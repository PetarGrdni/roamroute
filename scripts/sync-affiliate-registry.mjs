import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const REGISTRY_PATH = path.join(ROOT, "data/affiliate-registry.json");
const CONFIG_OUT = path.join(ROOT, "config/affiliate-config.js");
const MD_OUT = path.join(ROOT, "LINK_REGISTRY.md");
const LEGACY_JSON_OUT = path.join(ROOT, "data/link-registry.json");
const CHECK_MODE = process.argv.includes("--check");

const registry = JSON.parse(fs.readFileSync(REGISTRY_PATH, "utf8"));

function generateJsConfig(reg) {
  const runtimeObj = {
    siteName: reg.siteName,
    siteDomain: reg.siteDomain,
    contactEmail: reg.contactEmail,
    lastChecked: reg.lastChecked,
    travelpayouts: {
      markerId: reg.travelpayouts.markerId,
      websiteProjectId: reg.travelpayouts.websiteProjectId,
      socialProjectId: reg.travelpayouts.socialProjectId,
      driveScriptUrl: reg.travelpayouts.driveScriptUrl,
    },
    stay22: {
      lmaid: reg.stay22.lmaid,
      aid: reg.stay22.aid,
      enableNovaScript: reg.stay22.enableNovaScript,
    },
    brands: reg.brands,
  };
  return [
    "/**",
    " * GENERATED FILE — DO NOT EDIT MANUALLY.",
    " * Source of truth: data/affiliate-registry.json",
    " * Regenerate via: npm run sync:registry",
    " */",
    "window.ROAMROUTE_CONFIG = " + JSON.stringify(runtimeObj, null, 2) + ";",
    ""
  ].join("\n");
}

function generateMarkdown(reg) {
  const entries = Object.entries(reg.brands);
  const activeTp = entries.filter(([, b]) => b.status === "active" && b.directAffiliateUrl);
  const activeOther = entries.filter(([, b]) => b.status === "active" && !b.directAffiliateUrl);
  const inactive = entries.filter(([, b]) => b.status === "inactive");
  const rejected = entries.filter(([, b]) => b.status === "rejected_do_not_use");
  const BT = "`";
  const lines = [
    "# RoamRoute Affiliate Link Registry",
    "",
    "> **GENERATED FILE — DO NOT EDIT MANUALLY.** Source of truth: " + BT + "data/affiliate-registry.json" + BT + ". Run " + BT + "npm run sync:registry" + BT + " after updating the registry.",
    "",
    "- **Last Verified:** " + reg.lastChecked,
    "- **Travelpayouts Project:** " + reg.travelpayouts.websiteProjectId + " | **Marker:** " + reg.travelpayouts.markerId,
    "- **Stay22:** " + BT + "aid: " + reg.stay22.aid + BT + ", " + BT + "lmaid: " + reg.stay22.lmaid + BT + " (Nova ON; Drive Targeted Offers OFF)",
    "",
    "## 1. Active Verified Travelpayouts Direct Links (8)",
    "",
    "| Key | Brand | Vertical | Verified Scope | Direct URL | Default SubID | Commission | Cookie |",
    "|---|---|---|---|---|---|---|---|",
  ];
  for (const [key, b] of activeTp) {
    lines.push("| " + BT + key + BT + " | " + b.name + " | " + b.vertical + " | " + b.geographicScope + " | " + b.directAffiliateUrl + " | " + BT + b.defaultSubId + BT + " | " + b.commissionRate + " (" + b.commissionBasis + ") | " + b.cookieDays + "d |");
  }
  lines.push("", "## 2. Active Non-tpo.lv Integrations", "", "| Key | Brand | Vertical | Scope & Consent Notes |", "|---|---|---|---|");
  for (const [key, b] of activeOther) {
    lines.push("| " + BT + key + BT + " | " + b.name + " | " + b.vertical + " | " + b.geographicScope + " |");
  }
  lines.push("", "## 3. Inactive / Unmonetized Programs (Do Not Place as Affiliate CTAs)", "", "| Key | Brand | Status | Notes |", "|---|---|---|---|");
  for (const [key, b] of inactive) {
    lines.push("| " + BT + key + BT + " | " + b.name + " | " + b.status + " | " + (b.geographicScope || "Inactive") + " |");
  }
  lines.push("", "## 4. Rejected Programs (0 Active Public HTML References Permitted)", "", "| Key | Brand | Status | Fallback Brand | Reapply Eligible |", "|---|---|---|---|---|");
  for (const [key, b] of rejected) {
    lines.push("| " + BT + key + BT + " | " + b.name + " | " + b.status + " | " + BT + b.fallbackBrand + BT + " | " + (b.reapplyEligibleDate || "TBD") + " |");
  }
  lines.push("", "## 5. Per-Placement SubID Architecture Note", "", reg.travelpayouts.perPlacementShortlinkDependency, "");
  return lines.join("\n");
}

const targets = [
  { path: CONFIG_OUT, expected: generateJsConfig(registry), label: "config/affiliate-config.js" },
  { path: MD_OUT, expected: generateMarkdown(registry), label: "LINK_REGISTRY.md" },
  { path: LEGACY_JSON_OUT, expected: JSON.stringify(registry, null, 2) + "\n", label: "data/link-registry.json" },
];

if (CHECK_MODE) {
  const drifted = targets.filter((t) => (fs.existsSync(t.path) ? fs.readFileSync(t.path, "utf8") : "") !== t.expected).map((t) => t.label);
  if (drifted.length > 0) {
    console.error("Registry drift detected in: " + drifted.join(", ") + ". Run: npm run sync:registry");
    process.exit(1);
  }
  console.log("Affiliate registry check passed: 0 drift across " + targets.length + " generated files.");
} else {
  for (const t of targets) fs.writeFileSync(t.path, t.expected, "utf8");
  console.log("Synced " + targets.map((t) => t.label).join(", ") + " from data/affiliate-registry.json.");
}
