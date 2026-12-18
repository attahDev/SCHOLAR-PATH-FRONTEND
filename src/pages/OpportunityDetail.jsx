import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useGet, toggleCompare, getCompare } from "../hooks.js";
import { post } from "../api.js";
import Advisor from "../components/Advisor.jsx";
import { useFeatures } from "../features.jsx";
import { Loading, ErrorBox, EligibilityBadge, VerifiedBadge, FitBars, Evidence, UpgradeNote, Logo, eur, eurRange, money, moneyPer, months, reqLine, strictNote, REQ_GROUPS, titleCase } from "../components/ui.jsx";

const KINDS = [["incorrect_info", "Incorrect information"], ["expired", "Expired"], ["broken_link", "Broken link"], ["incorrect_deadline", "Wrong deadline"], ["incorrect_eligibility", "Wrong eligibility"], ["duplicate", "Duplicate"], ["suspicious", "Suspicious / scam"]];

function Facts({ o, uni, program: p, grant, deadlines }) {
  const rows = [];
  const add = (k, v) => { if (v != null && v !== "") rows.push([k, v]); };
  add("Degree", titleCase(o.degree_level));
  add("Field", o.field);
  if (p) {
    add("Duration", months(p.duration_months));
    add("Credits", p.ects ? `${p.ects} ECTS` : null);
    add("Language of instruction", p.language_of_instruction);
    add("Study mode", p.study_mode ? titleCase(p.study_mode) : null);
    add("Delivery", p.delivery ? titleCase(p.delivery) : null);
    add("Tuition fee", p.tuition_amount != null ? moneyPer(p.tuition_amount, p.tuition_currency, p.tuition_period) : null);
    add("Application fee", p.application_fee != null ? money(p.application_fee, p.application_fee_currency) : null);
  }
  if (grant) {
    add("Funding", titleCase(grant.funding_type));
    add("Amount", grant.amount != null ? moneyPer(grant.amount, grant.currency, grant.amount_period) : null);
    const covers = [["tuition", grant.covers_tuition], ["living costs", grant.covers_living], ["accommodation", grant.covers_accommodation], ["travel", grant.covers_travel], ["insurance", grant.covers_insurance]].filter(([, on]) => on).map(([n]) => n);
    add("Covers", covers.join(", "));
  }
  add("Location", [uni?.city, o.country].filter(Boolean).join(", "));
  const intakes = deadlines.filter((d) => d.intake).map((d) => d.intake);
  add("Intake", [...new Set(intakes)].join(", "));
  const next = deadlines.filter((d) => d.closes_on && !d.rolling).map((d) => String(d.closes_on).slice(0, 10)).sort()[0];
  add("Application deadline", deadlines.some((d) => d.rolling) ? "Rolling" : next);
  return <dl className="facts">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
}

function Requirements({ list }) {
  if (!list.length) return <p className="muted">The school hasn't published specific requirements that we could find yet. Check the university page.</p>;
  const lines = list.map((r) => ({ r, line: reqLine(r) }));
  return (
    <>
      {REQ_GROUPS.map((g) => {
        const items = lines.filter((x) => x.line[0] === g);
        if (!items.length) return null;
        return (
          <div key={g}>
            <strong>{g}</strong>
            <ul className="reqs">
              {items.map(({ r, line }) => (
                <li key={r.id}>{line[1]}{strictNote(r.strictness)}{!r.verified && <span className="muted"> · not yet verified by our team</span>}{r.original_text && <div className="muted">From the school: “{r.original_text}”</div>}</li>
              ))}
            </ul>
          </div>
        );
      })}
    </>
  );
}

function Pathways({ id }) {
  const { data, error, loading } = useGet(`/opportunities/${id}/pathways`);
  if (loading) return <Loading />;
  if (error) return <ErrorBox error={error} />;
  if (!data.routes.length) return <p className="muted">We couldn't find closely related programs that fit your profile right now.</p>;
  return data.routes.map((r) => (
    <div key={r.opportunityId} className="row" style={{ marginBottom: 8 }}>
      <div style={{ flex: 1 }}><Link to={`/opportunity/${r.opportunityId}`}>{r.title}</Link><div className="muted">{r.why}</div></div>
      <EligibilityBadge value={r.decision.eligibility} />
    </div>
  ));
}

