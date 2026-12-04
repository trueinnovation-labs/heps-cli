---
title: Diagnostics
sidebar_position: 6
---

# Diagnostics

Every diagnostic: **code, path, expected, actual, repair hint** — in the terminal, in the preview and with `--json`.

| Code | Typical cause | Fix |
|---|---|---|
| `E_SCHEMA_INVALID` / `E_UNKNOWN_FIELD` | wrong type / unknown field (e.g. a leftover `styles:` map in `package.yaml`) | compare with the example; check spelling |
| `E_REF_UNRESOLVED` | missing file, layout, composition, fragment, variant or instance; wrong letter case; a path leaving the package | fix the path or name |
| `E_BINDING_TYPE` | an expression outside the eight constructs, a wrong type, or a field outside the surface's context type | [Expressions](/reference/expressions-and-context) |
| `E_CSS_SCOPE` | CSS reaches foreign private markup, breaks a CSS rule, or an instance selector outside the owning template sheet | style public parts; use `:scope`; namespace |
| `E_CSS_VARIANT_LOCATION`\* | variant selector in theme/template CSS | move it to the variant's stylesheet |
| `E_VARIANT_DUPLICATE`\* | two packages declare the same variant name for one component | rename one |
| `E_PART_PRIVATE_WRAPPER`\* | a part inside an unpublished wrapper | make the wrapper a part |
| `E_INTERFACE_BREAKING`\* | a public part, variant, token or setting removed or tightened | restore it, or release a new major version |
| `E_ALLOWLIST` | element or attribute not allowed (views, rich text) | use an allowed element |
| `E_CONTRACT_UNSUPPORTED` | the package or catalog needs a contract your tools do not support | update `@heps/cli` / `@heps/core` |
| `E_TARGET_EXISTS`, `E_INPUT_MISSING`, `E_INSTALL_FAILED` | `create project` situations | [Choose your starter](/get-started/choose-starter) |

\* prototype codes; the final list comes with the production validator. The prototype checker reports finer CSS codes
for the cases under `E_CSS_SCOPE`: `E_CSS_SCOPE_ROOT` (`:root`, `html`, `body`), `E_CSS_NAMESPACE`, `E_CSS_IMPORTANT`,
`E_CSS_AT_RULE` (`@import`), `E_CSS_WRAP` (`@scope` by hand), `E_CSS_RESERVED` (`prism-` prefix), and template
structure codes `E_TEMPLATE_COMPOSITION`, `E_LAYOUT_ID`, `E_SHELL_MAIN`.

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

Not reported by the simplified prototype checker, but **without effect at runtime** (the generated boundary stops
them): a generic selector like `.title` aimed at a foreign component's private class; CSS nesting `& .list` under a
foreign root. `:has(.list)` on a foreign root reads private structure — avoid it; the production validator may report
it.
