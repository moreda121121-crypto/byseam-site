# By.Seam — v10/v11 English, delivery, WhatsApp, logo, images, luxury refinement (2026-12-29)

## English audit
- Full copy pass across home, Discover, Request, How it works, Account, Admin,
  checkout, cart drawer, product modal, concierge, support, toasts, empty
  states, forms, automation and status labels. British spelling kept
  consistent (favourites, colour, catalogue, personalisation).
- "Hello, lovely/lovies" → **"Hello, girls."** everywhere, including the
  welcome popup and the WhatsApp order message.
- Examples fixed: "Request cart" → "Your cart"; bare "Empty."/"Done." →
  clear empty/success states ("Order received."); "Your order status,
  exposed" → "Track every stage"; "Contact: soon." → real WhatsApp contact;
  "1 items" → "1 item"; toast checkmark wrapping removed.
- Site remains English only, except the Arabic company policy.

## Money: item-by-item, delivery, deposit
- Cart and checkout list every item line: name × qty, formula
  (selected price × 16 + 75 EGP each), per-item EGP and line total.
- **Items subtotal**, delivery-location selector (Cairo / Giza / Alexandria /
  Other governorate; no invented per-area fees), **Egypt delivery: From
  95 EGP**, arrival 10–15 days, **Estimated grand total: From … EGP**
  clearly labelled as using the minimum delivery fee, final fee confirmed
  for the exact location before dispatch.
- **Deposit decision, stated on site:** 50% deposit applies to the **items
  total only**. Due on delivery = remaining items balance + Egypt delivery.
- Verified example: Wool coat 2,955 EGP → items 2,955 + delivery from 95 =
  estimated grand total from 3,050 EGP; deposit 1,478 EGP; due on delivery
  from 1,572 EGP. Calculator and whole-cart import show the same breakdown.
- Arabic policy updated: delivery starts at 95 جنيهًا and varies by location;
  deposit is 50% of the items total; the rest plus delivery is paid on
  delivery.

## WhatsApp (+20 111 720 0732 → wa.me/201117200732)
- Confirmed By.Seam number installed (not the NEXORA number): floating
  WhatsApp button with logo, footer contact + "WhatsApp By.Seam", links-hub
  WhatsApp chip, How-it-works/support "Chat on WhatsApp", and checkout/order
  flow with message preview + copy button.
- Prefilled English order message: "Hello, girls. I would like to confirm my
  By.Seam order …" with item lines, items total, Egypt delivery from 95 EGP,
  estimated grand total, 50% deposit on items, due on delivery, name/phone/
  address and 10–15-day arrival. The customer reviews and sends it manually;
  nothing is auto-sent.
- Link test: generated order link decoded and verified in headless Chromium
  (correct number, item line, totals, deposit, due-on-delivery).

## Logo (supplied file, 1120×747 — the quality ceiling)
- Header: cropped gold hanger mark (720×452) beside By.Seam wordmark.
- Welcome popup and footer: full logo. Favicon 512×512, Apple touch 180×180,
  Open Graph/Twitter image 1200×630 (logo placed at 900×600, no excessive
  upscale). Aspect ratio preserved everywhere.

## Image quality (honest sizes)
- All editorial/product photography re-downloaded at original Pexels size
  (originals 1,900–7,728px wide; hero original 5,257×7,885) and encoded as
  responsive WebP variants 960 / 1600 / 2560px wide at quality 90
  (hero/CTA 92), served with srcset/sizes per context (hero 100vw mobile /
  55vw desktop, cards 100/50/33vw, etc.) and a responsive hero preload.
- Two originals cap below 2560px (p5 sunglasses 1,900px, p11 watch 2,500px);
  their largest variant is 1600px — not upscaled, not called 4K.
- Retina-sharp on mobile and desktop; lazy below the fold, eager hero only.

## Buttons and motion
- Shop / Send a link: cut-corner editorial shape, double inner frame, shine
  sweep, arrow capsule, hover/focus/active states, 60px hero touch height.
