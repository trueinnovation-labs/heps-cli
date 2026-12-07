// npm run verify — the one local, reproducible validation of this repository (until the packages are distributable).
// Steps: prerequisites → site build (incl. broken links/anchors) → documentation examples against the prototype checker
// (asserting 0 errors, and E_CSS_SCOPE for the negative example) → search queries → public-content check.
// Full log: .verify/verify.log (contains local paths — keep it out of public places). Console: redacted summary.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFileSync, cpSync, realpathSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { packPrototype } from "./prototype-pack.mjs";
import { homedir, tmpdir } from "node:os";
import { join, relative } from "node:path";
import { createRequire } from "node:module";
import { applyLevel as applyLevelTo } from "./lib/levels.mjs";

const root = new URL("..", import.meta.url).pathname;
const home = process.env.HEPS_PROTOTYPE_HOME || join(homedir(), ".heps-prototype");
const checker = process.env.HEPS_PRISM_CHECKER;
mkdirSync(join(root, ".verify"), { recursive: true });
const logFile = join(root, ".verify", "verify.log");
writeFileSync(logFile, `verify ${new Date().toISOString()}\n`);
const log = (s) => appendFileSync(logFile, s + "\n");
const tmpReal = realpathSync(tmpdir());
const redact = (s) => String(s).split(checker || "\u0000").join("$HEPS_PRISM_CHECKER").split(tmpReal).join("$TMP").split(tmpdir()).join("$TMP").split(homedir()).join("~").split("/private$TMP").join("$TMP");
const results = [];
const step = (name, ok, detail = "") => { results.push({ name, ok, detail }); log(`${ok ? "PASS" : "FAIL"} ${name} ${detail}`); console.log(`${ok ? "✓" : "✗"} ${name}${detail ? " — " + redact(detail) : ""}`); };
const run = (cmd, args, opts = {}) => { const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, ...opts }); log(`$ ${cmd} ${args.join(" ")}\n${r.stdout ?? ""}${r.stderr ?? ""}`); return r; };
const sha = (f) => createHash("sha256").update(readFileSync(f)).digest("hex").slice(0, 16);

