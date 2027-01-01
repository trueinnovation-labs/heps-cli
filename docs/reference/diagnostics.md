---
title: Diagnostics
sidebar_position: 6
---

# Diagnostics

Every diagnostic names its **code and location** (file and JSON path, or file and CSS rule). Since heps-core
0.10.0-preview.20, `heps check`, `heps dev`, `heps build` and the HUB installation run **one validator**: the same
project gets the same codes in the terminal, in `--json` and in the HUB. The contract has 18 codes; there are no
other error codes for your files.

| Code | Typical cause | Fix |
|---|---|---|
| `E_UNKNOWN_FIELD` | a field the contract does not have (e.g. a leftover `styles:` map in `package.yaml`); an input a component or capability does not declare | compare with the example; check spelling |
| `E_SCHEMA_INVALID` | wrong type or form; YAML syntax (indentation, a duplicate key); a template without `composition:` or with an inline one; a layout root `id` differing from its key; the theme stylesheet repeated in a template; one stylesheet in two roles; a field declared as input and setting; a published part inside an unpublished wrapper; `min` greater than `max` | compare with the example; give the wrapper a part name or remove it |
| `E_REF_UNRESOLVED` | missing file, layout, shell, composition, fragment, variant, asset or dialog field; a policy key, instance or field name in `policies.yaml`; a shell `main` that is not a leaf of the shell layout; an instance selector naming no instance; a component of another package that is missing in `requires`; a capability that is not in the catalog; a reference cycle; wrong letter case; a path leaving the package; on the HUB also an IDREF (`for`, `popovertarget`, `aria-*` …) or `href="#…"` without an element with that `id` in the same view | fix the path or name; add the package to `requires` |
| `E_SURFACE_UNSUPPORTED` | a capability placed on a surface its catalog entry does not support (also inside your component's view) | [Pages and surfaces](/reference/expressions-and-context) |
| `E_DUPLICATE_ID` | an id twice (components, instances, insertions); a page region with the id of a shell region; the same style-variant name twice for one component (your own, another package's theme, or a HUB variant) | rename one |
| `E_INPUT_MISSING` | a required input has no value | set it |
| `E_BINDING_TYPE` | an expression outside the closed list; a path the surface's context does not have; a view reading `=input.x` / `=settings.x` its component does not declare (typo?); `context.` or `state.` in a view; an authored `null` | [Expressions](/reference/expressions-and-context) |
| `E_PRESET_UNKNOWN` | a preset the component does not declare | use a declared preset |
| `E_BREAKPOINT_UNKNOWN` | a `hide` breakpoint the theme does not define | use a theme breakpoint |
| `E_REGION_MISSING` | a composition fills a region that is not a leaf of its layout, or the shell's page region | fix the region name; save `layouts.yaml` first |
| `E_ACTION_DENIED` | an inline event attribute (`onclick` …) | use a capability or a [component script](/develop/component-scripts) |
| `E_ASSET_MISSING` | an asset in `assets.yaml` whose file is not in the package | add the file or fix the path |
| `E_ALLOWLIST` | an element or attribute not allowed in views or rich text; a literal `data-*`; a `prism-` class in a view; a raw `style` string; a URL outside the URL policy; in CSS, a `url()` / `image-set()` that is not a package-relative or same-origin path, or a function inside `image-set()` other than `url()`, `type()`, gradients, colour and math functions; a [component script](/develop/component-scripts) that breaks a script rule | use an allowed element, a bound `data-*`, a permitted URL |
| `E_CSS_SCOPE` | CSS outside its role: `:root`/`html`/`body`; a custom property, `@keyframes`, `@font-face` family or `@property` without your namespace; `!important`; `@import`/`@charset`/`@namespace`; `@layer` or `@scope` written by hand (the build writes them); a `prism-` class; a component selector with an operator (`^=` …); variant CSS in a theme or template sheet; an instance selector outside the owning template sheet; a selector that names a foreign or HUB component and styles a non-part | [CSS styling guide](/design/css-styling-guide) |
| `E_CONTRACT_UNSUPPORTED` | `heps create project`: the installed starters create a contract your installed tools do not support | update `@trueinnovation/heps-cli` / `@trueinnovation/heps-core` |
| `E_TARGET_EXISTS`, `E_INPUT_MISSING`, `E_INSTALL_FAILED` | `create project` / `create package` / `create component` situations (folder, id or name exists, name missing, install failed) — a CLI usage error, not the contract rule | [Choose your starter](/get-started/more/choose-starter), [Create a component](/develop/create-component) |

Not yet reported (rules of the contract without a static check today): `E_REQUIRED_REGION_EMPTY`,
`E_REQUIRED_FUNCTION_HIDDEN`, `E_BREAKPOINT_DUPLICATED` (advisory). `E_AREA_INVALID` is reserved.

Capability and HUB-component rules (`E_SURFACE_UNSUPPORTED`, unknown capability inputs, HUB component ids and
parts) use the catalog pinned in `.heps/catalog.json`; without it `check` says `W_CATALOG_MISSING` and skips them.

## Tool diagnostics

Besides the 18 codes, the tools report a few situations of their own:

| Code | Meaning |
|---|---|
| `W_CATALOG_MISSING` | the project has no `.heps/catalog.json` — catalog rules are skipped |
| `W_SCRIPT_SIZE` | a component's script and its imports are above the 100 KB guideline — advice, not an error ([component scripts](/develop/component-scripts)) |
| `W_REQUIRES_ENVIRONMENT` | a package in `requires` is neither in the project nor in `vendor/` — the HUB resolves it at installation |
| `W_BASELINE_MISSING` | `build` found no previous build to compare the interface with |
| `E_INTERFACE_BREAKING` | `build`: a public part, variant, token or setting was removed or tightened without a new major version — restore it, or release a new major version |
| `E_PROJECT_LAYOUT` | `create package` in a project whose package sits at the root — several packages need the `packages/` form |
| `E_NO_PROJECT` | no `package.yaml` in the folder and no `packages/<id>/package.yaml` |
| `E_ENGINE_SETUP` | the core package cannot load — run `npm install` in the project ([Install and create a project](/get-started/installation)) |
| `E_ENGINE_FAILED` | the engine could not finish (for example the output folder cannot be written) — the message names the cause |

**Changed in heps-core 0.10.0-preview.20:** the earlier preview codes are replaced by the contract codes above —
`E_YAML_SYNTAX`, `E_TEMPLATE_COMPOSITION`, `E_LAYOUT_ID`, `E_PART_PRIVATE_WRAPPER` → `E_SCHEMA_INVALID`;
`E_SHELL_MAIN`, `W_UNKNOWN_REFERENCE`, `W_REQUIRES_MISSING` → `E_REF_UNRESOLVED`; `W_REGION_UNKNOWN` →
`E_REGION_MISSING`; `W_BINDING_UNKNOWN` → `E_BINDING_TYPE`; `E_VARIANT_DUPLICATE` → `E_DUPLICATE_ID`;
`E_CSS_SCOPE_ROOT`, `E_CSS_NAMESPACE`, `E_CSS_IMPORTANT`, `E_CSS_AT_RULE`, `E_CSS_WRAP`, `E_CSS_VARIANT_LOCATION`
and `E_CSS_RESERVED` (in CSS) → `E_CSS_SCOPE`; a `prism-` class in a view → `E_ALLOWLIST`; `E_PROTOTYPE_TOOL` is gone.
The former warnings are errors now, as the HUB always refused them.

## Typical mistakes (from the Luma reference test set)

| Mistake | Reported |
|---|---|
| template without `composition:` | `E_SCHEMA_INVALID` |
| stylesheet path with a typo, wrong case or `../` | `E_REF_UNRESOLVED` |
| a `styles:` map in `package.yaml` | `E_UNKNOWN_FIELD` |
| layout root id differs from its key | `E_SCHEMA_INVALID` |
| shell `main` names a region the layout does not have | `E_REF_UNRESOLVED` |
| `:root` in a template or theme stylesheet; `body` in a component stylesheet | `E_CSS_SCOPE` |
| custom property, `@keyframes` or `@font-face` family without namespace | `E_CSS_SCOPE` |
| `!important`, `@import`, `@scope` written by hand | `E_CSS_SCOPE` |
| styling private markup of a foreign or core component; component selector with `^=` | `E_CSS_SCOPE` |
| the reserved `prism-` class prefix in CSS / in a view | `E_CSS_SCOPE` / `E_ALLOWLIST` |
| variant CSS of a core component in the theme sheet | `E_CSS_SCOPE` |
| two packages declare the same variant name | `E_DUPLICATE_ID` |
| placement selects an undeclared variant; instance selector with a typo | `E_REF_UNRESOLVED` |
| instance selector in a component stylesheet | `E_CSS_SCOPE` |
| `=input.titel` in a view (typo) | `E_BINDING_TYPE` |
| public part renamed without a new major version | `E_INTERFACE_BREAKING` |
| a part inside an unpublished wrapper | `E_SCHEMA_INVALID` |

Not reported, but **without effect at runtime** (the generated boundary stops them): a generic selector like `.title`
aimed at a foreign component's private class; CSS nesting `& .list` under a foreign root. `:has(.list)` on a foreign
root reads private structure — avoid it.

## Build diagnostics

Since heps-core 0.10.0-preview.20 ([build output](/develop/check-build-deliver#development-candidate)):

| Code | Meaning |
|---|---|
| `E_SCHEMA_INVALID` | build cannot identify exactly one root package, or a required vendor artifact integrity check fails |
| `W_BASELINE_MISSING` | neither the current nor the historical comparison artifact is valid; compatibility could not be evaluated against a previous build |
| `W_INTERFACE_NOT_EXPANDED` | heps-core 0.10.0-preview.17 and older only: a field uses a fragment that core cannot expand; the HUB refuses such a package. Since preview.20 every fragment is expanded and the code is gone |
