import { useCallback, useEffect, useRef, useState } from "react";
import Combo from "../components/Combo.jsx";
import { Link } from "react-router-dom";
import { useReference } from "../hooks.js";
import { get } from "../api.js";
import Wish from "../components/Wish.jsx";
import { Loading, ErrorBox, VerifiedBadge, titleCase } from "../components/ui.jsx";
import SavedSearches from "../components/SavedSearches.jsx";
import Name from "../components/Name.jsx";

export default function Search() {
  const ref = useReference();
  const [f, setF] = useState({ q: "", country: "", type: "", level: "" });
  const qs = new URLSearchParams(Object.entries(f).filter(([, v]) => v)).toString();
  const [list, setList] = useState({ rows: [], total: 0, error: null, loading: true });
  const last = useRef(0);
  const load = useCallback(async (from) => {
    const run = ++last.current;
    setList((s) => ({ ...s, rows: from ? s.rows : [], error: null, loading: true }));
    try {
      const d = await get(`/opportunities?${qs}&limit=50&offset=${from}`);
      if (run === last.current) setList((s) => ({ rows: from ? [...s.rows, ...d.results] : d.results, total: d.total ?? (from + d.results.length), error: null, loading: false }));
    } catch (e) {
      if (run === last.current) setList((s) => ({ ...s, error: e, loading: false }));
    }
  }, [qs]);
  useEffect(() => {
    const t = setTimeout(() => load(0), 300);
    return () => clearTimeout(t);
  }, [load]);
  const { rows, total, error, loading } = list;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <>
      <h1>Programs & scholarships</h1>
      <p className="muted" style={{ marginTop: -4 }}>Search every programme and scholarship we have found, and filter by country, type and level.</p>
      <div className="card filters">
        <div><label>Search</label><input value={f.q} onChange={set("q")} placeholder="course, field or university" /></div>
        <div><label>Country</label><Combo value={f.country} blank="Any" options={(ref?.countries.filter((c) => c.launch_destination) ?? []).map((c) => ({ value: c.iso2, label: c.name }))} onChange={(v) => set("country")({ target: { value: v } })} /></div>
        <div><label>Type</label><select value={f.type} onChange={set("type")}><option value="">Any</option><option value="program">Programs</option><option value="scholarship">Scholarships</option></select></div>
        <div><label>Level</label><select value={f.level} onChange={set("level")}><option value="">Any</option><option value="bachelor">Bachelor's</option><option value="master">Master's</option><option value="phd">PhD</option></select></div>
      </div>
      <SavedSearches filters={f} onOpen={(x) => setF({ q: "", country: "", type: "", level: "", ...x })} />
      <ErrorBox error={error} />
      {!loading && !error && rows.length === 0 && <p className="muted">Nothing matches those filters yet.</p>}
      {rows.length > 0 && <p className="muted">Showing {rows.length.toLocaleString()} of {total.toLocaleString()}</p>}
      {rows.map((o) => (
        <div className="card opp spread" key={o.id}>
          <div>
            <h3><Link to={`/opportunity/${o.id}`}><Name title={o.title} english={o.title_en} /></Link></h3>
            {o.university && <div className="muted">{o.university}</div>}
            <div className="tags"><span className="chip">{titleCase(o.type)}</span><span className="chip plain">{titleCase(o.degree_level)}</span><span className="chip plain">📍 {o.country}</span><span className="chip plain">{o.field}</span>{o.sponsored && <span className="chip gold">Sponsored{o.sponsor_label ? `: ${o.sponsor_label}` : ""}</span>}</div>
          </div>
          <div className="row"><VerifiedBadge status={o.verification_status} /><Wish id={o.id} saved={o.saved} /></div>
        </div>
      ))}
      {loading && <Loading />}
      {!loading && rows.length < total && <button onClick={() => load(rows.length)}>Show more</button>}
    </>
  );
}