- Hydraulic cinematic image motion throughout: 3.2s hero settle, 1.6s
  cubic-bezier(.16,1,.3,1) image transitions, mask reveals, hover zoom/lift;
  prefers-reduced-motion respected.

## v11 luxury refinement (no rebuild)
- Structure, split hero, features and business logic preserved. Refined:
  ivory/cream/espresso/terracotta/muted-gold palette, blurred hairline
  header, logo framing, typography tightening, hero crop/colour, deeper
  terracotta CTA, card/panel gold hairlines and shadows, footer gradient +
  gold links, bottom-nav blur, form focus states. Two visual QC passes
  (screenshots inspected; fixed literal `<br>` in footer note, blue footer
  link, invisible welcome Shop button, toast wrap).

## Phase 2 visual audit + weakest-3 refinement
- Audited: brand signature, editorial composition, hero, typography, colour,
  imagery, Discover/cards, Request, trust, navigation, cart, account, motion/
  scroll, interactions, empty/loading states, welcome modal, responsive,
  accessibility, performance.
- Critical: none remaining. Important fixed: literal `<br>` in footer note,
  blue footer link, invisible welcome Shop button, toast wrap, "1 items".
- Weakest 3 refined again: (1) Send-a-link stray underline inside cut-corner
  frame removed; (2) mobile header now shows By.Seam wordmark beside hanger
  mark; (3) footer logo/giant-word composition breathing room + opacity.
- Polish: gold focus-visible ring, tap-highlight off, hover lift disabled on
  touch, duplicate responsive image sets deduplicated (p2/p3/p4 alias to
  canonical photo) for performance.
- Final pass: 9 routes × 390/1440 — overflow 0, broken images 0, WhatsApp
  links present on every route (3–4), JS exceptions 0, self-test 23/23.

## Phase 3 signature differentiation (100-detail review, weakest-5)
- Original motif: **the seam stitch** — restrained dashed muted-gold stitch
  lines on eyebrows, product/quick-tile inner frames, welcome points and
  footer edge, tying the hanger logo to the By.Seam name without noise.
- Weakest-5 improved: mobile brand wordmark, Send-a-link frame artifact,
  footer composition, welcome density on mobile, cart summary row wrapping.
- All-pages visual testing: screenshots/v11-{home,shop,request,how,account,
  admin,track,links,policy}-390.png captured and spot-inspected (home/shop/
  request); 9 routes × 390/1440 overflow 0, broken images 0, exceptions 0.
- Functional regression: self-test 23/23 PASS, WhatsApp order link verified,
  pricing/delivery/deposit logic unchanged. Everything preserved; no rebuild,
  not published.

## Final creative excellence + minimal headings
- High-impact only, no rebuild: restrained film grain, hero seam-stitch rail,
  typography rhythm, stitched price tags, panel depth, consistent
  micro-interactions, quick-tile lift.
- Headings few and very simple: nav chapter numbers (01–06), hero caption,
  section eyebrows and step numbers removed/hidden; welcome/policy labels
  kept. Simple headings remain (Discover / Paste links. / Send a link. …).
- Regression: 9 routes × 390/1440 overflow 0, broken images 0, exceptions 0,
  self-test 23/23 PASS, WhatsApp/pricing logic unchanged. Not published.

## QA
- Self-test `?test=1`: **23/23 PASS** (incl. Hello girls, delivery-from-95,
  deposit-on-items-only, WhatsApp number/link, overflow, policy Arabic).
- Console errors: 0. Horizontal overflow: 0 at 390px (home/cart/checkout/
  links/footer) and desktop.
- Screenshots: screenshots/v10-home-390.png, v10-home-1440.png,
  v10-welcome-logo-390.png, v10-cart-whatsapp-390.png, v10-checkout-390.png,
  v10-links-390.png, v10-footer-390.png, v10-buttons-closeup.png,
  v10-motion-preview.gif (real captured scroll frames).
