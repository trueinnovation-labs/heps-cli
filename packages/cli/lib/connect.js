// `heps connect` and `heps sync` — the developer connection to a HUB (PREVIEW).
//
// A HUB administrator creates a developer key and hands over a connection file (`*.heps-connection.json`). It holds an
// activation key that connects any number of projects until the connection's end date. `heps connect <file>` redeems
// it for the developer key and stores
//   - the developer key in YOUR user configuration (readable by you only, never in the project), and
//   - the connection — identifiers only, no secret — in the project: `.heps/connection.json`.
// `heps sync` uploads the project's packages/ folder to that HUB, which validates and installs them as development
// packages. No HUB repository is needed.
import { chmodSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, relative, sep } from "node:path";
import { EXIT, emitError, paint } from "./out.js";

const ACTIVATE_PATH = "/api/hub/developer-connection/activate";
const SYNC_PATH = "/api/hub/developer-connection/sync";
// The HUB's component catalog (core + its released trusted components), pinned as .heps/catalog.json after a sync.
const CATALOG_PATH = "/api/hub/developer-connection/catalog";
/** The HUB enforces the same limit on what it receives; checked here first for a clear message. */
export const PROJECT_LIMITS = { maxFiles: 500, maxTotalBytes: 10_000_000 };
const PROJECT_FILE = join(".heps", "connection.json");

const MESSAGES = {
  notConnected: "Connect your project to a HUB first.  Run: heps connect <file>.heps-connection.json",
  unreachable: "HUB is currently unreachable.",
  expired: "Development access expired.  Ask your HUB administrator for a new connection file.",
  revoked: "Development access has been revoked.",
  disabled: "Development synchronisation is disabled.",
  validation: "Package validation failed",
};

// ─── where things are stored ──────────────────────────────────────────────────

/** The user's configuration folder for heps (HEPS_CONFIG_DIR overrides it, e.g. for tests). */
export function configDir() {
  if (process.env.HEPS_CONFIG_DIR) return process.env.HEPS_CONFIG_DIR;
  if (process.platform === "win32") return join(process.env.APPDATA || join(homedir(), "AppData", "Roaming"), "heps");
  if (process.platform === "darwin") return join(homedir(), "Library", "Application Support", "heps");
  return join(process.env.XDG_CONFIG_HOME || join(homedir(), ".config"), "heps");
}
const credentialsFile = () => join(configDir(), "credentials.json");

/** null = absent; "unreadable" = present but not a credentials file (never silently replaced: it may hold other keys). */
function readCredentials() {
  const file = credentialsFile();
  if (!existsSync(file)) return null;
  try {
    if (lstatSync(file).isSymbolicLink()) return "unreadable";
    const data = JSON.parse(readFileSync(file, "utf8"));
    return data && typeof data === "object" && data.connections && typeof data.connections === "object" ? data : "unreadable";
  } catch { return "unreadable"; }
}
/** Folder 0700, file 0600, written to a temporary file first and renamed into place (never a window with wider rights). */
function writeCredentials(data) {
  mkdirSync(configDir(), { recursive: true, mode: 0o700 });
  chmodSync(configDir(), 0o700);
  const tmp = join(configDir(), `.credentials.${process.pid}.tmp`);
  writeFileSync(tmp, `${JSON.stringify(data, null, 2)}\n`, { mode: 0o600, flag: "wx" });
  renameSync(tmp, credentialsFile());
}

// ─── target checks ────────────────────────────────────────────────────────────

const LOOPBACK_HOSTS = new Set(["127.0.0.1", "localhost", "[::1]", "::1"]);
/** HTTPS is required; plain HTTP only for a HUB on this computer (loopback). */
export function checkHubUrl(raw) {
  let url;
  try { url = new URL(raw); } catch { return { ok: false, message: `"${raw}" is not a valid HUB address.` }; }
  const loopback = LOOPBACK_HOSTS.has(url.hostname) || /^127(\.\d{1,3}){3}$/.test(url.hostname);
  if (url.protocol === "https:" || (url.protocol === "http:" && loopback)) return { ok: true, url: url.origin, loopback };
  return { ok: false, message: `The HUB address must use https:// (plain http:// only for a HUB on this computer): ${url.origin}` };
}
const target = (hub) => `${hub.url} (${hub.environment})`;

