---
title: CSS reference
sidebar_position: 5
---

# CSS reference

## Attributes

| Attribute | Value | Set by | Your hook for |
|---|---|---|---|
| `data-prism-component` | component id (`exp.home.hero`, `acme.reviews:rating`) | HUB | a component type |
| `data-prism-part` | space-separated part names | component | a published part (`~=`) |
| `data-prism-style` | the chosen variant | HUB | variant rules in the variant's stylesheet |
| `data-prism-region` | region id | HUB | layout geometry |
| `data-prism-instance` | instance id | HUB | one placement — only in the owning template stylesheet |
| `data-prism-insertion` | insertion id | HUB | teasers between products |
| `data-prism-template` | template id | HUB | generated scope root only — not an author hook |
| `prism-c-…`, `prism-t-…`, `prism-s-…` classes | — | HUB | **not** hooks (browser compatibility) |

## Allowed and forbidden

| Allowed | Forbidden |
|---|---|
| any standard property, selector, media/container query, grid, flex, `:has()`, `:focus-visible`, custom properties | `@layer`, `@scope`, `!important`, `@import`, `@charset`, `@namespace` |
| `:scope` as the root of your reach | `:root`, `html`, `body` |
| custom properties, keyframes, fonts with your namespace | un-namespaced custom properties, keyframes, font families |
| parts of foreign components | foreign private markup; `prism-` classes; variant selectors outside the variant's file |

## Roles and layers

| Role | Referenced in | Layer |
|---|---|---|
| theme | `theme.yaml` `styles` | `prism.theme` |
| variant of a core/foreign component | `theme.yaml` `styleVariants.X.styles` | `prism.theme` (scoped to X, parts only) |
| template | `templates.yaml` `styles` | `prism.template` |
| own component | `components.yaml` `styles` | `prism.component` |

Order: core < component < theme < template. Host values `--hub-*` (e.g. `--hub-inset-bottom`) and `--prism-*`
(e.g. `--prism-cols`) are read-only. Details: [CSS styling guide](/design/css-styling-guide).
