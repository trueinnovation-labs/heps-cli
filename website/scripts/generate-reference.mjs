// Generates the Component Explorer (docs/components/, git-ignored) and the design-token data (docs/_generated/) at build
// time — only from real files: the catalog of @trueinnovation/heps-core, the component templates of @trueinnovation/heps-starters, and the verified
// examples in docs/_examples (Luma reference + learning levels). No rendering, no second catalog, nothing invented.
import { mkdirSync, rmSync, writeFileSync, readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";
import { catalog, surfaces } from "@trueinnovation/heps-core/contract";
import { version as coreVersion } from "@trueinnovation/heps-core";
import * as starters from "@trueinnovation/heps-starters";

const here = dirname(fileURLToPath(import.meta.url));
const docs = join(here, "..", "..", "docs");
const out = join(docs, "components");
const gen = join(docs, "_generated");
rmSync(out, { recursive: true, force: true });
for (const d of ["experience", "shell", "interaction", "commerce", "capabilities", "other", "templates"]) mkdirSync(join(out, d), { recursive: true });
mkdirSync(gen, { recursive: true });

const fence = (lang, text, title) => "```" + lang + (title ? ` title="${title}"` : "") + "\n" + text.replace(/\n$/, "") + "\n```\n";
// Table cells: escape the escape character first, then the column separator (a backslash before "|" must not cancel it).
const esc = (s) => String(s).replace(/\\/g, "\\\\").replace(/\|/g, "\\|");
const code = (s) => "`" + esc(s) + "`";
const cell = (s) => (s === undefined || s === null || s === "" ? "—" : esc(s).replace(/\n/g, " "));
const table = (head, rows) => rows.length
  ? `| ${head.join(" | ")} |\n|${head.map(() => "---").join("|")}|\n${rows.map((r) => `| ${r.map(cell).join(" | ")} |`).join("\n")}\n`
  : "_none listed_\n";
const front = (o) => "---\n" + Object.entries(o).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join("\n") + "\n---\n\n";
const write = (rel, text) => writeFileSync(join(out, rel), text);
const startersRoot = dirname(fileURLToPath(import.meta.resolve("@trueinnovation/heps-starters")));

// ---------- real usage and styling examples from the verified example files ----------
const walk = (d, acc = []) => { if (!existsSync(d)) return acc; for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walk(p, acc) : acc.push(p); } return acc; };
const exampleFiles = walk(join(docs, "_examples")).filter((f) => /\.(ya?ml|css)$/.test(f));
const rel = (f) => f.slice(join(docs, "_examples").length + 1);
// where a reader finds the example: the target file inside the matching download (never an internal path)
const LEVEL_ZIP = { "level-1": ["Level 1", "my-shop-level-1.zip"], "level-2": ["Level 2", "my-shop-level-2.zip"], "level-3": ["Level 3", "my-shop-level-3.zip"] };
const sourceLabel = (r) => {
  const [top, ...restParts] = r.split("/"); const rest = restParts.join("/");
  if (top === "luma") return `Luma reference (luma-reference.zip) — ${rest}`;
  if (LEVEL_ZIP[top]) {
    let target = rest;
    try { const ops = JSON.parse(readFileSync(join(docs, "_examples", top, "apply.json"), "utf8")); const op = ops.find((o) => o.from === rest); if (op) target = op.file; } catch { /* no apply.json */ }
    return `my-shop after ${LEVEL_ZIP[top][0]} (${LEVEL_ZIP[top][1]}) — ${target}`;
  }
  return r;
};
function usageOf(id, key) {
  const hits = [];
  for (const f of exampleFiles.filter((f) => f.endsWith(".yaml") && /compositions|home-|fragment/.test(f))) {
    const lines = readFileSync(f, "utf8").split("\n");
    lines.forEach((l, i) => {
      const t = l.trim();
      if (t.startsWith("- {") && t.includes(`${key}: ${id} `) || t.startsWith("- {") && t.includes(`${key}: ${id},`) || t.startsWith("- {") && t.endsWith(`${key}: ${id} }`)) hits.push({ file: rel(f), text: t });
      else if (t === `${key}: ${id}` && i > 0 && lines[i - 1].trim().startsWith("- id:")) {
        const ind = lines[i - 1].search(/\S/); const block = [lines[i - 1]]; let j = i;
        while (j < lines.length && lines[j].trim() && (j === i || lines[j].search(/\S/) > ind)) block.push(lines[j++]);
        hits.push({ file: rel(f), text: block.map((b) => b.slice(ind)).join("\n") });
      } else if (l.includes(`{ ${key}: ${id}`)) {   // nested use, e.g. the card inside a listing: card: { component: … }
        let k = i; while (k > 0 && !lines[k].trim().startsWith("- id:") && !lines[k].trim().startsWith("- {")) k--;
        const ind = lines[k].search(/\S/); const block = [];
        for (let j = k; j < lines.length && (j === k || (lines[j].trim() && lines[j].search(/\S/) > ind)); j++) block.push(lines[j]);
        hits.push({ file: rel(f), text: block.map((x) => x.slice(ind)).join("\n") });
      }
    });
  }
  return hits.slice(0, 2);
}
function viewUsageOf(id) {            // a capability placed inside a component view (e.g. quick add in a teaser)
  for (const f of exampleFiles.filter((f) => f.endsWith("components.yaml") || f.endsWith("/component.yaml"))) {
    const lines = readFileSync(f, "utf8").split("\n");
    const i = lines.findIndex((l) => l.trim() === `- capability: ${id}`);
    if (i >= 0) { const ind = lines[i].search(/\S/); const block = [lines[i]]; for (let j = i + 1; j < lines.length && lines[j].search(/\S/) > ind; j++) block.push(lines[j]); return { file: rel(f), text: block.map((b) => b.slice(ind)).join("\n") }; }
  }
  return null;
}
function stylingOf(id) {
  const hits = [];
  for (const f of exampleFiles.filter((f) => f.endsWith(".css"))) for (const l of readFileSync(f, "utf8").split("\n"))
    if (l.includes(`data-prism-component="${id}"`) && l.includes("{")) hits.push({ file: rel(f), text: l.replace(/\/\*.*?\*\//g, "").trim() });
  return hits.slice(0, 4);
}
function declaredVariants(id) {
  const res = [];
  for (const f of exampleFiles.filter((f) => f.endsWith("theme.yaml") || f.includes("theme-style-variants"))) {
    try { const y = parse(readFileSync(f, "utf8")); const v = y?.styleVariants?.[id]; if (v) for (const x of v.variants ?? []) res.push({ ...x, file: rel(f), css: v.styles }); } catch { /* not a theme file */ }
  }
  return res;
}

// ---------- short overviews (sources: the guide and the prototype catalog excerpts) and illustrations ----------
const OVERVIEW = {
  "exp.home.hero": "Campaign and editorial hero: eyebrow, title, description, media and a list of actions (primary / secondary buttons).",
  "com.plp.product-card": "The product card used in product lists: image, title, prices, colour swatches and the add-to-cart action.",
  "shell.header": "The storefront header in the shell: logo, navigation, cart with item count, trust line.",
  "shell.footer": "The storefront footer in the shell: legal line and links.",
  "listing.items": "The product list of a category or landing page: which card per product, products per row (`columns`), insertions between products.",
  "listing.controls": "Filters and sorting for a product list.",
  "listing.pagination": "Paging for a product list.",
  "product.gallery": "The product images and video, with thumbnails and the zoom dialog.",
  "product.details": "Product description and details.",
  "product.variants": "Variant selection (e.g. size, colour).",
  "product.purchase": "Price, compare price, size, add to cart and delivery information — the purchase box.",
};
const ILLUS = {          // crops of the Luma reference rendering — only where the component really appears
  "exp.home.hero": "The hero (dark variant) on the Luma landing page",
  "story-teaser": "The story teaser (emphasized variant)",
  "com.plp.product-card": "Product cards (compact preset) on the Luma landing page",
  "shell.header": "The Luma header with announcement bar",
  "shell.footer": "The Luma footer",
  "listing.items": "A product list with a two-column insertion (Find your fit)",
  "listing.controls": "Filters and sorting as a sidebar",
  "product.gallery": "Gallery with thumbnails",
  "product.purchase": "The purchase box: price, compare price, size, add to cart, delivery",
};
const illus = (id) => ILLUS[id] ? `<Illustration src="/img/illustrations/components/${id}.png" alt="${ILLUS[id]}" caption="${ILLUS[id]}" />\n\n` : "";
const anatomy = (id, parts) => "The root and its public parts (a flat list of names — nesting inside the component is not published):\n\n```mermaid\nflowchart LR\n accTitle: Public parts of " + id + "\n accDescr: The root of " + id + " and its public parts: " + parts.join(", ") + "\n R[\"" + id + "<br/>(root)\"]\n" + parts.map((p, i) => ` R --> P${i}["${p}"]`).join("\n") + "\n```\n\n" + table(["Part", "Selector"], parts.map((p) => [code(p), code(`[data-prism-part~=\"${p}\"]`)]));
const genNote = `:::note Generated\nGenerated from the catalog of \`@trueinnovation/heps-core\` ${coreVersion} (contract ${catalog.contract}), the component templates of \`@trueinnovation/heps-starters\` ${starters.version} and the verified examples of this documentation. Illustrations are labelled and are not live renderings.\n:::\n\n`;
const protoNote = `:::info Catalog status\nThe catalog lists what is decided for each entry. Where parts, inputs or tokens are marked "not yet published", they follow with the next contract text; nothing on this page is invented to fill the gap. The interactive preview follows with the integrated prototype.\n:::\n`;

const items = [];
const sectionUsage = (id, key) => { const u = usageOf(id, key); return u.length ? "**Example usage** from the checked example projects (shows inputs that work — not the complete interface):\n\n" + u.map((h) => fence("yaml", h.text, sourceLabel(h.file))).join("\n") : `No checked example uses it yet. It is placed by its ID in a region of \`compositions.yaml\` (\`${key}: ${id}\`).\n`; };
const sectionStyling = (id, parts) => {
  const s = stylingOf(id);
  return (s.length ? "Real rules from the examples:\n\n" + s.map((h) => fence("css", h.text, sourceLabel(h.file))).join("\n") + "\n" : "")
    + "All part selectors:\n\n" + fence("css", parts.map((p) => p === "root" ? `[data-prism-component="${id}"] { }` : `[data-prism-component="${id}"] [data-prism-part~="${p}"] { }`).join("\n"), "copy into your theme or template stylesheet");
};

// ---------- catalog entries: Experience components, shell, interaction blocks, product card (components) ----------
const KIND = { exp: "Experience", shell: "Shell", ui: "Interaction", com: "Commerce component" };
const DIR = { exp: "experience", shell: "shell", ui: "interaction", com: "commerce" };
const inputsTable = (inp) => Object.keys(inp ?? {}).length
  ? "From the HUB's field definition of this component (current HUB field types; the Prism notation of these fields follows with the next contract text):\n\n" + table(["Input", "HUB field type", "Required"], Object.entries(inp).map(([k, v]) => [code(k), code(v.type), v.required ? "yes" : "no"]))
  : "Not yet published.\n";
// functional settings a placement may set and a package may release in policies.yaml (values from the catalog)
const settingsSection = (st) => !st || !Object.keys(st).length ? "" : "## Settings\n\nFunctional settings of this capability, published by the HUB catalog. A placement sets them under `settings:`; a package releases them to editors in [`policies.yaml`](/develop/policies) — only these names and values, never its session or other inputs. Its look is CSS on the public parts.\n\n"
  + table(["Setting", "Type", "Values", "Default", "Label"], Object.entries(st).map(([k, v]) => typeof v === "string" ? [code(k), v, "", "", ""] : [code(k), v.type, (v.enum ?? []).map(code).join(", ") || (v.note ?? ""), v.default === undefined || v.default === "" ? "" : code(v.default), v.label])) + "\n";
// published slots: where a package fills in one component by reference (anatomy.slots.<name>)
const slotsSection = (sl) => !sl || !Object.keys(sl).length ? "" : "## Slots\n\nPublished places inside this block where your placement fills in **one** component (`anatomy: { slots: { <name>: { component, inputs } } }`). The block renders the slot content itself.\n\n"
  + table(["Slot", "Accepts", "Rendered", "Surfaces"], Object.entries(sl).map(([k, v]) => [code(k), v.accepts, v.rendered, (v.surfaces ?? []).map(code).join(", ")])) + "\n";
const statusBox = (st) => `:::note Status\n**Implementation:** ${st.implementation}. **Prism public interface:** ${st.interface}.\n:::\n\n`;
for (const [key, c] of Object.entries(catalog.components).sort(([a], [b]) => a.localeCompare(b))) {
  const g = c.group ?? "exp"; const parts = c.parts ?? []; const vars = declaredVariants(key); const dir = DIR[g] ?? "experience";
  const title = c.label ? `${c.label} · \`${key}\`` : `\`${key}\``;
  items.push({ id: key, label: c.label ?? "", kind: KIND[g] ?? "Experience", href: `/components/${dir}/${key}`, overview: c.description ?? OVERVIEW[key] ?? "", parts: parts.length, img: ILLUS[key] ? `components/${key}.png` : null, protected: false, requiredOn: [], status: c.status?.interface ?? "", tags: [...parts, ...(c.presets ?? []), ...Object.keys(c.inputs ?? {}), c.moduleKind ?? "", ...(c.surfaces ?? [])] });
  write(`${dir}/${key}.mdx`, front({ title: c.label ?? key, sidebar_label: c.label ?? key, description: c.description ?? key }) + `# ${title}\n\n` + genNote + statusBox(c.status ?? {})
    + `## Overview\n\n${c.description ?? OVERVIEW[key] ?? ""}\n\n` + table(["Property", "Value"], [["Group", KIND[g] ?? g], ["Catalog ID", c.catalogId ? code(c.catalogId) : "not yet assigned"], ["HUB module kind", c.moduleKind ? code(c.moduleKind) : "—"], ["HUB surfaces", ((c.surfaces ?? []).map(code).join(", ") || "—") + " — the HUB page types where it is offered today (HUB names; Prism surfaces: [Surfaces and templates](/architecture/surfaces-and-templates))"]]) + "\n" + illus(key)
    + `## Anatomy\n\n` + (parts.length ? anatomy(key, parts) : "Public parts are not yet published for this component — styling hooks follow with its catalog entry.\n") + "\n"
    + `## Usage\n\n` + (!c.catalogId ? "Not referenceable from a package yet: the component has no catalog ID.\n" : g === "ui" ? "Not placeable yet: its interface is not published.\n" : sectionUsage(key, "component")) + "\n"
    + `## Styling\n\n` + (parts.length ? sectionStyling(key, parts) : "Until its parts are published, style this component only through its root and inherited values (colour, font).\n") + "\n"
    + `## Variants and presets\n\n` + table(["Name", "Kind", "Declared in"], [...(c.presets ?? []).map((p) => [code(p), "preset (HUB)", "catalog"]), ...vars.map((v) => [code(v.id), `style variant — ${v.label}`, `${sourceLabel(v.file)} → ${v.css}`])]) + "\n"
    + `## Configuration\n\n` + inputsTable(c.inputs) + "\n"
    + ((c.decidedChanges ?? []).length ? ":::caution Decided change\n" + c.decidedChanges.map((d) => `In the Prism interface ${d.replaces.map(code).join(", ")} are **replaced** by \`${d.with}\`. The HUB's current field definition above still shows the old fields; the Prism notation of the list follows with the next contract text.`).join("\n\n") + "\n:::\n\n" : "")
    + (Object.keys(c.settings ?? {}).length ? "**Settings** (functions of the component, set in the placement or by a preset):\n\n" + table(["Setting", "Meaning"], Object.entries(c.settings).map(([k, v]) => [code(k), v])) + "\n" : "")
    + slotsSection(c.slots)
    + `## Boundaries\n\nOwned by the HUB. Its internal markup is private and may change in any update; media controls and Commerce behaviour stay with the HUB.\n`);
}

// ---------- capabilities ----------
for (const [id, c] of Object.entries(catalog.capabilities).sort(([a], [b]) => a.localeCompare(b))) {
  const parts = c.parts ?? [];
  items.push({ id, label: c.label ?? "", kind: "Commerce capability", href: `/components/capabilities/${id}`, overview: OVERVIEW[id] ?? c.description ?? "", parts: parts.length, img: ILLUS[id] ? `components/${id}.png` : null, protected: !!c.protected, requiredOn: c.requiredOn ?? [], status: c.status?.interface ?? "", tags: [...parts, ...(c.variants ?? []), c.owner] });
  write(`capabilities/${id}.mdx`, front({ title: c.label ?? id, sidebar_label: c.label ?? id, description: OVERVIEW[id] ?? c.description ?? `Commerce capability ${id}` }) + `# ${c.label ?? id} · \`${id}\`\n\n` + genNote + (c.status ? statusBox(c.status) : "")
    + `## Overview\n\n${OVERVIEW[id] ?? c.description ? (OVERVIEW[id] ?? c.description) + " " : ""}A **Commerce capability**: the HUB and Commerce run it; you place it by name and style its public parts.\n\n` + illus(id)
    + `## Anatomy\n\n` + (parts.length ? anatomy(id, parts) : "Public parts are not yet published for this capability — they follow with the next contract text.\n") + "\n"
    + `## Usage\n\n` + (/admission and implementation are decided later/.test(c.status?.implementation ?? "") ? "Not placeable yet: only its catalog entry is decided.\n" : /not yet published/.test(c.status?.interface ?? "") ? "Not placeable yet: its interface is not published — parts, inputs and states follow with the next contract text.\n" : viewUsageOf(id) ? "Used **inside a component view** in the checked examples" + (c.inputs ? ":" : " (inputs provisional until the interface is published):") + "\n\n" + fence("yaml", viewUsageOf(id).text, sourceLabel(viewUsageOf(id).file)) : sectionUsage(id, "capability")) + "\n"
    + `## Styling\n\n` + (parts.length ? `Scope part selectors to the capability so they never reach parts of other components with the same name.${parts.length === 1 && parts[0] === "root" ? " This capability publishes only its **root**: you can position, size and frame it (margins, borders, background, grid placement) and set inherited values such as colour and font — its inner elements are not stylable." : ""}\n\n` + sectionStyling(id, parts) : "Until its parts are published, style only its root position and size from the surrounding component.\n") + "\n"
    + `## Variants\n\n` + table(["Variant", "Owner"], (c.variants ?? []).map((v) => [code(v), "HUB — place with `styleVariant`, never redeclare"])) + "\n"
    + settingsSection(c.settings) + slotsSection(c.slots)
    + `## Reference\n\n` + table(["Property", "Value"], [["Owner", c.owner], ["Protected", c.protected === null ? "not decided yet" : c.protected ? "yes — placed and styled only; never replaced or rebuilt" : "no — Commerce-owned data and logic, but not marked protected in the catalog"], ["Required on", (c.requiredOn ?? []).length ? c.requiredOn.map(code).join(", ") : "—"], ["Parts", parts.length ? parts.map(code).join(", ") : "not yet published"], ["Supported surfaces", (c.surfaces ?? []).length ? c.surfaces.map(code).join(", ") : "none yet (its interface is not published)"], ["Inputs", c.inputs ? (Object.entries(c.inputs).map(([k, v]) => `${code(k)}: ${code(typeof v === "string" ? v : (v.type ?? "?") + (v.required === false ? "?" : ""))}`).join(", ") || "none") : "not yet published in the catalog" + (usageOf(id, "capability").length ? " — the example usage above shows inputs that work" : "")]])
    + `\n## Boundaries\n\nPrices, stock, cart, checkout and payment logic stay with the HUB and Commerce. Your CSS must never hide mandatory information or block controls. [Protected commerce](/architecture/protected-commerce)\n\n` + protoNote);
}

// ---------- Commerce implementation components (behind the capabilities), extension points, template fragments ----------
const REACHED = {
  "com.cart.items": "on the cart page you place the protected capability [`cart.items`](/components/capabilities/cart.items), which the HUB renders with this component.",
  "com.cart.line-item": "it renders each line inside [`cart.items`](/components/capabilities/cart.items) on the cart page.",
  "com.cart.order-summary": "on the cart page you place the capability [`cart.summary`](/components/capabilities/cart.summary), which the HUB renders with this component.",
  "com.cart.mini-cart": "the HUB renders it from the cart of the storefront header ([`shell.header`](/components/shell/shell.header)). The capability [`cart.entry`](/components/capabilities/cart.entry) is a prototype stand-in and is not placed on HUB pages.",
  "com.cart.mini-line-item": "it renders each line of the header's mini cart ([`shell.header`](/components/shell/shell.header)).",
  "com.search.overlay": "the HUB renders the quick search in its storefront frame. The capability [`search.entry`](/components/capabilities/search.entry) is a prototype stand-in and is not placed on HUB pages. The search **results** page is a surface of its own: you place [`listing.items`](/components/capabilities/listing.items) and its companions on a `search` template.",
  "com.global.account-flyout": "the HUB renders the account menu in its storefront frame. The capability [`account.entry`](/components/capabilities/account.entry) is a prototype stand-in and is not placed on HUB pages.",
};
for (const [id, c] of Object.entries(catalog.commerceImplementation ?? {}).sort(([a], [b]) => a.localeCompare(b))) {
  if (catalog.components[id]) continue;                       // the product card is listed with the components
  items.push({ id, label: c.label ?? "", kind: "Commerce component", href: `/components/commerce/${id}`, overview: c.description ?? "", parts: 0, img: null, protected: false, requiredOn: [], status: c.status?.interface ?? "", tags: [...(c.surfaces ?? []), ...(c.children ?? [])] });
  write(`commerce/${id}.mdx`, front({ title: c.label ?? id, sidebar_label: c.label ?? id, description: c.description ?? id }) + `# ${c.label} · \`${id}\`\n\n` + genNote + statusBox(c.status)
    + `## Overview\n\n${c.description}\n\n` + table(["Property", "Value"], [["Group", "Commerce component (HUB implementation)"], ["HUB surfaces", ((c.surfaces ?? []).map(code).join(", ") || "—") + " — the HUB page types where it is offered today (HUB names; Prism surfaces: [Surfaces and templates](/architecture/surfaces-and-templates))"], ["Contains", (c.children ?? []).length ? c.children.map((x) => `[${code(x)}](/components/commerce/${x})`).join(", ") : "—"]]) + "\n"
    + `## Usage\n\n` + (REACHED[id] ? `Commerce components are the HUB's trusted implementation of Commerce functions. A package does not place this one directly: ${REACHED[id]}\n\n` : "Commerce components are the HUB's trusted implementation of Commerce functions. A package does not place them directly — it places the **Commerce capabilities** (e.g. `listing.items`, `product.gallery`), which the HUB resolves to its trusted components. The exact binding of each capability to these components is published with the catalog lookup.\n\n") + `[Commerce capabilities](/components) · [Protected commerce](/architecture/protected-commerce)\n`);
}
for (const [grp, dir, kind] of [["extensionPoints", "other", "Extension point"], ["templateFragments", "other", "Template fragment"]]) {
  for (const [id, c] of Object.entries(catalog[grp] ?? {})) {
    items.push({ id, label: c.label ?? "", kind, href: `/components/${dir}/${id}`, overview: c.description ?? "", parts: 0, img: null, protected: false, requiredOn: [], status: c.status?.interface ?? "", tags: [] });
    write(`${dir}/${id}.mdx`, front({ title: c.label ?? id, sidebar_label: c.label ?? id }) + `# ${c.label} · \`${id}\`\n\n` + genNote + statusBox(c.status) + `## Overview\n\n${c.description ?? ""}\n`);
  }
}

// ---------- component templates (own components; full metadata from their files) ----------
const tplRoot = join(startersRoot, "templates", "components");
const partsOf = (node, acc = new Set()) => {
  if (Array.isArray(node)) node.forEach((n) => partsOf(n, acc));
  else if (node && typeof node === "object") { const p = node.attrs?.["data-prism-part"]; if (typeof p === "string") p.split(/\s+/).forEach((x) => acc.add(x)); for (const v of Object.values(node)) partsOf(v, acc); }
  return acc;
};
const constraints = (f) => Object.entries(f).filter(([k]) => !["type", "examples", "label", "default"].includes(k)).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join(", ");
for (const id of readdirSync(tplRoot).sort().filter((t) => t !== "empty")) {   // `empty` is the from-scratch skeleton of `heps create component`, not a reusable template
  const files = starters.componentTemplate(id); const doc = parse(files["component.yaml"]); const c = doc[id] ?? Object.values(doc)[0];
  const dialog = files["dialog.yaml"] ? parse(files["dialog.yaml"])?.[id] : undefined; const parts = [...partsOf(c.view)];
  const cssFile = Object.keys(files).find((f) => f.endsWith(".css"));
  items.push({ id, label: id, kind: "Component template", status: "complete (own component)", href: `/components/templates/${id}`, overview: "Copyable starting point for your own component: image, title, text and link, two style variants and an editor dialog.", parts: parts.length, img: ILLUS[id] ? `components/${id}.png` : null, protected: false, requiredOn: [], tags: [...parts, ...Object.keys(c.inputs ?? {})] });
  write(`templates/${id}.mdx`, front({ title: id, sidebar_label: id, description: `Component template ${id}` }) + `# \`${id}\`\n\n` + genNote
    + `## Overview\n\nA **component template**: a copyable starting point for **your own** component. Once copied, the code is yours. Every starter already contains \`${id}\`.\n\n` + illus(id)
    + fence("bash", `npx heps create component my-${id} --from ${id}`)
    + `\n## Anatomy\n\n` + anatomy(id, parts) + "\n"
    + `## Usage\n\n` + sectionUsage(id, "component") + "\n"
    + `## Styling\n\n` + (cssFile ? fence("css", files[cssFile], cssFile) : "") + "\n`__PACKAGE__` becomes your package id when the files are copied.\n\n"
    + `## Variants\n\n` + table(["Variant", "Label", "Selector"], (c.styleVariants ?? []).map((v) => [code(v.id), v.label, code(`:scope[data-prism-style~="${v.id}"]`)])) + "\n"
    + `## Configuration\n\n**Inputs** — content; \`examples\` fill only the isolated component preview (never a page).\n\n` + table(["Input", "Type", "Constraints", "Label", "Examples"], Object.entries(c.inputs ?? {}).map(([k, f]) => [code(k), f.type, constraints(f), f.label, (f.examples ?? []).map((e) => JSON.stringify(e)).join(", ")]))
    + `\n**Settings**\n\n` + table(["Setting", "Type", "Default", "Label"], Object.entries(c.settings ?? {}).map(([k, f]) => [code(k), f.type, f.default === undefined ? "" : JSON.stringify(f.default), f.label]))
    + `\n**Editor dialog**\n\n` + (dialog?.groups ? table(["Group", "Fields"], dialog.groups.map((g) => [g.label, g.fields.map(code).join(", ")])) : "Derived by Studio.\n")
    + `\n## Examples\n\nIn the template the component is one folder with one file per concern (\`component.yaml\`, \`dialog.yaml\`, \`assets.yaml\`, its CSS). \`npx heps create component <name> --from <template>\` copies it into your project as \`components/<name>/\` and lists it in \`package.yaml\`; images go into the package's \`assets.yaml\`.\n\n` + fence("yaml", files["component.yaml"], "component.yaml (template file)") + `\n[Tutorial: Level 1](/get-started/more/level-1) · [Create a component](/develop/create-component)\n\n`
    + `## Reference\n\n` + table(["File", "Purpose"], Object.keys(files).sort().map((f) => [code(f), f === "component.yaml" ? "inputs, settings, variants, view" : f.endsWith(".css") ? "the component stylesheet" : f === "dialog.yaml" ? "editor dialog" : f === "assets.yaml" ? "asset ids → files" : "asset file"]))
    + `\n## Boundaries\n\nYours completely once copied: root, parts and private markup. Keep parts outside unpublished wrappers; published parts, variants and input constraints become your public interface.\n`);
}

// ---------- explorer index ----------
writeFileSync(join(gen, "components.json"), JSON.stringify(items, null, 2));
writeFileSync(join(out, "_category_.json"), JSON.stringify({ label: "Components", position: 1, link: { type: "doc", id: "components/index" } }, null, 2));
for (const [d, label, pos] of [["experience", "Experience components", 1], ["capabilities", "Commerce capabilities", 2], ["commerce", "Commerce components (HUB implementation)", 3], ["shell", "Shell", 4], ["interaction", "Interaction blocks", 5], ["other", "Extension points and fragments", 6], ["templates", "Component templates", 7]])
  writeFileSync(join(out, d, "_category_.json"), JSON.stringify({ label, position: pos }, null, 2));
write("index.mdx", front({ title: "Component Explorer", slug: "/components", sidebar_label: "Component Explorer", sidebar_position: 0, hide_table_of_contents: true }) +
  `import ComponentExplorer from '@site/src/components/ComponentExplorer';\nimport ProjectPreview from '@site/src/components/ProjectPreview';\nimport items from '@site/../docs/_generated/components.json';\n\n# Component Explorer\n\nFind the right building block for your experience. **Core components** and **Commerce capabilities** you place and style; **component templates** you copy and own.\n\n<ComponentExplorer items={items} />\n\n## Preview your own components (prototype)\n\nWith \`npm run dev\` running in your project, connect here and try your own components: change inputs, variant and width, then save the component's YAML or CSS file — the preview updates. This works on the local developer website (\`npm start\` in this repository); the published site cannot reach your computer. The editor's view of the same components (only the fields your policies release) is at \`http://localhost:4321/__heps/editor/\`.\n\n<ProjectPreview />\n\n`
  + `## What the status means\n\n` + table(["Status", "Meaning"], [["parts published", "you can place it and style its public parts"], ["inputs known; parts not yet published", "you can place it and fill its inputs; style only its root until its parts are published"], ["not yet referenceable — catalog ID pending", "the HUB has the component, but it has no catalog ID yet, so a package cannot name it"], ["decided — interface not yet published", "the function is decided; its parts and inputs follow with the next contract text"], ["reached through capabilities", "a HUB implementation behind a Commerce capability; you place the capability, not the component"], ["not placed by packages; no capability published for it yet", "the HUB renders it on its own pages; packages cannot place it today"], ["not yet published (follows with the building-block list)", "an interaction block that is decided; its interface follows"], ["a slot of the product card", "an extension point you fill through the product card\u2019s slot (syntax still open)"], ["not insertable", "a fixed block of a HUB page; packages cannot insert it"]]) + "\n**HUB module kind** on a component page is the HUB's internal name of its implementation, shown for reference only.\n\n"
  + `## Surfaces and their context types\n\n` + table(["Surface", "Context type"], Object.entries(surfaces).map(([s, v]) => [code(s), v.context ? code(v.context) : "not defined yet"])) + "\n" + protoNote);

// ---------- design tokens of the starter theme and the Luma reference theme ----------
const tokensOf = (file, ns) => { const css = readFileSync(file, "utf8"); const r = []; for (const m of css.matchAll(/(--[a-z0-9_-]+)\s*:\s*([^;]+);/gi)) if (m[1].includes(ns) && !r.some((t) => t.name === m[1])) r.push({ name: m[1], value: m[2].trim() }); return r; };
writeFileSync(join(gen, "tokens.json"), JSON.stringify({
  starter: tokensOf(join(startersRoot, "starters", "full-storefront", "files", "styles", "theme.css"), "__PACKAGE__").map((t) => ({ ...t, name: t.name.replace("__PACKAGE__", "my-shop") })),
  luma: tokensOf(join(docs, "_examples", "luma", "luma.design", "styles", "theme.css"), "--luma-"),
}, null, 2));
console.log(`✓ Component Explorer: ${items.length} entries → docs/components/; tokens → docs/_generated/tokens.json`);
