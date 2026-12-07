---
title: Choose your starter
sidebar_position: 3
---

# Choose your starter

`heps create project` asks at most three questions:

```text
$ npx @trueinnovation/heps-cli@preview create project
┌  Create a HEPS project
│  HEPS CLI · Core · Prism · Starters (versions)
◇  Project name            my-shop
◇  Select a starter        ● Full Storefront Starter  ○ Experience Starter  ○ Blank Starter
◇  Empty Storefront · @trueinnovation/heps-starters x.y · compatible
└  my-shop is ready → cd my-shop · code . · npm run dev
```

| Starter | Starts with | Use it for |
|---|---|---|
| **Full Storefront Starter** | the shop pages home, category, product detail, checkout and a landing page, header, footer, navigation and the Commerce components — no predefined design | a complete storefront design |
| **Experience Starter** | campaign and landing pages for an existing storefront; a third question lets you pick the pages (Landing page preselected) | campaigns, promotions, seasonal pages |
| **Blank Starter** | a minimal package with one example component | a single component or a small extension |

- **"Empty Storefront"** in the CLI output is the name of the Full Storefront Starter's template: all shop pages, with
  no predefined design. It is not a fourth starter. Its second template, **"Storefront skeleton in packages"**
  (`--template storefront-packages`), is the start of the tutorial [Build your storefront](/get-started/storefront):
  header, navigation, footer and a home page with the example component, in `packages/<id>/` plus a layout package —
  the project name's first hyphen becomes a dot (`my-storefront` → `my.storefront`), so the part before the dot is your
  CSS namespace. No theme and no other pages: you add them step by step ([Working with multiple packages](/develop/multiple-packages)).
- The starter decides the **initial content only** — every file is yours to change, rename or delete.
- Every starter contains the example component **`story-teaser`** ([Level 1](/get-started/more/level-1) starts there).
- An Experience never replaces the storefront's header, footer or navigation; it uses the storefront it is installed
  into. Its offline preview shows that storefront from the mock `.heps/preview/storefront-context.yaml`.
- If a newer compatible CLI or starter version exists, `create project` tells you; it never installs anything into an
  existing project.

:::info Preview
The Experience Starter does not write a `theme.yaml` yet. Add one when your templates need shared styles
([Themes](/design/themes)).
:::

## Without questions (CI and AI agents)

```bash
npx @trueinnovation/heps-cli@preview create project my-shop --starter full-storefront --yes --json
npx @trueinnovation/heps-cli@preview create project campaign --starter experience --pages experience-landing,home --yes --json
npx @trueinnovation/heps-cli@preview create --help --json        # starters, pages, options and error codes
```

| Situation | Result |
|---|---|
| the folder exists and is **not empty** | `E_TARGET_EXISTS` (exit 4) — nothing is overwritten (`.` and an empty folder are fine) |
| a value is missing and there is no terminal | `E_INPUT_MISSING` (exit 2) with the list of missing values — it never waits |
| the dependency install fails (e.g. offline) | `E_INSTALL_FAILED` (exit 6) — the project is complete; run `npm install` later |
| cancelled with Ctrl-C | exit 130 — during the questions nothing has been written; files are written only after the last answer |
