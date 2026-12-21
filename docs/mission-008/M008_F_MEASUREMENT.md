# Mission 008 — Phase F: Zero-Cost Measurement Framework

**Date:** 2026-12-21 (CET)
**Rule:** Do **not** activate analytics (`config/analytics-config.js` remains `provider: "none"`) or alter GDPR/TDDDG consent gating without explicit owner approval.

---

## 1. Evaluation of Free (€0) Measurement Options

| Option | Cost | Consent Impact | What It Measures | Recommendation |
| --- | --- | --- | --- | --- |
| **Google Search Console (GSC)** | **€0** | **None** (server/search-side, zero cookies or browser scripts) | Organic impressions, organic clicks, Search CTR, average position, indexed URLs, landing-page queries | **ACTIVATE FIRST (Owner Action)** — zero privacy overhead, essential for organic SEO |
| **Travelpayouts Dashboard (Marker `610329`)** | **€0** | Already built into outbound `tpo.lv` links + placement SubIDs | Outbound affiliate clicks per partner & placement (`site_sicily_guide_*`, `site_amalfi_guide_*`, `site_portugal_guide_*`, `site_links_*`, `site_home_hub_*`), pending bookings, confirmed conversions, earned commission | **ACTIVE NOW** — primary revenue truth source |
| **Stay22 Hub (`aid: roamroutetravel`)** | **€0** | Consent-gated (`affiliate: true`) | Hotel clicks, bookings, confirmed commission | **ACTIVE NOW** — track alongside Travelpayouts |
| **Umami Cloud (Free Hobby Tier)** | **€0** (up to 100k events/mo) | Already supported in `js/analytics.js` (consent-gated under `analytics: true`) | Pageviews, landing pages, referrers, device split | **OPTIONAL LATER** — only activate after GSC shows >100 monthly organic clicks and owner approves |
| **GoatCounter (Free non-commercial / self-hosted)** | **€0** (non-commercial only) | Must still respect consent policy | Lightweight pageviews | **NOT RECOMMENDED** — RoamRoute is a commercial affiliate site; stick to GSC + Umami if/when needed |
| **Plausible Cloud** | Paid (no free tier) | N/A | N/A | **REJECTED** (€0 budget rule) |

---

## 2. Consent-Respecting Attribution Without Extra Trackers

RoamRoute already embeds **placement-level SubIDs** via `config/affiliate-config.js` (e.g., `site_sicily_guide_localrent-italy_2026-12`, `site_amalfi_guide_tiqets-italy_2026-12`, `site_portugal_guide_autoeurope-eu_2026-12`, `site_links_table_*`, `site_home_hub_*`).
- This lets you measure **which exact page and placement** generated each Travelpayouts click and commission at **€0 cost** and with **zero additional tracking scripts**.

---

## 3. Weekly Zero-Cost Reporting Template (Measured vs. Estimated)

Use this single table every Monday (10 minutes/week). **Never mix measured data with estimates.**

| Week Starting | Source Type | Landing Page | Organic Impressions (GSC) | Organic Clicks (GSC) | Search CTR (%) | Affiliate Clicks (TP + Stay22) | Outbound Click Rate (%) | Pending Bookings | Confirmed Conversions | Commission Earned (€) |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `2026-12-21` | **Measured** | `/` | `TBD (GSC)` | `TBD (GSC)` | `—` | `0` | `—` | `0` | `0` | `€0.00` |
| `2026-12-21` | **Measured** | `/guides/sicily-car-rental-guide.html` | `TBD (GSC)` | `TBD (GSC)` | `—` | `0` | `—` | `0` | `0` | `€0.00` |
| `2026-12-21` | **Measured** | `/guides/amalfi-coast-day-trips-tickets.html` | `TBD (GSC)` | `TBD (GSC)` | `—` | `0` | `—` | `0` | `0` | `€0.00` |
| `2026-12-21` | **Measured** | `/guides/7-day-portugal-road-trip.html` | `TBD (GSC)` | `TBD (GSC)` | `—` | `0` | `—` | `0` | `0` | `€0.00` |
| `2026-12-21` | **Measured** | `/links.html` | `TBD (GSC)` | `TBD (GSC)` | `—` | `0` | `—` | `0` | `0` | `€0.00` |

### Clear Definitions (Anti-Vanity Rules)
- **Measured Data:** Numbers read directly from Google Search Console, Travelpayouts Finance/Reports (Marker `610329`), and Stay22 Hub.
- **Estimates:** Any projection (e.g., expected payout from a pending booking before cancellation window closes) must be labeled `[ESTIMATE]` and kept out of the `Commission Earned (€)` column until marked **Confirmed / Payable** by the network.
- **Clicks ≠ Revenue:** A click on `tpo.lv` is an intent signal only. Revenue is counted strictly on **Confirmed Conversions** after travel completion / lock-in.
