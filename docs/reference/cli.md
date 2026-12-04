---
title: CLI commands
sidebar_position: 1
---

# CLI commands

## How to call `heps`

| Where | Form | Why |
|---|---|---|
| before a project exists | `npx @heps/cli@latest create project` | downloads the current CLI once and creates the project |
| inside a project | `npx heps <command>` | runs the project's own CLI from `node_modules` (the version pinned in `package-lock.json`) |
| inside a project, daily | `npm run dev` · `npm run check` · `npm run build` | npm scripts that call `heps dev`, `heps check`, `heps build` |
| CI and AI agents | any of the above with `--yes --json` | no questions, machine-readable output |

The documentation writes `heps <command>` for short; type `npx heps <command>` inside a project.

## Commands

| Command | Purpose | Local / connected | Important options | Prototype today |
|---|---|---|---|---|
| `heps create project [<name>]` | a new project from a starter | local | `--starter`, `--pages`, `--yes`, `--json` | ✓ |
| `heps create component <name>` | a new component in the project | local | `--from <template>` | not yet |
| `heps dev` | preview with live reload and continuous check | local; later `--target <env>` = connected draft preview, read-only, never production by default | `--port`, `--open` | not yet |
| `heps check` | validation, offline and deterministic | local | `--json` | not yet |
| `heps build` | the package artifact (runs `check` first) | local | `--out` | not yet |
| `heps inspect [<id>]` | components, parts, variants, tokens, settings from `.heps/catalog.json` | local; later `--refresh --target <env>` | `--json` | not yet |
| `heps auth login\|logout` | connect to an authorized HUB environment | connected (later) | `--target` | later |
| `heps package install\|activate\|deactivate\|uninstall\|status` | lifecycle through the one HUB installer | connected (later) | `--target`, `--dry-run`, `--allow-live`, `--yes`, `--json` | later |

Templates and layouts have no generator — copy them from `examples/`.

**Shared behaviour:** every command offers `--help`, `--help --json` and `--json`, and runs without questions with
`--yes` or in CI. `HEPS_TARGET` and `HEPS_TOKEN` configure CI and agents (connected commands, later). Production is
never a default target. No secrets in output.

| Exit code | Meaning |
|---|---|
| 0 | ok |
| 1 | invalid package |
| 2 | usage or missing input |
| 3 | auth / permission |
| 4 | conflict, stale plan or target exists |
| 5 | target unreachable |
| 6 | dependency install failed |
| 130 | cancelled |

:::info Prototype
Built: `heps create project`. The others answer `E_NOT_AVAILABLE` (exit 2). Connected commands come later; until then
packages are installed through the Marketplace upload.
:::
