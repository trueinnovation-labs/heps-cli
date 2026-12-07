---
title: Before you start
sidebar_label: Before you start
sidebar_position: 2
---

# Before you start

Set up your computer once. Every line has a command that shows whether the requirement is met.

| You need | Check it | You should see |
|---|---|---|
| **Node.js 22 or later** (LTS) | `node --version` | `v22.…` or higher |
| **Python 3.9 or later** — the preview engine behind `check`, `dev` and `build` runs on it | `python3 --version` (Windows: `py -3 --version`) | `Python 3.9.…` or higher |
| **Visual Studio Code** | `code --version` | a version number (in VS Code: *Shell Command: Install 'code' command in PATH* if `code` is not found) |

Nothing else: the tools come from npm when you create the project (`npx @trueinnovation/heps-cli@preview create project …`),
and everything the engine needs is inside them. If Python is missing, `check`, `dev` and `build` stop with
`E_ENGINE_SETUP` and say how to install it (Windows: tick *Add python.exe to PATH* in the installer).

You do **not** need a HUB, an account, the HUB source code or JavaScript knowledge. HTML and CSS are enough; YAML is
learned on the way (indentation and `key: value`).

## Two terminals

The tutorial uses two terminals in the project folder:

| Terminal | Runs | Stop with |
|---|---|---|
| **1 · preview** | `npm run dev` — the live preview at `http://localhost:4321`, updated on every save | `Ctrl + C` |
| **2 · commands** | everything else: `npx heps …`, `npm run check`, `npm run build` | — |

If the preview stops, start it again with `npm run dev` in terminal 1.

## VS Code: no false errors in YAML files

The recommended YAML extension would otherwise fetch schemas of other tools from a public catalog (for example pnpm
and Mason, both use the file name `package.yaml`) and mark valid HEPS files with false errors. The project switches
this off in `.vscode/settings.json`:

```json
{
  "yaml.schemaStore.enable": false
}
```

- **New projects** get this setting automatically from `heps create project`.
- **Existing projects** created before: add the setting to `.vscode/settings.json` (create the file if it does not exist).

The editor then checks only the YAML syntax. The Prism rules are checked by `npm run check` and the preview.

:::info Preview
The tools are published on npm under the dist-tag `preview` (CLI and starters `0.11.x`, core `0.10.x`). Their check, preview and build run on a preview
engine that needs Python; the production tools (from 1.0, `npx @trueinnovation/heps-cli@latest`) need only Node.js.
:::

**Next:** [Build your storefront](/get-started/storefront).
