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
| **Visual Studio Code** | `code --version` | a version number (in VS Code: *Shell Command: Install 'code' command in PATH* if `code` is not found) |
| **The prototype archives** — `heps-cli-0.9.0.tgz`, `heps-core-0.9.0.tgz`, `heps-starters-0.9.0.tgz`, provided by your team | `ls ~/.heps-prototype` | the three `.tgz` files |
| **Python 3 with PyYAML** — used by the prototype tools behind `check`, `dev` and `build` | `python3 -c "import yaml; print('ok')"` | `ok` (if not: `python3 -m pip install pyyaml`) |
| **The prototype tools folder** — provided by your team | `ls <prototype tools folder>/prism_dev.py` | the file path |

You do **not** need a HUB, an account, the HUB source code or JavaScript knowledge. HTML and CSS are enough; YAML is
learned on the way (indentation and `key: value`).

## Connect the prototype tools in every terminal

`check`, `dev` and `build` use prototype tools (the checker and the preview renderer) until the published tools follow. They find them through one variable. Set it **in every terminal you use** for the
project (or add the line to your shell profile, e.g. `~/.zshrc`):

```bash
export HEPS_PROTOTYPE_TOOLS=<prototype tools folder>
```

**Check:** `echo $HEPS_PROTOTYPE_TOOLS` prints the folder. If a command later says `E_PROTOTYPE_TOOLS`, this variable is
missing in that terminal.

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

:::info Prototype
In production you install nothing but Node.js: `npx @heps/cli@latest create project` fetches the tools from npm, and
`check`, `dev` and `build` need neither Python nor the variable above. The prototype tools exist only until then.
:::

**Next:** [Build your storefront](/get-started/storefront).
