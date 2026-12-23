// JS-T15: a component script using a real, locally shipped third-party library (static relative import).
import EmblaCarousel from "./vendor/embla-carousel/embla-carousel.esm.js";

export default function init(root, { signal }) {
  const viewport = root.querySelector('[data-prism-part~="viewport"]');
  const api = EmblaCarousel(viewport, { loop: false });
  const prev = root.querySelector('[data-prism-part~="prev"]');
  const next = root.querySelector('[data-prism-part~="next"]');
  prev.addEventListener("click", () => api.scrollPrev(), { signal });
  next.addEventListener("click", () => api.scrollNext(), { signal });
  return () => api.destroy();
}
