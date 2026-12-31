---
title: Verify your storefront in a developer HUB
sidebar_position: 17
slug: /get-started/storefront/verify-in-hub
---

# Verify your storefront in a developer HUB

The [storefront tutorial](/get-started/storefront) builds, checks and previews a complete storefront offline. This page
takes the same project through a real developer HUB: connect and sync, install the delivery file, make it live, edit it
in Studio, assign it to audiences in Experience Setup — and test every page in the browser with real Commerce data.

It is written as an **acceptance run** in 11 parts. Each part says what to do, what you must see, and what is a known
limit. You need no access to the HUB source: if a step cannot be done with this documentation, record it as a gap.

## Before you begin

| You need | Check |
|---|---|
| the project of the tutorial after [step 14](/get-started/storefront/build) | `npm run check` reports `0 errors, 0 warnings` |
| the tools `@trueinnovation/heps-cli` 0.11.0-preview.9 with `@trueinnovation/heps-core` 0.10.0-preview.13 | `npx heps --version` (the footer of this site names the versions it documents) |
| an exclusive local developer HUB (`http://localhost:3001`) with a test shop: categories (for example *Women*, *Jackets*), products with prices and stock, a test payment method | ask your HUB administrator |
| a developer connection file for you | [Developer HUB](/develop/developer-hub#before-you-begin) |
| a HUB member with the permissions to upload and install packages and to publish in Studio | ask your HUB administrator |
| component scripts enabled in this HUB (for part 11) | ask your HUB administrator |
| the HUB's addresses: with component scripts the HUB serves the Console, the storefront and the secure pages (cart, checkout, account) on separate hosts | your HUB administrator names the three addresses; links between them work in both directions |
| two browsers or a private window | one signed in to the HUB, one as an anonymous visitor |

Use test accounts and test orders only. Note the design that is live before you start — you restore it at the end.

**Record for every check:** the page and address, the viewport (phone ≈ 375 px, tablet ≈ 768 px, desktop ≥ 1280 px),
the role (visitor, editor), the expected and the observed result. A check is **passed** only when you saw the expected
result in the browser. A missing menu entry, catalog entry or command is **blocked**, not passed.

## 1. Create the project

**Do:** [Install and create a project](/get-started/installation), then tutorial
[step 1](/get-started/storefront/create-project). Read [Project structure](/architecture/project-structure) and
[Packages](/architecture/packages).

**Expected:**
- `npx heps --version` names the versions above.
- The project has `packages/my.storefront` and `packages/my.layouts`; `package.yaml` has `id`, `version`, `contract: prism/1.2`, `defaultShell` and `requires`.
- `npm run dev` opens the preview with the page *home*.

You may give a package an optional `title` (1–80 characters) in `package.yaml`; the HUB shows it as the package name
([Files](/reference/files)).

## 2. Develop your own design

**Do:** tutorial steps [2](/get-started/storefront/brand), [3](/get-started/storefront/header-footer),
[4](/get-started/storefront/home) and [6](/get-started/storefront/category). Background:
[Design tokens](/design/design-tokens), [CSS styling guide](/design/css-styling-guide),
[Style variants](/design/style-variants), [Responsive](/design/responsive),
[Images, video and fonts](/develop/media-assets).

**Expected in the preview at phone, tablet and desktop width:**
- your colours, fonts and spacing on every page; the hero and the product cards styled only through their published parts;
- no horizontal scrolling on the phone; the category page in one column on the phone;
- the style variant *sidebar* of the filters and the orange prices.

**Known limit:** the preview shows HUB components as labelled stand-ins — their real look is part 8.

## 3. Develop components

**Do:** tutorial steps [5](/get-started/storefront/own-component) (own component),
[7](/get-started/storefront/product) (a reusable component package used as `my.reviews:rating`) and
[13](/get-started/storefront/javascript) (JavaScript). Extending core components:
[Extend core components](/develop/extend-core-components) — parts, style variants, a published slot filled with your own
component, a core component inside your own view.

**Expected:**
- `promo-banner`, `page-intro` and `campaign-countdown` render in the preview; their isolated preview (`/c/my.storefront/<component>/`) shows the `examples`.
- `my.reviews:rating` appears on the product page; `my.reviews` is in the `requires` of `my.storefront`.
- With `npm run dev -- --scripts` the countdown shows the days left; without `--scripts` it shows *Ends on 31 August*.

**Known limits:** your own components cannot reach inside a core component (only its parts); the HUB runs your script
only after approval (part 11).

## 4. Editor dialogs and policies

**Do:** the dialog of [step 5](/get-started/storefront/own-component) and the policies of
[step 8](/get-started/storefront/editors). Background: [Editor dialogs](/develop/editor-dialogs),
[Dialog fields](/reference/dialog-fields), [Policies](/develop/policies).

**Expected:**
- The local editor `http://localhost:4321/__heps/editor/` shows the promo banner's fields in the groups of its dialog.
- `policies.yaml` releases: `promo` and `story` on the home page, the order of the home region, the filter and product list options of the category page.

**Known limits:** `npm run check` checks the values your placements give your own components, but not the field
names in `policies.yaml` or the inputs of HUB components (the HUB reports those at sync and installation). The HUB
applies every field release, the product list's fields and `reorder` (part 9): unreleased fields are read-only in
Studio. The contract's `add`, `remove`, `min` and `max` are not evaluated yet ([Policies](/develop/policies)).

## 5. Design all eight page types

**Do:** tutorial steps 4, 6, 7, [9](/get-started/storefront/search-cart), [10](/get-started/storefront/checkout) and
[11](/get-started/storefront/landing). Background: [Surfaces and templates](/architecture/surfaces-and-templates),
[Create a template](/develop/create-template).

**Expected in the preview page list:** `home`, `category`, `product-detail`, `summer-landing` (surface
`experience-landing`), `cart`, `search`, `checkout`, `confirmation` (surface `order-confirmation`) — each without a
visible error. The checkout has no header (the `secure` shell).

## 6. Commerce and navigation

**Do:** read [Protected commerce](/architecture/protected-commerce); tutorial
[step 12](/get-started/storefront/navigation-promo) (navigation promotion). Look up the blocks in the
[Component Explorer](/components): `listing.controls` (its settings), `cart.items` (slot `cross-sell`),
`checkout.confirmation` (slots `review-message`, `completion-cta`), `shell.header` (slots `women`, `jackets-women`).

**Expected:** every protected block is placed once with its `session`; no own markup replaces prices, Add to Cart, the
cart or the checkout. The package has no magazine or brand page: editorial pages are CMS pages, and a CMS link enters
the navigation through **Studio → Navigation** ([Editorial pages belong to the CMS](/architecture/surfaces-and-templates#editorial-pages-belong-to-the-cms)).
The real behaviour is checked in part 8.

**Known limit:** in the HUB the filters, the products and the paging render together in the region of `listing.items`
([Developer HUB](/develop/developer-hub#preview-a-category-template)); the tutorial's category CSS uses one column then.

## 7. Connect the developer HUB

**Do:** [Developer HUB](/develop/developer-hub) — connect once, then sync.

```bash
npx heps connect ~/Downloads/<name>.heps-connection.json
npx heps sync
```

**Expected:**
- `connect` names the HUB and your user, and writes `.heps/connection.json` (no secret). Your developer key is stored in your user folder only.
- `sync` prints one line per package (`installed` the first time, `updated` later) and the address of **Studio → Developer**. Notes may name preview limits (for example the filters region).
- `.heps/catalog.json` is now the catalog of this HUB: `npx heps inspect` lists its entries; `npm run check` checks against it.
- **Studio → Developer** shows your project card. **Test on home page** shows your home page on the storefront; **Pages** lists the home page and the category template — **Choose category**, then **Preview** opens a real category with real products in your design.
- Change the promo banner title in Studio (**Edit in Studio**), then change another field in your YAML and sync again: Studio keeps the edited title, the other field shows your new value.

**A customer component of your HUB** (if your HUB team released one): find it with `npx heps inspect` (an entry with
`origin` `trusted-extension`), place it by its catalog ID on the home or category page, run `npm run check` and sync —
[Use a customer component](/develop/extend-core-components#use-a-customer-component-your-hub-releases). Expected: it
renders on the page with your inputs. An ID the HUB does not know is refused at sync with `E_REF_UNRESOLVED`. If your
HUB releases none, record this check as *not applicable*.

**Known limits:** the developer view previews the home page and category templates; cart, search, checkout,
confirmation and landing page are tested with the release in part 8. Development packages are shared by everyone on
this HUB and have no version history.

**Before part 8:** reset the home page (**Reset**) and **Delete** the project on its card — a release with the same
package ids is refused while they are synced as development packages.

## 8. Check, build and deliver

**Do:** tutorial [step 14](/get-started/storefront/build), then
[Installing the delivery file](/develop/check-build-deliver#installing-the-delivery-file-in-the-candidate-hub).

1. `npm run build` → `dist/my.storefront-0.1.0.zip`.
2. **Marketplace → My packages → Upload package**, choose that file. Expected: progress, *being checked*, then the plan with four packages marked *install*. A note lists anything the HUB does not take over.
3. **Install.** Expected: *Installed. Your live storefront is unchanged.* The storefront still shows the previous design.
4. **Studio → Design Library**, your design → **Make live**. Expected: a confirmation names the design it replaces and the Studio page adjustments that are lost; after confirming, your design is live.
5. In the visitor browser, check every page:

| Page | Address | Expected |
|---|---|---|
| Home | `/` | your hero, banner and story; your header and footer |
| Navigation | hover *Women* | the flyout shows your promotion *Summer layers*; *Shop now* opens `/c/women` |
| Search | search for a product | the results in your design with your text *Narrow your results with the filters.*; filters, sorting, paging; a search without results shows *Nothing found?* |
| Product | open a product | gallery, details, variants, real price and **Add to Cart** in your purchase box; your reviews below |
| Cart | `/cart` with a product | line items, quantities, totals, your cross-selling tile; empty cart: the empty state, no tile |
| Checkout | proceed to checkout | no shop navigation (your `secure` frame); contact, delivery, payment and the order with your summary column |
| Order confirmation | place a test order | `/checkout/success` in your design: *Thank you for your order*, the verified order, your two texts |

**Known limits:** an installed version cannot be updated yet — release a new version only after uninstalling the old
one (part 11); the remote CLI installation (`heps package install`) does not exist yet.

## 9. Use Studio as a designer

**Do:** with an editor account in the HUB.

| Check | Do | Expected |
|---|---|---|
| Edit and publish | **Studio → Sites**, home → **Edit**; change the promo banner title; publish | the storefront shows the new title after reload |
| Reorder | move the story teaser above the promo banner; publish | the new order on the storefront. Publishing a reordered region whose policy has no `reorder` is refused, nothing is written |
| Draft | change a text, do **not** publish | the anonymous visitor still sees the published text |
| Category standard | **Studio → Sites**, the category *Women* → **Change template** → your category template → apply | `/c/women` shows your heading with the category's title, filters, real products with prices and paging — one column on the phone; other categories are unchanged ([Audience and category experiences](/develop/audiences-and-categories#publish-a-categorys-default-in-the-hub)) |
| Category template | **Studio → Design Library** → your design → **Edit** | the editor opens the category template on its first eligible category; edits published there appear where the template is delivered on that category |
| Product list options | in the category editor, change the filter layout or the columns; publish | the storefront follows; the look (spacing, prices) stays your CSS |
| Unreleased fields | in the editor, select the hero | known limit: its fields are editable, because the HUB does not apply component field releases yet — record what you see |
| Cart, checkout, confirmation | **Studio → Sites** → cart, checkout, **Order confirmation** → **Edit**; change a text of your components; publish | the change appears on that page only; publishing the checkout keeps the confirmation's content and the other way round |
| Package name | the design card and **Change template** | the package is shown by its `title` if you set one, else by its id |

**Known limits:** the layout of a template is not edited in Studio. A category template's Studio edit is stored for its
preview category. **Make live** of another design releases your category standards; making yours live again does not
assign them again.

## 10. Experience OS: audiences and campaigns

**Do:** [Audience and category experiences](/develop/audiences-and-categories) and
[Experience selection](/architecture/experience-selection).

| Check | Do | Expected |
|---|---|---|
| Audience variant | **Experience Setup**, the category's Experience → **+ Add audience variant** → an audience (for example a returning-customer audience) → **Use a page from a package** → your category template → **Create variant** → **Publish** | the variant is listed with its priority |
| Precedence | in **Simulate · What a visitor sees**, check the audience | *Winner:* your variant; with no audience checked: *Guest (fallback)* — the published standard |
| Real visitor | sign in as a test customer of that audience (your HUB administrator names one) and open the category; open it again as an anonymous guest | the member sees the variant; the guest sees the standard |
| Campaign landing page | give a campaign a landing address (for example `/summer-sale`); create its Experience for **Campaign landing page**; add an audience variant with **Use a page from a package** → `summer-landing`; publish | visitors of that audience see your landing page at the campaign address; others see the campaign's existing landing |
| Navigation promo precedence | add a navigation promotion in a campaign | the campaign's promotion wins over your default `women` fill |

**Known limits:** a category template is offered only on categories its `eligibility` accepts (Studio and Experience
Setup); a passing `npx heps check` does not test this. The landing template is never a page of its own and is never made
live for the whole shop.

## 11. Stability and security

| Check | Do | Expected |
|---|---|---|
| Unpublished content | part 9 *Draft* | never visible to visitors |
| Invalid delivery file | upload a single ZIP from `dist/packages/` | refused: only the delivery file is accepted |
| Invalid package | add `:root { color: red; }` to the theme, run `npm run build` | the build stops with `E_CSS_SCOPE_ROOT`; nothing to upload. Remove the line |
| Same version, other content | change a text, build again without raising `version`, upload | refused: the same version with other content |
| Protected functions | try to hide or restyle Add to Cart from your CSS | it cannot be reached through its parts; a hidden region simply breaks your own page — test your layout |
| Script before approval | open the landing page (assign it, part 10) | the countdown shows *Ends on 31 August* — no script runs |
| Approve scripts | **Marketplace → My packages** → your package → **Approve scripts**; reload | *… days left* |
| Scripts on protected pages | open cart, checkout, confirmation | no component script runs there, nor in Studio |
| Revoke scripts | **Revoke scripts**; reload | the countdown shows the end date again |
| Uninstall while live | **Uninstall** on your package | blocked: *Blocked while live – make another design live in Studio first* |
| Restore and uninstall | make the previous design live again; **Uninstall** | the package shows *Not installed · 0.1.0* and *Stored in your HUB · hidden from Studio*; the storefront shows the previous design |

## Record and restore

Keep the delivery file, the tool versions (`npx heps --version`), the HUB release your administrator names, and the
table of results. For each failed or blocked check, record the documentation page, the exact message and what you
expected. Do not work around a failed check with private HUB source or changed contract files.

At the end: the previous design is live, your assignments in Studio and Experience Setup are removed, your package is
uninstalled, and no test order is left open.
