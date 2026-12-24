import { useState } from "react";
import Combo from "../components/Combo.jsx";
import { Link } from "react-router-dom";
import { useOutletContext } from "react-router-dom";
import { useReference } from "../hooks.js";
import { post } from "../api.js";
import { ErrorBox } from "../components/ui.jsx";
import { buildRecord } from "../adminRecord.js";

const LEVELS = [["bachelor", "Bachelor's"], ["master", "Master's"], ["phd", "PhD"], ["research", "Research"], ["short_course", "Short course"], ["other", "Other"]];
const SOURCE_TYPES = [["university", "The school's own website"], ["government", "A government site"], ["scholarship_org", "The scholarship organisation"], ["admissions_portal", "An admissions portal"], ["intl_student_portal", "An international students portal"], ["third_party", "Another website"]];
const FUNDING = [["full", "Full funding"], ["partial", "Partial funding"], ["waiver", "Fee waiver"], ["stipend", "Stipend"], ["assistantship", "Assistantship"]];
const DEADLINES = [["admission", "Admission"], ["scholarship", "Scholarship"], ["early", "Early round"], ["final", "Final round"]];
const CURRENCIES = ["EUR", "USD", "GBP", "CAD", "AUD", "NGN", "CHF", "SEK", "NOK", "DKK", "PLN", "CZK", "JPY", "CNY"];

const START = {
  type: "program", title: "", degreeLevel: "master", fieldSlug: "", countryIso2: "", school: "", city: "", website: "", providerName: "",
  sourceUrl: "", sourceType: "university", applicationUrl: "",
  duration: "", tuition: "", tuitionCurrency: "EUR", tuitionPeriod: "year", delivery: "", studyMode: "",
  funding: "full", amount: "", amountCurrency: "EUR", amountPeriod: "year",
  gpa: "", gpaScale: "4", ielts: "",
  deadlines: [{ type: "admission", opensOn: "", closesOn: "" }],
};

