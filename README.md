# Luxury Watches & Premium Pens — Landing Page Template (Generic)

This is a **fully generic**, luxurious, modern, responsive e-commerce landing page template.
It uses **vanilla HTML/CSS/JS** (no frameworks) and includes **AOS** scroll animations via CDN.

## Files
- `index.html`: Page structure + placeholders (`BRAND_LOGO`, `PRODUCT_IMAGE_PLACEHOLDER`, etc.)
- `styles.css`: Design system tokens + responsive UI + cinematic background
- `script.js`: Mobile overlay menu + category tabs + desktop-only 3D tilt + AOS init

## Quick customization (fastest)
Edit the CSS variables at the top of `styles.css`:
- `--bg`, `--surface`, `--gold`, `--white`, `--muted`
- typography sizes (`--h1`, `--h2`, `--p`)

## Replace placeholders
- **Logo**: search for `BRAND_LOGO` in `index.html` and replace with your SVG or `<img>`.
- **Hero product image**:
  - Replace the placeholder block in `.hero__media-frame` with:
    - `<img class="hero__img" src="./assets/product.png" alt="Featured product" />`
- **Product cards**:
  - Replace `WATCH_IMAGE` / `PEN_IMAGE` placeholders with real images.
  - Update product names and prices (`$000`).

## Notes on performance & touch devices
- 3D hover tilt is **desktop only** (`(hover: hover)` and `pointer: fine`).
- On touch screens, hover transforms are disabled via `@media (hover: none)`.

