// Prototype only (no registry yet): packs @heps/cli and @heps/starters from THIS repository as local archives into
// HEPS_PROTOTYPE_HOME (default ~/.heps-prototype), next to the @heps/core archive provided by the HUB prototype setup.
// The CLI archive bundles @clack/prompts and declares @heps/core and @heps/starters by range (^0.9.0), like ^1.x later.
// Usage: npm run prototype:pack            (needs heps-core-0.9.0.tgz in HEPS_PROTOTYPE_HOME; internet once for @clack/prompts)
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export function packPrototype(home = process.env.HEPS_PROTOTYPE_HOME || join(homedir(), ".heps-prototype"), quiet = false) {
  const say = (s) => { if (!quiet) console.log(s); };
  const npm = (args, cwd) => {
    const r = spawnSync("npm", args, { cwd, encoding: "utf8" });
    if (r.status !== 0) throw new Error(`npm ${args.join(" ")} failed: ${(r.stderr || r.stdout || "").trim().split("\n").pop()}`);
    return r.stdout.trim();
  };
  const v = JSON.parse(readFileSync(join(root, "packages/cli/package.json"), "utf8")).version;
  const core = join(home, `heps-core-${v}.tgz`);
  if (!existsSync(core)) throw new Error(`heps-core-${v}.tgz not found in ${home} — it comes with the HUB prototype setup`);
  npm(["pack", "--silent", "--pack-destination", home, join(root, "packages/starters")], root);
  say(`✓ ${join(home, `heps-starters-${v}.tgz`)}`);
  const build = mkdtempSync(join(tmpdir(), "heps-pack-"));
  try {
    cpSync(join(root, "packages/cli"), build, { recursive: true });
    npm(["install", "--silent", "--no-audit", "--no-fund", "--no-save", core, join(home, `heps-starters-${v}.tgz`), "@clack/prompts@^0.9.1"], build);
    const file = npm(["pack", "--silent"], build).split("\n").pop();
    // the packed manifest declares core and starters by range, never by the local build path
    const x = join(build, "x"); spawnSync("mkdir", ["-p", x]);
    spawnSync("tar", ["xzf", join(build, file), "-C", x]);
    const pj = join(x, "package", "package.json"); const p = JSON.parse(readFileSync(pj, "utf8"));
    p.dependencies["@heps/core"] = `^${v}`; p.dependencies["@heps/starters"] = `^${v}`;
    writeFileSync(pj, JSON.stringify(p, null, 2) + "\n");
    const r = spawnSync("tar", ["czf", join(home, `heps-cli-${v}.tgz`), "-C", x, "package"]);
    if (r.status !== 0) throw new Error("packing the CLI archive failed");
    say(`✓ ${join(home, `heps-cli-${v}.tgz`)}  (bundles @clack/prompts; requires @heps/core ^${v}, @heps/starters ^${v})`);
  } finally {
    rmSync(build, { recursive: true, force: true });
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try { packPrototype(); } catch (e) { console.error(`✗ ${e.message}`); process.exit(2); }
}
