# Documentation examples

Every copyable YAML/CSS example of the documentation that changes a project lives here as a real file.
The pages include these files (they are never re-typed), and `npm run verify` applies all of them to a fresh
Full Storefront project with neutral design values (`--template empty-storefront`) and checks it. Files ending in `.fragment.yaml` are appended to the named project file.

## `luma/` — documentation example, not the Starter storefront

`luma/` is the reference project the documentation pages quote (layouts, compositions, CSS roles, VIP and sale pages,
listing insertions). It is **frozen documentation material**: it changes only when a documentation page needs a
corrected example, never to follow the Starter storefront. The one maintained source of the Luma design that
`heps create project` installs is `packages/starters/storefronts/luma/` (published in `@trueinnovation/heps-starters`);
design changes go there only. `luma/` keeps its own licence situation: it ships no images and no fonts.
