---
title: Glossary, language and defaults
sidebar_label: Glossary
sidebar_position: 9
---

# Glossary

| Term | Meaning |
|---|---|
| HUB (HUB XOS) | the Experience Operating System for Commerce: runs storefronts and experiences on top of the commerce system, CMS, DAM and CDP |
| HEPS | the HUB's standard for design and page packages |
| Prism | the current version of HEPS (contract `prism/1.x`) |
| contract | the binding rules of HEPS Prism: specification, schemas, catalog; versioned as `prism/1.x` |
| catalog ID | the stable name of a catalog entry you reference in a package (e.g. `exp.home.hero`); entries without one cannot be referenced yet |
| HUB module kind | the HUB's internal name of a component's implementation (e.g. `hero`); shown for reference only |
| catalog | the list of what an HUB environment offers: core components and capabilities with their public interfaces (`.heps/catalog.json`) |
| package | a folder with `package.yaml`; the unit you build, version and deliver |
| project | the folder you work in; it holds one package or several (`packages/<id>/`) |
| starter | the initial content of a new project (Full Storefront, Experience, Blank) |
| Studio | the HUB area where editors edit released fields and publish |
| Experience Setup | the HUB area where templates and content are assigned to campaigns, categories and audiences |
| Marketplace | the HUB area where an operator uploads, installs and updates packages |
| experience | what a visitor gets on a page: a template with its content, chosen by the HUB per campaign, category or audience |
| audience | a customer segment (from the CDP) that experiences can be assigned to |
| surface | a page type (`home`, `category`, `product-detail`, …) |
| template | one page type's choice of layout, composition and stylesheets |
| layout | the region tree of a page |
| region | a named box of a layout (`data-prism-region`) |
| composition | what is placed in which region |
| instance | one placement in a composition (`id`) |
| shell | the frame around pages (header, main, footer) |
| component | a building block with inputs, settings, view, parts, variants |
| core component | a component of the HUB (`exp.home.hero`, `com.plp.product-card`) |
| own component | a component your package defines in its own folder `components/<name>/` |
| component template | a copyable starting point for your own component |
| capability | a Commerce function you place by name but do not implement (`listing.items`, `product.purchase`, …); some are additionally **protected** |
| protected | marked in the catalog: can only be placed and styled, never replaced or rebuilt (e.g. add to cart, checkout) |
| part | a published element of a component — its styling interface |
| private markup | everything else inside a component, including descendants of parts |
| slot | a place in a component where another component can be put, by reference |
| preset | a predefined configuration of a component (e.g. the product card's `compact`) |
| style variant | a named look of a component, chosen per placement |
| setting | an option that changes a component's behaviour (e.g. `showLink`) |
| input | content a component receives (text, image, link, product …) |
| insertion | a component placed between products in a product list |
| token | a design value as a CSS custom property |
| theme | the shared design of a package: global stylesheets, tokens, breakpoints, released values |
| dialog | how a component's fields are grouped for editors |
| policy | what editors may change |
| extension point | a place inside a HUB component where a package may add its own content, e.g. the badge corner of the product card (`ext.*`); in Prism it is a slot of that component |
| fragment | in `fragments.yaml`: a reusable field definition — one field (`field:`) or a group of fields (`fields:`) — included where needed. Not the same as a **template fragment** (`tpl.*`), a static block of a HUB page |
| eligibility | an optional declaration on which pages a template may be used; never a selection |
| experience decision | how the HUB picks the template a visitor sees |
| interface | the derived list of parts, variants, tokens, settings and input constraints |
| non-owner | a package styling a component it does not own (e.g. the theme for core components) |
| structural limit | the generated boundary that stops CSS rules at foreign private markup |
| diagnostic | a message from the check: code, file, position, repair hint |
| Luma | the reference storefront of this documentation: a fictional sportswear shop in four packages |

## Language and defaults

- Write labels as English plain text; the default storefront language is English (`en`). For another storefront
  language add `locales.yaml` (for German: `default: de`) and
  translations **keyed by the English text**. A single-language project needs no `locales.yaml`.
  In a view, `=t("Read more")` returns the translation for the storefront language and falls back to the English text.
  The offline preview uses the `default` language of `locales.yaml`:
  ```yaml
  default: de
  de:
    Read more: Mehr lesen
  ```
- Omitted optional fields mean "empty"; required inputs stay required. Component settings have their default once
  (`default:`); inputs have none; theme design values stay in the CSS. A value you write is an intentional override.
