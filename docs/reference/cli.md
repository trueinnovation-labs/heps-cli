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
| inside a project, daily | `npm run dev` · `npm run check` · `npm run build` · `npm run sync` | npm scripts that call `heps dev`, `heps check`, `heps build`, `heps sync` (projects created from now on; otherwise `npx heps sync`) |
| CI and AI agents | any of the above with `--yes --json` | no questions, machine-readable output |

The documentation writes `heps <command>` for short; type `npx heps <command>` inside a project.

## Commands

| Command | Purpose | Local / connected | Important options | Preview today |
|---|---|---|---|---|
| `heps create project [<name>]` | a new project from a starter | local | `--starter`, `--template`, `--pages`, `--yes`, `--json` | ✓ |
| `heps create package <id>` | a new package in `packages/<id>/` (projects in the packages form) | local | `--content empty\|design\|layouts\|components`, `--yes`, `--json` | ✓ |
| `heps create component <name>` | a new component in the project | local | `--from <template>` (default `empty`), `--yes`, `--no-dialog`, `--json` | ✓ |
| `heps dev` | preview with live reload and continuous check; the editor view of released fields at `/__heps/editor/` and the interactive component preview for the local developer website (prototype) | local; later `--target <env>` = connected draft preview, read-only, never production by default | `--port`; `--scripts` is implemented in the CLI development branch, not in the published preview described here ([component scripts](/develop/component-scripts)) | ✓ (Python 3.9+), preview `http://localhost:4321` |
| `heps check` | validation, offline and deterministic | local | `--json` | ✓ (Python 3.9+) |
| `heps build` | the package artifacts, the bundle and `heps.lock` (runs `check` first) | local | `--out` (default `dist`), `--json` | ✓ (Python 3.9+) |
| `heps inspect [<id>]` | components, parts, variants, tokens, settings from `.heps/catalog.json` | local; later `--refresh --target <env>` | `--json` | ✓ |
| `heps connect <file>` | connect the project to a developer HUB with the connection file from your HUB administrator (once); pins that HUB's component catalog as `.heps/catalog.json` | connected | `--json` | ✓ |
| `heps sync` | upload `packages/` to the connected developer HUB; the HUB validates and installs the development packages. Then it pins the HUB's component catalog as `.heps/catalog.json`: core components plus the trusted custom components of that HUB. `heps check` and `heps inspect` use it offline. | connected | `--json` | ✓ |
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
Built: `create`, `check`, `dev`, `build`, `inspect`, `connect` and `sync` (`check`, `dev` and `build` need Python 3.9 or later). The connected commands (`auth`,
`package …`, `dev --target`) answer `E_NOT_AVAILABLE` (exit 2); Marketplace upload of Prism release bundles is a separate feature of the compatible development HUB, not a command of the published CLI preview. While you develop, `heps connect` and `heps sync`
bring the project into a developer HUB ([Develop with a developer HUB](/develop/developer-hub)).
:::
