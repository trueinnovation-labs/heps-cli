import React from "react";
import useBaseUrl from "@docusaurus/useBaseUrl";

/** A labelled illustration. Every image names its source version and is never presented as a live rendering. */
const SOURCES = {
  luma: "Illustration · Luma reference storefront (example state of 2026-12-01) — real package CSS on simulated HTML and data; not a live rendering.",
  diagram: "Illustration · explanatory diagram, not a contract.",
  tutorial: "Screenshot · prototype preview of the tutorial project, sample data. HUB components are labelled stand-ins.",
};
export default function Illustration({ src, alt, caption, source = "luma", width }) {
  return (
    <figure className="prism-figure">
      <img src={useBaseUrl(src)} alt={alt} loading="lazy" style={width ? { width } : undefined} />
      <figcaption>{caption ? <>{caption} · </> : null}<em>{SOURCES[source] ?? source}</em></figcaption>
    </figure>
  );
}
