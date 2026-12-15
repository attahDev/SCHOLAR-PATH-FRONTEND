import { useState } from "react";
import { Link } from "react-router-dom";
import { useGet } from "../hooks.js";
import { post } from "../api.js";
import { Loading, ErrorBox, VerifiedBadge, titleCase } from "../components/ui.jsx";

const FILTERS = [["", "Everything"], ["needs_verification", "Needs verification"], ["conflicting", "Conflicting"], ["expired", "Expired"], ["verified", "Verified"]];

function Review({ id, onDone }) {
  const { data, error, loading, reload } = useGet(`/admin/opportunities/${id}/review`);
  const [err, setErr] = useState(null);
  const [msg, setMsg] = useState(null);

  const act = async (fn, ok) => {
    setErr(null); setMsg(null);
    try { await fn(); await reload(); onDone(); if (ok) setMsg(ok); }
    catch (e) { setErr(e); }
  };

  const mark = (f, status) => {
    const note = status === "verified" ? "" : window.prompt("What did you find?") ?? null;
    if (note === null) return;
    act(() => post("/admin/verify", { entityType: f.entityType, entityId: f.entityId, fieldName: f.field, status, sourceId: data.opportunity.source_id ?? undefined, note: note || undefined }));
  };

  const settle = (c) => {
    const value = window.prompt("Which value is right?");
    if (!value) return;
    const sid = window.prompt(`Source id that settles it (${data.sources.map((s) => `${s.id}: ${s.url}`).join(" | ")})`, String(data.opportunity.source_id ?? ""));
    if (!sid) return;
    act(() => post(`/admin/conflicts/${c.id}/resolve`, { resolvedValue: value, sourceId: Number(sid) }), "Conflict settled.");
  };

  if (loading) return <Loading />;
  if (error) return <ErrorBox error={error} />;
  const o = data.opportunity;

  return (
    <div className="card">
      <div className="spread">
        <div><h2>#{o.id} {o.title}</h2><span className="muted">{titleCase(o.type)} · {titleCase(o.status)}</span></div>
        <VerifiedBadge status={o.verification_status} />
      </div>
      <p className="muted">{o.source_url ? <>Source: <a href={o.source_url} target="_blank" rel="noreferrer">{o.source_url}</a></> : "No source recorded."}</p>
      <ErrorBox error={err} />
      {msg && <div className="banner">{msg}</div>}
      {data.conflicts.map((c) => (
        <div key={c.id} className="banner err">
          <strong>Sources disagree on {titleCase(c.field_name)}:</strong> {JSON.stringify(c.value_a)} vs {JSON.stringify(c.value_b)}
          <p><button onClick={() => settle(c)}>Settle it</button></p>
        </div>
      ))}
      <div className="scroll"><table>
        <thead><tr><th>Field</th><th>Value</th><th>Status</th><th></th></tr></thead>
        <tbody>
          {data.fields.map((f) => (
            <tr key={`${f.entityType}:${f.entityId}:${f.field}`}>
              <td>{titleCase(f.label)}{f.note && <div className="muted">“{f.note}”</div>}</td>
              <td>{f.value}</td>
              <td><VerifiedBadge status={f.status} />{f.checkedAt && <div className="muted">{String(f.checkedAt).slice(0, 10)}</div>}{f.checkNote && <div className="muted">{f.checkNote}</div>}</td>
              <td><div className="row">
                <button className="primary" onClick={() => mark(f, "verified")}>Verified</button>
                <button onClick={() => mark(f, "needs_verification")}>Needs check</button>
                <button onClick={() => mark(f, "expired")}>Expired</button>
              </div></td>
            </tr>
          ))}
          {data.fields.length === 0 && <tr><td colSpan={4} className="muted">This record has no verifiable fields yet.</td></tr>}
        </tbody>
      </table></div>
    </div>
  );
}

export default function Verify() {
  const [ver, setVer] = useState("needs_verification");
  const [open, setOpen] = useState(null);
  const list = useGet(`/admin/opportunities${ver ? `?verification=${ver}` : ""}`);

  return (
    <>
      <p><Link to="/admin">← Admin</Link></p>
      <h1>Verification</h1>
      <div className="card row">
        <label style={{ margin: 0 }}>Show</label>
        <select value={ver} onChange={(e) => { setVer(e.target.value); setOpen(null); }} style={{ width: "auto" }}>{FILTERS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
      </div>
      <ErrorBox error={list.error} />
      {list.loading ? <Loading /> : list.data?.opportunities.length === 0 ? <p className="muted">Nothing here.</p> : (
        <div className="card">
          {list.data?.opportunities.map((x) => (
            <div key={x.id} className="spread" style={{ borderTop: "1px solid var(--ln)", padding: "8px 0" }}>
              <div><button className="link" onClick={() => setOpen(open === x.id ? null : x.id)}>#{x.id} {x.title}</button><div className="muted">{titleCase(x.type)} · {x.iso2} · {titleCase(x.status)}</div></div>
              <VerifiedBadge status={x.verification_status} />
            </div>
          ))}
        </div>
      )}
      {open && <Review key={open} id={open} onDone={list.reload} />}
    </>
  );
}
