// PREVIEW. Command table. `heps connect` is the login; `sync` and `package …` use its developer key (your HUB role
// decides what you may do). `dev --target` and `inspect --refresh` are not built in this preview and say so.
import { parseArgs } from "node:util";
import { createProject, CREATE_OPTIONS, STARTER_INFO } from "./create.js";
import { EXIT, emitError } from "./out.js";
import { check, dev, build } from "./dev.js";
import { createComponent, createPackage, inspect, COMPONENT_OPTIONS, PACKAGE_OPTIONS } from "./component.js";
import { connect, disconnect, sync, CONNECT_OPTIONS, DISCONNECT_OPTIONS, SYNC_OPTIONS } from "./connect.js";
import { activate, deactivate, install, status, uninstall, INSTALL_OPTIONS, LIVE_OPTIONS, STATUS_OPTIONS, UNINSTALL_OPTIONS } from "./package.js";

import { readFileSync } from "node:fs";
const VERSION = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).version;   // preview version (x.y.z-preview.N)
const COMMANDS = {
  "create project": { summary: "Create a new HEPS Prism project", run: createProject, options: CREATE_OPTIONS },
  "create package": { summary: "Add a package to the project (packages/<id>/)", run: createPackage, options: PACKAGE_OPTIONS },
  "create component": { summary: "Create a component inside the project", run: createComponent, options: COMPONENT_OPTIONS },
  "dev": { summary: "Preview with live reload", run: dev, options: { port: { type: "string", description: "port of the local preview (default 4321)" }, scripts: { type: "boolean", description: "run the declared component scripts in the local preview (off by default)" }, target: { type: "string", description: "connected preview — later release" } } },
  "check": { summary: "Validate the package", run: check, options: {} },
  "build": { summary: "Build the package ZIP", run: build, options: { out: { type: "string", description: "output folder (default dist)" } } },
  "inspect": { summary: "Look up core components and capabilities", run: inspect, options: {} },
  "connect": { summary: "Connect the project to a HUB (connection file from your HUB administrator)", run: connect, options: CONNECT_OPTIONS },
  "sync": { summary: "Upload the project's packages to the connected HUB as development packages", run: sync, options: SYNC_OPTIONS },
  "disconnect": { summary: "Remove this project's connection and its developer key from your user configuration", run: disconnect, options: DISCONNECT_OPTIONS },
  "package status": { summary: "List the packages installed in the connected HUB", run: status, options: STATUS_OPTIONS },
  "package install": { summary: "Build and install the project's packages in the connected HUB (not live)", run: install, options: INSTALL_OPTIONS },
  "package activate": { summary: "Make an installed package live (--allow-live)", run: activate, options: LIVE_OPTIONS },
  "package deactivate": { summary: "Take a live package offline (--allow-live)", run: deactivate, options: LIVE_OPTIONS },
  "package uninstall": { summary: "Uninstall a package and what only it needs", run: uninstall, options: UNINSTALL_OPTIONS },
};
const DEFERRED = ["inspect --refresh", "dev --target"];
const ERRORS = {
  "create project": ["E_INPUT_MISSING", "E_INPUT_INVALID", "E_TARGET_EXISTS", "E_CONTRACT_UNSUPPORTED", "E_INSTALL_FAILED", "E_CANCELLED"],
  "connect": ["E_INPUT_MISSING", "E_INPUT_INVALID", "E_NO_PROJECT", "E_INSECURE_TARGET", "E_UNREACHABLE", "E_AUTH", "E_ACCESS_EXPIRED", "E_ACCESS_REVOKED", "E_SYNC_DISABLED", "E_TOO_LARGE", "E_CONFLICT", "E_RATE_LIMITED", "E_HUB_ERROR", "E_CREDENTIALS"],
  "sync": ["E_NO_PROJECT", "E_NOT_CONNECTED", "E_INSECURE_TARGET", "E_UNREACHABLE", "E_AUTH", "E_ACCESS_EXPIRED", "E_ACCESS_REVOKED", "E_SYNC_DISABLED", "E_TOO_LARGE", "E_INVALID", "E_CONFLICT", "E_RATE_LIMITED", "E_HUB_ERROR", "E_CREDENTIALS"],
  "disconnect": ["E_NO_PROJECT", "E_CREDENTIALS"],
  "package status": ["E_NO_PROJECT", "E_NOT_CONNECTED", "E_INSECURE_TARGET", "E_UNREACHABLE", "E_AUTH", "E_ACCESS_EXPIRED", "E_ACCESS_REVOKED", "E_SYNC_DISABLED", "E_INPUT_MISSING", "E_INVALID", "E_CONFLICT", "E_CONFIRMATION", "E_RATE_LIMITED", "E_HUB_ERROR", "E_CREDENTIALS"],
  "package install": ["E_NO_PROJECT", "E_NOT_CONNECTED", "E_INSECURE_TARGET", "E_UNREACHABLE", "E_AUTH", "E_ACCESS_EXPIRED", "E_ACCESS_REVOKED", "E_SYNC_DISABLED", "E_INPUT_MISSING", "E_INVALID", "E_CONFLICT", "E_CONFIRMATION", "E_RATE_LIMITED", "E_HUB_ERROR", "E_CREDENTIALS"],
  "package activate": ["E_NO_PROJECT", "E_NOT_CONNECTED", "E_INSECURE_TARGET", "E_UNREACHABLE", "E_AUTH", "E_ACCESS_EXPIRED", "E_ACCESS_REVOKED", "E_SYNC_DISABLED", "E_INPUT_MISSING", "E_INVALID", "E_CONFLICT", "E_CONFIRMATION", "E_RATE_LIMITED", "E_HUB_ERROR", "E_CREDENTIALS"],
  "package deactivate": ["E_NO_PROJECT", "E_NOT_CONNECTED", "E_INSECURE_TARGET", "E_UNREACHABLE", "E_AUTH", "E_ACCESS_EXPIRED", "E_ACCESS_REVOKED", "E_SYNC_DISABLED", "E_INPUT_MISSING", "E_INVALID", "E_CONFLICT", "E_CONFIRMATION", "E_RATE_LIMITED", "E_HUB_ERROR", "E_CREDENTIALS"],
  "package uninstall": ["E_NO_PROJECT", "E_NOT_CONNECTED", "E_INSECURE_TARGET", "E_UNREACHABLE", "E_AUTH", "E_ACCESS_EXPIRED", "E_ACCESS_REVOKED", "E_SYNC_DISABLED", "E_INPUT_MISSING", "E_INVALID", "E_CONFLICT", "E_CONFIRMATION", "E_RATE_LIMITED", "E_HUB_ERROR", "E_CREDENTIALS"],
};

