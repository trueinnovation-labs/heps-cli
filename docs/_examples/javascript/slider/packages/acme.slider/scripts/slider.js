// A component script using a locally shipped third-party library (static relative import).
import EmblaCarousel from "./vendor/embla-carousel/embla-carousel.esm.js";

export default function init(root, { signal }) {
  const viewport = root.querySelector('[data-prism-part~="viewport"]');
  const prev = root.querySelector('[data-prism-part~="prev"]');
  const next = root.querySelector('[data-prism-part~="next"]');
  if (!viewport || !prev || !next || signal.aborted) return;

  const api = EmblaCarousel(viewport, { loop: false });
  root.dataset.enhanced = "true";                       // CSS switches from native scrolling to the carousel
  prev.addEventListener("click", () => api.scrollPrev(), { signal });
  next.addEventListener("click", () => api.scrollNext(), { signal });

  return () => {
    api.destroy();
    delete root.dataset.enhanced;
  };
}
