---
title: Create a package
sidebar_position: 3
---

# Create a package

`heps create project` creates one package. Its manifest:

```yaml
# package.yaml
id: my-shop            # lowercase, digits, hyphens or dots — also your CSS namespace (--my-shop-…)
version: 0.1.0         # semver of your package
contract: prism/1.2    # the contract version your files follow
defaultShell: shell    # the frame for templates without their own shell
requires: []           # other packages, e.g. - { id: luma.design, version: "^1.1" }
```

- There is no file list and no stylesheet map — files are referenced where they are used, by direct path.
- **Minimum package:** a `package.yaml` plus content. `theme`, `locales`, `assets`, sample data and `policies` may be
  omitted; as soon as you have templates, a theme is required.
- **More packages in one project:** [Working with multiple packages](/develop/multiple-packages).
