// npm run verify — the one reproducible validation of this repository (locally and in CI).
// Steps: prerequisites → site build (incl. broken links/anchors) → documentation examples against the engine of
// @trueinnovation/heps-core (asserting 0 errors, and E_CSS_SCOPE for the negative example) → install path from packed
// archives of this repository → search queries → public-content check.
// Full log: .verify/verify.log (contains local paths — keep it out of public places). Console: redacted summary.
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFileSync, cpSync, realpathSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import * as engine from "@trueinnovation/heps-core/engine";
import { join, relative } from "node:path";
import { createRequire } from "node:module";
import { applyLevel as applyLevelTo } from "./lib/levels.mjs";

const root = new URL("..", import.meta.url).pathname;
mkdirSync(join(root, ".verify"), { recursive: true });
const logFile = join(root, ".verify", "verify.log");
writeFileSync(logFile, `verify ${new Date().toISOString()}\n`);
const log = (s) => appendFileSync(logFile, s + "\n");
const tmpReal = realpathSync(tmpdir());
const redact = (s) => String(s).split(tmpReal).join("$TMP").split(tmpdir()).join("$TMP").split(homedir()).join("~").split("/private$TMP").join("$TMP");
const results = [];
const step = (name, ok, detail = "") => { results.push({ name, ok, detail }); log(`${ok ? "PASS" : "FAIL"} ${name} ${detail}`); console.log(`${ok ? "✓" : "✗"} ${name}${detail ? " — " + redact(detail) : ""}`); };
const run = (cmd, args, opts = {}) => { const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, ...opts }); log(`$ ${cmd} ${args.join(" ")}\n${r.stdout ?? ""}${r.stderr ?? ""}`); return r; };

// 1 · prerequisites
const [nodeMajor, nodeMinor] = process.versions.node.split(".").map(Number);
const node = nodeMajor + (nodeMajor === 22 ? nodeMinor / 100 : 0);   // 22.12: the documentation toolchain loads ES-module dependencies with require()
const ei = engine.info();
const probe = engine.check(mkdtempSync(join(tmpdir(), "heps-probe-")));      // an empty folder: answers E_NO_PROJECT when the engine runs
const pre = node >= 22.12 && !probe.setup;
step("prerequisites", pre, pre
  ? `node ${process.versions.node}, @trueinnovation/heps-core ${ei.version} (${ei.kind} engine, ${ei.contract})`
  : `need Node ≥ 22.12 (have ${process.versions.node})${probe.setup ? "; " + probe.setup.message : ""}`);
if (!pre) finish();

