import React from "react";
/** Shows design tokens read from a real theme stylesheet (generated at build). Colours get a swatch. */
const isColor = (v) => /^#([0-9a-f]{3,8})$|^rgb|^hsl|^oklch/i.test(v);
export default function TokenTable({ tokens }) {
  return (
    <table>
      <thead><tr><th>Token</th><th>Value</th><th>Preview</th></tr></thead>
      <tbody>
        {tokens.map((t) => (
          <tr key={t.name}>
            <td><code>{t.name}</code></td>
            <td><code>{t.value}</code></td>
            <td>{isColor(t.value)
              ? <span style={{ display: "inline-block", width: "3rem", height: "1.4rem", background: t.value, border: "1px solid var(--hub-border)" }} />
              : /font/i.test(t.name) ? <span style={{ fontFamily: t.value }}>Aa Build your identity</span>
              : /space|gutter/i.test(t.name) ? <span style={{ display: "inline-block", height: ".6rem", width: t.value, maxWidth: "12rem", background: "var(--ifm-color-primary)" }} />
              : null}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