function projectDir(json) {
  const dir = process.cwd();
  const pkgs = join(dir, "packages");
  const ok = existsSync(pkgs) && readdirSync(pkgs).some((d) => existsSync(join(pkgs, d, "package.yaml")));
  if (!ok) {
    emitError(json, "E_NO_PROJECT", "no packages/<id>/package.yaml here — run this in the project folder.", EXIT.usage);
    return null;
  }
  return dir;
}

/** fetch with a clear "unreachable" outcome instead of a stack trace. */
async function request(url, init) {
  try {
    // Redirects are never followed: the project and the key go to the HUB address of the connection, nowhere else.
    const res = await fetch(url, { ...init, redirect: "manual", signal: AbortSignal.timeout(60_000) });
    let body = null;
    try { body = await res.json(); } catch { /* not JSON */ }
    return { res, body };
  } catch {
    return { res: null, body: null };
  }
}

/** One refusal of the HUB → one message and one exit class. */
function refusal(json, res, body, hub) {
  const code = body?.error?.code;
  const extra = hub ? { hub } : {};
  if (res.status >= 300 && res.status < 400) {
    return emitError(json, "E_HUB_ERROR", "The HUB address answered with a redirect; heps does not follow redirects. Check the address in the connection.", EXIT.unreachable, extra);
  }
  if (res.status === 404 && code === "sync-disabled") return emitError(json, "E_SYNC_DISABLED", MESSAGES.disabled, EXIT.auth, extra);
  if (code === "expired") return emitError(json, "E_ACCESS_EXPIRED", MESSAGES.expired, EXIT.auth, extra);
  if (code === "revoked") return emitError(json, "E_ACCESS_REVOKED", MESSAGES.revoked, EXIT.auth, extra);
  if (res.status === 401 || res.status === 403) {
    return emitError(json, "E_AUTH", body?.error?.message ?? `The HUB refused the request (HTTP ${res.status}).`, EXIT.auth, extra);
  }
  if (res.status === 409) return emitError(json, "E_CONFLICT", body?.error?.message ?? "Conflict.", EXIT.conflict, extra);
  if (res.status === 413) return emitError(json, "E_TOO_LARGE", body?.error?.message ?? "The project is too large.", EXIT.invalid, extra);
  if (res.status === 429) return emitError(json, "E_RATE_LIMITED", body?.error?.message ?? "Too many requests. Try again in a minute.", EXIT.unreachable, extra);
  if (res.status === 404) return emitError(json, "E_UNREACHABLE", `${MESSAGES.unreachable} (no developer connection at this address)`, EXIT.unreachable, extra);
  return emitError(json, "E_HUB_ERROR", body?.error?.message ?? `The HUB answered HTTP ${res.status}.`, EXIT.unreachable, extra);
}

// ─── heps connect <file> ──────────────────────────────────────────────────────

export const CONNECT_OPTIONS = {};

