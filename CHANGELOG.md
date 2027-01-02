# Changelog

## @trueinnovation/heps-cli 0.11.0-preview.12 · heps-core 0.10.0-preview.24 · heps-starters 0.11.0-preview.5 (unchanged)
- **Package commands.** `heps package status`, `install` (with `--dry-run`), `activate` and `deactivate` (with
  `--allow-live`) and `uninstall` against the connected developer HUB. The login is the developer key of
  `heps connect`; your HUB role decides what you may do, and the HUB records every command, refused ones too. Every
  command shows the HUB's plan first and carries out exactly that plan (`--yes` without a terminal).
- **`heps disconnect`** removes this project's connection and its developer key from your user configuration.
- `heps auth` is not a command: the login is `heps connect <file>`.

## @trueinnovation/heps-core 0.10.0-preview.24 · heps-cli 0.11.0-preview.11 · heps-starters 0.11.0-preview.5 (unchanged)
- **Streamed video for core components.** The video input of the hero and the promo banner (`videoAssetRef`) also takes
  `youtube:<video id>` from the HUB's media library; the HUB plays it through its video embed. `npm run check` refuses a
  streamed video in an image input and an asset id that `assets.yaml` does not declare.
- **Custom components in your views and slots.** The HUB's released custom components (in the pinned catalog after
  `heps sync`) work like the hero: inside your own views and as the fill of a slot of your own component, checked like
  a page placement. A slot fill whose component does not exist is reported.
- **Inside a view** an asset input of a core component takes `=asset(input.<name>)` or a media URL.

## @trueinnovation/heps-core 0.10.0-preview.23 · heps-cli 0.11.0-preview.11 · heps-starters 0.11.0-preview.5 (unchanged)
- **Listing insertions, checked like every placement.** `insertions` of `listing.items` are `{ id, afterProduct, whenShort: end | hide, instance }`:
  `afterProduct` from 1, `whenShort` defaults to `hide`, and `instance` is one own or HUB component placed like a
  composition entry — `npm run check` reports its inputs, required inputs, preset, style variant and bindings. A
  capability is no insertion. The HUB shows insertions in the category and search listing after their product.
- **`product.details` takes `product`** (`=context.product` on the product page, or `=input.product` in a view) and
  `presentation: accordion | tabs`; `productId` is no input any more.
- **A fixed bar keeps focus visible.** A theme, shell or template that fixes a bar sets its height on `:scope`:
  `--hub-inset-bottom: 7.5rem` (or `--hub-inset-top`) — a length or a `calc()` of lengths, no `var()`. The HUB keeps every
  focused control clear of the bar. These two are the only custom properties outside your namespace.
- **`product.purchase` `styleVariant: compact`** shows price and Add to Cart in one row — the purchase bar on phones.

## @trueinnovation/heps-core 0.10.0-preview.22 · heps-cli 0.11.0-preview.11 · heps-starters 0.11.0-preview.5 (unchanged)
- **HUB components: required inputs and style variants are checked.** `npm run check` reports a required input of a
  HUB component that has no value (`E_INPUT_MISSING`), a list below its minimum (the hero needs at least one action),
  an action item without `label`, `href` or `emphasis` and an `emphasis` outside `primary` | `secondary`
  (`E_SCHEMA_INVALID`), and a style variant neither the catalog nor your theme declares (`E_REF_UNRESOLVED`). An input
  a decided catalog change replaced names its replacement. The HUB checks exactly the same when it installs.
- **Component-local dialogs build cleanly.** The `dialog:` key of `components/<id>/component.yaml` no longer counts as
  an unknown field, and `npm run build` leaves it out of the package (the dialog file goes into `dialogs.yaml`).
- **`heps connect` texts.** An expired connection file says that its end date has passed; after connecting, the CLI
  reminds you that the same file connects your other projects until that date.

