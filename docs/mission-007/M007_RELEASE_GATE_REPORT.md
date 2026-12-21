# MISSION 007 — RELEASE GATE REPORT (ROAMROUTE)

- **Operator:** Pero Berić | **Execution Agent:** Kai
- **Repository:** `PetarGrdni/roamroute`
- **Branch:** `mission-007-execution`
- **Baseline `main` (100% untouched):** `29e8809c19fe8fe289e59a7e8469e1f7d1109235`
- **Audit branch `mission-006-audit` (100% untouched):** `cae35db7d5092b7266a89bf2eb17e79ea33900a1`
- **Deployment status:** **NO production deployment performed. NO push to `origin`. Explicit owner approval required before merging to `main`.**
- **Date:** 2026-12-21 (UTC+1 / CET)

---

## 1. Completed P0 Tasks (7 / 7)
| Task ID | Summary | Commit(s) |
|---|---|---|
| **M006-T01** | Removed unconditional inline Travelpayouts Drive loader (`emrldtp.cc/NjIxNDY4.js?t=621468`) from `index.html`. | `ea6f5ea` |
| **M006-T02** | Upgraded `js/consent-and-affiliates.js`, `css/styles.css`, and all 10 content HTML pages with versioned categorized consent (`roamroute_cookie_consent_v2`: Essential, Analytics, Affiliate Scripts), accessible modal, global footer **Cookie Settings** button, consent withdrawal/reload, and zero pre-consent storage writes (including fixing `roamroute_lang_v1` on `/links.html`). | `48044c0`, `d9e4e41` |
| **M006-T03** | Replaced unverified `hello@roamroute.com` and missing Data Controller details in `privacy-policy.html`, `contact.html`, `cookie-policy.html`, and `about.html` with explicit owner placeholders (`[OWNER_LEGAL_NAME]`, `[OWNER_POSTAL_ADDRESS]`, `[VERIFIED_CONTACT_EMAIL]`, `[OWNER_EDITOR_NAME]`), added Impressum/DDG legal-review checklist, documented storage keys, and fixed the inaccurate Instagram claim in `about.html`. | `7ea3bbb` |
| **M006-T05** | Created single-source-of-truth `data/affiliate-registry.json` + deterministic generator `scripts/sync-affiliate-registry.mjs` syncing `config/affiliate-config.js`, `LINK_REGISTRY.md`, and `data/link-registry.json` with CI zero-drift enforcement and placement-specific tracking slots (preserving verified `tpo.lv` URLs intact). | `3fff8db` |
| **M006-T06** | Resolved all 14 critical destination mismatches: removed all Italy/Rome/Naples-bound CTAs (`localrent`, `tiqets`, `gocity`, `welcomepickups`, `kiwitaxi`) from `guides/7-day-portugal-road-trip.html`, removed Rome-bound `gocity` CTAs from `guides/amalfi-coast-day-trips-tickets.html`, and clarified geographic scope labels on `index.html` and `links.html`. | `e26b520`, `37c25a3` |
| **M006-T07** | Removed all 63 active public HTML commercial references to rejected brands (`DiscoverCars`, `GetYourGuide`, `Viator`, `Omio`) across titles, headings, tables, FAQs, JSON-LD, affiliate disclosures, and legal pages (while preserving `mission-006-audit` untouched). | `7ea3bbb`, `e26b520`, `37c25a3` |
| **M006-T08** | Removed broken `insurance` (`href="#"` / unmonetized `ektatraveling.com`) CTA from Portugal guide and removed all 4 unmonetized raw `AirHelp` affiliate CTAs, replacing them with honest non-affiliate travel-insurance and EU261 consumer tips. | `e26b520`, `37c25a3` |

---

