// PROTOTYPE — assembles a project from the data of @heps/starters.
// Starters decide the INITIAL CONTENT only; every written file is an ordinary, editable file of ONE Prism package in the
// accepted format: one file per concern, explicit references, stylesheets by direct path,
// tokens on :scope, package-namespaced custom properties (R2). No v2 constructs.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import * as S from "@heps/starters";
import { catalog } from "@heps/core/contract";

export const SURFACE_ORDER = ["experience-landing", "home", "category", "product-detail", "cart", "checkout", "search"];
export const pageLabel = (s) => S.page(s).label;
export const starterList = () => S.starters().sort((a, b) => a.order - b.order);
export const startersInfo = () => ({ package: "@heps/starters", version: S.version, contract: S.contract });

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
export function generateProject({ name, starter, template, pages, lang, contract, archives, versions }) {
  const ns = name;                                 // package namespace for custom properties (R2): --<id>-…
  const sub = (t) => t.replaceAll("__PACKAGE__", ns);
  const f = {};
  const sitePages = pages;   // already in the template's order

  f["package.json"] = JSON.stringify({
    name, private: true, type: "module",
    scripts: { dev: "heps dev", check: "heps check", build: "heps build" },
    devDependencies: {
      // PROTOTYPE: local archives (RM-5). In production only "@heps/cli": "^1.x" from the npm registry; it depends on
      // "@heps/core" and "@heps/starters", which npm resolves itself; the lockfile pins all three.
      "@heps/cli": `file:${archives.cli}`,
      "@heps/core": `file:${archives.core}`,
      "@heps/starters": `file:${archives.starters}`,
    },
    // PROTOTYPE-only: packages that need @heps/core or @heps/starters use the project's own archive, so npm never asks a
    // registry for them. Updating = `npm install -D <new archive>`; the other packages stay unchanged.
    overrides: { "@heps/core": "$@heps/core", "@heps/starters": "$@heps/starters" },
    engines: { node: ">=22" },
  }, null, 2) + "\n";

  f["package.yaml"] = comment(`The package manifest. A project starts with one package; larger projects add packages in packages/<id>/.\nIts id is also the namespace of your CSS custom properties (--${ns}-…).\nCreated from: ${starter.label} · ${template.label} (@heps/starters ${versions.starters}).`)
    + yaml({ id: name, version: "0.1.0", contract, ...(template.shell ? { defaultShell: "shell" } : {}), requires: [] }) + "\n";
  if (lang !== "en") f["locales.yaml"] = `# Default storefront language. Labels stay English plain text; translations are keyed by the English text.\ndefault: ${lang}\n`;

  for (const [rel, text] of Object.entries(readTree(join(starter.dir, "files")))) f[rel] = sub(text);
  if (template.examples) for (const [rel, text] of Object.entries(readTree(S.examplesDir()))) f[`examples/${rel}`] = text;   // one shared copy in @heps/starters

  // the common example component — a component development template of @heps/starters
  const ct = S.componentTemplate("story-teaser");
  f["components.yaml"] = ct["component.yaml"];
  f["styles/story-teaser.css"] = sub(ct["story-teaser.css"]);
  f["dialogs.yaml"] = ct["dialog.yaml"];
  f["assets.yaml"] = "# Images and media used by the package (referenced by id).\n" + ct["assets.yaml"];
  f["assets/story.svg"] = ct["assets/story.svg"];

  if (sitePages.length || template.shell) {
    const layouts = {}, comps = {}, tpls = {};
    let notes = "";
    if (template.shell) {
      f["shells.yaml"] = "# The page frame shared by all pages: header (logo, navigation, cart), main, footer.\n" + yaml({ shell: { layout: "shell", composition: "shell" } }) + "\n";
      layouts.shell = { children: [{ id: "header" }, { id: "main" }, { id: "footer" }] };
      comps.shell = { header: [{ id: "header", component: "shell.header" }], footer: [{ id: "footer", component: "shell.footer" }] };
    }
    for (const s of sitePages) {
      const p = S.page(s);
      const id = s === "experience-landing" ? "landing" : s;
      layouts[id] = p.layout; comps[id] = p.composition;
      tpls[id] = { surface: s, layout: id, composition: id };
      if (p.note) notes += comment(p.note);
    }
    f["layouts.yaml"] = "# Layouts: region trees only. Geometry (columns, widths, sticky) is CSS in your stylesheets.\n" + yaml(layouts) + "\n";
    f["compositions.yaml"] = "# Compositions: WHAT is placed in which region. Instance ids are stable (saved editor values are keyed by them).\n" + yaml(comps) + "\n";
    if (sitePages.length) {
      f["templates.yaml"] = "# Templates: one per page. Each names its surface, layout and composition explicitly.\n" + notes + yaml(tpls) + "\n";
      const released = {};
      for (const [k, regions] of Object.entries(comps)) {
        if (k === "shell") continue;
        for (const [r, items] of Object.entries(regions)) {
          const own = items.filter((i) => i.component === "story-teaser");
          if (own.length) released[`${k}.${r}`] = { fields: Object.fromEntries(own.map((i) => [i.id, EDITABLE])) };
        }
      }
      f["policies.yaml"] = "# What editors may change in Studio (only released fields are editable).\n" + yaml(released) + "\n";
    }
  }

  f[".heps/catalog.json"] = JSON.stringify(catalog, null, 2) + "\n";
  f[".vscode/extensions.json"] = JSON.stringify({ recommendations: ["redhat.vscode-yaml"] }, null, 2) + "\n";
  f[".gitignore"] = "node_modules/\ndist/\n";
  f["README.md"] = readme({ name, starter, template, pages: sitePages, lang, files: f, versions });
  return Object.fromEntries(Object.entries(f).sort(([a], [b]) => a.localeCompare(b)));
}

