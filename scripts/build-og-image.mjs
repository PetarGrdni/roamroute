import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const ROOT = process.cwd();
const svgPath = path.join(ROOT, "assets/og-roamroute.svg");
const pngPath = path.join(ROOT, "assets/og-roamroute.png");
const svg = fs.readFileSync(svgPath, "utf8");

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(`<!DOCTYPE html><html><body style="margin:0;padding:0;overflow:hidden;background:#0f172a;">${svg}</body></html>`);
await page.screenshot({ path: pngPath, type: "png", clip: { x: 0, y: 0, width: 1200, height: 630 } });
await browser.close();
console.log("Generated", pngPath, fs.statSync(pngPath).size, "bytes");