// 1 · prerequisites
const node = Number(process.versions.node.split(".")[0]);
const archives = ["heps-cli-0.9.0.tgz", "heps-core-0.9.0.tgz", "heps-starters-0.9.0.tgz"].map((f) => join(home, f));
const missing = archives.filter((f) => !existsSync(f));
const py = run("python3", ["--version"]);
const pre = node >= 22 && !missing.length && checker && existsSync(join(checker, "werkzeuge", "build.py")) && py.status === 0;
step("prerequisites", !!pre, pre
  ? `node ${process.versions.node}, ${py.stdout.trim()}, archives ${archives.map((f) => `${f.split("/").pop()}#${sha(f)}`).join(" ")}`
  : `need Node ≥ 22 (have ${process.versions.node}); HEPS_PROTOTYPE_HOME with ${missing.map((f) => f.split("/").pop()).join(", ") || "the archives"}; HEPS_PRISM_CHECKER = folder of the prototype checker (werkzeuge/build.py); python3`);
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
const c = run("node", [join(root, "packages/cli/bin/heps.js"), "create", "project", "my-shop", "--yes", "--no-install"], { cwd: work, env: { ...process.env, HEPS_PROTOTYPE_HOME: home } });
const P = join(work, "my-shop");
const rd = (f) => readFileSync(f, "utf8");
const walkAll = (d, acc = []) => { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walkAll(p, acc) : acc.push(p); } return acc; };
// The examples are checked with the same prototype tools as `heps check` (they normalize component folders and map the two
// earlier checker names): HEPS_PROTOTYPE_TOOLS, or the tools folder next to the checker.
const toolsDir = process.env.HEPS_PROTOTYPE_TOOLS || (checker ? join(checker, "..", "..", "06-integrated", "werkzeuge") : "");
const check = (dir) => {
  const o = run("python3", [join(toolsDir, "prism_dev.py"), "check", dir]);
  const out = (o.stdout ?? "") + (o.stderr ?? "");
  let r = null; try { r = JSON.parse((o.stdout || "").trim().split("\n").pop()); } catch { /* reported below */ }
  const d = r?.diagnostics ?? [];
  return { out, packages: r?.packages?.length ?? 0, errors: r ? d.filter((x) => x.level === "error").length : -1, warnings: r ? d.filter((x) => x.level === "warning").length : -1 };
};
// The preview of an authored page never fills an input from `examples` and shows every authoring error visibly
// (missing or unknown input, unsupported expression, unknown reference …). The examples must render without any.
const preview = (dir) => {
  const out = mkdtempSync(join(tmpdir(), "heps-preview-"));
  const rr = run("python3", [join(toolsDir, "prism_dev.py"), "render", dir, out]);
  const pages = existsSync(join(out, "p")) ? readdirSync(join(out, "p")) : [];
  const shown = [];
  if (rr.status !== 0 || !pages.length) shown.push(`render failed or produced no page (exit ${rr.status}, ${pages.length} pages)`);
  for (const pg of pages) {
    const f = join(out, "p", pg, "index.html");
    if (!existsSync(f)) continue;
    for (const m of rd(f).matchAll(/data-heps-error="([A-Z_]+)"[^>]*>(?:<strong>[^<]*<\/strong>)?([^<]*)/g)) shown.push(`${pg}: ${m[1]}${m[2].trim().slice(0, 90)}`);
  }
  rmSync(out, { recursive: true, force: true });
  return { pages: pages.length, shown };
};
if (c.status === 0 && existsSync(join(P, "templates.yaml"))) {
  for (const level of ["level-1", "level-2", "level-3"]) {
    try {
      applyLevelTo(ex, level, P);
      const r = check(P);
      const v = preview(P);
      step(`examples: ${level} complete state passes the prototype check and its preview shows no error`, r.errors === 0 && r.warnings === 0 && v.shown.length === 0,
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
  run("node", [join(root, "packages/cli/bin/heps.js"), "create", "project", "my-storefront", "--template", "storefront-packages", "--yes", "--no-install"], { cwd: sw, env: { ...process.env, HEPS_PROTOTYPE_HOME: home } });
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
    const b = run("python3", [join(toolsDir, "prism_dev.py"), "build", SP, join(SP, "dist")]);
    let br = null; try { br = JSON.parse((b.stdout || "").trim().split("\n").pop()); } catch { /* reported below */ }
    step("examples: Build your storefront (9 steps, 4 packages) — every step checks clean and previews without errors, no step deletes a file, the result builds", r.errors === 0 && r.warnings === 0 && br?.ok === true && (br.bundles ?? []).length === 1,
      `${r.packages} packages, ${r.errors} errors, ${r.warnings} warnings; build ${br?.ok ? "ok" : "failed"}: ${(br?.packages ?? []).length} package artifacts, ${(br?.bundles ?? []).length} bundle, heps.lock`);
  } catch (e) { step("examples: own storefront", false, String(e.message)); }
}
// the documented install path (Before you start + step 1): archives packed from this repository, the project created
// with npx --offline exactly like step 1 and installed, then `npm run check` inside it
{
  const ih = mkdtempSync(join(tmpdir(), "heps-home-")); const iw = mkdtempSync(join(tmpdir(), "heps-install-")); const cache = mkdtempSync(join(tmpdir(), "heps-npm-"));
  try {
    cpSync(join(home, "heps-core-0.9.0.tgz"), join(ih, "heps-core-0.9.0.tgz"));
    packPrototype(ih, true);
    const env = { ...process.env, HEPS_PROTOTYPE_HOME: ih, HEPS_PROTOTYPE_TOOLS: toolsDir, npm_config_cache: cache };
    const a = (f) => join(ih, f);
    const cr = run("npx", ["--yes", "--offline", "--package", a("heps-cli-0.9.0.tgz"), "--package", a("heps-core-0.9.0.tgz"), "--package", a("heps-starters-0.9.0.tgz"),
      "heps", "create", "project", "my-storefront", "--template", "storefront-packages", "--yes"], { cwd: iw, env });
    const ck = cr.status === 0 ? run("npm", ["run", "check"], { cwd: join(iw, "my-storefront"), env }) : { status: -1 };
    step("install path: archives packed from this repository, project created and installed offline as in step 1, `npm run check` passes",
      cr.status === 0 && ck.status === 0, cr.status !== 0 ? "create failed — see .verify/verify.log" : ck.status !== 0 ? "npm run check failed — see .verify/verify.log" : "create + install + check ok");
  } catch (e) { step("install path", false, String(e.message)); }
  finally { for (const d of [ih, iw, cache]) rmSync(d, { recursive: true, force: true }); }
}
const lp = mkdtempSync(join(tmpdir(), "heps-luma-")); cpSync(join(ex, "luma"), join(lp, "packages"), { recursive: true });
mkdirSync(join(lp, ".heps"), { recursive: true }); if (existsSync(join(P, ".heps", "catalog.json"))) cpSync(join(P, ".heps", "catalog.json"), join(lp, ".heps", "catalog.json"));
const l = check(lp);
const lv = preview(lp);
step("examples: Luma reference project (4 packages) passes the prototype check and its preview shows no error", l.errors === 0 && l.warnings === 0 && lv.shown.length === 0,
  `${l.packages} packages, ${l.errors} errors, ${l.warnings} warnings; preview: ${lv.pages} pages, ${lv.shown.length} visible errors${lv.shown.length ? " — " + lv.shown.slice(0, 3).join("; ") : ""}`);
// Expression paths in the examples must stay inside the public context (the prototype checker does not check them).
const ALLOWED = /^(routes(\.(home|category|product))?|selectedProducts|category(\.(title|description))?|listing|product(\.(id|title|url|media|price(\.(amount|currency))?|comparePrice|colors|description))?|productSession|relatedProducts|checkout)$/;
const badPaths = [];
for (const f of walkAll(ex).filter((f) => /\.ya?ml$/.test(f))) for (const m of rd(f).matchAll(/=context\.([A-Za-z_.]+)/g)) if (!ALLOWED.test(m[1].replace(/\.$/, ""))) badPaths.push(`${relative(root, f)}: context.${m[1]}`);
step("examples: expression paths stay inside the public context", badPaths.length === 0, badPaths.length ? badPaths.join("; ") : "all =context.… paths are fields of the contract context types");
rmSync(work, { recursive: true, force: true });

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
// Names of the private repositories are never written here: they are derived from the checker folder's repository
// (HEPS_PRISM_CHECKER lives inside it); further private terms can be passed locally in HEPS_PRIVATE_TERMS (comma-separated).
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const privateTerms = new Set((process.env.HEPS_PRIVATE_TERMS ?? "").split(",").map((t) => t.trim()).filter(Boolean));
if (checker) {
  const top = run("git", ["-C", checker, "rev-parse", "--show-toplevel"]).stdout?.trim();
  if (top) privateTerms.add(top.split("/").pop());
  const url = run("git", ["-C", checker, "remote", "get-url", "origin"]).stdout?.trim();
  if (url) privateTerms.add(url.split("/").pop().replace(/\.git$/, ""));
}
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
  if (!existsSync(f) || f.endsWith("package-lock.json") || f.includes("/.verify/") || f.endsWith("scripts/verify.mjs")) continue;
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
