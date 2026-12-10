// PREVIEW — assembles a project from the data of @trueinnovation/heps-starters.
// Starters decide the INITIAL CONTENT only; every written file is an ordinary, editable file of ONE Prism package in the
// accepted format: one file per concern, explicit references, stylesheets by direct path,
// tokens on :scope, package-namespaced custom properties (R2). No v2 constructs.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import * as S from "@trueinnovation/heps-starters";
import { catalog } from "@trueinnovation/heps-core/contract";

export const SURFACE_ORDER = ["experience-landing", "home", "category", "product-detail", "cart", "checkout", "search"];
export const pageLabel = (s) => S.page(s).label;
export const starterList = () => S.starters().sort((a, b) => a.order - b.order);
export const startersInfo = () => ({ package: "@trueinnovation/heps-starters", version: S.version, contract: S.contract });

// ---------------------------------------------------------------- a tiny YAML writer (block style, readable output)
const q = (s) => (typeof s === "string" && (/^[=*&!%@`#|>?:,\[\]{}-]|: | #|^\s|\s$|^(true|false|null|yes|no|~)$|^[0-9.]+$/i.test(s) || s === "") ? JSON.stringify(s) : String(s));
const isScalar = (x) => x === null || typeof x !== "object";
function yaml(v, ind = "") {
  if (Array.isArray(v)) return v.map((x) => isScalar(x) ? `${ind}- ${q(x)}` : `${ind}- ${yaml(x, ind + "  ").trimStart()}`).join("\n");
  return Object.entries(v).map(([k, x]) => {
    if (isScalar(x)) return `${ind}${k}: ${q(x)}`;
    if (Array.isArray(x) && x.length === 0) return `${ind}${k}: []`;
    if (Array.isArray(x) && x.every(isScalar)) return `${ind}${k}: [${x.map(q).join(", ")}]`;
    if (!Array.isArray(x) && Object.keys(x).length && Object.values(x).every(isScalar) && Object.keys(x).length <= 4)
      return `${ind}${k}: { ${Object.entries(x).map(([a, b]) => `${a}: ${q(b)}`).join(", ")} }`;
    return `${ind}${k}:\n${yaml(x, ind + "  ")}`;
  }).join("\n");
}
const comment = (text) => text.split("\n").map((l) => `# ${l}`).join("\n") + "\n";

function readTree(dir, rel = "", out = {}) {
  let entries = [];
  try { entries = readdirSync(join(dir, rel)); } catch { return out; }
  for (const f of entries) {
    const r = rel ? `${rel}/${f}` : f;
    statSync(join(dir, r)).isDirectory() ? readTree(dir, r, out) : (out[r] = readFileSync(join(dir, r), "utf8"));
  }
  return out;
}

const EDITABLE = ["image", "imageAlt", "title", "text", "link", "linkLabel", "showLink", "styleVariant"];

/** Assemble all project files in memory (the caller writes them in ONE step). */
/** A component template's component.yaml as a component file: stylesheet path inside the component folder. The editor
 *  dialog is an entry of the package's dialogs.yaml, never named in the component. */
export function componentFile(text, from, name) {
  return text.replace(new RegExp(`^${from}:`, "m"), `${name}:`).replaceAll(`styles: [styles/${from}.css]`, `styles: [components/${name}/${name}.css]`);
}

/** Project files every template writes at the project root (the same for all starters). */
function projectFiles(name, versions) {
  return {
    "package.json": JSON.stringify({
      name, private: true, type: "module",
      scripts: { dev: "heps dev", check: "heps check", build: "heps build", sync: "heps sync" },
      // only the CLI, from the npm registry; it depends on @trueinnovation/heps-core and @trueinnovation/heps-starters,
      // which npm resolves itself; the lockfile pins all three
      devDependencies: { "@trueinnovation/heps-cli": `^${versions.cli}` },
      engines: { node: ">=22" },
    }, null, 2) + "\n",
    ".heps/catalog.json": JSON.stringify(catalog, null, 2) + "\n",
    ".vscode/extensions.json": JSON.stringify({ recommendations: ["redhat.vscode-yaml"] }, null, 2) + "\n",
    // no foreign schemas from SchemaStore (e.g. pnpm or Mason for "package.yaml") — they report false errors in valid HEPS files
    ".vscode/settings.json": JSON.stringify({ "yaml.schemaStore.enable": false }, null, 2) + "\n",
    ".gitignore": "node_modules/\ndist/\n",
  };
}

export function generateProject({ name, starter, template, pages, lang, contract, versions }) {
  // A ready-made storefront (template.source): its packages are written unchanged; only the project files are added.
  if (template.source) {
    const f = projectFiles(name, versions);
    for (const [rel, buf] of Object.entries(S.storefront(template.source)))
      f[rel] = rel === "README.md" ? buf.toString("utf8").replaceAll("__NAME__", name) : buf;
    if (lang !== "en") f["packages/luma.storefront/locales.yaml"] = `# Default storefront language. Labels stay English plain text; translations are keyed by the English text.\ndefault: ${lang}\n`;
    return Object.fromEntries(Object.entries(f).sort(([a], [b]) => a.localeCompare(b)));
  }
  // "Storefront in packages": the package lives in packages/<vendor>.storefront; project files stay at the root.
  // A package id is always <namespace>.<name> (my-storefront → my.storefront, shop → shop.storefront).
  const packed = template.layout === "packages";
  const pkgId = name.includes("-") ? name.replace("-", ".") : `${name}.storefront`;
  const ns = pkgId.split(".")[0];                  // package namespace for custom properties (R2): --<vendor>-…
  const sub = (t) => t.replaceAll("__PACKAGE__", ns);
  // the skeleton (tutorial start, prototype) brings no theme: the design gets its own package, nothing is replaced later
  const skeleton = packed && template.skeleton === true;
  const lpid = `${ns}.layouts`;                    // skeleton: every layout lives in the layout package from the start

  const f = {};
  const sitePages = pages;   // already in the template's order

  Object.assign(f, projectFiles(name, versions));

  f["package.yaml"] = comment(`The package manifest. A project starts with one package; larger projects add packages in packages/<id>/.\nIts id is also the namespace of your CSS custom properties (--${ns}-…).\nCreated from: ${starter.label} · ${template.label} (@trueinnovation/heps-starters ${versions.starters}).`)
    + yaml({ id: pkgId, version: "0.1.0", contract, ...(template.shell ? { defaultShell: "shell" } : {}) })
    + (skeleton ? `\n# The packages this one uses. Add each one deliberately when your pages start using it.\nrequires:\n  - { id: ${lpid}, version: "^0.1" }\n` : "\nrequires: []\n")
    + "\n# Your components: one folder each, listed here explicitly (the only place a component file is registered).\ncomponents:\n  - components/story-teaser/component.yaml\n";
  if (lang !== "en") f["locales.yaml"] = `# Default storefront language. Labels stay English plain text; translations are keyed by the English text.\ndefault: ${lang}\n`;

  if (!skeleton) for (const [rel, text] of Object.entries(readTree(join(starter.dir, "files")))) f[rel] = sub(text);
  if (template.examples) for (const [rel, text] of Object.entries(readTree(S.examplesDir()))) f[`examples/${rel}`] = text;   // one shared copy in @trueinnovation/heps-starters

  // the common example component — a component development template of @trueinnovation/heps-starters
  // One folder per component, listed explicitly in package.yaml; the editor dialog is an entry of dialogs.yaml.
  const ct = S.componentTemplate("story-teaser");
  f["components/story-teaser/component.yaml"] = componentFile(ct["component.yaml"], "story-teaser", "story-teaser");
  f["components/story-teaser/story-teaser.css"] = sub(ct["story-teaser.css"]);
  f["dialogs.yaml"] = "# Editor dialogs of this package's components (optional; without an entry Studio derives the dialog).\n"
    + ct["dialog.yaml"].split("\n").filter((l) => !l.startsWith("#")).join("\n");
  f["assets.yaml"] = "# Images and media used by the package (referenced by id).\n" + ct["assets.yaml"];
  f["assets/story.svg"] = ct["assets/story.svg"];

  if (sitePages.length || template.shell) {
    const layouts = {}, comps = {}, tpls = {};
    let notes = "";
    if (template.shell) {
      f["shells.yaml"] = "# The page frame shared by all pages: header (logo, navigation, cart), main, footer.\n" + yaml({ shell: { layout: skeleton ? `${lpid}:shell` : "shell", composition: "shell" } }) + "\n";
      layouts.shell = { children: [{ id: "header" }, { id: "main" }, { id: "footer" }] };
      comps.shell = { header: [{ id: "header", component: "shell.header" }], footer: [{ id: "footer", component: "shell.footer" }] };
    }
    for (const s of sitePages) {
      const p = S.page(s);
      const id = s === "experience-landing" ? "landing" : s;
      if (skeleton && s === "home") {                // final region names from the start: the tutorial only adds
        layouts[id] = { children: [{ id: "content" }] };
        // an authored page sets the inputs (examples are preview values only, shown in the isolated component preview)
        const story = ((p.composition || {}).content || []).find((x) => x && x.component === "story-teaser");
        comps[id] = { content: [story || { id: "story", component: "story-teaser" }] };
        tpls[id] = { surface: s, layout: `${lpid}:${id}`, composition: id };
      } else {
        layouts[id] = p.layout; comps[id] = p.composition;
        tpls[id] = { surface: s, layout: id, composition: id };
      }
      if (p.note) notes += comment(p.note);
    }
    const layoutsText = "# Layouts: region trees only — no widths, no columns. Name the regions; CSS arranges them.\n" + yaml(layouts) + "\n";
    if (skeleton) {
      f[`@layouts/package.yaml`] = comment(`Package ${lpid} — the page structures (layouts) of your storefront, shared by all pages and by other\nstorefronts or campaigns. Created with the storefront skeleton (@trueinnovation/heps-starters ${versions.starters}).`)
        + yaml({ id: lpid, version: "0.1.0", contract }) + "\nrequires: []\n";
      f[`@layouts/layouts.yaml`] = layoutsText;
    } else f["layouts.yaml"] = layoutsText;
    f["compositions.yaml"] = "# Compositions: WHAT is placed in which region. Instance ids are stable (saved editor values are keyed by them).\n" + yaml(comps) + "\n";
    if (sitePages.length) {
      const tplText = skeleton                       // block style: later steps add lines (styles), nothing is reformatted
        ? Object.entries(tpls).map(([k, v]) => `${k}:\n` + Object.entries(v).map(([a, b]) => `  ${a}: ${b}`).join("\n")).join("\n") + "\n"
        : yaml(tpls) + "\n";
      f["templates.yaml"] = "# Templates: one per page. Each names its surface, layout and composition explicitly.\n" + notes + tplText;
      const released = {};
      for (const [k, regions] of Object.entries(comps)) {
        if (k === "shell") continue;
        for (const [r, items] of Object.entries(regions)) {
          const own = items.filter((i) => i.component === "story-teaser");
          if (own.length) released[`${k}.${r}`] = { fields: Object.fromEntries(own.map((i) => [i.id, EDITABLE])) };
        }
      }
      if (!skeleton) f["policies.yaml"] = "# What editors may change in Studio (only released fields are editable).\n" + yaml(released) + "\n";
    }
  }

  f["README.md"] = readme({ name, starter, template, pages: sitePages, lang, files: f, versions, ns, skeleton });
  if (packed) {                                     // project files stay at the root, the package moves to packages/<id>/
    const projectLevel = (k) => /^(package\.json|README\.md|\.gitignore)$|^(\.vscode|\.heps|examples)\//.test(k);
    for (const k of Object.keys(f)) if (k.startsWith("@layouts/")) { f[`packages/${lpid}/${k.slice(9)}`] = f[k]; delete f[k]; }
    for (const k of Object.keys(f)) if (!projectLevel(k) && !k.startsWith("packages/")) { f[`packages/${pkgId}/${k}`] = f[k]; delete f[k]; }
    f["README.md"] = f["README.md"].replace("## Where things go", `## Where things go\nThis project keeps its packages in \`packages/<id>/\` — your first one is \`packages/${pkgId}/\`. Add more next to it (each with its own \`package.yaml\`); see the documentation page "Working with multiple packages". The paths below are inside a package.\n`);
  }
  return Object.fromEntries(Object.entries(f).sort(([a], [b]) => a.localeCompare(b)));
}

function readme({ name, starter, template, pages, lang, files, versions, ns, skeleton }) {
  const has = (x) => (x.endsWith("/") ? Object.keys(files).some((k) => k.startsWith(x)) : x in files);
  const row = (file, what) => (has(file) ? `| \`${file}\` | ${what} |\n` : "");
  return `# ${name}

A HEPS Prism package, created with \`heps create project\` from the **${starter.label}** (${template.label})${pages.length ? ` with the pages ${pages.map(pageLabel).join(", ")}` : ""}.
${skeleton ? "A skeleton: only what every storefront keeps. Follow the tutorial *Build your storefront* — every step adds to these files." : "The starter only decided the initial content — every file below is yours to change, rename or delete."}

## Next steps
\`\`\`bash
code .          # open in VS Code (install the recommended YAML extension when asked)
npm run dev     # preview with live reload
npm run check   # validate — the same rules the HUB uses on install
npm run build   # build the package ZIPs and the bundle for the Marketplace
\`\`\`

## Start here: the example component
\`components/story-teaser/\` (\`component.yaml\`, \`story-teaser.css\`) and its entry in \`dialogs.yaml\` show inputs, settings, style variants, public parts, responsive CSS and an editor dialog. Inspect it and change it${skeleton ? "" : " — or delete it (and its line in `package.yaml`)"}. New components: \`npx heps create component <name>\`.

## Where things go
| File | What it is for |
|---|---|
| \`package.yaml\` | id, version, contract version; the part of the id before the first dot is your CSS namespace (\`--${ns}-…\`) |
${row("theme.yaml", "global stylesheets and the design values editors may change")}${row("styles/theme.css", "design values (custom properties) and global styles")}${row("shells.yaml", "the frame shared by all pages (header, main, footer)")}${row("layouts.yaml", "region trees of the pages; geometry is CSS")}${row("templates.yaml", "one template per page: surface, layout, composition")}${row("compositions.yaml", "what is placed in which region")}| \`components/<name>/\` | one folder per own component: \`component.yaml\` and its stylesheet; listed in \`package.yaml\` |
| \`dialogs.yaml\` | optional editor dialogs of the components, keyed by component id |
${row("policies.yaml", "what editors may change in Studio")}| \`assets.yaml\` | images and media by id |
${row("examples/", "templates and layouts to copy")}${row(".heps/preview/storefront-context.yaml", "MOCK storefront context for the offline preview — not a dependency")}| \`.heps/catalog.json\` | the core components and capabilities you can use (\`heps inspect\`) |
${starter.id === "experience" ? "\n## Header and footer\nAn experience uses the header, footer and navigation of the storefront it is installed into. It never replaces them.\n" : ""}
## Language
The default storefront language is **${lang}**${lang === "en" ? " (no `locales.yaml` needed)" : " (`locales.yaml`)"}. To change it later, ${lang === "en" ? "add a `locales.yaml` with `default: de` (or another language)" : "edit `default:` in `locales.yaml`"}. Labels stay English plain text.

## Preview note
Created with the **HEPS Prism preview** (\`@trueinnovation/heps-cli ${versions.cli}\`, \`@trueinnovation/heps-core ${versions.core}\`, \`@trueinnovation/heps-starters ${versions.starters}\`) from the npm registry. \`check\`, \`dev\` and \`build\` use the preview engine of \`@trueinnovation/heps-core\`, which needs Python 3.9 or later.
`;
}
