import { useState } from "react";
import { post } from "../api.js";
import { ErrorBox } from "./ui.jsx";

export default function Describe({ onFill }) {
  const [text, setText] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const go = async () => {
    setBusy(true); setError(null); setDone(false);
    try { onFill((await post("/advisor/parse", { text })).suggestion); setDone(true); }
    catch (e) { setError(e); }
    finally { setBusy(false); }
  };

  return (
    <div className="card">
      <label>Or just describe what you want</label>
      <textarea rows={2} maxLength={1500} value={text} onChange={(e) => setText(e.target.value)} placeholder="A master's in data science in Germany or the Netherlands, under €3,000 a year, ideally funded" />
      <p><button disabled={busy || text.trim().length < 5} onClick={go}>{busy ? "Reading…" : "Fill the form for me"}</button></p>
      <ErrorBox error={error} />
      {done && <p className="muted">Filled in below. Check it and change anything that's off before you continue.</p>}
    </div>
  );
}
