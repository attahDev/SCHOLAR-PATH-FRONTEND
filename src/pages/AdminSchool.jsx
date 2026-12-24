import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useGet } from "../hooks.js";
import { post } from "../api.js";
import { Loading, ErrorBox, titleCase } from "../components/ui.jsx";
import Tags, { LEVEL_NAME, GAP_LABEL } from "../components/Tags.jsx";

export default function AdminSchool() {
  const { id } = useParams();
  const { data, error, loading, reload } = useGet(`/admin/schools/${id}`);
  const [url, setUrl] = useState("");
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState(null);
  const run = async (fn, ok) => { setErr(null); setMsg(null); try { await fn(); setMsg(ok); await reload(); } catch (e) { setErr(e); } };
  if (loading && !data) return <Loading />;
  if (error) return <><p><Link to="/admin/schools">← Schools</Link></p><ErrorBox error={error} /></>;
  const { school: s, programmes, pages, missingFacts, live, policy } = data;
  const levels = [...new Set(programmes.map((p) => p.degreeLevel ?? "other"))];
  const fact = (l, v) => v && <div className="fact"><span className="muted">{l}</span><span>{v}</span></div>;
  return (
    <>
      <p><Link to="/admin/schools">← Schools</Link></p>
      <h1>{s.name}</h1>
      <p className="muted">{[s.city, s.state, s.country].filter(Boolean).join(", ")}</p>
      <div className="card">
        <h2>What we know</h2>
        <div className="facts">
          {fact("Website", s.website && <a href={s.website} target="_blank" rel="noreferrer">{s.website}</a>)}
          {fact("Admissions page", s.admissions_url && <a href={s.admissions_url} target="_blank" rel="noreferrer">{s.admissions_url}</a>)}
          {fact("Public or private", s.ownership && titleCase(String(s.ownership)))}
          {fact("Size or tier", s.tier != null && String(s.tier))}
          {fact("Accreditation", s.accreditation_notes)}
          {fact("Live programmes", String(live))}
        </div>
        {missingFacts.length > 0 && <p><strong>Missing:</strong> {missingFacts.map((m) => <span key={m} className="tag gap">{m}</span>)}</p>}
      </div>
      <div className="card">
        <h2>Admissions policy</h2>
        <p className="muted">Rules that apply across the whole school, read once from its admissions pages and shared with its programmes. Shown to students as "school-wide, to be confirmed".</p>
        {policy.rules.length === 0 && policy.intakes.length === 0 ? <p>Not read yet. Paste the school's English requirements or international admissions page below, and the crawler reads it next.</p> : (
          <>
            <div className="facts">
              {policy.rules.filter((r) => r.kind !== "required_document").map((r, i) => <div key={i} className="fact"><span className="muted">{r.level === "all" ? "All levels" : LEVEL_NAME[r.level]}</span><span>{r.kind === "ielts_min" ? `IELTS ${r.value.overall}` : r.kind === "toefl_min" ? `TOEFL iBT ${r.value.overall}` : `Grade average ${r.value.value} out of ${r.value.scale}`}</span></div>)}
              {policy.intakes.length > 0 && <div className="fact"><span className="muted">Intakes</span><span>{policy.intakes.join(", ")}</span></div>}
              {policy.fee && <div className="fact"><span className="muted">Application fee</span><span>{policy.fee.amount} {policy.fee.currency}</span></div>}
            </div>
            {policy.rules.some((r) => r.kind === "required_document") && <p><strong>Documents:</strong> {policy.rules.filter((r) => r.kind === "required_document").map((r) => r.value.doc).join("; ")}</p>}
            <p className="muted">Applied to {policy.appliedProgrammes} programmes ({policy.appliedRules} rules). Read from {policy.pages.length} page{policy.pages.length === 1 ? "" : "s"}: {policy.pages.map((p) => <a key={p.url} href={p.url} target="_blank" rel="noreferrer">{new URL(p.url).pathname} ({Math.round(p.confidence * 100)}% sure)</a>).reduce((a, b) => [a, ", ", b])}</p>
          </>)}
        <ErrorBox error={err} />
        {msg && <div className="banner">{msg}</div>}
        <form className="row" onSubmit={(e) => { e.preventDefault(); run(() => post(`/admin/schools/${id}/policy-page`, { url: url.trim() }), "Added. The crawler reads it next, and the rules are shared once it has."); setUrl(""); }}>
          <input style={{ flex: 1, minWidth: 220 }} type="url" required placeholder="https://www.example.edu/international/english-requirements" value={url} onChange={(e) => setUrl(e.target.value)} />
          <button className="primary">Add admissions page</button>
          {policy.pages.length > 0 && <button type="button" onClick={() => run(() => post(`/admin/schools/${id}/policy/apply`), "Rules shared again.")}>Share the rules again</button>}
        </form>
      </div>
      <div className="card">
        <h2>Programmes ({programmes.length})</h2>
        {programmes.length === 0 && <p className="muted">None yet. {pages.length ? "The crawler is watching this school's pages." : "The crawler has no pages for this school."}</p>}
        {levels.map((lv) => (
          <div key={lv}>
            <h3>{LEVEL_NAME[lv] ?? titleCase(lv)}</h3>
            {programmes.filter((p) => (p.degreeLevel ?? "other") === lv).map((p) => (
              <div key={p.id} className="item">
                <Link to={`/admin/listings/${p.id}`}>{p.title}</Link> <span className={`badge ${p.status === "active" ? "ok" : "neutral"}`}>{p.status === "active" ? "Live" : titleCase(p.status)}</span>
                <div><Tags tags={p.tags} only={["field", "source", "gap"]} /></div>
              </div>))}
          </div>))}
      </div>
      <div className="card scroll">
        <h2>Pages the crawler watches</h2>
        {pages.length === 0 ? <p className="muted">None.</p> : (
          <table><thead><tr><th>Page</th><th>Kind</th><th>Status</th><th>Last checked</th><th>Last problem</th></tr></thead>
            <tbody>{pages.map((w) => <tr key={w.id}><td><a href={w.url} target="_blank" rel="noreferrer">{w.url}</a></td><td>{w.kind}</td><td>{w.status}</td><td>{w.last_checked_at ? new Date(w.last_checked_at).toLocaleDateString() : "never"}</td><td className="muted">{w.last_error ?? ""}</td></tr>)}</tbody></table>
        )}
      </div>
    </>
  );
}
