// Exit classes and the one error shape for humans and agents.
export const EXIT = { ok: 0, invalid: 1, usage: 2, auth: 3, conflict: 4, unreachable: 5, install: 6, cancelled: 130 };
/** Colour only for a real terminal and never with NO_COLOR. */
export const paint = (code, text) => (process.stderr.isTTY && !process.env.NO_COLOR ? `\x1b[${code}m${text}\x1b[0m` : text);
export function emitError(json, code, message, exit, extra = {}) {
  if (json) console.log(JSON.stringify({ ok: false, error: { code, message, ...extra } }, null, 2));
  else console.error(`${paint("31", "error")} ${code}  ${message}`);
  return exit;
}
