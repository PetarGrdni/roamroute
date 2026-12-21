# Mission 008 — Phase A: Baseline & Discovery Audit

**Date:** 2026-12-21 (CET)
**Production URL:** `https://petargrdni.github.io/roamroute/`
**Baseline Production Commit (pre-M008):** `63c193dd5e00b8c7adc4da3c5791c1a229356809`
**Budget:** €0 (free public tools and local headless Chrome only)

---

## 1. Verified Production Baseline (All 11 Published Pages)

Measured directly against local release files matching `63c193d` and live HTTP/Playwright checks on `https://petargrdni.github.io/roamroute/`:

| Page | Words (Pre-M008) | Title Chars | Meta Desc Chars | H1 / H2 | JSON-LD (Pre) | Affiliate Links (Pre) | Robots / Canonical |
| --- | ---: | ---: | ---: | --- | --- | ---: | --- |
| `/` (`index.html`) | 268 | **70** (clips) | 127 | 1 / 2 | None | 8 | indexable / `/` |
| `/links.html` | 716 | 61 (`(/links)`) | **199** (clips) | 1 / 1 | None | 19 | indexable / `/links.html` |
| `/links/` (`links/index.html`) | 6 | 52 | 163 | 0 / 0 | None | 0 | `noindex, follow` → `/links.html` |
| `/about.html` | 205 | 51 | 129 | 1 / 2 | None | 0 | indexable / `/about.html` |
| `/contact.html` | 102 | 49 | 108 | 1 / 0 | None | 0 | indexable / `/contact.html` |
| `/affiliate-disclosure.html` | 230 | 52 | 115 | 1 / 3 | None | 0 | indexable / `/affiliate-disclosure.html` |
| `/privacy-policy.html` | 517 | **69** (clips) | **179** (clips) | 1 / 4 | None | 0 | indexable / `/privacy-policy.html` |
| `/cookie-policy.html` | 203 | 47 | 91 | 1 / 2 | None | 0 | indexable / `/cookie-policy.html` |
| `/guides/sicily-car-rental-guide.html` | 891 | 55 | 151 | 1 / 5 | Article + FAQPage (**hidden**) | 9 | indexable / self |
| `/guides/amalfi-coast-day-trips-tickets.html` | **659** | 62 visible | 160 | 1 / 5 | Article + FAQPage (**hidden**) | 14 | indexable / self |
| `/guides/7-day-portugal-road-trip.html` | 862 | 61 | 161 | 1 / 5 | Article + FAQPage (**hidden**) | 9 | indexable / self |

### Verified Technical Infrastructure
- **`sitemap.xml`:** HTTP 200 (`application/xml`), 10 canonical URLs (correctly excludes `noindex` `/links/`), `lastmod` `2026-12-21`.
- **`robots.txt`:** HTTP 200 (`text/plain`), `User-agent: * / Allow: /` + valid `Sitemap:` directive.
- **HTTP Headers:** All pages return `200 OK`, `text/html; charset=utf-8`, `Cache-Control: max-age=600`, no `X-Robots-Tag` blocking.
- **Analytics:** `config/analytics-config.js` has `provider: "none"` (safely disabled).
- **Consent Gating:** Fresh visitors trigger 0 tracking requests; Travelpayouts Drive & Stay22 load strictly after opt-in.

---

## 2. Live Mobile Performance & Usability (390×844 Headless Chrome)

Measured live on `https://petargrdni.github.io/roamroute/` (fresh visitor, mobile viewport `390×844`):

| Route | TTFB (ms) | DCL (ms) | Load (ms) | Requests | Transfer Size | Horizontal Overflow | Base Font |
| --- | ---: | ---: | ---: | ---: | ---: | --- | ---: |
| `/` | 69 | 223 | 229 | 6 | 62.9 KB | `false` (390/390) | 16px |
| `/links.html` | 60 | 129 | 136 | 6 | 80.5 KB | `false` (390/390) | 16px |
| `/guides/sicily-car-rental-guide.html` | 60 | 121 | 129 | 6 | 68.8 KB | `false` (390/390) | 16px |
| `/guides/amalfi-coast-day-trips-tickets.html` | 54 | 108 | 122 | 6 | 67.8 KB | `false` (390/390) | 16px |
| `/guides/7-day-portugal-road-trip.html` | 73 | 120 | 124 | 6 | 67.6 KB | `false` (390/390) | 16px |

