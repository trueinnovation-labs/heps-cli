// `heps package …` and `heps disconnect` against a stand-in HUB on 127.0.0.1 (node --test; run by `npm run verify`).
// The stand-in speaks the package-command protocol of the developer connection: every call carries the developer key as a
// Bearer token; `activate` / `deactivate` without `allowLive` are refused (409 live-change-not-allowed); the install is
// the Marketplace's plan → apply. It checks what the CLI sends; the real rules are the HUB's.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const CLI = join(root, "packages/cli/bin/heps.js");
const KEY = "heps_dc_" + "c".repeat(43);
const seen = [];
let uploadRefusal = null;   // [status, body] the upload answers with
const json = (res, status, body) => { res.writeHead(status, { "content-type": "application/json" }); res.end(JSON.stringify(body)); };
const server = createServer(async (req, res) => {
  const chunks = []; for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks);
  if (req.headers.authorization !== `Bearer ${KEY}`) return json(res, 401, { ok: false, error: { code: "invalid", message: "The developer key is not valid for this HUB." } });
  const body = /json/.test(req.headers["content-type"] ?? "") && raw.length ? JSON.parse(raw.toString()) : null;
  seen.push(`${req.method} ${req.url.split("?")[0]}`);
  if (req.url === "/api/hub/developer-connection/packages") return json(res, 200, { ok: true, packages: [{ packageId: "acme.layouts", version: "1.0.0", name: "Layouts", live: false }] });
  if (req.url === "/api/hub/marketplace/prism-bundle/plan" && req.method === "POST") {
    if (uploadRefusal) return json(res, ...uploadRefusal);
    assert.match(req.headers["content-type"], /application\/zip/);
    assert.equal(raw.subarray(0, 2).toString(), "PK");
    return json(res, 200, { status: "ready", members: [{ packageId: "acme.layouts", version: "1.0.0", action: "install" }], problems: [], sha256: "s1", stagingId: "st1" });
  }
  if (req.url.startsWith("/api/hub/marketplace/prism-bundle/plan?stagingId=") && req.method === "DELETE") return json(res, 200, { discarded: true });
  if (req.url === "/api/hub/marketplace/prism-bundle/apply") {
    assert.deepEqual(body, { stagingId: "st1", sha256: "s1", plan: { status: "ready", members: [{ packageId: "acme.layouts", version: "1.0.0", action: "install" }] } });
    return json(res, 200, { status: "installed", installed: ["acme.layouts"], unchanged: [] });
  }
  if (req.url === "/api/hub/developer-connection/packages/activate" || req.url === "/api/hub/developer-connection/packages/deactivate") {
    if (body.allowLive !== true) return json(res, 409, { ok: false, error: { code: "live-change-not-allowed", message: "This command changes what every visitor sees — run it again with --allow-live." } });
    if (req.url.endsWith("/activate")) {
      if (!body.confirmed) return json(res, 200, { ok: false, result: { status: "confirm", replacing: ["Luma"], replacingIds: ["hub.pack.luma-sample"], pages: [{ routeId: "home", label: "Home" }], takesOver: [{ routeId: "pdp", label: "Product page" }] } });
      assert.deepEqual(body.confirmed, { routeIds: ["home"], replacingIds: ["hub.pack.luma-sample"], takeoverIds: ["pdp"] });
      return json(res, 200, { ok: true, result: { status: "live" } });
    }
    return json(res, 200, { ok: true, result: { status: "offline", releasedRouteIds: [] } });
  }
  if (req.url === "/api/hub/developer-connection/packages/uninstall") {
    if (!body.expectedRemoving) return json(res, 200, { ok: true, plan: { status: "ready", rootId: body.packageId, removing: [body.packageId], kept: [] } });
    return json(res, 200, { ok: true, result: { status: "uninstalled" } });
  }
  json(res, 404, {});
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const url = `http://127.0.0.1:${server.address().port}`;

const work = mkdtempSync(join(tmpdir(), "heps-package-"));
const project = join(work, "project");
const config = join(work, "config");
cpSync(join(root, "docs/_examples/layouts"), project, { recursive: true });
mkdirSync(join(project, ".heps"), { recursive: true });
writeFileSync(join(project, ".heps", "connection.json"), JSON.stringify({ version: 1, name: "Shop", hub: { url, environment: "development" }, connectionId: "dc_9" }));
mkdirSync(config, { recursive: true, mode: 0o700 });
writeFileSync(join(config, "credentials.json"), JSON.stringify({ connections: { dc_9: { hub: url, key: KEY, expiresAt: new Date(Date.now() + 86_400_000).toISOString() } } }), { mode: 0o600 });
const heps = (...args) => new Promise((resolve) => {
  const p = spawn(process.execPath, [CLI, ...args], { cwd: project, env: { ...process.env, HEPS_CONFIG_DIR: config, NO_COLOR: "1" }, stdio: ["ignore", "pipe", "pipe"] });
  let out = ""; p.stdout.on("data", (d) => (out += d)); p.stderr.on("data", (d) => (out += d));
  p.on("close", (code) => resolve({ code, out }));
});
test.after(() => { server.close(); rmSync(work, { recursive: true, force: true }); });

test("package status lists the HUB's packages with the developer key; the key is never printed", async () => {
  const r = await heps("package", "status");
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /acme\.layouts\s+1\.0\.0\s+installed/);
  assert.doesNotMatch(r.out, /heps_dc_/);
});

