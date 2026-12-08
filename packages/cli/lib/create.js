// PREVIEW — `heps create project`.
// Behaviour:
//   questions: project name · starter (Full Storefront / Experience / Blank) · pages (Experience only — option A);
//   "How would you like to start?" appears only when a starter offers more than one template (Full Storefront: Starter
//   storefront, preselected, or Empty storefront); English by default, never asked;
//   answers first, then ONE write step; cancel in the dialog writes nothing; a failed/cancelled npm install leaves a usable
//   project; no overwrite, no --force, no delete logic; the same files interactively and with --yes.
import { existsSync, mkdirSync, readdirSync, renameSync, rmdirSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { spawn } from "node:child_process";
import * as p from "@clack/prompts";
import { currentContract, checkContract, version as coreVersion } from "@trueinnovation/heps-core";
import { generateProject, starterList, startersInfo, pageLabel, SURFACE_ORDER } from "./starters.js";
import { EXIT, emitError, paint } from "./out.js";
import { readFileSync } from "node:fs";

const CLI_VERSION = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).version;
const STARTERS = () => Object.fromEntries(starterList().map((s) => [s.id, s]));
export const STARTER_INFO = () => starterList().map((s) => ({
  id: s.id, label: s.label, description: s.description,
  templates: s.templates.map((t) => ({ id: t.id, label: t.label, description: t.description, default: !!t.default, inDialog: !t.hidden, pagesOffered: t.pages.offered ?? t.pages.include, pagesDefault: t.pages.defaults ?? t.pages.include, asksPages: !!t.pages.ask })),
}));
export const CREATE_OPTIONS = {
  starter: { type: "string", default: "full-storefront", values: ["full-storefront", "experience", "blank"], description: "starter: full-storefront | experience | blank" },
  template: { type: "string", description: "starter template (default: the preselected one — full-storefront: starter-storefront)" },
  pages: { type: "string", description: "comma-separated initial pages (surface ids) where the template offers a choice" },
  lang: { type: "string", default: "en", description: "default storefront language; change it later in locales.yaml" },
  yes: { type: "boolean", description: "accept defaults, never ask" },
  "no-install": { type: "boolean", description: "do not run npm install" },
};

