---
title: Create a package
sidebar_position: 3
---

# Create a package

`heps create project` creates one package. Its manifest:

```yaml
# package.yaml
id: my-shop            # lowercase, digits, hyphens or dots; the part before the first dot is your CSS namespace (--my-shop-…, my.design → --my-…)
version: 0.1.0         # semver of your package
contract: prism/1.2    # the contract version your files follow
defaultShell: shell    # the frame for templates without their own shell
requires: []           # other packages, e.g. - { id: my.design, version: "^0.1" }
components:            # your component folders, listed explicitly (prototype assumption, see below)
  - components/story-teaser/component.yaml
```

- There is no stylesheet map — stylesheets are referenced where they are used, by direct path. The only list is the
  list of your component files.

:::note Prototype assumption — component folders
Own components live in one folder each and are listed explicitly in `package.yaml`; a component names its dialog with
`dialog:`. No file is picked up implicitly, and the build folds the folders into one normalized package. This follows
the decided direction "component-local files, explicit ids, no implicit file discovery, the build normalizes"; the
final technical form (file names, the list in `package.yaml`) is still to be specified, so treat these two details as
provisional. The earlier form — all components in one `components.yaml` and all dialogs in `dialogs.yaml` — is still
read (the Luma reference uses it), but new projects use the folders.
:::

- **Minimum package:** a `package.yaml` plus content. `theme`, `locales`, `assets`, sample data and `policies` may be
  omitted; as soon as you have templates, a theme is required.
- **More packages in one project:** `npx heps create package <id> [--content empty|design|layouts|components]` adds
  `packages/<id>/` to a project in the packages form; the start content never makes a package a different kind of
  package ([Working with multiple packages](/develop/multiple-packages)).
