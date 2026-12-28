---
title: Verify your storefront in a developer HUB
sidebar_position: 17
slug: /get-started/storefront/verify-in-hub
---

# Verify your storefront in a developer HUB

The offline storefront tutorial proves that you can author, preview, check and build a package. To hand it to a merchant, verify the same design in a real, authorized developer HUB. You do not need access to the HUB source.

## Before you begin

- Complete the [storefront tutorial](/get-started/storefront). Have its source project and an empty local test shop that contains sample categories, products and a test payment configuration.
- Record `npx heps --version --json`, the catalog shipped with the project and the HUB release reported by the administrator. Check [Status and versions](/get-started/introduction#status-and-versions).
- Ask the HUB administrator for your [developer connection file](/develop/developer-hub). Use an exclusive, local development HUB and only test accounts and orders.
- Some examples below need a newer matching core and HUB than the current npm preview. A missing catalog entry, CLI flag or editor action is a **blocked check**, not a pass. Do not change the contract or use private implementation details to make a check pass.

## 1. Create and extend the package

Starting from your project, build a distinct design using the documented mechanisms. Make all source changes in your design project, never in the HUB.

| Goal | Follow | Expected result |
|---|---|---|
| Create or add a package | [Create a package](/develop/create-package), [Multiple packages](/develop/multiple-packages) | Explicit package dependencies; one built bundle |
| Create a theme, layout and responsive design | [Themes](/design/themes), [Layout and responsive geometry](/design/layouts-and-grids) | Consistent brand, layout and usable content at narrow and wide viewport sizes |
| Build a custom component | [Create a component](/develop/create-component), [Component CSS](/develop/component-css) | A new reusable, typed component, with scoped CSS and safe asset references |
| Extend a core component | [Extend core components](/develop/extend-core-components) | Public part styling, a published slot filled by reference and a nested instance; no copied private markup |
| Add browser behaviour | [Component JavaScript](/develop/component-scripts) | The component works declaratively before approval; its own interaction works when supported and approved |
| Release editor controls | [Editor dialogs](/develop/editor-dialogs), [Policies](/develop/policies) | An editor can change released fields, not protected or unreleased fields |
| Use images, video and fonts | [Images, video and fonts](/develop/media-assets) | Valid asset references, alternative text and a usable layout |
| Add page types | [Create a template](/develop/create-template) | Every supported template declares its surface, layout, composition and styles |

Use one logical instance id per placement. Move an instance between regions without renaming it. Use [the public context](/reference/expressions-and-context), not hidden commerce or audience data.

## 2. Check, build and inspect the preview

From the project directory:

```bash
npx heps --version --json
npm run check
npm run dev
```

Open the URL printed by the CLI and review the design at phone, tablet and desktop widths. In a separate terminal:

```bash
npm run build
```

Expected: no validation errors or visible authoring errors, and one delivery bundle in `dist/`. Check keyboard focus, readable text and required Commerce actions. The preview's labelled Commerce stand-ins cannot demonstrate a real purchase. See [Check, build and deliver](/develop/check-build-deliver) for the distinction.

For JavaScript, check `npx heps dev --help` first. Use the explicit script opt-in only if supported and compare with the declarative preview; the component must remain useful without the script.

## 3. Connect and sync

Connect once using the credentials issued to you. Keep the connection file and secrets out of the project.

```bash
npx heps connect /path/to/your.heps-connection.json
npx heps sync
```

Open the Developer view printed by the CLI. Check real category and product data and review all sync diagnostics. Preview before publication. Make one small component change, run the check and sync again: the new source should appear, and intentionally edited fields should retain their editor values where supported.

## 4. Install and activate a release

Use the [Marketplace delivery workflow](/develop/check-build-deliver#installing-the-delivery-file-in-the-candidate-hub) to test release installation separately from sync. Use a package identity not already installed as a development package, or remove the development project using its documented workflow before installing the release. Never overwrite an installed version or make an unrelated design live.

1. Upload the delivery bundle and review the plan. Refuse unexpected omissions or validation errors.
2. Install. Verify that installation alone did not change the live storefront.
3. Make the design live in Studio. Assign the eligible category default explicitly and set an audience variant through [Experience Setup](/develop/audiences-and-categories).
4. Confirm the standard visitor and the audience variant see the expected design at the same address.
5. For a component with JavaScript, check behaviour without approval, then approve only the trusted script hash and check again. Revoke approval and verify the newly loaded page remains declarative.

## 5. Verify the commerce journey and editorial workflow

Use the same installed design and actual test shop. Do not place real orders.

| Check | Expected result |
|---|---|
| Home, navigation and its promotion | Correct shell and published header promo in its flyout; intended links work |
| Category and search | Relevant results, filter and sort behaviour, paging and empty states; responsive listing |
| Product page | Product image, selection, real price and Add to Cart through the protected block |
| Cart | Correct quantity, totals, empty state and path to checkout |
| Checkout | Contact, delivery, payment and order flow, usable mobile summary and totals |
| Order confirmation | Verified test order in the confirmation template's own layout and styling; confirmation zones appear only there |
| Campaign landing | Same campaign address; assigned audience gets the intended template, other visitor gets the existing design |
| Studio and Experience Setup | Edit a released input, publish, reload and verify the storefront; attempt an unreleased edit and ensure it is not applied. Verify audience precedence. |
| Draft visibility | Save without publishing; a separate anonymous visitor must not see the draft. Publish on an authorized supported surface and verify the intended change. |
| Component JavaScript | Approved, trusted component interaction on supported storefront pages; no script on protected pages or in Studio. |

The listing policy integration, any HUB-hosted technical extensions and Studio publication on all supported surfaces must be checked against the final compatible HUB release before this table can be accepted in full. Package-defined Prism components and trusted HUB-hosted technical extensions have different trust and delivery boundaries; do not assume one can reference the other without a published catalog entry and supported contract. A feature absent from the installed catalog or editor remains blocked. [Protected commerce](/architecture/protected-commerce) describes the ownership boundary.

## 6. Record the evidence and restore the test environment

Keep the bundle, its version, the tool versions, the expected result and the observed result for each check. Record the relevant page, viewport and user role. If a guide is unclear or a command fails, record the exact documentation page and diagnostic; do not use private HUB source as a workaround.

Restore the previous live design and assignments when you finish. Verify that a package in use cannot be uninstalled; remove it only after its assignments and uses are gone, through the documented Marketplace or development-project workflow.

The result is a storefront built, installed and verified using its public contract and documentation. A package that builds but cannot complete the actual commerce or editorial journey is not ready to hand over.