## 2. Completed P1 Tasks (8 / 8) + Phase E Local Prep
| Task ID | Summary | Commit(s) |
|---|---|---|
| **M006-T04** | Added GitHub Actions CI (`.github/workflows/ci.yml`), Node static regression suite (`tests/static-checks.mjs`), and Playwright browser acceptance suite (`tests/playwright-acceptance.mjs`). | `d9e4e41`, `35e38e2` |
| **M006-T09** | Created owner payout, commission-basis verification, and Stay22 deeplink checklist (`docs/mission-007/M007_PAYOUT_AND_COMMISSION_CHECKLIST.md`). | `29c03b7` |
| **M006-T10** | Verified `sitemap.xml` & `robots.txt`, added inactive GSC verification meta placeholder in `index.html`, and wrote `docs/mission-007/M007_ANALYTICS_SETUP_GUIDE.md`. | `572d9c6` |
| **M006-T11** | Implemented consent-gated analytics module (`config/analytics-config.js`, `js/analytics.js`) supporting GA4 or Umami (dormant until Analytics consent), tracking `page_view`, landing page, and `affiliate_click` with brand, destination, page, placement, resolved SubID, link domain, and UTM parameters. | `1a9a6cf` |
| **M006-T12** | Added UTM convention helper (`buildUtmUrl`), weekly reconciliation workflow (`docs/mission-007/M007_WEEKLY_RECONCILIATION.md`), and `data/reconciliation-template.csv`. Daily 09:00 routine left untouched/deferred. | `572d9c6` |
| **M006-T13** | Committed verified 1200×630 PNG social preview `assets/og-roamroute.png` and updated `og:image`/`twitter:image` (with width/height meta) across all 11 HTML pages. | `c7c8eec` |
| **M006-T14** | Enforced single canonical `/links.html` route (`links/index.html` carries `rel="canonical"` + `noindex, follow` and preserves query/hash/UTM parameters on redirect). | `c7c8eec` |
| **M006-T15** | Upgraded all 3 flagship guides (`sicily-car-rental-guide.html`, `amalfi-coast-day-trips-tickets.html`, `7-day-portugal-road-trip.html`) with concise SEO titles/descriptions, `Article` + `FAQPage` JSON-LD, transparent editor placeholder (`[OWNER_EDITOR_NAME]`), verification date (`2026-12-21`), research methodology, practical logistics, and cross-guide internal linking. | `37c25a3` |
| **M006-T19** *(P2 local prep)* | Fixed broken 404 canonical URLs in both local Medium drafts (`/workspace/roamroute-promos/medium-articles/01-sicily-car-rental-deposit-trap.md` & `02-amalfi-coast-driving-vs-ferry.md`) to point to live `/guides/...` URLs. **Not published externally.** | Local file only |

---

## 3. Evidence for Every Acceptance Criterion
- **AT-01 (Fresh visitor pre-consent):** Playwright verified 0 requests to `emrldtp.cc`, `stay22.com`, `googletagmanager.com`, `google-analytics.com`, `umami.is`, 0 `localStorage` writes, and visible consent banner across all 10 content HTML pages (20/20 assertions passed).
- **AT-02 (Decline All + reload):** Playwright verified 0 tracking requests after reload, hidden banner, and `roamroute_cookie_consent_v2` schema (`version: 2`, ISO `timestamp`, `analytics: false`, `affiliate: false`).
- **AT-03 (Analytics-only consent):** Playwright verified 0 requests to `emrldtp.cc` and `stay22.com`, `__ROAMROUTE_ANALYTICS_CONSENT__ === true`, `__ROAMROUTE_AFFILIATE_CONSENT__ === false`, and `page_view` + `affiliate_click` events recorded with `aff_brand` and `utm_source`.
- **AT-04 (Accept All + reload):** Playwright verified `emrldtp.cc/NjIxNDY4.js?t=621468` loader and `lma.stay22.com/letmeallez.js` each injected exactly once (count = 1 each).
- **AT-05 (Footer Cookie Settings -> Withdraw/Reset):** Playwright verified reset clears `roamroute_cookie_consent_v2`, reloads cleanly with 0 third-party scripts, and re-displays the consent banner.
- **AT-06 (JavaScript disabled):** Playwright verified 0 tracking requests and 100% valid `https://` `href` + `rel="sponsored nofollow noopener"` on all static `a[data-aff-brand]` links across `index.html`, `links.html`, and all 3 guides.
- **AT-07 (Registry zero drift):** `node scripts/sync-affiliate-registry.mjs --check` passed with 0 drift across `config/affiliate-config.js`, `LINK_REGISTRY.md`, and `data/link-registry.json`.
- **AT-08 (No rejected/inactive/placeholder CTAs):** Static suite verified 0 rejected/inactive brands, 0 `href="#"`, 0 raw `airhelp.com`/`ektatraveling.com` across all 10 content HTML pages.
- **AT-09 (Destination relevance):** Static suite verified 0 Italy/Rome/Naples affiliate CTAs on Portugal guide and 0 Rome-bound Go City CTAs on Amalfi guide.
- **AT-10 (Distinct placement SubIDs):** Playwright verified distinct `data-resolved-subid` values across placements on `/links.html` (`site_links_table_localrent-italy_2026-12`, `site_links_card_localrent-italy_2026-12`, `site_links_sticky_localrent-italy_2026-12`) and between `/links.html` and Sicily guide (`site_sicily_guide_localrent-italy_2026-12`).
- **AT-11 (Zero rejected brand mentions):** Regex scan across all 11 HTML files returned 0 occurrences of `DiscoverCars`, `GetYourGuide`, `Viator`, or `Omio`.
- **AT-12 (Live HTTP 302 verification):** `curl -sI` verified all 8 active `tpo.lv` URLs return `HTTP/2 302` with Marker `610329` and expected destination domains.
- **AT-13 (Links & PNG social image):** 0 broken internal links across all 11 HTML files; `assets/og-roamroute.png` (1200×630 PNG, 62,220 bytes) committed and referenced by all 11 HTML pages.

