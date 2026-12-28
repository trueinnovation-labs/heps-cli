// The days left until the campaign ends, computed in the visitor's browser. Without this script the component shows
// its end date as text (the view's <time>), so nothing essential depends on it.
const DAY = 24 * 60 * 60 * 1000;

export default function init(root, { signal }) {
  const time = root.querySelector('[data-prism-part~="remaining"] time');
  if (!time || signal.aborted) return;
  const end = Date.parse(time.getAttribute("datetime") ?? "");
  if (Number.isNaN(end)) return;                       // no valid date: keep the text from the view

  const original = time.textContent;
  const days = Math.ceil((end - Date.now()) / DAY);
  time.textContent = days > 1 ? `${days} days left` : days === 1 ? "Last day" : "The campaign has ended";

  return () => { time.textContent = original; };       // the HUB calls this when the component is removed
}
