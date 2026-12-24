import Combo from "./Combo.jsx";
import { useState } from "react";
import { useGet, useReference } from "../hooks.js";
import { Loading, titleCase } from "./ui.jsx";

const money = (i) => i.amount == null ? null : `${Number(i.amount).toLocaleString()} ${i.currency}${i.period === "month" ? " a month" : i.period === "year" ? " a year" : ""}`;
const ICON = { funds: "💶", fee: "🧾", document: "📄", step: "➡️", insurance: "🩺", note: "ℹ️" };

export default function Visa({ id }) {
  const ref = useReference();
  const [w, setW] = useState({ age: "", nationality: "NG" });
  const qs = new URLSearchParams(Object.entries(w).filter(([, v]) => v)).toString();
  const { data, loading } = useGet(`/opportunities/${id}/visa?${qs}`);
  if (loading && !data) return <div className="card"><Loading /></div>;
  if (!data) return null;
  const rules = data.rules ?? [];
  return (
    <div className="card visa">
      <div className="spread"><h2>Visa and entry to {data.country.name}</h2><span className="chip gold">Guidance only</span></div>
      <div className="grid2">
        <div><label>Your age</label><input type="number" min="15" max="80" value={w.age} onChange={(e) => setW({ ...w, age: e.target.value })} placeholder="Some amounts depend on age" /></div>
        <div><label>Your nationality</label><Combo value={w.nationality} options={(ref?.countries ?? []).map((c) => ({ value: c.iso2, label: c.name }))} onChange={(v) => v && setW({ ...w, nationality: v })} /></div>
      </div>
      {rules.length === 0 && <p className="muted">We don't have visa rules for {data.country.name} yet. Check the country's official immigration website before you apply.</p>}
      {rules.map((r) => (
        <div key={r.title} style={{ marginTop: 14 }}>
          <div className="spread"><h3>{r.title}</h3><span className={`badge ${r.verification === "verified" ? "ok" : "warn"}`}>{r.verification === "verified" ? "Verified" : "Not yet verified"}</span></div>
          {r.summary && <p className="muted">{r.summary}</p>}
          {r.items.map((i, k) => (
            <div className="item" key={k}>
              <div>{ICON[i.kind]} {i.label}{i.route && <span className="chip plain" style={{ marginLeft: 8 }}>{titleCase(i.route)}</span>}{i.needsInfo && <div className="muted">Add your age or nationality to see the amount that applies to you.</div>}<div className="muted"><a href={i.sourceUrl} target="_blank" rel="noreferrer">Source</a></div></div>
              {money(i) && <div className="amt">{money(i)}</div>}
            </div>
          ))}
          <p className="muted"><a href={r.sourceUrl} target="_blank" rel="noreferrer">Official source for these rules</a></p>
        </div>
      ))}
      {data.offices.length > 0 && <><h3 style={{ marginTop: 14 }}>Where to apply from your country</h3>{data.offices.map((o) => <div className="item" key={o.name} style={{ borderTop: "1px solid var(--ln)", padding: "10px 0" }}><div><strong>{o.name}</strong>{o.city && <span className="muted"> · {o.city}</span>}{o.address && <div className="muted">{o.address}</div>}{o.covers && <div className="muted">{o.covers}</div>}</div>{o.website && <a className="btn" href={o.website} target="_blank" rel="noreferrer">Visit</a>}</div>)}</>}
      {data.officesNote && <p className="muted">{data.officesNote}</p>}
      <div className="notice">{data.disclaimer}</div>
    </div>
  );
}
