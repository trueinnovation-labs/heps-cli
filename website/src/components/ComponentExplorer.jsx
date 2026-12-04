import React, { useMemo, useState } from "react";
import Link from "@docusaurus/Link";
import useBaseUrl from "@docusaurus/useBaseUrl";

/** Search and filters over the generated catalog data. Filters use only metadata that exists (kind, surface, protected). */
export default function ComponentExplorer({ items }) {
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("All");
  const [surface, setSurface] = useState("any");
  const [prot, setProt] = useState(false);
  const KINDS = useMemo(() => ["All", ...Array.from(new Set(items.map((i) => i.kind)))], [items]);
  const surfaces = useMemo(() => Array.from(new Set(items.flatMap((i) => i.requiredOn))).sort(), [items]);
  const base = useBaseUrl("/img/illustrations/");
  const ORDER = ["Experience", "Commerce capability", "Commerce component", "Shell", "Interaction", "Component template", "Extension point", "Template fragment"];
  const rank = (i) => (i.parts > 0 || i.kind === "Component template" ? 0 : 1) * 100 + Math.max(0, ORDER.indexOf(i.kind));
  const shown = [...items].sort((a, b) => rank(a) - rank(b) || (a.label || a.id).localeCompare(b.label || b.id)).filter((i) =>
    (kind === "All" || i.kind === kind) &&
    (surface === "any" || i.requiredOn.includes(surface)) &&
    (!prot || i.protected) &&
    (!q || [i.id, i.label, i.overview, ...i.tags].join(" ").toLowerCase().includes(q.toLowerCase())));
  return (
    <div className="cx">
      <div className="cx-bar">
        <input className="cx-search" type="search" placeholder="Search by name, part or purpose…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search components" />
        <div className="cx-chips" role="group" aria-label="Kind">
          {KINDS.map((k) => <button key={k} type="button" className={k === kind ? "cx-chip cx-on" : "cx-chip"} aria-pressed={k === kind} onClick={() => setKind(k)}>{k}</button>)}
        </div>
        <label className="cx-select">Required on&nbsp;
          <select value={surface} onChange={(e) => setSurface(e.target.value)}>
            <option value="any">any page</option>
            {surfaces.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <label className="cx-check"><input type="checkbox" checked={prot} onChange={(e) => setProt(e.target.checked)} /> protected only</label>
        {(q || kind !== "All" || surface !== "any" || prot) ? <button type="button" className="cx-chip" onClick={() => { setQ(""); setKind("All"); setSurface("any"); setProt(false); }}>Reset filters</button> : null}
      </div>
      <p className="cx-count">{shown.length} of {items.length}</p>
      <div className="cx-grid">
        {shown.map((i) => (
          <Link key={i.id} to={i.href} className="cx-card">
            {i.img ? <div className="cx-imgwrap"><img className="cx-img" src={base + i.img} alt="" loading="lazy" /><span className="cx-ill">Illustration</span></div> : null}
            <div className="cx-body">
              <span className={`cx-kind cx-${i.kind.toLowerCase()}`}>{i.kind}{i.protected ? " · protected" : ""}</span>
              {i.label && i.label !== i.id ? <strong className="cx-label">{i.label}</strong> : null}
              <code className="cx-id">{i.id}</code>
              {i.overview ? <p>{i.overview.replace(/`/g, "")}</p> : null}
              <span className="cx-meta">{i.parts ? `${i.parts} public ${i.parts === 1 ? "part" : "parts"}` : "parts not yet published"}{i.requiredOn.length ? ` · required on ${i.requiredOn.join(", ")}` : ""}</span>
              {i.status ? <span className="cx-status">{i.status}</span> : null}
            </div>
          </Link>
        ))}
      </div>
      {shown.length === 0 ? <p>No component matches. Clear the search or the filters.</p> : null}
    </div>
  );
}
