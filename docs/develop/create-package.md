---
title: Create a package
sidebar_position: 3
---

# Create a package

Every project has at least one package (the Starter storefront starts with four, the other templates with one or two). A package's manifest:

```yaml
# package.yaml
id: my.shop            # <namespace>.<name>, lowercase; the namespace (before the first dot) is your CSS namespace (my.shop → --my-…)
version: 0.1.0         # semver of your package
contract: prism/1.2    # the contract version your files follow
defaultShell: shell    # the frame for templates without their own shell
requires: []           # other packages, e.g. - { id: my.design, version: "^0.1" }
components:            # every component file, listed explicitly (see below)
  - components/story-teaser/component.yaml
```

- There is no stylesheet map — stylesheets are referenced where they are used, by direct path. The only list is the
  list of your component files.

:::note Component files and dialogs
Every component file is listed in `package.yaml` under `components:` — the only place a component file is registered;
nothing is picked up implicitly. A component may live in its own folder (`components/<name>/component.yaml`) or several
components may share one file (`components.yaml`); both are just listed files. Editor dialogs of all components live in
one `dialogs.yaml` per package, keyed by component id.
:::

- **Minimum package:** a `package.yaml` plus content. `theme`, `locales`, `assets`, sample data and `policies` may be
  omitted; as soon as you have templates, a theme is required.
- **More packages in one project:** `npx heps create package <id> [--content empty|design|layouts|components]` adds
  `packages/<id>/` to a project in the packages form; the start content never makes a package a different kind of
  package ([Working with multiple packages](/develop/multiple-packages)).
