// JS-01 prototype: optional browser enhancement of the declarative product-highlight view.
// Contract candidate (PR #656 review): export default init(root, { signal }) → optional cleanup.
// Per-instance values come only from the rendered markup (inputs → value / data-* attributes).
import { label } from "./lib/format.js";

const count = (root, key) => { root.dataset[key] = String(Number(root.dataset[key] || 0) + 1); };
// document-level totals (survive a soft navigation that removes the root): leave → cleanup is observable
const total = (root, key) => { const d = root.ownerDocument.documentElement.dataset; d[key] = String(Number(d[key] || 0) + 1); };

export default async function init(root, { signal }) {
  const delay = Number(root.dataset.delay || 0);
  if (delay) await new Promise((resolve) => setTimeout(resolve, delay));   // test: async init that may be abandoned
  if (signal.aborted) { total(root, "hlAborted"); return; }                // stale init: do nothing
  if (root.dataset.mode === "fail") throw new Error("controlled test error in this instance");

  const swatch = root.querySelector('[data-prism-part~="swatch"]');
  const out = root.querySelector('[data-prism-part~="selected"]');
  count(root, "inits");
  total(root, "hlInits");
  out.textContent = "Choose a colour";
  root.addEventListener("change", (event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || input.type !== "radio") return;
    count(root, "changes");                                                // duplicate listeners would count twice
    swatch.style.setProperty("--ph-color", input.value);
    out.textContent = label(input.value);
  }, { signal });
  const timer = setInterval(() => count(root, "ticks"), 50);              // a resource that cleanup must release

  return () => {
    clearInterval(timer);
    swatch.style.removeProperty("--ph-color");
    count(root, "cleanups");
    total(root, "hlCleanups");
  };
}
