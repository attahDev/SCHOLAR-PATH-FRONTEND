import { Link, useParams } from "react-router-dom";
import { useGet } from "../hooks.js";
import { Loading, ErrorBox, titleCase } from "../components/ui.jsx";
import Tags, { LEVEL_NAME, GAP_LABEL } from "../components/Tags.jsx";

export default function AdminSchool() {
  const { id } = useParams();
  const { data, error, loading } = useGet(`/admin/schools/${id}`);
  if (loading && !data) return <Loading />;
  if (error) return <><p><Link to="/admin/schools">← Schools</Link></p><ErrorBox error={error} /></>;
  const { school: s, programmes, pages, missingFacts, live } = data;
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
