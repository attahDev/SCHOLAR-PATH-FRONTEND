import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { post } from "../api.js";
import { ErrorBox } from "../components/ui.jsx";

export default function Reset() {
  const [qs] = useSearchParams();
  const token = qs.get("token") || "";
  const [pw, setPw] = useState("");
  const [again, setAgain] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const go = async (e) => {
    e.preventDefault(); setError(null);
    if (pw !== again) { setError(new Error("The two passwords don't match")); return; }
    setBusy(true);
    try { await post("/auth/reset", { token, password: pw }); setDone(true); }
    catch (err) { setError(err); }
    finally { setBusy(false); }
  };

  return (
    <div className="authbox">
      <h1>ScholarPath</h1>
      <form className="card" onSubmit={go}>
        <h2>Choose a new password</h2>
        {done ? (
          <p>Your password is changed. <Link to="/login">Sign in</Link></p>
        ) : !token ? (
          <p>This link is missing its token. <Link to="/forgot">Ask for a new one</Link></p>
        ) : (
          <>
            <ErrorBox error={error} />
            <label htmlFor="pw">New password</label>
            <input id="pw" type="password" value={pw} onChange={(e) => setPw(e.target.value)} required autoComplete="new-password" />
            <label htmlFor="pw2">Repeat it</label>
            <input id="pw2" type="password" value={again} onChange={(e) => setAgain(e.target.value)} required autoComplete="new-password" />
            <p><button className="primary" disabled={busy}>{busy ? "Please wait…" : "Change password"}</button></p>
          </>
        )}
      </form>
    </div>
  );
}
