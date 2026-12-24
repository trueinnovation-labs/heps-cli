---
title: Design tokens
sidebar_position: 2
---

# Design tokens

Design tokens are **CSS custom properties** in your package namespace, set on `:scope` in the theme stylesheet:

```css
/* styles/theme.css */
:scope {
  --my-shop-color-accent: #c2410c;
  --my-shop-font-heading: Georgia, serif;
  --my-shop-space: 1.5rem;
  color: var(--my-shop-color-ink, #1c1917);
}
```

| Rule | Why |
|---|---|
| set them on `:scope`, never `:root`, `html` or `body` | `:scope` is the root of your stylesheet's reach; `:root` never matches inside the generated scope |
| prefix them with your **namespace** — the part of the package id before the first dot, or the whole id if it has no dot (`my-shop` → `--my-shop-…`, `my.storefront` → `--my-…`) | two packages never overwrite each other's values; `heps check` reports `E_CSS_NAMESPACE` otherwise |
| read them with a fallback: `var(--my-shop-color-accent, #c2410c)` | the component still works where the token is not set |
| `--hub-*` and `--prism-*` are read-only | they belong to the host (e.g. `--hub-inset-bottom`, `--prism-cols`) |

- A theme may also set **published tokens** of HUB components and of packages it requires — the catalog lists them.
  That is how you change the inner look of a component part you cannot select (e.g. a link colour inside a rich-text
  part). The preview catalog does not list component tokens yet.
- A fallback in `var()` is not a cure for invalid values: an invalid value still makes the declaration invalid.
- Tokens and inherited properties (colour, font) cross component boundaries — set them once, they reach everything.

## Let merchants change a value

Add one line to `settings` in `theme.yaml` — the value itself stays in the CSS:

```yaml
settings:
  --my-shop-color-accent: { type: Color, label: Accent color }
```

Studio shows "Accent color"; **reset** returns to the CSS value. Only listed tokens are editable.

## Fonts

Use font stacks (`Georgia, serif`), fonts the storefront already provides, or your own web fonts: a WOFF2 file below
the package's `assets/`, declared in `assets.yaml` and loaded with `@font-face` and `url("../assets/…")`
([Images, video and fonts](/develop/media-assets)). Namespace any `@font-face` family you declare (`my-shop-brand`).

## From Figma

Export the design tokens (DTCG format) and convert them into custom properties in `theme.css` with any standard
converter. The CSS stays the source; Figma is optional.
