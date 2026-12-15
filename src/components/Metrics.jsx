import { useState } from "react";
import { useGet } from "../hooks.js";
import { Loading, ErrorBox, titleCase } from "./ui.jsx";

export default function Metrics() {
  const [days, setDays] = useState(30);
  const { data, error, loading } = useGet(`/admin/metrics?days=${days}`);
  const t = data?.signupToFirstUseful;

  return (
    <div className="card">
      <div className="spread">
        <h2>Metrics</h2>
        <select value={days} onChange={(e) => setDays(Number(e.target.value))} style={{ width: "auto" }}>
          {[7, 30, 90].map((d) => <option key={d} value={d}>Last {d} days</option>)}
        </select>
      </div>
      <ErrorBox error={error} />
      {loading ? <Loading /> : data && (
        <>
          <p>Median time from signup to first useful opportunity: <strong>{t.medianHours == null ? "no data yet" : `${t.medianHours} hours`}</strong>{t.users > 0 && <span className="muted"> ({t.users} users)</span>}</p>
          <div className="scroll"><table>
            <thead><tr><th>Event</th><th>Users</th><th>Events</th></tr></thead>
            <tbody>{Object.entries(data.funnel).map(([k, v]) => <tr key={k}><td>{titleCase(k)}</td><td>{v.users}</td><td>{v.events}</td></tr>)}</tbody>
          </table></div>
        </>
      )}
    </div>
  );
}