test("package install --dry-run builds, shows the plan and discards it; install --yes applies exactly that plan", async () => {
  seen.length = 0;
  const dry = await heps("package", "install", "--dry-run");
  assert.equal(dry.code, 0, dry.out);
  assert.match(dry.out, /install\s+acme\.layouts 1\.0\.0/);
  assert.match(dry.out, /Dry run: nothing was installed\./);
  assert.deepEqual(seen, ["POST /api/hub/marketplace/prism-bundle/plan", "DELETE /api/hub/marketplace/prism-bundle/plan"]);
  const r = await heps("package", "install", "--yes");
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /installed: acme\.layouts — not live yet/);
});

test("package install without a terminal and without --yes asks for --yes (exit 4) and discards the plan", async () => {
  seen.length = 0;
  const r = await heps("package", "install");
  assert.equal(r.code, 4, r.out);
  assert.match(r.out, /E_CONFIRMATION/);
  assert.ok(seen.includes("DELETE /api/hub/marketplace/prism-bundle/plan"));
});

test("package activate: without --allow-live refused (exit 4); with it the HUB's plan, then exactly that plan (--yes)", async () => {
  const no = await heps("package", "activate", "acme.layouts");
  assert.equal(no.code, 4, no.out);
  assert.match(no.out, /--allow-live/);
  const r = await heps("package", "activate", "acme.layouts", "--allow-live", "--yes");
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /replaces\s+Luma/);
  assert.match(r.out, /takes over Product page/);
  assert.match(r.out, /acme\.layouts is live/);
});

test("package deactivate --allow-live and package uninstall --yes (plan, then the confirmed list)", async () => {
  assert.equal((await heps("package", "deactivate", "acme.layouts", "--allow-live", "--yes")).code, 0);
  const u = await heps("package", "uninstall", "acme.layouts", "--yes");
  assert.equal(u.code, 0, u.out);
  assert.match(u.out, /removes\s+acme\.layouts/);
  assert.match(u.out, /uninstalled: acme\.layouts/);
  assert.equal((await heps("package", "uninstall")).code, 2);
});

test("upload refusals: the HUB's message is shown; a HUB without developer mode is E_SYNC_DISABLED", async () => {
  uploadRefusal = [403, { error: "forbidden", message: "Your HUB role does not allow installing packages." }];
  const denied = await heps("package", "install", "--json", "--yes");
  assert.equal(denied.code, 3, denied.out);
  assert.match(denied.out, /"E_AUTH"[\s\S]*does not allow installing packages/);
  uploadRefusal = [404, { error: "upload-not-available" }];
  const off = await heps("package", "install", "--json", "--yes");
  assert.match(off.out, /"E_SYNC_DISABLED"/);
  uploadRefusal = null;
});
test("heps auth points to heps connect; disconnect removes the project's key and connection", async () => {
  const a = await heps("auth", "login");
  assert.equal(a.code, 2);
  assert.match(a.out, /The login is heps connect <file>/);
  const d = await heps("disconnect");
  assert.equal(d.code, 0, d.out);
  assert.match(d.out, /revoke it in the HUB: Access → Users → Developer keys/);
  assert.equal(existsSync(join(project, ".heps", "connection.json")), false);
  assert.deepEqual(JSON.parse(readFileSync(join(config, "credentials.json"), "utf8")).connections, {});
  const after = await heps("package", "status");
  assert.equal(after.code, 3);
});
