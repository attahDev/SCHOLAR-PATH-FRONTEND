import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useGet, useReference } from "../hooks.js";
import { Loading, ErrorBox } from "../components/ui.jsx";

const SIZE = 50;

export default function AdminSchools() {
  const [params, setParams] = useSearchParams();
  const country = params.get("country") || "", q = params.get("q") || "", programmes = params.get("programmes") || "";
  const page = Math.max(1, Number(params.get("page")) || 1);
  const ref = useReference();
  const qs = new URLSearchParams({ limit: String(SIZE), offset: String((page - 1) * SIZE) });
  if (country) qs.set("country", country); if (q) qs.set("q", q); if (programmes) qs.set("programmes", programmes);
  const { data, error, loading } = useGet(`/admin/schools?${qs}`);
  const [text, setText] = useState(q);
  useEffect(() => setText(q), [q]);
  const set = (c) => { const n = new URLSearchParams(params); Object.entries({ page: "", ...c }).forEach(([k, v]) => (v ? n.set(k, v) : n.delete(k))); setParams(n); };
  const total = data?.total ?? 0, pages = Math.max(1, Math.ceil(total / SIZE)), first = (page - 1) * SIZE;
  const Pager = () => (
    <div className="spread" style={{ margin: "10px 0" }}>
      <span className="muted">{total ? `Showing ${first + 1}–${first + (data?.schools.length ?? 0)} of ${total.toLocaleString()}` : ""}</span>
      <div className="row"><button disabled={page <= 1} onClick={() => set({ page: String(page - 1) })}>Previous</button><span>Page {page} of {pages}</span><button disabled={page >= pages} onClick={() => set({ page: String(page + 1) })}>Next</button></div>
    </div>
  );
  return (
    <>
      <h1>Schools</h1>
      <p className="muted">Every school we know about, and what we hold for each one. Open a school to see its programmes and what's missing.</p>
      <div className="card">
        <form className="row" onSubmit={(e) => { e.preventDefault(); set({ q: text.trim() }); }}>
          <input style={{ flex: 1, minWidth: 200 }} placeholder="Search by school or city" value={text} onChange={(e) => setText(e.target.value)} />
          <select value={country} onChange={(e) => set({ country: e.target.value })} aria-label="Country"><option value="">All countries</option>{ref?.countries.map((c) => <option key={c.iso2} value={c.iso2}>{c.name}</option>)}</select>
          <select value={programmes} onChange={(e) => set({ programmes: e.target.value })} aria-label="Programmes"><option value="">All schools</option><option value="with">With live programmes</option><option value="none">With no live programmes</option></select>
          <button className="primary">Search</button>
          {(q || country || programmes) && <button type="button" onClick={() => set({ q: "", country: "", programmes: "" })}>Clear</button>}
        </form>
      </div>
      <ErrorBox error={error} />
      {data && total > SIZE && <Pager />}
      <div className="card scroll">
        {loading && !data ? <Loading /> : data?.schools.length === 0 ? <p className="muted">No schools match.</p> : (
          <table>
            <thead><tr><th>#</th><th>School</th><th>Country</th><th>Live programmes</th><th>With requirements</th><th>With deadline</th><th>Crawler pages</th></tr></thead>
            <tbody>{data?.schools.map((s, i) => (
              <tr key={s.id}>
                <td className="muted">{first + i + 1}</td>
                <td><Link to={`/admin/schools/${s.id}`}>{s.name}</Link><div className="muted">{[s.city, s.state].filter(Boolean).join(", ")}</div></td>
                <td>{s.iso2}</td><td>{s.live}</td><td>{s.live ? `${s.with_requirements} of ${s.live}` : "–"}</td><td>{s.live ? `${s.with_deadline} of ${s.live}` : "–"}</td><td>{s.pages}</td>
              </tr>))}</tbody>
          </table>
        )}
      </div>
      {data && total > 0 && <Pager />}
    </>
  );
}
