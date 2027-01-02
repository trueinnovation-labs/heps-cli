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
| `heps dev` | preview with live reload and continuous check; the editor view of released fields at `/__heps/editor/` and the interactive component preview for the local developer website (prototype) | local; later `--target <env>` = connected draft preview, read-only, never production by default | `--port`; `--scripts` runs your component scripts in the local preview (explicit opt-in, since 0.11.0-preview.8; [component scripts](/develop/component-scripts)) | ✓, preview `http://localhost:4321` |
| `heps check` | validation, offline and deterministic | local | `--json` | ✓ |
| `heps build` | the package artifacts, the bundle and `heps.lock` (runs `check` first) | local | `--out` (default `dist`), `--json` | ✓ |
| `heps inspect [<id>]` | components, parts, variants, tokens, settings from `.heps/catalog.json` | local; later `--refresh --target <env>` | `--json` | ✓ |
| `heps connect <file>` | connect the project to a developer HUB with the connection file from your HUB administrator (once); pins that HUB's component catalog as `.heps/catalog.json` | connected | `--json` | ✓ |
| `heps sync` | upload `packages/` to the connected developer HUB; the HUB validates and installs the development packages. Then it pins the HUB's component catalog as `.heps/catalog.json`: core components plus the trusted custom components of that HUB. `heps check` and `heps inspect` use it offline. | connected | `--json` | ✓ |
| `heps disconnect` | remove this project's connection and its developer key from your user configuration (revoke the key in the HUB: Access → Users → Developer keys) | local | `--json` | ✓ |
| `heps package status` | the packages installed in the connected HUB, and which is live | connected | `--json` | ✓ |
| `heps package install` | build, upload and install the project's packages through the HUB's one installer (installed is not live) | connected | `--dry-run`, `--yes`, `--json` | ✓ |
| `heps package activate <id>` · `deactivate <id>` | make a package live · take it offline, after the HUB's plan | connected | `--allow-live` (required), `--yes`, `--json` | ✓ |
| `heps package uninstall <id>` | uninstall a package and what only it needs, after the HUB's plan | connected | `--yes`, `--json` | ✓ |

Templates and layouts have no generator — copy them from `examples/`.

**Shared behaviour:** every command offers `--help`, `--help --json` and `--json`, and runs without questions with
`--yes` or in CI. The login of every connected command is the developer key of `heps connect`; your HUB role decides what you may do (CI and agents use the connection of a member with the fitting role). Production is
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
Built: `create`, `check`, `dev`, `build`, `inspect`, `connect`, `sync`, `disconnect` and `package …`. The login is
`heps connect` with the developer key from the HUB — `heps auth` only points there (exit 2). Not built yet:
`inspect --refresh` and `dev --target` (`E_NOT_AVAILABLE`, exit 2). In this preview `heps sync` and the package
commands run against a developer HUB on your computer ([Develop with a developer HUB](/develop/developer-hub)).
:::
