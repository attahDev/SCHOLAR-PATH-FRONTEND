import { Link } from "react-router-dom";
import { useGet } from "../hooks.js";
import { Loading, ErrorBox } from "../components/ui.jsx";

const COLS = [["requirements", "Requirements"], ["english", "English"], ["gpa", "Grades"], ["deadline", "Deadline"], ["tuition", "Fee or funding"], ["duration", "Duration"], ["language", "Language"], ["delivery", "Format"], ["outline", "Outline"], ["verified", "Verified"]];

function Table({ title, rows, param }) {
  return (
    <div className="card scroll">
      <h2>{title}</h2>
      <table className="cov">
        <thead><tr><th>{param === "source" ? "Where from" : "Country"}</th><th>Live</th>{COLS.map(([k, l]) => <th key={k}>{l}</th>)}</tr></thead>
        <tbody>{rows.map((r) => (
          <tr key={r.key}>
            <td><Link to={`/admin/listings?status=active&${param}=${r.key}`}>{r.label}</Link></td>
            <td>{r.n.toLocaleString()}</td>
            {COLS.map(([k]) => {
              const pct = r.n ? Math.round((r[k] / r.n) * 100) : 0;
              return <td key={k} style={{ background: `hsla(140, 55%, 42%, ${0.06 + (pct / 100) * 0.4})` }}><Link title={`${(r.n - r[k]).toLocaleString()} of ${r.n.toLocaleString()} do not have this. Click to see them.`} to={`/admin/listings?status=active&${param}=${r.key}&gap=${k}`}>{pct}%</Link></td>;
            })}
          </tr>))}</tbody>
      </table>
    </div>
  );
}

export default function AdminData() {
  const { data: d, error, loading } = useGet("/admin/data/overview");
  if (loading && !d) return <Loading />;
  const s = d?.schools;
  const facts = s && [["Website", s.website], ["City", s.city], ["Admissions page", s.admissions_url], ["State or region", s.state], ["Public or private", s.ownership], ["Size or tier", s.tier], ["Admissions policy read", s.with_policy]];
  return (
    <>
      <h1>Data overview</h1>
      <p className="muted">What we actually hold. Each percentage is the share of live listings that have that detail. Click a percentage to see the listings that don't.</p>
      <ErrorBox error={error} />
      {d && <>
        <div className="tiles">
          <Link className="tile" to="/admin/listings?status=active"><span className="tile-n">{d.total.n.toLocaleString()}</span><span className="tile-l">Live listings</span></Link>
          <Link className="tile" to="/admin/schools?programmes=with"><span className="tile-n">{s.with_live.toLocaleString()}</span><span className="tile-l">Schools with a live programme</span><span className="muted">of {s.n.toLocaleString()} schools</span></Link>
          <Link className="tile" to="/admin/listings?status=draft"><span className="tile-n">{d.drafts.toLocaleString()}</span><span className="tile-l">Drafts</span></Link>
          <Link className="tile" to="/admin/schools?programmes=with"><span className="tile-n">{d.total.from_policy.toLocaleString()}</span><span className="tile-l">Live listings with school-wide rules</span><span className="muted">{s.with_policy.toLocaleString()} schools have been read</span></Link>
          <Link className="tile" to="/admin/listings?status=active&gap=requirements"><span className="tile-n">{(d.total.n - d.total.requirements).toLocaleString()}</span><span className="tile-l">Live without requirements</span><span className="muted">Students see "eligibility unknown"</span></Link>
        </div>
        <Table title="By where the listing came from" rows={d.bySource} param="source" />
        <Table title="By country" rows={d.byCountry} param="country" />
        <div className="card">
          <h2>What we know about the schools</h2>
          <p className="muted">Out of {s.n.toLocaleString()} schools.</p>
          {facts.map(([l, n]) => (
            <div key={l} className="barrow"><span>{l}</span><span className="bar"><span style={{ width: `${s.n ? (n / s.n) * 100 : 0}%` }} /></span><span className="muted">{n.toLocaleString()} ({s.n ? Math.round((n / s.n) * 100) : 0}%)</span></div>
          ))}
          <p className="muted">Not collected at all yet: ranking, size, share of international students and admission rate.</p>
        </div>
        <div className="card">
          <h2>Pages the crawler watches</h2>
          {d.pages.length === 0 ? <p className="muted">None yet.</p> : d.pages.map((p) => <div key={p.kind + p.status}>{p.n.toLocaleString()} {p.kind} pages, {p.status}</div>)}
          <p><Link to="/admin/sources">Open the crawler page</Link></p>
        </div>
      </>}
    </>
  );
}
