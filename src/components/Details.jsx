import { useGet } from "../hooks.js";

export default function Details({ id }) {
  const { data, error, loading } = useGet(`/opportunities/${id}/details`);
  if (loading) return <div className="card"><h2>More about this</h2><p className="muted">Reading the official page…</p></div>;
  if (error || !data) return null;
  if (data.status !== "ready") return (
    <div className="card"><h2>More about this</h2>
      <p className="muted">{data.status === "later" ? "We could not prepare the details just now. Please check back later." : "We could not read more details from the official page."}</p>
    </div>
  );
  return (
    <div className="card">
      <h2>More about this</h2>
      {data.sections.map((s) => (
        <div key={s.heading}><h3>{s.heading}</h3><ul>{s.points.map((p, i) => <li key={i}>{p}</li>)}</ul></div>
      ))}
      <p className="muted">Summarised from the <a href={data.url} target="_blank" rel="noreferrer">official page</a> on {data.fetchedAt.slice(0, 10)}. Check it before you apply.</p>
    </div>
  );
}
