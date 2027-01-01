---
title: Choose your starter
sidebar_position: 3
---

# Choose your starter

`heps create project` asks at most three questions:

```text
$ npx @trueinnovation/heps-cli@preview create project
┌  Create a HEPS project
│  HEPS Prism preview · tools from the npm registry
◇  Project name
│  my-shop
◇  Select a starter
│  Full Storefront Starter
◆  How would you like to start?
│  ● Starter storefront
│    A ready-made shop design: home, category and product pages.
│  ○ Empty storefront
│    Header, navigation, footer and a home page without a design. Build your own.
└  my-shop is ready → cd my-shop · code . · npm run dev
```

| Starter | Starts with | Use it for |
|---|---|---|
| **Full Storefront Starter** | a complete shop with header, navigation and footer — as a ready-made design or without design (second question) | a storefront |
| **Experience Starter** | campaign and landing pages for an existing storefront; a third question lets you pick the pages (Landing page preselected) | campaigns, promotions, seasonal pages |
| **Blank Starter** | a minimal package with one example component | a single component or a small extension |

## How would you like to start? (Full Storefront Starter)

| Choice | You get | `--template` |
|---|---|---|
| **Starter storefront** (preselected) | a ready-made shop design in the style of the Magento Luma demo store: top bar, header with search and cart, navigation, home page with hero image and promo tiles, "Hot Sellers", a category page with filters and a product page — in four packages (`luma.design` theme and fonts, `luma.layouts` page structures, `luma.storefront` pages, components and images, `acme.reviews` a rating component of another vendor) | `starter-storefront` |
| **Empty storefront** | header, navigation, footer and a home page with one example component, without a design, in `packages/<id>/` plus a layout package — the start of the tutorial [Build your storefront](/get-started/storefront). The project name's first hyphen becomes a dot (`my-storefront` → `my.storefront`); the part before the dot is your CSS namespace | `storefront-packages` |

`--yes` takes the preselected answer: the Starter storefront. A third template is available with the option only:
`--template empty-storefront` creates all shop pages (home, category, product detail, checkout, landing page) in one
package with neutral design values — the start of the learning levels ([Level 1](/get-started/more/level-1)).

- The starter decides the **initial content only** — every file is yours to change, rename or delete.
- An Experience never replaces the storefront's header, footer or navigation; it uses the storefront it is installed
  into. Its offline preview shows that storefront from the mock `.heps/preview/storefront-context.yaml`.
- If a newer compatible CLI or starter version exists, `create project` tells you; it never installs anything into an
  existing project.

## The Starter storefront in the preview

`npm run dev` shows the Starter storefront with its own images, but HUB components and Commerce data are labelled
stand-ins:

- **Products, prices, filters and the navigation** are sample data of the preview — not the Luma catalog. The
  navigation lists the pages of your project.
- **Logo:** the header shows your project name as a text wordmark (the original Luma logo is a trademark and not
  included).
- **Fonts:** the theme loads Open Sans from the package with `@font-face`; the preview does not yet serve files
  referenced from CSS with `url()`, so it shows the fallback font. `npm run build` packages the fonts correctly.
- **Cart, search and order-confirmation pages** are not part of this starter. You can add them with `@trueinnovation/heps-core` 0.10.0-preview.10 or later; see [Surfaces and templates](/architecture/surfaces-and-templates).
- **Images and licences:** the sample images are Magento sample data under the Open Software License 3.0; the fonts are
  Apache 2.0. `THIRD_PARTY_NOTICES.md` and `ASSET-LICENSES.json` in the project list every file. Replace the images
  with your own before you go live.

The Experience Starter writes a neutral `theme.yaml` with `styles/theme.css` (since heps-starters 0.11.0-preview.5):
replace its values with the design of the storefront the experience belongs to ([Themes](/design/themes)).

## Without questions (CI and AI agents)

```bash
npx @trueinnovation/heps-cli@preview create project my-shop --starter full-storefront --yes --json   # Starter storefront
npx @trueinnovation/heps-cli@preview create project my-storefront --template storefront-packages --yes --json   # Empty storefront
npx @trueinnovation/heps-cli@preview create project campaign --starter experience --pages experience-landing,home --yes --json
npx @trueinnovation/heps-cli@preview create --help --json        # starters, pages, options and error codes
```

| Situation | Result |
|---|---|
| the folder exists and is **not empty** | `E_TARGET_EXISTS` (exit 4) — nothing is overwritten (`.` and an empty folder are fine) |
| a value is missing and there is no terminal | `E_INPUT_MISSING` (exit 2) with the list of missing values — it never waits |
| the dependency install fails (e.g. offline) | `E_INSTALL_FAILED` (exit 6) — the project is complete; run `npm install` later |
| cancelled with Ctrl-C | exit 130 — during the questions nothing has been written; files are written only after the last answer |
