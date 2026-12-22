---
title: Working with multiple packages
sidebar_position: 13
---

# Working with multiple packages

A project can hold as many packages as it needs: the *Starter storefront* starts with four (design, layouts, storefront, an
example vendor package), the *Empty storefront* with two, the other templates with one.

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
- `heps.lock` records id, exact version, content hash and source path for the resolved dependency set. Byte-identical output is not guaranteed by the published preview engine.
- Cross-package references use the package id: `layout: my.layouts:page`, `component: acme.reviews:rating`.
- `heps build` writes one bundle: the root package and the packages it needs, each with its own identity.
- There is no second package manager and the HUB never downloads anything.

The four-package Luma reference: [Package architecture](/architecture/packages).

## Start a project in packages

```bash
npx heps create project my-storefront --template storefront-packages   # creates packages/my.storefront/ and packages/my.layouts/
```

The project files (`package.json`, `.heps/`) stay at the root. Add a package with `npx heps create package <id>` — with a start content of
`empty`, `design` (theme), `layouts` or `components` (an empty component list). The content is only a starting point;
every package has the same format. Name the new package in `requires` of the package that uses it — deliberately, by hand; no command does it for you. `npx heps create component <name> --package my.storefront` adds a component to one package. `npm run check`,
`npm run dev` and `npm run build` always run in the project root and cover all packages.

:::info Preview
`check`, `dev` and `build` work for several packages; `build` resolves `requires` against `packages/` and `vendor/`,
writes `heps.lock` and the bundle. A dependency without a version (a store profile of the HUB environment) is reported
as a warning — it is provided by the HUB and cannot be checked offline.
:::

The development candidate changes the artifact paths and requires an unambiguous single root. See the
[version-specific build output](/develop/check-build-deliver#development-candidate).
These changes are not available with the published preview engine.