function readme({ name, starter, template, pages, lang, files, versions }) {
  const has = (x) => (x.endsWith("/") ? Object.keys(files).some((k) => k.startsWith(x)) : x in files);
  const row = (file, what) => (has(file) ? `| \`${file}\` | ${what} |\n` : "");
  return `# ${name}

A HEPS Prism package, created with \`heps create project\` from the **${starter.label}** (${template.label})${pages.length ? ` with the pages ${pages.map(pageLabel).join(", ")}` : ""}.
The starter only decided the initial content — every file below is yours to change, rename or delete.

## Next steps
\`\`\`bash
code .          # open in VS Code (install the recommended YAML extension when asked)
npm run dev     # preview with live reload
npm run check   # validate — the same rules the HUB uses on install
npm run build   # build the package ZIP for the Marketplace
\`\`\`

## Start here: the example component
\`story-teaser\` (\`components.yaml\`, \`styles/story-teaser.css\`, \`dialogs.yaml\`) shows inputs, settings, style variants, public parts, responsive CSS and an editor dialog. Inspect it, change it, copy it for your own component — or delete it.

## Where things go
| File | What it is for |
|---|---|
| \`package.yaml\` | id, version, contract version; the id is also your CSS namespace (\`--${name}-…\`) |
${row("theme.yaml", "global stylesheets and the design values editors may change")}${row("styles/theme.css", "design values (custom properties) and global styles")}${row("shells.yaml", "the frame shared by all pages (header, main, footer)")}${row("layouts.yaml", "region trees of the pages; geometry is CSS")}${row("templates.yaml", "one template per page: surface, layout, composition")}${row("compositions.yaml", "what is placed in which region")}| \`components.yaml\` | your own components |
| \`dialogs.yaml\` | how Studio groups a component's fields (optional) |
${row("policies.yaml", "what editors may change in Studio")}| \`assets.yaml\` | images and media by id |
${row("examples/", "templates and layouts to copy")}${row(".heps/preview/storefront-context.yaml", "MOCK storefront context for the offline preview — not a dependency")}| \`.heps/catalog.json\` | the core components and capabilities you can use (\`heps inspect\`) |
${starter.id === "experience" ? "\n## Header and footer\nAn experience uses the header, footer and navigation of the storefront it is installed into. It never replaces them.\n" : ""}
## Language
The default storefront language is **${lang}**${lang === "en" ? " (no `locales.yaml` needed)" : " (`locales.yaml`)"}. To change it later, ${lang === "en" ? "add a `locales.yaml` with `default: de` (or another language)" : "edit `default:` in `locales.yaml`"}. Labels stay English plain text.

## Prototype note
Created by the **HEPS Prism prototype** (\`@heps/cli ${versions.cli}\`, \`@heps/core ${versions.core}\`, \`@heps/starters ${versions.starters}\`). The packages come from local archives instead of the npm registry; \`@heps/core\` and \`@heps/starters\` are listed directly and pinned by \`overrides\` only because there is no registry in the prototype. Everything else is a real npm project.
`;
}
