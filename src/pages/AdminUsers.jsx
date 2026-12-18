import { useState } from "react";
import { Link } from "react-router-dom";
import { useGet } from "../hooks.js";
import { post } from "../api.js";
import { useAuth } from "../auth.jsx";
import { Loading, ErrorBox, titleCase } from "../components/ui.jsx";

export default function AdminUsers() {
  const { me } = useAuth();
  const [q, setQ] = useState("");
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState(null);
  const { data, error, loading, reload } = useGet(`/admin/users?q=${encodeURIComponent(q)}`);
  const change = async (u, role) => {
    if (!window.confirm(`${role === "admin" ? "Make" : "Remove admin from"} ${u.email}?`)) return;
    setErr(null); setMsg(null);
    try { await post(`/admin/users/${u.id}/role`, { role }); setMsg(`${u.email} is now ${role === "admin" ? "an admin" : "a student"}.`); await reload(); }
    catch (e) { setErr(e); }
  };
  return (
    <>
      <p><Link to="/admin">← Admin</Link></p>
      <h1>Users</h1>
      <ErrorBox error={error || err} />
      {msg && <div className="banner">{msg}</div>}
      <div className="card"><input placeholder="Search by email" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      {loading && !data ? <Loading /> : (
        <div className="card scroll"><table>
          <thead><tr><th>Email</th><th>Role</th><th>Joined</th><th></th></tr></thead>
          <tbody>
            {data?.users.map((u) => (
              <tr key={u.id}>
                <td>{u.email}</td><td>{titleCase(u.role)}</td><td>{String(u.created_at).slice(0, 10)}</td>
                <td>{u.id === me?.id ? <span className="muted">You</span> : u.role === "admin"
                  ? <button className="danger" onClick={() => change(u, "student")}>Remove admin</button>
                  : <button onClick={() => change(u, "admin")}>Make admin</button>}</td>
              </tr>
            ))}
            {data?.users.length === 0 && <tr><td colSpan={4} className="muted">No accounts match.</td></tr>}
          </tbody>
        </table></div>
      )}
    </>
  );
}
