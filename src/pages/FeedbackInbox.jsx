import { useState } from "react";
import { Link } from "react-router-dom";
import { useGet } from "../hooks.js";
import { patch } from "../api.js";
import { Loading, ErrorBox, titleCase } from "../components/ui.jsx";

export default function FeedbackInbox() {
  const [status, setStatus] = useState("new");
  const [err, setErr] = useState(null);
  const { data, error, loading, reload } = useGet(`/admin/feedback${status ? `?status=${status}` : ""}`);
  const mark = async (id, s) => { setErr(null); try { await patch(`/admin/feedback/${id}`, { status: s }); await reload(); } catch (e) { setErr(e); } };

  return (
    <>
      <p><Link to="/admin">← Admin</Link></p>
      <h1>Feedback</h1>
      <ErrorBox error={error || err} />
      <div className="card row">
        <label style={{ margin: 0 }}>Show</label>
        <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ width: "auto" }}>{[["", "Everything"], ["new", "New"], ["seen", "Seen"], ["done", "Done"]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
      </div>
      {loading ? <Loading /> : data?.feedback.length === 0 ? <p className="muted">Nothing here.</p> : data?.feedback.map((f) => (
        <div key={f.id} className="card">
          <div className="spread"><strong>{titleCase(f.kind)}</strong><span className="muted">{f.email || "deleted account"} · {String(f.created_at).slice(0, 10)}{f.page ? ` · ${f.page}` : ""}</span></div>
          <p style={{ whiteSpace: "pre-wrap" }}>{f.message}</p>
          <div className="row">
            <span className="badge neutral">{titleCase(f.status)}</span>
            {f.status !== "seen" && <button onClick={() => mark(f.id, "seen")}>Mark seen</button>}
            {f.status !== "done" && <button onClick={() => mark(f.id, "done")}>Mark done</button>}
          </div>
        </div>
      ))}
    </>
  );
}
