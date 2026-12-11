import React, { useEffect, useMemo, useState } from "react";

/**
 * PROTOTYPE — interactive preview of the components of YOUR project, through your running `npm run dev` (heps dev).
 * The website renders nothing itself: `heps dev` (the preview engine) renders the component with the values chosen here
 * and reloads it when you save a file. Works on the local developer website (localhost); `heps dev` answers only
 * pages served from localhost or 127.0.0.1.
 */
export default function ProjectPreview() {
  const [port, setPort] = useState("4321");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [ref, setRef] = useState("");
  const [values, setValues] = useState({ inputs: {}, settings: {}, styleVariant: "" });
  const [width, setWidth] = useState(1280);
  const [src, setSrc] = useState("");
  const base = `http://localhost:${port}`;

  const connect = async () => {
    setError(""); setData(null);
    try {
      const r = await fetch(`${base}/__heps/interface`).then((x) => x.json());
      if (!r.ok) throw new Error(r.setup?.message || (r.diagnostics || []).map((d) => `${d.code} ${d.message}`).join("; ") || "the preview has errors");
      setData(r);
      if (r.components.length) setRef(r.components[0].ref);
    } catch (e) {
      setError(`No preview reachable on port ${port}: start it with npm run dev in your project. (${e.message})`);
    }
  };

  const comp = useMemo(() => data?.components.find((c) => c.ref === ref), [data, ref]);
  // start from the component's own examples (rendered by the engine); only values changed here are sent
  useEffect(() => { if (comp) setValues({ inputs: {}, settings: {}, styleVariant: "" }); }, [comp]);
  useEffect(() => {
    if (!comp) return;
    const t = setTimeout(() => {
      const args = { inputs: values.inputs, settings: values.settings, ...(values.styleVariant ? { styleVariant: values.styleVariant } : {}) };
      setSrc(`${base}/c/${comp.ref.replace(":", "/")}/live?a=${encodeURIComponent(JSON.stringify(args))}`);
    }, 250);
    return () => clearTimeout(t);
  }, [comp, values, base]);

  const setInput = (k, raw, list) => {
    let v = raw;
    if (list) { try { v = JSON.parse(raw); } catch { return; } }
    setValues((s) => ({ ...s, inputs: { ...s.inputs, [k]: v } }));
  };

  return (
    <div className="cx pp">
      <p className="pp-proto" role="note"><strong>PROTOTYPE.</strong> Preview the components of your own project: choose one, change its inputs,
        variant and width; save its YAML or CSS file and the preview updates. Rendered by your local <code>npm run dev</code> — values chosen here are preview values only.</p>
      <div className="cx-bar">
        <label className="cx-select">Preview port&nbsp;<input value={port} onChange={(e) => setPort(e.target.value.replace(/\D/g, ""))} size={6} aria-label="Port of npm run dev" /></label>
        <button type="button" className="cx-chip" onClick={connect}>Connect to npm run dev</button>
        {data ? <label className="cx-select">Component&nbsp;
          <select value={ref} onChange={(e) => setRef(e.target.value)}>{data.components.map((c) => <option key={c.ref} value={c.ref}>{c.ref}</option>)}</select>
        </label> : null}
        {comp?.styleVariants.length ? <label className="cx-select">Variant&nbsp;
          <select value={values.styleVariant} onChange={(e) => setValues((s) => ({ ...s, styleVariant: e.target.value }))}>
            <option value="">(default)</option>{comp.styleVariants.map((v) => <option key={v} value={v}>{v}</option>)}
          </select></label> : null}
        {data ? <div className="cx-chips" role="group" aria-label="Width">
          {[390, 768, 1280].map((w) => <button key={w} type="button" className={w === width ? "cx-chip cx-on" : "cx-chip"} aria-pressed={w === width} onClick={() => setWidth(w)}>{w}</button>)}
        </div> : null}
      </div>
      {error ? <p className="pp-error" role="alert">{error}</p> : null}
      {comp ? (
        <div className="pp-grid">
          <form className="pp-fields" aria-label="Inputs" onSubmit={(e) => e.preventDefault()}>
            {Object.entries(comp.inputs).map(([k, d]) => {
              const list = /^list|^array/.test(d.type) || Array.isArray(values.inputs[k]);
              const v = values.inputs[k];
              return (
                <label key={`${comp.ref}-${k}`} className="pp-field">{d.label || k}{d.required ? " *" : ""} <small>{d.type}</small>
                  {list ? <textarea defaultValue={JSON.stringify(v ?? (d.examples || [])[0] ?? [], null, 2)} onChange={(e) => setInput(k, e.target.value, true)} rows={5} />
                    : <input defaultValue={v ?? (d.examples || [])[0] ?? ""} onChange={(e) => setInput(k, e.target.value, false)} />}
                </label>
              );
            })}
          </form>
          <div className="pp-frame"><iframe title={`Preview of ${comp.ref}`} src={src} width={width} height={560} /></div>
        </div>
      ) : null}
    </div>
  );
}
