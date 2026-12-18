import { useState } from "react";
import { useFeatures } from "../features.jsx";
import { Link } from "react-router-dom";

export const Loading = () => <p className="muted">Loading…</p>;
export const ErrorBox = ({ error }) => error ? <div className="banner err">{error.message}</div> : null;

const ELIG = { Eligible: "ok", "Potentially Eligible": "warn", "Not Eligible": "no", Unknown: "neutral" };
export const EligibilityBadge = ({ value }) => <span className={`badge ${ELIG[value] ?? "neutral"}`}>{value}</span>;

const VERIF = { verified: "ok", needs_verification: "warn", expired: "no", conflicting: "no" };
export const VerifiedBadge = ({ status }) =>
  <span className={`badge ${VERIF[status] ?? "neutral"}`}>{status === "verified" ? "Verified" : status === "needs_verification" ? "Needs verification" : status === "expired" ? "Expired" : status === "conflicting" ? "Conflicting info" : "Not verified"}</span>;

export function FitBars({ fit }) {
  if (!fit) return null;
  return (
    <div>
      {Object.entries(fit).map(([k, v]) => {
        const na = !v || v.band === "NA" || v.score == null;
        return (
          <div className="fit" key={k}>
            <span>{k}</span>
            <div className="track">{!na && <div className="fill" style={{ width: `${Math.max(0, Math.min(100, Math.round(v.score)))}%` }} />}</div>
            <span className="muted">{na ? "Not enough data" : `${v.band}${v.confidence === "low" ? " (low confidence)" : ""}`}</span>
          </div>
        );
      })}
      <p className="muted" style={{ margin: "6px 0 0" }}>Fit shows how well an opportunity suits your profile. It is not an admission probability.</p>
    </div>
  );
}

export function Evidence({ items, polarity }) {
  const list = (items || []).filter((e) => polarity.includes(e.polarity));
  if (!list.length) return <p className="muted">Nothing to show here.</p>;
  return (
    <ul className="ev">
      {list.map((e, i) => (
        <li key={i} className={e.polarity}>
          {e.text}
          {e.userValue && e.reqValue && <span className="muted"> — required: {e.reqValue}; your record: {e.userValue}</span>}
          {e.unconfirmed && <span className="muted"> (requirement not yet verified)</span>}
        </li>
      ))}
    </ul>
  );
}

export const UpgradeNote = ({ children }) => {
  const { billing } = useFeatures();
  return billing ? <div className="banner warn">🔒 {children} <Link to="/billing">See Premium</Link></div> : null;
};

export const eur = (n) => (n == null ? "Not provided" : `€${Number(n).toLocaleString()}`);
export const eurRange = (lo, hi) => (lo == null || hi == null || Number(lo) === Number(hi) ? eur(hi ?? lo) : `${eur(lo)} to ${eur(hi)}`);
export const titleCase = (s) => String(s ?? "").replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());

export function Logo({ url, name, size = 48 }) {
  const [bad, setBad] = useState(false);
  const letters = String(name ?? "?").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  if (url && !bad) return <img className="logo" src={url} alt="" width={size} height={size} loading="lazy" referrerPolicy="no-referrer" onError={() => setBad(true)} />;
  return <span className="logo fallback" style={{ width: size, height: size, fontSize: size / 2.6 }} aria-hidden="true">{letters}</span>;
}

export const money = (n, cur) => {
  if (n == null) return "Not published";
  try { return new Intl.NumberFormat("en", { style: "currency", currency: cur, maximumFractionDigits: 0 }).format(n); }
  catch { return `${cur ?? ""} ${Number(n).toLocaleString()}`.trim(); }
};
const PERIOD = { year: "per year", semester: "per semester", total: "in total", month: "per month" };
export const moneyPer = (n, cur, period) => n == null ? "Not published" : `${money(n, cur)} ${PERIOD[period] ?? ""}`.trim();
export const months = (m) => m == null ? null : m % 12 === 0 ? `${m / 12} year${m === 12 ? "" : "s"}` : `${m} months`;
const slugName = (s) => titleCase(String(s).replace(/-/g, " "));
const docName = (s) => titleCase(s).replace(/\bCv\b/g, "CV");

export const REQ_GROUPS = ["Academic", "Language", "Documents and application", "Other"];
export function reqLine(r) {
  const v = r.value ?? {};
  const list = (a) => (Array.isArray(a) ? a : []);
  switch (r.kind) {
    case "min_gpa": return ["Academic", `Minimum GPA ${v.value} out of ${v.scale}`];
    case "min_classification": return ["Academic", `Minimum degree classification: ${titleCase(v.value)}`];
    case "min_degree_level": return ["Academic", `${titleCase(v.value)}'s degree or higher`];
    case "eligible_degree_fields": return ["Academic", `Previous degree in: ${list(v.fieldSlugs).map(slugName).join(", ")}`];
    case "prerequisite_subjects": return ["Academic", `Prerequisite subjects: ${list(v.subjects).map(slugName).join(", ")}`];
    case "ielts_min": return ["Language", `IELTS ${v.overall} overall`];
    case "toefl_min": return ["Language", `TOEFL iBT ${v.overall} overall`];
    case "english_medium_accepted": return ["Language", v.value ? "A degree taught in English is accepted instead of a test" : "A degree taught in English is not accepted instead of a test"];
    case "required_document": return ["Documents and application", docName(v.doc)];
    case "application_component": return ["Documents and application", docName(v.component)];
    case "min_work_years": return ["Other", `At least ${v.value} year${Number(v.value) === 1 ? "" : "s"} of work experience`];
    case "research_experience": return ["Other", v.required ? "Research experience required" : "Research experience not required"];
    case "eligible_nationalities": return ["Other", `${r.operator === "not_in" ? "Not open to applicants from" : "Open to applicants from"}: ${list(v.countryIso2).join(", ")}`];
    default: return ["Other", titleCase(r.kind)];
  }
}
export const strictNote = (s) => (s === "soft" ? " (flexible)" : s === "preferred" ? " (preferred)" : "");
