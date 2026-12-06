# Changelog

## Unreleased — HEPS Prism prototype 0.9.x
- Contract `prism/1.2` alignment of the examples, starters and component templates (prepared; published with contract version 1.2):
  stylesheets are always a list (`styles: [path]`); one type vocabulary (`Boolean`, `Color`, …) and one enum form (`enum`);
  editor dialogs live in one `dialogs.yaml` per package (no `dialog:` in a component); parts come from the view (no `parts:`
  list); package ids are `<namespace>.<name>`; page regions never reuse a shell region id (`content`, not `main`);
  `experience-landing` uses the home context, and the starters no longer offer `cart` and `search` pages; curated product
  lists are an own component placing the core product card (Luma `luma-product-rail`); one primary image
  (`primaryImage`) instead of `media[0]`.
- Security: dependency overrides for the documentation toolchain (websocket-driver, tinypool, serialize-javascript, katex, uuid); `npm audit` reports 0 vulnerabilities.
- New start: the repository holds the HEPS Prism developer kit (`@heps/cli`, `@heps/starters`, prototype 0.9.x) and the developer documentation website.
- The documentation is published with GitHub Pages: <https://trueinnovation-labs.github.io/heps-cli/> (`npm run docs:deploy`).
- The earlier HEPS v2 tool is kept in the tag `main-pre-prism`; its change history is in that tag's `CHANGELOG.md`.