export default function OpportunityDetail() {
  const feat = useFeatures();
  const { id } = useParams();
  const nav = useNavigate();
  const { data, error, loading } = useGet(`/opportunities/${id}`);
  const ready = useGet(`/opportunities/${id}/readiness`);
  const [msg, setMsg] = useState(null);
  const [cmp, setCmp] = useState(getCompare());
  const [report, setReport] = useState({ open: false, kind: "incorrect_info", message: "" });

  if (loading) return <Loading />;
  if (error) return <ErrorBox error={error} />;
  const { opportunity: o, deadlines, decision: d, university: uni, provider, program, scholarship: grant, requirements } = data;
  const owner = uni?.name ?? provider?.name;
  const home = uni?.website ?? uni?.admissions_url;
  const oid = Number(id);
  const act = async (fn, ok) => { try { await fn(); setMsg(ok); } catch (e) { setMsg(e.status === 402 ? "Free plan limit reached — see Premium." : e.message); } };
  const failing = d.eligibilityDetail.filter((x) => x.outcome === "unmet");

  return (
    <>
      <p><Link to="/search">← Back</Link></p>
      <div className="card">
        <div className="spread">
          <div className="school">
            <Logo url={uni?.logo_url} name={owner} size={64} />
            <div><h1 style={{ marginBottom: 2 }}>{o.title}</h1><span className="muted">{owner ? `${owner} · ` : ""}{[uni?.city, o.country].filter(Boolean).join(", ")}</span></div>
          </div>
          <div><EligibilityBadge value={d.eligibility} /> <VerifiedBadge status={o.verification_status} /></div>
        </div>
        {o.sponsored && <p><span className="badge warn">Sponsored{o.sponsor_label ? `: ${o.sponsor_label}` : ""}</span> <span className="muted">Sponsorship never affects eligibility or match results.</span></p>}
        <div className="row" style={{ margin: "12px 0" }}>
          {o.source_url && <a className="btn" href={o.source_url} target="_blank" rel="noreferrer">See this on the university's site</a>}
          {o.application_url && <a className="btn" href={o.application_url} target="_blank" rel="noreferrer">Apply on the university's site</a>}
          {home && <a href={home} target="_blank" rel="noreferrer">{uni?.name ?? "University"} website</a>}
        </div>
        <div className="row">
          <button className="primary" onClick={() => act(() => post(`/saved/${oid}`), "Saved.")}>Save</button>
          <button onClick={() => act(async () => { await post(`/applications/${oid}`); nav("/applications"); }, "Tracking started.")}>Track application</button>
          <button onClick={() => setCmp(toggleCompare(oid))}>{cmp.includes(oid) ? "Remove from compare" : "Add to compare"}</button>
          {cmp.length >= 2 && <Link className="btn" to={`/compare?ids=${cmp.join(",")}`}>Compare ({cmp.length})</Link>}
          <button className="link" onClick={() => setReport({ ...report, open: !report.open })}>Report a problem</button>
        </div>
        {msg && <p className="muted">{msg}</p>}
        {report.open && (
          <div className="card" style={{ marginTop: 10 }}>
            <label>What's wrong?</label>
            <select value={report.kind} onChange={(e) => setReport({ ...report, kind: e.target.value })}>{KINDS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
            <label>Details (optional)</label><textarea rows={2} value={report.message} onChange={(e) => setReport({ ...report, message: e.target.value })} />
            <p><button onClick={() => act(async () => { await post(`/opportunities/${oid}/report`, { kind: report.kind, message: report.message }); setReport({ ...report, open: false, message: "" }); }, "Thanks — our team will review it.")}>Send report</button></p>
          </div>
        )}
      </div>

      <div className="card"><h2>At a glance</h2><Facts o={o} uni={uni} program={program} grant={grant} deadlines={deadlines} /></div>

      {(o.description || program?.outline) && (
        <div className="card"><h2>About this {o.type === "scholarship" ? "scholarship" : "programme"}</h2>
          {o.description && <p>{o.description}</p>}
          {program?.outline && <p><strong>What you'll study:</strong> {program.outline}</p>}
        </div>
      )}

      <div className="card"><h2>Admission requirements</h2>
        <Requirements list={requirements ?? []} />
        <p className="muted">These come from the university's own pages. Always confirm the latest details with the university before you apply.</p>
      </div>

      {d.excludedReason && <div className="banner err">{{ country: "You asked us to exclude this country, so it is hidden from your recommendations.", field: "You asked us to exclude this field, so it is hidden from your recommendations.", degree_level: "This is a different degree level from the one you are looking for, so it is hidden from your recommendations.", deadline_passed: "Applications for this have closed, so it is hidden from your recommendations." }[d.excludedReason]}</div>}

      <div className="grid2">
        <div className="card"><h2>Why this matches</h2><Evidence items={d.evidence} polarity={["positive", "warning"]} /></div>
        <div className="card"><h2>Why not</h2><Evidence items={d.evidence} polarity={["negative"]} />
          {failing.length > 0 && <p className="muted">A published requirement isn't currently met. See alternatives below.</p>}</div>
      </div>

      <div className="grid2">
        <div className="card"><h2>Fit</h2><FitBars fit={d.fit} /></div>
        <div className="card"><h2>Cost</h2>
          <p>{d.costBasis === "tuition_only" ? "Tuition per year after verified funding" : d.costBasis === "estimated" ? "Estimated yearly cost with living costs, after verified funding" : "Estimated yearly cost after verified funding"}: <strong>{eurRange(d.netCostMinEur, d.netCostEur)}</strong></p>
          {d.costBasis === "estimated" && <p className="muted">Living costs are an estimate for this country, running from a frugal student budget to a typical one. Confirm against the university's own figures before you decide.</p>}
          {d.costBasis === "tuition_only" && <p className="muted">We don't have living cost estimates for this country yet, so this is tuition only. Budget for accommodation, food, insurance and transport on top.</p>}
          <p className="muted">Tuition and living costs are estimates unless marked verified. Scholarships are not assumed to combine unless confirmed.</p>
        </div>
      </div>

      {feat.ai && <Advisor id={oid} />}

      <div className="card"><h2>Requirement check</h2>
        <div className="scroll"><table><thead><tr><th>Requirement</th><th>Required</th><th>Your record</th><th>Result</th></tr></thead><tbody>
          {d.eligibilityDetail.map((x, i) => (
            <tr key={i}><td>{x.text || titleCase(x.kind)}{x.unconfirmed && <div className="muted">Requirement not yet verified</div>}</td><td>{x.reqValue || "—"}</td><td>{x.userValue || "—"}</td><td>{x.outcome === "met" ? "✓ Met" : x.outcome === "unmet" ? "✕ Not met" : "? Unknown"}</td></tr>
          ))}
          {d.eligibilityDetail.length === 0 && <tr><td colSpan={4} className="muted">No published requirements recorded yet.</td></tr>}
        </tbody></table></div>
        <p className="muted">Eligibility is based on published requirements only. It never guarantees admission.</p>
      </div>

      <div className="card"><h2>Application readiness</h2>
        {ready.loading ? <Loading /> : ready.error ? <ErrorBox error={ready.error} /> : (
          <>
            <p><strong>{ready.data.percent}%</strong> ready</p>
            <ul className="ev">{ready.data.items.map((it, i) => <li key={i} className={it.status === "met" ? "positive" : it.status === "in_progress" ? "warning" : it.status === "missing" ? "negative" : ""}>{it.label}</li>)}</ul>
            {ready.data.nextActions.length > 0 && <><strong>Next actions</strong><ul>{ready.data.nextActions.map((a, i) => <li key={i}>{a}</li>)}</ul></>}
          </>
        )}
      </div>

      {(d.eligibility === "Not Eligible" || d.eligibility === "Unknown") && (
        <div className="card"><h2>Closest realistic alternatives</h2><Pathways id={oid} /></div>
      )}
    </>
  );
}
