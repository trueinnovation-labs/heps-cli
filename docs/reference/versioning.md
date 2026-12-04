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
| remove or rename a part/variant/token/setting; tighten an enum, format, step or length; make an input required | **major** |

The CLI compares with your previous build; the HUB refuses a non-major breaking update against the **installed**
version and shows the change in the update plan. Versions are immutable.

## Three independent version axes

| Axis | Example | Rule |
|---|---|---|
| tool library | `@heps/core 1.3.1` | semver; the CLI accepts every compatible `^1.x` |
| contract | `contract: prism/1.2` in `package.yaml` | your package is checked with the rules of its contract version; outside the supported range → `E_CONTRACT_UNSUPPORTED` |
| HUB release | HUB 2026.12 | independent |

| Change | CLI release? | HUB release? |
|---|---|---|
| core bug fix | no — `npm update @heps/core` in your project | when convenient |
| new HUB component | no — refresh the catalog | yes |
| CLI improvement | yes | no |
| contract major | yes | yes (both majors supported during a transition) |

A stricter rule never hits an old package silently: it comes only with a new contract major, or first as an advisory.
Contract minors are additive.
