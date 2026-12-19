import { useState } from "react";
import { Link } from "react-router-dom";
import { post } from "../api.js";
import { useFeatures } from "../features.jsx";
import { ErrorBox } from "../components/ui.jsx";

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
    <>
      <section className="hero">
        <p><span className="badge neutral">Private beta · Free while we test</span></p>
        <h1>Find the scholarships and programmes that actually fit you.</h1>
        <p>Tell us about your degree, grades and budget once. ScholarPath checks each opportunity against what you actually have, shows what you're missing, and never leaves you at a dead end.</p>
        {open && <p><Link className="btn primary" to="/register">Create your free account</Link></p>}
      </section>

      <div className="points">
        <div className="card"><div className="ico">🎯</div><h3>Know where you stand</h3><p className="muted">Eligibility checked requirement by requirement, with anything we haven't verified clearly marked.</p></div>
        <div className="card"><div className="ico">💶</div><h3>See the real cost</h3><p className="muted">Tuition plus estimated living costs for the country, as a range, set against your own budget.</p></div>
        <div className="card"><div className="ico">🧭</div><h3>Always a next step</h3><p className="muted">If it's a no, we show what's missing and routes that could work instead.</p></div>
      </div>

      <div className="points">
        <div className="card"><div className="ico">1</div><h3>Create your account</h3><p className="muted">Takes a minute. No payment, no card.</p></div>
        <div className="card"><div className="ico">2</div><h3>Add your profile</h3><p className="muted">Your degree, grades, budget and goals, once.</p></div>
        <div className="card"><div className="ico">3</div><h3>See what fits</h3><p className="muted">Matches, gaps and costs for each opportunity, and tell us what's missing.</p></div>
      </div>

      {!open && (
        <div className="card" style={{ maxWidth: 520 }}>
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
    </>
  );
}
