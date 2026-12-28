// `heps check`, `heps build` and `heps dev` — operate the engine of @trueinnovation/heps-core.
// The CLI calls only the engine interface (info, check, render, build); what runs behind it is the core's business
// (preview versions: a Python engine inside the core package; later: the production implementation).
import { createServer } from "node:http";
import { existsSync, readFileSync, readdirSync, statSync, watch, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, extname, isAbsolute, relative, resolve } from "node:path";
import * as engine from "@trueinnovation/heps-core/engine";
import { EXIT, emitError, paint } from "./out.js";

const kind = () => engine.info().kind;
const setupError = (json, res) => emitError(json, res.setup.code, res.setup.message, EXIT.usage);

function project(json) {
  const dir = process.cwd();                       // one package at the root, or several in packages/<id>/
  const multi = existsSync(join(dir, "packages")) && readdirSync(join(dir, "packages")).some((d) => existsSync(join(dir, "packages", d, "package.yaml")));
  if (!existsSync(join(dir, "package.yaml")) && !multi) {
    emitError(json, "E_NO_PROJECT", "no package.yaml and no packages/<id>/package.yaml here — run this in the project folder.", EXIT.usage);
    return null;
  }
  return dir;
}

function printDiagnostics(diags) {
  for (const d of diags) {
    const where = d.file ? `${d.file}${d.line ? ":" + d.line : ""}` : "";
    const lvl = d.level === "error" ? paint("31", "✗") : paint("33", "!");
    console.error(`${lvl} ${d.code}  ${where}\n    ${d.message}`);
  }
}
const summary = (diags) => {
  const e = diags.filter((d) => d.level === "error").length, w = diags.length - e;
  return `${e} error${e === 1 ? "" : "s"}, ${w} warning${w === 1 ? "" : "s"}`;
};

export async function check(values) {
  const json = !!values.json;
  const dir = project(json); if (!dir) return EXIT.usage;
  const t0 = Date.now();
  const res = engine.check(dir);
  if (res.setup) return setupError(json, res);
  const diags = res.diagnostics || [];
  if (json) { console.log(JSON.stringify({ ok: res.ok, diagnostics: diags }, null, 2)); return res.ok ? EXIT.ok : EXIT.invalid; }
  printDiagnostics(diags);
  console.log(`${res.ok ? paint("32", "✓") : paint("31", "✗")} heps check — ${summary(diags)} (${Date.now() - t0} ms)  [${kind()} engine]`);
  return res.ok ? EXIT.ok : EXIT.invalid;
}

export async function build(values) {
  const json = !!values.json;
  const dir = project(json); if (!dir) return EXIT.usage;
  const out = join(dir, values.out || "dist");
  const res = engine.build(dir, out);
  if (res.setup) return setupError(json, res);
  const diags = res.diagnostics || [];
  if (json) { console.log(JSON.stringify(res, null, 2)); return res.ok ? EXIT.ok : EXIT.invalid; }
  printDiagnostics(diags);
  if (!res.ok) { console.log(`${paint("31", "✗")} heps build — ${summary(diags)}; nothing was built`); return EXIT.invalid; }
  for (const p of res.packages || []) console.log(`  ${p.id.padEnd(24)} ${String(p.version).padEnd(8)} ${p.artifact}`);
  for (const b of res.bundles || []) console.log(`  ${paint("1", "bundle")}${" ".repeat(18)} ${b}`);
  console.log(`  ${"lock".padEnd(24)} ${" ".repeat(8)} ${res.lock}`);
  console.log(`${paint("32", "✓")} heps build — ${summary(diags)} (${res.ms} ms)  [${kind()} engine]\n  Deliver: upload the bundle in the HUB Marketplace.`);
  return EXIT.ok;
}

