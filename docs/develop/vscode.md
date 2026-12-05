---
title: Working with VS Code
sidebar_position: 2
---

# Working with VS Code

```bash
cd my-shop && code .
```

- **Install the recommended YAML extension** when VS Code asks (`redhat.vscode-yaml`, from `.vscode/extensions.json`).
  It checks the YAML syntax while you type. The project's `.vscode/settings.json` switches off schemas the extension
  would otherwise fetch from the public schema catalog (`"yaml.schemaStore.enable": false`): files named
  `package.yaml` would be checked against other tools' formats (pnpm, Mason) and show false errors. If you create the
  project folder yourself, add this setting.
- **Problems panel:** `npm run check` reports each problem with code, file and position.
- **Inline YAML:** small nodes can be written inline (`{ id: x, label: Y }`, `[a, b]`). Inside an inline node a comma
  separates entries — quote any text that contains a comma: `{ text: "Free shipping, easy returns" }`.
- **Browser DevTools:** `data-prism-component`, `-part`, `-style`, `-region`, `-instance` name the source of every
  element, exactly as in your files.

:::info Prototype
There are no HEPS Prism schemas for the editor yet: no completion, and contract rules are checked by `npm run check`
and the preview only. Editor schemas are planned.
:::
