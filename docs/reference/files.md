---
title: Package and file definitions
sidebar_position: 2
---

# Package and file definitions

| File | Top-level keys | Example |
|---|---|---|
| `package.yaml` | `id`, `version`, `contract`, optional `title` (the name the HUB shows for the package), `defaultShell`, `requires`, `components` (every component file, listed explicitly) | [Create a package](/develop/create-package) |
| `theme.yaml` | `styles`, `settings`, `breakpoints`, `styleVariants` | [Themes](/design/themes) |
| `shells.yaml` | `<shell id>: { layout, composition }` | [Surfaces and templates](/architecture/surfaces-and-templates) |
| `layouts.yaml` | `<layout id>: { children: [ { id, optional?, children? } ] }` | [Create a layout](/develop/create-layout) |
| `templates.yaml` | `<template id>: { surface, layout, composition, styles?, shell?, eligibility? }` — the context comes from the surface | [Create a template](/develop/create-template) |
| `compositions.yaml` | `<composition id>: { <region>: [ { id, component \| capability, inputs?, settings?, preset?, styleVariant?, anatomy? } ] }` | [Create a composition](/develop/create-composition) |
| `components/<name>/component.yaml` | `<component id>: { styles, scripts?, styleVariants?, inputs, settings?, presets?, slots?, view }` — listed in `package.yaml` `components:`; its dialog is in `dialogs.yaml` | [Create a component](/develop/create-component) |
| `scripts/` | the component scripts: one entry per component (`scripts: [scripts/<name>.js]`), its local imports (e.g. `scripts/lib/`), vendored libraries in `scripts/vendor/<library>/` with `LICENSE` and `PROVENANCE`; nothing else | [Component JavaScript](/develop/component-scripts) |
| `dialogs.yaml` | `<component id>: { groups: [ { label, fields } ] }` | [Editor dialogs](/develop/editor-dialogs) |
| `policies.yaml` | `<composition>.<region>: { fields: { <instance id>: [fields] } }` | [Policies](/develop/policies) |
| `fragments.yaml` | `<id>: { kind: inputs \| settings, field \| fields }` | [Editor dialogs](/develop/editor-dialogs#2-reuse-fields-with-fragments), [reference](/reference/dialog-fields) |
| `assets.yaml` | `<asset id>: { file, type, source, purpose, defaultAlt?, poster?, description? }` — `file`, `type`, `source` and `purpose` are required | [Images, video and fonts](/develop/media-assets#4-declare-the-assets) |
| `locales.yaml` | `default`, translations keyed by the English text | [Language and defaults](/reference/glossary#language-and-defaults) |
| `heps.lock` | generated — never edited by hand | [Multiple packages](/develop/multiple-packages) |
| `.heps/catalog.json` | the pinned catalog: `contract`, `hubRelease`, components, capabilities. `heps connect` and `heps sync` refresh it from the connected HUB: the core catalog plus the trusted custom components that HUB releases, under the HUB catalog id they have everywhere (`exp.<page>.<vendor>-<name>`, e.g. `exp.category.acme-banner`, with `origin` `trusted-extension`). Never edit it by hand. | [Components](/components) |

**Generated, never written by you:** the manifest and public interface (at build), the `@layer`/`@scope` wraps, the
`prism-*` classes, `heps.lock`.

In the development candidate, the generated `prism-manifest.json` conforms to the unchanged V1.2 manifest schema
(with the documented fragment-expansion limitation), and `heps.lock` carries a format version. See
[Manifest and compatibility](/develop/check-build-deliver#manifest-and-compatibility). The published preview
uses the earlier output formats.
