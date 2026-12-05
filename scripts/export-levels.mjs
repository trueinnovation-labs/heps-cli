// Builds the downloadable example states from the documented example files (no separate copy is maintained):
// my-shop after Level 1, 2 and 3 (a fresh Full Storefront project + the level files), and the Luma reference project.
// Output: website/static/downloads/*.zip (git-ignored). Needs the prototype archives (HEPS_PROTOTYPE_HOME) and `zip`.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { applyLevel } from "./lib/levels.mjs";

const root = new URL("..", import.meta.url).pathname;
const ex = join(root, "docs", "_examples");
const out = join(root, "website", "static", "downloads");
const home = process.env.HEPS_PROTOTYPE_HOME || join(homedir(), ".heps-prototype");
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
const zip = (cwd, name, dir) => { const r = spawnSync("zip", ["-qr", join(out, name), dir], { cwd }); if (r.status !== 0) throw new Error(`zip ${name} failed`); };

const work = mkdtempSync(join(tmpdir(), "heps-export-"));
const c = spawnSync("node", [join(root, "packages/cli/bin/heps.js"), "create", "project", "my-shop", "--yes", "--no-install"], { cwd: work, env: { ...process.env, HEPS_PROTOTYPE_HOME: home }, encoding: "utf8" });
if (c.status !== 0 || !existsSync(join(work, "my-shop", "templates.yaml"))) {
  console.warn("! example downloads skipped: the prototype archives are not available (HEPS_PROTOTYPE_HOME)");
  process.exit(0);
}
const P = join(work, "my-shop");
{                                                             // the prototype package.json points to local archive paths:
  const pj = JSON.parse(readFileSync(join(P, "package.json"), "utf8"));   // ship the published form instead (version ranges)
  for (const k of Object.keys(pj.devDependencies ?? {})) if (k.startsWith("@heps/")) pj.devDependencies[k] = "^0.9.0";
  delete pj.overrides;
  writeFileSync(join(P, "package.json"), JSON.stringify(pj, null, 2) + "\n");
  const rd = join(P, "README.md");                                          // the README must describe the shipped package.json
  if (existsSync(rd)) writeFileSync(rd, readFileSync(rd, "utf8").replace(/The packages come from local archives[^\n]*/, "The tool versions are listed in `package.json` (`^0.9.0`); `npm install` needs the published tools, which follow later. Everything else is a real npm project."));
}
const cat = join(P, ".heps", "catalog.json");                 // keep the catalog data, drop the prototype build note
if (existsSync(cat)) { const j = JSON.parse(readFileSync(cat, "utf8")); delete j.note; writeFileSync(cat, JSON.stringify(j, null, 2) + "\n"); }
zip(work, "my-shop-start.zip", "my-shop");
for (const [i, level] of ["level-1", "level-2", "level-3"].entries()) { applyLevel(ex, level, P); zip(work, `my-shop-level-${i + 1}.zip`, "my-shop"); }
// the end-to-end storefront (4 packages): a fresh "Storefront in packages" project + the storefront example files
const sw = mkdtempSync(join(tmpdir(), "heps-sf-"));
spawnSync("node", [join(root, "packages/cli/bin/heps.js"), "create", "project", "my-storefront", "--template", "storefront-packages", "--yes", "--no-install"], { cwd: sw, env: { ...process.env, HEPS_PROTOTYPE_HOME: home }, encoding: "utf8" });
const SP = join(sw, "my-storefront");
if (existsSync(join(SP, "package.json"))) {
  const pj = JSON.parse(readFileSync(join(SP, "package.json"), "utf8"));
  for (const k of Object.keys(pj.devDependencies ?? {})) if (k.startsWith("@heps/")) pj.devDependencies[k] = "^0.9.0";
  delete pj.overrides; writeFileSync(join(SP, "package.json"), JSON.stringify(pj, null, 2) + "\n");
  const srd = join(SP, "README.md");
  if (existsSync(srd)) writeFileSync(srd, readFileSync(srd, "utf8").replace(/The packages come from local archives[^\n]*/, "The tool versions are listed in `package.json` (`^0.9.0`); `npm install` needs the published tools, which follow later. Everything else is a real npm project."));
  const sc = join(SP, ".heps", "catalog.json"); if (existsSync(sc)) { const j = JSON.parse(readFileSync(sc, "utf8")); delete j.note; writeFileSync(sc, JSON.stringify(j, null, 2) + "\n"); }
  zip(sw, "my-storefront-start.zip", "my-storefront");
  // per step: the complete content of every file the step creates or changes, for the tutorial pages
  const snap = join(root, "docs", "_generated", "storefront"); rmSync(snap, { recursive: true, force: true });
  const changedLines = (a, b) => {               // line numbers (1-based) of b that are not in an LCS with a
    const x = a.split("\n"), y = b.split("\n"), n = x.length, m = y.length;
    const L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = x[i] === y[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const out = []; let i = 0, j = 0;
    while (j < m) { if (i < n && x[i] === y[j]) { i++; j++; } else if (i < n && L[i + 1][j] >= L[i][j + 1]) i++; else { if (y[j] !== "" || j < m - 1) out.push(j + 1); j++; } }
    return out;
  };
  applyLevel(ex, "storefront", SP, (step, touched) => {
    const index = [];
    for (const t of touched) {
      const entry = { file: t.file, removed: t.removed, existed: t.before !== null };
      if (!t.removed) {
        const dst = join(snap, step, t.file); mkdirSync(join(dst, ".."), { recursive: true }); cpSync(join(SP, t.file), dst);
        if (t.before) {
          const now = readFileSync(join(SP, t.file), "utf8");
          entry.changed = changedLines(t.before, now);
          entry.replaced = changedLines(now, t.before).length;   // lines of the old state that are gone (should be 0 or deliberate)
        }
      }
      index.push(entry);
    }
    mkdirSync(join(snap, step), { recursive: true }); writeFileSync(join(snap, step, "index.json"), JSON.stringify(index, null, 2) + "\n");
  });
  zip(sw, "my-storefront-complete.zip", "my-storefront");
}
rmSync(sw, { recursive: true, force: true });
const lw = mkdtempSync(join(tmpdir(), "heps-luma-")); cpSync(join(ex, "luma"), join(lw, "luma"), { recursive: true });
zip(lw, "luma-reference.zip", "luma");
rmSync(work, { recursive: true, force: true }); rmSync(lw, { recursive: true, force: true });
console.log("✓ example downloads → website/static/downloads/ (my-shop start, levels 1–3, my-storefront start and complete, Luma reference)");
