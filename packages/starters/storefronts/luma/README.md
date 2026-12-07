# __NAME__

A HEPS Prism storefront, created with `heps create project` from the **Starter storefront** — a ready-made shop design in
the style of the Magento Luma demo store: top bar, header with search and cart, navigation, home page with hero and promo
tiles, "Hot Sellers", a category page with filters and a product page. Every file is yours to change.

## Next steps
```bash
code .          # open in VS Code (install the recommended YAML extension when asked)
npm run dev     # preview with live reload
npm run check   # validate — the same rules the HUB uses on install
npm run build   # build the package ZIPs and the bundle for the Marketplace
```

## Where things go
| Package | What it holds |
|---|---|
| `packages/luma.design/` | the theme: design tokens, fonts (Open Sans), header, footer, product card and listing styles |
| `packages/luma.layouts/` | the page structures: shell, home, category (sidebar listing), product page |
| `packages/luma.storefront/` | pages (`templates.yaml`), what is placed where (`compositions.yaml`), own components, page CSS, images |
| `packages/acme.reviews/` | an example of a package from another vendor: the rating component |

## Preview note
`npm run dev` is the offline **preview**: HUB components and Commerce data (navigation, products, prices, filters,
cart) are labelled stand-ins with sample data — the products are not the Luma catalog. The preview does not yet load
images and fonts referenced from CSS with `url()` (Open Sans), so headings use the fallback font there; `npm run build`
packages them correctly. Cart and search pages are not part of the starter: their page contracts are not defined yet.

## Images and licences
See `THIRD_PARTY_NOTICES.md`. The sample images are Magento sample data under the OSL 3.0 (licence text in
`packages/luma.storefront/`), the fonts Open Sans under the Apache License 2.0 (`packages/luma.design/`) — the licence
texts travel inside the package ZIPs. Replace the sample images and texts with your own before you go live.
