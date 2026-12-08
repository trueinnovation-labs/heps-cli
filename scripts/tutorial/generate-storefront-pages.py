# Writes docs/get-started/storefront/*.mdx (the "Build your storefront" tutorial) from the step table below.
# File contents come from docs/_generated/storefront/<step>/ (written by scripts/export-levels.mjs from
# docs/_examples/storefront/apply.json). Usage: python3 scripts/tutorial/generate-storefront-pages.py docs/get-started/storefront
import json, sys
from pathlib import Path
OUT = Path(sys.argv[1])
P = "../../_generated/storefront"
CHECK = "✓ heps check — 0 errors, 0 warnings (… ms)  [preview engine]"
STEPS = [
 dict(n=1, slug="01-create-project", title="Create the project", who="Developer", time="5 min",
  goal="A storefront skeleton with a live preview: header, navigation, footer and a home page.",
  start="An empty folder and the setup from [Install and create a project](/get-started/installation).",
  tools="`heps create project` creates the project and installs its tools. `npm run dev` starts the live preview, `npm run check` checks every file.",
  cmds=[("Terminal 2", "mkdir -p ~/heps-tutorial && cd ~/heps-tutorial\nnpx @trueinnovation/heps-cli@preview create project my-storefront --template storefront-packages\ncd my-storefront\ncode .", "This tutorial starts from the **Empty storefront**, not from the preselected *Starter storefront*: `--template storefront-packages` selects it directly. Without the option, answer the questions with *Full Storefront Starter* and then *Empty storefront*. npx downloads the tools from npm (answer `y` if it asks *Ok to proceed?*), creates the project and installs the tools into it; this takes up to a minute. Want a finished design instead? See [Install and create a project](/get-started/installation)."),
        ("Terminal 1", "cd ~/heps-tutorial/my-storefront\nnpm run dev", "Leave it running. Open the address it prints.")],
  files=[], intro_files="""The command created a **skeleton** — only what every storefront needs and keeps. You will add to these files; you never have to delete or rename one.

```text
my-storefront/
  packages/
    my.storefront/            your storefront: pages, own components, page CSS
      package.yaml            id, version, the packages it uses (requires), its components
      shells.yaml             the frame of every page: header, main, footer
      templates.yaml          one line per page — so far: home
      compositions.yaml       what is placed where: header, footer, and the story teaser on home
      components/story-teaser/   an example component (component.yaml, CSS); its dialog is in dialogs.yaml
      assets.yaml, assets/    its image
    my.layouts/               the page structures (layouts), shared by all pages
      package.yaml
      layouts.yaml            the frame (header, main, footer) and the home page (one region: content)
  .heps/catalog.json          what the HUB offers (core components, Commerce capabilities)
  .vscode/                    editor settings (see Install and create a project)
  package.json                the tools
  README.md, .gitignore       a short project description; what git ignores (node_modules, dist)
```""",
  check_term=CHECK, check_cmd="npm run check",
  see="At `http://localhost:4321`: the page list shows **home**. It has the header (*my-storefront*, the navigation, *Cart 0*), the story teaser and the footer — all unstyled.",
  wrong=[("`E_ENGINE_SETUP`", "Python 3.9 or later is missing or not on the PATH — [Install and create a project](/get-started/installation)"), ("`port 4321 is in use`", "another preview is still running — stop it, or use `npm run dev -- --port 4322` and open that address"), ("`command not found: code`", "open the folder in VS Code via *File › Open Folder*")]),
 dict(n=2, slug="02-brand", title="Create your brand", who="Designer", time="15 min",
  goal="Your brand — colours, fonts, spacing — in its own package `my.design`.",
  start="Step 1 done.",
  tools="`heps create package` adds a package; `--content design` starts it with a theme. Design values are CSS custom properties in your namespace (`--my-…`, the part of the package id before the dot).",
  cmds=[("Terminal 2", "npx heps create package my.design --content design", "Creates `packages/my.design/` with `package.yaml`, `theme.yaml` and `styles/theme.css`. The command reminds you to name the package in `requires` — you do that below.")],
  files=[("show", "packages/my.design/package.yaml", "as created — no change"),
         ("edit", "packages/my.design/styles/theme.css", "your design values instead of the neutral ones, and the font of headings"),
         ("show", "packages/my.design/theme.yaml", "as created — its stylesheet, breakpoints and the colour editors may change"),
         ("edit", "packages/my.storefront/package.yaml", "`requires`: your storefront now uses `my.design`")],
  check_term=CHECK, check_cmd="npm run check",
  see="**home**: the story teaser's link *Read the story* turns from blue to orange (your accent colour). That is the only visible change so far — the other values are used from step 3 on.",
  wrong=[("`E_CSS_NAMESPACE`", "a custom property without your namespace — write `--my-…`"), ("`E_CSS_SCOPE_ROOT`", "`:root`, `html` or `body` in a stylesheet — use `:scope`"), ("`E_YAML_SYNTAX` in `package.yaml`", "the new line under `requires:` needs the same indentation as the one above")],
  more=[("Design tokens", "/design/design-tokens"), ("CSS styling guide", "/design/css-styling-guide")]),
 dict(n=3, slug="03-header-footer", title="Header, navigation and footer", who="Designer", time="10 min",
  goal="The frame of every page in your brand: header with logo, navigation and cart in one row; a footer.",
  start="Steps 1–2 done.",
  tools="Header and footer are **HUB components** (`shell.header`, `shell.footer`). You style them through their published *parts*: `npx heps inspect shell.header` lists `logo`, `nav`, `nav-link`, `cart` …",
  cmds=[("Terminal 2", "npx heps inspect shell.header\nnpx heps inspect shell.footer", "Shows the parts you can style — `logo`, `nav`, `cart` … in the header, `legal` in the footer. (The navigation links themselves come from the HUB — the shop's categories and pages.)")],
  files=[("edit", "packages/my.design/styles/theme.css", "the header in one row, the logo in the display font, the cart on the right; the footer with a top line and a light background")],
  check_term=CHECK, check_cmd="npm run check",
  see="**every page**: the header in one row — logo left in the serif font, navigation next to it, *Cart 0* on the right; the footer on a light grey background.",
  wrong=[("`E_CSS_SCOPE`", "a selector reaches inside a HUB component without a part — use `[data-prism-part~=\"…\"]`"), ("nothing changes", "is `styles/theme.css` saved? does the selector say `shell.header` exactly?")],
  more=[("CSS styling guide", "/design/css-styling-guide")]),
 dict(n=4, slug="04-home", title="Design the home page", who="Developer and designer", time="20 min",
  goal="The home page: a full-width hero with your texts, below it the story teaser in a centred column.",
  start="Steps 1–3 done.",
  tools="A page = **template** (names the parts) + **layout** (its regions) + **composition** (what is placed in each region) + **stylesheet** (how the regions are arranged). `npx heps inspect exp.home.hero` lists the hero's inputs and parts.",
  cmds=[],
  files=[("edit", "packages/my.layouts/layouts.yaml", "the home page gets a second region: `hero`, above `content`"),
         ("edit", "packages/my.design/styles/theme.css", "the look of the HUB hero: title in the display font, the button in your accent colour"),
         ("create", "packages/my.storefront/styles/home.css", "how the home regions are arranged: hero full width, content centred"),
         ("edit", "packages/my.storefront/compositions.yaml", "the HUB hero with your texts in the region `hero`"),
         ("edit", "packages/my.storefront/templates.yaml", "one line: the home page uses `styles/home.css`")],
  check_term=CHECK, check_cmd="npm run check",
  see="**home**: a full-width hero *Gear for every trail* with an orange button *Shop jackets*; below it the story teaser, centred. (The button links to the category page, which you build in step 6.)",
  wrong=[("`W_REGION_UNKNOWN`", "the composition fills a region the layout does not have — save `layouts.yaml` first"), ("the hero is not full width", "is `styles/home.css` named in `templates.yaml`?")],
  more=[("Create a template", "/develop/create-template"), ("Create a layout", "/develop/create-layout"), ("Create a composition", "/develop/create-composition")]),
 dict(n=5, slug="05-own-component", title="Build your own component", who="Developer", time="20 min",
  goal="A promo banner, built by you, on the home page: image, headline, text, link, one setting, one look, an editor dialog.",
  start="Steps 1–4 done.",
  tools="`heps create component` with the **empty** start creates the component folder. The view is your HTML as a YAML tree; `data-prism-part` marks the parts others may style; `examples` fill only the isolated component preview, never a page.",
  cmds=[("Terminal 2", "npx heps create component promo-banner --package my.storefront", "Choose **Empty component — start from scratch**. It creates `components/promo-banner/` and lists it in `package.yaml`; its editor dialog goes into `dialogs.yaml` in this step.")],
  files=[("create", "packages/my.storefront/assets/promo.svg", "the banner's picture — any image; this one is a simple SVG"),
         ("edit", "packages/my.storefront/assets.yaml", "the picture gets the id `promo`"),
         ("edit", "packages/my.storefront/components/promo-banner/component.yaml", "build on the empty start: inputs, a setting, a style variant and the view"),
         ("edit", "packages/my.storefront/components/promo-banner/promo-banner.css", "its look, incl. the style variant `accent`"),
         ("edit", "packages/my.storefront/dialogs.yaml", "how editors see its fields in Studio"),
         ("show", "packages/my.storefront/package.yaml", "as changed by the command — no change"),
         ("edit", "packages/my.storefront/compositions.yaml", "the banner in the home region `content`, before the story teaser, with the look `accent`")],
  check_term=CHECK, check_cmd="npm run check",
  see="**home**: between the hero and the story teaser your banner *Winter sale: 30 % off* on an orange background.",
  wrong=[("`E_PART_PRIVATE_WRAPPER`", "a part sits inside an element without `data-prism-part` — give the wrapper a part name or remove it"), ("`W_BINDING_UNKNOWN`", "`=input.…` or `=settings.…` names something not declared"), ("`W_UNKNOWN_REFERENCE`", "`component: promo-banner` must match the id in `component.yaml`")],
  more=[("Create a component", "/develop/create-component"), ("Editor dialogs", "/develop/editor-dialogs")]),
 dict(n=6, slug="06-category", title="Design the category page", who="Developer and designer", time="20 min",
  goal="The category page: your page heading, the HUB filters as a sidebar, the product list in three columns with prices in your colour.",
  start="Steps 1–5 done.",
  tools="A **style variant** gives a HUB component a look; the brand package declares it, the page chooses it with `styleVariant`.",
  cmds=[("Terminal 2", "npx heps create component page-intro --package my.storefront --yes --no-dialog", "The heading of the page — no editor dialog.")],
  files=[("edit", "packages/my.layouts/layouts.yaml", "the category page structure: `intro`, `filters`, `listing`"),
         ("edit", "packages/my.storefront/components/page-intro/component.yaml", "title and text"),
         ("edit", "packages/my.storefront/components/page-intro/page-intro.css", "its look"),
         ("show", "packages/my.storefront/package.yaml", "as changed by the command — no change"),
         ("create", "packages/my.design/styles/variants/listing-controls.css", "the look *sidebar* of the HUB filters — in the new folder `styles/variants/`"),
         ("edit", "packages/my.design/theme.yaml", "declares that look (`styleVariants`)"),
         ("edit", "packages/my.design/styles/theme.css", "prices on the HUB product card in your accent colour"),
         ("create", "packages/my.storefront/styles/category.css", "how the category regions are arranged"),
         ("edit", "packages/my.storefront/compositions.yaml", "the `category` block: heading, filters (look `sidebar`), product list with 3 / 2 / 1 columns"),
         ("edit", "packages/my.storefront/templates.yaml", "the category page")],
  check_term=CHECK, check_cmd="npm run check",
  see="**category** (new in the page list): the heading *Jackets*, the filters in a column on the left, products in three columns, prices in orange.",
  wrong=[("`E_REF_UNRESOLVED … style variant 'sidebar' is not declared`", "the variant file or its declaration in `my.design/theme.yaml` is missing"), ("`W_REGION_UNKNOWN`", "save `layouts.yaml` before `compositions.yaml`")],
  more=[("Style variants", "/design/style-variants"), ("Layouts and grids", "/design/layouts-and-grids")]),
 dict(n=7, slug="07-product", title="Product page with reviews", who="Developer and designer", time="20 min",
  goal="The product page: gallery, details and the protected purchase box from the HUB, and customer reviews from a reusable package `my.reviews`.",
  start="Steps 1–6 done.",
  tools="`create package --content components` starts a component package; `create component … --package` adds a component to it. A component of another package is placed as `package:id`.",
  cmds=[("Terminal 2", "npx heps create package my.reviews --content components\nnpx heps create component rating --package my.reviews --yes --no-dialog", "The second command creates `components/rating/` and lists it in `my.reviews/package.yaml`.")],
  files=[("edit", "packages/my.layouts/layouts.yaml", "the product page structure: `gallery`, `info`, `buybox`, optional `reviews`"),
         ("show", "packages/my.reviews/package.yaml", "as created by the two commands — no change"),
         ("edit", "packages/my.reviews/components/rating/component.yaml", "one input (`mode`) and its view: title, stars, count"),
         ("edit", "packages/my.reviews/components/rating/rating.css", "its own neutral look"),
         ("edit", "packages/my.storefront/package.yaml", "`requires`: your storefront now uses `my.reviews`"),
         ("edit", "packages/my.design/styles/theme.css", "the *Add to cart* button of the HUB purchase box in your accent colour"),
         ("create", "packages/my.storefront/styles/product-detail.css", "how the product regions are arranged; the purchase box sticky on wide screens"),
         ("edit", "packages/my.storefront/compositions.yaml", "the `product-detail` block, incl. `my.reviews:rating`"),
         ("edit", "packages/my.storefront/templates.yaml", "the product page")],
  check_term=CHECK, check_cmd="npm run check",
  see="**product-detail** (new in the page list): the gallery on the left, the purchase box on the right with an orange *Add to cart*, below the product details the box *Customer reviews* with stars and *128 reviews*.",
  wrong=[("`W_UNKNOWN_REFERENCE … has no component`", "`my.reviews:rating` — package id, colon, component id"), ("`W_REQUIRES_MISSING`", "`my.reviews` is missing in `requires`")],
  more=[("Working with multiple packages", "/develop/multiple-packages"), ("Protected commerce", "/architecture/protected-commerce")]),
 dict(n=8, slug="08-editors", title="Release fields to editors", who="Developer, with the merchant", time="5 min",
  goal="Editors may change the texts and the look of the promo banner and the story teaser in Studio — nothing else.",
  start="Steps 1–7 done.",
  tools="`policies.yaml` releases fields per page region and instance. What is not released stays locked.",
  cmds=[],
  files=[("create", "packages/my.storefront/policies.yaml", "releases `promo` and `story` in the home region `content`")],
  check_term=CHECK, check_cmd="npm run check",
  see="no change — see above.",
  wrong=[("`E_YAML_SYNTAX`", "indentation — compare with the file above"), ("a field is not editable in Studio (later, in the HUB)", "the instance id (`promo`, `story`) or the field name differs from the composition or the component")],
  more=[("Policies", "/develop/policies")]),
 dict(n=9, slug="09-build", title="Build and deliver", who="Developer", time="2 min",
  goal="One bundle that contains your storefront and the packages it needs — ready for the HUB Marketplace.",
  start="Steps 1–8 done.",
  tools="`npm run build` checks first, resolves `requires`, writes one ZIP per package, one bundle and `heps.lock`.",
  cmds=[("Terminal 2", "npm run build", "")],
  files=[],
  check_cmd2="unzip -l dist/my.storefront-0.1.0.bundle.zip",
  check_term="  my.design                0.1.0    dist/my.design-0.1.0.zip\n  my.layouts               0.1.0    dist/my.layouts-0.1.0.zip\n  my.reviews               0.1.0    dist/my.reviews-0.1.0.zip\n  my.storefront            0.1.0    dist/my.storefront-0.1.0.zip\n  bundle                   dist/my.storefront-0.1.0.bundle.zip\n  lock                              heps.lock\n✓ heps build — 0 errors, 0 warnings (… ms)  [preview engine]\n  Deliver: upload the bundle in the HUB Marketplace.", check_cmd="npm run build",
  see_where="in the project folder", see="`dist/my.storefront-0.1.0.bundle.zip` — the file you upload in the HUB Marketplace — and `heps.lock` with the exact versions and content hashes.",
  wrong=[("`E_REQUIRES_UNRESOLVED` / `E_REQUIRES_VERSION`", "a package in `requires` is missing or has another version")],
  more=[("Check, build and deliver", "/develop/check-build-deliver")]),
]
IMG = "/img/illustrations/storefront/tutorial"
EXTRA = {
1: dict(
 why="""You start from a **skeleton**, not from a finished example: the frame every page shares (header, navigation, footer), one page (home) and one example component. Everything it contains stays — each following step **adds** to it. Nothing has to be deleted or renamed later.

The skeleton is **deliberately plain**: what you see at the end is entirely your work. Every step from 2 to 7 makes the shop visibly more finished.""",
 changed=[("created the project `my-storefront`", "one folder that holds your packages, the tools and the preview"),
          ("`my.storefront`", "your storefront: the frame, the pages, your components"),
          ("`my.layouts`", "the page structures, kept apart from the pages so other storefronts and campaigns can use them too"),
          ("started `npm run dev`", "a live preview: every save updates the browser, errors appear right there")],
 visual=("single", f"{IMG}/step-01-home.png", "Your starting point: header, story teaser and footer — no design yet"),
 can=["create a project and start the live preview", "find your way around: packages, frame, pages, components", "see in the browser what every file change does"]),
2: dict(
 why="""**Your brand belongs in its own package.** Colours, fonts and spacing are defined once and used by every page — and by every other storefront or campaign of the same customer. When the brand changes, you change one package.

Design values are **custom properties** (`--my-color-accent` …) on `:scope` — "the whole storefront". Everything that reads them follows: your story teaser's link already uses `--my-color-accent`.

Your storefront now uses a second package, so it names it in **`requires`** — that is how a package declares what it is delivered with. You add every dependency yourself, deliberately. (The check warns when a layout or a component of another package is used without `requires`; for the brand's theme the preview does not warn yet.)""",
 changed=[("created `my.design` (`create package`)", "the brand, managed independently of the pages"),
          ("`styles/theme.css` — design values", "ink, accent, surface and line colours, radius, spacing and the display font instead of the neutral start values"),
          ("`styles/theme.css` — headings", "`h1`, `h2` in the display font — visible from step 5 (your banner's headline)"),
          ("`theme.yaml` (as created)", "declares the stylesheet, the breakpoints and the colour editors may change in Studio"),
          ("`requires` in `my.storefront/package.yaml`", "the storefront declares that it uses `my.design`")],
 visual=("ba", [(f"{IMG}/step-01-home.png", f"{IMG}/step-02-home.png", "Home: the story teaser's link changes from blue to your accent colour (orange)")]),
 tech="You did not touch the story teaser — it changed because its CSS reads `--my-color-accent`. Change the value in `theme.css` once and every place that uses it follows.",
 can=["define a brand as design values and change it in one place", "release a design value to editors (`settings` in `theme.yaml`)", "declare a package dependency (`requires`)", "try it: set `--my-color-accent` to `#0f766e` and save — the link turns green; set it back afterwards"]),
3: dict(
 why="""The header, navigation and footer appear on **every page** — the frame of your storefront. They are **HUB components**: the HUB fills them (logo, the shop's navigation, the cart count) and maintains them. You do not change their code, so HUB updates never break your design. You change their **look** through their published **parts** (`logo`, `nav`, `cart`, `legal` …).

Because it is part of your brand, the frame's look goes into `my.design` — every page and storefront using the brand gets it.""",
 changed=[("`theme.css` — `shell.header`", "one row; the logo (`logo`) in the display font; the navigation (`nav`) with spacing; the cart (`cart`) on the right"),
          ("`theme.css` — `shell.footer`", "space above, a top line, a light background; the legal line (`legal`) smaller and muted")],
 visual=("ba", [(f"{IMG}/step-02-home.png", f"{IMG}/step-03-home.png", "Header in one row with logo, navigation and cart; the footer on a light background")]),
 can=["style any HUB component through its parts — `npx heps inspect <id>` lists them", "give every page the same frame in your brand"]),
4: dict(
 why="""Now the first page gets its form. HEPS describes a page in four parts — each in its own file, so you change one without touching the others:

| Part | Answers | File |
|---|---|---|
| **layout** | which regions does the page have? (no widths, no columns) | `my.layouts/layouts.yaml` |
| **composition** | which component is placed in which region? | `compositions.yaml` |
| **stylesheet** | how are the regions arranged? | `styles/home.css` |
| **template** | which layout, composition and stylesheet does the page use? | `templates.yaml` |

The home page already had one region (`content`, with the story teaser). You **add** a second one, `hero`, and place the HUB hero in it.""",
 changed=[("`layouts.yaml` — `home`", "a new region `hero` above `content`"),
          ("`theme.css` — `exp.home.hero`", "the hero's title in the display font, its button in your accent colour — the look of a HUB component belongs to the brand"),
          ("`styles/home.css`", "the hero full width, then a centred content column"),
          ("`compositions.yaml` — `home`", "the HUB hero with your texts in `hero`"),
          ("`templates.yaml` — `home`", "the page uses its stylesheet")],
 visual=("ba", [(f"{IMG}/step-03-home.png", f"{IMG}/step-04-home.png", "Home: the hero with your texts and the orange button, the story teaser centred below")]),
 extra_img=(f"{IMG}/step-04-regions.png", "The same page with its regions outlined (for this picture only): the frame (header, main, footer) and the home regions hero and content"),
 can=["build a page from layout, composition, stylesheet and template", "place a HUB component and fill its inputs", "arrange regions with CSS, without touching the content"]),
5: dict(
 why="""When no HUB component fits, you build your own. It follows the **same model** as the HUB components, so editors and the HUB treat it the same way:

| Part of the component | What it is for |
|---|---|
| `inputs` | the content editors fill in (title, text, image, link) |
| `settings` | switches (here: show the image or not) |
| `styleVariants` | looks to choose from (here: `accent`) |
| `data-prism-part` | the parts others may style |
| `dialogs.yaml` | how its fields are grouped in Studio (one entry per component) |
| `examples` | sample values for the isolated component preview only — never on a page, never saved |

The command created an empty start — the comment that explains the parts, the stylesheet path and an empty `section`. Everything you write is **added** to it. You see the banner when you place it on the home page — the last file of this step.

**Where the texts come from:** the placement on the home page sets them (`inputs` in `compositions.yaml`). A page never borrows the `examples`: if a required input is missing, the preview shows an error with file, instance and field. The `examples` fill the component only in its isolated preview (`/c/<package>/<component>/`, linked from the preview start page). In the HUB, editors change these texts in Studio — step 8 releases them.""",
 changed=[("`create component promo-banner`", "the component folder, listed in `package.yaml`"),
          ("`assets/promo.svg` + `assets.yaml`", "a picture with the id `promo`, used through `asset(input.image)`"),
          ("`component.yaml`", "inputs, the setting `showImage`, the style variant `accent` and the view"),
          ("`promo-banner.css`", "its layout and the `accent` look (orange background, white text)"),
          ("`dialogs.yaml`", "four groups in Studio: Content, Image, Link, Design"),
          ("`compositions.yaml` — `home`", "the banner in the `content` region with `styleVariant: accent`")],
 visual=("ba", [(f"{IMG}/step-04-home.png", f"{IMG}/step-05-home.png", "Home: your promo banner between the hero and the story teaser")]),
 can=["build a component: inputs, settings, view, parts", "offer looks as style variants and choose one on the page", "decide how editors see its fields (dialog)"]),
6: dict(
 why="""The category page is where customers browse. The **HUB delivers the function** — filters, product list, paging (*capabilities*). **You decide** where they sit and how they look.

You add a second page the same way as the first: its layout to `my.layouts`, its composition and template to `my.storefront`, its stylesheet. The *sidebar* look of the filters and the price colour go into the **brand package**: every page and storefront using `my.design` can use them. `preset: compact` asks the HUB for its compact product card (the preview stand-in looks the same).""",
 changed=[("`layouts.yaml` — `category`", "the regions `intro`, `filters`, `listing`"),
          ("`page-intro` component", "the page heading *Jackets* with a short text"),
          ("`styles/variants/listing-controls.css` + `theme.yaml`", "the look *sidebar* of the HUB filters, declared in `my.design`"),
          ("`theme.css` — product card", "prices in your accent colour"),
          ("`styles/category.css`", "heading on top, filters left (15rem), products right; one column on phones"),
          ("`compositions.yaml`, `templates.yaml`", "the new page: heading, filters with `styleVariant: sidebar`, product list with 3 / 2 / 1 columns")],
 visual=("single", f"{IMG}/step-06-category.png", "The new category page: your heading, the filters as a sidebar, three columns, orange prices"),
 can=["add a page: layout, composition, stylesheet, template", "give a HUB component a look of your own (style variant) and reuse it", "set columns per breakpoint and build a responsive grid"]),
7: dict(
 why="""On the product page the **Commerce functions** — gallery, variants, price, *Add to cart* — stay with the HUB: prices, stock and the cart are always right and protected. You **place and style** them.

Customer reviews are useful in many shops. That is why you build them as a **component package** `my.reviews`: versioned on its own, usable by any storefront — like a component of another vendor. Your storefront names it in `requires` and places it as `my.reviews:rating`.

`mode` is an **input**, not a setting, because the page that places the reviews chooses it (`mode: full`). Your brand's heading font reaches your own components; HUB components such as the product title keep their own heading style unless you style their parts.

In the preview, gallery, variants and purchase box are **stand-ins with sample data** (the size appears twice: once in the variants component, once in the purchase box). The reviews show fixed sample text — this tutorial builds the presentation, not a review service.""",
 changed=[("`layouts.yaml` — `product-detail`", "the regions `gallery`, `info`, `buybox` and the optional `reviews`"),
          ("created `my.reviews` with `rating`", "a reusable component in its own package: input `mode` (`summary`/`full`), its own neutral look"),
          ("`requires` adds `my.reviews`", "the storefront declares the new package"),
          ("`theme.css` — purchase box", "*Add to cart* in your accent colour"),
          ("`styles/product-detail.css`", "gallery and details left, purchase box right and sticky while scrolling; stacked on phones"),
          ("`compositions.yaml`, `templates.yaml`", "the new page with the HUB functions and `my.reviews:rating` (`mode: full`)")],
 visual=("single", f"{IMG}/step-07-product-detail.png", "The new product page: the purchase box on the right, the customer reviews below the product details"),
 can=["arrange protected Commerce functions without rebuilding them", "build a component package and use it from another package (`package:id`)", "show parts of a view only under a condition (`if`)"]),
8: dict(
 why="""After delivery, **editors** change texts and images in Studio — without a developer. You decide **what** they may change: per page region and component instance. Everything not released stays locked, so layout and brand stay intact.""",
 changed=[("`policies.yaml` (new)", "`promo`: title, text, image, link, show image, look; `story`: the same fields of the story teaser")],
 visual=None, nochange="**Nothing changes in the preview** — Studio is part of the HUB, not of the offline preview. **The preview does not check `policies.yaml` yet:** a misspelt field name (`titel` instead of `title`) still reports 0 errors. Check by hand: every field name must be an input or setting in the component's `component.yaml` (plus `styleVariant`). `dialog.yaml` and `policies.yaml` answer two different questions — how fields are grouped, and which may be changed — and use the same names.",
 can=["release exactly the fields editors need", "protect everything else"]),
9: dict(
 why="""The HUB installs **one file**. The build checks everything once more, resolves `requires` to exact versions and packs your storefront with the packages it needs. `heps.lock` records the versions and content hashes — the same input always gives the same bundle.""",
 changed=[("`dist/<package>-0.1.0.zip` (four)", "one artifact per package"),
          ("`dist/my.storefront-0.1.0.bundle.zip`", "the storefront with everything it requires — the file you upload"),
          ("`heps.lock`", "exact versions and content hashes")],
 visual=None, nochange="",
 can=["deliver a storefront as one checked bundle", "see in `heps.lock` exactly which versions were delivered"]),
}


