---
title: Install and create a project
sidebar_label: Install and create a project
sidebar_position: 2
---

# Install and create a project

In about five minutes you create a complete HEPS Prism storefront on your computer, open its live preview, check it and
build it. You need no HUB, no account and no HEPS source code.

## The packages

HEPS Prism comes as three npm packages. You install none of them by hand: the command line fetches them when you create
a project and records their exact versions in the project's `package-lock.json`.

| Package | What it does | Version |
|---|---|---|
| [`@trueinnovation/heps-cli`](https://www.npmjs.com/package/@trueinnovation/heps-cli) | the `heps` command: `create`, `dev` (live preview), `check`, `build`, `inspect`, `connect` and `sync` (developer HUB) | `0.11.0-preview.8` |
| [`@trueinnovation/heps-starters`](https://www.npmjs.com/package/@trueinnovation/heps-starters) | the starters a new project begins with, and the component templates | `0.11.0-preview.2` |
| [`@trueinnovation/heps-core`](https://www.npmjs.com/package/@trueinnovation/heps-core) | the contract `prism/1.2`, the component catalog and the engine behind `check`, `dev` and `build` | `0.10.0-preview.10` |

All three are **previews** under the npm dist-tag `preview`; that is why every command names `@preview`.

Check the versions actually installed in your project with `npx heps --version --json`. These commands describe the published preview, not unpublished changes to the HUB or its core.

## Before you begin

Each requirement has a command that shows whether it is met.

| You need | Check it | You should see |
|---|---|---|
| **Node.js 22 or later** (LTS) | `node --version` | `v22.…` or higher |
| **Python 3.9 or later** — the preview engine behind `check`, `dev` and `build` runs on it | `python3 --version` (Windows: `py -3 --version`) | `Python 3.9.…` or higher |
| **Visual Studio Code** (recommended) | `code --version` | a version number (in VS Code: *Shell Command: Install 'code' command in PATH* if `code` is not found) |

If Python is missing, `check`, `dev` and `build` stop with `E_ENGINE_SETUP` and say how to install it (Windows: tick
*Add python.exe to PATH* in the installer). HTML and CSS are enough to work with HEPS Prism; YAML is learned on the way
(indentation and `key: value`).

## Create a project

### 1. Run the create command

In an empty folder:

```bash
npx @trueinnovation/heps-cli@preview create project luma-test
```

npx downloads the command line from npm — answer `y` if it asks *Ok to proceed?*.

### 2. Answer the questions

The command names the project, so it asks two questions; press **Enter** to accept the preselected answers:

```text
◆  Select a starter
│  ● Full Storefront Starter
│    A complete shop with header, navigation, footer and shop pages.
│  ○ Experience Starter
│    Campaigns, landing pages and promotions for an existing storefront.
│  ○ Blank Starter
│    Minimal package structure with one example component.

◆  How would you like to start?
│  ● Starter storefront
│    A ready-made shop design: home, category and product pages.
│  ○ Empty storefront
│    Header, navigation, footer and a home page without a design. Build your own.
```

| Choice | You get | Use it when |
|---|---|---|
| **Starter storefront** (preselected) | a ready-made shop design in the style of the Magento Luma demo store: top bar, header with search and cart, navigation, home page with hero and promo tiles, a category page with filters and a product page — four packages | you want a working, styled shop to adapt |
| **Empty storefront** | header, navigation, footer and a home page without a design | you design from scratch — the tutorial [Build your storefront](/get-started/storefront) starts here |
| **Experience Starter** | campaign and landing pages for an existing storefront | campaigns, promotions, seasonal pages |
| **Blank Starter** | one package with one example component | a single component or a small extension |

All starters, their options and the command-line flags: [Choose your starter](/get-started/more/choose-starter).

The command creates the project folder, installs the tools into it (about a minute) and ends with:

```text
└  luma-test is ready  ·  46 files  ·  Full Storefront Starter · Starter storefront (Home, Category, Product detail)
Next steps
  cd luma-test
  code .
  npm run dev

Developer HUB: heps connect <file>.heps-connection.json (from your HUB administrator), then heps sync
```

The last line is for later: it is how a [developer HUB](/develop/developer-hub) picks up the project.

### 3. Open the live preview

```bash
cd luma-test
npm run dev
```

Open the address it prints (`http://localhost:4321`). The page list shows **home**, **category** and **pdp**. The preview
updates on every save; stop it with `Ctrl + C`.

![The home page of the Starter storefront in the preview: top bar, header with search and cart, navigation, hero image and promo tiles](/img/illustrations/starter/starter-storefront-home.jpg)

*Screenshot · the Starter storefront in the preview (`npm run dev`), created with the 0.11.x preview. Sample images:
Magento 2 sample data, Open Software License 3.0. The header shows the project name; products below are preview
sample data.*

### 4. Check and build

In a second terminal in the same folder:

```bash
npm run check    # validates every file with the core's check (the HUB's binding install check comes with the production validator)
npm run build    # writes one ZIP per package and the bundle to dist/
```

**You should see:** `✓ heps check — 0 errors, 0 warnings`; the build lists the package ZIPs, the bundle and `heps.lock`
and ends with `✓ heps build — 0 errors, 0 warnings`.

## Work with two terminals

| Terminal | Runs | Stop with |
|---|---|---|
| **1 · preview** | `npm run dev` — the live preview, updated on every save | `Ctrl + C` |
| **2 · commands** | everything else: `npx heps …`, `npm run check`, `npm run build` | — |

If the preview stops, start it again with `npm run dev` in terminal 1.

## Set up VS Code

The project recommends the YAML extension (`.vscode/extensions.json`) — install it when VS Code asks. The project also
switches off public schema catalogs in `.vscode/settings.json`, because other tools use the file name `package.yaml` and
would mark valid HEPS files with false errors:

```json
{
  "yaml.schemaStore.enable": false
}
```

New projects get this setting automatically. Projects created before: add it to `.vscode/settings.json`. The editor then
checks the YAML syntax; the Prism rules are checked by `npm run check` and the preview.

## What the preview shows — and what it does not

`npm run dev` is an offline preview. Your files, CSS and components are real; HUB components and Commerce data are
labelled stand-ins:

- products, prices, filters and the navigation are **sample data** — the navigation lists the pages of your project;
- fonts that a stylesheet loads with `url()` are not served by the preview yet (the fallback font is shown);
  `npm run build` packages them correctly;
- the published preview catalog predates the development HUB's cart, search and order-confirmation surfaces. Author these templates only with a matching core/catalog; see [Surfaces and templates](/architecture/surfaces-and-templates).

## Update the tools

Inside a project, `npm install` keeps the versions of its lockfile. To move to the newest preview:

```bash
npm install --save-dev @trueinnovation/heps-cli@preview
```

`heps create project` tells you when a newer compatible version exists; it never changes an existing project by itself.

## Troubleshooting

| Message | Fix |
|---|---|
| `E_ENGINE_SETUP` | install Python 3.9 or later (see *Before you begin*) and run the command again |
| `E_TARGET_EXISTS` | the folder exists and is not empty — choose another name |
| `E_INSTALL_FAILED` | the project is complete; run `npm install` inside it when you are online |
| `port 4321 is in use` | stop the other preview, or run `npm run dev -- --port 4322` |

All codes: [Diagnostics](/reference/diagnostics).

## Licences

The tools are licensed under the Apache License 2.0. The Starter storefront contains sample images from the Magento 2
sample data under the Open Software License 3.0 and the Open Sans font under the Apache License 2.0; the project lists
every file in `ASSET-LICENSES.json` and `THIRD_PARTY_NOTICES.md`. Replace the sample images and texts with your own
before you go live.

## Next steps

- **Learn step by step:** [Build your storefront](/get-started/storefront) — nine steps from the Empty storefront to a
  complete shop.
- **Adapt the Starter storefront:** [Themes](/design/themes), [Create a component](/develop/create-component),
  [Create a template](/develop/create-template).
- **See it in a HUB:** [Develop with a developer HUB](/develop/developer-hub) — sync the project into a HUB on your
  computer and edit it in Studio.
- **Automate:** [For AI agents](/get-started/for-ai-agents) and [Automation](/reference/automation).

## Development candidate

A shared rendering implementation for own Prism component views has been tested across the HUB Storefront,
Studio Canvas and an offline `heps dev` with a locally built core package. This is not yet the published npm
preview. Core Commerce components in the offline preview remain labelled stand-ins; identical own-component
markup (except host-dependent asset URLs) is not evidence that the full pages, data or purchase actions behave
identically. The candidate still uses Python for `check`, `build` and interface extraction.

The [build guide](/develop/check-build-deliver#development-candidate) distinguishes the candidate
artifact format from the published preview format.