**Assessment:** Static HTML/CSS performance is already fast (<250 ms full load, ~63–81 KB total transfer, zero horizontal overflow, 16px readable mobile body copy). Speed is **not** a bottleneck — **indexing, search relevance, structured data compliance, and distribution** are the bottlenecks.

---

## 3. Critical SEO, Content & Accuracy Gaps Found

1. **Hidden `FAQPage` JSON-LD (Critical Policy Issue):** All 9 `FAQPage` questions (3 per guide) existed only in JSON-LD and were **not rendered in visible HTML** — violating Google's Structured Data visibility guideline.
2. **SERP Title & Meta Description Truncation:** `index.html` title (70 chars), `links.html` description (199 chars + literal `(/links)` in title), and `privacy-policy.html` title/desc (69 / 179 chars) exceeded Google display windows.
3. **Missing Sitewide Structured Data:** No `WebSite`/`Organization` JSON-LD on `index.html`, no `CollectionPage`/`BreadcrumbList` on `links.html`, no `BreadcrumbList` or `Article.image` on the 3 guides.
4. **Inaccurate / Mismatched Copy on `index.html`:**
   - Homepage Amalfi Coast card title referenced **Go City**, which is Rome-only and intentionally excluded from the Amalfi guide.
   - Hero copy claimed *"field-tested"* guides across *"Greece, and Croatia"* despite no published Greece/Croatia pages.
5. **Thin Homepage & Amalfi Guide:** `index.html` (268 words) lacked a destination comparison overview; `amalfi-coast-day-trips-tickets.html` (659 words) lacked a **Ferry vs. SITA Bus vs. Private Transfer** comparison table and a **Capri timing checklist**.
6. **Missing Above-the-Fold CTA Box on Portugal Guide:** Unlike Sicily and Amalfi, `7-day-portugal-road-trip.html` lacked a structured top `.cta-box`.

---

## 4. Public Search Demand Research (Qualitative, No Invented Volumes)

Observed via live public web search on 2026-12-21 (free public SERP inspection — no paid keyword tools, no invented monthly search volumes or KD scores):

- **Sicily Car Rental (`renting a car in Sicily tips ZTL insurance costs`):**
  - Top ranking pages consistently address: **deposits & debit card acceptance**, **Catania (CTA) vs. Palermo (PMO) pickup & one-way fees**, **ZTL camera zones**, **IDP/document rules**, and **broker vs. counter excess insurance**.
  - *RoamRoute positioning:* Strong fit for Localrent (debit card / low deposit filter) + AutoEurope (major airport desks).
- **Amalfi Coast Transport (`Amalfi Coast transport ferry vs bus vs private transfer`):**
  - Top ranking pages focus directly on **Ferry vs. SITA Bus vs. Private Driver/Transfer** by season, luggage friction, and whether a private transfer from Naples is worth it.
  - *RoamRoute positioning:* Direct fit for Welcome Pickups & Kiwitaxi (Naples airport transfers) + Tiqets (Pompeii/Herculaneum mobile tickets).
- **Capri Day Trips (`Capri day trip tickets ferry Blue Grotto timing tips`):**
  - Top ranking pages emphasize **early morning hydrofoil timing**, **Blue Grotto weather closures**, **return ferry sell-outs**, and **Marina Grande funicular vs. Anacapri bus**.
- **Portugal Road Trip (`7 day Portugal road trip itinerary car rental Via Verde tolls`):**
  - Top ranking pages center on **Lisbon → Sintra → Alentejo → Algarve routing**, **when to pick up the rental car (not Day 1 in Lisbon)**, **Via Verde electronic gantry tolls on the A22**, and **Benagil Cave access restrictions**.
