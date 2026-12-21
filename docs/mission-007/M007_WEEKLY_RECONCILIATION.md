# M006-T12 — UTM Convention & Weekly Affiliate Reconciliation Workflow

- **Cadence:** Manual every **Monday** (do NOT automate the 09:00 CET routine until >= 2 consecutive weeks of verified analytics + partner data exist — `M006-T23` remains deferred).
- **Ledger Template:** `data/reconciliation-template.csv`

---

## 1. Standard UTM Naming Convention (All External Distribution)
Always tag external links pointing to `https://petargrdni.github.io/roamroute/...` with lowercase, hyphenated UTM parameters (also supported via `window.RoamRouteAnalytics.buildUtmUrl(url, opts)`):

| Parameter | Allowed Values / Pattern | Example |
|---|---|---|
| `utm_source` | `tiktok`, `youtube`, `pinterest`, `x`, `medium`, `newsletter` | `tiktok` |
| `utm_medium` | `social`, `video`, `pin`, `editorial`, `bio` | `video` |
| `utm_campaign` | `YYYY-MM_<destination>_<topic>` | `2026-12_sicily_deposit-trap` |
| `utm_content` | `<format>_<variant>` (optional) | `short_01` |

---

## 2. Weekly Reconciliation Formula (Every Monday)
For the preceding 7-day window (Mon–Sun CET), log one row per active `aff_brand` + `aff_subid` into a copy of `data/reconciliation-template.csv`:

1. **Site Outbound Clicks (`site_affiliate_clicks`)**: From GA4 / Umami `affiliate_click` events (consented visitors only).
2. **Partner Clicks (`partner_clicks`)**: From Travelpayouts (Statistics -> by SubID) and Stay22 Hub.
   - *Expected relationship:* `partner_clicks >= site_affiliate_clicks` because visitors who decline analytics cookies can still click static direct `tpo.lv` links.
   - **Health Alert Rule:** If `partner_clicks < 0.70 * site_affiliate_clicks` for any SubID, immediately inspect the redirect (`curl -sI`) and SubID mapping for broken links or tracking loss.
3. **Revenue Funnel:** Record `pending_bookings`, `confirmed_bookings`, `pending_commission_usd`, `approved_commission_usd`, and `paid_usd`. Never count pending commissions as realized revenue.

---

## 3. Explicit Attribution Limitations
- **Cross-device loss:** Clicking on mobile social and booking later on desktop breaks affiliate cookies.
- **In-app browser isolation:** TikTok/X/Pinterest in-app browsers isolate cookies from Safari/Chrome.
- **Cookie window expiration:** Bookings completed after 30d (Localrent, AutoEurope, Kiwitaxi, Tiqets, Airalo, Saily), 45d (Welcome Pickups), or 90d (Go City) are not attributed.
- **Stay22 pre-consent gap:** Until direct Stay22 deeplinks are confirmed (`M006-T09`), declined-consent hotel clicks are not attributed.