export async function connect(values, positionals) {
  const json = !!values.json;
  const file = positionals[0];
  if (!file) return emitError(json, "E_INPUT_MISSING", "usage: heps connect <file>.heps-connection.json", EXIT.usage);
  const dir = projectDir(json); if (!dir) return EXIT.usage;

  let conn;
  try { conn = JSON.parse(readFileSync(file, "utf8")); } catch {
    return emitError(json, "E_INPUT_INVALID", `cannot read the connection file ${file}`, EXIT.usage);
  }
  const auth = conn?.authentication;
  if (conn?.version !== 1 || typeof conn.connectionId !== "string" || typeof conn.hub?.url !== "string"
      || auth?.type !== "activation-token" || typeof auth.token !== "string") {
    return emitError(json, "E_INPUT_INVALID", `${file} is not a HEPS connection file (version 1).`, EXIT.usage);
  }
  const checked = checkHubUrl(conn.hub.url);
  if (!checked.ok) return emitError(json, "E_INSECURE_TARGET", checked.message, EXIT.usage);
  const hub = { url: checked.url, environment: String(conn.hub.environment ?? "unknown") };
  if (!json) console.error(`Target HUB: ${target(hub)}`);
  if (typeof auth.expiresAt === "string" && Date.parse(auth.expiresAt) <= Date.now()) {
    return emitError(json, "E_ACCESS_EXPIRED", "This connection file has expired (its end date has passed). Ask your HUB administrator for a new one.", EXIT.auth, { hub });
  }

  const { res, body } = await request(`${hub.url}${ACTIVATE_PATH}`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ connectionId: conn.connectionId, token: auth.token }),
  });
  if (!res) return emitError(json, "E_UNREACHABLE", MESSAGES.unreachable, EXIT.unreachable, { hub });
  if (!res.ok || !body?.ok) return refusal(json, res, body, hub);
  if (typeof body.connectionId !== "string" || typeof body.developerKey?.key !== "string" || typeof body.developerKey?.expiresAt !== "string") {
    return emitError(json, "E_HUB_ERROR", "The HUB answered in an unexpected form. Is this a developer HUB?", EXIT.unreachable, { hub });
  }

  const hubInfo = { url: hub.url, environment: String(body.hub?.environment ?? hub.environment) };
  const existing = readCredentials();
  if (existing === "unreadable") {
    return emitError(json, "E_CREDENTIALS", `${credentialsFile()} is not readable as a heps credentials file; nothing was changed. Move it away and run heps connect again with your connection file.`, EXIT.usage, { hub });
  }
  const creds = existing ?? { version: 1, connections: {} };
  creds.version = 1;
  creds.connections = { ...(creds.connections ?? {}), [body.connectionId]: {
    hub: hubInfo.url, name: body.name, key: body.developerKey.key, expiresAt: body.developerKey.expiresAt,
  } };
  writeCredentials(creds);
  mkdirSync(join(dir, ".heps"), { recursive: true });
  writeFileSync(join(dir, PROJECT_FILE), `${JSON.stringify({ version: 1, name: body.name, hub: hubInfo, connectionId: body.connectionId }, null, 2)}\n`);
  // pin this HUB's catalog right away, so the first `heps check` already knows its components
  const catalog = await pinHubCatalog(dir, hubInfo, body.developerKey.key);

  const result = {
    connectionId: body.connectionId, name: body.name, hub: hubInfo, member: body.member?.name ?? null,
    expiresAt: body.developerKey.expiresAt, projectFile: PROJECT_FILE.split(sep).join("/"), credentials: credentialsFile(), catalog,
  };
  if (json) console.log(JSON.stringify({ ok: true, ...result }, null, 2));
  else {
    console.log([
      `${paint("32", "✓")} Connected "${result.name}" to ${target(hubInfo)}${result.member ? ` as ${result.member}` : ""}.`,
      `  Developer access valid until ${new Date(result.expiresAt).toLocaleString()}.`,
      `  Connection saved in ${result.projectFile} (no secret — safe to commit).`,
      `  Your developer key is stored for you only in ${result.credentials}.`,
      `  Keep ${file} private: it connects your other projects until the same date.`,
      catalog.pinned
        ? `  .heps/catalog.json pinned from the HUB (${catalog.components} components) — heps check uses it offline.`
        : `  .heps/catalog.json not refreshed (${catalog.reason}) — heps sync tries again.`,
      "",
      "Next:  heps sync",
    ].join("\n"));
  }
  return EXIT.ok;
}

// ─── heps sync ────────────────────────────────────────────────────────────────

export const SYNC_OPTIONS = {};

