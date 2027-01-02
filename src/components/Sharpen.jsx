import { useState } from "react";
import { put } from "../api.js";
import { ErrorBox } from "./ui.jsx";

const day = (v) => (v ? String(v).slice(0, 10) : "");
const num = (v) => (v === "" || v == null ? undefined : Number(v));

export default function Sharpen({ pr, onSaved }) {
  const [f, setF] = useState({
    workYears: pr?.work_years ?? "", startBy: day(pr?.start_by).slice(0, 7), englishTestOn: day(pr?.english_test_on),
    studyMode: pr?.study_mode ?? "either", deliveryPref: pr?.delivery_pref ?? "either",
    monthlyLivingBudgetEur: pr?.monthly_living_budget_eur ?? "", careerInterests: pr?.career_interests ?? "",
  });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState(null);
  const set = (k) => (e) => { setDone(false); setF({ ...f, [k]: e.target.value }); };
  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      await put("/profile/preferences", {
        workYears: num(f.workYears), startBy: f.startBy ? `${f.startBy}-01` : undefined, englishTestOn: f.englishTestOn || undefined,
        studyMode: f.studyMode, deliveryPref: f.deliveryPref, monthlyLivingBudgetEur: num(f.monthlyLivingBudgetEur), careerInterests: f.careerInterests,
      });
      setDone(true);
      onSaved();
    } catch (e) { setError(e); }
    finally { setBusy(false); }
  };
  return (
    <div className="card">
      <h2>Sharpen your matches</h2>
      <p className="muted">All optional. We use these to rank “For you” and to check work requirements.</p>
      <ErrorBox error={error} />
      <label>Years of work experience</label>
      <input type="number" min="0" max="60" step="0.5" value={f.workYears} onChange={set("workYears")} />
      <label>When do you want to start?</label>
      <input type="month" value={f.startBy} onChange={set("startBy")} />
      <label>English test date, if you have not taken it yet</label>
      <input type="date" value={f.englishTestOn} onChange={set("englishTestOn")} />
      <label>Study mode</label>
      <select value={f.studyMode} onChange={set("studyMode")}>
        <option value="either">Either</option><option value="full_time">Full-time</option><option value="part_time">Part-time</option>
      </select>
      <label>How you want to be taught</label>
      <select value={f.deliveryPref} onChange={set("deliveryPref")}>
        <option value="either">Either</option><option value="on_campus">On campus</option><option value="online">Online</option>
      </select>
      <label>Monthly budget for living costs (EUR)</label>
      <input type="number" min="0" value={f.monthlyLivingBudgetEur} onChange={set("monthlyLivingBudgetEur")} />
      <label>Career goal</label>
      <input value={f.careerInterests} onChange={set("careerInterests")} placeholder="e.g. cybersecurity analyst" />
      <div className="row">
        <button className="primary" disabled={busy} onClick={save}>{busy ? "Saving…" : "Save"}</button>
        {done && <span className="muted">Saved. Your matches are updating.</span>}
      </div>
    </div>
  );
}
