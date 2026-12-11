// PREVIEW — `heps create component <name> [--from <template>]` and `heps inspect [<id>]`.
// create component: adds a component to the CURRENT project from a component development template of @trueinnovation/heps-starters
// ("empty" = start from scratch). Never overwrites: an existing name or file → E_TARGET_EXISTS, nothing written.
// inspect: looks up core components and Commerce capabilities in the project's pinned catalog (.heps/catalog.json).
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { componentFile } from "./starters.js";
import { basename, dirname, join } from "node:path";
import * as p from "@clack/prompts";
import * as S from "@trueinnovation/heps-starters";
import { EXIT, emitError, paint } from "./out.js";

const NAME = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;
const topKeys = (text) => new Set([...text.matchAll(/^([A-Za-z_][\w.:-]*)\s*:/gm)].map((m) => m[1]));
const read = (f) => (existsSync(f) ? readFileSync(f, "utf8") : "");

// Adds `entry` ("  - components/<name>/component.yaml") under the one `components:` key of package.yaml — inline list
// (`[]`, `[a, b]`, a trailing comment is kept), block list, or none yet. Returns null for any other form (e.g. a flow list
// over several lines), so the caller can stop before writing anything instead of creating a second key.
// splits the items of a one-line YAML flow list on commas outside quotes
function splitFlowItems(text) {
  const items = []; let cur = "", quote = "";
  for (const ch of text) {
    if (quote) { cur += ch; if (ch === quote) quote = ""; }
    else if (ch === "'" || ch === '"') { cur += ch; quote = ch; }
    else if (ch === ",") { items.push(cur); cur = ""; }
    else cur += ch;
  }
  items.push(cur);
  return items.map((s) => s.trim()).filter(Boolean);
}