---

## 4. CI Results
- **Workflow added:** `.github/workflows/ci.yml` (runs `npm ci`, `npm run test:static`, `npx playwright-core install chromium`, and `npm run test:browser` on push/PR).
- **Local CI parity execution (`npm test`):**
  - `npm run test:static`: **89 passed, 0 failed**
  - `npm run test:browser`: **41 passed, 0 failed**
  - **Note:** GitHub Actions remote run has not executed yet because nothing has been pushed to `origin` per safety rules.

---

## 5. Playwright Results
- **Executed locally against live Node HTTP server serving `mission-007-execution` using headless Google Chrome 157.0.8103.78:**
- **Result:** **41 passed, 0 failed** (covering `AT-01`, `AT-02`, `AT-03`, `T11`, `AT-04`, `AT-05`, `AT-06`, `AT-10`).

---

## 6. Security & Third-Party Script Findings (`emrldtp.cc` & `letmeallez.js`)
- **`https://emrldtp.cc/NjIxNDY4.js?t=621468` (Travelpayouts Drive):**
  - **Legitimacy:** Confirmed official Travelpayouts Drive loader for Project `621468` (base64 `NjIxNDY4` = `621468`), served from Amazon S3 (`4,011` bytes, `text/javascript`).
  - **Runtime behavior (ONLY after Affiliate consent):** Loads modular `emrldtp.cc/chunk.*.js` scripts and calls `https://emrldtp.cc/entrypoint_config?page_url=...&t=621468`.
  - **Observation:** Over local HTTP testing, one chunk request initially attempted `http://emrldtp.cc/chunk.Dpb3wizZ.js` before resolving over `https://`. On HTTPS GitHub Pages (`https://petargrdni.github.io`), protocol matches HTTPS. No malicious behavior observed; remains strictly blocked before Affiliate consent.
- **`https://lma.stay22.com/letmeallez.js` (Stay22 LMA):**
  - **Legitimacy:** Confirmed official Stay22 Let Me Allez script (`version d73fe57`, Cloudflare CDN) configured for `aid=roamroutetravel`, `lmaID=6b286fe5a8e2aeb7719176f4`.
  - **Runtime behavior (ONLY after Affiliate consent):** Contacts `www.stay22.com/api/sponsors/any`, `/ext/partner/settings`, `/ext/partner/flags`, `/ext/partner/load`, and `lma.stay22.com/api/deep22`; sets 1 cookie (`__cf_bm` on `.stay22.com`) and 2 `localStorage` keys (`hip22`, `sid22`).
  - **Compliance result:** 0 requests, 0 cookies, and 0 storage keys created before consent or after Decline.

---

## 7. Affiliate Destination Verification (`AT-12`)
All 8 active `tpo.lv` links probed live via `curl -sI` on 2026-12-21:
- `gocity`: `HTTP/2 302` -> `gocity.com/en/rome` (Marker `610329` present) — used only on `index.html` & `links.html` (removed from Amalfi & Portugal).
- `localrent`: `HTTP/2 302` -> `localrent.com/en/italy/` (Marker `610329` present) — used on `index.html`, `links.html`, Sicily, Amalfi (removed from Portugal).
- `autoeurope`: `HTTP/2 302` -> `www.autoeurope.eu/` (Marker `610329` present) — pan-EU valid (used on `index.html`, `links.html`, Sicily, Portugal).
- `welcomepickups`: `HTTP/2 302` -> `www.welcomepickups.com/naples/` (Marker `610329` present) — used on `index.html`, `links.html`, Amalfi (removed from Portugal).
- `kiwitaxi`: `HTTP/2 302` -> `kiwitaxi.com/italy/naples+airport` (Marker `610329` present) — used on `index.html`, `links.html`, Amalfi (removed from Portugal).
- `tiqets`: `HTTP/2 302` -> `www.tiqets.com/en/italy-c71631/` (Marker `610329` present) — used on `index.html`, `links.html`, Amalfi (removed from Portugal).
- `airalo`: `HTTP/2 302` -> `www.airalo.com/europe-esim` (Marker `610329` present) — pan-EU valid across all guides.
- `saily`: `HTTP/2 302` -> `saily.com/esim-europe/` (Marker `610329` present) — pan-EU valid across all guides.

