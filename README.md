# HEPS Prism — developer kit and documentation

**Preview 0.11.x (core 0.10.x).** This repository holds the `heps` command line (`packages/cli`, `@trueinnovation/heps-cli`), the starters and
component templates (`packages/starters`, `@trueinnovation/heps-starters`) and the developer documentation (`docs/`, served by the
Docusaurus site in `website/`). `@trueinnovation/heps-core` (contract, schemas and the preview engine) is a dependency from the
npm registry, not part of this repository.

**Documentation:** <https://trueinnovation-labs.github.io/heps-cli/>

## Use it

Prerequisites: Node.js 22 or later and Python 3.9 or later (the preview engine runs on Python).

```bash
npx @trueinnovation/heps-cli@preview create project my-shop
cd my-shop
npm run check
npm run dev
```

The preselected answers create the **Starter storefront** — a ready-made shop design (home, category and product
pages). The starters and their options: `docs/get-started/more/choose-starter.md`.
The Starter storefront's one source is `packages/starters/storefronts/luma/`; `docs/_examples/luma/` is frozen
documentation material (see `docs/_examples/README.md`).

## Run the documentation website locally

```bash
npm install
npm run docs:dev         # builds the site and serves it at http://localhost:3000
```

`npm run docs:watch` starts the live-reload server instead (search works only in the built site).

## Validate everything

```bash
npm install
npm run verify
# optional: HEPS_PRIVATE_TERMS="term1,term2" adds private terms to the public-content check
```

One command: prerequisites → site build with broken-link check → all documentation examples applied to a fresh
project and checked with the engine of `@trueinnovation/heps-core` (0 errors; the negative example must be rejected) →
install path (the CLI and the starters packed from this repository, the core from the registry, a project created and
installed exactly like step 1, `npm run check` inside it) → search queries → public-content check.
The full log is written to `.verify/verify.log`. CI runs the same command on every pull request.

## Release

`@trueinnovation/heps-cli` and `@trueinnovation/heps-starters` are published only by the workflows
`.github/workflows/publish-cli.yml` and `publish-starters.yml`, triggered by a tag `heps-cli-v<version>` or
`heps-starters-v<version>` that matches the package version. They authenticate with npm Trusted Publishing (GitHub
OIDC); no access token is stored anywhere. Until 1.0 only preview versions (`x.y.z-preview.N`) are published, to the
dist-tag `preview`. npm keeps a `latest` tag on every package (removing it was refused with HTTP 400); until 1.0 it points to the same
version as `preview` — each workflow sets it and fails unless both tags name the published version. Publish the starters
before the CLI, and push one release tag at a time (a tag pushed too soon can cancel a waiting run). If only the tag step
fails, re-run the workflow: an already published version is skipped only if its integrity (sha512) equals this build, and then
the tags are repaired — otherwise the run fails without changing the tags.

Setup of each package on npmjs.com (Settings): trusted publisher "GitHub Actions" with organisation `trueinnovation-labs`,
repository `heps-cli`, workflow `publish-cli.yml` or `publish-starters.yml`, environment `npm-publish`; enable
**"Allow npm dist-tag"** (off by default — without it the `latest` step fails); Publishing access "Require two-factor
authentication and disallow tokens". The first version of each package is published once by the owner.

## Publish the documentation (GitHub Pages)

The public site is the same Docusaurus build, served by GitHub Pages from the `gh-pages` branch. Publish only a state
that passed `npm run verify` on `main`:

```bash
npm run docs:build:pages   # optional: the build with the public address and the /heps-cli/ path, broken-link check
npm run docs:deploy        # builds with the public address and pushes the result to the gh-pages branch
```

## Earlier versions

The earlier HEPS v2 tool is preserved in the tag `main-pre-prism`.

## License

Apache License 2.0 — see `LICENSE` and `NOTICE`.
