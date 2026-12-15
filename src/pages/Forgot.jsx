import { useState } from "react";
import { Link } from "react-router-dom";
import { post } from "../api.js";
import { ErrorBox } from "../components/ui.jsx";

export default function Forgot() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const go = async (e) => {
    e.preventDefault(); setBusy(true); setError(null);
    try { await post("/auth/forgot", { email }); setSent(true); }
    catch (err) { setError(err); }
    finally { setBusy(false); }
  };

  return (
    <div className="authbox">
      <h1>ScholarPath</h1>
      <form className="card" onSubmit={go}>
        <h2>Forgot your password?</h2>
        {sent ? (
          <p>If that email has an account, a reset link is on its way. It works for one hour.</p>
        ) : (
          <>
            <ErrorBox error={error} />
            <label htmlFor="email">Email</label>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
            <p><button className="primary" disabled={busy}>{busy ? "Please wait…" : "Send reset link"}</button></p>
          </>
        )}
        <p className="muted"><Link to="/login">Back to sign in</Link></p>
      </form>
    </div>
  );
}
