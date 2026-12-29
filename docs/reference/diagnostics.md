---
title: Diagnostics
sidebar_position: 6
---

# Diagnostics

Every diagnostic names its **code and location** (file and path, or file, instance and field). **Preview:** some
rules are reported by `heps check` (terminal and `--json`), others only in the `heps dev` preview, and some not yet —
see [Where the preview reports each code](#where-the-preview-reports-each-code). The production validator will report every rule with
expected, actual and a repair hint, also in `--json`.

| Code | Typical cause | Fix |
|---|---|---|
| `E_SCHEMA_INVALID` / `E_UNKNOWN_FIELD` | wrong type / unknown field (e.g. a leftover `styles:` map in `package.yaml`) | compare with the example; check spelling |
| `E_REF_UNRESOLVED` | missing file, layout, composition, fragment, variant or instance; wrong letter case; a path leaving the package; on the HUB also an IDREF (`for`, `popovertarget`, `aria-*` …) or `href="#…"` without an element with that `id` in the same component view | fix the path or name; add the `id` |
| `E_BINDING_TYPE` | an expression outside the eight constructs, a wrong type, or a field outside the surface's context type | [Expressions](/reference/expressions-and-context) |
| `E_CSS_SCOPE` | CSS reaches foreign private markup, breaks a CSS rule, or an instance selector outside the owning template sheet | style public parts; use `:scope`; namespace |
| `E_CSS_VARIANT_LOCATION`\* | variant selector in theme/template CSS | move it to the variant's stylesheet |
| `E_VARIANT_DUPLICATE`\* | two packages declare the same variant name for one component | rename one |
| `E_PART_PRIVATE_WRAPPER`\* | a part inside an unpublished wrapper | make the wrapper a part |
| `E_INTERFACE_BREAKING`\* | a public part, variant, token or setting removed or tightened | restore it, or release a new major version |
| `E_ALLOWLIST` | element or attribute not allowed (views, rich text), unbound or host-reserved `data-*`, raw `style` string; a [component script](/develop/component-scripts) that breaks a script rule, executable code no component declares, a vendored library without LICENSE/PROVENANCE, or scripts in a HUB that has not enabled them; inline events: `E_ACTION_DENIED`; a URL outside the URL policy is rejected too (final code set by the HUB validator); in CSS, every `url()` and every string in `image-set()` must be a package-relative or same-origin path — inside `image-set()` only `url()`, `type()`, gradients, colour and math functions are allowed; any other function (`var()`, `attr()`, `inherit()`, a custom `--name()` …) is refused, because the URL it would deliver cannot be checked; a URL in an at-rule header (e.g. an `@function` parameter default) is checked the same way | use an allowed element, a bound `data-*`, a style map of custom properties, a permitted URL; write the image path in `image-set()` itself. **Preview:** for views not reported by `heps check` yet — `heps dev` blocks it and shows a red error in the preview; script findings *are* reported by `heps check` |
| `E_CONTRACT_UNSUPPORTED` | `heps create project`: the installed starters create a contract your installed tools do not support (a package with another `contract` is `E_SCHEMA_INVALID` at `/contract`) | update `@trueinnovation/heps-cli` / `@trueinnovation/heps-core` |
| `E_TARGET_EXISTS`, `E_INPUT_MISSING`, `E_INSTALL_FAILED` | `create project` / `create package` / `create component` situations (folder, id or name exists, name missing, install failed) | [Choose your starter](/get-started/more/choose-starter), [Create a component](/develop/create-component) |

\* preview codes; the final list comes with the production validator. The preview engine reports finer CSS codes
for the cases under `E_CSS_SCOPE`: `E_CSS_SCOPE_ROOT` (`:root`, `html`, `body`), `E_CSS_NAMESPACE`, `E_CSS_IMPORTANT`,
`E_CSS_AT_RULE` (`@import`), `E_CSS_WRAP` (`@scope` by hand), `E_CSS_RESERVED` (`prism-` prefix), and template
structure codes `E_TEMPLATE_COMPOSITION`, `E_LAYOUT_ID`, `E_SHELL_MAIN`.

## Where the preview reports each code

The contract has these 18 codes. The preview reports a code in `heps check` (terminal, `--json`, CI), in the `heps dev`
preview (a red error on the page with file, instance and field — the page never fills a gap with example values), or not
yet; "not yet" rules are part of the production validator.

| Code | `heps check` | `heps dev` preview |
|---|---|---|
| `E_UNKNOWN_FIELD` | some (e.g. a `styles` map in `package.yaml`, an unpublished input of a core component in a view, an input a capability does not publish) | unknown input, setting or view key |
| `E_SCHEMA_INVALID` | `contract` other than `prism/1.2`, `styles` not a list | `each` without `as`/`key`/`body`, a shell composition filling `main` |
| `E_REF_UNRESOLVED` | files, stylesheets, layouts, compositions, variants, a capability id that is not in the catalog (in a composition or a view) | unknown shell or shell composition, unknown component or capability, component cycle, undeclared style variant |
| `E_SURFACE_UNSUPPORTED` | a capability placed — in a composition or in a component's view — on a surface its catalog entry does not support; a capability whose interface is not published yet supports no surface | the same capability occurrences, shown on the page |
| `E_DUPLICATE_ID` | a component id twice in a package | an insertion id twice |
| `E_INPUT_MISSING` | a required input of a capability not set (e.g. `session: =context.listing` on `listing.controls`) | a required input not set |
| `E_BINDING_TYPE` | — (a typo in a view path is the warning `W_BINDING_UNKNOWN`) | an expression outside the closed list, an unknown path, a removed root |
| `E_PRESET_UNKNOWN` | a core component's preset inside a view | a preset of your own component (placement or view) and of the listing card; a core component's preset on a page placement: not yet |
| `E_BREAKPOINT_UNKNOWN` | not yet | not yet |
| `E_AREA_INVALID` | reserved — no rule uses it | — |
| `E_REGION_MISSING` | — (warning `W_REGION_UNKNOWN`) | the region's instances shown in an error box |
| `E_REQUIRED_REGION_EMPTY` | not yet | not yet |
| `E_ACTION_DENIED` | — | inline event attributes (blocked) |
| `E_REQUIRED_FUNCTION_HIDDEN` | not yet | not yet |
| `E_ASSET_MISSING` | not yet | not yet |
| `E_ALLOWLIST` | — | disallowed element or attribute, unbound `data-*`, raw `style`, a URL outside the URL policy (blocked) |
| `E_BREAKPOINT_DUPLICATED` | not yet (advisory) | not yet |
| `E_CSS_SCOPE` | CSS roles and isolation | — |

The `create` commands reuse the name `E_INPUT_MISSING` for a missing command argument; that is a CLI usage error, not
the contract rule.

## Preview diagnostics

The preview engine add a few codes of their own. They help while you work; the production validator decides the final
codes and their severity — no contract rule is relaxed by them.

| Code | Meaning |
|---|---|
| `E_YAML_SYNTAX` | the YAML file cannot be read (indentation, a duplicate key) — with file and line |
| `W_BINDING_UNKNOWN` | a view reads an input or setting that is not declared (typo?) |
| `W_SCRIPT_SIZE` | a component's script and its imports are above the 100 KB guideline — advice, not an error ([component scripts](/develop/component-scripts)) |
| `W_UNKNOWN_REFERENCE` | a composition places a component id that is neither your component nor in the catalog, or `pkg:id` names a package or component that does not exist (an unknown capability is `E_REF_UNRESOLVED`) |
| `W_REQUIRES_MISSING` | a page places a component of another package that is missing in `requires` |
| `W_REGION_UNKNOWN` (shared layouts) | also checked against a layout of another package (`my.layouts:category`) |
| `W_REGION_UNKNOWN` | a composition fills a region the layout does not have |
| `W_CATALOG_MISSING` | the project has no `.heps/catalog.json` |
| `E_PROJECT_LAYOUT` | `create package` in a project whose package sits at the root — several packages need the `packages/` form |
| `E_ENGINE_SETUP` | the preview engine found no Python 3.9 or later — the message says how to install it ([Install and create a project](/get-started/installation)) |
| `E_PROTOTYPE_TOOL` | the preview engine could not process the project (for example two packages with the same id) — the message names the cause |

## Typical mistakes (from the Luma reference test set)

| Mistake | Reported |
|---|---|
| template without `composition:` | `E_TEMPLATE_COMPOSITION` |
| stylesheet path with a typo, wrong case or `../` | `E_REF_UNRESOLVED` |
| a `styles:` map in `package.yaml` | `E_UNKNOWN_FIELD` |
| layout root id differs from its key | `E_LAYOUT_ID` |
| shell `main` names a region the layout does not have | `E_SHELL_MAIN` |
| `:root` in a template or theme stylesheet; `body` in a component stylesheet | `E_CSS_SCOPE_ROOT` |
| custom property, `@keyframes` or `@font-face` family without namespace | `E_CSS_NAMESPACE` |
| `!important` | `E_CSS_IMPORTANT` |
| `@import` | `E_CSS_AT_RULE` |
| `@scope` written by hand | `E_CSS_WRAP` |
| styling private markup of a foreign or core component; component selector with `^=` | `E_CSS_SCOPE` |
| the reserved `prism-` class prefix in CSS or a view | `E_CSS_RESERVED` |
| variant CSS of a core component in the theme sheet | `E_CSS_VARIANT_LOCATION` |
| two packages declare the same variant name | `E_VARIANT_DUPLICATE` |
| placement selects an undeclared variant; instance selector with a typo | `E_REF_UNRESOLVED` |
| instance selector in a component stylesheet | `E_CSS_SCOPE` |
| public part renamed without a new major version | `E_INTERFACE_BREAKING` |
| a part inside an unpublished wrapper | `E_PART_PRIVATE_WRAPPER` |

Not reported by the preview engine, but **without effect at runtime** (the generated boundary stops
them): a generic selector like `.title` aimed at a foreign component's private class; CSS nesting `& .list` under a
foreign root. `:has(.list)` on a foreign root reads private structure — avoid it; the production validator may report
it.

## Development candidate diagnostics

These are not promised by the published core preview. See the
[development candidate](/develop/check-build-deliver#development-candidate).

| Code | Meaning in the candidate |
|---|---|
| `E_SCHEMA_INVALID` | build cannot identify exactly one root package, or a required vendor artifact integrity check fails |
| `W_BASELINE_MISSING` | neither the current nor the historical comparison artifact is valid; compatibility could not be evaluated against a previous build |
| `W_INTERFACE_NOT_EXPANDED` | published preview core only: a field uses a fragment the preview cannot expand; the interface is incomplete and the HUB refuses such a package. The candidate expands fragments and no longer emits it |
