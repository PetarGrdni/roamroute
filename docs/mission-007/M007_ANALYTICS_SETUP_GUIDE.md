# M006-T10 & M006-T11 — Google Search Console & Analytics Setup Guide

- **Owner Action Required:** Creating Google Search Console and GA4 or Umami accounts requires Pero's Google/Umami login and authorization.
- **Compliance Rule:** External analytics scripts remain completely disabled (`provider: "none"`) until Pero supplies the real ID, and even after configuration they load **only** when a visitor opts in to the **Analytics** consent category.

---

## 1. Google Search Console (GSC) Setup (`M006-T10`)
1. Open [Google Search Console](https://search.google.com/search-console) and add a **URL-prefix property**:
   - `https://petargrdni.github.io/roamroute/`
2. Select **HTML tag** verification and copy the `content="..."` token.
3. Replace the `GSC_VERIFICATION_META_PLACEHOLDER` comment in `index.html` with:
   ```html
   <meta name="google-site-verification" content="YOUR_TOKEN_HERE" />
   ```
4. After deployment to `main`, click **Verify** in GSC.
5. In GSC -> **Sitemaps**, submit:
   - `https://petargrdni.github.io/roamroute/sitemap.xml`
6. Verify `robots.txt` (`https://petargrdni.github.io/roamroute/robots.txt`) is readable and all 10 canonical URLs in `sitemap.xml` are discovered without errors.

---

## 2. Consent-Gated Analytics Activation (`M006-T11`)
Choose **one** free provider:
- **Option A — Umami Cloud Free (Recommended for EU/GDPR simplicity):** Cookieless-capable, lightweight, clean outbound event reporting.
- **Option B — Google Analytics 4 (GA4):** Native integration with GSC and custom event parameters (`aff_brand`, `aff_dest`, `aff_page`, `aff_placement`, `aff_subid`, `link_domain`, `utm_*`).

### Activation Steps
1. Open `config/analytics-config.js`.
2. Set `provider` to `"ga4"` or `"umami"` and replace the placeholder ID with your real ID.
3. Run `npm test` to confirm 0 requests fire before consent or after Decline, and that `page_view` + `affiliate_click` fire only after Analytics consent.
