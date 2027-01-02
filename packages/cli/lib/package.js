// `heps package install | status | activate | deactivate | uninstall` — package commands against the connected HUB
// (PREVIEW). The login is the developer key of `heps connect`; what you may do is your role in the HUB (the same rights as
// in the Marketplace and Studio). Commands that change what every visitor sees need `--allow-live`. The HUB records every
// command, refused ones too. The key is never printed.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline/promises";
import * as engine from "@trueinnovation/heps-core/engine";
import { EXIT, emitError, paint } from "./out.js";
import { connectedHub, request, refusal } from "./connect.js";

const BASE = "/api/hub/developer-connection/packages";
const BUNDLE = "/api/hub/marketplace/prism-bundle";

/** The HUB's answers carry the error as `{ code, message }` (package commands) or as a code string plus an optional message (the upload). */
const refused = (json, res, body, hub) => refusal(json, res, typeof body?.error === "string"
  ? { error: { code: body.error === "upload-not-available" ? "sync-disabled" : body.error, message: body.message ?? MESSAGES[body.error] ?? `The HUB refused the request (${body.error}).` } }
  : body, hub);
const MESSAGES = {
  "forbidden": "Your HUB role does not allow this command.",
  "upload-not-available": "Package installs are available on a Developer HUB only.",
  "not-loopback": "This Developer HUB accepts connections from this machine only.",
  "plan-changed": "The HUB changed since the plan was made — run the command again.",
};

async function confirm(question, yes, json) {
  if (yes) return true;
  if (json || !process.stdin.isTTY) return false;
  const rl = createInterface({ input: process.stdin, output: process.stderr });
  try { return /^y(es)?$/i.test((await rl.question(`${question} [y/N] `)).trim()); } finally { rl.close(); }
}
/** Not confirmed: without a terminal (or with --json) the command needs --yes; a person who answered no cancelled it. */
const declined = (json, what) => (json || !process.stdin.isTTY ? emitError(json, "E_CONFIRMATION", `${what} — confirm with --yes (no terminal to ask).`, EXIT.conflict) : EXIT.cancelled);
const auth = (key, extra = {}) => ({ authorization: `Bearer ${key}`, ...extra });
const post = (hub, key, path, body) => request(`${hub.url}${path}`, { method: "POST", headers: auth(key, { "content-type": "application/json" }), body: JSON.stringify(body) });
const out = (json, data, lines) => { if (json) console.log(JSON.stringify(data, null, 2)); else console.log(lines.join("\n")); };

// ─── status ───────────────────────────────────────────────────────────────────
export const STATUS_OPTIONS = {};
export async function status(values) {
  const json = !!values.json;
  const c = connectedHub(json); if (typeof c === "number") return c;
  const { res, body } = await request(`${c.hub.url}${BASE}`, { method: "GET", headers: auth(c.key) });
  if (!res || !res.ok || !Array.isArray(body?.packages)) return res ? refused(json, res, body, c.hub) : emitError(json, "E_UNREACHABLE", "The HUB is not reachable.", EXIT.unreachable);
  out(json, { ok: true, hub: c.hub, packages: body.packages },
    body.packages.length ? body.packages.map((p) => `  ${p.packageId.padEnd(28)} ${String(p.version).padEnd(10)} ${p.live ? paint("32", "live") : "installed"}`) : ["  no packages installed"]);
  return EXIT.ok;
}

