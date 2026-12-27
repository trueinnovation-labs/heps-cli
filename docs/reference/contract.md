---
title: The contract
sidebar_position: 10
---

# The contract

The **HEPS Prism contract** is the set of binding rules a package follows and the HUB enforces. This documentation
explains it; where the two ever differ, the contract wins and the documentation is corrected.

## What the contract consists of

| Part | What it defines | Publicly available today |
|---|---|---|
| Specification | the rules in text: package, templates and shells, layout and responsive geometry, components and data, styling and assets, editor policies, validation and diagnostics | explained on this website; the consolidated text of the target version is not published yet |
| Schemas | the machine-readable form of every project file (`package.yaml`, `layouts.yaml`, `component.yaml`, …) | not yet — see below |
| Catalog | the core components, Commerce capabilities, their parts and their status | yes — `.heps/catalog.json` in every project and download, and the [Component Explorer](/components); inside `@trueinnovation/heps-core` (preview) |
| Surfaces and context types | the page types and the data each one receives | yes — [Surfaces and templates](/architecture/surfaces-and-templates) and [Expressions and context](/reference/expressions-and-context); inside `@trueinnovation/heps-core` (preview) |
| Diagnostics | the error codes the checks report | yes — [Diagnostics](/reference/diagnostics) |

## Which version this documentation describes

This documentation describes the **decided target version** of the contract (`contract: prism/1.2` in your
`package.yaml`). It includes the decided simplifications — for example layouts without widths, `styleVariant` on a
placement, inputs with `examples`, style variants declared by their owner.

The consolidated text and the JSON Schemas of this version are published together, as one baseline. Until then:

- the file formats are described on [Package and file definitions](/reference/files) and [YAML schemas](/reference/yaml);
- the examples of this documentation are checked with the preview engine and preview without errors — this
  covers the file forms, CSS roles, isolation and references, not every rule of the contract
  ([Check, build and deliver](/develop/check-build-deliver));
- editor completion from schemas follows with them ([VS Code](/develop/vscode)).

:::caution Earlier schemas
Schemas of the earlier contract version (`prism/1.1`) exist, but they are **not** published here: they reject files
written in the target form this documentation teaches. Do not validate a project against them.
:::

## Still open in the contract

These details are not decided yet. The documentation says so where they matter and does not invent them.

| Open detail | Where you meet it |
|---|---|
| the final syntax of slots in core components | [Extend core components](/develop/extend-core-components) |
| the object notation for inputs (type, label, required, constraints) | [YAML schemas](/reference/yaml) |
| how web fonts are delivered with a package | [Design tokens](/design/design-tokens) |
| whether an Experience theme may style the header and footer of the storefront it is installed into | [Themes](/design/themes) |
| publication of the added `cart`, `search` and `order-confirmation` surfaces and their catalog entries | [Surfaces and templates](/architecture/surfaces-and-templates) — implemented in the development HUB; matching published tools still required |
| parts, inputs and tokens of most core components | [Component Explorer](/components) (status per entry) |
