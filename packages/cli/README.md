# @trueinnovation/heps-cli

The `heps` command line of **HEPS Prism** (preview): create, preview, check and build HEPS Prism storefront projects.

```bash
npx @trueinnovation/heps-cli@preview create project my-shop
cd my-shop
npm run dev      # live preview with reload
npm run check    # validate every file
npm run build    # package ZIPs and the bundle
```

**Developer HUB:** to see the project in a HUB, connect it once with the connection file from your HUB administrator
(`npx heps connect <file>.heps-connection.json`), then run `npx heps sync` and open Studio → Developer
([Develop with a developer HUB](https://trueinnovation-labs.github.io/heps-cli/develop/developer-hub)).

**Documentation:** <https://trueinnovation-labs.github.io/heps-cli/> — start with
[Install and create a project](https://trueinnovation-labs.github.io/heps-cli/get-started/installation).

## Starters

`heps create project` asks at most three questions. For a storefront the preselected answer is the **Starter storefront**
(a ready-made shop design); the **Empty storefront** starts without a design. Campaign pages and single components have
their own starters. Without questions: `--yes`, `--starter`, `--template`, `--json`
([Choose your starter](https://trueinnovation-labs.github.io/heps-cli/get-started/more/choose-starter)).

## Requirements

Node.js 22 or later; Python 3.9 or later for `check`, `dev` and `build` (the preview engine of
`@trueinnovation/heps-core`).

## Packages

| Package | Role |
|---|---|
| `@trueinnovation/heps-cli` | this command line |
| `@trueinnovation/heps-starters` | starters and component templates |
| `@trueinnovation/heps-core` | contract `prism/1.2`, catalog and the engine |

Preview versions are published under the dist-tag `preview`; until 1.0 `latest` names the same version.

## Licence

Apache License 2.0 (`LICENSE`, `NOTICE`).
