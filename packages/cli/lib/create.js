// PROTOTYPE — `heps create project`.
// Behaviour:
//   questions: project name · starter (Full Storefront / Experience / Blank) · pages (Experience only — option A);
//   a template question appears only when a starter offers more than one template; English by default, never asked;
//   answers first, then ONE write step; cancel in the dialog writes nothing; a failed/cancelled npm install leaves a usable
//   project; no overwrite, no --force, no delete logic; the same files interactively and with --yes.
import { existsSync, mkdirSync, readdirSync, renameSync, rmdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { spawn, execFileSync } from "node:child_process";
import * as p from "@clack/prompts";
import { currentContract, checkContract, version as coreVersion } from "@heps/core";
import { generateProject, starterList, startersInfo, pageLabel, SURFACE_ORDER } from "./starters.js";
import { EXIT, emitError, paint } from "./out.js";
import { readFileSync } from "node:fs";

const CLI_VERSION = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).version;
const STARTERS = () => Object.fromEntries(starterList().map((s) => [s.id, s]));
export const STARTER_INFO = () => starterList().map((s) => ({
  id: s.id, label: s.label, description: s.description,
  templates: s.templates.map((t) => ({ id: t.id, label: t.label, description: t.description, pagesOffered: t.pages.offered ?? t.pages.include, pagesDefault: t.pages.defaults ?? t.pages.include, asksPages: !!t.pages.ask })),
}));
export const CREATE_OPTIONS = {
  starter: { type: "string", default: "full-storefront", values: ["full-storefront", "experience", "blank"], description: "starter: full-storefront | experience | blank" },
  template: { type: "string", description: "starter template (default: the starter's only template)" },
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

function archives() {
  const home = process.env.HEPS_PROTOTYPE_HOME || join(homedir(), ".heps-prototype");
  const a = { home, cli: join(home, "heps-cli-0.9.0.tgz"), core: join(home, "heps-core-0.9.0.tgz"), starters: join(home, "heps-starters-0.9.0.tgz") };
  return existsSync(a.cli) && existsSync(a.core) && existsSync(a.starters) ? a : null;   // three separately versioned archives
}

/** SIMULATED update check: reads newer archives from <prototype home>/demo instead of the npm registry.
 *  Local and instant — it never blocks or delays offline work. Only compatible starters are offered. */
function simulatedUpdates(home, versions) {
  const dir = join(home, "demo");
  if (!existsSync(dir)) return [];
  const best = {};
  for (const f of readdirSync(dir)) {
    const m = f.match(/^heps-(cli|starters)-(\d+\.\d+\.\d+)\.tgz$/);
    if (!m) continue;
    const [, pkg, v] = m;
    if (cmpVer(v, versions[pkg]) <= 0) continue;
    if (pkg === "starters") {
      try {
        const meta = JSON.parse(execFileSync("tar", ["-xzOf", join(dir, f), "package/package.json"], { encoding: "utf8" }));
        if (!checkContract(meta.hepsContract?.produces).ok) continue;   // never offer an incompatible starter version
      } catch { continue; }
    }
    if (!best[pkg] || cmpVer(v, best[pkg]) > 0) best[pkg] = v;
  }
  return Object.entries(best).map(([pkg, to]) => ({ package: `@heps/${pkg}`, from: versions[pkg], to, simulated: true }));
}

export async function createProject(values, positionals) {
  const t0 = now();
  const json = !!values.json;
  const interactive = process.stdin.isTTY && process.stdout.isTTY && !process.env.CI && !values.yes && !json;
  const cwd = process.cwd();
  const arch = archives();
  if (!arch) return emitError(json, "E_INPUT_MISSING", "prototype archives not found — set HEPS_PROTOTYPE_HOME to the folder with the prototype archives (default ~/.heps-prototype)", EXIT.usage);

  const info = startersInfo();
  const versions = { cli: CLI_VERSION, core: coreVersion, starters: info.version };
  // Compatibility: the starters must produce a contract the installed core supports — otherwise refuse, never guess.
  const compat = checkContract(info.contract);
  if (!compat.ok) return emitError(json, "E_CONTRACT_UNSUPPORTED", `@heps/starters ${info.version} creates ${info.contract} projects, but ${compat.message}. Install a compatible @heps/starters version.`, EXIT.invalid);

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
  if (starterId !== undefined) {
    const t = pickTemplate(ST[starterId]);
    if (templateId !== undefined && !t) return emitError(json, "E_INPUT_INVALID", `unknown template "${templateId}" for starter ${starterId} (use ${ST[starterId].templates.map((x) => x.id).join(", ")})`, EXIT.usage);
    const bad = t && checkPages(t);
    if (bad) return emitError(json, "E_INPUT_INVALID", bad, EXIT.usage);
  }

  let tQuestions = 0;
  const updates = simulatedUpdates(arch.home, versions);
  if (interactive) {
    const tq = now();
    p.intro(" Create a HEPS project ");
    p.log.message(`HEPS CLI ${versions.cli}  ·  Core ${versions.core}  ·  Prism ${info.contract.replace("prism/", "")}  ·  Starters ${versions.starters}\n${paint("2", `prototype · packages from local archives in ${arch.home}`)}`);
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
    if (!template) {                                    // only asked when a starter offers more than one template
      const r = await p.select({
        message: "Select a starter template",
        options: ST[starterId].templates.map((t) => ({ value: t.id, label: `${t.label}  ${paint("2", "v" + versions.starters)}\n${paint("2", "│    " + t.description)}` })),
      });
      if (p.isCancel(r)) return bail();
      templateId = r; template = pickTemplate(ST[starterId]);
    }
    p.log.step(`${template.label}  ${paint("2", `· @heps/starters ${versions.starters} · compatible with Core ${versions.core} (${info.contract})`)}`);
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
  const files = generateProject({ name, starter, template, pages, lang, contract: currentContract, archives: arch, versions });
  const staging = target === cwd ? cwd : join(dirname(target), `.${basename(target)}.heps-${process.pid}`);
  for (const [rel, content] of Object.entries(files)) {
    const f = join(staging, rel);
    mkdirSync(dirname(f), { recursive: true });
    writeFileSync(f, content);
  }
  if (staging !== cwd) { if (existsSync(target)) rmdirSync(target); renameSync(staging, target); }  // target is an empty folder at most
  const tWrite = now() - tw;

  // ---- real npm install (local archives, RM-5); a failure or Ctrl-C leaves the complete project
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
    const upd = updates.length ? `\n\nUpdate available ${paint("2", "(simulated — the prototype reads its demo folder instead of the npm registry)")}\n${updates.map((u) => `  ${u.package.padEnd(16)} ${u.from} → ${u.to}`).join("\n")}\n  ${paint("2", "Updates never change existing projects. A new starter version is the starting point for new projects.")}` : "";
    const lines = `${name} is ready  ·  ${result.files} files  ·  ${starter.label} · ${template.label}${pages.length ? ` (${pages.map(pageLabel).join(", ")})` : ""}  ·  ${((result.durationMs.total - result.durationMs.questions) / 1000).toFixed(1)} s tool time${result.durationMs.questions ? ` (+ ${(result.durationMs.questions / 1000).toFixed(0)} s your answers)` : ""}\n\nNext steps\n${next}${upd}`;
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
    const child = spawn(process.platform === "win32" ? "npm.cmd" : "npm", ["install", "--no-audit", "--no-fund", "--no-update-notifier"], { cwd: dir, stdio: ["ignore", "pipe", "pipe"] });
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
