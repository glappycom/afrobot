# AfroBot website

Static site for **AfroBot**, a national youth program in AI agents and robotics.
Born from the African diaspora. Built for every kid who's been left out of tech.

Concept preview: dates, partners and costs on the site are proposals.

## Structure
- `src/pages` and `src/partials` are the source. `npm run site:build` writes the root HTML files. `npm run site:lint` checks them.
- `assets/`: logo and favicon SVGs (official lockup: H3 "Cutout" icon + single-colour "afrobot" wordmark, `logo-afrobot*.svg`; source files in the brand kit. `og-image.png` and `apple-touch-icon.png` are the social and home-screen images).
- `fonts/`: self-hosted Outfit (headings), Inter (body) and Space Grotesk, all under the SIL Open Font License (licence files included).

## Run locally
Open `index.html` in a browser, or serve the folder:

```
python3 -m http.server 8000
```

## Deploy
Deployed on Vercel as a static site from the repository root (`vercel.json`). Pushes to `main` deploy to production.

## Preview switches
- `?static` turns off scroll animations.
- `?header=none` plain paper header (default: bone with a thin clay rule). No full clay backgrounds: clay is accent only.
- `?font=poppins` headline font preview.
- `?logo=e1|d2|a|b|c` archived logo directions (e1 = previous E1 icon + Space Grotesk lockup).
- `?accent=blue` preview with Cobalt #1E4BD2 accents instead of clay (default: clay). Blue share image: `assets/og-image-blue.png` (not wired to the meta tags).
- Default background is steel #E6E8EA (subtle brushed streaks), alternate sections #F1F2F4, lines #CDD2D8, steel header with the clay rule. `?bg=bone` previews the previous bone/paper theme.
- The homepage uses the original McKinney 2024 photograph (AVIF, WebP, and JPEG), not the background-removed cutout. The page background is white. Type is self-hosted Public Sans. The action color is deep orange `#B9380F`.
- `?hero=static` shows the homepage hero still, caption, and footage placeholder without the scroll reveal. The default hero widens that still as the page scrolls.

## Register interest form
- The form (`#interest`) posts JSON to `/api/interest` (Vercel function, `api/interest.js`). It validates fields, drops spam (hidden `website` honeypot, too-fast submits) and stores each submission as a private JSON file in the Vercel Blob store `afrobot-interest` (env `BLOB_READ_WRITE_TOKEN`, added automatically).
- `GET /api/interest-export` with `Authorization: Bearer $INTEREST_EXPORT_TOKEN` returns all submissions (rows match the Google Sheet "AfroBot Interest" columns); `DELETE /api/interest-export?id=<id>` removes one.
- Direct Google Sheet writes switch on when `GOOGLE_SERVICE_ACCOUNT_JSON` and `SHEET_ID` are set and the sheet is shared with the service account email.
