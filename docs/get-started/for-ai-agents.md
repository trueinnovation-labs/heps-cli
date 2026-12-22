---
title: For AI agents
sidebar_position: 11
---

# For AI agents

Agents use the same documentation, files, commands and diagnostics as human developers. This page says where to find
what.

| You need | Where |
|---|---|
| the project structure and which file answers which question | [Project and file structure](/architecture/project-structure) |
| the contract version of a package | `contract:` in `package.yaml` ([Versioning](/reference/versioning)) |
| the file definitions | [Package and file definitions](/reference/files), [YAML schemas](/reference/yaml), [The contract](/reference/contract) (what is public, what is open) |
| available components and capabilities, with their parts | `.heps/catalog.json`, `heps inspect --json`, the [Component Explorer](/components) |
| a component's public interface (parts, variants, settings, input constraints) | the catalog; for your own components the component definitions and the manifest of `heps build` (the published preview does not derive the full V1.2 interface) |
| supported expressions and context fields | [Expressions and public context](/reference/expressions-and-context) |
| the CSS rules and selectors | [CSS reference](/reference/css), [CSS styling guide](/design/css-styling-guide) |
| checked example projects | the downloads on [Level 1](/get-started/more/level-1), [Level 2](/get-started/more/level-2), [Level 3](/get-started/more/level-3) and the Luma reference |
| package ownership boundaries | [Compositions and components](/architecture/compositions-and-components), [Protected commerce](/architecture/protected-commerce) |
| commands and machine-readable output | [CLI commands](/reference/cli), [Automation](/reference/automation) |
| diagnostics | [Diagnostics](/reference/diagnostics) — use the returned code and any available file and path |
| interface compatibility | [Versioning](/reference/versioning) |

## Workflow

```mermaid
flowchart LR
 accTitle: Diagram — Workflow
 A[Understand the task] --> B[Inspect the project and the catalog]
 B --> C[Identify the affected files]
 C --> D[Implement]
 D --> E[heps check --json]
 E -->|diagnostic| D
 E -->|clean| F[Review: interface changes, protected functions]
 F --> G[heps build]
```

**Catalog inputs:** the input tables on component pages list the HUB's current field definitions (HUB field types).
If the documentation route is not available to your agent, use the pinned local catalog and `npx heps inspect --json`. A component shown in the catalog is not necessarily placeable on every surface; unpublished capability interfaces are not usable.
Use the Prism forms shown in the checked examples; where a page lists a decided difference (e.g. the hero's `actions`
list), the Prism form applies.

**Rules:** use only documented files, keys, expressions and context fields; never invent syntax; repair against the
diagnostic's code and path; stop and ask when the contract is silent; never act on a live environment without explicit
approval.

:::info Preview
`heps check`, `heps dev`, `heps build`, `heps inspect` and `heps create component` work in the preview (`check`, `dev` and
`build` need Python 3.9 or later, see [Install and create a project](/get-started/installation)). All accept `--json`.
:::
