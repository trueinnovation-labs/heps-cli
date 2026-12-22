---
title: Automation and non-interactive usage
sidebar_position: 8
---

# Automation and non-interactive usage

Humans, CI and AI agents use the **same** authoring commands, files and diagnostics. The diagram shows the target workflow; preview validation is not yet identical to HUB installation validation.

```mermaid
flowchart TD
 accTitle: Diagram — Automation and non-interactive usage
 A[Read task + contract + catalog] --> B[Edit package files]
 B --> C[heps check: schema, paths, CSS rules, interface, URLs, rich text]
 C -->|diagnostic with path| B
 C -->|clean| D[Preview from examples]
 D --> E[Review diff: interface changes, variants, protected functions]
 E --> F[Install / update: same checks, fail-closed]
```

```bash
npx @trueinnovation/heps-cli@preview create project my-shop --starter full-storefront --yes --json   # no project yet: use npx (Starter storefront)
npx @trueinnovation/heps-cli@preview create --help --json   # starters, options, defaults, error codes — machine-readable
npx heps check --json                       # inside the project; machine-readable diagnostics
```

- `--yes` or a non-terminal: never asks; missing values → `E_INPUT_MISSING` (exit 2) with the list.
- `--json`: machine-readable result on stdout; the result schema version is not yet emitted.
- `--dry-run` and `--allow-live` (connected commands, later): agents never act on live without explicit approval.
- `HEPS_TARGET`, `HEPS_TOKEN`: CI and agent configuration for connected commands (later).

**For AI authors:** use the deterministic diagnostics returned by the tool; file and path detail depends on the rule and preview version — repair against it, never
invent syntax, and stop when the contract is silent. Use only the documented files, fields and context paths.

:::info Preview
The schema version field of `--json` is not emitted yet.
:::