LANG = {".yaml": "yaml", ".css": "css", ".svg": "xml"}
def esc(x): return x.replace("|", "\\|")
for s in STEPS:
    e = EXTRA[s["n"]]
    imps = []
    k = 0
    for action, path, note in s["files"]:
        if action == "delete":
            continue
        k += 1
        imps.append(f"import f{k} from '!!raw-loader!{P}/step-{s['n']:02d}/{path}';")
    fm = f"---\ntitle: \"Step {s['n']} · {s['title']}\"\nsidebar_label: \"{s['n']} · {s['title']}\"\nsidebar_position: {s['n'] + 1}\n---\n\n"
    out = fm + ("\n".join(imps) + "\n\n" if imps else "")
    out += f"# Step {s['n']} of {len(STEPS)} · {s['title']}\n\n"
    out += f"| | |\n|---|---|\n| **Goal** | {s['goal']} |\n| **Who** | {s['who']} · about {s['time']} |\n| **You start with** | {s['start']} |\n| **Tools** | {s['tools']} |\n\n"
    # 1 Why
    out += "## Why this step\n\n" + e["why"] + "\n\n"
    # 2 How
    out += "## How\n\n"
    if s["cmds"]:
        out += "### Run\n\n"
        for term, cmd, note in s["cmds"]:
            out += f"**{term}:**\n\n```bash\n{cmd}\n```\n\n" + (note + "\n\n" if note else "")
    if s.get("intro_files"):
        out += s["intro_files"] + "\n\n"
    if s["files"]:
        out += "### Change the files\n\n" + (s.get("save_note", "") + "\n\n" if s.get("save_note") else "")
        if any(a == "edit" for a, _, _ in s["files"]):
            out += "Every file is shown **complete**. In files that already exist, the **highlighted lines** are what this step adds or changes — type them in, or replace the file content with the block.\n\n"
        out += "| # | Action | File | Why |\n|---|---|---|---|\n"
        for i, (action, path, note) in enumerate(s["files"], 1):
            lab = {"create": "**Create**", "edit": "**Change**", "show": "Keep (shown below)"}[action]
            out += f"| {i} | {lab} | `{path}` | {note} |\n"
        out += "\n"
        k = 0
        for i, (action, path, note) in enumerate(s["files"], 1):
            if action == "delete":
                continue
            k += 1
            lang = LANG.get(Path(path).suffix, "text")
            verb = {"create": "new file", "edit": "complete file", "show": "as it is now"}[action]
            idx = json.loads((OUT / "../../_generated/storefront" / f"step-{s['n']:02d}" / "index.json").read_text())
            ch = next((x.get("changed") for x in idx if x["file"] == path), None)
            meta = ""
            if action == "edit" and ch:
                rng, a0, pv = [], None, None
                for n_ in ch + [None]:
                    if n_ is not None and pv is not None and n_ == pv + 1: pv = n_; continue
                    if a0 is not None: rng.append(f"{a0}-{pv}" if pv != a0 else f"{a0}")
                    a0 = pv = n_
                meta = f" metastring=\"{{{','.join(rng)}}}\""
                verb = "complete file · highlighted = new in this step"
            out += f"<CodeBlock language=\"{lang}\"{meta} title=\"{i} · {path} — {verb}\">{{f{k}}}</CodeBlock>\n\n"
        dels = [(i, path) for i, (action, path, note) in enumerate(s["files"], 1) if action == "delete"]
        if dels:
            out += f":::warning Do not skip — file {', '.join(str(i) for i, _ in dels)}: delete\n\n**Terminal 2:**\n\n```bash\nrm " + " ".join(p for _, p in dels) + "\n```\n\n" + "Without this, two themes load and the old one wins. Check: `ls " + " ".join(p for _, p in dels) + "` must answer *No such file or directory*.\n\n:::\n\n"
    # 3 Result
    out += "## Result\n\n**What you changed and why:**\n\n| What | Why |\n|---|---|\n" + "".join(f"| {esc(a)} | {esc(b)} |\n" for a, b in e["changed"]) + "\n"
    v = e.get("visual")
    if v and v[0] == "ba":
        out += "**In the browser — before and after:**\n\n"
        for before, after, cap in v[1]:
            out += f"<BeforeAfter before=\"{before}\" after=\"{after}\" beforeLabel=\"Before this step\" afterLabel=\"After this step\" caption=\"{cap.replace('`', '')}\" />\n\n"
    elif v and v[0] == "single":
        out += "**In the browser:**\n\n" + f"<Illustration src=\"{v[1]}\" alt=\"{v[2]}\" caption=\"{v[2]}\" source=\"tutorial\" />\n\n"
    if e.get("nochange"):
        out += e["nochange"] + "\n\n"
    if v and v[0] == "later":
        for img, cap in v[1]:
            out += f"<Illustration src=\"{img}\" alt=\"{cap.replace('`', '')}\" caption=\"{cap.replace('`', '')}\" source=\"tutorial\" />\n\n"
    if e.get("extra_img"):
        out += f"<Illustration src=\"{e['extra_img'][0]}\" alt=\"{e['extra_img'][1]}\" caption=\"{e['extra_img'][1]}\" source=\"tutorial\" />\n\n"
    if e.get("tech"):
        out += e["tech"] + "\n\n"
    # 4 Verify
    out += "## Verify\n\n"
    if s.get("check_cmd2"):
        out += f"The output of `{s['check_cmd']}` ends with:\n\n```text\n{s['check_term']}\n```\n\n**Terminal 2:** `{s['check_cmd2']}` lists the four package ZIPs and `heps.lock` inside the bundle.\n\n"
    else:
        out += f"**Terminal 2:** `{s['check_cmd']}`\n\n```text\n{s['check_term']}\n```\n\n"
    out += f"**You should see** {s.get('see_where', 'in the preview')}: {s['see']}\n\n"
    # 5 What you learned
    out += "## What you can do now\n\n" + "".join(f"- {c}\n" for c in e["can"]) + "\n"
    if s.get("more"):
        out += "Read more (optional): " + " · ".join(f"[{t}]({u})" for t, u in s["more"]) + "\n\n"
    if s["wrong"]:
        out += "## If something is wrong\n\n| You see | Do this |\n|---|---|\n" + "".join(f"| {a} | {b} |\n" for a, b in s["wrong"]) + "\nMore messages: [Troubleshooting](/get-started/storefront/troubleshooting).\n\n"
    nxt = STEPS[s['n']] if s['n'] < len(STEPS) else None
    out += ("**Next:** [Step " + str(nxt['n']) + " · " + nxt['title'] + "](/get-started/storefront/" + nxt["slug"][3:] + ")\n") if nxt else "**Next:** [What's next](/get-started/storefront/next-steps)\n"
    (OUT / f"{s['slug']}.mdx").write_text(out)