---

## 8. Consent Verification
- Fresh load (all 10 pages): 0 third-party requests, 0 `localStorage` keys, banner visible.
- Decline All + reload: 0 third-party requests, banner hidden, `v2` JSON persisted.
- Analytics Only + reload: 0 affiliate script requests (`emrldtp.cc`/`stay22.com`), analytics enabled.
- Accept All + reload: Drive & Stay22 each load once.
- Withdraw/Reset via footer **Cookie Settings**: storage cleared, page reloaded, 0 third-party scripts, banner restored.

---

## 9. Analytics Verification
- `config/analytics-config.js` defaults to `provider: "none"` (no external beacon fires until Pero supplies GA4 or Umami ID).
- After granting Analytics consent in Playwright, `js/analytics.js` recorded `page_view` and `affiliate_click` events containing `aff_brand`, `aff_dest`, `aff_page`, `aff_placement`, `aff_subid`, `link_domain`, and `utm_source`/`utm_medium`/`utm_campaign`.
- Zero historical traffic or conversion metrics were fabricated.

---

## 10. Owner-Dependent Items Required from Pero Before/At Launch
1. **Legal & Contact Info (`M006-T03`):** Replace `[OWNER_LEGAL_NAME]`, `[OWNER_POSTAL_ADDRESS]`, and `[VERIFIED_CONTACT_EMAIL]` in `privacy-policy.html`, `contact.html`, and `data/affiliate-registry.json` (then run `npm run sync:registry`), and confirm Impressum/DDG legal review.
2. **Author / Editor Identity (`M006-T15`):** Replace `[OWNER_EDITOR_NAME]` in `about.html` and the 3 guides.
3. **Travelpayouts Payout Method (`M006-T09`):** Add PayPal or bank transfer in Travelpayouts -> Finance -> Payouts **before January 9, 2027**, confirm the 5 unverified commission bases, and confirm Stay22 direct Booking.com deeplink format.
4. **GSC & Analytics IDs (`M006-T10`, `M006-T11`):** Supply Google Search Console HTML verification token (for `index.html`) and chosen GA4 Measurement ID or Umami Website ID (for `config/analytics-config.js`).
5. **External Publishing & Social Accounts (`M006-T18`, `M006-T19`, `M006-T20`, `M006-T21`):** Approve renaming/branding social handles (`@airdrophuhter`, `@belgradetripchecks`, `@ViralvaultvideosPG`), complete Google identity verification in YouTube Studio for Short #2, approve removing 1 duplicate Pinterest Pin, and approve publishing the 2 fixed Medium drafts.
6. **Production Release Approval:** Explicit approval to merge `mission-007-execution` into `main` and push to `origin`.

---

## 11. Remaining P2 / P3 & Deferred Tasks
- **`M006-T16` & `M006-T17` (P2):** New content cluster articles (post-release, after GSC & analytics are live).
- **`M006-T18`, `M006-T20`, `M006-T21` (P2 — External):** Social account brand alignment, YouTube Short #2 upload after Google verification, Pinterest duplicate cleanup (review-ready; no external changes made).
- **`M006-T22` (P2 — Deferred):** Command Dashboard v2 upgrade with real JSON data snapshots (deferred until live analytics + weekly reconciliation ledger produce real data).
- **`M006-T23` (P3 — Deferred):** Daily 09:00 CET routine automation (deferred until >= 2 consecutive weeks of verified data).
- **`M006-T24` (P3 — Deferred):** Reapplication to rejected affiliate programs (`DiscoverCars`, `GetYourGuide`, `Viator`, `Omio`) — deferred until verified traffic and partner readiness criteria are met.

---

## 12. Exact Commit Hash
- **Pre-report verified code commit:** `35e38e24e98b72d74291f5a0bb5173b9e3a07bef`
- **Branch head (with this Release Gate Report):** see `git rev-parse mission-007-execution` after commit.

---

## 13. Exact Proposed Production Deployment Changes
Upon Pero's explicit approval (and completion of owner placeholders for legal/contact/GSC/analytics if desired before launch):
- Merge `mission-007-execution` into `main` (fast-forward or merge commit; 32 files changed vs `29e8809c`) and `git push origin main` to deploy via GitHub Pages.
- Verify GitHub Actions CI workflow (`.github/workflows/ci.yml`) passes green on `main`.
- Run post-deploy live check on `https://petargrdni.github.io/roamroute/` and `/assets/og-roamroute.png` (HTTP 200).