export default function AdminAdd() {
  const ref = useReference();
  const { staging } = useOutletContext();
  const [f, setF] = useState(START);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const [err, setErr] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const setDeadline = (i, k, v) => setF({ ...f, deadlines: f.deadlines.map((d, j) => (j === i ? { ...d, [k]: v } : d)) });
  const isProgram = f.type === "program";

  const submit = async (e) => {
    e.preventDefault(); setErr(null); setDone(null);
    if (!f.countryIso2) return setErr(new Error("Choose a country first."));
    setBusy(true);
    try {
      const r = await post("/admin/staging", { extracted: buildRecord(f) });
      setDone(r);
      if (!r.errors.length) setF({ ...START, type: f.type, countryIso2: f.countryIso2 });
      staging.reload();
    } catch (x) { setErr(x); } finally { setBusy(false); }
  };

  const money = (amountKey, curKey, perKey, periods) => (
    <div className="row" style={{ flexWrap: "nowrap" }}>
      <input type="number" min="0" step="any" value={f[amountKey]} onChange={set(amountKey)} placeholder="Amount" />
      <input list="cur" maxLength={3} style={{ width: 90 }} value={f[curKey]} onChange={set(curKey)} aria-label="Currency" />
      <select style={{ width: 130 }} value={f[perKey]} onChange={set(perKey)} aria-label="Period">{periods.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
    </div>
  );

  return (
    <>
      <h1>Add a listing</h1>
      <p className="muted">Fill in what you know from the school's page. Required fields are marked. The listing goes to <Link to="/admin/review">Needs review</Link> first and does not go live until you approve and activate it.</p>
      <ErrorBox error={err} />
      {done && (done.errors.length === 0
        ? <div className="banner">Added to Needs review (#{done.id}). <Link to="/admin/review">Review it now</Link> or add another below.</div>
        : <div className="banner err"><strong>Saved to Needs review, but it has problems and cannot be published yet:</strong><ul>{done.errors.map((x) => <li key={x}>{x}</li>)}</ul>Reject it on the <Link to="/admin/review">review page</Link> and add it again with the fixes.</div>)}
      <datalist id="cur">{CURRENCIES.map((c) => <option key={c} value={c} />)}</datalist>
      <form onSubmit={submit}>
        <div className="card">
          <h2>What is it?</h2>
          <div className="grid2">
            <div><label>Kind of listing (required)</label><select value={f.type} onChange={set("type")}><option value="program">A study programme</option><option value="scholarship">A scholarship</option></select></div>
            <div><label>Title (required)</label><input required minLength={3} value={f.title} onChange={set("title")} placeholder={isProgram ? "MSc Computer Science" : "Chevening Scholarship"} /></div>
            <div><label>Degree level (required)</label><select value={f.degreeLevel} onChange={set("degreeLevel")}>{LEVELS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
            <div><label>Field of study (required)</label><select required value={f.fieldSlug} onChange={set("fieldSlug")}><option value="">Choose a field</option>{ref?.fields.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}</select></div>
            <div><label>Country (required)</label><Combo value={f.countryIso2} blank="Type a country" options={(ref?.countries ?? []).map((c) => ({ value: c.iso2, label: c.name }))} onChange={(v) => setF((s) => ({ ...s, countryIso2: v }))} /></div>
          </div>
        </div>

        <div className="card">
          <h2>{isProgram ? "School" : "School or organisation"}</h2>
          <div className="grid2">
            <div><label>{isProgram ? "School name (required)" : "School name (if it belongs to one)"}</label><input required={isProgram} value={f.school} onChange={set("school")} placeholder="Technical University of Munich" /></div>
            {!isProgram && <div><label>Organisation that gives it (if no school)</label><input value={f.providerName} onChange={set("providerName")} placeholder="Chevening" /></div>}
            <div><label>City</label><input value={f.city} onChange={set("city")} /></div>
            <div><label>School website</label><input type="url" value={f.website} onChange={set("website")} placeholder="https://www.example.edu" /></div>
          </div>
        </div>

        <div className="card">
          <h2>Where the information came from</h2>
          <p className="muted">Every listing needs a link students can trust. Use the official page you copied the details from.</p>
          <div className="grid2">
            <div><label>Link to that page (required)</label><input required type="url" value={f.sourceUrl} onChange={set("sourceUrl")} placeholder="https://www.example.edu/msc-cs" /></div>
            <div><label>What kind of site is it?</label><select value={f.sourceType} onChange={set("sourceType")}>{SOURCE_TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
            <div><label>Link to apply</label><input type="url" value={f.applicationUrl} onChange={set("applicationUrl")} /></div>
          </div>
        </div>

        <div className="card">
          <h2>{isProgram ? "Programme details" : "Scholarship details"}</h2>
          {isProgram ? (
            <div className="grid2">
              <div><label>Length (months)</label><input type="number" min="1" step="1" value={f.duration} onChange={set("duration")} /></div>
              <div><label>Tuition</label>{money("tuition", "tuitionCurrency", "tuitionPeriod", [["year", "per year"], ["semester", "per semester"], ["total", "in total"]])}</div>
              <div><label>How it is taught</label><select value={f.delivery} onChange={set("delivery")}><option value="">Not sure</option><option value="on_campus">On campus</option><option value="online">Online</option><option value="hybrid">Mixed</option></select></div>
              <div><label>Study pattern</label><select value={f.studyMode} onChange={set("studyMode")}><option value="">Not sure</option><option value="full_time">Full time</option><option value="part_time">Part time</option><option value="either">Either</option></select></div>
            </div>
          ) : (
            <div className="grid2">
              <div><label>What it covers (required)</label><select value={f.funding} onChange={set("funding")}>{FUNDING.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
              <div><label>Amount</label>{money("amount", "amountCurrency", "amountPeriod", [["year", "per year"], ["month", "per month"], ["total", "in total"]])}</div>
            </div>
          )}
        </div>

        <div className="card">
          <h2>Entry requirements</h2>
          <p className="muted">Add the common ones here. Leave a box empty if the school does not ask for it.</p>
          <div className="grid2">
            <div><label>Minimum grade average</label><div className="row" style={{ flexWrap: "nowrap" }}><input type="number" min="0" step="any" value={f.gpa} onChange={set("gpa")} placeholder="e.g. 3.0" /><span className="muted" style={{ whiteSpace: "nowrap" }}>out of</span><input type="number" min="1" step="any" style={{ width: 90 }} value={f.gpaScale} onChange={set("gpaScale")} aria-label="Grade scale" /></div></div>
            <div><label>Minimum IELTS score</label><input type="number" min="0" max="9" step="0.5" value={f.ielts} onChange={set("ielts")} placeholder="e.g. 6.5" /></div>
          </div>
        </div>

        <div className="card">
          <h2>Deadlines</h2>
          {f.deadlines.map((d, i) => (
            <div key={i} className="grid2" style={{ alignItems: "end", marginBottom: 8 }}>
              <div><label>Kind</label><select value={d.type} onChange={(e) => setDeadline(i, "type", e.target.value)}>{DEADLINES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
              <div><label>Opens</label><input type="date" value={d.opensOn} onChange={(e) => setDeadline(i, "opensOn", e.target.value)} /></div>
              <div><label>Closes</label><input type="date" value={d.closesOn} onChange={(e) => setDeadline(i, "closesOn", e.target.value)} /></div>
              {f.deadlines.length > 1 && <div><button type="button" onClick={() => setF({ ...f, deadlines: f.deadlines.filter((_, j) => j !== i) })}>Remove</button></div>}
            </div>
          ))}
          <button type="button" onClick={() => setF({ ...f, deadlines: [...f.deadlines, { type: "admission", opensOn: "", closesOn: "" }] })}>Add another deadline</button>
        </div>

        <p><button className="primary" disabled={busy}>{busy ? "Saving…" : "Add to Needs review"}</button></p>
      </form>
    </>
  );
}
