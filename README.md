# By.Seam

By.Seam is a personal-shopping service for Shein UAE. A customer picks what they want from the UAE catalogue, By.Seam quotes the delivered price in Egyptian pounds, and the order is confirmed over WhatsApp.

Live: https://byseam.pages.dev

## How it works

- The front end is static: HTML, CSS and vanilla JavaScript on Cloudflare Pages.
- Prices come from a price book on a Cloudflare Worker API (`byseam-api.morida12112000.workers.dev`). The AED price of each item is set there by hand, and the cart reads from that table instead of trusting the catalogue.
- Checkout hands the order to WhatsApp with the items and the total already filled in.

## Structure

- `index.html` - shell, header and footer, cart drawer, modal, bottom nav
- `css/` - design system
- `js/data.js` - catalogue, categories
- `js/app.js` - state, router, views, cart, checkout, account, admin

## Run locally

    python3 -m http.server 8765

Then open http://localhost:8765