# overview
rows = "".join(f"| {s['n']} | [{s['title']}](/get-started/storefront/{s["slug"][3:]}) | {s['who']} | {s['time']} |\n" for s in STEPS)
(OUT / "index.mdx").write_text(f"""---
title: Build your storefront
sidebar_label: Overview
sidebar_position: 1
---

# Build your storefront

**In 9 steps from an empty folder to a delivered bundle** — the way an agency builds a customer storefront. You start from a skeleton and only **add**: nothing you create is deleted or renamed later. The shop grows visibly with every step: brand, header and footer, home page, your own component, category page, product page; then editor settings and delivery. Each step
is one page with the same parts: **Why** this step · **How** (commands and complete files) · **Result** (what changed and why, before/after in the browser) · **Verify** · **What you can do now**. Every file is
shown complete; after every step `npm run check` reports `0 errors`.

<Illustration src="/img/illustrations/storefront/tutorial/step-05-home.png" alt="The home page you will build" caption="Where you are going: the home page after step 5 (preview, sample data)" source="tutorial" />

**What you will have:** a storefront in four packages, like the [Luma reference](/architecture/packages):

```text
my-storefront/packages/
  my.storefront/   pages, own components, page CSS, editor settings
  my.design/       the brand: tokens, theme, looks of HUB components
  my.layouts/      page structures shared by all pages
  my.reviews/      a reusable component package
```

| Step | | Who | Time |
|---|---|---|---|
{rows}
**Before step 1:** [Install and create a project](/get-started/installation) (Node.js, Python, VS Code).

:::info Preview
Everything here runs with the preview tools. HUB components and Commerce data are labelled stand-ins in the preview; Studio,
Experience Setup and the Marketplace installation are not part of it. Two details of the component folders are preview
assumptions ([Project structure](/architecture/project-structure)). The preview does not yet check every contract rule
(not the fields in dialogs and policies; `heps check` does not report elements outside the allowlist — the preview blocks
them and shows the error) — the rules still apply.
:::

**Downloads:** [the project after step 1](pathname:///downloads/my-storefront-start.zip) ·
[the complete storefront](pathname:///downloads/my-storefront-complete.zip) — to compare when something differs.

**Start:** [Step 1 · Create the project](/get-started/storefront/create-project)
""")
(OUT / "troubleshooting.mdx").write_text("""---
title: Troubleshooting
sidebar_position: 14
---

# Troubleshooting

Every message names a **code**, a **file** and usually a **line**. In the preview, errors appear as a red banner (the
last valid page stays visible), warnings as a yellow box at the bottom left. Fix the file, save — the message disappears.

| Message | Meaning | Fix |
|---|---|---|
| `E_ENGINE_SETUP` | the preview engine found no Python 3.9 or later | install Python ([Install and create a project](/get-started/installation)) |
| `E_YAML_SYNTAX` | the file cannot be read: indentation or a duplicate key | two spaces per level; one key only once |
| `E_REF_UNRESOLVED` | a name or path points nowhere: layout, composition, stylesheet, style variant | check the spelling; paths are relative to the package and case-sensitive |
| `E_CSS_SCOPE_ROOT` | `:root`, `html` or `body` in a stylesheet | use `:scope` |
| `E_CSS_NAMESPACE` | a custom property, `@keyframes` or font family without your namespace | `--my-…` |
| `E_CSS_SCOPE` | a selector reaches the private markup of another component | style only its published parts |
| `E_PART_PRIVATE_WRAPPER` | a part inside an element without `data-prism-part` | give the wrapper a part name or remove it |
| `W_BINDING_UNKNOWN` | the view reads an input or setting that is not declared | check the spelling |
| `W_UNKNOWN_REFERENCE` | a placed component does not exist | check `component:` — own id, `package:id`, or a catalog id (`npx heps inspect`) |
| `W_REGION_UNKNOWN` | a composition fills a region the layout does not have | compare with the layout |
| `W_REQUIRES_MISSING` | a component of another package, but that package is not in `requires` | add it to `package.yaml` |

**Try it once on purpose:** add `:root { color: red; }` to `packages/my.design/styles/theme.css` and save — you see the
red banner with the file and line; delete the line and save — it disappears.

The preview stopped? Run `npm run dev` again in terminal 1. All codes: [Diagnostics](/reference/diagnostics).
""")
(OUT / "next-steps.mdx").write_text("""---
title: What's next
sidebar_position: 13
---

# What's next

You built a storefront in four packages and a bundle. From here:

| You want to | Read |
|---|---|
| understand the model behind it | [How HEPS Prism works](/architecture/overview) |
| go deeper into CSS, tokens and variants | [CSS styling guide](/design/css-styling-guide), [Style variants](/design/style-variants) |
| learn step by step on a single package (smaller tutorials) | [Level 1](/get-started/more/level-1) · [Level 2](/get-started/more/level-2) · [Level 3](/get-started/more/level-3) |
| find HUB components and their parts | [Component Explorer](/components) |
| look up every command and file | [CLI](/reference/cli), [Files](/reference/files) |
""")
print("ok", len(STEPS))