## @trueinnovation/heps-core 0.10.0-preview.21 · heps-starters 0.11.0-preview.5 · heps-cli 0.11.0-preview.10 (unchanged)
- **`policies.yaml` is checked.** `npm run check` reports a key that names no region of your compositions, an instance
  that is not placed there, and a released or excepted field your component does not have (`E_REF_UNRESOLVED`). A
  member of an object field (`cta.label`) may be released. The HUB keeps installing packages with such a name (it is not
  released and gets a note).
- **Did you mean …?** Unknown inputs, components, view and dialog fields and policy names name the nearest declared
  name.
- **Experience Starter with a theme.** It writes a neutral `theme.yaml` and `styles/theme.css`, as the contract asks of
  every package with templates.
- **Labels for every field of `story-teaser`.** `image`, `imageAlt`, `title`, `text` and `link` carry a label, so Studio
  shows them in the editor's language.

## @trueinnovation/heps-core 0.10.0-preview.20 · heps-cli 0.11.0-preview.10 · heps-starters 0.11.0-preview.4 (unchanged)
- **Style variants of HUB blocks are checked.** A `styleVariant` on a placed capability (e.g. `listing.controls`) must be
  declared by the catalog or a theme of the project (`E_REF_UNRESOLVED`, fail closed). A theme that removes a variant it
  declared for a HUB or foreign component without a new major version is `E_INTERFACE_BREAKING` at `build` and `check`.
- `E_INTERFACE_BREAKING` names the component's own file (`components/<name>/component.yaml`).
- heps-cli 0.11.0-preview.10 uses it without an update (`^0.10.0-preview.19`); preview.19 is deprecated.

## @trueinnovation/heps-core 0.10.0-preview.19 · heps-cli 0.11.0-preview.10 · heps-starters 0.11.0-preview.4 (unchanged)
- **Use 0.10.0-preview.19, not preview.18.** preview.18 did not yet report a missing component or theme stylesheet,
  an unknown layout or composition of a template or shell, and unknown ids, inputs, presets and settings of HUB
  components inside a view; preview.19 reports them as before (`E_REF_UNRESOLVED`, `E_UNKNOWN_FIELD`,
  `E_PRESET_UNKNOWN`). The same component id in two component files is `E_DUPLICATE_ID`.
- **No Python any more.** `check`, `dev` and `build` run on Node.js 22 or later alone: the preview engine is the
  TypeScript core the HUB uses. `E_ENGINE_SETUP` now means the core package cannot load (run `npm install`).
- **One validator.** `heps check` and the HUB installation report the same findings with the 18 contract codes. The
  earlier preview codes are replaced ([Diagnostics](/reference/diagnostics)); the former warnings `W_UNKNOWN_REFERENCE`,
  `W_REQUIRES_MISSING`, `W_REGION_UNKNOWN` and `W_BINDING_UNKNOWN` are errors now, as the HUB always refused them.
- **New checks at `check`:** required and unknown inputs of capabilities and HUB components, binding types against the
  surface's context (also `eligibility`), presets and style variants, breakpoints in `hide`, package assets, instance
  and insertion ids, the leaf a shell's `main` names, instance CSS, CSS on private markup of HUB components.
- **Catalog:** `product.details` publishes `productId` and `presentation` (accordion | tabs), `product.gallery`
  `presentation` (mosaic | carousel); `cart.entry` is available on every surface.
- **Build:** fragments are expanded in `check`, `build` and the manifest; the build output is byte-identical on every
  machine (`heps.lock` with a fixed format).

## @trueinnovation/heps-starters 0.11.0-preview.4 · heps-core 0.10.0-preview.17 · heps-cli 0.11.0-preview.9 (unchanged)
- **Adding and removing instances follows your policies.** The HUB applies `add`, `remove`, `allowed`, `min` and
  `max` on `<composition>.<region>`: a Studio publish that adds or removes an instance in a locked region is refused.
  What a merchant already added or removed stays. The Luma starter releases `add` and `remove` for `home.content`.