export function addComponentEntry(pk, entry) {
  const inline = /^components:[ \t]*\[([^\]\n]*)\]([ \t]*#.*)?$/m;
  if (inline.test(pk)) {
    return pk.replace(inline, (_, items, comment = "") => {
      const listed = splitFlowItems(items);
      return [`components:${comment}`, ...listed.map((s) => `  - ${s}`), entry].join("\n");
    });
  }
  if (/^components:[ \t]*(#.*)?$/m.test(pk)) {
    return pk.replace(/^(components:[ \t]*(?:#.*)?\n(?:[ \t]+-.*\n?)*)/m, (blk) => (blk.endsWith("\n") ? blk : blk + "\n") + entry + "\n");
  }
  if (/^components:/m.test(pk)) return null;
  return pk + (pk.endsWith("\n") ? "" : "\n") + "\n# Your components: one folder each, listed here explicitly.\ncomponents:\n" + entry + "\n";
}

export const COMPONENT_OPTIONS = {
  from: { type: "string", description: "component template (default: empty — start from scratch)" },
  yes: { type: "boolean", description: "no questions: empty template (a template that brings a dialog adds it to dialogs.yaml)" },
  "no-dialog": { type: "boolean", description: "do not add an editor dialog" },
  package: { type: "string", description: "the package to add it to (projects with packages/<id>/)" },
};

export async function createComponent(values, positionals) {
  const json = !!values.json;
  const cwd = process.cwd();
  // one package at the project root, or several in packages/<id>/ (--package <id>, or run it inside packages/<id>/)
  const pkgs = existsSync(join(cwd, "packages")) ? readdirSync(join(cwd, "packages")).filter((d) => existsSync(join(cwd, "packages", d, "package.yaml"))).sort() : [];
  let dir = cwd;
  if (values.package) {
    if (!pkgs.includes(values.package)) return emitError(json, "E_INPUT_INVALID", `no package "${values.package}" in packages/ (available: ${pkgs.join(", ") || "none"})`, EXIT.usage);
    dir = join(cwd, "packages", values.package);
  } else if (!existsSync(join(cwd, "package.yaml"))) {
    if (pkgs.length === 1) dir = join(cwd, "packages", pkgs[0]);
    else if (pkgs.length > 1) return emitError(json, "E_INPUT_MISSING", `this project has several packages — name one: --package <${pkgs.join("|")}>`, EXIT.usage);
    else return emitError(json, "E_NO_PROJECT", "no package.yaml here — run this inside a HEPS Prism project folder.", EXIT.usage);
  }
  const pid = (read(join(dir, "package.yaml")).match(/^id:\s*["']?([\w.-]+)/m) || [])[1] || "my-shop";
  const templates = S.componentTemplates();
  const ids = templates.map((t) => t.id);
  const interactive = process.stdin.isTTY && process.stdout.isTTY && !process.env.CI && !values.yes && !json;
  let name = positionals[0], from = values.from, dialog = !values["no-dialog"];

  const taken = (n) => topKeys(read(join(dir, "components.yaml"))).has(n) || topKeys(read(join(dir, "dialogs.yaml"))).has(n) || existsSync(join(dir, "components", n));
  const nameProblem = (n) => (!NAME.test(n || "") ? `use lowercase letters, digits and hyphens, e.g. hero-banner` : taken(n) ? `"${n}" already exists in this project` : null);

  if (from !== undefined && !ids.includes(from)) return emitError(json, "E_INPUT_INVALID", `unknown component template "${from}" (available: ${ids.join(", ")})`, EXIT.usage);
  if (name !== undefined) {
    const prob = nameProblem(name);
    if (prob) return emitError(json, taken(name) ? "E_TARGET_EXISTS" : "E_INPUT_INVALID", `component name "${name}": ${prob} — nothing was written`, taken(name) ? EXIT.conflict : EXIT.usage);
  }
  if (interactive) {
    p.intro(" Create a component ");
    const bail = () => { p.cancel("Cancelled — nothing was written."); return EXIT.cancelled; };
    if (name === undefined) {
      const r = await p.text({ message: "Component name", placeholder: "hero-banner", validate: (v) => nameProblem(v) ?? undefined });
      if (p.isCancel(r)) return bail(); name = r;
    }
    if (from === undefined) {
      const r = await p.select({
        message: "Start from",
        options: [...templates].sort((a, b) => (a.id === "empty" ? -1 : b.id === "empty" ? 1 : 0))
          .map((t) => ({ value: t.id, label: `${t.id === "empty" ? "Empty component — start from scratch" : t.id}\n${paint("2", "│    " + t.description)}` })),
        initialValue: "empty",
      });
      if (p.isCancel(r)) return bail(); from = r;
    }
    if (!values["no-dialog"] && S.componentTemplate(from)["dialog.yaml"]) {   // only templates that bring a dialog
      const r = await p.confirm({ message: "Add an editor dialog (an entry in dialogs.yaml)?", initialValue: true });
      if (p.isCancel(r)) return bail(); dialog = r;
    }
  } else if (name === undefined) {
    return emitError(json, "E_INPUT_MISSING", "component name missing, e.g. heps create component hero-banner", EXIT.usage);
  }
  from = from ?? "empty";

  // ---- one write step, after all answers: one folder per component, listed in package.yaml (prototype assumption)
  const t = S.componentTemplate(from);
  const sub = (text) => text.split("\n").map((l) => (from !== "empty" && /^\s*(#|\/\*|\*)/.test(l) ? l.replaceAll(from, name) : l)).join("\n")
    .replaceAll("__NAME__", name).replaceAll("__PACKAGE__", pid.split(".")[0]).replaceAll(`class: ${from}`, `class: ${name}`);
  const base = `components/${name}`;
  const listed = addComponentEntry(read(join(dir, "package.yaml")), `  - ${base}/component.yaml`);
  if (listed === null) return emitError(json, "E_INPUT_INVALID", `package.yaml: the \`components:\` list has a form this command cannot extend — write it as one line (\`components: [a, b]\`) or as a list of \`- path\` lines, then run it again. Nothing was written.`, EXIT.usage);
  const written = [];
  const add = (rel, text) => {
    const f = join(dir, rel); mkdirSync(dirname(f), { recursive: true });
    if (existsSync(f)) appendFileSync(f, (read(f).endsWith("\n") ? "\n" : "\n\n") + text); else writeFileSync(f, text);
  };
  mkdirSync(join(dir, base), { recursive: true });
  writeFileSync(join(dir, base, "component.yaml"), sub(componentFile(t["component.yaml"], from, name))); written.push([`${base}/component.yaml`, "new"]);
  writeFileSync(join(dir, base, `${name}.css`), sub(t[`${from}.css`] ?? ":scope { display: block; }\n")); written.push([`${base}/${name}.css`, "new"]);
  if (dialog && t["dialog.yaml"]) {                          // one dialogs.yaml per package, keyed by component id
    const isNew = !existsSync(join(dir, "dialogs.yaml"));
    const entry = sub(t["dialog.yaml"]).replace(new RegExp(`^${from}:`, "m"), `${name}:`);
    add("dialogs.yaml", (isNew ? "# Editor dialogs of this package's components (optional; without an entry Studio derives the dialog).\n" : "") + entry.split("\n").filter((l) => !l.startsWith("#")).join("\n"));
    written.push(["dialogs.yaml", isNew ? "new" : `+ ${name}`]);
  }
  if (t["assets.yaml"]) {                                     // template images: only ids the package does not have yet
    const have = topKeys(read(join(dir, "assets.yaml")));
    const blocks = t["assets.yaml"].split(/\n(?=[A-Za-z_][\w-]*\s*:)/).filter((b) => b.trim() && !have.has(b.split(":")[0].trim()));
    for (const b of blocks) {
      add("assets.yaml", b.trim() + "\n");
      const file = (b.match(/file:\s*(\S+)/) || [])[1];
      if (file && t[file] && !existsSync(join(dir, file))) { add(file, t[file]); written.push([file, "new"]); }
    }
    if (blocks.length) written.push(["assets.yaml", `+ ${blocks.map((b) => b.split(":")[0].trim()).join(", ")}`]);
  }
  writeFileSync(join(dir, "package.yaml"), listed); written.push(["package.yaml", `+ ${base}/component.yaml`]);
  const where = dir === cwd ? "" : `${dir.slice(cwd.length + 1)}/`;
  for (const w of written) w[0] = where + w[0];

  if (json) { console.log(JSON.stringify({ ok: true, component: name, template: from, files: written.map(([f, w]) => ({ file: f, change: w })) }, null, 2)); return EXIT.ok; }
  const lines = written.map(([f, w]) => `  ${f.padEnd(26)} ${w}`).join("\n");
  const ref = dir === cwd || !values.package || existsSync(join(dir, "templates.yaml")) ? name : `${pid}:${name}`;   // own id inside the package with the pages
  const next = `Next: build it up in ${where}components/${name}/ — component.yaml (inputs, settings, view), ${name}.css${dialog && t["dialog.yaml"] ? " (and its dialog in dialogs.yaml)" : ""}. Then place it in a region of a page, in compositions.yaml of the package with your pages:\n\n      - id: <instance id>\n        component: ${ref}\n${ref.includes(":") ? `\nThat package also needs ${pid} in its \`requires\`.\n` : ""}\nnpm run dev shows every save.`;
  if (interactive) { p.note(lines, `${name} created from "${from}"`); p.outro(next); }
  else console.log(`${paint("32", "✓")} ${name} created from "${from}"\n${lines}\n\n${next}`);
  return EXIT.ok;
}

// ------------------------------------------------------------------ create package
// `heps create package <id> [--content empty|design|layouts|components]`: adds a package folder packages/<id>/ to a project
// that keeps its packages in packages/. One package format — the content is only a starting point, never a type.
const PKG_ID = /^[a-z][a-z0-9]*(-[a-z0-9]+)*(\.[a-z][a-z0-9]*(-[a-z0-9]+)*)*$/;
export const PACKAGE_OPTIONS = {
  content: { type: "string", description: "start content: empty, design, layouts or components (default: empty)" },
  yes: { type: "boolean", description: "no questions (start content: --content, otherwise empty)" },
};

export async function createPackage(values, positionals) {
  const json = !!values.json;
  const cwd = process.cwd();
  if (existsSync(join(cwd, "package.yaml")) && basename(dirname(cwd)) === "packages")
    return emitError(json, "E_NO_PROJECT", "you are inside a package folder — run heps create package in the project root (the folder that contains packages/).", EXIT.usage);
  if (existsSync(join(cwd, "package.yaml")))
    return emitError(json, "E_PROJECT_LAYOUT", "this project keeps its package at the root. Several packages need the packages/ form — start such a project with: heps create project <name> --template storefront-packages", EXIT.usage);
  if (!existsSync(join(cwd, ".heps", "catalog.json")) || !existsSync(join(cwd, "package.json")))
    return emitError(json, "E_NO_PROJECT", "no packages/ folder and no .heps/catalog.json here — run this in the project folder.", EXIT.usage);
  const contents = Object.keys(S.PACKAGE_CONTENTS);
  const interactive = process.stdin.isTTY && process.stdout.isTTY && !process.env.CI && !values.yes && !json;
  let id = positionals[0], content = values.content;
  const ids = existsSync(join(cwd, "packages")) ? readdirSync(join(cwd, "packages")).map((d) => (read(join(cwd, "packages", d, "package.yaml")).match(/^id:\s*["']?([\w.-]+)/m) || [])[1]).filter(Boolean) : [];
  const problem = (n) => (!PKG_ID.test(n || "") ? "use lowercase letters, digits, single hyphens and dots, e.g. my.design" : existsSync(join(cwd, "packages", n)) ? `packages/${n} already exists` : ids.includes(n) ? `a package with the id ${n} already exists in packages/` : null);
  if (content !== undefined && !contents.includes(content)) return emitError(json, "E_INPUT_INVALID", `unknown start content "${content}" (use ${contents.join(", ")})`, EXIT.usage);
  if (id !== undefined && problem(id)) {
    const exists = PKG_ID.test(id) && (existsSync(join(cwd, "packages", id)) || ids.includes(id));          // format first (case-insensitive file systems)
    return emitError(json, exists ? "E_TARGET_EXISTS" : "E_INPUT_INVALID", `package id "${id}": ${problem(id)} — nothing was written`, exists ? EXIT.conflict : EXIT.usage);
  }
  if (interactive) {
    p.intro(" Create a package ");
    const bail = () => { p.cancel("Cancelled — nothing was written."); return EXIT.cancelled; };
    if (id === undefined) { const r = await p.text({ message: "Package id", placeholder: "my.design", validate: (v) => problem(v) ?? undefined }); if (p.isCancel(r)) return bail(); id = r; }
    if (content === undefined) {
      const r = await p.select({ message: "Start content (the package format is the same for all)", options: contents.map((c) => ({ value: c, label: `${c}\n${paint("2", "│    " + S.PACKAGE_CONTENTS[c])}` })), initialValue: "empty" });
      if (p.isCancel(r)) return bail(); content = r;
    }
  } else if (id === undefined) return emitError(json, "E_INPUT_MISSING", "package id missing, e.g. heps create package my.design --content design", EXIT.usage);
  content = content ?? "empty";
  const sub = (t) => t.replaceAll("__ID__", id).replaceAll("__NS__", id.split(".")[0]).replaceAll("__CONTENT__", content).replaceAll("__CONTRACT__", S.contract);
  const files = S.packageTemplate(content), written = [];
  for (const [rel, text] of Object.entries(files)) {
    const f = join(cwd, "packages", id, rel); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, sub(text)); written.push(`packages/${id}/${rel}`);
  }
  if (json) { console.log(JSON.stringify({ ok: true, package: id, content, files: written }, null, 2)); return EXIT.ok; }
  const next = `Next: name it in \`requires\` of the package that uses it, e.g. in packages/<storefront>/package.yaml:\n\n  requires:\n    - { id: ${id}, version: "^0.1" }\n\nnpm run check covers all packages.`;
  const lines = written.map((w) => `  ${w}`).join("\n");
  if (interactive) { p.note(lines, `${id} created (start content: ${content})`); p.outro(next); }
  else console.log(`${paint("32", "✓")} ${id} created (start content: ${content})\n${lines}\n\n${next}`);
  return EXIT.ok;
}

// ------------------------------------------------------------------ inspect
function catalog(dir) {
  const f = join(dir, ".heps", "catalog.json");
  if (!existsSync(f)) return null;
  try { return JSON.parse(readFileSync(f, "utf8")); } catch { return null; }
}
const GROUP = { exp: "Experience component", shell: "Shell", ui: "Interaction block", com: "Commerce component" };

function entries(cat) {
  const out = [];
  for (const [id, c] of Object.entries(cat.components ?? {})) out.push({ id, kind: GROUP[c.group] ?? "Component", ...c });
  for (const [id, c] of Object.entries(cat.capabilities ?? {})) out.push({ id, kind: "Commerce capability", ...c });
  return out;
}

export async function inspect(values, positionals) {
  const json = !!values.json;
  const cat = catalog(process.cwd());
  if (!cat) return emitError(json, "E_NO_PROJECT", "no .heps/catalog.json here — run this inside a HEPS Prism project folder.", EXIT.usage);
  const all = entries(cat);
  const id = positionals[0];
  if (!id) {
    if (json) { console.log(JSON.stringify({ ok: true, contract: cat.contract, entries: all.map(({ id, kind, label, status }) => ({ id, kind, label, interface: status?.interface })) }, null, 2)); return EXIT.ok; }
    const byKind = {};
    for (const e of all) (byKind[e.kind] ??= []).push(e);
    for (const [kind, list] of Object.entries(byKind)) {
      console.log(`\n${paint("1", kind)} (${list.length})`);
      for (const e of list.sort((a, b) => a.id.localeCompare(b.id))) console.log(`  ${e.id.padEnd(36)} ${(e.label ?? "").padEnd(28)} ${paint("2", e.status?.interface ?? "")}`);
    }
    console.log(`\nDetails: npx heps inspect <id>   ·   catalog ${cat.contract} (.heps/catalog.json)`);
    return EXIT.ok;
  }
  const e = all.find((x) => x.id === id || x.catalogId === id || x.moduleKind === id);
  if (!e) {
    if (topKeys(read(join(process.cwd(), "components.yaml"))).has(id) || existsSync(join(process.cwd(), "components", id)) || (existsSync(join(process.cwd(), "packages")) && readdirSync(join(process.cwd(), "packages")).some((x) => existsSync(join(process.cwd(), "packages", x, "components", id)))))
      return emitError(json, "E_INPUT_INVALID", `"${id}" is your own component — its inputs, settings and view are in components/${id}/component.yaml (inspect shows the HUB catalog)`, EXIT.usage);
    const near = all.filter((x) => x.id.includes(id) || id.includes(x.id.split(".").pop())).map((x) => x.id).slice(0, 5);
    return emitError(json, "E_INPUT_INVALID", `"${id}" is not in the catalog${near.length ? ` — did you mean ${near.join(", ")}?` : ""}`, EXIT.usage);
  }
  if (json) { console.log(JSON.stringify({ ok: true, entry: e }, null, 2)); return EXIT.ok; }
  const row = (k, v) => (v === undefined || v === null || v === "" || (Array.isArray(v) && !v.length) || (typeof v === "object" && !Array.isArray(v) && !Object.keys(v).length) ? "" : `  ${k.padEnd(12)} ${v}\n`);
  let out = `\n${paint("1", e.id)} — ${e.label ?? ""} (${e.kind})\n`;
  if (e.description) out += `  ${e.description}\n`;
  out += "\n" + row("Status", e.status ? `${e.status.implementation}; interface: ${e.status.interface}` : "")
    + row("HUB surfaces", (e.surfaces ?? []).join(", ") || (e.requiredOn ?? []).map((s) => `required on ${s}`).join(", "))
    + row("Parts", (e.parts ?? []).join(", ")) + row("Variants", (e.variants ?? []).join(", ")) + row("Presets", (e.presets ?? []).join(", "))
    + row("Protected", e.protected === undefined ? undefined : e.protected === null ? "not decided yet" : e.protected ? "yes — place and style it; never rebuild it" : "no");
  if (e.inputs && Object.keys(e.inputs).length) out += `  Inputs (current HUB field types)\n${Object.entries(e.inputs).map(([k, v]) => `    ${k.padEnd(22)} ${v.type}${v.required ? "  (required)" : ""}`).join("\n")}\n`;
  if (e.settings && Object.keys(e.settings).length) out += `  Settings\n${Object.entries(e.settings).map(([k, v]) => `    ${k.padEnd(22)} ${v}`).join("\n")}\n`;
  for (const d of e.decidedChanges ?? []) out += `  ${paint("33", "Decided change")}: ${d.replaces.join(", ")} → ${d.with}\n`;
  if ((e.parts ?? []).length) out += `\n  Style a part: [data-prism-component="${e.id}"] [data-prism-part~="${e.parts[0]}"] { … }\n`;
  console.log(out);
  return EXIT.ok;
}