const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp" };
const LIVE = `(() => {
  const warn = (s) => { let w = document.getElementById("heps-warn"); const ws = (s.diagnostics || []).filter(d => d.level === "warning");
    if (!s.ok || !ws.length) { if (w) w.remove(); return; }
    if (!w) { w = document.createElement("div"); w.id = "heps-warn"; w.setAttribute("role", "status");
      w.style.cssText = "position:fixed;left:.5rem;bottom:.5rem;z-index:2147483646;max-width:32rem;background:#9a6700;color:#fff;font:12px/1.4 system-ui;padding:.4rem .6rem;border-radius:6px";
      document.documentElement.appendChild(w); }
    w.innerHTML = "<strong>" + ws.length + " warning(s)</strong>" + ws.map(d => "<div>" + d.code + " " + (d.file || "") + (d.line ? ":" + d.line : "") + " — " + d.message.replace(/</g, "&lt;") + "</div>").join(""); };
  const show = (s) => { warn(s); let b = document.getElementById("heps-banner"); if (s.ok) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement("div"); b.id = "heps-banner"; b.setAttribute("role", "alert");
      b.style.cssText = "position:fixed;inset:0 0 auto 0;z-index:2147483647;background:#b42318;color:#fff;font:14px/1.45 system-ui;padding:.75rem 1rem;max-height:50vh;overflow:auto;box-shadow:0 2px 8px #0005";
      document.documentElement.appendChild(b); }
    b.innerHTML = "<strong>heps check: " + s.diagnostics.filter(d => d.level === "error").length + " error(s) — fix them; this page updates by itself</strong>" +
      s.diagnostics.map(d => "<div style='margin-top:.4rem'><code style='color:#fff'>" + d.code + "</code> " + (d.file || "") + (d.line ? ":" + d.line : "") + "<br>" + d.message.replace(/</g, "&lt;") + "</div>").join(""); };
  fetch("/__heps/status").then(r => r.json()).then(show).catch(() => {});
  const es = new EventSource("/__heps/events");
  es.addEventListener("reload", () => location.reload());
  es.addEventListener("status", (e) => show(JSON.parse(e.data)));
})();`;

// Interactive component preview (PROTOTYPE: the developer website preview and the editor click-dummy). One engine
// render path (heps-core engine.component) and one description (engine.interface); nothing here renders by itself.
// Reachable only on 127.0.0.1; the JSON description is shared with a local website (localhost / 127.0.0.1 origins only).
const LOCAL_ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const EDITOR = readFileSync(new URL("./editor.html", import.meta.url), "utf8");
let serve = null;                                          // { dir, out } of the running preview, set by dev()

const LOCAL_HOST = /^(localhost|127\.0\.0\.1)(:\d+)?$/;

/** The file a request path names inside `root`, or null when it would leave it (`..`, an absolute path, or a sibling
 *  folder whose name starts like the root — a prefix comparison would let that through). */
export function insideRoot(root, urlPath) {
  const file = resolve(root, "." + "/" + String(urlPath).replace(/^[\\/]+/, ""));
  const rel = relative(root, file);
  return rel === "" || (!rel.startsWith("..") && !isAbsolute(rel)) ? file : null;
}

