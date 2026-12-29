# By.Seam — fix pass, 30 Dec 2026 (updated: production pass)

Design untouched: no palette, type, spacing, motion, layout or seam-motif change.
Everything below is a break a customer would have hit.

## Fixed

1. **The cart could not be checked out.** In the cart drawer the summary footer grew to
   ~1,460px inside an 844px drawer and the drawer itself did not scroll, so
   "Continue to checkout" sat below the screen on every device (390 and 1440 alike).
   The drawer now scrolls as one column and the head stays pinned while it does.
   (`css/main.css`)

2. **The welcome popup was cut off on a phone.** Its copy column measured 417px inside a
   358px card (a nowrap eyebrow set the grid's minimum width), so the text and the
   "Send a link" button ran off the right edge. The card now uses a shrinkable column on
   narrow screens. (`css/main.css`)

3. **Changing the delivery area wiped the checkout form.** Selecting an area re-rendered
   the page and the typed name, phone, email, address and notes were lost. The form is now
   captured before any checkout re-render, so changing the area (or the quantity, or
   removing a line) keeps what the customer typed. (`js/app.js`)

4. **The order page had no address.** After "Place order" the URL stayed on `#checkout`,
   so a refresh showed an empty cart instead of the order. It now goes to `#success`,
   and a refresh lands on the home page rather than a dead checkout. (`js/app.js`)

5. **Deep links did nothing while the site was open.** `index.html#policy` or `#track`
   pasted into the same tab changed the address and nothing else. The router now follows
   the hash. (`js/app.js`)

6. **Line totals broke in two on a phone.** At ≤560px the cart row dropped to two columns
   and the total fell into the 64px thumb column, so "5,910 EGP" printed as "5,910" /
   "EGP". The row keeps its three columns and a total never wraps. (`css/main.css`)

7. **The corner arrow sat on the quick-tile titles** ("Whole-cart link", "Track your
   order") on a phone. The title now reserves the arrow's width. (`css/main.css`)

8. **The account order card printed "Items total" twice**, and the loyalty history called
   a real order "DEMO order BS-…". Both corrected. (`js/app.js`)

9. **The admin WhatsApp number did not reach the site's WhatsApp buttons.** The float,
   footer and links-hub links were hard-coded to +20 111 720 0732 while checkout used the
   saved number. Every `wa.me` link now follows the number saved in Admin. (`js/app.js`)

## Production pass (same day, after he asked for it live)

- **Starts clean.** A fresh device used to seed two fake orders ("BS-DEMO01, Demo Customer")
  and 120 loyalty points, so any real customer opening Account found orders they never
  placed. The seed is empty now: no orders, no points, no notification. Set
  `var SEED_SAMPLES = true;` at the top of `js/app.js` to bring the samples back.
- **No "DEMO" anywhere visible.** Top bar, page title, catalogue tags, order tags, product
  descriptions, concierge, track page, settings, admin labels and the WhatsApp text were
  reworded instead of deleted: "Sample" where it qualifies a price or a catalogue item,
  plain wording everywhere else. Nothing claims the pieces are real stock.
- Self-test assertion that depended on the code `BS-DEMO01` now checks the tracking form
  instead. **23/23 PASS.**

## Checked and left alone

- Money is exact end to end. Example used: Wool coat 180 × 3, Leather bag 140 × 1,
  Skincare set 45 × 2 → per item 2,955 / 2,315 / 795; lines 8,865 / 2,315 / 1,590;
  items 12,770; deposit 6,385; grand total from 12,865; due on delivery from 6,480.
  The cart, the checkout summary, the calculator (same figures for 180 × 3), the saved
  order, the account card, tracking and the WhatsApp message all print those numbers.
- Price-on-request items: no invented totals; the order is marked "Items total confirmed
  after review" and the WhatsApp message says "price on request".
- All ten routes at 390 and 1440: no sideways scroll, no console errors, no broken images,
  no element outside the viewport.
- Self-test `index.html?test=1`: **23/23 PASS**, unchanged.
- The cart drawer lists the items and then repeats them in the summary footer. Redundant,
  not broken — left as built.
- The four social chips on the links hub are disabled with "soon" labels. Honest, but they
  read as unfinished to a customer — the owner's call.
- Delivery is "from 95 EGP" for every area because the site never invents per-governorate
  fees. If he wants a real table, that is a pricing decision, not a bug.
