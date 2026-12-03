# Vastrika Waves storefront

Open `index.html` in a browser (double-click works; no build step).

## Files
- `index.html` — page layout (desktop + mobile, built from `D:\vastrika_waves_storefront_desktop.html`)
- `assets/js/products.js` — the saree catalog: names, prices, badges, descriptions, photos
- `assets/js/app.js` — filters, search, sort, wishlist, bag, quick view, checkout
- `assets/js/tailwind.config.js` — brand colours, fonts and type scale
- `assets/css/styles.css` — small extras (chips, drawers, form fields)
- `assets/img/logo.png` — logo taken from the reference design

## Photos
The photos in the reference design are hosted on a private Google link that only loads
when signed in, so visitors see a branded placeholder instead. To use real photos, put them in
`assets/img/` and change each `image:` in `products.js` (and the `src` of the hero, occasion and
weaver images in `index.html`) to e.g. `assets/img/sindoor-banarasi.jpg`.

## What works today
- Filter by weave, search (desktop bar or mobile search icon), sort by price/name
- Wishlist and shopping bag, saved in the visitor's browser
- Product quick view, checkout form with Indian mobile/PIN validation, order confirmation
- Mobile menu drawer, newsletter and "book a styling call" confirmations

## Not connected yet
- Payments (Razorpay / UPI), real order storage and emails. Orders are kept only in the
  visitor's browser (`localStorage`, key `vw-orders`) until a backend is added.
- Tailwind is loaded from its CDN; for launch it should be compiled to a CSS file.
