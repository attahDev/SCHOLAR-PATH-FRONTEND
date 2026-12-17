import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useReference, useGet } from "../hooks.js";
import { get, post, put } from "../api.js";
import { useAuth } from "../auth.jsx";
import { ErrorBox, titleCase } from "../components/ui.jsx";
import Describe from "../components/Describe.jsx";
import SchoolInput from "../components/SchoolInput.jsx";
import Combo from "../components/Combo.jsx";
import { useFeatures } from "../features.jsx";

const STEPS = ["About you", "Education", "Goals", "Budget & funding", "English"];
const STATUSES = ["high_school", "undergraduate", "final_year_undergraduate", "recent_graduate", "graduate", "masters_student", "phd_student", "working_professional", "researcher", "other"];
const FUNDING = [["full_only", "Fully funded only"], ["full_pref", "Prefer fully funded"], ["partial_ok", "Partial funding is fine"], ["waiver_ok", "Tuition waiver is fine"], ["self", "Self-funded is fine"], ["no_preference", "No preference"]];
const BLANK = {
    fullName: "", citizenshipCountryId: "", residenceCountryId: "", city: "", whatsappNumber: "", status: "",
    institutionName: "", institutionCountryIso2: "NG", degreeLevel: "bachelor", degreeTitle: "", fieldSlug: "", endYear: "", gpa: "", scale: "5",
    targetDegreeLevel: "master", fields: [], countries: [], anywhere: false,
    maxAnnualTotalEur: "", maxTuitionEur: "", availableFundsEur: "", fundingPref: "no_preference",
    testType: "ielts", overall: "", englishMedium: false,
  };
const num = (v) => (v === "" || v == null ? undefined : Number(v));