/** packages/** without dot files, node_modules and links — the same set the HUB's own reader takes. */
export function collectProjectFiles(dir) {
  const files = [];
  let total = 0;
  const TOO_LARGE = Symbol("too-large");
  const walk = (d) => {
    for (const entry of readdirSync(d, { withFileTypes: true })) {
      if (entry.name.startsWith(".") || entry.name === "node_modules") continue;
      const abs = join(d, entry.name);
      if (lstatSync(abs).isSymbolicLink()) continue;
      if (entry.isDirectory()) { walk(abs); continue; }
      if (!entry.isFile()) continue;
      const bytes = readFileSync(abs);
      total += bytes.length;
      files.push({ relativePath: relative(dir, abs).split(sep).join("/"), bytes });
      if (files.length > PROJECT_LIMITS.maxFiles || total > PROJECT_LIMITS.maxTotalBytes) throw TOO_LARGE;
    }
  };
  try { walk(join(dir, "packages")); } catch (e) { if (e === TOO_LARGE) return { files, total, within: false }; throw e; }
  return { files, total, within: true };
}

/**
 * The project's connection: the HUB address (`.heps/connection.json`) and the developer key stored for you — the one
 * login of every command that talks to the HUB (`sync`, `package …`). An exit code when there is none.
 */
export function connectedHub(json) {
  const dir = projectDir(json); if (!dir) return EXIT.usage;
  let conn;
  try { conn = JSON.parse(readFileSync(join(dir, PROJECT_FILE), "utf8")); } catch {
    return emitError(json, "E_NOT_CONNECTED", MESSAGES.notConnected, EXIT.auth);
  }
  const checked = checkHubUrl(conn?.hub?.url ?? "");
  if (!checked.ok) return emitError(json, "E_INSECURE_TARGET", checked.message, EXIT.usage);
  const hub = { url: checked.url, environment: String(conn.hub.environment ?? "unknown") };
  const stored = readCredentials();
  if (stored === "unreadable") return emitError(json, "E_CREDENTIALS", `${credentialsFile()} is not readable as a heps credentials file.`, EXIT.usage);
  const cred = stored?.connections?.[conn.connectionId];
  if (!cred?.key || cred.hub !== hub.url) return emitError(json, "E_NOT_CONNECTED", MESSAGES.notConnected, EXIT.auth, { hub });
  if (!json) console.error(`Target HUB: ${target(hub)}`);
  if (Date.parse(cred.expiresAt) <= Date.now()) return emitError(json, "E_ACCESS_EXPIRED", MESSAGES.expired, EXIT.auth, { hub });
  return { dir, hub, key: cred.key, connectionId: conn.connectionId };
}

/** `heps disconnect`: removes the developer key stored for this project's connection and the project's connection file. */
export const DISCONNECT_OPTIONS = {};
export async function disconnect(values) {
  const json = !!values.json;
  const dir = projectDir(json); if (!dir) return EXIT.usage;
  let conn = null;
  try { conn = JSON.parse(readFileSync(join(dir, PROJECT_FILE), "utf8")); } catch { /* not connected */ }
  const stored = readCredentials();
  if (stored === "unreadable") return emitError(json, "E_CREDENTIALS", `${credentialsFile()} is not readable as a heps credentials file; nothing was changed.`, EXIT.usage);
  const had = !!(conn && stored?.connections?.[conn.connectionId]);
  if (had) { const { [conn.connectionId]: _removed, ...rest } = stored.connections; writeCredentials({ ...stored, connections: rest }); }
  if (conn) rmSync(join(dir, PROJECT_FILE), { force: true });
  if (json) console.log(JSON.stringify({ ok: true, disconnected: !!conn, keyRemoved: had, ...(conn ? { revoke: "Access → Users → Developer keys" } : {}) }, null, 2));
  else console.log(conn ? `${paint("32", "✓")} Disconnected: the developer key for this project is removed from ${credentialsFile()}.\n  The key itself stays valid until you revoke it in the HUB: Access → Users → Developer keys.` : "This project was not connected.");
  return EXIT.ok;
}

export { request, refusal };

