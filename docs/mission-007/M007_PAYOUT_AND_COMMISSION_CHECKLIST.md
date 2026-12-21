# M006-T09 — Travelpayouts Payout & Commission Verification Checklist

- **Operator:** Pero Berić (Owner Action Required — Agent Kai does NOT enter financial details or accept partner terms)
- **Deadline for Payout Method:** Before **January 9, 2027** (Travelpayouts monthly payout cutoff)
- **Travelpayouts Project:** `621468` (*Petargrdni*) | **Marker:** `610329`
- **Stay22 Account:** `aid: roamroutetravel`, `lmaid: 6b286fe5a8e2aeb7719176f4`

---

## 1. Add Payout Method in Travelpayouts (Before Jan 9, 2027)
1. Log in to **Travelpayouts Dashboard** -> **Finance** -> **Payouts** -> **Payment details**.
2. Choose your preferred payout method:
   - **PayPal:** Minimum payout threshold **$50** (fastest to reach for an early-stage site).
   - **Bank transfer (EUR/USD):** Minimum payout threshold **400 EUR / 400 USD**.
3. Enter your legal beneficiary details and tax residency information accurately.
4. Save and confirm the status shows **Active / Verified**.
5. Capture a confirmation screenshot for acceptance test `AT-17`.

---

## 2. Confirm Unverified Commission Bases & Terms (5 Programs)
Mission 006 identified 5 active programs whose exact commission basis (**B** = % of gross booking value vs **P** = % of brand/broker profit) or special conditions were not yet confirmed from official partner terms. Open each program's **Terms & Conditions** tab in Travelpayouts (and Stay22 dashboard) and record the confirmed values in `data/affiliate-registry.json`, then run `npm run sync:registry`:

| Brand | Current Registry Rate | Item to Verify | Confirmed Value (Owner to Fill) |
|---|---|---|---|
| **AutoEurope (EU, UK)** | 4.4–8% | Confirm whether basis is Gross Booking Value (B) or Net Rental / Profit (P), and whether insurance/extras are excluded. | `[ ] B / [ ] P — Notes: ________` |
| **Welcome Pickups** | 8–9% | Confirm basis (B vs P) and whether airport-only or all rides qualify. | `[ ] B / [ ] P — Notes: ________` |
| **Kiwitaxi** | 9–11% | Confirm basis (B vs P) and cancellation hold period. | `[ ] B / [ ] P — Notes: ________` |
| **Saily eSIM** | 15% (B) | Confirm whether 15% applies to first purchase only or renewals, and whether any cap applies. | `[ ] First only / [ ] All — Notes: ________` |
| **Booking.com via Stay22** | Variable | Confirm Stay22 revenue-share % and payout threshold/schedule in Stay22 Hub. | `Rate: ____% | Threshold: ____` |

---

## 3. Resolve Stay22 Pre-Consent Hotel Attribution Leak (`F-008`)
- **Current behavior:** All 7 `stay22_hotels` CTAs currently link to raw `https://www.booking.com/`. When a visitor declines Affiliate Scripts (or clicks before consenting), Stay22's `letmeallez.js` is blocked, so the click is **not monetized**.
- **Owner action:**
  1. Log in to **Stay22 Hub** -> **Link Generator / Allez Deeplinks**.
  2. Confirm the official direct Stay22 Booking.com deeplink format for `aid=roamroutetravel` (without violating GDPR/TDDDG or Stay22 terms).
  3. Supply the verified direct deeplink(s) so Kai can add them to `data/affiliate-registry.json` under `brands.stay22_hotels.directAffiliateUrl` (and per-destination slots for Sicily, Amalfi, and Portugal) and re-run `npm run sync:registry`.

---

## 4. Optional: Generate Per-Placement `tpo.lv` Shortlinks (Travelpayouts Link Generator)
- Travelpayouts `tpo.lv` shortlinks encode their SubID server-side at creation time.
- Today, `js/analytics.js` tracks placement-level clicks in first-party analytics (after Analytics consent), while `data/affiliate-registry.json` already provides `placements.<key>.url` slots.
- When ready for placement-level SubID attribution directly inside Travelpayouts reporting, generate dedicated `tpo.lv` links for high-priority placements (e.g., `links_table`, `links_card`, `sicily_guide`, `amalfi_guide`, `portugal_guide`) and paste them into `data/affiliate-registry.json`, then run `npm run sync:registry`.
