// Public landing page: animated product demo, how it works, and the early-access form.
import { useState } from "react";
import { Link } from "react-router-dom";
import { post } from "../api.js";
import { useFeatures } from "../features.jsx";
import { ErrorBox } from "../components/ui.jsx";
import { CheckCard, CostBar, RouteDiagram, Reveal } from "./landing-parts.jsx";
import "../landing.css";

const COUNTRIES = [["NG", "Nigeria"], ["GH", "Ghana"], ["KE", "Kenya"], ["UG", "Uganda"], ["TZ", "Tanzania"], ["ZA", "South Africa"], ["CM", "Cameroon"], ["ET", "Ethiopia"], ["RW", "Rwanda"], ["SN", "Senegal"], ["EG", "Egypt"], ["IN", "India"], ["PK", "Pakistan"], ["BD", "Bangladesh"], ["", "Somewhere else"]];

export default function Landing() {
  const feat = useFeatures();
  const [f, setF] = useState({ name: "", email: "", country: "NG", interest: "", consent: false });
  const [done, setDone] = useState(false);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const left = feat.spots ? feat.spots.left : 0;
  const open = !feat.inviteOnly && left > 0;
  const full = !feat.inviteOnly && feat.spots && left <= 0;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError(null);
    try { await post("/waitlist", { ...f, country: f.country || undefined }); setDone(true); }
    catch (err) { setError(err); }
    finally { setBusy(false); }
  };

  return (
    <div className="lp">
      <section className="lp-hero">
        <div className="lp-copy">
          <p className="lp-kicker">Private beta, free while we test</p>
          <h1>
            <span className="ln"><span style={{ "--l": 0 }}>Find the scholarships</span></span>
            <span className="ln"><span style={{ "--l": 1 }}>and programmes that</span></span>
            <span className="ln"><span style={{ "--l": 2 }}><em>actually fit you.<svg viewBox="0 0 300 14" preserveAspectRatio="none" aria-hidden="true"><path d="M2 9C60 3 120 12 180 6s90-2 118 2" pathLength="1" /></svg></em></span></span>
          </h1>
          <p className="lp-sub">Tell us about your degree, grades and budget once. ScholarPath checks each opportunity against what you actually have, shows what you're missing, and never leaves you at a dead end.</p>
          {open && <p className="lp-cta"><Link className="btn primary" to="/register">Create your free account</Link><span>No payment, no card</span></p>}
          {!open && <p className="lp-cta"><a className="btn primary" href="#join">Join the early-access list</a><span>No payment, no card</span></p>}
        </div>
        <CheckCard />
      </section>

      <section className="lp-sec lp-cost">
        <Reveal className="lp-head">
          <h2>See the real cost, not just the tuition.</h2>
          <p>Tuition plus estimated living costs for the country, shown as a range and set against your own budget.</p>
        </Reveal>
        <CostBar />
      </section>

      <section className="lp-sec lp-next">
        <Reveal className="lp-head wide">
          <h2>When it's a no, you still get a next step.</h2>
          <p>We show what's missing and the routes that could work instead, so no result is a dead end.</p>
        </Reveal>
        <RouteDiagram />
      </section>

      <section className="lp-sec lp-how" id="how">
        <Reveal as="h2" className="lp-how-title">Three steps, about ten minutes.</Reveal>
        <ol className="lp-steps">
          {[["Create your account", "Takes a minute. No payment, no card."], ["Add your profile", "Your degree, grades, budget and goals, once."], ["See what fits", "Matches, gaps and costs for each opportunity, and what's still missing."]].map(([t, d], i) => (
            <Reveal as="li" key={t} delay={i * 90}><b>{t}</b><span>{d}</span></Reveal>
          ))}
        </ol>
      </section>

      {!open && (
        <div className="card lp-join" id="join">
          {done ? (
            <>
              <h2>You're on the list</h2>
              <p>We've sent a confirmation to your email. We're letting people in a few at a time. Check your spam folder if you don't see it.</p>
            </>
          ) : (
            <form onSubmit={submit}>
              <h2>{full ? "The beta is full for now" : "Join the early-access list"}</h2>
              <p className="muted">{full ? "All places in the first group are taken. Join the list and we'll email you when more open." : "We're opening ScholarPath to a small first group. Join the list and we'll email you an invite."}</p>
              <ErrorBox error={error} />
              <label htmlFor="n">Your name</label>
              <input id="n" value={f.name} onChange={set("name")} maxLength={100} autoComplete="name" />
              <label htmlFor="e">Email</label>
              <input id="e" type="email" value={f.email} onChange={set("email")} required autoComplete="email" />
              <label htmlFor="c">Where are you from?</label>
              <select id="c" value={f.country} onChange={set("country")}>{COUNTRIES.map(([v, l]) => <option key={l} value={v}>{l}</option>)}</select>
              <label htmlFor="i">What do you want to study, and where?</label>
              <input id="i" value={f.interest} onChange={set("interest")} maxLength={200} placeholder="For example: a master's in data science in Europe" />
              <label className="check"><input type="checkbox" checked={f.consent} onChange={(e) => setF({ ...f, consent: e.target.checked })} /><span>Email me about my invite. I've read the <Link to="/privacy">Privacy Notice</Link>.</span></label>
              <p><button className="primary" disabled={busy || !f.consent}>{busy ? "Please wait…" : "Join the list"}</button></p>
            </form>
          )}
        </div>
      )}
      <p className="muted">{feat.inviteOnly ? <>Have an invite? <Link to="/register">Create your account</Link>. </> : null}Already in? <Link to="/login">Sign in</Link>.</p>
    </div>
  );
}
