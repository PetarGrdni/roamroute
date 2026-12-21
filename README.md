# RoamRoute — Hybrid Travel Affiliate Website (Travelpayouts + Stay22)

Static, ultra-fast English travel website built for **Mediterranean & European Self-Drive Road Trips & Day Tours**, designed for 95+ Core Web Vitals and 1-click deployment to **Vercel**, **Cloudflare Pages**, or **Netlify**.

## Quick Start (3 Steps)

1. **Add your affiliate IDs**: Open `config/affiliate-config.js` and replace:
   - `travelpayouts.markerId`
   - `travelpayouts.driveScriptUrl` (from Travelpayouts Dashboard -> Tools -> Drive)
   - `stay22.lmaid` (and set `enableNovaScript: true` — keep Drive Targeted Offers **OFF** to avoid dual AI pop-ups)
   - Each brand's `baseUrl` with your approved Travelpayouts / Stay22 deep links.
2. **Deploy**:
   - **Vercel**: Drag & drop this folder or push to GitHub and import into Vercel (`vercel.json` enables clean URLs like `/links`).
   - **Netlify**: Drag & drop this folder into Netlify Drop (`netlify.toml` included).
   - **Cloudflare Pages**: Connect GitHub repo or upload static folder directly.
3. **Connect Social Bios**: Point TikTok, Instagram, and YouTube bio links to `https://yourdomain.com/links`. All links on `/links` automatically carry `soc_bio_*` SubIDs.

## Compliance Built-In
- **FTC & German § 5a UWG**: Above-the-fold affiliate disclosure on every guide + dedicated `affiliate-disclosure.html`.
- **GDPR/DSGVO & TDDDG**: `js/consent-and-affiliates.js` blocks Travelpayouts Drive and Stay22 scripts until the visitor clicks Accept.
- **Hong Kong Third-Country Transfer**: `privacy-policy.html` explicitly discloses Go Travel Un Limited (Hong Kong, reg. no. 1658681) and the absence of an EU GDPR adequacy decision.
