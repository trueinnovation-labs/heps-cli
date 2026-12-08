---
title: CLI commands
sidebar_position: 1
---

# CLI commands

## How to call `heps`

| Where | Form | Why |
|---|---|---|
| before a project exists | `npx @trueinnovation/heps-cli@preview create project` | downloads the current CLI once and creates the project |
| inside a project | `npx heps <command>` | runs the project's own CLI from `node_modules` (the version pinned in `package-lock.json`) |
| inside a project, daily | `npm run dev` · `npm run check` · `npm run build` | npm scripts that call `heps dev`, `heps check`, `heps build` |
| CI and AI agents | any of the above with `--yes --json` | no questions, machine-readable output |

The documentation writes `heps <command>` for short; type `npx heps <command>` inside a project.

## Commands

| Command | Purpose | Local / connected | Important options | Preview today |
|---|---|---|---|---|
| `heps create project [<name>]` | a new project from a starter | local | `--starter`, `--template`, `--pages`, `--yes`, `--json` | ✓ |
| `heps create package <id>` | a new package in `packages/<id>/` (projects in the packages form) | local | `--content empty\|design\|layouts\|components`, `--yes`, `--json` | ✓ |
| `heps create component <name>` | a new component in the project | local | `--from <template>` (default `empty`), `--yes`, `--no-dialog`, `--json` | ✓ |
| `heps dev` | preview with live reload and continuous check | local; later `--target <env>` = connected draft preview, read-only, never production by default | `--port` | ✓ (Python 3.9+), preview `http://localhost:4321` |
| `heps check` | validation, offline and deterministic | local | `--json` | ✓ (Python 3.9+) |
| `heps build` | the package artifacts, the bundle and `heps.lock` (runs `check` first) | local | `--out` (default `dist`) | ✓ (Python 3.9+) |
| `heps inspect [<id>]` | components, parts, variants, tokens, settings from `.heps/catalog.json` | local; later `--refresh --target <env>` | `--json` | ✓ |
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

:::info Preview
Built: `create`, `check`, `dev`, `build` and `inspect` (`check`, `dev` and `build` need Python 3.9 or later). The connected commands (`auth`,
`package …`, `dev --target`) answer `E_NOT_AVAILABLE` (exit 2); until then packages are installed through the Marketplace upload. While you develop, a developer HUB syncs the project
folder by hand — a command of the HUB, not of `heps` ([Develop with a developer HUB](/develop/developer-hub)).
:::