## @trueinnovation/heps-core 0.10.0-preview.17 · heps-cli 0.11.0-preview.9 · heps-starters 0.11.0-preview.3 (unchanged)
- **`requiredIf` is checked.** A field whose condition holds needs a value — at `check`, installation and when an editor
  saves (object members and a component's own inputs).

## @trueinnovation/heps-core 0.10.0-preview.16 · heps-cli 0.11.0-preview.9 · heps-starters 0.11.0-preview.3 (unchanged)
- **One value check for `check`, installation and Studio.** A placement's values are checked against the component's
  declaration — type, `enum`, lengths, `pattern`, number ranges, `multipleOf`, `format: date` / `date-time`, links,
  lists and object members — and reported with their path (`E_SCHEMA_INVALID`). An unsafe `pattern` (nested
  quantifiers) is a declaration error.
- **Rich text.** `RichText` values are restricted HTML, checked the same way everywhere (`E_ALLOWLIST` with the node
  path); only a `RichText` input renders as HTML.
- **Field releases apply.** The HUB applies `policies.yaml` field releases for every placed component; unreleased fields
  are read-only in Studio.
- heps-cli 0.11.0-preview.9 depends on `^0.10.0-preview.11`, so a new or updated project gets this core without a new CLI
  release.

## @trueinnovation/heps-core 0.10.0-preview.15 · heps-cli 0.11.0-preview.9 · heps-starters 0.11.0-preview.3 (unchanged)
- **Looks as style variants, not inputs.** Hot Sellers ships the badge variants `badge-ribbon`, `badge-campaign`,
  `badge-vip`, `badge-clearance` and `badge-new`; Featured Product (now available on HUB pages) ships `portrait`,
  `square` and `landscape`. Choose one with `styleVariant`; the former inputs keep rendering.
- **Brand Community publishes its buttons** as the parts `action-primary` and `action-secondary`: style them with CSS.
- heps-cli 0.11.0-preview.9 depends on `^0.10.0-preview.11`, so a new or updated project gets this core without a new CLI
  release (`npm update @trueinnovation/heps-core` in an existing project).

## @trueinnovation/heps-core 0.10.0-preview.14 · @trueinnovation/heps-starters 0.11.0-preview.3 · @trueinnovation/heps-cli 0.11.0-preview.9 (unchanged)
- **Product card by reference.** Fill the product card's slots `badge`, `afterPrice` and `afterActions` with your own
  components, and reorder, replace or hide its building blocks `media`, `heading`, `pricing`, `actions`.
- **Columns per breakpoint.** Hot Sellers, Category Cards and the listing take `columns: { default, tablet, mobile }`;
  tablet and phone 1 to 4.
- **Theme variants of HUB components,** for example a premium look of Hot Sellers; the Promo Banner ships the variants
  `overlay` and `split`.
- **Style a component you place.** A top-level `[data-prism-component="<id>"] { … }` block styles the published parts of
  a component placed directly inside yours.
- **Home links.** `=context.routes.category` has no target on a home page; `check` reports it (`E_BINDING_TYPE`). Link
  to a category with its address (`/women`). The starters 0.11.0-preview.3 do so — a project created with
  preview.2 changes its home links the same way.
- heps-cli 0.11.0-preview.9 depends on `^0.10.0-preview.11` and `^0.11.0-preview.2`, so a new project gets both without a
  new CLI release.

## @trueinnovation/heps-core 0.10.0-preview.13 · @trueinnovation/heps-cli 0.11.0-preview.9 (unchanged)
- **Stylesheet resources are checked as the browser reads them.** `url()`, `image-set()` and the headers of at-rules
  (for example `@import`) are checked on their raw value: a comment no longer hides a reference,
  Unicode and escaped names are read like the browser reads them, a NUL character is refused, and `image-set()`
  accepts only image functions. A stylesheet that `check` passes is the same one the HUB accepts.
- **Template surfaces come from the contract.** A template whose `surface` is not one of the contract's surfaces is
  refused with `E_SURFACE_UNSUPPORTED` by `check`, `build` and the HUB alike (before, a HUB install could skip it).
- heps-cli 0.11.0-preview.9 depends on `^0.10.0-preview.11`, so a new or updated project gets this core without a new CLI
  release (`npm update @trueinnovation/heps-core` in an existing project).

## @trueinnovation/heps-core 0.10.0-preview.12 · @trueinnovation/heps-cli 0.11.0-preview.9 (unchanged)
- **Build: both forms of the component list.** `heps build` folds the component files listed in `package.yaml` into
  `components.yaml`. An inline list (`components: [components.yaml, components/x/component.yaml]`) now leaves the built
  package exactly like a block list, without the source list. Before, the inline form stayed in the artifact and the HUB
  refused the delivery file ("component file … not found") although `check` and `build` passed.
- heps-cli 0.11.0-preview.9 depends on `^0.10.0-preview.11`, so a new or updated project gets this core without a new CLI
  release (`npm update @trueinnovation/heps-core` in an existing project).

## @trueinnovation/heps-cli 0.11.0-preview.9 · @trueinnovation/heps-core 0.10.0-preview.11
- **Developer preview without React warnings.** heps-core 0.10.0-preview.11 passes `autocomplete`, `popovertarget`
  and `popovertargetaction` to the renderer under their DOM property names. The preview of the Starter storefront
  and of components with a popover now starts without "Invalid DOM property" warnings. The HTML is unchanged.
- **Security: the local preview server.** `heps dev` serves only files inside its own output folder. A sibling
  folder whose name starts like it is refused too. A malformed `%`-encoding in a request is answered with 400 and no
  longer stops the preview.
- **Security: the update notice** encodes the package name completely when it asks the npm registry.
- **Security: dependencies.** The documentation website's toolchain gets `css-what` 8.1.0 and `parse5` 8.1.1
  (narrow overrides; the site is unchanged). The `websocket-driver` override requires 0.8.3 or later. The published
  packages and the projects they create have no known vulnerabilities, and CI now checks that on every change.
- **Known residual risk (accepted, temporary):** six `domutils` advisories (two high, four moderate) remain in the
  documentation website's build toolchain. They affect only the docs build of this repository, not the published
  packages, the projects they create or the static website. The fix (`domutils` 4.1) is not yet compatible with
  the libraries that use it. It follows through the regular dependency updates as soon as they support it. The
  alerts stay open and visible.
- Contributing to the documentation website needs Node.js 22.12 or later.
- `@trueinnovation/heps-starters` stays 0.11.0-preview.2.

## @trueinnovation/heps-cli 0.11.0-preview.8 · @trueinnovation/heps-core 0.10.0-preview.10
- **New page types: cart, search and order confirmation.** The contract `prism/1.2` adds the surfaces `cart`
  (`CartContext`: `cart: CartSession`), `search` (`SearchContext`: `listing: ListingSession`) and `order-confirmation`
  (`OrderConfirmationContext`: `checkout: CheckoutSession`). The catalog publishes their protected blocks
  `cart.items` (with the slot `cross-sell`), `cart.summary` and `checkout.confirmation` (with the slots
  `review-message` and `completion-cta`); `listing.items`, `listing.controls` and `listing.pagination` are available on
  `search` too, with the search slots `intro`, `no-results-help` and `below-results`.
- **Cart, checkout and search components get catalog ids.** They are now placeable by id:
  `exp.cart.promotion-banner`, `exp.cart.campaign-countdown`, `exp.cart.trust-strip`, `exp.checkout.hero`,
  `exp.checkout.trust-banner`, `exp.checkout.review-message`, `exp.checkout.completion-cta`, `exp.search.intro`,
  `exp.search.no-results-help`, `exp.search.below-results`. Their former module-kind entries (`cart-promotion-banner`,
  `cart-campaign-countdown`, `cart-trust-strip`, `checkout-hero`, `checkout-trust-banner`, `checkout-review-message`,
  `checkout-completion-cta`, `search-intro`, `search-no-results-help`, `search-below-results`) are gone from the
  catalog — `heps check` now reports such a reference with the warning `W_UNKNOWN_REFERENCE`; use the new ids.
- **Listing settings.** The product listing capabilities publish their functional settings (filter layout and
  filters, sort, the card's buy button, colour options, wishlist) and the `columns` input, each changeable in Studio
  only where your `policies.yaml` releases it; visual choices stay CSS on the published parts.
- **Header slots.** `shell.header` publishes one slot per navigation node with a promo, accepting
  `exp.navigation.promo`.
- **Package title.** `package.yaml` may carry an optional `title` (1–80 characters); the HUB shows it as the package
  name, otherwise the id.
- The catalog no longer lists the retired `magazine` surface (editorial pages are CMS pages in the HUB).
- **Known limits (unchanged from 0.10.0-preview.9):** `heps check` does not yet validate the value or length of
  `package.yaml` `title`, setting values against the catalog's allowed values, unknown `policies.yaml` field names, or
  missing/unknown inputs of HUB components — the HUB checks these at sync and install. HUB component inputs still use
  the HUB field types (`text`, `textarea`, `select`, …), not the V1.2 type names.
- Docs: the example catalogs (`docs/_examples/*/.heps/catalog.json`) are the catalog of this core version; the
  "matching core/catalog" notes now name 0.10.0-preview.10.
- `@trueinnovation/heps-starters` stays 0.11.0-preview.2.

## @trueinnovation/heps-cli 0.11.0-preview.7
- **Quick add inside your own components.** `capability: product.quickAdd` with `inputs: { product: =input.product }`
  places the HUB's trusted add-to-cart in your own component's view; the core product card shows the same quick add with
  `settings: { quickAdd: true }` or `preset: feature`. Its catalog entry (`@trueinnovation/heps-core` `^0.10.0-preview.6`)
  publishes the input `product: Product`, the part `root` and the surfaces `home` and `category`: `heps check` reports
  another surface as `E_SURFACE_UNSUPPORTED`, a missing `product` as `E_INPUT_MISSING` and the former `productId` as
  `E_UNKNOWN_FIELD`. The local preview shows a disabled stand-in; the real button runs in the connected HUB.
- Documentation: "A component with product data" explains the quick add (inputs, styling the root, the core card, local
  preview vs connected HUB); the generated capability reference lists published inputs and supported surfaces; the
  Luma reference card uses the quick add.
- `@trueinnovation/heps-starters` stays 0.11.0-preview.2.

## @trueinnovation/heps-cli 0.11.0-preview.6 · @trueinnovation/heps-starters 0.11.0-preview.2
- **Shared contract validation for capabilities (T-1).** `heps check` now reports, through the core's `engine.check()`
  (`@trueinnovation/heps-core` `^0.10.0-preview.5`), every capability occurrence — in compositions and in your own
  components' views, placed or not — against the pinned catalog: an unknown capability is `E_REF_UNRESOLVED` (an error;
  before, the warning `W_UNKNOWN_REFERENCE`), a capability on a surface its catalog entry does not support — or whose
  interface is not published yet — is `E_SURFACE_UNSUPPORTED`, a missing required input is `E_INPUT_MISSING`, an input
  the capability does not publish is `E_UNKNOWN_FIELD`. The CLI implements no rule of its own.
- **Session inputs are required (contract prism/1.2).** The Luma starter, the Luma reference and the storefront tutorial
  now pass them: `session: =context.listing` on `listing.controls` and `listing.pagination`,
  `session: =context.productSession` on `product.gallery` and `product.variants`, and the Empty Storefront page templates
  additionally `session: =context.checkout` on every `checkout.*` capability. A project created from an earlier
  starter — including one created with heps-cli 0.11.0-preview.5 and heps-starters 0.11.0-preview.1 after core
  0.10.0-preview.5 was published — reports `E_INPUT_MISSING` for these placements until you add the same lines.
- `@trueinnovation/heps-starters` 0.11.0-preview.2: the corrected Luma starter and Empty Storefront page templates.

## @trueinnovation/heps-cli 0.11.0-preview.5
- **Interactive component preview (prototype).** While `npm run dev` runs, the Component Explorer on the local developer
  website ("Preview your own components") previews one of your own components with the inputs, style variant and width
  you choose; saving its YAML or CSS updates it.
- **Editor view (prototype click-dummy)** at `http://localhost:4321/__heps/editor/`: per placement exactly the fields your
  `policies.yaml` releases, arranged by the component's dialog; unreleased dialog fields read-only; nothing is saved.
- `heps dev` answers these requests only on 127.0.0.1 with a local Host header and shares the description only with
  pages from localhost / 127.0.0.1. Rendering stays in `@trueinnovation/heps-core` (now `^0.10.0-preview.4`).
- The preview shows the documented sample catalogue (12 products incl. a long name, a product without image, a sale
  price with a sold-out size, an out-of-stock product).
- `npm run verify` runs the new preview tests.
- `@trueinnovation/heps-starters` stays 0.11.0-preview.1.

## @trueinnovation/heps-cli 0.11.0-preview.4
- Fix: `heps create component` adds the new component under the existing `components:` key of `package.yaml` when the
  package lists its components on one line (`components: [components.yaml]`, as in the Luma reference project).
  Before, it appended a second `components:` key and the next `heps check` failed with `E_YAML_SYNTAX`. A trailing
  comment and quoted items are kept; a list form the command cannot extend (a flow list over several lines) is refused
  with a message before anything is written.
- `npm run verify` runs the new create-component tests; both node test steps report their pass/fail counts again.
- `@trueinnovation/heps-starters` stays 0.11.0-preview.1, `@trueinnovation/heps-core` stays 0.10.0-preview.3.

## @trueinnovation/heps-cli 0.11.0-preview.3
- New commands `heps connect <file>` and `heps sync`: connect a project once to a developer HUB with the connection
  file from your HUB administrator, then upload `packages/` with `heps sync`; the HUB validates and installs the
  development packages. No HUB code needed. The developer key is stored for your user only (user configuration,
  file mode 600), never in the project; `.heps/connection.json` holds the HUB address and connection id only. HTTPS is
  required except for a HUB on the same computer. Clear messages and exit codes (not connected, expired, revoked,
  disabled, unreachable, validation failed); at most 500 files / 10 MB.
- *Develop with a developer HUB*, CLI reference, workflow, installation page, npm README and the hint after
  `heps create project` describe the new flow instead of the HUB-side sync command.
- New projects get the npm script `sync` (`npm run sync`).
- `npm run verify` runs the connect/sync tests against a stand-in HUB on 127.0.0.1.
- `@trueinnovation/heps-starters` stays 0.11.0-preview.1, `@trueinnovation/heps-core` stays 0.10.0-preview.3.

## @trueinnovation/heps-cli 0.11.0-preview.2
- Docs: new page *Develop with a developer HUB* — the manual sync of a project folder into a HUB running in developer
  mode on the same computer (`npm run prism:sync -- <project folder>` in the HUB folder), Studio → Developer (test on
  the home page, edit in Studio, preview, reset, delete), the sync messages and the current limits (home page only;
  inputs that are lists of objects are skipped — in the Starter storefront the top bar and the footer links).
  Workflow, *Check, build, deliver*, CLI reference, installation page and npm README point to it.
- `heps create project` prints, after *Next steps*, the sync line for a developer HUB (text output only; the `--json`
  result is unchanged). No new command.
- `@trueinnovation/heps-starters` stays 0.11.0-preview.1, `@trueinnovation/heps-core` stays 0.10.0-preview.3.

## @trueinnovation/heps-cli and @trueinnovation/heps-starters 0.11.0-preview.1
- npm READMEs for both packages (the npm pages had none) and `homepage` on the developer site; no functional change.
- Docs: new page *Install and create a project* (the packages, requirements, the create command with its questions, preview,
  check, build, update, troubleshooting, licences); tutorial step 1 explains why it starts from the Empty storefront; the
  site is built with `@trueinnovation/heps-core` 0.10.0-preview.3.
- `npm run verify`: release documentation check (docs versions = package versions, npm READMEs, no retired dialog texts);
  release checklist in this README.

## @trueinnovation/heps-cli and @trueinnovation/heps-starters 0.11.0-preview.0
- Full Storefront Starter: the preselected answer of "How would you like to start?" is the **Starter storefront** — a
  ready-made shop design in the style of the Magento Luma demo store (home, category and product pages; four packages
  `luma.design`, `luma.layouts`, `luma.storefront`, `acme.reviews`; sample images under OSL-3.0, Open Sans under
  Apache-2.0, listed with checksums in `ASSET-LICENSES.json`; no Luma logo). `--yes` creates it as well.
- The second answer, **Empty storefront**, is the former "Storefront skeleton in packages" (`--template
  storefront-packages`, the tutorial start). The former "Empty Storefront" stays available with
  `--template empty-storefront` (the learning levels start there).
- Starter dialog: "How would you like to start?" with two short choices; no version numbers or package internals in the
  questions.
- `npm run verify`: the Starter storefront checks, previews and builds; the dialog order and preselection; every shipped
  asset has a cleared licence entry with a matching checksum.
- Publish workflows: the dist-tag check waits up to 15 minutes (npm makes new versions visible with a delay).
- Versions: starters and CLI move to 0.11.0-preview.0 — the starter data format changed (ready-made storefronts), so the
  CLI 0.10 cannot pick up the new starters by its range. `@trueinnovation/heps-core` stays 0.10.0-preview.N.
- Starter texts in English (the original demo store texts were German); `--template`/`--pages` without `--starter` are
  validated against the Full Storefront Starter.

## HEPS Prism preview 0.10.0-preview.1
- Distribution: the tools are published on npm as `@trueinnovation/heps-cli` (binary `heps`), `@trueinnovation/heps-starters`
  and `@trueinnovation/heps-core` under the dist-tag `preview` — `npx @trueinnovation/heps-cli@preview create project <name>`.
  No local archives, no environment variables: `check`, `dev` and `build` call `@trueinnovation/heps-core/engine` (preview
  engine on Python 3.9 or later; a missing Python is reported as `E_ENGINE_SETUP`). The update notice reads the real
  dist-tags of the registry.
- Licence: Apache License 2.0 (was MIT); `LICENSE` and `NOTICE` in every package. Dependencies (`@clack/prompts`) are installed from npm, not bundled.
- CI: every pull request runs `npm run verify` and an install test on Linux, macOS and Windows; releases go through the tag-triggered
  publish workflows with npm Trusted Publishing (no access tokens).
- Removed: `prototype:link`, `prototype:pack`, `HEPS_PROTOTYPE_HOME`, `HEPS_PROTOTYPE_TOOLS`, `HEPS_PRISM_CHECKER`.

## HEPS Prism prototype 0.9.x
- Contract `prism/1.2` alignment of the examples, starters and component templates (prepared; published with contract version 1.2):
  stylesheets are always a list (`styles: [path]`); one type vocabulary (`Boolean`, `Color`, …) and one enum form (`enum`);
  editor dialogs live in one `dialogs.yaml` per package (no `dialog:` in a component); parts come from the view (no `parts:`
  list); package ids are `<namespace>.<name>`; page regions never reuse a shell region id (`content`, not `main`);
  `experience-landing` uses the home context, and the starters no longer offer `cart` and `search` pages; curated product
  lists are an own component placing the core product card (Luma `luma-product-rail`); one primary image
  (`primaryImage`) instead of `media[0]`.
- Security: dependency overrides for the documentation toolchain (websocket-driver, tinypool, serialize-javascript, katex, uuid); `npm audit` reports 0 vulnerabilities.
- New start: the repository holds the HEPS Prism developer kit (`@heps/cli`, `@heps/starters`, prototype 0.9.x) and the developer documentation website.
- The documentation is published with GitHub Pages: <https://trueinnovation-labs.github.io/heps-cli/> (`npm run docs:deploy`).
- The earlier HEPS v2 tool is kept in the tag `main-pre-prism`; its change history is in that tag's `CHANGELOG.md`.