export default function Onboarding() {
  const feat = useFeatures();
  const ref = useReference();
  const { me, refresh } = useAuth();
  const hydrated = useRef(false);
  const saved = useRef({ gpa: null, scale: null, lang: "" });
  const [eduId, setEduId] = useState(null);
  const key = me ? `sp-onboarding-${me.id}` : null;
  const nav = useNavigate();
  const profile = useGet("/profile");
  const [step, setStep] = useState(0);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState(BLANK);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  const toggle = (k, v) => setF({ ...f, [k]: f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v] });

  useEffect(() => {
    if (hydrated.current || !profile.data || !ref || !key) return;
    hydrated.current = true;
    const d = profile.data, p = d.profile, pr = d.preferences, edu = d.education?.[0], test = d.languageTests?.[0];
    const iso = (id) => ref.countries.find((c) => c.id === id)?.iso2 ?? "";
    const slug = (id) => ref.fields.find((x) => x.id === id)?.slug ?? "";
    const n = (v) => (v == null ? "" : String(Number(v)));
    const server = {
      ...BLANK,
      fullName: p?.full_name ?? "", citizenshipCountryId: p?.citizenship_country_id ?? "", residenceCountryId: p?.residence_country_id ?? "",
      city: p?.city ?? "", whatsappNumber: p?.whatsapp_number ?? "", status: p?.academic_status ?? "",
      ...(edu ? { institutionName: edu.institution_name, institutionCountryIso2: iso(edu.institution_country_id), degreeLevel: edu.degree_level, degreeTitle: edu.degree_title ?? "", fieldSlug: slug(edu.field_id), endYear: edu.end_year ?? "", gpa: n(edu.current_gpa), scale: edu.current_scale ? n(edu.current_scale) : "5" } : {}),
      ...(pr ? { targetDegreeLevel: pr.target_degree_level ?? "master", anywhere: !!pr.anywhere, maxAnnualTotalEur: n(pr.max_annual_total_eur), maxTuitionEur: n(pr.max_tuition_eur), availableFundsEur: n(pr.available_funds_eur), fundingPref: pr.funding_pref ?? "no_preference" } : {}),
      fields: (d.fields ?? []).map((x) => x.slug), countries: (d.locations ?? []).map((x) => x.iso2),
      ...(test ? { testType: test.type, overall: n(test.overall) } : {}),
    };
    const at = p?.onboarding_step ?? 0;
    const next = at >= 10 ? 0 : at >= 9 ? 4 : at >= 7 ? 3 : at >= 4 ? 2 : at >= 2 ? 1 : 0;
    let draft = null;
    try { draft = JSON.parse(localStorage.getItem(key)); } catch {}
    setEduId(edu?.id ?? null);
    saved.current = { gpa: edu?.current_gpa != null ? Number(edu.current_gpa) : null, scale: edu?.current_scale != null ? Number(edu.current_scale) : null, lang: test?.overall != null ? `${test.type}:${Number(test.overall)}` : "" };
    setF(draft?.f ? { ...server, ...draft.f } : server);
    setStep(Number.isInteger(draft?.step) ? draft.step : next);
  }, [profile.data, ref, key]);

  useEffect(() => {
    if (!hydrated.current || !key) return;
    try { localStorage.setItem(key, JSON.stringify({ f, step })); } catch {}
  }, [f, step, key]);

  const run = async (fn, next) => {
    setBusy(true); setError(null);
    try { await fn(); if (next === "done") { await put("/profile/step", { step: 10 }); try { localStorage.removeItem(key); } catch {} await refresh(); nav("/"); } else setStep(next); }
    catch (e) { setError(e); } finally { setBusy(false); }
  };

  const steps = [
    () => run(async () => {
      await put("/profile/personal", { fullName: f.fullName || undefined, citizenshipCountryId: num(f.citizenshipCountryId), residenceCountryId: num(f.residenceCountryId), city: f.city || undefined, whatsappNumber: f.whatsappNumber || undefined });
      if (f.status) await put("/profile/status", { status: f.status });
      await put("/profile/step", { step: 2 });
    }, 1),
    () => run(async () => {
      if (f.institutionName) {
        const b = { institutionName: f.institutionName, institutionCountryIso2: f.institutionCountryIso2 || undefined, degreeLevel: f.degreeLevel, degreeTitle: f.degreeTitle || undefined, fieldSlug: f.fieldSlug || undefined, endYear: num(f.endYear) };
        let id = eduId;
        if (id) await put(`/profile/education/${id}`, b);
        else { id = (await post("/profile/education", b)).educationId; setEduId(id); }
        if (f.gpa && (Number(f.gpa) !== saved.current.gpa || Number(f.scale) !== saved.current.scale)) {
          await post(`/profile/education/${id}/gpa`, { value: Number(f.gpa), scale: Number(f.scale), source: "entered" });
          saved.current.gpa = Number(f.gpa); saved.current.scale = Number(f.scale);
        }
      }
      await put("/profile/step", { step: 4 });
    }, 2),
    () => run(async () => {
      await put("/profile/preferences", { targetDegreeLevel: f.targetDegreeLevel, anywhere: f.anywhere });
      if (f.fields.length) await put("/profile/fields", { slugs: f.fields, role: "primary" });
      if (f.countries.length) await put("/profile/locations", { countries: f.countries, role: "preferred" });
      await put("/profile/step", { step: 7 });
    }, 3),
    () => run(async () => {
      await put("/profile/preferences", { maxAnnualTotalEur: num(f.maxAnnualTotalEur), maxTuitionEur: num(f.maxTuitionEur), availableFundsEur: num(f.availableFundsEur), fundingPref: f.fundingPref });
      await put("/profile/step", { step: 9 });
    }, 4),
    () => run(async () => {
      const lang = f.overall ? `${f.testType}:${Number(f.overall)}` : "";
      if (lang && lang !== saved.current.lang) { await post("/profile/language", { type: f.testType, overall: Number(f.overall) }); saved.current.lang = lang; }
      if (f.englishMedium) {
        const edu = (await get("/profile/education")).education;
        if (edu[0]) await put(`/profile/education/${edu[0].id}/english-medium`, { claimed: true });
      }
    }, "done"),
  ];

  const fieldsTop = ref?.fields.filter((x) => x.level === 1) ?? [];
  const fieldsSub = ref?.fields.filter((x) => x.level > 1) ?? [];
  const dest = ref?.countries.filter((c) => c.launch_destination) ?? [];

  return (
    <>
      <h1>Set up your profile</h1>
      <p className="muted">Enter it once; everything on the platform uses it. You can change any of this later.</p>
      <div className="steps">{STEPS.map((s, i) => <span key={s} className={i === step ? "on" : i < step ? "done" : ""}>{i + 1}. {s}</span>)}</div>
      <div className="card">
        <ErrorBox error={error} />
        {step === 0 && (<>
          <label>Full name</label><input value={f.fullName} onChange={set("fullName")} />
          <div className="grid2">
            <div><label>Citizenship</label><Combo value={f.citizenshipCountryId} options={(ref?.countries ?? []).map((c) => ({ value: c.id, label: c.name }))} onChange={(v) => setF((s) => ({ ...s, citizenshipCountryId: v }))} /></div>
            <div><label>Country you live in</label><Combo value={f.residenceCountryId} options={(ref?.countries ?? []).map((c) => ({ value: c.id, label: c.name }))} onChange={(v) => setF((s) => ({ ...s, residenceCountryId: v }))} /></div>
          </div>
          <div className="grid2"><div><label>City</label><input value={f.city} onChange={set("city")} /></div></div>
          <label>Where are you in your studies?</label>
          <select value={f.status} onChange={set("status")}><option value="">Choose…</option>{STATUSES.map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}</select>
        </>)}
        {step === 1 && (<>
          <p className="muted">Add your most recent degree. You can add more in your profile. Skip if you don't have one yet.</p>
          <div className="grid2">
            <div><label>Institution</label><SchoolInput value={f.institutionName} country={f.institutionCountryIso2} known={ref?.countries.map((c) => c.iso2) ?? []} onText={(v) => setF((s) => ({ ...s, institutionName: v }))} onPick={(v, c) => setF((s) => ({ ...s, institutionName: v, institutionCountryIso2: c ?? s.institutionCountryIso2 }))} /></div>
            <div><label>Institution country</label><Combo value={f.institutionCountryIso2} options={(ref?.countries ?? []).map((c) => ({ value: c.iso2, label: c.name }))} onChange={(v) => setF((s) => ({ ...s, institutionCountryIso2: v }))} /></div>
            <div><label>Degree level</label><select value={f.degreeLevel} onChange={set("degreeLevel")}>{["secondary", "bachelor", "master", "phd", "other"].map((l) => <option key={l} value={l}>{titleCase(l)}</option>)}</select></div>
            <div><label>Degree title (e.g. B.Eng.)</label><input value={f.degreeTitle} onChange={set("degreeTitle")} /></div>
            <div><label>Field of study</label><Combo value={f.fieldSlug} options={[...fieldsTop, ...fieldsSub].map((x) => ({ value: x.slug, label: x.name }))} onChange={(v) => setF((s) => ({ ...s, fieldSlug: v }))} /></div>
            <div><label>Graduation year</label><input type="number" value={f.endYear} onChange={set("endYear")} /></div>
            <div><label>CGPA / GPA</label><input type="number" step="0.01" value={f.gpa} onChange={set("gpa")} /></div>
            <div><label>Out of</label><select value={f.scale} onChange={set("scale")}>{["4", "5", "10", "20", "100"].map((s) => <option key={s}>{s}</option>)}</select></div>
          </div>
          <p className="muted">We store your original grade exactly as you enter it. Use the GPA calculator later if you only have course grades.</p>
        </>)}
        {step === 2 && (<>
          {feat.ai && <Describe onFill={(s) => setF((c) => ({ ...c,
            targetDegreeLevel: ["bachelor", "master", "phd"].includes(s.degreeLevel) ? s.degreeLevel : c.targetDegreeLevel,
            fields: s.fields.length ? s.fields : c.fields, countries: s.countries.length ? s.countries : c.countries,
            anywhere: s.anywhere ?? c.anywhere,
            maxTuitionEur: s.maxTuitionEur != null ? String(s.maxTuitionEur) : c.maxTuitionEur,
            maxAnnualTotalEur: s.maxAnnualTotalEur != null ? String(s.maxAnnualTotalEur) : c.maxAnnualTotalEur,
            fundingPref: s.funding || c.fundingPref }))} />}
          <label>Degree you want</label>
          <select value={f.targetDegreeLevel} onChange={set("targetDegreeLevel")}><option value="bachelor">Bachelor's</option><option value="master">Master's</option><option value="phd">PhD</option></select>
          <label>Fields you're interested in</label>
          <div className="checks">{[...fieldsTop, ...fieldsSub].map((x) => <label key={x.slug}><input type="checkbox" checked={f.fields.includes(x.slug)} onChange={() => toggle("fields", x.slug)} />{x.name}</label>)}</div>
          <label>Where would you study?</label>
          <div className="checks">{dest.map((c) => <label key={c.iso2}><input type="checkbox" checked={f.countries.includes(c.iso2)} onChange={() => toggle("countries", c.iso2)} />{c.name}</label>)}</div>
          <label style={{ display: "flex", gap: 6, alignItems: "center", color: "var(--ink)" }}><input style={{ width: "auto" }} type="checkbox" checked={f.anywhere} onChange={set("anywhere")} /> I'm open to anywhere</label>
        </>)}
        {step === 3 && (<>
          <p className="muted">Amounts are in euros. Leave blank if unsure — we'll say so rather than guess.</p>
          <div className="grid2">
            <div><label>Max total per year (tuition + living)</label><input type="number" value={f.maxAnnualTotalEur} onChange={set("maxAnnualTotalEur")} /></div>
            <div><label>Max tuition per year</label><input type="number" value={f.maxTuitionEur} onChange={set("maxTuitionEur")} /></div>
            <div><label>Funds you have available</label><input type="number" value={f.availableFundsEur} onChange={set("availableFundsEur")} /></div>
          </div>
          <label>Funding preference</label>
          <select value={f.fundingPref} onChange={set("fundingPref")}>{FUNDING.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        </>)}
        {step === 4 && (<>
          <p className="muted">Skip anything you don't have.</p>
          <div className="grid2">
            <div><label>English test</label><select value={f.testType} onChange={set("testType")}>{["ielts", "toefl", "pte", "cambridge", "duolingo", "other"].map((t) => <option key={t} value={t}>{t.toUpperCase()}</option>)}</select></div>
            <div><label>Overall score</label><input type="number" step="0.5" value={f.overall} onChange={set("overall")} /></div>
          </div>
          <label style={{ display: "flex", gap: 6, alignItems: "center", color: "var(--ink)" }}><input style={{ width: "auto" }} type="checkbox" checked={f.englishMedium} onChange={set("englishMedium")} /> My degree was taught in English</label>
        </>)}
        <p className="row" style={{ marginTop: 16 }}>
          {step > 0 && <button onClick={() => setStep(step - 1)} disabled={busy}>Back</button>}
          <button className="primary" disabled={busy} onClick={steps[step]}>{step === STEPS.length - 1 ? "Finish" : "Save & continue"}</button>
        </p>
      </div>
    </>
  );
}
