import { useState } from "react";
import { Link, useSearchParams, useOutletContext } from "react-router-dom";
import { useGet } from "../hooks.js";
import { post } from "../api.js";
import { Loading, ErrorBox, VerifiedBadge, titleCase } from "../components/ui.jsx";

const TABS = [["draft", "Drafts"], ["active", "Live"], ["expired", "Expired"], ["archived", "Archived"]];
const TONE = { active: "ok", draft: "warn", expired: "no", archived: "neutral" };

export default function AdminListings() {
  const [params, setParams] = useSearchParams();
  const status = params.get("status") || "draft";
  const { crawler } = useOutletContext();
  const { data, error, loading, reload } = useGet(`/admin/opportunities?status=${status}`);
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState(null);
  const [archiving, setArchiving] = useState(null);
  const [reason, setReason] = useState("");
  const act = async (fn, ok) => { setErr(null); setMsg(null); try { await fn(); setMsg(ok); setArchiving(null); setReason(""); await reload(); crawler.reload(); } catch (e) { setErr(e); } };
  const rows = data?.opportunities ?? [];
  return (
    <>
      <h1>All listings</h1>
      <p className="muted">Activating puts a listing in front of students. The server checks that it has a source and a current deadline. Check the details on the <Link to="/admin/verify">Check details</Link> page first.</p>
      <div className="row" role="tablist" style={{ marginBottom: 12 }}>
        {TABS.map(([v, l]) => <button key={v} role="tab" aria-selected={status === v} className={status === v ? "primary" : ""} onClick={() => setParams({ status: v })}>{l}</button>)}
      </div>
      <ErrorBox error={err || error} />
      {msg && <div className="banner">{msg}</div>}
      <div className="card scroll">
        {loading && !data ? <Loading /> : rows.length === 0 ? <p className="muted">No {TABS.find(([v]) => v === status)[1].toLowerCase()} listings.</p> : (
          <table>
            <thead><tr><th>Listing</th><th>Country</th><th>Status</th><th>Details checked</th><th></th></tr></thead>
            <tbody>{rows.map((o) => (
              <tr key={o.id}>
                <td><Link to={`/opportunity/${o.id}`}>{o.title}</Link><div className="muted">{titleCase(o.type)} #{o.id}</div></td>
                <td>{o.iso2}</td>
                <td><span className={`badge ${TONE[o.status] ?? "neutral"}`}>{o.status === "active" ? "Live" : titleCase(o.status)}</span></td>
                <td><VerifiedBadge status={o.verification_status} /></td>
                <td>
                  {archiving === o.id ? (
                    <div className="row"><input autoFocus placeholder="Why archive it?" value={reason} onChange={(e) => setReason(e.target.value)} />
                      <button className="danger" disabled={reason.trim().length < 3} onClick={() => act(() => post(`/admin/opportunities/${o.id}/archive`, { reason: reason.trim() }), `Archived: ${o.title}.`)}>Confirm archive</button>
                      <button onClick={() => setArchiving(null)}>Cancel</button></div>
                  ) : (
                    <div className="row">
                      {(o.status === "draft" || o.status === "expired") && <button className="primary" onClick={() => act(() => post(`/admin/opportunities/${o.id}/activate`), `Activated: ${o.title}. Students can see it now.`)}>Activate</button>}
                      {o.status !== "archived" && <button className="danger" onClick={() => { setArchiving(o.id); setReason(""); }}>Archive</button>}
                    </div>
                  )}
                </td>
              </tr>))}</tbody>
          </table>
        )}
      </div>
    </>
  );
}
