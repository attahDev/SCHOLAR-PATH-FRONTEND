import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { patch } from "../api.js";
import { Loading, ErrorBox, titleCase } from "../components/ui.jsx";

export default function AdminReports() {
  const { reports } = useOutletContext();
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState(null);
  const set = async (r, status) => { setErr(null); setMsg(null); try { await patch(`/admin/reports/${r.id}`, { status }); setMsg(status === "resolved" ? "Marked as resolved." : "Dismissed."); await reports.reload(); } catch (e) { setErr(e); } };
  const list = reports.data?.reports ?? [];
  return (
    <>
      <h1>Problem reports</h1>
      <p className="muted">Students flag listings with wrong or out-of-date information. Fix the listing first, then mark the report resolved. Dismiss it if the listing is correct.</p>
      <ErrorBox error={err || reports.error} />
      {msg && <div className="banner">{msg}</div>}
      <div className="card">
        {reports.loading && !reports.data ? <Loading /> : list.length === 0 ? <p className="muted">No open reports.</p> : list.map((r) => (
          <div key={r.id} className="item spread">
            <div><strong>{r.title}</strong> <span className="badge neutral">{titleCase(r.kind)}</span><div className="muted">{r.message || "No details given."}</div></div>
            <div className="row"><button className="primary" onClick={() => set(r, "resolved")}>Mark resolved</button><button onClick={() => set(r, "dismissed")}>Dismiss</button></div>
          </div>
        ))}
      </div>
    </>
  );
}