// 2 · site build (generates the component reference; broken links and anchors fail the build)
const b = run("npm", ["run", "docs:build"], { cwd: root });
// raw root links in JSX/HTML (href="/…", src="/…") bypass the base path of the public site (GitHub Pages: /heps-cli/)
const rawRoot = [];
const scanSrc = (d) => { if (!existsSync(d)) return; for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) { if (!/components|_generated|_examples/.test(f)) scanSrc(p); } else if (/\.(mdx|jsx)$/.test(p)) readFileSync(p, "utf8").split("\n").forEach((l, i) => { if (/\b(?:href|src)="\/(?!\/)/.test(l) && !l.includes("<Illustration")) rawRoot.push(`${relative(root, p)}:${i + 1}`); }); } };
scanSrc(join(root, "docs")); scanSrc(join(root, "website/src"));
step("site build + link check", b.status === 0 && rawRoot.length === 0, b.status !== 0 ? "see .verify/verify.log" : rawRoot.length ? `raw root links (use Link/useBaseUrl): ${rawRoot.slice(0, 5).join(", ")}` : "docusaurus build, onBrokenLinks/onBrokenAnchors = throw, no raw root links");

// 3 · documentation examples: the three learning levels are applied cumulatively to a fresh Full Storefront project
//     and checked after each level; then the negative example; then the Luma reference project.
const ex = join(root, "docs", "_examples");
const work = mkdtempSync(join(tmpdir(), "heps-verify-"));
const c = run("node", [join(root, "packages/cli/bin/heps.js"), "create", "project", "my-shop", "--template", "empty-storefront", "--yes", "--no-install"], { cwd: work });
const P = join(work, "my-shop");
const rd = (f) => readFileSync(f, "utf8");
const walkAll = (d, acc = []) => { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walkAll(p, acc) : acc.push(p); } return acc; };
// The examples are checked with the same engine as `heps check` (@trueinnovation/heps-core/engine).
const check = (dir) => {
  const r = engine.check(dir); log(`check ${dir}\n${JSON.stringify(r)}`);
  const d = r.diagnostics ?? [];
  const out = d.map((x) => `${x.level} ${x.code} ${x.file ?? ""}:${x.line ?? ""} ${x.message}`).join("\n") + (r.setup ? r.setup.message : "");
  return { out, packages: r.packages?.length ?? 0, errors: r.setup ? -1 : d.filter((x) => x.level === "error").length, warnings: r.setup ? -1 : d.filter((x) => x.level === "warning").length };
};
// The preview of an authored page never fills an input from `examples` and shows every authoring error visibly
// (missing or unknown input, unsupported expression, unknown reference …). The examples must render without any.
const preview = (dir) => {
  const out = mkdtempSync(join(tmpdir(), "heps-preview-"));
  const rr = engine.render(dir, out); log(`render ${dir}\n${JSON.stringify({ ok: rr.ok, setup: rr.setup, diagnostics: rr.diagnostics })}`);
  const pages = existsSync(join(out, "p")) ? readdirSync(join(out, "p")) : [];
  const shown = [];
  if (!rr.ok || !pages.length) shown.push(`render failed or produced no page (${rr.setup?.code ?? (rr.ok ? "ok" : "not ok")}, ${pages.length} pages)`);
  for (const pg of pages) {
    const f = join(out, "p", pg, "index.html");
    if (!existsSync(f)) continue;
    for (const m of rd(f).matchAll(/data-heps-error="([A-Z_]+)"[^>]*>(?:<strong>[^<]*<\/strong>)?([^<]*)/g)) shown.push(`${pg}: ${m[1]}${m[2].trim().slice(0, 90)}`);
  }
  rmSync(out, { recursive: true, force: true });
  return { pages: pages.length, shown };
};
if (c.status === 0 && existsSync(join(P, "templates.yaml"))) {
  for (const level of ["level-1", "level-2", "level-3", "core-components"]) {   // core-components: Extend core components (on the level-3 state)
    try {
      applyLevelTo(ex, level, P);
      const r = check(P);
      const v = preview(P);
      step(`examples: ${level} complete state passes the engine check and its preview shows no error`, r.errors === 0 && r.warnings === 0 && v.shown.length === 0,
        `${r.errors} errors, ${r.warnings} warnings; preview: ${v.pages} pages, ${v.shown.length} visible errors${v.shown.length ? " — " + v.shown.slice(0, 3).join("; ") : ""}`);
    } catch (e) { step(`examples: ${level}`, false, String(e.message)); }
  }
  const neg = join(work, "neg"); cpSync(P, neg, { recursive: true });
  appendFileSync(join(neg, "styles/theme.css"), rd(join(ex, "negative/private-markup.css")));
  const n = check(neg);
  step("examples: negative example is rejected with E_CSS_SCOPE", n.errors > 0 && /E_CSS_SCOPE\b/.test(n.out), `${n.errors} errors`);
} else step("examples: fresh project", false, "project creation failed — see .verify/verify.log");
// the end-to-end storefront of "Build your own storefront": 4 packages, checked and built
{
  const sw = mkdtempSync(join(tmpdir(), "heps-sf-"));
  run("node", [join(root, "packages/cli/bin/heps.js"), "create", "project", "my-storefront", "--template", "storefront-packages", "--yes", "--no-install"], { cwd: sw });
  const SP = join(sw, "my-storefront");
  try {
    // the documented CLI commands (create package / create component) run for real inside the steps (op "run" in apply.json)
    const broken = [];
    applyLevelTo(ex, "storefront", SP, (name) => {
      const c = check(SP); if (c.errors !== 0 || c.warnings !== 0) broken.push(`${name}: ${c.errors} errors, ${c.warnings} warnings`);
      const v = preview(SP); if (v.shown.length) broken.push(`${name}: preview shows ${v.shown.length} errors — ${v.shown.slice(0, 2).join("; ")}`);
    });
    if (broken.length) throw new Error(`intermediate states must check clean and preview without errors — ${broken.join("; ")}`);
    // the workflow only adds: no step deletes a file
    const ops = JSON.parse(rd(join(ex, "storefront", "apply.json")));
    if (ops.some((o) => o.op === "remove")) throw new Error("a tutorial step deletes a file — the workflow must only add");
    const r = check(SP);
    const br = engine.build(SP, join(SP, "dist")); log(`build ${SP}\n${JSON.stringify(br)}`);
    step("examples: Build your storefront (14 steps, 4 packages) — every step checks clean and previews without errors, no step deletes a file, the result builds", r.errors === 0 && r.warnings === 0 && br?.ok === true && (br.bundles ?? []).length === 1,
      `${r.packages} packages, ${r.errors} errors, ${r.warnings} warnings; build ${br?.ok ? "ok" : "failed"}: ${(br?.packages ?? []).length} package artifacts, ${(br?.bundles ?? []).length} bundle, heps.lock`);
  } catch (e) { step("examples: own storefront", false, String(e.message)); }
}
// the Starter storefront (Luma design): what `create project --yes` and the preselected dialog answer create — every page
// checks clean, previews without a visible error and builds; the dialog offers exactly the decided options in the decided
// order; every shipped asset has a licence entry with a matching checksum
{
  const lw = mkdtempSync(join(tmpdir(), "heps-luma-starter-"));
  try {
    const cr = run("node", [join(root, "packages/cli/bin/heps.js"), "create", "project", "luma-shop", "--yes", "--no-install"], { cwd: lw });
    const LP = join(lw, "luma-shop");
    if (cr.status !== 0 || !existsSync(join(LP, "packages", "luma.storefront", "templates.yaml"))) throw new Error("create project --yes did not create the Starter storefront");
    const r = check(LP);
    const v = preview(LP);
    const br = engine.build(LP, join(LP, "dist")); log(`build ${LP}\n${JSON.stringify(br)}`);
    step("starter storefront: `create project --yes` creates it; it checks clean, previews without a visible error and builds", r.errors === 0 && r.warnings === 0 && v.pages >= 3 && v.shown.length === 0 && br.ok === true,
      `${r.packages} packages, ${r.errors} errors, ${r.warnings} warnings; preview: ${v.pages} pages, ${v.shown.length} visible errors; build ${br.ok ? "ok" : "failed"}`);
  } catch (e) { step("starter storefront", false, String(e.message)); }
  finally { rmSync(lw, { recursive: true, force: true }); }
  try {
    const h = JSON.parse(run("node", [join(root, "packages/cli/bin/heps.js"), "create", "--help", "--json"]).stdout);
    const fs_ = h.commands.find((c) => c.name === "create project").starters.find((s) => s.id === "full-storefront");
    const got = fs_.templates.map((t) => `${t.id}:${t.inDialog ? "dialog" : "flag"}${t.default ? ":default" : ""}`).join(" ");
    const want = "starter-storefront:dialog:default storefront-packages:dialog empty-storefront:flag";
    step("starter dialog: \"How would you like to start?\" offers Starter storefront (preselected) and Empty storefront, in this order", got === want, got);
  } catch (e) { step("starter dialog", false, String(e.message)); }
  try {
    const sf = join(root, "packages", "starters", "storefronts", "luma");
    const reg = JSON.parse(readFileSync(join(sf, "ASSET-LICENSES.json"), "utf8")).assets;
    const byFile = new Map(reg.map((a) => [a.file, a]));
    const shipped = walkAll(join(sf, "packages")).filter((f) => /[\\/]assets[\\/]/.test(f)).map((f) => relative(sf, f));
    const bad = [];
    for (const f of shipped) {
      const a = byFile.get(f);
      if (!a) { bad.push(`${f}: no licence entry`); continue; }
      if (!["Apache-2.0", "OSL-3.0"].includes(a.license)) bad.push(`${f}: licence ${a.license} not cleared`);
      if (createHash("sha256").update(readFileSync(join(sf, f))).digest("hex") !== a.sha256) bad.push(`${f}: checksum differs from the licence entry`);
    }
    for (const a of reg) if (!shipped.includes(a.file)) bad.push(`${a.file}: listed but not shipped`);
    for (const a of reg) if (!existsSync(join(sf, a.licenseText))) bad.push(`${a.file}: licence text ${a.licenseText} missing`);
    step("starter storefront assets: every shipped image and font has a cleared licence entry with a matching checksum", bad.length === 0, bad.length ? bad.join("; ") : `${shipped.length} assets (OSL-3.0 images, Apache-2.0 fonts)`);
  } catch (e) { step("starter storefront assets", false, String(e.message)); }
}
// release documentation: the published entry points describe the released state — version references in the docs equal
// the package versions (core: the version this repository builds the site with), every published package carries an npm
// README that links the developer site, and no page uses a retired dialog text
{
  try {
    const ver = (p) => JSON.parse(readFileSync(join(root, p), "utf8")).version;
    const want = { cli: ver("packages/cli/package.json"), starters: ver("packages/starters/package.json"), core: JSON.parse(readFileSync(join(root, "package.json"), "utf8")).dependencies["@trueinnovation/heps-core"] };
    const bad = [];
    for (const page of ["docs/get-started/introduction.md", "docs/get-started/installation.md"]) {
      const t = readFileSync(join(root, page), "utf8");
      for (const [k, v] of Object.entries(want)) {
        const found = [...t.matchAll(new RegExp(`heps-${k}[^\\n]*?(\\d+\\.\\d+\\.\\d+-preview\\.\\d+)`, "g"))].map((m) => m[1]);   // first version after the name, same line
        if (!found.length) bad.push(`${page}: no version of heps-${k}`);
        for (const x of found) if (x !== v) bad.push(`${page}: heps-${k} ${x} (released: ${v})`);
      }
    }
    for (const p of ["packages/cli", "packages/starters"]) {
      const files = JSON.parse(run("npm", ["pack", "--dry-run", "--json"], { cwd: join(root, p) }).stdout)[0].files.map((f) => f.path);
      if (!files.includes("README.md")) bad.push(`${p}: no README.md in the npm package`);
      else if (!linksDeveloperSite(readFileSync(join(root, p, "README.md"), "utf8"))) bad.push(`${p}/README.md: no link to the developer site`);
    }
    const retired = /Select a starter template|Storefront skeleton in packages|\bEmpty Storefront\b/;
    for (const f of walkAll(join(root, "docs")).filter((f) => /\.(md|mdx)$/.test(f) && !f.includes("_generated"))) {
      const m = readFileSync(f, "utf8").match(retired);
      if (m) bad.push(`${relative(root, f)}: retired dialog text "${m[0]}"`);
    }
    step("release documentation: version references equal the packages, npm READMEs link the developer site, no retired dialog texts", bad.length === 0,
      bad.length ? bad.slice(0, 8).join("; ") : `cli ${want.cli}, starters ${want.starters}, core ${want.core}`);
  } catch (e) { step("release documentation", false, String(e.message)); }
}
// the documented install path: the CLI and the starters packed from this repository, @trueinnovation/heps-core from the
// npm registry; the project is created with the packed CLI exactly like step 1, installed, then `npm run check` inside it
{
  const ip = mkdtempSync(join(tmpdir(), "heps-pack-")); const iw = mkdtempSync(join(tmpdir(), "heps-install-")); const cache = mkdtempSync(join(tmpdir(), "heps-npm-"));
  try {
    const env = { ...process.env, npm_config_cache: cache, CI: "1" };
    const tgz = ["packages/starters", "packages/cli"].map((d) => {
      const r = run("npm", ["pack", "--json", "--pack-destination", ip], { cwd: join(root, d), env });
      return join(ip, JSON.parse(r.stdout)[0].filename);
    });
    const cr = run("npx", ["--yes", ...tgz.flatMap((t) => ["--package", t]), "heps", "create", "project", "my-storefront", "--template", "storefront-packages", "--yes", "--no-install"], { cwd: iw, env });
    const pj = join(iw, "my-storefront");
    // installed with a lockfile: npm audit below reads exactly the tree the check ran with
    const inst = cr.status === 0 ? run("npm", ["install", "--no-audit", "--no-fund", ...tgz], { cwd: pj, env }) : { status: -1 };
    const ck = inst.status === 0 ? run("npm", ["run", "check"], { cwd: pj, env }) : { status: -1 };
    // the shipped dependencies as a developer installs them (no monorepo overrides, no workspace links): no known
    // vulnerability of severity moderate or higher
    const au = ck.status === 0 ? run("npm", ["audit", "--audit-level=moderate"], { cwd: pj, env }) : { status: -1 };
    step("install path: CLI and starters packed from this repository, core from the npm registry, project created as in step 1, installed, `npm run check` passes, `npm audit` finds nothing from moderate up",
      cr.status === 0 && inst.status === 0 && ck.status === 0 && au.status === 0,
      cr.status !== 0 ? "create failed — see .verify/verify.log" : inst.status !== 0 ? "npm install failed — see .verify/verify.log" : ck.status !== 0 ? "npm run check failed — see .verify/verify.log" : au.status !== 0 ? "npm audit found vulnerabilities in the installed project — see .verify/verify.log" : "create + install + check + audit ok");
  } catch (e) { step("install path", false, String(e.message)); }
  finally { for (const d of [ip, iw, cache]) rmSync(d, { recursive: true, force: true }); }
}
const lp = mkdtempSync(join(tmpdir(), "heps-luma-")); cpSync(join(ex, "luma"), join(lp, "packages"), { recursive: true });
mkdirSync(join(lp, ".heps"), { recursive: true }); if (existsSync(join(P, ".heps", "catalog.json"))) cpSync(join(P, ".heps", "catalog.json"), join(lp, ".heps", "catalog.json"));
const l = check(lp);
const lv = preview(lp);
step("examples: Luma reference project (4 packages) passes the engine check and its preview shows no error", l.errors === 0 && l.warnings === 0 && lv.shown.length === 0,
  `${l.packages} packages, ${l.errors} errors, ${l.warnings} warnings; preview: ${lv.pages} pages, ${lv.shown.length} visible errors${lv.shown.length ? " — " + lv.shown.slice(0, 3).join("; ") : ""}`);
// The dialog reference example (Editor dialogs, Dialog fields and parameters): fragments, objects, hub.* fragments and
// a dialog arrangement; it passes the engine check without errors or warnings.
{
  const dx = check(join(ex, "dialogs"));
  step("examples: dialog reference example (fragments, objects, hub.video / hub.playback, dialogs.yaml) passes the engine check", dx.errors === 0 && dx.warnings === 0,
    `${dx.errors} errors, ${dx.warnings} warnings${dx.out ? " — " + dx.out.split("\n").slice(0, 3).join("; ") : ""}`);
}
// The media example (Images, video and fonts): an image, a video and a web font below assets/; it passes the engine
// check and builds a delivery file that holds every media file.
{
  const mx = check(join(ex, "media"));
  const mp = mkdtempSync(join(tmpdir(), "heps-media-")); cpSync(join(ex, "media"), mp, { recursive: true });
  const mb = engine.build(mp, join(mp, "dist")); log(`build ${mp}\n${JSON.stringify(mb)}`);
  const zip = mb.ok ? execFileSync("unzip", ["-Z1", join(mp, "dist", "packages", "acme.media-1.0.0.zip")], { encoding: "utf8" }) : "";
  const all = ["assets/story.png", "assets/studio.mp4", "assets/fonts/opensans-400.woff2"].every((f) => zip.split("\n").includes(f));
  const mv = preview(join(ex, "media"));
  step("examples: media example (image, video, font) passes the engine check, previews without errors and builds with every media file", mx.errors === 0 && mx.warnings === 0 && mv.shown.length === 0 && mb.ok && all,
    `${mx.errors} errors, ${mx.warnings} warnings; preview: ${mv.pages} pages, ${mv.shown.length} visible errors; build ${mb.ok ? "ok" : "failed"}; media in the package ZIP: ${all ? "all" : "missing"}`);
  rmSync(mp, { recursive: true, force: true });
}
// The HUB components example (Use HUB components on your pages): one category template places Campaign Strip, Promo
// Banner, Category Cards, CMS Rich Content and Hot Sellers by catalog id; it passes the engine check, its preview shows
// each with its published parts and no error, and it builds.
{
  const fx = check(join(ex, "families"));
  const fp = mkdtempSync(join(tmpdir(), "heps-families-")); cpSync(join(ex, "families"), fp, { recursive: true });
  const fb = engine.build(fp, join(fp, "dist")); log(`build ${fp}\n${JSON.stringify(fb)}`);
  const fv = preview(join(ex, "families"));
  const out = mkdtempSync(join(tmpdir(), "heps-families-preview-")); engine.render(join(ex, "families"), out);
  const html = existsSync(join(out, "p", "gear", "index.html")) ? rd(join(out, "p", "gear", "index.html")) : "";
  const ids = ["exp.category.campaign-strip", "exp.category.promo-banner", "exp.category.cards", "exp.category.cms-rich-content", "exp.hot.sellers"];
  const placed = ids.filter((id) => html.includes(`data-prism-component="${id}"`));
  step("examples: HUB components example (five families on a category page) passes the engine check, previews each with its parts and no error, and builds",
    fx.errors === 0 && fx.warnings === 0 && fv.shown.length === 0 && fb.ok && placed.length === ids.length,
    `${fx.errors} errors, ${fx.warnings} warnings; preview: ${placed.length}/${ids.length} components, ${fv.shown.length} visible errors; build ${fb.ok ? "ok" : "failed"}`);
  rmSync(fp, { recursive: true, force: true }); rmSync(out, { recursive: true, force: true });
}
// The layout example (Layout examples): two home templates of one package — one third + two thirds with a nested
// 50/50 pair and a Studio-arrangeable region (studioStructure + reorder policy), and an alternative 50/50 home
// template; geometry is native CSS. It passes the engine check, previews both pages without errors and builds; the
// same layout with a width in the layout is rejected (E_UNKNOWN_FIELD: geometry belongs in CSS).
{
  const lx = check(join(ex, "layouts"));
  const lout = mkdtempSync(join(tmpdir(), "heps-layouts-preview-")); const lr = engine.render(join(ex, "layouts"), lout);
  const lpages = existsSync(join(lout, "p")) ? readdirSync(join(lout, "p")).sort() : [];
  const lerrors = lpages.flatMap((pg) => existsSync(join(lout, "p", pg, "index.html")) ? [...rd(join(lout, "p", pg, "index.html")).matchAll(/data-heps-error="([A-Z_]+)"/g)].map((m) => `${pg}: ${m[1]}`) : []);
  const lb = mkdtempSync(join(tmpdir(), "heps-layouts-")); cpSync(join(ex, "layouts"), lb, { recursive: true });
  const lbuild = engine.build(lb, join(lb, "dist")); log(`build ${lb}\n${JSON.stringify(lbuild)}`);
  const ln = mkdtempSync(join(tmpdir(), "heps-layouts-neg-")); cpSync(join(ex, "layouts"), ln, { recursive: true });
  const lyaml = join(ln, "packages", "acme.layouts", "layouts.yaml");
  writeFileSync(lyaml, rd(lyaml).replace("        - id: aside\n", "        - { id: aside, width: 33% }\n"));
  const lneg = check(ln);
  step("examples: layout example (two home templates: one third + two thirds with a nested 50/50, an alternative 50/50 template) passes the engine check, previews both pages without errors and builds; a width in the layout is rejected with E_UNKNOWN_FIELD",
    lx.errors === 0 && lx.warnings === 0 && lr.ok && lpages.join(",") === "home,home-halves" && lerrors.length === 0 && lbuild.ok && lneg.errors > 0 && /E_UNKNOWN_FIELD\b/.test(lneg.out),
    `${lx.errors} errors, ${lx.warnings} warnings; preview: ${lpages.join(", ") || "no page"}, ${lerrors.length} visible errors; build ${lbuild.ok ? "ok" : "failed"}; negative: ${lneg.errors} errors`);
  for (const d of [lout, lb, ln]) rmSync(d, { recursive: true, force: true });
}
// The layout freedom example (Layouts and grids — ten patterns): a 12-column grid, 2 : 7 : 3, six columns, a nested
// grid, subgrid, own breakpoints, named lines, full/wide/content width and an own product page with the protected
// purchase block; it passes the engine check, previews both pages without errors and builds.
{
  const fx2 = check(join(ex, "layout-freedom"));
  const fout = mkdtempSync(join(tmpdir(), "heps-freedom-preview-")); const fr = engine.render(join(ex, "layout-freedom"), fout);
  const fpages = existsSync(join(fout, "p")) ? readdirSync(join(fout, "p")).sort() : [];
  const ferrors = fpages.flatMap((pg) => existsSync(join(fout, "p", pg, "index.html")) ? [...rd(join(fout, "p", pg, "index.html")).matchAll(/data-heps-error="([A-Z_]+)"/g)].map((m) => `${pg}: ${m[1]}`) : []);
  const fbd = mkdtempSync(join(tmpdir(), "heps-freedom-")); cpSync(join(ex, "layout-freedom"), fbd, { recursive: true });
  const fbuild = engine.build(fbd, join(fbd, "dist")); log(`build ${fbd}\n${JSON.stringify(fbuild)}`);
  step("examples: layout freedom example (ten patterns, home and product page) passes the engine check, previews both pages without errors and builds",
    fx2.errors === 0 && fx2.warnings === 0 && fr.ok && fpages.join(",") === "freedom,product" && ferrors.length === 0 && fbuild.ok,
    `${fx2.errors} errors, ${fx2.warnings} warnings; preview: ${fpages.join(", ") || "no page"}, ${ferrors.length} visible errors; build ${fbuild.ok ? "ok" : "failed"}`);
  for (const d of [fout, fbd]) rmSync(d, { recursive: true, force: true });
}
// Expression paths in the examples must stay inside the public context (the engine does not check them).
const ALLOWED = /^(routes(\.(home|category|product))?|selectedProducts|category(\.(title|description))?|listing|product(\.(id|title|url|media|price(\.(amount|currency))?|comparePrice|colors|description))?|productSession|relatedProducts|checkout|cart)$/;
const badPaths = [];
for (const f of walkAll(ex).filter((f) => /\.ya?ml$/.test(f))) for (const m of rd(f).matchAll(/=context\.([A-Za-z_.]+)/g)) if (!ALLOWED.test(m[1].replace(/\.$/, ""))) badPaths.push(`${relative(root, f)}: context.${m[1]}`);
step("examples: expression paths stay inside the public context", badPaths.length === 0, badPaths.length ? badPaths.join("; ") : "all =context.… paths are fields of the contract context types");
rmSync(work, { recursive: true, force: true });

// 3b · heps connect / heps sync against a stand-in HUB on 127.0.0.1 (messages, exit codes, what is stored and uploaded)
{
  const t = run("node", ["--test", "--test-reporter=tap", join(root, "scripts/connect-sync.test.mjs")], { cwd: root });
  const m = /# pass (\d+)[\s\S]*# fail (\d+)/.exec(t.stdout ?? "");
  step("connect + sync: connection file, stored key, upload set, refusals and exit codes", t.status === 0, m ? `${m[1]} passed, ${m[2]} failed` : "see .verify/verify.log");
}

// 3b′ · heps package … and heps disconnect: the developer key as the login, --allow-live, the Marketplace plan → apply
{
  const t = run("node", ["--test", "--test-reporter=tap", join(root, "scripts/package-commands.test.mjs")], { cwd: root });
  const m = /# pass (\d+)[\s\S]*# fail (\d+)/.exec(t.stdout ?? "");
  step("package commands: status, install plan → apply, activate/deactivate with --allow-live, uninstall, disconnect", t.status === 0, m ? `${m[1]} passed, ${m[2]} failed` : "see .verify/verify.log");
}

// 3c · heps create component registers the component under the one existing `components:` key (inline or block list)
{
  const t = run("node", ["--test", "--test-reporter=tap", join(root, "scripts/create-component.test.mjs")], { cwd: root });
  const m = /# pass (\d+)[\s\S]*# fail (\d+)/.exec(t.stdout ?? "");
  step("create component: package.yaml keeps one components key for inline, empty, block and missing lists", t.status === 0, m ? `${m[1]} passed, ${m[2]} failed` : "see .verify/verify.log");
}

// 3d · the interactive component preview of heps dev (interface, live component, editor view, local origins only)
{
  const t = run("node", ["--test", "--test-reporter=tap", join(root, "scripts/dev-preview.test.mjs")], { cwd: root });
  const m = /# pass (\d+)[\s\S]*# fail (\d+)/.exec(t.stdout ?? "");
  step("dev preview: interface, one component with chosen values, editor view, local origins only", t.status === 0, m ? `${m[1]} passed, ${m[2]} failed` : "see .verify/verify.log");
}

// A link to the developer site: a parsed URL on its host and below its base path (not a substring anywhere in the text).
function linksDeveloperSite(text) {
  for (const m of text.matchAll(/https?:\/\/[^\s)<>"'\]]+/g)) {
    try { const u = new URL(m[0]); if (u.protocol === "https:" && u.hostname === "trueinnovation-labs.github.io" && u.pathname.startsWith("/heps-cli/")) return true; } catch { /* not a URL */ }
  }
  return false;
}
// 4 · search queries against the built local search index
const queries = [
  ["story-teaser", "/components/templates/story-teaser"],
  ["purchase", "/components/capabilities/product.purchase"],
  ["thumbs", "/design/responsive"],
  ["E_CSS_SCOPE", ["/reference/diagnostics", "/design/css-styling-guide"]],
  ["eligibility", "/develop/audiences-and-categories"],
  ["breakpoints", ["/design/responsive", "/design/themes", "/reference/files"]],
  ["instance", "/design/css-styling-guide"],
  ["layout", "/develop/create-layout"],
  ["tokens", "/design/design-tokens"],
  ["cart", ["/components/capabilities/cart.items", "/get-started/storefront/search-cart"]],
  ["confirmation", ["/components/capabilities/checkout.confirmation", "/get-started/storefront/checkout"]],
  ["reorder", "/develop/policies"],
];
try {
  const req = createRequire(join(root, "website", "package.json"));
  const lunr = req("lunr");
  const raw = JSON.parse(readFileSync(join(root, "website/build/search-index.json"), "utf8"));
  const miss = [];
  for (const [q, expect] of queries) {
    const hits = new Set();
    for (const part of raw) {
      const idx = lunr.Index.load(part.index);
      const docs = new Map(part.documents.map((d) => [String(d.i), d]));
      for (const term of q.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)) {
        const ranked = []; for (const r of idx.search(term)) { const d = docs.get(r.ref); const u = d?.u?.replace(/\/$/, "").split("#")[0]; if (u && !ranked.includes(u)) ranked.push(u); }
        for (const u of ranked.slice(0, 5)) hits.add(u);          // the expected page must be among the top 5 pages
      }
    }
    const exp = [].concat(expect); if (![...hits].some((u) => exp.includes(u))) miss.push(`${q} → ${exp.join(" | ")}`);
  }
  step("search queries", miss.length === 0, miss.length ? `not found: ${miss.join("; ")}` : `${queries.length} queries have their expected page among the top 5 results`);
} catch (e) { step("search queries", false, String(e.message)); }

// 5 · public-content check (sources, site HTML + search index, npm package contents)
// Names of private repositories are never written here: they are passed in HEPS_PRIVATE_TERMS (comma-separated; in CI
// from a repository secret).
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const privateTerms = new Set((process.env.HEPS_PRIVATE_TERMS ?? "").split(",").map((t) => t.trim()).filter(Boolean));
const patterns = [
  ...(privateTerms.size ? [["private repository or term", new RegExp(`(?<![A-Za-z0-9])(?:${[...privateTerms].map(esc).join("|")})(?![A-Za-z0-9])`, "i")]] : []),
  ["internal path", /\/Users\/[A-Za-z]|\/private\/tmp|docs\/heps-2\.0|Komponentenentwicklung/],
  ["internal decision id", /\b(?:IMP|SA|PD|AC|SB|FD|RI|NL|INIT|DX|LX|CC|SF)\d*-[A-Z]?\d+\b|\bQG[1-4]\b|\bprototype 0\d\b|\bstation S\d\b|\(S\d\)/],
  ["ticket reference", /(?:^|[\s(\[])#[45]\d{2}\b/],
  ["prototype working note", /\btask [A-F]\d?\b|\bTask [A-F]\d?\b|\bstep 0\d\b/],
  ["e-mail address", /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z]{2,}/],
  ["token", /gh[pousr]_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}/],
];
const files = new Set();
const ls = run("git", ["ls-files", "--cached", "--others", "--exclude-standard"], { cwd: root });
for (const f of ls.stdout.split("\n").filter(Boolean)) files.add(join(root, f));
const walk = (d) => { if (!existsSync(d)) return; for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : /\.(html|json)$/.test(p) && !p.includes("/assets/") && files.add(p); } };
walk(join(root, "website/build"));
const dl = join(root, "website/static/downloads");
if (existsSync(dl)) for (const z of readdirSync(dl).filter((f) => f.endsWith(".zip"))) {
  const t = mkdtempSync(join(tmpdir(), "heps-dl-")); run("unzip", ["-q", join(dl, z), "-d", t]);
  const walkZ = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walkZ(p) : files.add(p); } }; walkZ(t);
}
for (const pkg of ["packages/cli", "packages/starters"]) {
  const r = run("npm", ["pack", "--dry-run", "--json"], { cwd: join(root, pkg) });
  try { for (const f of JSON.parse(r.stdout)[0].files) files.add(join(root, pkg, f.path)); } catch { step(`npm pack ${pkg}`, false, "could not list package contents"); }
}
const findings = [];
for (const f of files) {
  if (!existsSync(f) || statSync(f).isDirectory() || f.endsWith("package-lock.json") || f.includes("/.verify/") || f.endsWith("scripts/verify.mjs")) continue;
  if (/\.(png|jpe?g|gif|webp|ico|woff2?|ttf|zip|tgz)$/i.test(f)) continue;   // binary files: no text to scan
  const text = readFileSync(f, "utf8");
  for (const [name, re] of patterns) {
    if (name === "ticket reference" && f.endsWith(".css")) continue;
    const m = text.match(re);
    if (m) findings.push(`${relative(root, f)}: ${name} (“${m[0].trim().slice(0, 40)}”)`);
  }
}
step("public-content check", findings.length === 0, findings.length ? findings.slice(0, 15).join("; ") : `${files.size} files scanned (sources, site HTML/search index, npm pack contents)`);
finish();

function finish() {
  const failed = results.filter((r) => !r.ok);
  console.log(`\n${failed.length ? "✗ verify failed" : "✓ verify passed"} — ${results.length - failed.length}/${results.length} steps. Full log (local paths): .verify/verify.log`);
  process.exit(failed.length ? 1 : 0);
}
