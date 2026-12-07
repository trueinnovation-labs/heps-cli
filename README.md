# HEPS Prism — developer kit and documentation

**Prototype 0.9.x.** This repository holds the `heps` command line (`packages/cli`, `@heps/cli`), the starters and
component templates (`packages/starters`, `@heps/starters`) and the developer documentation (`docs/`, served by the
Docusaurus site in `website/`). `@heps/core` is a dependency, not part of this repository.

**Documentation:** <https://trueinnovation-labs.github.io/heps-cli/>

## Run the documentation website locally

Prototype prerequisites: Node.js 22 or later, and the prototype archives (`heps-core-0.9.0.tgz`, …) in a folder —
by default `~/.heps-prototype` (or set `HEPS_PROTOTYPE_HOME`).

```bash
npm run prototype:link   # copies the @heps/core prototype archive into ./.prototype (not committed)
npm install
npm run docs:dev         # builds the site and serves it at http://localhost:3000
```

`npm run docs:watch` starts the live-reload server instead (search works only in the built site).

## Prototype archives for developers

`@heps/cli` and `@heps/starters` live in this repository; `@heps/core` comes with the prototype setup of the HEPS team.
With `heps-core-0.9.0.tgz` in `HEPS_PROTOTYPE_HOME` (default `~/.heps-prototype`), pack the other two from this repository:

```bash
npm run prototype:pack   # writes heps-cli-0.9.0.tgz and heps-starters-0.9.0.tgz next to the core archive
```

These three archives are the ones *Before you start* and *Build your storefront* use. `npm run verify` packs them into a
temporary folder, creates a project exactly like step 1 and runs `npm run check` in it.

## Validate everything

Prerequisites: the steps above (`npm run prototype:link`, `npm install`), Python 3, and the prototype checker folder
(the folder that contains `werkzeuge/build.py`, provided by your team with the archives).

`heps check`, `heps dev` and `heps build` also need the prototype tools: set `HEPS_PROTOTYPE_TOOLS` to the folder
that contains `prism_dev.py` (provided with the prototype); without it the CLI stops with `E_PROTOTYPE_TOOLS`.

```bash
HEPS_PRISM_CHECKER=<folder of the prototype checker> npm run verify
# optional: HEPS_PRIVATE_TERMS="term1,term2" adds private terms to the public-content check
```

One command: prerequisites → site build with broken-link check → all documentation examples applied to a fresh
project and checked (0 errors; the negative example must be rejected) → search queries → public-content check.
The full log is written to `.verify/verify.log`.

## Publish the documentation (GitHub Pages)

The public site is the same Docusaurus build, served by GitHub Pages from the `gh-pages` branch. Publish only a state
that passed `npm run verify` on `main`:

```bash
npm run docs:build:pages   # optional: the build with the public address and the /heps-cli/ path, broken-link check
npm run docs:deploy        # builds with the public address and pushes the result to the gh-pages branch
```

The build needs the same prerequisites as above (the `@heps/core` prototype archive), so it runs locally, not in CI,
until the packages are published.

## Earlier versions

The earlier HEPS v2 tool is preserved in the tag `main-pre-prism`.

## License

MIT — see `LICENSE`.
