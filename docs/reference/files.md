---
title: Package and file definitions
sidebar_position: 2
---

# Package and file definitions

| File | Top-level keys | Example |
|---|---|---|
| `package.yaml` | `id`, `version`, `contract`, `defaultShell`, `requires`, `components` (list of component files — prototype assumption) | [Create a package](/develop/create-package) |
| `theme.yaml` | `styles`, `settings`, `breakpoints`, `styleVariants` | [Themes](/design/themes) |
| `shells.yaml` | `<shell id>: { layout, composition }` | [Surfaces and templates](/architecture/surfaces-and-templates) |
| `layouts.yaml` | `<layout id>: { children: [ { id, optional?, children? } ] }` | [Create a layout](/develop/create-layout) |
| `templates.yaml` | `<template id>: { surface, layout, composition, styles?, shell?, context?, eligibility? }` | [Create a template](/develop/create-template) |
| `compositions.yaml` | `<composition id>: { <region>: [ { id, component \| capability, inputs?, styleVariant?, preset? } ] }` | [Create a composition](/develop/create-composition) |
| `components/<name>/component.yaml` | `<component id>: { styles, dialog?, styleVariants?, inputs, settings?, view }` — listed in `package.yaml` `components:` | [Create a component](/develop/create-component) |
| `components/<name>/dialog.yaml` | `<component id>: { groups: [ { label, fields } ] }` | [Editor dialogs](/develop/editor-dialogs) |
| `policies.yaml` | `<composition>.<region>: { fields: { <instance id>: [fields] } }` | [Policies](/develop/policies) |
| `fragments.yaml` | `fragments: { <id>: { field \| fields } }` | [Editor dialogs](/develop/editor-dialogs#reuse-fields-with-fragments) |
| `assets.yaml` | `<asset id>: { file, type, defaultAlt }` | [Create a component](/develop/create-component#images) |
| `locales.yaml` | `default`, translations keyed by the English text | [Language and defaults](/reference/glossary#language-and-defaults) |
| `heps.lock` | generated — never edited by hand | [Multiple packages](/develop/multiple-packages) |
| `.heps/catalog.json` | the pinned catalog: `contract`, `hubRelease`, components, capabilities | [Components](/components) |

**Generated, never written by you:** the manifest and public interface (at build), the `@layer`/`@scope` wraps, the
`prism-*` classes, `heps.lock`.
