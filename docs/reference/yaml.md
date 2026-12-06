---
title: YAML schemas
sidebar_position: 3
---

# YAML schemas

- **Field keywords:** `type`, `enum`, `items`, `minItems`, `maxItems`, `uniqueItems`, `minimum`, `maximum`,
  `multipleOf`, `minLength`, `maxLength`, `pattern` (short), `format` (`date`, `date-time`). A closed set — nothing
  else.
- **Types:** `String`, `Number`, `Boolean`, `URL`, `Asset`, `RichText`, `list`, typed projections such as `Product`. Write them exactly as shown — the casing is part of the name.
- **Required or optional:** inputs are required unless marked optional; the short form and the object form mean
  the same. You never write `null` for an input — leave an optional input out instead. In the short type notation an
  input is required unless its type ends with `?`
  (`product: ProductRef?` is optional); in the object notation write `required: false`
  (`product: { type: ProductRef, required: false }`).
- **URLs:** accepted `https:`, `mailto:`, `tel:`, same-site relative; rejected `javascript:`, `data:`, `http:`,
  `//host`, `/\host`.
- **Rich text:** `p strong em a ul ol li br`, `href` on `a` only.
- **Defaults:** `default:` belongs to **component settings**, once, never repeated elsewhere. Theme design values stay
  in the CSS on `:scope` ([Design tokens](/design/design-tokens)). Inputs have no defaults: an omitted optional input means "empty"; required inputs stay required. A value you write is an
  intentional override: it stays when the default changes later, and tools never remove it because it equals the
  default (they may mention it).
- **Text starting with `=`:** a value starting with `=` is an expression. To write text that starts with `=`, double
  it: `title: "==50 % off"` shows `=50 % off`.
- **Stylesheets:** always a list of paths — `styles: [styles/hero.css]` — on components, templates and the theme.
- **YAML:** inline nodes `{ a: 1 }` / `[a, b]` are fine; quote text that contains a comma inside an inline node.

:::info Prototype
The JSON Schemas for editor completion are published together with contract version `prism/1.2`
([The contract](/reference/contract)).
:::
