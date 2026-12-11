// The interactive component preview of `heps dev` (PROTOTYPE): the project description, one component with chosen
// values, the editor view, and access only from local pages (node --test; run by `npm run verify`).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { request } from "node:http";
import { cpSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const CLI = join(root, "packages/cli/bin/heps.js");
const PORT = 4300 + Math.floor(Math.random() * 400);
const base = `http://127.0.0.1:${PORT}`;
let dir, dev;

before(async () => {
  dir = mkdtempSync(join(tmpdir(), "heps-dp-"));
  cpSync(join(root, "packages/starters/storefronts/luma"), dir, { recursive: true });
  dev = spawn("node", [CLI, "dev", "--port", String(PORT)], { cwd: dir, stdio: ["ignore", "pipe", "pipe"] });
  for (let i = 0; i < 120; i++) {
    try { if ((await fetch(base + "/")).ok) return; } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error("heps dev did not start");
});
after(() => { dev?.kill(); rmSync(dir, { recursive: true, force: true }); });

test("interface describes own components and the fields policies release per placement", async () => {
  const r = await (await fetch(base + "/__heps/interface")).json();
  assert.equal(r.ok, true, JSON.stringify(r.diagnostics));
  assert.ok(r.components.some((c) => c.ref === "luma.storefront:luma-block"));
  const hero = r.placements.find((p) => p.instance === "hero");
  assert.ok(hero && Array.isArray(hero.released) && hero.released.includes("title"));
});

test("one component renders with chosen values and variant; an unknown variant fails closed visibly", async () => {
  const a = (args) => base + "/c/luma.storefront/luma-block/live?a=" + encodeURIComponent(JSON.stringify(args));
  const ok = await (await fetch(a({ inputs: { title: "Chosen value" }, styleVariant: "hero" }))).text();
  assert.match(ok, /Chosen value/);
  assert.match(ok, /data-prism-style="hero"/);
  assert.match(ok, /PROTOTYPE/);
  const bad = await (await fetch(a({ styleVariant: "nope" }))).text();
  assert.match(bad, /data-heps-error="E_REF_UNRESOLVED"/);
  const invalid = await fetch(base + "/c/luma.storefront/luma-block/live?a=%7Bnot-json");
  assert.equal(invalid.status, 422);
});

test("the editor view is served; the description is shared only with local pages", async () => {
  assert.match(await (await fetch(base + "/__heps/editor/")).text(), /editor click-dummy/);
  const local = await fetch(base + "/__heps/interface", { headers: { origin: "http://localhost:3000" } });
  assert.equal(local.headers.get("access-control-allow-origin"), "http://localhost:3000");
  const foreign = await fetch(base + "/__heps/interface", { headers: { origin: "https://example.com" } });
  assert.equal(foreign.headers.get("access-control-allow-origin"), null);
});

test("a request with a foreign Host header is refused (no DNS rebinding)", async () => {
  const status = await new Promise((ok, fail) => {
    const r = request({ host: "127.0.0.1", port: PORT, path: "/__heps/interface", headers: { host: "attacker.example" } }, (res) => { res.resume(); ok(res.statusCode); });
    r.on("error", fail); r.end();
  });
  assert.equal(status, 403);
});