- Still a local DEMO: no backend, no real payment, demo catalogue. Not
  published; no domain connected (not authorised).

---
# By.Seam — v8 Shein UAE + Welcome Popup (2026-12-29)

## Shein UAE message, rewritten in By.Seam's voice
- Owner info (Sama Omar): order from Shein UAE, arrives 10–15 days, item
  price converted to local currency + 75 EGP per item, choose favourites now.
- Placed consistently across: announcement bar, brand subtitle, hero
  eyebrow/CTA/trust line, philosophy statement, pricing strip, final CTA,
  footer, shop/request leads, whole-cart import note, calculator note,
  how-it-works steps, trust cards, FAQ (ordering, cart link, price, deposit,
  arrival), cart/success notes, and concierge (new Shein/UAE intent +
  price/shipping/link/welcome replies, quick chip "How do I order from
  Shein UAE?").
- Formula unchanged everywhere: selected price × 16 + 75 EGP per item;
  50% deposit to confirm, remaining on delivery.
- Arabic company policy updated too: new "من أين نطلب؟" block (Shein UAE,
  10–15 days, send links), price conversion + 75 EGP/item sentence, and
  shipping block renamed "الشحن والوصول". Site remains English except policy
  (DOM scan: 0 Arabic characters outside .policy-card on home).

## Welcome popup (first open)
- Beautiful modal on first open: hero photography + B. seal, "Hello, lovely —
  your Shein UAE favourites, brought home.", 10–15 days, EGP formula,
  50% deposit, sale/listed price note.
- Buttons: Start shopping (→ Discover), Send a Shein link (→ Request),
  close ✕, backdrop click and Escape close.
- Remembered in localStorage `byseam_welcome_seen_v1` — verified hidden after
  close + reload. Reopen anytime from footer "Welcome message", Company
  policy page, and How-it-works help. `?welcome=1` forces it for preview.
- Accessible: role=dialog aria-modal labelled/described, focus moves to
  Start shopping, Tab trap, Escape closes, focus returns, body scroll lock,
  reduced-motion respected. Mobile bottom-sheet style, all actions visible
  at 390×844.

## QA
- Playwright/Chromium: welcome visible+focused on first open (390/1440),
  remembered after close, reopen from policy, Escape closes, Start shopping
  routes to #shop, horizontal overflow 0 on home/shop/request/how/policy/links.
- Self-test `?test=1`: **20/20 PASS** (added shein-uae-concierge,
  shein-uae-policy, welcome-popup).
- Screenshots inspected: v8-welcome-390/1440, v8-home-390/1440,
  v8-how-1440, v8-policy-390.
- Still local DEMO: no backend/real payment; design/features preserved.

---
# By.Seam — v7 English + Arabic Company Policy (2026-12-29)

## Brand
- Page/brand name is now **By.Seam** everywhere: title, logo mark (B.),
  header, hero rail, story sign-off, links hub, footer + giant footer word,
  loader, concierge, admin, referral code (BYSEAM-DEMO), order codes (BS-…).

## Language
- Entire site is **English, LTR** by default and only: language toggle removed,
  settings language row removed, stored language forced to English, fresh
  localStorage key `byseam_v1` so no old Arabic demo data leaks in.
- The **only Arabic** is the company policy: dedicated `#policy` route
  (footer, cart, home pricing strip and fullscreen menu link to it) and the
  same policy card inside How-it-works. Policy card is `dir=rtl lang=ar`.
- Verified by DOM scan: 0 Arabic characters outside `.policy-card` on
  home/shop/request/how/account/admin/track/links/policy.

## Company policy (from owner screenshots, Arabic on site)
- Sale price if shown, otherwise current listed price; crossed-out original
  and coupon prices ignored.
- Formula: selected price × 16 + 75 EGP per item; total = sum per item × qty.
- Air shipping: 10–15 days.
- Confirm order with 50% deposit; remaining balance paid upon delivery.

## Pricing implemented (not just text)
- Catalog `price` is now the selected source price; every card/modal/admin row
  shows the formula and the EGP result (e.g. Selected 180 × 16 + 75 = 2,955 EGP).
- Price calculator on Request-by-link (selected price + quantity → per-item,
  total, 50% deposit, remainder, air-shipping note). Verified: 120×2 → 3,990 EGP.
- Whole-cart import: enter selected price per piece, totals use the formula.
- Single link request: selected-price field feeds the cart price.
- Cart/checkout/order/track/success: total, fixed 50% deposit (slider removed),
  remaining on delivery, air shipping 10–15 days. Order estimate = formula
  total when all items are priced; depositPct fixed at 50.
- Concierge + FAQ answer with the formula, deposit and shipping time.

## QA
- Headless Chromium screenshots inspected: v7-home-390/1440, v7-policy-390/1440,
  v7-shop-390, v7-calculator-390, v7-cart-390, v7-policy-dark-390.
- Horizontal overflow 0 on all scanned routes at 390px.
- Self-test `?test=1`: **17/17 PASS** (incl. formula, fixed deposit,
  English UI, Arabic policy, brand).
- Still a local DEMO: no backend, no real payment processing, demo catalog
  photography/prices; owner contact/payment details still to be added.

---
# ATELIER CART — v2 Premium UI/UX Transformation (2026-12-29)

## Zero-3D rule applied
- Removed ALL SVG product illustrations/icons-as-products, Canvas gold-dust
  particles and 3D tilt. No Three.js/WebGL/canvas in the codebase
  (verified by grep). Remaining SVG: line icons (nav/cart/menu) and the
  admin bar chart (2D data viz).
- All imagery is real photography from Pexels (Pexels License), downloaded
  and converted to optimized WebP (800–1200px, q80–82, lazy except hero
  preload+eager). Full inventory: CREDITS.md.

## Design system
- Palette tokens: warm ivory #faf6ee, cream #f3ead9, champagne #e7d7b8,
  refined gold #a97e35 (accent only), deep charcoal #211b14, warm gray.
- Typography bundled locally (woff2 subsets, OFL): Alexandria (Arabic
  display), IBM Plex Sans Arabic (body), Fraunces (English display).
- Radius reduced to 6–10px editorial corners; pills only for buttons/chips.

## Homepage rebuilt
Announcement bar, premium nav (underline motion, SVG icons), cinematic hero
(word-by-word masked Arabic headline «اطلب ما تحب، ونحن نتولّى الباقي.»,
layered real photos with 2D parallax, review note card, honest meta strip),
trust strip (no pills), horizontal category rail with real photos + counts,
editorial product grid (real photos, hover zoom), 5-step horizontal
how-it-works rail, brand story with store photography, trust section,
concierge banner, final CTA over handbag photography.

## 2D motion
Word-mask headline, image clip-path mask reveals (rect-based trigger —
clip-path'd elements never intersect IO; fixed after QA), capped 2D
parallax, horizontal snap rails, magnetic buttons, route transitions,
cart bump, fullscreen nav, branded loader. prefers-reduced-motion respected.

## Mobile / desktop
Mobile redesigned: SVG bottom nav with gold active indicator, 2-col product
grid, full-width CTAs, hero photo composition, safe-area padding.
Desktop: dedicated editorial grid with staggered offsets, wide rails.

## QA (headless Chromium, local server, screenshots inspected)
- Widths 390/430/768/1440/1920 home + shop/request/how/account/admin.
- Overflow sweep: 30/30 PASS (5 widths × 6 routes, CDP measured).
- Functional self-test (?test=1): 9/9 PASS (cart, validation, checkout,
  admin status, concierge honesty/escalation, overflow, 12 products).
- EN LTR toggle + dark theme verified via CDP.
- Iterations fixed: hero invisible (clip reveal), category/story photos
  never revealing (IO+clip-path), mobile header overflow, headline wrap,
  figcaption covered by inset, parallax overshoot capped.

## Honest score
**88/100 as a local DEMO** (visual 90, functionality 90, motion 88,
trust/honesty 95, production-readiness 55 — still no backend/auth/payments
by design; admin metrics are computed from local DEMO data only and
labelled as such). Weakest: catalog photos are stock-editorial, not the
owner's real products; brand name/logo still placeholder ATELIER CART.

---
# ATELIER CART — Build & Creative Report

## Reference limitation
The reference (samas-cart.vercel.app) returned no readable text via browser
fetch (SPA) and search found nothing relevant; it was **not scraped**. This is
an original brand/design inspired only by the personal-shopping business model
in the brief: discover → add to cart/request → submit product links → review →
estimated costs → track progress. No copy, layout, or assets were taken.

## Creative directions considered
1. **Minimal white marketplace** (generic e-commerce grid, blue accents) —
   REJECTED: indistinguishable from any template; weakens the “personal
   concierge” premium positioning.
2. **Dark neon tech-store** (black + electric gradients, glass cards) —
   REJECTED: fights Arabic editorial typography, reads “gadget shop”, poor
   daylight readability for a trust-first service.
3. **Ivory/gold editorial atelier** (oversized serif Arabic display type,
   layered tilted product cards, marquee, rotating seal, asymmetric offset
   grids, Canvas2D gold dust, dark chapter bands) — **CHOSEN**: matches
   personal-shopping-as-craft, photographs well at every width, and the
   DEMO/price-on-request honesty reads as part of the brand voice.

## Creative review checklist (final pass)
- [x] Hero: oversized readable Arabic display type, layered cards, seal, marquee, Canvas2D particles (honest label, adaptive count, reduced-motion off)
- [x] Motion: scroll reveal, route transitions, magnetic CTAs, cart bump, modal/drawer microinteractions; `prefers-reduced-motion` respected; touch/keyboard safe
- [x] Product showroom: asymmetric editorial grid (desktop), 3-angle gallery + pointer/tap/keyboard zoom in modal
- [x] Fullscreen creative nav (accessible dialog, Esc, focus), branded instant loader (no artificial delay)
- [x] Optional WebAudio UI tones, silent by default, user toggle in Settings
- [x] Independent art direction mobile/tablet/desktop; bottom nav on mobile
- [x] All states: empty cart/wishlist/orders/search, loading (submit), success (tracking code), validation errors
- [x] No invented fees/policies/reviews/guarantees/contact info; DEMO labelled everywhere
- [x] Screenshot QC at 320/390/768/1440/1920 inspected; fixed: drawer `hidden` override, mobile header overflow, hero SVG cropping, gold headline contrast, reveal washout

## Design system tokens
Colors: `--bg #f6f1e8 · --surface #fffdf8 · --ink #1c1712 · --gold #b08a3e ·
--gold2 #c9a45c · --dark #171310` (+ dark-theme overrides). Type: Georgia
serif display / system sans body. Radius 18px, shadows `--shadow/--shadow-sm`,
spacing via section rhythm 64/46px, container `min(1240px, 100%-32px)`.

## QA results
- `node --check` on both JS files: pass.
- In-page functional self-test (`?test=1`): **9/9 PASS** — cart add, URL/email/
  phone validation, checkout creates order, admin status update, concierge
  no-price-invention, concierge escalation, no horizontal overflow, 12 products.
- Overflow sweep: 8 widths (320/375/390/430/768/1024/1440/1920) × 6 routes =
  **48/48 PASS** (headless Chromium, local server).
- Screenshots in `screenshots/` (home/shop/request/how/account/admin/checkout).

## Honest score
**84/100 as a local demo** (visual 88, functionality 90, motion 85, trust/
honesty 95, production-readiness 55 — no backend/auth/payments by design).
Weakest point: SVG product art is stylish but not real photography; a real
catalog needs licensed images.

## Production readiness — what the owner must add
- **Backend/DB:** Supabase or Postgres (products, orders, customers, tickets,
  loyalty, audit log); row-level security; migrations; daily backups + restore test.
- **Auth/roles:** customer + admin accounts, role-based access, session security,
  password reset; admin route must be protected (currently open demo).
- **Payments:** owner-chosen gateway (e.g. Paymob/Kashier/Stripe) — never collect
  card data directly; estimate-confirmation flow before charging.
- **Storage/email/WhatsApp:** image storage (S3/Supabase Storage), transactional
  email (Resend/SES), WhatsApp Business API for estimate/tracking notices.
- **Hardening:** server-side validation, rate limiting, CSRF, logging/monitoring
  (Sentry + uptime), caching/CDN, automated tests in CI, privacy/terms pages.
- **Owner info still missing:** real brand name/logo, contact phone/WhatsApp/
  email, service fees & shipping policy, payment method, returns policy,
  loyalty rules (point value/redemption/referral), real catalog + photos.
- **Env vars (names only, no secrets):** `DATABASE_URL`, `SUPABASE_URL`,
  `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `AUTH_SECRET`,
  `PAYMENT_PROVIDER_KEY`, `PAYMENT_WEBHOOK_SECRET`, `STORAGE_BUCKET`,
  `EMAIL_API_KEY`, `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_ID`, `SENTRY_DSN`.

---

## ELITE v3 — The Espresso Folio (2026-12-29, supersedes v2 design)

Mohamed's direction: "شكل وانميشن وصور جباره" — full creative reconstruction,
benchmarked against https://samas-cart.vercel.app/ and deliberately far
stronger, with no copying of its design, text or images.

**Signature identity:** folio rail with vertical wordmark + chapter numerals
(01–07), hairline rules, alternating espresso / ivory / stone editorial
sections, antique-gold accent only, sharp corners everywhere, giant outlined
footer wordmark. Recognizable without the logo.

**Huge real photography:** every image re-downloaded from Pexels at 1920px
(hero 1920×2880) and re-encoded WebP q82 — see CREDITS.md. Zero 3D, zero AI
people, zero illustrations.

**Homepage narrative:** 01 folio-cover hero (full-height photograph, oversized
Arabic headline overlapping the image, trust index strip — no stats, no pills)
→ 02 philosophy statement with inline photograph → 03 asymmetric category
mosaic (varied spans) → 04 showroom plates (N° numbering, offset grid) →
05 dark folio pages (horizontal steps, outlined numerals) → 06 story plates →
07 trust index rows → concierge → full-bleed final CTA.

**Bespoke buttons:** sharp editorial rectangles with gold fill-sweep hover,
sliding arrow, press scale, magnetic pull on desktop (existing engine),
underline link CTAs with retracting rule, square chips/icon buttons,
48px+ touch targets, visible focus. Close-up: screenshots/buttons-closeup.png

**Extreme 2D motion (css/motion-v3.css + js/motion-v3.js):** unified easing
presets, hero word-mask sequence, image mask reveals, staggered scroll
reveals, parallax (existing engine), stat counters settling to exact values,
page transitions, drawer/modal/toast/menu/loader choreography, micro
interactions, touch press feedback, prefers-reduced-motion fully respected.
Preview: screenshots/motion-preview.gif / .mp4 (real captured frames).

**All pages redesigned in the same identity:** shop, request, how, account,
admin (espresso side rail, hairline stats, espresso table heads), checkout,
cart drawer, product modal, concierge, fullscreen menu, bottom nav.

**QA (headless Chromium, real-time CDP capture):**
- Screenshots: 6 routes × 390/430/768/1440 in screenshots/, inspected visually;
  3 iteration rounds fixed mobile hero clipping, rail word, 768px grid overflow.
- Horizontal overflow: 30/30 clean (390/430/768/1440/1920 × 6 routes).
- Self-test ?test=1: 9/9 PASS (cart, validation, checkout order, admin status,
  concierge honesty + escalation, overflow, catalog).
- EN LTR + dark theme smoke-tested live.
- Functionality preserved 100%: same data-actions, routes, localStorage DEMO.
  No invented policies/prices/reviews; DEMO labels intact. Not published.

**Honest score: 91/100 as a local DEMO.** Remaining before launch unchanged:
owner brand/contact, shipping/returns policy, payment, loyalty rules, real
catalog, Supabase/Postgres backend with auth. Lighthouse/Safari/real-device
not tested.

## QA iteration 4 — mobile hero huge photo (2026-12-29)
- Problem: at 390px the hero photo (order:2, below copy) fell entirely
  below the first viewport — dark text/buttons only above the fold.
- Fix (CSS only, elite-v3.css, ≤940px): hero photo is now a full-bleed
  stage background (real Pexels photography, face/sunglasses visible),
  copy anchored bottom over an espresso scrim; hero-index below on
  espresso; caption hidden on mobile; CTA clears the bottom nav
  (measured ctaBottom 753 < navTop 764 at 390×844). Desktop untouched.
- Verified: screenshots home-390/430/768 recaptured headless Chromium
  (CDP, waits for hero img decode) and inspected; overflow 0 at 390/430;
  functional self-test 9/9 PASS. Identity/function preserved.

## v4 — Fluid / Hydraulic (2026-12-29)
Mohamed: "في احلا كدا وقلل العنوين وخلي صفح هيدرولك اكترر" — nicer, fewer headings, more fluid.
- Home headings drastically reduced: removed hero lead + 3 trust blocks (one quiet line), philosophy = one short statement, categories/showroom/how/trust = eyebrow only (no h2/lead), steps & trust rows title-only, story = photo + signature, concierge = "اسألنا أي شيء.", final CTA = "عندك رابط؟". Home now has only 2 h2 total. Global h2 size reduced.
- Fluid motion (css/fluid-v4.css): smooth scroll, slower blur-to-sharp reveals (1.15s), image mask reveals 1.5s, hero parallax + 4.5s settle, long 1.8s image zooms, soft gradient section seams, route blur transition, reduced-motion respected.
- Huge photography: categories taller, showroom 3 huge columns (6 products), story photo larger, final CTA taller.
- Verified: headless Chromium screenshots 1440/390 + scroll, no horizontal overflow (sw==iw), cart add smoke PASS (badge 1 + toast), motion-preview.gif recaptured from real scroll frames. Identity/buttons/function preserved, zero 3D, not published.

## v5 — Joyful colours + much better buttons (2026-12-29)
Mohamed: colours not joyful, buttons can be much better.
- New css/joyful-v5.css (loaded last, override layer; function untouched):
  jewel palette coral #e8502f / amber #f0a22e / teal #0d7a6f on warm ivory
  + espresso, no cheap gradients, no purple. Colour rhythm per section:
  teal demo bar, coral logo/badges/eyebrows, amber hero line2, coral-soft
  philosophy, teal-soft categories, deep-teal how-it-works, amber-soft
  story, espresso trust, coral concierge frame, coral/amber bottom nav.
- Buttons redesigned: leaf shape (round, one sharp corner), layered offset
  frame that orbits out on hover, sliding jewel fill (coral→teal, hero
  coral→amber), arrow inside amber disc that rotates/scales on hover,
  spring press, teal focus ring, reduced-motion safe. Link buttons: thick
  coral underline sweep + amber disc arrow. Chips/icon buttons recoloured.
- Preserved: fluid v4 motion, minimal headings (2 h2 home), huge real
  photography, all shopping/customer/admin function, zero 3D.
- Verified: Playwright/Chromium screenshots 390/430/768/1440/1920 + scroll
  + buttons closeup (hover state) inspected; horizontal overflow 0 at all
  five widths; ?test=1 functional self-test completes (order + tracking
  code generated); motion-preview.gif recaptured from real scroll frames.
  Not published. Still local DEMO, no backend.

## v6 — SheinMaster features, our shape & wording (2026-12-29)
Reference inspected live: sheinmaster.com/links + homepage + /instants + /track.
Features mapped (function only; no copy of text/images/logo/prices/policies/contact):
- Link-in-bio hub → our #links page: huge photo, joyful action tiles, owner
  social accounts as disabled "soon" chips (no invented contact).
- Paste shared-cart link, per-piece EGP price → cart-link import on #request:
  paste many links, editable qty + estimated EGP price per piece, demo total,
  add-all to cart. No automatic store fetching in DEMO (stated on page).
- Ready-stock "Fawry" collection → "جاهز الآن" filter/badge on priced demo
  pieces + home quick tile. No delivery-time promise invented.
- Deposit-only payment → configurable demo payment-split slider in cart/
  checkout summary (first part / remainder), saved on order, owner sets real
  percentage/method before launch; no real payment.
- Track order → public #track route: code lookup + timeline (demo codes).
- FAQ structure → added rewritten FAQs: cart-link source, quantity mismatch,
  deposit idea, delivery/returns owner-configured (no invented policy).
- Social ordering → support tickets + concierge (existing) + links hub.
Identity kept: SAMAS/Atelier joyful coral/teal/amber/berry palette (distinct
from reference), fluid motion, huge real photos, minimal headings, bespoke
buttons. QA: screenshots v6-* 390/1440 inspected, overflow 0, import flow
2 links → 2 cart lines + deposit slider, self-test 11/11 PASS.

## v9 — Ultimate premium + minimal copy (2026-12-29)
Mohamed: ultimate premium overhaul; then "no noise/lots of text, headings
very very simple"; then "same features exactly, do not forget one."
- New `css/ultimate-v9.css` + `js/ultimate-v9.js` (loaded last): warm ivory /
  espresso / burnt-orange terracotta system, two font families only
  (Fraunces display + Alexandria interface/Arabic policy), sharp editorial
  buttons (no excessive pills), refined header/drawer/fullscreen menu,
  campaign hero, huge real photography (zero 3D), product showroom,
  premium request/import/calculator forms, cart/account/admin/bottom-nav
  in one identity, consistent icons, loading/empty/focus/reduced-motion,
  route/reveal/hover/press micro-interactions, dark mode preserved.
- Minimal copy everywhere: "Your favourites. Brought home.", Shop /
  Send a link / Discover / Paste links. / Links. / Questions? / Account /
  Admin. Eyebrows, chapter numbers, badges, card labels, formula notes and
  paragraphs removed or shortened; whitespace and image size increased.
  Company policy remains complete in Arabic, cleaned with more spacing.
- Preserved exactly: By.Seam, Shein UAE, welcome popup (first open,
  remembered, reopenable), links hub, whole-cart link import, Ready now,
  fixed 50% deposit split, tracking by code, Arabic policy, calculator
  (selected × 16 + 75 EGP/item), discovery/search/filter/sort/favourites/
  product modal, visual search, cart/checkout, account/orders/notifications/
  loyalty/referral/personalization, concierge + support tickets, admin
  analytics/customers/orders/catalog/tickets/automation, dark mode.
- Bug found by feature audit and fixed: concierge form inside the modal was
  not bound, so submitting "support" reloaded instead of creating a ticket.
  Now bound in `openConcierge()`; ticket creation verified end-to-end.
- QA (Playwright/Chromium, inspected screenshots): v9 home/shop/request/
  how/account/admin/policy/links/track/welcome/cart at 390/430/768/1440/1920;
  horizontal overflow 0 on 10 routes × 390/1440; console/page errors 0;
  feature audit 34/34 checks PASS (each feature above exercised);
  built-in self-test ?test=1: 20/20 PASS; calculator 120×2 = 3,990 EGP;
  cart 180 → 2,955 EGP, deposit 1,478 / remaining 1,477.
- Motion preview recaptured from real mobile scroll frames:
  screenshots/v9-motion-preview.gif. Buttons closeup:
  screenshots/v9-buttons-closeup.png.
- Honest status: still a local DEMO (localStorage), no backend/auth/real
  payment, catalog is demo photography/prices, owner contact/socials still
  "soon". Not published. Safari/real-device/Lighthouse not tested.
