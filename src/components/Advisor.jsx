import { useState } from "react";
import { post } from "../api.js";
import { ErrorBox } from "./ui.jsx";

const IDEAS = ["Is my GPA enough?", "What am I missing to apply?", "What should I do first?"];

export default function Advisor({ id }) {
  const [q, setQ] = useState("");
  const [ans, setAns] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const ask = async (text) => {
    setBusy(true); setError(null); setAns(null);
    try { setAns((await post("/advisor/ask", { opportunityId: id, question: text })).answer); }
    catch (e) { setError(e.status === 402 ? new Error("You've used today's questions. Try again tomorrow or see Premium.") : e); }
    finally { setBusy(false); }
  };

  return (
    <div className="card">
      <h2>Ask about this one</h2>
      <p className="muted">Answers use this page's data. The eligibility result above always comes from the matching engine, not the AI.</p>
      <div className="row" style={{ marginBottom: 8 }}>
        {IDEAS.map((t) => <button key={t} disabled={busy} onClick={() => { setQ(t); ask(t); }}>{t}</button>)}
      </div>
      <textarea rows={2} maxLength={500} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask anything about this program" />
      <p><button className="primary" disabled={busy || q.trim().length < 3} onClick={() => ask(q.trim())}>{busy ? "Thinking…" : "Ask"}</button></p>
      <ErrorBox error={error} />
      {ans && <div className="banner" style={{ whiteSpace: "pre-wrap" }}>{ans}<div className="muted">AI-written. Check anything important on the official page.</div></div>}
    </div>
  );
}
