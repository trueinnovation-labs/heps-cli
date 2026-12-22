---
title: Versioning
sidebar_position: 7
---

# Versioning

## Your package's public interface

| Change | Version |
|---|---|
| internal markup only, parts unchanged | patch |
| add a part, variant, token, setting or optional input | minor |
| remove or rename a part/variant/token/setting; tighten an enum, format, pattern, length or collection constraint; make an input required | **major** |

The target contract compares the public interface with a valid previous build and, on update, with the **installed** version. Released versions are immutable. The published preview does not yet detect every breaking interface change, and the HUB release-update path is not available with these tools. Treat the table as the rule, not a guarantee of automated enforcement. The specification mentions step constraints, but V1.2 has no field-schema key named `step`; do not add it.

## Three independent version axes

| Axis | Example | Rule |
|---|---|---|
| tool library | `@trueinnovation/heps-core 1.3.1` | semver; the CLI accepts every compatible `^1.x`. **Preview:** `0.10.0-preview.N` (core) and `0.11.0-preview.N` (CLI, starters) under the dist-tag `preview`; the CLI accepts every compatible `^0.10.0-preview.N` until 1.0 |
| contract | `contract: prism/1.2` in `package.yaml` | the tools select the schemas only by this value; any other value (also `prism/1.1`) is rejected with `E_SCHEMA_INVALID` at `/contract` — `prism/1.2` has no backward compatibility, an older package is never reinterpreted |
| HUB release | HUB 2026.12 | independent |

| Change | CLI release? | HUB release? |
|---|---|---|
| core bug fix | no — `npm update @trueinnovation/heps-core` in your project | when convenient |
| new HUB component | no — refresh the catalog | yes |
| CLI improvement | yes | no |
| new contract version | yes | yes |

Within one contract version, a component's public interface evolves by the compatibility rule above: adding is compatible,
removing, renaming or tightening is breaking and needs a new major version of your package. A later contract version is introduced explicitly
(a new `contract` value); "additive" describes only this forward rule for your public interface, never a silent change of
how an existing package is read.