function interactive(req, res, url) {
  const isOwn = url === "/__heps/interface" || url.startsWith("/__heps/editor") || /\/live$/.test(url);
  if (isOwn && !LOCAL_HOST.test(req.headers.host || "")) { res.writeHead(403); res.end(); return true; }   // no DNS rebinding
  const origin = req.headers.origin;
  const cors = origin && LOCAL_ORIGIN.test(origin) ? { "access-control-allow-origin": origin, vary: "origin" } : {};
  const unsupported = typeof engine.component !== "function" || typeof engine.interface !== "function";
  if (url === "/__heps/interface") {
    const body = unsupported ? { ok: false, diagnostics: [], setup: { code: "E_ENGINE_SETUP", message: "the interactive preview needs @trueinnovation/heps-core 0.10.0-preview.4 or newer" } } : engine.interface(serve.dir);
    res.writeHead(200, { "content-type": "application/json", "cache-control": "no-store", ...cors }); res.end(JSON.stringify(body)); return true;
  }
  if (url === "/__heps/editor/" || url === "/__heps/editor") {
    res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" }); res.end(EDITOR); return true;
  }
  const m = /^\/c\/([^/]+)\/([^/]+)\/live$/.exec(url);
  if (!m) return false;
  let args = {};
  try { args = JSON.parse(new URL(req.url, "http://x").searchParams.get("a") || "{}"); } catch { args = null; }
  const r = unsupported ? { ok: false, diagnostics: [{ code: "E_ENGINE_SETUP", message: "the interactive preview needs @trueinnovation/heps-core 0.10.0-preview.4 or newer" }] }
    : args === null ? { ok: false, diagnostics: [{ code: "E_INPUT_INVALID", message: "the preview arguments are not valid JSON" }] }
    : engine.component(serve.dir, serve.out, `${m[1]}:${m[2]}`, args);
  res.writeHead(r.ok ? 200 : 422, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
  res.end(r.ok ? r.html : '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><script src="/__heps/live.js" defer></script></head><body style="font:14px system-ui;margin:1rem">'
    + (r.diagnostics || []).map((d) => `<p><code>${d.code}</code> ${String(d.message).replace(/</g, "&lt;")}</p>`).join("") + "</body></html>");
  return true;
}

export async function dev(values) {
  const json = !!values.json;
  if (values.target) return emitError(json, "E_NOT_AVAILABLE", "heps dev --target (connected preview) comes in a later release.", EXIT.usage);
  const dir = project(json); if (!dir) return EXIT.usage;
  const out = mkdtempSync(join(tmpdir(), "heps-dev-"));
  serve = { dir, out };
  const cleanup = () => { try { rmSync(out, { recursive: true, force: true }); } catch { /* ignore */ } process.exit(0); };
  process.on("SIGINT", cleanup); process.on("SIGTERM", cleanup);
  const clients = new Set();
  let status = { ok: false, diagnostics: [] }, busy = false, again = false;
  const send = (event, data) => { for (const c of clients) c.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`); };

  const rebuild = (reason) => {
    if (busy) { again = true; return; }
    busy = true;
    const t0 = Date.now();
    status = engine.render(dir, out, { scripts: values.scripts === true });   // component scripts only after the explicit opt-in
    if (status.setup) { setupError(json, status); rmSync(out, { recursive: true, force: true }); process.exit(EXIT.usage); }
    const ms = Date.now() - t0;
    if (status.ok) {
      printDiagnostics(status.diagnostics || []);
      console.log(`${paint("32", "✓")} ${reason} — preview updated (${ms} ms)${(status.diagnostics || []).length ? " — " + summary(status.diagnostics) : ""}`);
      send("reload", {});
    } else {
      printDiagnostics(status.diagnostics || []);
      const hasPreview = existsSync(join(out, "index.html"));
      console.log(`${paint("31", "✗")} ${reason} — ${summary(status.diagnostics || [])}; ${hasPreview ? "the last valid preview stays visible" : "no valid preview yet — fix the errors, the page reloads by itself"}`);
      send("status", status);
    }
    busy = false;
    if (again) { again = false; rebuild("change"); }
  };

  rebuild("start");
  const port = Number(values.port || 4321);
  const server = createServer((req, res) => {
    let url;
    try { url = decodeURIComponent((req.url || "/").split("?")[0]); } catch { res.writeHead(400); res.end(); return; }   // malformed %-encoding
    if (url === "/__heps/events") {
      res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache", connection: "keep-alive" });
      res.write(`event: status\ndata: ${JSON.stringify(status)}\n\n`);
      clients.add(res); req.on("close", () => clients.delete(res)); return;
    }
    if (url === "/__heps/status") { res.writeHead(200, { "content-type": "application/json" }); res.end(JSON.stringify(status)); return; }
    if (url === "/__heps/live.js") { res.writeHead(200, { "content-type": "text/javascript" }); res.end(LIVE); return; }
    if (interactive(req, res, url)) return;
    let file = insideRoot(out, url);
    if (!file) { res.writeHead(403); res.end(); return; }
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
    if (!existsSync(file) && !existsSync(join(out, "index.html")) && (url === "/" || url.endsWith("/") || url.endsWith(".html"))) {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
      res.end('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>No valid preview yet</title><script src="/__heps/live.js" defer></script></head>' +
        '<body style="font:16px system-ui;margin:6rem 2rem"><h1>No valid preview yet</h1><p>Fix the errors shown above and in the terminal — this page reloads by itself.</p></body></html>');
      return;
    }
    if (!existsSync(file)) { res.writeHead(404, { "content-type": "text/plain" }); res.end("not found"); return; }
    res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream", "cache-control": "no-store" });
    res.end(readFileSync(file));
  });
  await new Promise((ok, fail) => { server.once("error", fail); server.listen(port, "127.0.0.1", ok); }).catch((e) => {
    emitError(json, "E_PORT_IN_USE", `port ${port} is in use (${e.code}). Use --port <n>.`, EXIT.usage); rmSync(out, { recursive: true, force: true }); process.exit(EXIT.usage);
  });
  console.log(`\n  Preview: ${paint("36", `http://localhost:${port}/`)}   (${kind()} engine — Ctrl+C to stop)`);
  console.log(`  Editor view (prototype click-dummy): ${paint("36", `http://localhost:${port}/__heps/editor/`)}\n`);

  let timer = null;
  watch(dir, { recursive: true }, (_, f) => {
    if (!f || /(^|[\\/])(node_modules|\.git|dist)([\\/]|$)|\.heps[\\/]preview/.test(f) || /~$|\.swp$/.test(f)) return;   // / and \\ (Windows)
    clearTimeout(timer); timer = setTimeout(() => rebuild(`changed ${f}`), 150);
  });
  await new Promise(() => {});   // runs until Ctrl+C
}
