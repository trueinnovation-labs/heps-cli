# HEPS Prism — developer kit and documentation

**Preview 0.11.x (core 0.10.x).** This repository holds the `heps` command line (`packages/cli`, `@trueinnovation/heps-cli`), the starters and
component templates (`packages/starters`, `@trueinnovation/heps-starters`) and the developer documentation (`docs/`, served by the
Docusaurus site in `website/`). `@trueinnovation/heps-core` (contract, schemas and the preview engine) is a dependency from the
npm registry, not part of this repository.

**Documentation:** <https://trueinnovation-labs.github.io/heps-cli/>

## Use it

Prerequisites: Node.js 22 or later (nothing else: the preview engine runs on Node.js since heps-core 0.10.0-preview.18).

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
installed exactly like step 1, `npm run check` inside it) → Starter storefront, starter dialog and asset licences →
release documentation (doc versions = package versions, npm READMEs, no retired dialog texts) → search queries →
public-content check.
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

**Who creates the release tag.** The ruleset "Protect release tags" lets only the repository admin create
`heps-cli-v*` / `heps-starters-v*` tags. The release owner (admin) creates the tag through the GitHub release form
(Releases → Draft a new release, tag `heps-cli-v<version>` on the merged `main` commit) and approves the `npm-publish`
environment run. Contributors and agents prepare the release (version, changelog, docs, green CI, merge) and never push
release tags.

### Release checklist (every release)

Before the tags:
1. `npm run verify` passes — it also checks that the version references in the docs equal the package versions, that every
   npm package carries a README linking the developer site, and that no page uses a retired dialog text.
2. The npm READMEs (`packages/cli/README.md`, `packages/starters/README.md`) and this README describe the released state:
   install command, starters, requirements, versions. They are short entry points; the developer site is the one full
   documentation.
3. Screenshots and dialog excerpts in the docs match the shipped behaviour (`docs/get-started/installation.md`,
   `docs/get-started/more/choose-starter.md`).

After the publish workflows are green:
4. `npm view <package> dist-tags` — `preview` and `latest` name the new version; the npm pages show the new README.
5. Public test in an empty folder: `npx @trueinnovation/heps-cli@preview create project <name>` with the dialog, then
   `npm run dev`, `npm run check`, `npm run build`.
6. Publish the documentation (below) and open the changed pages on the live site.
7. GitHub repository description, homepage and topics still match.

## Publish the documentation (GitHub Pages)

The public site is the same Docusaurus build, served by GitHub Pages from the `gh-pages` branch. Publish only a state
that passed `npm run verify` on `main`:

```bash
npm run docs:build:pages   # optional: the build with the public address and the /heps-cli/ path, broken-link check
npm run docs:deploy        # builds with the public address and pushes the result to the gh-pages branch
```

## Developer documentation quality

The public site is the guide for people who do not have the HUB source. Keep its existing navigation: Get started (learning by doing), Architecture and Design (concepts), Develop (task-oriented instructions), Components and Reference (lookup). Use one authoritative example and link to it instead of copying it across pages.

For each changed capability:

- State the supported tool and HUB versions, prerequisites, the goal and limitations before the steps. Do not describe an unreleased contract as shipped.
- Give numbered actions, file names and commands that accomplish the task, plus the outcome and the most useful diagnostic or correction.
- Prefer short, copyable examples in `docs/_examples/` with the existing validation harness. A future-contract illustration must be labelled and does not count as a tested example until the matching tools are released.
- Check keyboard and responsive behaviour for UI examples; never put credentials, private paths or private implementation details in the documentation.
- Run `npm run verify`, check the public-path build and review changed pages on the deployed site. A passing static site build is not proof of HUB delivery; validate real workflows separately.

Writing references: [Google developer documentation style guide — Procedures](https://developers.google.com/style/procedures), [GitHub Docs — Content design principles](https://docs.github.com/en/contributing/writing-for-github-docs/content-design-principles), and [Microsoft Style Guide — Code examples](https://learn.microsoft.com/en-us/style-guide/developer-content/code-examples).

## Earlier versions

The earlier HEPS v2 tool is preserved in the tag `main-pre-prism`.

## License

Apache License 2.0 — see `LICENSE` and `NOTICE`.