const NAME = /^[a-z][a-z0-9-]{0,62}$/;
const IGNORED = new Set([".DS_Store", ".git"]);
const slug = (s) => (s || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").replace(/^[^a-z]+/, "") || "my-shop";
const isEmptyDir = (d) => !existsSync(d) || readdirSync(d).every((f) => IGNORED.has(f));
const now = () => performance.now();
const cmpVer = (a, b) => { const x = a.split(".").map(Number), y = b.split(".").map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; };

function resolveTarget(name, cwd, here = false) {
  if (here || (isEmptyDir(cwd) && name === slug(basename(cwd)))) return cwd;
  return resolve(cwd, name);
}

/** Update notice from the npm registry: newer versions of the CLI and the starters on the dist-tag of the running
 *  version (a preview checks `preview`, a release `latest`). Short timeout; offline or on any error it shows nothing and
 *  never delays the work. Only compatible starters are offered. */
async function registryUpdates(versions) {
  const tag = /-/.test(versions.cli) ? "preview" : "latest";
  const ask = async (name) => {
    try {
      const r = await fetch(`https://registry.npmjs.org/-/package/${name.replace("/", "%2f")}/dist-tags`, { signal: AbortSignal.timeout(1500) });
      return r.ok ? (await r.json())[tag] : undefined;
    } catch { return undefined; }
  };
  const out = [];
  for (const [pkg, name] of [["cli", "@trueinnovation/heps-cli"], ["starters", "@trueinnovation/heps-starters"]]) {
    const v = await ask(name);
    if (v && cmpVer(v, versions[pkg]) > 0) out.push({ package: name, from: versions[pkg], to: v });
  }
  return out;
}

export async function createProject(values, positionals) {
  const t0 = now();
  const json = !!values.json;
  const interactive = process.stdin.isTTY && process.stdout.isTTY && !process.env.CI && !values.yes && !json;
  const cwd = process.cwd();

  const info = startersInfo();
  const versions = { cli: CLI_VERSION, core: coreVersion, starters: info.version };
  // Compatibility: the starters must produce a contract the installed core supports — otherwise refuse, never guess.
  const compat = checkContract(info.contract);
  if (!compat.ok) return emitError(json, "E_CONTRACT_UNSUPPORTED", `@trueinnovation/heps-starters ${info.version} creates ${info.contract} projects, but ${compat.message}. Install a compatible @trueinnovation/heps-starters version.`, EXIT.invalid);

  const ST = STARTERS();
  let name = positionals[0];
  const here = name === ".";
  if (here) {
    if (!isEmptyDir(cwd)) return emitError(json, "E_TARGET_EXISTS", `the current folder ${cwd} is not empty — nothing was written`, EXIT.conflict);
    name = slug(basename(cwd));
  }
  let starterId = values.starter;
  let templateId = values.template;
  let pages = values.pages !== undefined ? values.pages.split(",").map((s) => s.trim()).filter(Boolean) : undefined;
  if (pages && pages.length === 0) return emitError(!!values.json, "E_INPUT_INVALID", "--pages needs at least one page id", EXIT.usage);
  const lang = values.lang ?? "en";

  // ---- validate what was given on the command line (same rules in both modes)
  if (starterId !== undefined && !ST[starterId]) return emitError(json, "E_INPUT_INVALID", `unknown starter "${starterId}" (use ${Object.keys(ST).join(", ")})`, EXIT.usage);
  if (!/^[a-z]{2}(-[A-Z]{2})?$/.test(lang)) return emitError(json, "E_INPUT_INVALID", `invalid language "${lang}" (e.g. en, de, de-CH)`, EXIT.usage);
  if (name !== undefined && !NAME.test(name))
    return emitError(json, "E_INPUT_INVALID", `invalid project name "${name}" — use lowercase letters, digits and hyphens, e.g. "${slug(name)}"`, EXIT.usage, { suggestion: slug(name) });
  if (name !== undefined && !isEmptyDir(resolveTarget(name, cwd, here)))
    return emitError(json, "E_TARGET_EXISTS", `folder ${resolveTarget(name, cwd, here)} exists and is not empty — nothing was written`, EXIT.conflict);
  const pickTemplate = (st) => {
    if (templateId === undefined) return st.templates.length === 1 ? st.templates[0] : undefined;
    return st.templates.find((t) => t.id === templateId);
  };
  const checkPages = (t) => {
    if (!pages) return null;
    const offered = t.pages.ask ? t.pages.offered : [];
    const bad = pages.filter((x) => !offered.includes(x));
    return bad.length ? `page(s) ${bad.join(", ")} cannot be chosen for ${t.label}${offered.length ? ` (offered: ${offered.join(", ")})` : " (its pages are fixed)"}` : null;
  };
  // --template / --pages without --starter refer to the default starter (Full Storefront): validate them the same way
  if (starterId === undefined && (templateId !== undefined || pages)) starterId = CREATE_OPTIONS.starter.default;
  if (starterId !== undefined) {
    const t = pickTemplate(ST[starterId]);
    if (templateId !== undefined && !t) return emitError(json, "E_INPUT_INVALID", `unknown template "${templateId}" for starter ${starterId} (use ${ST[starterId].templates.map((x) => x.id).join(", ")})`, EXIT.usage);
    const bad = t && checkPages(t);
    if (bad) return emitError(json, "E_INPUT_INVALID", bad, EXIT.usage);
  }

  let tQuestions = 0;
  const updates = values.json || process.env.CI ? [] : await registryUpdates(versions);
  if (interactive) {
    const tq = now();
    p.intro(" Create a HEPS project ");
    p.log.message(paint("2", "HEPS Prism preview · tools from the npm registry"));
    const bail = () => { p.cancel("Cancelled — nothing was written."); return EXIT.cancelled; };
    if (name === undefined) {
      const suggested = isEmptyDir(cwd) ? slug(basename(cwd)) : "my-shop";
      const r = await p.text({
        message: "Project name", placeholder: suggested, defaultValue: suggested,
        validate: (v) => {
          const n = v || suggested;
          if (!NAME.test(n)) return `Use lowercase letters, digits and hyphens, e.g. ${slug(n)}`;
          if (!isEmptyDir(resolveTarget(n, cwd))) return `Folder ${n} exists and is not empty — choose another name`;
        },
      });
      if (p.isCancel(r)) return bail();
      name = r || suggested;
    }
    if (starterId === undefined) {
      const r = await p.select({
        message: "Select a starter",
        options: starterList().map((s) => ({ value: s.id, label: `${s.label}\n${paint("2", "│    " + s.description)}` })),
        initialValue: "full-storefront",
      });
      if (p.isCancel(r)) return bail();
      starterId = r;
    }
    let template = pickTemplate(ST[starterId]);
    const askedTemplate = !template;
    if (!template) {                                    // only asked when a starter offers more than one template
      const offered = ST[starterId].templates.filter((t) => !t.hidden);   // flag-only templates are not offered here
      const r = await p.select({
        message: "How would you like to start?",
        options: offered.map((t) => ({ value: t.id, label: `${t.label}\n${paint("2", "│    " + t.description)}` })),
        initialValue: (offered.find((t) => t.default) ?? offered[0]).id,
      });
      if (p.isCancel(r)) return bail();
      templateId = r; template = pickTemplate(ST[starterId]);
    }
    if (!askedTemplate && ST[starterId].templates.length > 1) p.log.step(template.label);   // chosen with --template
    if (!pages && template.pages.ask) {               // option A: the page selection of an Empty Experience
      const r = await p.multiselect({
        message: `${template.pages.message}  ${paint("2", "(space selects · a = all · enter confirms)")}`,
        options: template.pages.offered.map((s) => ({ value: s, label: pageLabel(s) })),
        initialValues: template.pages.defaults, required: true,
      });
      if (p.isCancel(r)) return bail();
      pages = r;
    }
    tQuestions = now() - tq;
  } else if (name === undefined) {
    if (values.yes && isEmptyDir(cwd)) name = slug(basename(cwd));
    else return emitError(json, "E_INPUT_MISSING", "missing input: name (heps create project <name> [--yes])", EXIT.usage, { missing: ["name"] });
  }
  starterId = starterId ?? CREATE_OPTIONS.starter.default;
  const starter = ST[starterId];
  const template = pickTemplate(starter) ?? (templateId === undefined ? starter.templates.find((t) => t.default) : undefined);
  if (!template) return emitError(json, "E_INPUT_MISSING", `missing input: template (starter ${starterId} offers ${starter.templates.map((t) => t.id).join(", ")})`, EXIT.usage, { missing: ["template"] });
  pages = pages ?? (template.pages.defaults ?? template.pages.include);
  const order = template.pages.offered ?? template.pages.include;   // the template's own page order
  pages = order.filter((s) => pages.includes(s));
  const target = resolveTarget(name, cwd, here);

  // ---- ONE write step: everything is generated in memory, then written into a staging folder and moved into place.
  const tw = now();
  const files = generateProject({ name, starter, template, pages, lang, contract: currentContract, versions });
  const staging = target === cwd ? cwd : join(dirname(target), `.${basename(target)}.heps-${process.pid}`);
  for (const [rel, content] of Object.entries(files)) {
    const f = join(staging, rel);
    mkdirSync(dirname(f), { recursive: true });
    writeFileSync(f, content);
  }
  if (staging !== cwd) { if (existsSync(target)) rmdirSync(target); renameSync(staging, target); }  // target is an empty folder at most
  const tWrite = now() - tw;

  // ---- npm install from the registry; a failure or Ctrl-C leaves the complete project
  let installed = false, installError, tInstall = 0;
  if (!values["no-install"]) {
    const ti = now();
    // No animated spinner: the prompt library's spinner handles Ctrl-C itself and would exit 0.
    if (!json) (interactive ? p.log.step : (m) => console.error(m))("Installing dependencies (npm install) …");
    const r = await runNpmInstall(target);
    tInstall = now() - ti;
    if (r.code === 0) { installed = true; if (interactive) p.log.success(`Dependencies installed (${(tInstall / 1000).toFixed(1)} s)`); }
    else {
      installError = r.signal ? "cancelled" : r.tail;
      const cancelled = !!r.signal;
      const result = summary();
      const msg = `project ${name} was created and is complete; ${cancelled ? "npm install was cancelled" : "npm install failed"} — run \`npm install\` in ${target} later`;
      if (json) console.log(JSON.stringify({ ok: false, error: { code: cancelled ? "E_CANCELLED" : "E_INSTALL_FAILED", message: msg, npm: installError }, result }, null, 2));
      else console.error(`${paint("33", cancelled ? "E_CANCELLED" : "E_INSTALL_FAILED")}  ${msg}${installError && !cancelled ? `\n  npm: ${installError}` : ""}`);
      return cancelled ? EXIT.cancelled : EXIT.install;
    }
  }

  const result = summary();
  if (json) console.log(JSON.stringify({ ok: true, ...result }, null, 2));
  else {
    const next = result.next.map((s) => `  ${s}`).join("\n");
    const upd = updates.length ? `\n\nUpdate available\n${updates.map((u) => `  ${u.package.padEnd(16)} ${u.from} → ${u.to}`).join("\n")}\n  ${paint("2", "Updates never change existing projects. A new starter version is the starting point for new projects.")}` : "";
    // Text only (the JSON `next` is unchanged): how a developer HUB on this computer picks the project up — the sync is a
    // command of the HUB, not of heps (docs: Develop with a developer HUB).
    const hub = `\n\n${paint("2", `Developer HUB: in the HUB folder run  npm run prism:sync -- ${/\s/.test(result.path) ? `"${result.path}"` : result.path}`)}`;
    const lines = `${name} is ready  ·  ${result.files} files  ·  ${starter.label} · ${template.label}${pages.length ? ` (${pages.map(pageLabel).join(", ")})` : ""}  ·  ${((result.durationMs.total - result.durationMs.questions) / 1000).toFixed(1)} s tool time${result.durationMs.questions ? ` (+ ${(result.durationMs.questions / 1000).toFixed(0)} s your answers)` : ""}\n\nNext steps\n${next}${hub}${upd}`;
    if (interactive) p.outro(lines); else console.log(lines);
  }
  return EXIT.ok;

  function summary() {
    const rel = target === cwd ? "." : (dirname(target) === cwd ? basename(target) : target);
    return {
      project: name, path: target, starter: starterId, template: template.id, pages, lang, contract: currentContract,
      versions: { ...versions, compatible: true },
      files: Object.keys(files).length, installed,
      durationMs: { total: Math.round(now() - t0), questions: Math.round(tQuestions), write: Math.round(tWrite), install: Math.round(tInstall) },
      updates,
      next: [...(rel === "." ? [] : [`cd ${rel}`]), ...(installed ? [] : ["npm install"]), "code .", "npm run dev"],
    };
  }
}

function runNpmInstall(dir) {
  return new Promise((done) => {
    // Windows: npm is a .cmd script; since Node 20.12 it must be started through a shell
    const win = process.platform === "win32";
    const child = spawn(win ? "npm.cmd" : "npm", ["install", "--no-audit", "--no-fund", "--no-update-notifier"], { cwd: dir, stdio: ["ignore", "pipe", "pipe"], shell: win });
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (out += d));
    let interrupted = false;
    const onSig = () => { interrupted = true; child.kill("SIGINT"); };
    process.on("SIGINT", onSig);
    child.on("close", (code, signal) => {
      process.off("SIGINT", onSig);
      const tail = out.trim().split("\n").filter((l) => /err|ERR|E[A-Z]{3,}/.test(l)).slice(-2).join(" | ") || out.trim().split("\n").slice(-1)[0];
      done({ code: code ?? 1, signal: interrupted || signal || code === 130 ? "SIGINT" : null, tail });
    });
  });
}
