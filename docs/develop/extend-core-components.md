---
title: Extend core components
sidebar_position: 5
---

# Extend core components

Core components belong to the HUB (`exp.home.hero`, `com.plp.product-card`, …). You never copy or rebuild them — you
**extend** them, from the lightest tool to the heaviest:

| Step | Tool | Example | Where |
|---|---|---|---|
| 1 | **tokens** | set the component's published tokens, or your own tokens it reads | `styles/theme.css` |
| 2 | **style variants** | a `dark` hero next to the default one | `theme.yaml` + variant file + `styleVariant` |
| 3 | **public parts** | `[data-prism-component="exp.home.hero"] [data-prism-part~="title"] { … }` | theme or template CSS |
| 4 | **presets and settings** | `card: { component: com.plp.product-card, preset: compact }` | composition |
| 5 | **slots** | replace the hero's primary button by your own component, by **role** (`action-primary`) | composition |
| 6 | **own presentation** | your own component that uses the same data (and places the protected capability) | `components/<name>/` |

```mermaid
flowchart LR
 accTitle: Diagram — Extend core components
 A[tokens] --> B[style variants] --> C[public parts] --> D[presets / settings] --> E[slots] --> F[own presentation]
```

- Hero buttons are an `actions` list (`label`, `href`, `emphasis: primary | secondary`); replacing one goes through the
  slot by role, never by list position.
- **Slots:** a component declares its slots (`slots: { extra: { accepts: [acme.reviews:rating] } }`) and a placement
  fills them with `anatomy: slots: { action-primary: { component: luma-cta, inputs: { label: …, href: … } } }`. The fill
  brings its own inputs. The offline preview renders the fill in place of the part with that role (it carries the part
  names); the prototype `check` does not yet check the `accepts` list of a slot.
- Media controls (play, pause), the zoom dialog and Commerce behaviour stay with the HUB.
- Each core component's parts, presets and variants: [Component Explorer](/components).
- A HUB component's internal markup is private and may change in any update — only what the catalog publishes is
  stable.
