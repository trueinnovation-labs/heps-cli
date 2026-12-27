// `heps connect` / `heps sync` against a stand-in HUB on 127.0.0.1 (node --test; run by `npm run verify`).
// The stand-in speaks the developer-connection protocol: POST /api/hub/developer-connection/activate (JSON) and
// /sync (multipart, Bearer developer key). It checks what the CLI sends; the real validation is the HUB's.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { chmodSync, cpSync, mkdtempSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const CLI = join(root, "packages/cli/bin/heps.js");
const TOKEN = "heps_act_" + "a".repeat(43);
const KEY = "heps_dc_" + "b".repeat(43);

const hub = { mode: "ok", activations: 0, received: null, catalog: true };
const HUB_CATALOG = { contract: "prism/1.2", components: { "exp.home.hero": {}, "exp.category.acme-banner": { group: "exp", origin: { kind: "trusted-extension" } } }, capabilities: {} };
const json = (res, status, body) => { res.writeHead(status, { "content-type": "application/json" }); res.end(JSON.stringify(body)); };
const server = createServer(async (req, res) => {
  const chunks = []; for await (const c of req) chunks.push(c);
  const body = Buffer.concat(chunks);
  if (hub.mode === "disabled") return json(res, 404, { ok: false, error: { code: "sync-disabled", message: "x" } });
  if (hub.mode === "redirect") { res.writeHead(307, { location: "http://127.0.0.1:9/elsewhere" }); return res.end(); }
  if (hub.mode === "odd") return json(res, 200, { ok: true });
  if (req.url === "/api/hub/developer-connection/activate") {
    const input = JSON.parse(body.toString());
    if (input.token !== TOKEN) return json(res, 401, { ok: false, error: { code: "invalid", message: "The developer key is not valid for this HUB." } });
    if (hub.activations++ > 0) return json(res, 401, { ok: false, error: { code: "used", message: "This activation key was already used." } });
    return json(res, 200, { ok: true, connectionId: input.connectionId, name: "Shop", member: { name: "Dana" },
      hub: { url: "ignored", environment: "development" }, developerKey: { key: KEY, expiresAt: new Date(Date.now() + 86_400_000).toISOString() } });
  }
  if (req.url === "/api/hub/developer-connection/catalog") {
    if (!hub.catalog) return json(res, 404, {});
    if (req.method !== "GET" || req.headers.authorization !== `Bearer ${KEY}`) return json(res, 401, { ok: false, error: { code: "invalid", message: "x" } });
    return json(res, 200, { hub: { url, environment: "development" }, catalog: HUB_CATALOG });
  }
  if (req.url === "/api/hub/developer-connection/sync") {
    if (req.headers.authorization !== `Bearer ${KEY}`) return json(res, 401, { ok: false, error: { code: "invalid", message: "x" } });
    if (hub.mode === "revoked") return json(res, 401, { ok: false, error: { code: "revoked", message: "x" } });
    if (hub.mode === "expired") return json(res, 401, { ok: false, error: { code: "expired", message: "x" } });
    const form = await new Request("http://x/", { method: "POST", headers: { "content-type": req.headers["content-type"] }, body }).formData();
    hub.received = form.getAll("file").map((f) => f.name);
    if (hub.mode === "invalid") return json(res, 422, { ok: false, error: { code: "validation-failed", message: "Package validation failed" }, findings: ["packages/shop/package.yaml: bad"] });
    return json(res, 200, { ok: true, developerUrl: "http://127.0.0.1/hub/studio/developer",
      packages: [{ packageId: "shop", outcome: "installed", version: "1.0.0-dev", pages: [], reasons: [], diagnostics: [] }] });
  }
  json(res, 404, {});
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const url = `http://127.0.0.1:${server.address().port}`;

const work = mkdtempSync(join(tmpdir(), "heps-connect-"));
const project = join(work, "project");
const config = join(work, "config");
mkdirSync(join(project, "packages", "shop", "components"), { recursive: true });
writeFileSync(join(project, "packages", "shop", "package.yaml"), "id: shop\n");
writeFileSync(join(project, "packages", "shop", "components", "a.yaml"), "x: 1\n");
writeFileSync(join(project, "packages", "shop", ".secret"), "never uploaded\n");
mkdirSync(join(project, "packages", "shop", "node_modules"), { recursive: true });
writeFileSync(join(project, "packages", "shop", "node_modules", "x.js"), "never uploaded\n");
const connectionFile = (over = {}) => {
  const p = join(work, `c${Math.random().toString(16).slice(2)}.heps-connection.json`);
  writeFileSync(p, JSON.stringify({ version: 1, name: "Shop", hub: { url, environment: "development" }, connectionId: "dc_1",
    authentication: { type: "activation-token", token: TOKEN, expiresAt: new Date(Date.now() + 3_600_000).toISOString() }, ...over }));
  return p;
};
const heps = (...args) => new Promise((resolve) => {
  const p = spawn(process.execPath, [CLI, ...args], { cwd: project, env: { ...process.env, HEPS_CONFIG_DIR: config, NO_COLOR: "1" } });
  let out = ""; p.stdout.on("data", (d) => (out += d)); p.stderr.on("data", (d) => (out += d));
  p.on("close", (code) => resolve({ code, out }));
});

test.after(() => { server.close(); rmSync(work, { recursive: true, force: true }); });

test("sync before connect: 'Connect your project to a HUB first.' (exit 3)", async () => {
  const r = await heps("sync");
  assert.equal(r.code, 3);
  assert.match(r.out, /Connect your project to a HUB first\./);
});

test("connect: https required except loopback (exit 2), missing file (exit 2)", async () => {
  const r = await heps("connect", connectionFile({ hub: { url: "http://hub.example.test", environment: "x" } }));
  assert.equal(r.code, 2);
  assert.match(r.out, /must use https:\/\//);
  assert.equal((await heps("connect")).code, 2);
});

test("connect: redeems once, stores the key for the user only, the project file holds identifiers only", async () => {
  const file = connectionFile();
  const r = await heps("connect", file);
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, new RegExp(`Target HUB: ${url} \\(development\\)`));
  assert.doesNotMatch(r.out, /heps_(act|dc)_[a-z]{8}/);
  const projectFile = readFileSync(join(project, ".heps", "connection.json"), "utf8");
  assert.doesNotMatch(projectFile, /heps_/);
  assert.deepEqual(JSON.parse(projectFile), { version: 1, name: "Shop", hub: { url, environment: "development" }, connectionId: "dc_1" });
  assert.equal(statSync(join(config, "credentials.json")).mode & 0o777, 0o600);
  // #471 S5 — connect already pins this HUB's catalog: the first heps check knows its trusted components
  assert.match(r.out, /\.heps\/catalog\.json pinned from the HUB \(2 components\)/);
  assert.ok(JSON.parse(readFileSync(join(project, ".heps", "catalog.json"), "utf8")).components["exp.category.acme-banner"]);
  const again = await heps("connect", file);
  assert.equal(again.code, 3);
  assert.match(again.out, /already used/);
});

test("sync: uploads packages/** without dot files and node_modules, shows the target (exit 0)", async () => {
  hub.mode = "ok";
  const r = await heps("sync");
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /installed {2}shop 1\.0\.0-dev/);
  assert.deepEqual(hub.received.sort(), ["packages/shop/components/a.yaml", "packages/shop/package.yaml"]);
  const j = await heps("sync", "--json");
  assert.equal(JSON.parse(j.out).hub.url, url);
});

test("sync refusals: validation (1), expired (3), revoked (3), disabled (3), unreachable (5) — no stack traces", async () => {
  const cases = [["invalid", 1, /Package validation failed/], ["expired", 3, /Development access expired\./],
    ["revoked", 3, /Development access has been revoked\./], ["disabled", 3, /Development synchronisation is disabled\./]];
  for (const [mode, code, message] of cases) {
    hub.mode = mode;
    const r = await heps("sync");
    assert.equal(r.code, code, `${mode}: ${r.out}`);
    assert.match(r.out, message);
    assert.doesNotMatch(r.out, /\n\s+at /);
  }
  hub.mode = "ok";
  const conn = JSON.parse(readFileSync(join(project, ".heps", "connection.json"), "utf8"));
  const creds = JSON.parse(readFileSync(join(config, "credentials.json"), "utf8"));
  const dead = "http://127.0.0.1:9";   // discard port: nothing listens
  writeFileSync(join(project, ".heps", "connection.json"), JSON.stringify({ ...conn, hub: { ...conn.hub, url: dead } }));
  creds.connections.dc_1.hub = dead;
  writeFileSync(join(config, "credentials.json"), JSON.stringify(creds));
  const r = await heps("sync");
  assert.equal(r.code, 5, r.out);
  assert.match(r.out, /HUB is currently unreachable\./);
});

test("sync: project over the limit is refused before upload (exit 1)", async () => {
  const big = join(work, "big");
  cpSync(project, big, { recursive: true });
  writeFileSync(join(big, "packages", "shop", "huge.bin"), Buffer.alloc(10_000_001));
  const p = spawn(process.execPath, [CLI, "sync"], { cwd: big, env: { ...process.env, HEPS_CONFIG_DIR: config, NO_COLOR: "1" } });
  const code = await new Promise((r) => p.on("close", r));
  assert.equal(code, 1);
});

test("connect hardening: no redirects, unexpected answers and unreadable credentials are refused; wide rights are tightened", async () => {
  const p2 = join(work, "p2"); cpSync(join(project, "packages"), join(p2, "packages"), { recursive: true });
  const cfg = join(work, "cfg2");
  const run = (...args) => new Promise((resolve) => {
    const p = spawn(process.execPath, [CLI, ...args], { cwd: p2, env: { ...process.env, HEPS_CONFIG_DIR: cfg, NO_COLOR: "1" } });
    let out = ""; p.stdout.on("data", (d) => (out += d)); p.stderr.on("data", (d) => (out += d));
    p.on("close", (code) => resolve({ code, out }));
  });
  hub.activations = 0;
  hub.mode = "redirect";
  let r = await run("connect", connectionFile());
  assert.equal(r.code, 5, r.out); assert.match(r.out, /does not follow redirects/);
  hub.mode = "odd";
  r = await run("connect", connectionFile());
  assert.equal(r.code, 5, r.out); assert.match(r.out, /unexpected form/); assert.doesNotMatch(r.out, /\n\s+at /);
  hub.mode = "ok";
  mkdirSync(cfg, { recursive: true }); writeFileSync(join(cfg, "credentials.json"), "{ not json");
  r = await run("connect", connectionFile());
  assert.equal(r.code, 2, r.out); assert.match(r.out, /E_CREDENTIALS/);
  assert.equal(readFileSync(join(cfg, "credentials.json"), "utf8"), "{ not json");   // never overwritten
  writeFileSync(join(cfg, "credentials.json"), JSON.stringify({ version: 1, connections: { other: { hub: "x", key: "k" } } }));
  chmodSync(join(cfg, "credentials.json"), 0o644); chmodSync(cfg, 0o755);
  hub.activations = 0;
  r = await run("connect", connectionFile());
  assert.equal(r.code, 0, r.out);
  assert.equal(statSync(join(cfg, "credentials.json")).mode & 0o777, 0o600);
  assert.equal(statSync(cfg).mode & 0o777, 0o700);
  assert.ok(JSON.parse(readFileSync(join(cfg, "credentials.json"), "utf8")).connections.other, "other connections are kept");
});


test("#471 S5 — sync pins the HUB's catalog as .heps/catalog.json (core + released trusted components); an older HUB leaves it", async () => {
  hub.mode = "ok"; hub.catalog = true;
  // the project and the stored key point at the stand-in HUB again (an earlier case pointed them at a dead port)
  const conn = JSON.parse(readFileSync(join(project, ".heps", "connection.json"), "utf8"));
  const creds = JSON.parse(readFileSync(join(config, "credentials.json"), "utf8"));
  writeFileSync(join(project, ".heps", "connection.json"), JSON.stringify({ ...conn, hub: { ...conn.hub, url } }));
  creds.connections.dc_1.hub = url;
  writeFileSync(join(config, "credentials.json"), JSON.stringify(creds));
  const pinned = join(project, ".heps", "catalog.json");
  rmSync(pinned, { force: true });
  const r = await heps("sync");
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /\.heps\/catalog\.json pinned from the HUB \(2 components\)/);
  assert.deepEqual(JSON.parse(readFileSync(pinned, "utf8")), HUB_CATALOG);
  // a HUB without the catalog call: the sync still succeeds, the pinned file stays as it is
  hub.catalog = false;
  writeFileSync(pinned, JSON.stringify({ contract: "prism/1.2", components: {} }));
  const older = await heps("sync");
  assert.equal(older.code, 0, older.out);
  assert.match(older.out, /\.heps\/catalog\.json not refreshed \(HTTP 404\)/);
  assert.deepEqual(JSON.parse(readFileSync(pinned, "utf8")), { contract: "prism/1.2", components: {} });
  hub.catalog = true;
});
