---
title: Introduction
sidebar_position: 1
---

# Introduction

## What HEPS Prism is

| Term | What it is |
|---|---|
| **HUB** | **HUB XOS — Experience Operating System for Commerce.** The platform that runs storefronts and customer experiences on top of a company's existing systems. It takes products, prices, cart and checkout from the **commerce system**, content from the **CMS**, images and videos from the **DAM** and customer segments from the **CDP**, assembles the pages, renders them and decides which experience each visitor sees. It connects to these systems through adapters; packages never talk to them directly. |
| **HEPS** | The HUB's standard for **design and page packages**: how an agency describes components, page templates, layouts and styles so that the HUB can validate, install and render them. |
| **Prism** | The current version of HEPS (contract `prism/1.x`). It replaces the earlier HEPS format; there is no compatibility layer. |
| **Package** | One folder of HEPS Prism files (YAML + CSS + assets), delivered as one ZIP. A package can be a single component, a theme, a campaign or a complete storefront — always the same format. |
| **Studio** | The part of the HUB where merchants and editors arrange and edit pages: they fill and change the fields your package releases, and publish. |
| **Experience Setup** | The part of the HUB where campaigns and experiences are configured: which template and content a category, a campaign or a customer segment (audience) gets, and when. |
| **Marketplace** | The part of the HUB where an authorized operator uploads, installs and updates packages. Installing never makes anything live — publishing in Studio or Experience Setup does. |

**The problem it solves:** agencies design and build storefront experiences in plain HTML/CSS thinking — without
touching Commerce logic, without the HUB's source code and without a server of their own — while the company keeps
control over data, checkout and what goes live.

## Who does what

| The agency develops and delivers | The HUB provides and operates |
|---|---|
| the design: tokens, theme, CSS | rendering of the pages for every visitor |
| page types: templates, layouts, compositions | the data: products, prices, stock, content, assets, segments |
| own components and the look of the HUB's components | protected Commerce: add to cart, cart, checkout, payment |
| editor dialogs and what editors may change (policies) | Studio, Experience Setup, Marketplace |
| one validated package ZIP | validation at install, versioning, publishing, the decision which experience a visitor sees |

**A complete storefront or an Experience?** A **storefront** package defines all shop pages, header, footer and
navigation. An **Experience** package adds campaign and landing pages to an existing storefront and uses its header,
footer and navigation. Both are the same package format ([Choose your starter](/get-started/more/choose-starter)).

## Start here — by role

| You are… | Your question | Start here |
|---|---|---|
| **Designer** | What can I design, and how does my design become a Prism project? | [Design foundations](/design/foundations) → [CSS styling guide](/design/css-styling-guide) |
| **Developer** | How do I create, extend, check and deliver a project? | [Install and create a project](/get-started/installation) → [Build your storefront](/get-started/storefront) |
| **Project manager** | How is a customer project structured, delivered and accepted? | [Project lifecycle and roles](/get-started/project-lifecycle) |
| **Architect** | Who owns what, which contracts and boundaries apply? | [How HEPS Prism works](/architecture/overview) |
| **AI agent** | Where are the rules, examples, interfaces and checks? | [For AI agents](/get-started/for-ai-agents) |

Everyone uses the same pages; there is no separate documentation per role.

**Learn by building:** [Install and create a project](/get-started/installation), then [Build your storefront](/get-started/storefront) —
9 steps from an empty folder to a delivered bundle; you start from a skeleton and only add — the shop grows visibly with every step. Smaller tutorials on a
single package: [Level 1](/get-started/more/level-1) · [Level 2](/get-started/more/level-2) · [Level 3](/get-started/more/level-3).
**Luma** is a separate, complete reference storefront (a fictional sportswear shop in four packages) used for advanced
examples ([Package architecture](/architecture/packages)).

## What you need to know beforehand

HTML and CSS. YAML is learned on the way: indentation plus `key: value`. You do **not** need the HUB source code, a
local HUB, an account or JavaScript.

## Status and versions

This documentation describes the **decided target state** of HEPS Prism and its integration in the HUB. Where the tools
of the current test phase behave differently, a **Preview** note says so, right next to the affected step.

| Phase | What exists | Status |
|---|---|---|
| Decided | the package model, file formats, CSS rules, field rules, versioning — what this documentation describes | decided |
| Preview (0.11.x, core 0.10.x) | `heps create`, `check`, `dev`, `build`, `inspect`, `connect` and `sync`, the starters, this website — published on npm under the dist-tag `preview`; check, preview and build run on the preview engine (Node.js) | usable now |
| Prototype (in the preview) | the interactive component preview on the local developer website and the editor view in `npm run dev` — working, labelled *prototype*: shown for trying out, not a production function | usable now |
| Development HUB | one Prism package installation path for all eight page types, protected Commerce rendering, Studio editing and publishing, Experience Setup assignments, developer connect and sync — on an exclusive local developer HUB ([Verify your storefront in a developer HUB](/get-started/storefront/verify-in-hub)) | requires a compatible HUB; not for shared or production use |
| Production | complete verified catalog and tool parity, remote CLI delivery and production releases | later |

| Version you will see | Example | Meaning |
|---|---|---|
| tool versions | `@trueinnovation/heps-cli 0.11.0-preview.10`, `@trueinnovation/heps-core 0.10.0-preview.20`, `@trueinnovation/heps-starters 0.11.0-preview.5` | the preview tools (`npx @trueinnovation/heps-cli@preview`); production tools start at 1.0 |
| contract version | `contract: prism/1.2` in `package.yaml` | the rules your files follow; independent of all other versions |
| package version | `version: 0.1.0` (my-shop), `1.1.0` (Luma) | your own package's version (semver) |
| HUB release | e.g. `2026.12` | the platform's release; independent of your package |

Examples on the [Versioning](/reference/versioning) page such as `@trueinnovation/heps-core 1.3.1` are illustrative.

## The contract decides

The binding rules are the **HEPS Prism contract** (specification, schemas, catalog). This website is its public
explanation; the catalog and the surfaces reach you inside the tools (`@trueinnovation/heps-core`, `.heps/catalog.json`). The
consolidated text and the schemas of the target version follow together. What is public today and what is still open:
[The contract](/reference/contract). If this documentation and the contract ever differ, the contract wins — and the
documentation is corrected.

## For project managers

| Question | Answer |
|---|---|
| What is delivered? | One **package** ZIP built from the project; larger projects bundle several packages. |
| Who installs it? | An authorized operator in the HUB Marketplace. Installing never makes anything live — editors publish in Studio / Experience Setup. |
| What can a merchant change later? | Only what the package releases in `policies.yaml` and `theme.yaml` ([Policies](/develop/policies)). |
| What stays with the HUB and Commerce? | Prices, stock, cart, checkout, media controls, data — the package places and styles them, never rebuilds them ([Protected commerce](/architecture/protected-commerce)). |
| How is validity ensured? | `npm run check` checks against the installed core and catalog. The development HUB validates the uploaded bundle again before installation. The local check and the HUB validator are not yet equivalent in coverage ([Check, build and deliver](/develop/check-build-deliver)). |

More: [Project lifecycle and roles](/get-started/project-lifecycle).