export async function sync(values) {
  const json = !!values.json;
  const connected = connectedHub(json);
  if (typeof connected === "number") return connected;
  const { dir, hub } = connected;
  const cred = { key: connected.key };

  const { files, total, within } = collectProjectFiles(dir);
  if (!within) {
    return emitError(json, "E_TOO_LARGE",
      `the project is larger than ${PROJECT_LIMITS.maxFiles} files / ${PROJECT_LIMITS.maxTotalBytes / 1_000_000} MB (packages/ only).`, EXIT.invalid, { hub });
  }
  const form = new FormData();
  for (const f of files) form.append("file", new Blob([f.bytes]), f.relativePath);
  const t0 = Date.now();
  const { res, body } = await request(`${hub.url}${SYNC_PATH}`, {
    method: "POST", headers: { authorization: `Bearer ${cred.key}` }, body: form,
  });
  if (!res) return emitError(json, "E_UNREACHABLE", MESSAGES.unreachable, EXIT.unreachable, { hub });
  if (res.status === 422 && body?.error?.code === "validation-failed") {
    if (json) console.log(JSON.stringify({ ok: false, error: { code: "E_INVALID", message: MESSAGES.validation }, hub, findings: body.findings ?? [] }, null, 2));
    else {
      console.error(`${paint("31", "error")} E_INVALID  ${MESSAGES.validation}`);
      for (const f of body.findings ?? []) console.error(`  ${paint("31", "✗")} ${f}`);
    }
    return EXIT.invalid;
  }
  if (!res.ok || !Array.isArray(body?.packages)) return refusal(json, res, body, hub);

  const seconds = ((Date.now() - t0) / 1000).toFixed(1);
  const catalog = await pinHubCatalog(dir, hub, cred.key);
  if (json) {
    console.log(JSON.stringify({ ok: body.ok, hub, files: files.length, bytes: total, packages: body.packages, developerUrl: body.developerUrl, catalog }, null, 2));
  } else {
    for (const p of body.packages) {
      if (p.outcome === "refused") {
        console.error(`${paint("31", "refused")}    ${p.packageId}`);
        for (const r of p.reasons) console.error(`             - ${r}`);
      } else {
        console.log(`${paint("32", p.outcome === "installed" ? "installed" : "updated  ")}  ${p.packageId} ${p.version}${p.pages?.length ? `  (pages: ${p.pages.join(", ")})` : ""}`);
      }
      for (const d of p.diagnostics ?? []) console.log(`  ${d.level === "problem" ? paint("33", "problem") : "note   "}  ${d.message}`);
    }
    console.log(catalog.pinned
      ? `catalog    .heps/catalog.json pinned from the HUB (${catalog.components} components) — heps check uses it offline`
      : `note       .heps/catalog.json not refreshed (${catalog.reason}) — heps check uses the catalog you have`);
    console.log(`\n${files.length} files synced in ${seconds} s.  Open: ${body.developerUrl}`);
  }
  return body.ok ? EXIT.ok : EXIT.invalid;
}

/**
 * After connect and after a successful sync: pin the HUB's component catalog (the shipped core catalog plus the trusted components this
 * HUB releases) as the project's `.heps/catalog.json` — a derived snapshot, never edited by hand; `heps check` and
 * `heps inspect` read it offline. A HUB without the call (older) or an unexpected answer leaves the file unchanged.
 */
async function pinHubCatalog(dir, hub, key) {
  const { res, body } = await request(`${hub.url}${CATALOG_PATH}`, { method: "GET", headers: { authorization: `Bearer ${key}` } });
  const catalog = body?.catalog;
  if (!res || !res.ok || !catalog || typeof catalog !== "object" || typeof catalog.contract !== "string" || !catalog.components || typeof catalog.components !== "object") {
    return { pinned: false, reason: !res ? "HUB not reachable" : res.ok ? "unexpected answer" : `HTTP ${res.status}` };
  }
  mkdirSync(join(dir, ".heps"), { recursive: true });
  writeFileSync(join(dir, ".heps", "catalog.json"), JSON.stringify(catalog, null, 2) + "\n");
  return { pinned: true, components: Object.keys(catalog.components).length };
}
