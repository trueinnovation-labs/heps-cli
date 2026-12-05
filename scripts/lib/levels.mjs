// Shared: applies the documented example files of one learning level to a project folder (used by verify and export).
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
const CLI = new URL("../../packages/cli/bin/heps.js", import.meta.url).pathname;
const rd = (f) => readFileSync(f, "utf8");
const indent = (t, n) => t.trimEnd().replace(/^/gm, " ".repeat(n)) + "\n";
export function applyLevel(ex, level, P, onCheckpoint) {
  const dir = join(ex, level);
  let touched = [];                                           // files changed since the last checkpoint (in order)
  for (const o of JSON.parse(rd(join(dir, "apply.json")))) {
    if (o.op === "checkpoint") { if (onCheckpoint) onCheckpoint(o.name, touched); touched = []; continue; }   // the documented state after one step
    if (o.op === "run") {                         // a documented CLI command, run for real (heps create package / component)
      const r = spawnSync("node", [CLI, ...o.args], { cwd: P, encoding: "utf8" });
      if (r.status !== 0) throw new Error(`${level}: heps ${o.args.join(" ")} failed: ${r.stderr || r.stdout}`);
      continue;
    }
    const target = join(P, o.file);
    if (o.op === "show") {                         // a file a command wrote, shown unchanged on the page
      if (!touched.some((t) => t.file === o.file)) touched.push({ file: o.file, removed: false, before: rd(target) });
      continue;
    }
    const seen = touched.find((t) => t.file === o.file);
    if (!seen) touched.push({ file: o.file, removed: o.op === "remove", before: existsSync(target) ? rd(target) : null });   // state before this step
    else if (o.op === "remove") seen.removed = true;
    if (o.op === "remove") { if (existsSync(target)) rmSync(target); continue; }   // a file that moves to another package
    const text = rd(join(dir, o.from));
    let cur = existsSync(target) ? rd(target) : "";
    if (o.op === "put") { mkdirSync(join(target, ".."), { recursive: true }); cur = text; }
    else if (o.op === "append") {
      if (o.into) {                       // append list items at the end of <key>.<region> in a YAML map
        const [k, r] = o.into.split("."); const anchor = `${k}:\n  ${r}:\n`; const i = cur.indexOf(anchor);
        if (i < 0) throw new Error(`${level}: ${o.file} has no ${o.into}`);
        let j = i + anchor.length; while (j < cur.length && cur.startsWith("    ", j)) j = cur.indexOf("\n", j) + 1;
        cur = cur.slice(0, j) + indent(text, 4) + cur.slice(j);
      } else cur = cur + (cur.endsWith("\n") || !cur ? "" : "\n") + text;
    } else if (o.op === "insertAfter") {
      const i = cur.indexOf(o.anchor); if (i < 0) throw new Error(`${level}: anchor not found in ${o.file}`);
      cur = cur.slice(0, i + o.anchor.length) + indent(text, o.indent ?? 0) + cur.slice(i + o.anchor.length);
    } else if (o.op === "replaceLine") {
      const lines = cur.split("\n"); const n = lines.filter((l) => l === o.match).length;
      if (n !== 1) throw new Error(`${level}: line to replace found ${n}× in ${o.file}`);
      cur = lines.map((l) => (l === o.match ? text.trimEnd() : l)).join("\n");
    } else if (o.op === "replaceText") {
      const n = cur.split(o.match).length - 1; if (n !== 1) throw new Error(`${level}: text to replace found ${n}× in ${o.file}`);
      cur = cur.replace(o.match, text);
    } else if (o.op === "replaceBlock") {
      const i = cur.indexOf(`${o.block}:\n`); if (i < 0) throw new Error(`${level}: block ${o.block} not found`);
      let j = cur.indexOf("\n", i) + 1; while (j < cur.length && /^[ \t]/.test(cur.slice(j, j + 1))) j = cur.indexOf("\n", j) + 1 || cur.length;
      cur = cur.slice(0, i) + text + cur.slice(j);
    } else throw new Error(`unknown op ${o.op}`);
    writeFileSync(target, cur);
  }
}
