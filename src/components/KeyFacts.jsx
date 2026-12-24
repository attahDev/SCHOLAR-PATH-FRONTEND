import { titleCase } from "./ui.jsx";

const money = (a, c) => { try { return new Intl.NumberFormat(undefined, { style: "currency", currency: c, maximumFractionDigits: 0 }).format(a); } catch { return `${Math.round(a).toLocaleString()} ${c}`; } };
const PERIOD = { year: "per year", semester: "per semester", month: "per month", total: "for the whole course" };
const DELIVERY = { on_campus: "On campus", online: "Online", hybrid: "Mixed" };
const MODE = { full_time: "Full time", part_time: "Part time", either: "Full or part time" };
const TBC = <span className="muted"> (to be confirmed)</span>;

const length = (m) => (!m ? null : m < 12 ? `${m} months` : m % 12 === 0 ? `${m / 12} year${m === 12 ? "" : "s"}` : `${(m / 12).toFixed(1)} years`);

export default function KeyFacts({ data }) {
  const { opportunity: o, program: p, scholarship: s, university: u, requirements = [], deadlines = [], unconfirmed = {} } = data;
  const val = (r) => (typeof r.value === "string" ? JSON.parse(r.value) : r.value) ?? {};
  const byKind = (k) => requirements.filter((r) => r.kind === k).map(val);
  const allInherited = (kinds) => { const rs = requirements.filter((r) => kinds.includes(r.kind)); return rs.length > 0 && rs.every((r) => r.inherited); };

  const english = [
    ...byKind("ielts_min").map((v) => `IELTS ${v.overall}`),
    ...byKind("toefl_min").map((v) => `TOEFL iBT ${v.overall}`),
    ...byKind("english_medium_accepted").filter((v) => v.value).map(() => "A degree taught in English is accepted"),
  ];
  const gpa = byKind("min_gpa").map((v) => `Minimum grade average ${v.value}${v.scale ? ` out of ${v.scale}` : ""}`);
  const docs = [...byKind("required_document").map((v) => v.doc), ...byKind("application_component").map((v) => v.component)];
  const starts = [...new Set(deadlines.map((d) => d.intake).filter(Boolean))];
  const place = [u?.city, o.country].filter(Boolean).join(", ");

  const rows = [];
  const add = (label, value) => { if (value) rows.push([label, value]); };
  if (o.type === "program") {
    add("Duration", length(p?.duration_months));
    add("Tuition", p?.tuition_amount ? <>{money(p.tuition_amount, p.tuition_currency)} {PERIOD[p.tuition_period] ?? ""}{unconfirmed.tuition && TBC}</> : <span className="muted">Not listed yet. Check the school's page.</span>);
    add("Language of teaching", p?.language_of_instruction);
    add("How it is taught", DELIVERY[p?.delivery]);
    add("Study pattern", MODE[p?.study_mode]);
    add("Credits", p?.ects ? `${p.ects} ECTS` : null);
    add("Application fee", p?.application_fee ? money(p.application_fee, p.application_fee_currency) : null);
  } else if (s) {
    add("Funding", s.funding_type ? titleCase(s.funding_type) : null);
    add("Amount", s.amount ? <>{money(s.amount, s.currency)} {PERIOD[s.amount_period] ?? ""}{unconfirmed.funding && TBC}</> : null);
    const covers = [s.covers_tuition && "tuition", s.covers_living && "living costs", s.covers_accommodation && "accommodation", s.covers_travel && "travel", s.covers_insurance && "insurance"].filter(Boolean);
    add("Covers", covers.length ? covers.join(", ") : null);
  }
  add("Location", place);
  add("Starts", starts.length ? starts.join(", ") : null);
  const wide = <span className="muted"> (school-wide, to be confirmed)</span>;
  add("English", english.length ? <>{english.join(" or ")}{allInherited(["ielts_min", "toefl_min", "english_medium_accepted"]) && wide}</> : null);
  add("Academic", gpa.length ? <>{gpa.join(" · ")}{allInherited(["min_gpa"]) && wide}</> : null);

  if (!rows.length && !docs.length && !p?.outline) return null;
  return (
    <div className="card">
      <h2>Key information</h2>
      <div className="facts">{rows.map(([l, v]) => <div key={l} className="fact"><span className="muted">{l}</span><span>{v}</span></div>)}</div>
      {docs.length > 0 && <><h3>What you will need to apply{allInherited(["required_document", "application_component"]) && wide}</h3><ul>{docs.map((x, i) => <li key={i}>{x}</li>)}</ul></>}
      {p?.outline && <><h3>Programme outline</h3><p style={{ whiteSpace: "pre-line" }}>{p.outline}</p></>}
    </div>
  );
}
