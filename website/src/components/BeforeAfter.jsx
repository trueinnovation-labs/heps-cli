import React from "react";
import useBaseUrl from "@docusaurus/useBaseUrl";

/** Two screenshots of the tutorial project, one above the other: the state before and after a step (click opens full size). */
export default function BeforeAfter({ before, after, beforeLabel = "Before", afterLabel = "After", caption }) {
  return (
    <figure className="prism-figure prism-ba">
      <div className="prism-ba-grid">
        <div><div className="prism-ba-label">{beforeLabel}</div><a href={useBaseUrl(before)} target="_blank" rel="noopener"><img src={useBaseUrl(before)} alt={`${beforeLabel}: ${caption ?? ""}`} loading="lazy" /></a></div>
        <div><div className="prism-ba-label prism-ba-after">{afterLabel}</div><a href={useBaseUrl(after)} target="_blank" rel="noopener"><img src={useBaseUrl(after)} alt={`${afterLabel}: ${caption ?? ""}`} loading="lazy" /></a></div>
      </div>
      <figcaption>{caption ? <>{caption} · </> : null}<em>Screenshot · prototype preview of the tutorial project, sample data. HUB components are labelled stand-ins.</em></figcaption>
    </figure>
  );
}
