---
title: Working with VS Code
sidebar_position: 2
---

# Working with VS Code

```bash
cd my-shop && code .
```

- **Install the recommended YAML extension** when VS Code asks (`redhat.vscode-yaml`, from `.vscode/extensions.json`).
  It shows completion and errors while you type, from the same schemas the CLI uses.
- **Problems panel:** `npm run check` reports each problem with code, file and position.
- **Inline YAML:** small nodes can be written inline (`{ id: x, label: Y }`, `[a, b]`). Inside an inline node a comma
  separates entries — quote any text that contains a comma: `{ text: "Free shipping, easy returns" }`.
- **Browser DevTools:** `data-prism-component`, `-part`, `-style`, `-region`, `-instance` name the source of every
  element, exactly as in your files.

:::info Prototype
The schemas for completion are not generated yet; the extension recommendation is in place.
:::
