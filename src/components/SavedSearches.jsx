import { useState } from "react";
import { useGet } from "../hooks.js";
import { post, patch, del } from "../api.js";
import { ErrorBox, titleCase } from "./ui.jsx";

const label = (f) => Object.entries(f).map(([k, v]) => (k === "q" ? `“${v}”` : titleCase(v))).join(" · ");

export default function SavedSearches({ filters, onOpen }) {
  const { data, reload } = useGet("/searches");
  const [name, setName] = useState("");
  const [error, setError] = useState(null);
  const has = Object.values(filters).some(Boolean);

  const run = async (fn) => {
    setError(null);
    try { await fn(); await reload(); }
    catch (e) { setError(e.status === 402 ? new Error("Free plan limit reached. See Premium to save more searches.") : e); }
  };

  const save = () => run(async () => {
    await post("/searches", { name: name.trim(), filters });
    setName("");
  });

  return (
    <div className="card">
      <h2>Saved searches</h2>
      <p className="muted">Save a search and we'll tell you when something new shows up that fits it.</p>
      <ErrorBox error={error} />
      {has && (
        <div className="row" style={{ marginBottom: 8 }}>
          <input value={name} maxLength={60} onChange={(e) => setName(e.target.value)} placeholder="Name this search" style={{ flex: 1 }} />
          <button className="primary" disabled={!name.trim()} onClick={save}>Save current filters</button>
        </div>
      )}
      {data?.searches.length === 0 && <p className="muted">No saved searches yet.</p>}
      {data?.searches.map((s) => (
        <div key={s.id} className="spread" style={{ borderTop: "1px solid var(--ln)", padding: "8px 0" }}>
          <div>
            <button className="link" onClick={() => onOpen(s.filters)}>{s.name}</button>
            <div className="muted">{label(s.filters)}</div>
          </div>
          <div className="row">
            <label style={{ display: "flex", gap: 6, alignItems: "center", color: "var(--ink)" }}>
              <input style={{ width: "auto" }} type="checkbox" checked={s.alerts} onChange={(e) => run(() => patch(`/searches/${s.id}`, { alerts: e.target.checked }))} /> Alerts
            </label>
            <button className="link" onClick={() => run(() => del(`/searches/${s.id}`))}>Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
}
