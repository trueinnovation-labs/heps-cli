// PROTOTYPE. Command table. Only `create project` is built in this prototype;
// the other commands answer honestly that they are not built yet.
import { parseArgs } from "node:util";
import { createProject, CREATE_OPTIONS, STARTER_INFO } from "./create.js";
import { EXIT, emitError } from "./out.js";

import { readFileSync } from "node:fs";
const VERSION = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).version;   // PROTOTYPE version
const COMMANDS = {
  "create project": { summary: "Create a new HEPS Prism project", run: createProject, options: CREATE_OPTIONS },
  "create component": { summary: "Create a component inside the project" },
  "dev": { summary: "Preview with live reload" },
  "check": { summary: "Validate the package" },
  "build": { summary: "Build the package ZIP" },
  "inspect": { summary: "Look up core components and capabilities" },
};
const DEFERRED = ["auth login", "auth logout", "package install", "package activate", "package deactivate", "package uninstall", "package status", "inspect --refresh", "dev --target"];
const ERRORS = {
  "create project": ["E_INPUT_MISSING", "E_INPUT_INVALID", "E_TARGET_EXISTS", "E_CONTRACT_UNSUPPORTED", "E_INSTALL_FAILED", "E_CANCELLED"],
};

function helpJson(prefix) {
  const cmds = Object.entries(COMMANDS).filter(([n]) => !prefix || n.startsWith(prefix));
  return {
    tool: "heps", version: VERSION, prototype: true,
    commands: cmds.map(([name, c]) => ({
      name, summary: c.summary, available: !!c.run,
      arguments: name === "create project" ? [{ name: "<name>", required: false, description: "project name (lowercase letters, digits, hyphens) or `.` for the current empty folder; asked interactively, required without a terminal unless --yes in an empty folder" }] : undefined,
      options: c.options ? [...Object.entries(c.options).map(([k, o]) => ({ name: `--${k}`, type: o.type, default: o.default, description: o.description, values: o.values })),
        { name: "--json", type: "boolean", description: "machine-readable result on stdout; never asks questions" }] : undefined,
      errors: ERRORS[name],
      starters: name === "create project" ? STARTER_INFO() : undefined,
    })),
    deferred: { commands: DEFERRED, until: "a later release" },
    prototypeCodes: { E_NOT_AVAILABLE: "command not built in this prototype", E_CANCELLED: "npm install interrupted (exit 130)" },
    exitCodes: { 0: "ok", 1: "invalid package", 2: "usage / missing input", 3: "auth / permission", 4: "conflict / target exists", 5: "target unreachable", 6: "dependency install failed", 130: "cancelled" },
  };
}

function helpText(prefix) {
  const lines = [`heps ${VERSION}  (prototype)`, "", "Usage: heps <command> [options]", ""];
  for (const [n, c] of Object.entries(COMMANDS)) {
    if (prefix && !n.startsWith(prefix)) continue;
    lines.push(`  heps ${(n === "create project" ? n + " [<name>]" : n).padEnd(26)} ${c.summary}${c.run ? "" : "   (not built in this prototype yet)"}`);
    if (c.options && prefix) for (const [k, o] of Object.entries(c.options)) lines.push(`      --${k.padEnd(12)} ${o.description}${o.default !== undefined ? ` (default: ${o.default})` : ""}`);
  }
  if (!prefix) lines.push("", `  Later: heps auth …, heps package …`);
  lines.push("", "  --help --json   machine-readable help", "");
  return lines.join("\n");
}

export async function main(argv) {
  // Command words = tokens that are neither flags nor the value of a string option (flags may stand anywhere).
  const STRING_OPTS = new Set(Object.values(COMMANDS).flatMap((c) => Object.entries(c.options ?? {}).filter(([, o]) => o.type === "string").map(([k]) => `--${k}`)));
  const words = [], wordIdx = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith("-")) { if (STRING_OPTS.has(argv[i])) i++; continue; }
    words.push(argv[i]); wordIdx.push(i);
  }
  const wantsHelp = argv.includes("--help") || argv.includes("-h");
  const json = argv.includes("--json");
  if (argv.includes("--version")) {
    const { version: core } = await import("@heps/core");
    const { version: starters } = await import("@heps/starters");
    if (json) console.log(JSON.stringify({ cli: VERSION, core, starters })); else console.log(`heps ${VERSION} · @heps/core ${core} · @heps/starters ${starters}`);
    return EXIT.ok;
  }
  const key = [words.slice(0, 2).join(" "), words[0]].find((k) => k && COMMANDS[k]);
  const prefix = key ?? (words[0] && Object.keys(COMMANDS).some((n) => n.startsWith(words[0] + " ")) ? words[0] : undefined);
  if (wantsHelp || words.length === 0 || (!key && prefix)) {
    if (json) console.log(JSON.stringify(helpJson(prefix), null, 2)); else console.log(helpText(prefix));
    return words.length === 0 && !wantsHelp ? EXIT.usage : EXIT.ok;
  }
  if (!key) {
    const deferred = DEFERRED.find((d) => d === words.slice(0, 2).join(" ") || d.startsWith(words[0] + " "));
    const later = { auth: "CLI login by browser device flow", package: "Until then: install the built package through the Marketplace upload in the HUB" };
    return emitError(json, deferred ? "E_NOT_AVAILABLE" : "E_INPUT_INVALID",
      deferred ? `heps ${words[0]} comes in a later release. ${later[words[0]] ?? ""}.`
               : `unknown command "${words.join(" ")}". Run heps --help.`, EXIT.usage);
  }
  const cmd = COMMANDS[key];
  if (!cmd.run) return emitError(json, "E_NOT_AVAILABLE", `heps ${key} is not built in this prototype yet.`, EXIT.usage);
  const n = key.split(" ").length;
  const rest = argv.filter((_, i) => !wordIdx.slice(0, n).includes(i));   // remove exactly the command words
  let parsed;
  try {
    parsed = parseArgs({ args: rest, options: { ...Object.fromEntries(Object.entries(cmd.options).map(([k, o]) => [k, { type: o.type }])), json: { type: "boolean" } }, allowPositionals: true, strict: true });
  } catch (e) {
    return emitError(json, "E_INPUT_INVALID", e.message, EXIT.usage);
  }
  return cmd.run(parsed.values, parsed.positionals);
}
