# By.Seam (Local DEMO)

Premium personal-shopping demo. **English LTR throughout; the company policy
section (`#policy`) is in Arabic RTL** — the only Arabic on the site.
Pricing formula everywhere: **selected price × 16 + 75 EGP per item**
(sale price if shown, else current listed price; crossed-out/coupon ignored).
Air shipping 10–15 days; 50% deposit to confirm, remaining on delivery.
Fully local (`localStorage` key `byseam_v1`): no backend, no real payment,
nothing published. Catalog items/prices are DEMO examples.

## Run
Open `index.html`, or `python3 -m http.server 8765` → `http://localhost:8765/#home`
Routes: `#home #shop #request #how #account #admin #checkout #track #links #policy`
Self-test: `index.html?test=1` (20 checks).

## Structure
- `index.html` — shell, header/footer, cart drawer, modal, bottom nav
- `css/` — layered design system; `ultimate-v9.css` = current premium/minimal system
- `js/data.js` — 12 demo products (price = selected source price), categories, i18n
- `js/app.js` — state, router, views, formula pricing, cart/checkout, account,
  admin, concierge, Arabic policy view, calculator
- `screenshots/` — headless Chromium QC captures