function helpJson(prefix) {
  const cmds = Object.entries(COMMANDS).filter(([n]) => !prefix || n.startsWith(prefix));
  return {
    tool: "heps", version: VERSION, prototype: true,
    commands: cmds.map(([name, c]) => ({
      name, summary: c.summary, available: !!c.run,
      arguments: name === "connect" ? [{ name: "<file>", required: true, description: "the connection file (*.heps-connection.json) your HUB administrator gave you" }] : name === "create package" ? [{ name: "<id>", required: true, description: "package id, e.g. my.design (lowercase, dots allowed; the part before the first dot is the CSS namespace)" }] : name === "create project" ? [{ name: "<name>", required: false, description: "project name (lowercase letters, digits, hyphens) or `.` for the current empty folder; asked interactively, required without a terminal unless --yes in an empty folder" }] : undefined,
      options: c.options ? [...Object.entries(c.options).map(([k, o]) => ({ name: `--${k}`, type: o.type, default: o.default, description: o.description, values: o.values })),
        { name: "--json", type: "boolean", description: "machine-readable result on stdout; never asks questions" }] : undefined,
      errors: ERRORS[name],
      starters: name === "create project" ? STARTER_INFO() : undefined,
    })),
    deferred: { commands: DEFERRED, until: "a later release" },
    prototypeCodes: { E_NOT_AVAILABLE: "command not built in this preview", E_CANCELLED: "npm install interrupted (exit 130)" },
    exitCodes: { 0: "ok", 1: "invalid package", 2: "usage / missing input", 3: "auth / permission", 4: "conflict / target exists", 5: "target unreachable", 6: "dependency install failed", 130: "cancelled" },
  };
}

function helpText(prefix) {
  const lines = [`heps ${VERSION}  (preview)`, "", "Usage: heps <command> [options]", ""];
  for (const [n, c] of Object.entries(COMMANDS)) {
    if (prefix && !n.startsWith(prefix)) continue;
    lines.push(`  heps ${(n === "create project" ? n + " [<name>]" : n === "connect" ? n + " <file>" : n).padEnd(26)} ${c.summary}${c.run ? "" : "   (not built in this preview yet)"}`);
    if (c.options && prefix) for (const [k, o] of Object.entries(c.options)) lines.push(`      --${k.padEnd(12)} ${o.description}${o.default !== undefined ? ` (default: ${o.default})` : ""}`);
  }
  if (!prefix) lines.push("", `  Later: heps dev --target, heps inspect --refresh`);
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
    const { version: core } = await import("@trueinnovation/heps-core");
    const { version: starters } = await import("@trueinnovation/heps-starters");
    if (json) console.log(JSON.stringify({ cli: VERSION, core, starters })); else console.log(`heps ${VERSION} · @trueinnovation/heps-core ${core} · @trueinnovation/heps-starters ${starters}`);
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
    const later = { auth: "The login is heps connect <file> (a connection file from your HUB administrator); heps disconnect removes it" };
    if (words[0] === "auth") return emitError(json, "E_INPUT_INVALID", `heps auth is not a command. ${later.auth}.`, EXIT.usage);
    return emitError(json, deferred ? "E_NOT_AVAILABLE" : "E_INPUT_INVALID",
      deferred ? `heps ${words[0]} comes in a later release. ${later[words[0]] ?? ""}.`
               : `unknown command "${words.join(" ")}". Run heps --help.`, EXIT.usage);
  }
  const cmd = COMMANDS[key];
  if (!cmd.run) return emitError(json, "E_NOT_AVAILABLE", `heps ${key} is not built in this preview yet.`, EXIT.usage);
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
