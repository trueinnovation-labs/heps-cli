// PROTOTYPE. Read-only access to the starter data of this package: starters, page building
// blocks and component development templates. The CLI assembles projects from it; nothing here runs inside a project.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL(".", import.meta.url));   // works with spaces in paths
const json = (p) => JSON.parse(readFileSync(join(root, p), "utf8"));
const pkg = json("package.json");
export const version = pkg.version;
export const contract = pkg.hepsContract.produces;
export const starters = () => readdirSync(join(root, "starters")).sort().map((d) => ({ dir: join(root, "starters", d), ...json(`starters/${d}/starter.json`) }));
export const page = (surface) => json(`pages/${surface}.json`);
export const examplesDir = () => join(root, "templates", "examples");
export const componentTemplate = (id) => {
  const dir = join(root, "templates", "components", id);
  const files = {};
  const walk = (rel) => { for (const f of readdirSync(join(dir, rel))) { const r = rel ? `${rel}/${f}` : f; statSync(join(dir, r)).isDirectory() ? walk(r) : (files[r] = readFileSync(join(dir, r), "utf8")); } };
  walk("");
  return files;
};