// ─── install ──────────────────────────────────────────────────────────────────
export const INSTALL_OPTIONS = {
  "dry-run": { type: "boolean", description: "show the plan only; nothing is installed" },
  yes: { type: "boolean", description: "install the plan without asking" },
};
export async function install(values) {
  const json = !!values.json;
  const c = connectedHub(json); if (typeof c === "number") return c;
  const built = engine.build(c.dir, join(c.dir, "dist"));
  if (!built.ok || !built.bundles?.length) return emitError(json, "E_INVALID", "the project does not build — run heps check.", EXIT.invalid);
  const zip = readFileSync(join(c.dir, built.bundles[0]));
  const planned = await request(`${c.hub.url}${BUNDLE}/plan`, { method: "POST", headers: auth(c.key, { "content-type": "application/zip", "content-length": String(zip.length) }), body: zip });
  if (!planned.res || !planned.res.ok || !planned.body?.status) return planned.res ? refused(json, planned.res, planned.body, c.hub) : emitError(json, "E_UNREACHABLE", "The HUB is not reachable.", EXIT.unreachable);
  const plan = planned.body;
  const lines = [...(plan.members ?? []).map((m) => `  ${m.action === "install" ? paint("32", "install  ") : "unchanged"}  ${m.packageId} ${m.version}`),
    ...(plan.problems ?? []).map((p) => `  ${paint("31", "problem")}    ${p.packageId ?? ""} ${p.message}`), ...(plan.notes ?? []).map((n) => `  note       ${n.packageId} ${n.message}`)];
  const discard = () => plan.stagingId && request(`${c.hub.url}${BUNDLE}/plan?stagingId=${encodeURIComponent(plan.stagingId)}`, { method: "DELETE", headers: auth(c.key) });
  if (plan.status !== "ready" || values["dry-run"]) {
    await discard();
    out(json, { ok: plan.status !== "refused", dryRun: !!values["dry-run"], hub: c.hub, plan }, [...lines, plan.status === "ready" ? "Dry run: nothing was installed." : `Plan: ${plan.status}.`]);
    return plan.status === "refused" ? EXIT.invalid : EXIT.ok;
  }
  if (!json) console.log(lines.join("\n"));
  if (!(await confirm("Install these packages?", values.yes, json))) { await discard(); return declined(json, "the install"); }
  const applied = await post(c.hub, c.key, `${BUNDLE}/apply`, { stagingId: plan.stagingId, sha256: plan.sha256, plan: { status: plan.status, members: plan.members } });
  if (!applied.res || !applied.res.ok) return applied.res ? refused(json, applied.res, applied.body, c.hub) : emitError(json, "E_UNREACHABLE", "The HUB is not reachable.", EXIT.unreachable);
  const ok = applied.body?.status === "installed" || applied.body?.status === "nothing-to-do";
  out(json, { ok, hub: c.hub, result: applied.body }, [ok ? `${paint("32", "✓")} installed: ${(applied.body.installed ?? []).join(", ") || "nothing new"} — not live yet (heps package activate <id> --allow-live)` : `${paint("31", "✗")} ${applied.body?.status}: ${MESSAGES[applied.body?.status] ?? ""}`]);
  return ok ? EXIT.ok : EXIT.conflict;
}

// ─── activate / deactivate ────────────────────────────────────────────────────
export const LIVE_OPTIONS = {
  "allow-live": { type: "boolean", description: "confirm that this changes what every visitor sees (required)" },
  yes: { type: "boolean", description: "carry out the plan the HUB shows without asking" },
};
const idOf = (json, positionals) => (positionals[0] ? positionals[0] : emitError(json, "E_INPUT_MISSING", "usage: name the package id (heps package status lists them).", EXIT.usage));

export async function activate(values, positionals) {
  const json = !!values.json;
  const packageId = idOf(json, positionals); if (typeof packageId === "number") return packageId;
  const c = connectedHub(json); if (typeof c === "number") return c;
  const ask = (confirmed) => post(c.hub, c.key, `${BASE}/activate`, { packageId, allowLive: !!values["allow-live"], ...(confirmed ? { confirmed } : {}) });
  let { res, body } = await ask();
  if (!res || !body?.result) return res ? refused(json, res, body, c.hub) : emitError(json, "E_UNREACHABLE", "The HUB is not reachable.", EXIT.unreachable);
  if (body.result.status === "confirm") {
    const r = body.result;
    if (!json) console.log([...(r.replacing ?? []).map((n) => `  replaces   ${n}`), ...(r.pages ?? []).map((p) => `  releases   ${p.label}`), ...(r.takesOver ?? []).map((p) => `  takes over ${p.label}`)].join("\n"));
    if (!(await confirm(`Make ${packageId} live?`, values.yes, json))) return declined(json, `${packageId} changes live pages`);
    ({ res, body } = await ask({ routeIds: r.pages.map((p) => p.routeId), replacingIds: r.replacingIds, takeoverIds: r.takesOver.map((p) => p.routeId) }));
    if (!res || !body?.result) return res ? refused(json, res, body, c.hub) : emitError(json, "E_UNREACHABLE", "The HUB is not reachable.", EXIT.unreachable);
  }
  out(json, { ok: body.ok, hub: c.hub, packageId, result: body.result }, [body.ok ? `${paint("32", "✓")} ${packageId} is live` : `${paint("31", "✗")} ${packageId}: ${body.result.status}${body.result.pageLabel ? ` (${body.result.pageLabel})` : ""}`]);
  return body.ok ? EXIT.ok : EXIT.conflict;
}

