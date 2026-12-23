import { useEffect, useState } from "react";
import { Link, useSearchParams, useOutletContext } from "react-router-dom";
import { useGet } from "../hooks.js";
import { post } from "../api.js";
import { Loading, ErrorBox, VerifiedBadge, titleCase } from "../components/ui.jsx";
import Tags, { GAP_LABEL } from "../components/Tags.jsx";

const SOURCES = [["cricos", "Australia register"], ["scorecard", "US College Scorecard"], ["crawler", "Found by the crawler"], ["manual", "Added by hand"]];

const TABS = [["draft", "Drafts"], ["active", "Live"], ["expired", "Expired"], ["archived", "Archived"]];
const TONE = { active: "ok", draft: "warn", expired: "no", archived: "neutral" };
const LEVELS = [["bachelor", "Bachelor's"], ["master", "Master's"], ["phd", "PhD"], ["research", "Research"], ["short_course", "Short course"], ["other", "Other"]];
const SIZE = 50;

export default function AdminListings() {
  const [params, setParams] = useSearchParams();
  const status = params.get("status") || "draft";
  const country = params.get("country") || "";
  const level = params.get("level") || "";
  const q = params.get("q") || "";
  const source = params.get("source") || "";
  const gap = params.get("gap") || "";
  const page = Math.max(1, Number(params.get("page")) || 1);
  const { crawler } = useOutletContext();

  const qs = new URLSearchParams({ status, limit: String(SIZE), offset: String((page - 1) * SIZE) });
  if (country) qs.set("country", country);
  if (level) qs.set("level", level);
  if (q) qs.set("q", q);
  if (source) qs.set("source", source);
  if (gap) qs.set("gap", gap);
  const { data, error, loading, reload } = useGet(`/admin/opportunities?${qs}`);

  const [text, setText] = useState(q);
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState(null);
  const [archiving, setArchiving] = useState(null);
  const [reason, setReason] = useState("");
  useEffect(() => setText(q), [q]);

  const set = (changes) => { const n = new URLSearchParams(params); Object.entries({ page: "", ...changes }).forEach(([k, v]) => (v ? n.set(k, v) : n.delete(k))); setParams(n); };
  const go = (p) => { set({ page: p > 1 ? String(p) : "" }); window.scrollTo({ top: 0 }); };
  const act = async (fn, ok) => { setErr(null); setMsg(null); try { await fn(); setMsg(ok); setArchiving(null); setReason(""); await reload(); crawler.reload(); } catch (e) { setErr(e); } };

  const rows = data?.opportunities ?? [];
  const total = data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / SIZE));
  const first = total ? (page - 1) * SIZE + 1 : 0;
  const tabName = TABS.find(([v]) => v === status)[1].toLowerCase();

  const Pager = () => (
    <div className="spread" style={{ margin: "10px 0" }}>
      <span className="muted">{total ? `Showing ${first}–${first + rows.length - 1} of ${total}` : ""}</span>
      <div className="row">
        <button disabled={page <= 1} onClick={() => go(1)}>First</button>
        <button disabled={page <= 1} onClick={() => go(page - 1)}>Previous</button>
        <span>Page {page} of {pages}</span>
        <button disabled={page >= pages} onClick={() => go(page + 1)}>Next</button>
        <button disabled={page >= pages} onClick={() => go(pages)}>Last</button>
      </div>
    </div>
  );

  return (
    <>
      <h1>All listings</h1>
      <p className="muted">Activating puts a listing in front of students. It needs a source link. Check the details on the <Link to="/admin/verify">Check details</Link> page first.</p>
      <div className="row" role="tablist" style={{ marginBottom: 12 }}>
        {TABS.map(([v, l]) => <button key={v} role="tab" aria-selected={status === v} className={status === v ? "primary" : ""} onClick={() => set({ status: v, country: "", level: "", q: "", source: "", gap: "" })}>{l}</button>)}
      </div>

      <div className="card">
        <strong>{data ? `${data.byCountry.reduce((a, c) => a + c.n, 0)} ${tabName} listings` : "Loading…"}</strong>
        {data && <div className="row" style={{ marginTop: 8 }}>
          <button className={!country ? "primary" : ""} onClick={() => set({ country: "" })}>All countries</button>
          {data.byCountry.map((c) => <button key={c.iso2} className={country === c.iso2 ? "primary" : ""} onClick={() => set({ country: c.iso2 })}>{c.name} ({c.n.toLocaleString()})</button>)}
        </div>}
        <form className="row" style={{ marginTop: 10 }} onSubmit={(e) => { e.preventDefault(); set({ q: text.trim() }); }}>
          <input style={{ flex: 1, minWidth: 200 }} placeholder="Search by title or school" value={text} onChange={(e) => setText(e.target.value)} />
          <select value={level} onChange={(e) => set({ level: e.target.value })} aria-label="Degree level"><option value="">All levels</option>{LEVELS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          <select value={source} onChange={(e) => set({ source: e.target.value })} aria-label="Where from"><option value="">Any source</option>{SOURCES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          <select value={gap} onChange={(e) => set({ gap: e.target.value })} aria-label="Missing"><option value="">Missing anything</option>{Object.entries(GAP_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          <button className="primary">Search</button>
          {(q || level || country || source || gap) && <button type="button" onClick={() => set({ q: "", level: "", country: "", source: "", gap: "" })}>Clear filters</button>}
        </form>
      </div>

      <ErrorBox error={err || error} />
      {msg && <div className="banner">{msg}</div>}
      {data && total > SIZE && <Pager />}
      <div className="card scroll">
        {loading && !data ? <Loading /> : rows.length === 0 ? <p className="muted">No {tabName} listings match.</p> : (
          <table>
            <thead><tr><th>#</th><th>Listing</th><th>Country</th><th>Status</th><th>Details checked</th><th></th></tr></thead>
            <tbody>{rows.map((o, i) => (
              <tr key={o.id}>
                <td className="muted">{first + i}</td>
                <td><Link to={`/admin/listings/${o.id}`}>{o.title}</Link><div className="muted">{o.university ? `${o.university} · ` : ""}{titleCase(o.type)} #{o.id}</div><Tags tags={o.tags} only={["level", "field", "source", "gap"]} /></td>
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
      {data && total > 0 && <Pager />}
    </>
  );
}
