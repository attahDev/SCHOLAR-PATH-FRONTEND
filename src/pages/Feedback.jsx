import { useState } from "react";
import { useLocation } from "react-router-dom";
import { post } from "../api.js";
import { ErrorBox } from "../components/ui.jsx";

const KINDS = [["idea", "An idea"], ["problem", "Something isn't working"], ["praise", "Something I liked"], ["other", "Something else"]];

export default function Feedback() {
  const loc = useLocation();
  const [kind, setKind] = useState("idea");
  const [message, setMessage] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const send = async (e) => {
    e.preventDefault(); setBusy(true); setError(null);
    try { await post("/feedback", { kind, message, page: loc.state?.from || "" }); setDone(true); }
    catch (err) { setError(err); }
    finally { setBusy(false); }
  };

  return (
    <div style={{ maxWidth: 560 }}>
      <h1>Send feedback</h1>
      <p className="muted">This is an early version and what you tell us shapes it. Anything helps: confusing screens, missing programmes, results that looked wrong.</p>
      {done ? (
        <div className="card"><h2>Thank you</h2><p>We read every message.</p><button onClick={() => { setDone(false); setMessage(""); }}>Send another</button></div>
      ) : (
        <form className="card" onSubmit={send}>
          <ErrorBox error={error} />
          <label htmlFor="k">What kind of feedback is it?</label>
          <select id="k" value={kind} onChange={(e) => setKind(e.target.value)}>{KINDS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          <label htmlFor="m">Tell us more</label>
          <textarea id="m" rows={6} maxLength={2000} value={message} onChange={(e) => setMessage(e.target.value)} required />
          <p><button className="primary" disabled={busy || message.trim().length < 3}>{busy ? "Sending…" : "Send"}</button></p>
        </form>
      )}
    </div>
  );
}