export async function deactivate(values, positionals) {
  const json = !!values.json;
  const packageId = idOf(json, positionals); if (typeof packageId === "number") return packageId;
  const c = connectedHub(json); if (typeof c === "number") return c;
  const ask = (confirmedRouteIds) => post(c.hub, c.key, `${BASE}/deactivate`, { packageId, allowLive: !!values["allow-live"], ...(confirmedRouteIds ? { confirmedRouteIds } : {}) });
  let { res, body } = await ask();
  if (!res || !body?.result) return res ? refused(json, res, body, c.hub) : emitError(json, "E_UNREACHABLE", "The HUB is not reachable.", EXIT.unreachable);
  if (body.result.status === "confirm-release") {
    if (!json) console.log(body.result.pages.map((p) => `  returns to the default  ${p.label}`).join("\n"));
    if (!(await confirm(`Take ${packageId} offline?`, values.yes, json))) return declined(json, `${packageId} is used by Studio pages`);
    ({ res, body } = await ask(body.result.pages.map((p) => p.routeId)));
    if (!res || !body?.result) return res ? refused(json, res, body, c.hub) : emitError(json, "E_UNREACHABLE", "The HUB is not reachable.", EXIT.unreachable);
  }
  out(json, { ok: body.ok, hub: c.hub, packageId, result: body.result }, [body.ok ? `${paint("32", "✓")} ${packageId} is offline` : `${paint("31", "✗")} ${packageId}: ${body.result.status}${body.result.pageLabel ? ` (${body.result.pageLabel})` : ""}`]);
  return body.ok ? EXIT.ok : EXIT.conflict;
}

// ─── uninstall ────────────────────────────────────────────────────────────────
export const UNINSTALL_OPTIONS = { yes: { type: "boolean", description: "uninstall the plan without asking" } };
export async function uninstall(values, positionals) {
  const json = !!values.json;
  const packageId = idOf(json, positionals); if (typeof packageId === "number") return packageId;
  const c = connectedHub(json); if (typeof c === "number") return c;
  const planned = await post(c.hub, c.key, `${BASE}/uninstall`, { packageId });
  if (!planned.res || !planned.body?.plan) return planned.res ? refused(json, planned.res, planned.body, c.hub) : emitError(json, "E_UNREACHABLE", "The HUB is not reachable.", EXIT.unreachable);
  const plan = planned.body.plan;
  if (plan.status !== "ready") { out(json, { ok: false, hub: c.hub, plan }, [`${packageId}: ${plan.status}`]); return EXIT.conflict; }
  if (!json) console.log([...plan.removing.map((id) => `  removes  ${id}`), ...plan.kept.map((k) => `  keeps    ${k.packageId} (needed by ${k.requiredBy})`)].join("\n"));
  if (!(await confirm(`Uninstall ${plan.removing.join(", ")}?`, values.yes, json))) return declined(json, "the uninstall");
  const done = await post(c.hub, c.key, `${BASE}/uninstall`, { packageId, expectedRemoving: plan.removing });
  if (!done.res || !done.body?.result) return done.res ? refused(json, done.res, done.body, c.hub) : emitError(json, "E_UNREACHABLE", "The HUB is not reachable.", EXIT.unreachable);
  out(json, { ok: done.body.ok, hub: c.hub, result: done.body.result }, [done.body.ok ? `${paint("32", "✓")} uninstalled: ${plan.removing.join(", ")}` : `${paint("31", "✗")} ${done.body.result.status}`]);
  return done.body.ok ? EXIT.ok : EXIT.conflict;
}
