---
title: Installation and prerequisites
sidebar_label: Installation
sidebar_position: 2
---

# Installation and prerequisites

**You need:** Node.js LTS (22 or later) and Visual Studio Code. Nothing else — no HUB, no account.

```bash
node --version        # v22 or later
npx @heps/cli@latest create project        # creates the project and installs its tools
```

The project gets its own copy of the tools (`@heps/cli`, `@heps/core`, `@heps/starters`) in `package.json` and
`package-lock.json`. After installation everything works **offline**.

**VS Code:** open the project folder and install the recommended YAML extension when VS Code asks. See
[Working with VS Code](/develop/vscode).

:::info Prototype
The packages are not on npm yet. Your team provides the prototype archives (`heps-cli-0.9.0.tgz`,
`heps-core-0.9.0.tgz`, `heps-starters-0.9.0.tgz`) in a folder, by default `~/.heps-prototype`. Create a project with:

```bash
mkdir -p ~/heps-test && cd ~/heps-test
npx --yes --offline \
  --package ~/.heps-prototype/heps-cli-0.9.0.tgz \
  --package ~/.heps-prototype/heps-core-0.9.0.tgz \
  --package ~/.heps-prototype/heps-starters-0.9.0.tgz \
  heps create project
```

`--offline` is prototype-only: the archives are local. `create project` works today; `npm run dev`, `check` and
`build` inside a project follow in a later prototype step.
:::
