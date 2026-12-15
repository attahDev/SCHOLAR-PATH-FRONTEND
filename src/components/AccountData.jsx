import { useState } from "react";
import { api, get, setToken } from "../api.js";
import { ErrorBox } from "./ui.jsx";

export default function AccountData() {
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);
  const [password, setPassword] = useState("");

  const download = async () => {
    setError(null); setBusy(true);
    try {
      const data = await get("/me/export");
      const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
      const a = document.createElement("a");
      a.href = url; a.download = "scholarpath-my-data.json"; a.click();
      URL.revokeObjectURL(url);
    } catch (e) { setError(e); }
    finally { setBusy(false); }
  };

  const remove = async (e) => {
    e.preventDefault(); setError(null); setBusy(true);
    try { await api("DELETE", "/me", { password }); setToken(null); window.location.assign("/"); }
    catch (err) { setError(err); setBusy(false); }
  };

  return (
    <div className="card">
      <h2>Your data</h2>
      <p className="muted">You can take a copy of everything we hold about you, or delete your account for good.</p>
      <ErrorBox error={error} />
      <div className="row"><button onClick={download} disabled={busy}>Download my data</button>{!asking && <button className="danger" onClick={() => setAsking(true)}>Delete my account</button>}</div>
      {asking && (
        <form onSubmit={remove}>
          <p>This removes your profile, saved items, applications, alerts and uploaded files straight away. It can't be undone.</p>
          <label htmlFor="dpw">Enter your password to confirm</label>
          <input id="dpw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
          <p className="row"><button className="danger" disabled={busy || !password}>Delete everything</button><button type="button" onClick={() => { setAsking(false); setPassword(""); }}>Cancel</button></p>
        </form>
      )}
    </div>
  );
}
