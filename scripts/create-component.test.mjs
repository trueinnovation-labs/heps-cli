// `heps create component` registers the new component under the one existing `components:` key of package.yaml,
// whatever list form the package uses (node --test; run by `npm run verify`).
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { addComponentEntry } from "../packages/cli/lib/component.js";

const root = new URL("..", import.meta.url).pathname;
const CLI = join(root, "packages/cli/bin/heps.js");
const head = 'id: shop\nversion: "1.0.0"\ncontract: prism/1.2\n';

function create(components) {
  const dir = mkdtempSync(join(tmpdir(), "heps-cc-"));
  mkdirSync(join(dir, "packages/shop"), { recursive: true });
  writeFileSync(join(dir, "packages/shop/package.yaml"), head + components);
  const r = spawnSync("node", [CLI, "create", "component", "promo", "--package", "shop", "--yes"], { cwd: dir, encoding: "utf8" });
  const pk = readFileSync(join(dir, "packages/shop/package.yaml"), "utf8");
  rmSync(dir, { recursive: true, force: true });
  return { status: r.status, pk, keys: (pk.match(/^components:/gm) ?? []).length };
}

test("inline list with an entry (Luma reference form) keeps one key and both entries", () => {
  const r = create("components: [components.yaml]\n");
  assert.equal(r.status, 0);
  assert.equal(r.keys, 1, r.pk);
  assert.match(r.pk, /^components:\n  - components\.yaml\n  - components\/promo\/component\.yaml$/m);
});

test("empty inline list becomes a block list with the new entry", () => {
  const r = create("components: []\n");
  assert.equal(r.status, 0);
  assert.equal(r.keys, 1, r.pk);
  assert.match(r.pk, /^components:\n  - components\/promo\/component\.yaml$/m);
});

test("block list gets the entry appended", () => {
  const r = create("components:\n  - components/hero/component.yaml\n");
  assert.equal(r.status, 0);
  assert.equal(r.keys, 1, r.pk);
  assert.match(r.pk, /^components:\n  - components\/hero\/component\.yaml\n  - components\/promo\/component\.yaml$/m);
});

test("no list yet: one commented block is added", () => {
  const r = create("");
  assert.equal(r.status, 0);
  assert.equal(r.keys, 1, r.pk);
  assert.match(r.pk, /^components:\n  - components\/promo\/component\.yaml$/m);
});

const E = "  - components/promo/component.yaml";
test("inline list: a trailing comment is kept, quoted items with commas stay whole", () => {
  assert.equal(addComponentEntry("components: [a.yaml, 'b, c.yaml'] # mine\n", E),
    "components: # mine\n  - a.yaml\n  - 'b, c.yaml'\n" + E + "\n");
});

test("an inline list under another key is not taken for the components list", () => {
  const pk = "requires: [base]\ncomponents: [x.yaml]\n";
  assert.equal(addComponentEntry(pk, E), "requires: [base]\ncomponents:\n  - x.yaml\n" + E + "\n");
});

test("a flow list over several lines is refused before anything is written", () => {
  assert.equal(addComponentEntry("components: [\n  a.yaml\n]\n", E), null);
  const dir = mkdtempSync(join(tmpdir(), "heps-cc-"));
  mkdirSync(join(dir, "packages/shop"), { recursive: true });
  writeFileSync(join(dir, "packages/shop/package.yaml"), head + "components: [\n  a.yaml\n]\n");
  const r = spawnSync("node", [CLI, "create", "component", "promo", "--package", "shop", "--yes"], { cwd: dir, encoding: "utf8" });
  assert.notEqual(r.status, 0);
  assert.match(r.stderr + r.stdout, /cannot extend/);
  assert.equal(existsSync(join(dir, "packages/shop/components/promo")), false);
  rmSync(dir, { recursive: true, force: true });
});
