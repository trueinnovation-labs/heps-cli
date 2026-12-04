---
title: Working with multiple packages
sidebar_position: 13
---

# Working with multiple packages

`heps create project` starts with **one** package — the entry default, not a limit.

```text
my-project/
  packages/
    my.design/      package.yaml  theme.yaml  styles/
    my.layouts/     package.yaml  layouts.yaml
    my.storefront/  package.yaml  templates.yaml  compositions.yaml  …
  vendor/
    acme.reviews-2.0.1.zip       a package of another vendor
  heps.lock
```

- `requires` names other packages with a version range: `- { id: my.design, version: "^1.1" }`.
- A `requires` entry is resolved to your own package first, otherwise to a file in `vendor/`.
- `heps.lock` records id, exact version, content hash and source path — the same lock gives the same result on every
  machine.
- Cross-package references use the package id: `layout: my.layouts:page`, `component: acme.reviews:rating`.
- `heps build` writes one bundle: the root package and the packages it needs, each with its own identity.
- There is no second package manager and the HUB never downloads anything.

The four-package Luma reference: [Package architecture](/architecture/packages).

:::info Prototype
The files on this page are decided and checked in the documentation examples; `heps.lock`, `vendor/` resolution and the bundle build follow in a later prototype step.
:::
