import { colourLabel } from "./lib/format.js";

export default function init(root, { signal }) {
  const swatch = root.querySelector('[data-prism-part~="swatch"]');
  const selected = root.querySelector('[data-prism-part~="selected"]');
  if (!swatch || !selected || signal.aborted) return;

  const initialText = selected.textContent;
  const update = (input) => {
    if (!/^#[0-9a-f]{6}$/i.test(input.value)) return;
    swatch.style.setProperty("--ph-color", input.value);
    selected.textContent = colourLabel(input.value);
  };

  root.addEventListener("change", (event) => {
    const input = event.target;
    if (input instanceof HTMLInputElement && input.type === "radio") update(input);
  }, { signal });

  const checked = root.querySelector('input[type="radio"]:checked');
  if (checked) update(checked);

  return () => {
    swatch.style.removeProperty("--ph-color");
    selected.textContent = initialText;
  };
}
