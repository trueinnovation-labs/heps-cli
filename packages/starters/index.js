// PREVIEW. Read-only access to the starter data of this package: starters, page building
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
/** A ready-made storefront (`storefronts/<id>/`): every file as a Buffer (images and fonts are binary), keyed by its
 *  path relative to the storefront folder. The CLI writes them unchanged into the new project. */
export const storefront = (id) => {
  const dir = join(root, "storefronts", id);
  const files = {};
  const walk = (rel) => { for (const f of readdirSync(join(dir, rel))) { const r = rel ? `${rel}/${f}` : f; statSync(join(dir, r)).isDirectory() ? walk(r) : (files[r] = readFileSync(join(dir, r))); } };
  walk("");
  return files;
};
/** Start contents for `heps create package` (one package format; the content is only a starting point, not a type). */
export const PACKAGE_CONTENTS = { empty: "package.yaml only", design: "a theme: theme.yaml + styles/theme.css with design tokens", layouts: "layouts.yaml with one example layout", components: "ready for components — add them with heps create component" };
export const packageTemplate = (content) => {
  const dir = join(root, "templates", "packages", content);
  const files = {};
  const walk = (rel) => { for (const f of readdirSync(join(dir, rel))) { const r = rel ? `${rel}/${f}` : f; statSync(join(dir, r)).isDirectory() ? walk(r) : (files[r] = readFileSync(join(dir, r), "utf8")); } };
  walk("");
  return files;
};
/** The component development templates: id + the first comment line of their component.yaml as description. */
export const componentTemplates = () => readdirSync(join(root, "templates", "components")).sort().map((id) => {
  const first = readFileSync(join(root, "templates", "components", id, "component.yaml"), "utf8").split("\n")[0].replace(/^#\s*/, "");
  return { id, description: first.replace(/__NAME__/g, id) };
});
export const componentTemplate = (id) => {
  const dir = join(root, "templates", "components", id);
  const files = {};
  const walk = (rel) => { for (const f of readdirSync(join(dir, rel))) { const r = rel ? `${rel}/${f}` : f; statSync(join(dir, r)).isDirectory() ? walk(r) : (files[r] = readFileSync(join(dir, r), "utf8")); } };
  walk("");
  return files;
};
