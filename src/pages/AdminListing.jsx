import { Link, useParams } from "react-router-dom";
import { useGet } from "../hooks.js";
import { Loading, ErrorBox, VerifiedBadge, titleCase } from "../components/ui.jsx";
import Tags, { GAP_LABEL } from "../components/Tags.jsx";

const money = (a, c) => { try { return new Intl.NumberFormat(undefined, { style: "currency", currency: c, maximumFractionDigits: 0 }).format(a); } catch { return `${a} ${c}`; } };
const FIELD = { tuition: "Tuition fee", funding: "Funding amount", deadline: "Deadline", closes_on: "Closing date", value: "Requirement" };
const UNSURE = { no_deadline: "The register gives no deadline", tuition: "The fee comes from a register or was not found on the page", deadline: "A deadline was not found on the page", funding: "The funding amount was not found on the page" };
const DELIVERY = { on_campus: "On campus", online: "Online", hybrid: "Mixed" };
const MODE = { full_time: "Full time", part_time: "Part time", either: "Full or part time" };

function describe(r) {
  const v = typeof r.value === "string" ? JSON.parse(r.value) : r.value ?? {};
  switch (r.kind) {
    case "ielts_min": return `IELTS ${v.overall} or higher`;
    case "toefl_min": return `TOEFL iBT ${v.overall} or higher`;
    case "min_gpa": return `Minimum grade average ${v.value}${v.scale ? ` out of ${v.scale}` : ""}`;
    case "english_medium_accepted": return "A degree taught in English is accepted";
    case "required_document": return `Document: ${v.doc}`;
    case "application_component": return `Application part: ${v.component}`;
    default: return r.original_text || titleCase(r.kind);
  }
}

export default function AdminListing() {
  const { id } = useParams();
  const { data, error, loading } = useGet(`/admin/opportunities/${id}/brief`);
  if (loading && !data) return <Loading />;
  if (error) return <><p><Link to="/admin/listings">← All listings</Link></p><ErrorBox error={error} /></>;
  const { listing: o, program: p, scholarship: s, requirements, deadlines, source, provenance, verification, gaps, tags, sourceLabel } = data;
  const rows = [];
  const add = (l, v) => { if (v != null && v !== "") rows.push([l, v]); };
  add("School", o.university_id ? <Link to={`/admin/schools/${o.university_id}`}>{o.university}</Link> : o.university);
  add("Location", [o.university_city, o.country].filter(Boolean).join(", "));
  if (p) {
    add("Duration", p.duration_months && `${p.duration_months} months`);
    add("Tuition", p.tuition_amount && `${money(p.tuition_amount, p.tuition_currency)} (${p.tuition_period})`);
    add("Language of teaching", p.language_of_instruction); add("How it is taught", DELIVERY[p.delivery]); add("Study pattern", MODE[p.study_mode]);
    add("Credits", p.ects && `${p.ects} ECTS`); add("Application fee", p.application_fee && money(p.application_fee, p.application_fee_currency));
  }
  if (s) { add("Funding type", s.funding_type && titleCase(s.funding_type)); add("Amount", s.amount && `${money(s.amount, s.currency)} (${s.amount_period})`); }
  return (
    <>
      <p><Link to="/admin/listings">← All listings</Link></p>
      <h1>{o.title}</h1>
      <p><Tags tags={tags} /></p>
      <div className="row" style={{ marginBottom: 12 }}>
        <span className={`badge ${o.status === "active" ? "ok" : "neutral"}`}>{o.status === "active" ? "Live" : titleCase(o.status)}</span>
        <VerifiedBadge status={o.verification_status} />
        <Link className="btn" to={`/opportunity/${o.id}`}>Open the student view</Link>
      </div>

      {gaps.length > 0 && <div className="banner warn"><strong>Missing:</strong> {gaps.map((g) => <span key={g} className="tag gap">{GAP_LABEL[g]}</span>)}</div>}

      <div className="card"><h2>Details we hold</h2>
        {rows.length === 0 ? <p className="muted">Almost nothing yet.</p> : <div className="facts">{rows.map(([l, v]) => <div key={l} className="fact"><span className="muted">{l}</span><span>{v}</span></div>)}</div>}
      </div>

      {p?.outline && <div className="card"><h2>Programme outline</h2><p style={{ whiteSpace: "pre-line" }}>{p.outline}</p></div>}
      {o.description && <div className="card"><h2>Description</h2><p style={{ whiteSpace: "pre-line" }}>{o.description}</p></div>}

      <div className="card"><h2>Requirements ({requirements.length})</h2>
        {requirements.length === 0 ? <p className="muted">None recorded. Students see "eligibility unknown" for this listing.</p> : requirements.map((r) => <div key={r.id} className="item">{describe(r)} <span className="muted">({r.strictness === "hard" ? "must have" : "preferred"}{r.inherited_from_school ? ", from the school-wide policy" : ""})</span></div>)}
      </div>

      <div className="card"><h2>Deadlines ({deadlines.length})</h2>
        {deadlines.length === 0 ? <p className="muted">None recorded.</p> : deadlines.map((d) => <div key={d.id} className="item">{titleCase(d.type)}: {d.rolling ? "rolling" : d.closes_on ? String(d.closes_on).slice(0, 10) : "no closing date"}{d.opens_on && ` (opens ${String(d.opens_on).slice(0, 10)})`}{d.intake && ` · ${d.intake}`}</div>)}
      </div>

      <div className="card"><h2>Where it came from</h2>
        <p><strong>{sourceLabel}</strong>{source && <> · <a href={source.url} target="_blank" rel="noreferrer">{source.url}</a> ({source.source_type}, tier {source.tier}, {source.status})</>}</p>
        {provenance.map((x, i) => (
          <div key={i} className="item muted">
            Staged {new Date(x.created_at).toLocaleDateString()} as "{x.origin}"{x.external_ref && ` (${x.external_ref})`}{x.confidence != null && x.origin === "scraper" && ` · AI confidence ${Math.round(x.confidence * 100)}%`}
            {(x.uncertain ?? []).map((u) => <div key={u}>Flagged: {UNSURE[u] ?? u}</div>)}
            {(x.warnings ?? []).map((w) => <div key={w}>Warning: {w}</div>)}
          </div>))}
      </div>

      <div className="card"><h2>Checks</h2>
        {verification.length === 0 ? <p className="muted">Nothing has been checked or flagged yet.</p> : verification.map((v, i) => <div key={i} className="item">{FIELD[v.field_name] ?? titleCase(v.field_name)} <span className={`badge ${v.status === "verified" ? "ok" : "warn"}`}>{v.status === "verified" ? "Verified" : "To be confirmed"}</span>{v.note && <span className="muted"> {v.note}</span>}</div>)}
        <p><Link to="/admin/verify">Open Check details</Link></p>
      </div>
    </>
  );
}
