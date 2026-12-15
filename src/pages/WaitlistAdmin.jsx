import { useState } from "react";
import { Link } from "react-router-dom";
import { useGet } from "../hooks.js";
import { post } from "../api.js";
import { Loading, ErrorBox, titleCase } from "../components/ui.jsx";

const STATUSES = [["", "Everyone"], ["waiting", "Waiting"], ["invited", "Invited"], ["joined", "Joined"], ["removed", "Removed"]];

export default function WaitlistAdmin() {
  const [status, setStatus] = useState("waiting");
  const [picked, setPicked] = useState([]);
  const [count, setCount] = useState(5);
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState(null);
  const { data, error, loading, reload } = useGet(`/admin/waitlist${status ? `?status=${status}` : ""}`);

  const run = async (fn) => {
    setErr(null); setMsg(null);
    try { const r = await fn(); if (r?.invited != null) setMsg(`Invited ${r.invited}.${r.failed.length ? ` ${r.failed.length} could not be emailed: ${r.failed.map((x) => x.email).join(", ")}` : ""}`); setPicked([]); await reload(); }
    catch (e) { setErr(e); }
  };
  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  return (
    <>
      <p><Link to="/admin">← Admin</Link></p>
      <h1>Waitlist</h1>
      <ErrorBox error={error || err} />
      {msg && <div className="banner">{msg}</div>}
      {data && <p className="muted">{["waiting", "invited", "joined"].map((k) => `${data.counts[k]} ${k}`).join(" · ")}</p>}
      <div className="card">
        <div className="row">
          <label style={{ margin: 0 }}>Show</label>
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPicked([]); }} style={{ width: "auto" }}>{STATUSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          <span style={{ flex: 1 }} />
          <label style={{ margin: 0 }}>Invite the oldest</label>
          <input type="number" min={1} max={50} value={count} onChange={(e) => setCount(Number(e.target.value))} style={{ width: 70 }} />
          <button className="primary" onClick={() => run(() => post("/admin/waitlist/invite", { count }))}>Send invites</button>
          <button disabled={!picked.length} onClick={() => run(() => post("/admin/waitlist/invite", { ids: picked }))}>Invite {picked.length || ""} selected</button>
        </div>
      </div>
      {loading ? <Loading /> : (
        <div className="card scroll"><table>
          <thead><tr><th></th><th>Email</th><th>Name</th><th>Country</th><th>Wants</th><th>Status</th><th>Joined list</th><th></th></tr></thead>
          <tbody>
            {data?.entries.map((x) => (
              <tr key={x.id}>
                <td><input style={{ width: "auto" }} type="checkbox" checked={picked.includes(x.id)} onChange={() => toggle(x.id)} disabled={x.status === "joined" || x.status === "removed"} /></td>
                <td>{x.email}</td><td>{x.name}</td><td>{x.country_iso2}</td><td>{x.interest}</td>
                <td>{titleCase(x.status)}</td><td>{String(x.created_at).slice(0, 10)}</td>
                <td>{x.status !== "removed" && x.status !== "joined" && <button className="link" onClick={() => run(() => post(`/admin/waitlist/${x.id}/remove`))}>Remove</button>}</td>
              </tr>
            ))}
            {data?.entries.length === 0 && <tr><td colSpan={8} className="muted">Nobody here yet.</td></tr>}
          </tbody>
        </table></div>
      )}
    </>
  );
}
