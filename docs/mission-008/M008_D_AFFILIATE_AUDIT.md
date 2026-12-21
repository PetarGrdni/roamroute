# Mission 008 — Phase D: Affiliate Conversion Audit

**Date:** 2026-12-21 (CET)
**Affiliate Network Scope:** 8 active Travelpayouts partners (Marker `610329`, Project `621468`) + Stay22 (`aid: roamroutetravel`, `lmaid: 6b286fe5a8e2aeb7719176f4`). Zero partner changes, zero URL changes, zero consent/tracking changes.

---

## 1. Inventory of All 8 Active Travelpayouts Partners + Stay22

| Partner | Active `tpo.lv` URL | Verified Geographic Scope | Pages Present (Post-M008) | Relevance & Accuracy Verdict |
| --- | --- | --- | --- | --- |
| **Localrent** | `https://localrent.tpo.lv/yy4XFuMy` | Italy (Sicily, Campania, nationwide) | `index`, `links`, `sicily`, `amalfi` | **PASS** — strong debit/low-deposit match in Sicily |
| **AutoEurope** | `https://autoeurope.tpo.lv/xJu2IyU4` | Pan-Europe & UK (Italy, Portugal) | `index`, `links`, `sicily`, `portugal` | **PASS** — strong major airport fleet match in Sicily & Portugal |
| **Go City** | `https://gocity.tpo.lv/vIgLkeXt` | Rome, Italy (city pass) | `index`, `links` | **FIXED IN M008** — removed misleading Go City text from Amalfi card on `index.html` |
| **Tiqets** | `https://tiqets.tpo.lv/kNPDKcE8` | Italy & Europe mobile tickets | `index`, `links`, `amalfi` | **PASS** — directly matches Pompeii/Herculaneum/Naples intent |
| **Welcome Pickups** | `https://tpo.lv/JbEIB4Wu` | Naples & Europe airport transfers | `index`, `links`, `amalfi` | **PASS** — directly matches NAP → Sorrento/Positano intent |
| **Kiwitaxi** | `https://kiwitaxi.tpo.lv/dO6GO2lf` | Naples & Europe resort/group vans | `index` (**added**), `links`, `amalfi` | **IMPROVED IN M008** — added to `index.html` Booking Hub |
| **Airalo** | `https://airalo.tpo.lv/mpxvSZPD` | Europe regional eSIM | `index`, `links`, `sicily`, `amalfi`, `portugal` | **PASS** — relevant across all 3 self-drive/day-trip guides |
| **Saily** | `https://saily.tpo.lv/OGcjuWBd` | Europe regional eSIM | `index`, `links`, `sicily`, `amalfi`, `portugal` | **PASS** — clear secondary comparison option |
| **Stay22 (Booking.com)** | `https://www.booking.com/` (rewritten post-consent) | Pan-Europe coastal hotels | `index`, `links`, `sicily`, `amalfi`, `portugal` | **PASS** — strictly consent-gated |

---

## 2. Conversion Audit Findings & Implemented Fixes

### Findings Identified
1. **Misleading Homepage Card Copy (Fixed):** `index.html` Amalfi card title previously said *"Tiqets, Go City & Transfers"* even though Go City is Rome-only. **Fixed** to *"Tickets, Ferries & Transfers"*.
2. **Missing Above-the-Fold CTA Box on Portugal Guide (Fixed):** `guides/7-day-portugal-road-trip.html` had no top `.cta-box` (unlike Sicily and Amalfi), forcing mobile readers to scroll past multiple sections before seeing a primary button. **Fixed** by adding a clean 2-button `.cta-box` (AutoEurope + Airalo) with registered `portugal_guide` placement keys.
3. **Unclear Post-Click Expectation (Fixed):** Generic labels like `"Hotels"`, `"AutoEurope"`, `"Tiqets"` on `index.html` and tables did not clarify that clicking opens the partner's live booking search in a new tab. **Fixed** by upgrading button copy to action verbs (`Check Localrent Italy →`, `Compare AutoEurope →`, `Compare Hotels →`) and adding plain-language expectations above the Booking Hub and `links.html` table.
4. **Kiwitaxi Omitted from Homepage Hub (Fixed):** Added Kiwitaxi to the `index.html` Transfers & Hotels card using the already-registered `home_hub` placement key.
5. **Affiliate Disclosures (Verified PASS):** Every commercial page (`index.html`, `links.html`, all 3 guides) displays a prominent FTC & EU § 5a UWG `.disclosure-bar` **above the first affiliate link** and uses `rel="sponsored nofollow noopener"` on 100% of partner anchors.
6. **Repetition Check (Verified Balanced):** No partner link is spammed in consecutive paragraphs; placements follow a predictable pattern (top CTA box → comparison table → contextual inline mention).

---

## 3. Compliance & Safety Verification
- **0** rejected brands (`DiscoverCars`, `GetYourGuide`, `Viator`, `Omio`) anywhere in public HTML.
- **0** changes to `tpo.lv` destination URLs or `data/affiliate-registry.json`.
- **0** changes to GDPR/TDDDG consent gating or `analytics-config.js` (`provider: "none"`).
