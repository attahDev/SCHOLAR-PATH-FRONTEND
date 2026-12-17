import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../auth.jsx";
import { get } from "../api.js";
import { useFeatures } from "../features.jsx";
import { ErrorBox, Loading } from "../components/ui.jsx";

export default function Auth({ mode }) {
  const { signIn, signUp } = useAuth();
  const feat = useFeatures();
  const [qs] = useSearchParams();
  const invite = qs.get("invite") || "";
  const register = mode === "register";
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState(null); const [busy, setBusy] = useState(false);
  const [inv, setInv] = useState({ loading: register && !!invite, error: null });

  useEffect(() => {
    if (!register || !invite) return;
    get(`/invite/${invite}`).then((r) => { setEmail(r.email); setInv({ loading: false, error: null }); }).catch((e) => setInv({ loading: false, error: e }));
  }, [register, invite]);

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError(null);
    try { await (register ? signUp(email, password, { consent, invite: invite || undefined }) : signIn(email, password)); }
    catch (err) { setError(err); setBusy(false); }
  };

  const blocked = register && feat.ready && feat.inviteOnly && !invite;

  return (
    <div className="authbox">
      <h1>ScholarPath</h1>
      <p className="muted">Don't just search for opportunities. Understand which ones actually make sense for you.</p>
      {inv.loading || (register && !feat.ready) ? <Loading /> : blocked || inv.error ? (
        <div className="card">
          <h2>{inv.error ? "This invite can't be used" : "ScholarPath is invite-only right now"}</h2>
          <p>{inv.error ? inv.error.message : "We're opening it to a small group first. Join the list and we'll email you a personal invite."}</p>
          <p><Link className="btn primary" to="/">Join the list</Link></p>
          <p className="muted">Already have an account? <Link to="/login">Sign in</Link></p>
        </div>
      ) : (
        <form className="card" onSubmit={submit}>
          <h2>{register ? "Create your account" : "Sign in"}</h2>
          <ErrorBox error={error} />
          <label htmlFor="email">Email</label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required readOnly={register && !!invite} autoComplete="email" />
          <label htmlFor="pw">Password</label>
          <input id="pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete={register ? "new-password" : "current-password"} />
          {register && <p className="muted">Use a long password; avoid common ones.</p>}
          {register && <label className="check"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /><span>I agree to the <Link to="/terms" target="_blank">Terms of Use</Link> and have read the <Link to="/privacy" target="_blank">Privacy Notice</Link>.</span></label>}
          <p><button className="primary" disabled={busy || (register && !consent)}>{busy ? "Please wait…" : register ? "Create account" : "Sign in"}</button></p>
          {!register && <p className="muted"><Link to="/forgot">Forgot your password?</Link></p>}
          <p className="muted">{register ? <>Already have an account? <Link to="/login">Sign in</Link></> : <>New here? {feat.inviteOnly ? <Link to="/">Join the early-access list</Link> : <Link to="/register">Create an account</Link>}</>}</p>
        </form>
      )}
    </div>
  );
}
