import { useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { post } from "../api.js";
import { Loading, ErrorBox, titleCase } from "../components/ui.jsx";

const ORIGIN = { manual: "Added by hand", import: "Imported", scraper: "Found by the crawler" };

function Item({ s, onChanged, setMsg, setErr }) {
  const [rejecting, setRejecting] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const x = s.extracted ?? {};
  const school = x.university?.name || x.providerName || "No school given";
  const country = x.countryIso2 || x.university?.countryIso2 || "";
  const blocked = s.validation_errors?.length > 0;
  const run = async (fn) => { setBusy(true); setErr(null); setMsg(null); try { await fn(); await onChanged(); } catch (e) { setErr(e); } finally { setBusy(false); } };
  const publish = () => run(async () => {
    const r = await post(`/admin/staging/${s.id}/publish`);
    setMsg(<>Published as draft: {x.title}. <Link to="/admin/listings?status=draft">Open drafts</Link> to activate it.{r.possibleDuplicates.length > 0 && <> It may duplicate: {r.possibleDuplicates.map((d) => `#${d.id} ${d.title}`).join(", ")}.</>}</>);
  });
  const reject = () => run(async () => { await post(`/admin/staging/${s.id}/reject`, { note: note.trim() }); setMsg(`Rejected: ${x.title}.`); });
  return (
    <div className="item">
      <div className="spread">
        <div>
          <strong>{x.title || "Untitled"}</strong> <span className="badge neutral">{titleCase(x.type ?? "")}</span> <span className="badge neutral">{ORIGIN[s.origin] ?? s.origin}</span>
          <div className="muted">{school}{country && `, ${country}`}{x.degreeLevel && ` · ${titleCase(x.degreeLevel)}`}</div>
          {s.source_url && <div className="muted"><a href={s.source_url} target="_blank" rel="noreferrer">Open the source page</a> and compare it with the details</div>}
          {!blocked && s.origin === "scraper" && (s.confidence != null && s.confidence < 0.6 || s.warnings?.length > 0) && (
            <div className="muted">Why it needs a person: {[s.confidence != null && s.confidence < 0.6 && `the AI was only ${Math.round(s.confidence * 100)}% sure`, ...(s.warnings ?? [])].filter(Boolean).join("; ")}.</div>)}
          {blocked && <ul className="problems">{s.validation_errors.map((e) => <li key={e}>{e}</li>)}</ul>}
        </div>
        {!rejecting && <div className="row">
          <button className="primary" disabled={blocked || busy} title={blocked ? "Fix the problems first. Reject this one and add it again." : ""} onClick={publish}>Publish as draft</button>
          <button className="danger" disabled={busy} onClick={() => setRejecting(true)}>Reject</button>
        </div>}
      </div>
      {rejecting && (
        <div className="row" style={{ marginTop: 8 }}>
          <input style={{ flex: 1, minWidth: 200 }} autoFocus placeholder="Why is it being rejected?" value={note} onChange={(e) => setNote(e.target.value)} />
          <button className="danger" disabled={busy || note.trim().length < 3} onClick={reject}>Confirm reject</button>
          <button onClick={() => setRejecting(false)}>Cancel</button>
        </div>
      )}
    </div>
  );
}

export default function AdminReview() {
  const { staging } = useOutletContext();
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState(null);
  const list = staging.data?.staged ?? [];
  return (
    <>
      <h1>Needs review</h1>
      <p className="muted">New listings wait here before students can see them. Open the source page, check the details match, then publish as a draft. Drafts go live from <Link to="/admin/listings">All listings</Link>.</p>
      <ErrorBox error={err || staging.error} />
      {staging.data?.waitingImports > 0 && <div className="banner">{staging.data.waitingImports} imported programmes from official registers are being published automatically. You don't need to approve them. Only imports with problems appear below.</div>}
      {msg && <div className="banner">{msg}</div>}
      <div className="card">
        {staging.loading && !staging.data ? <Loading /> : list.length === 0
          ? <p className="muted">Nothing to review. New listings from the crawler show up here. You can also <Link to="/admin/add">add one yourself</Link>.</p>
          : list.map((s) => <Item key={s.id} s={s} onChanged={staging.reload} setMsg={setMsg} setErr={setErr} />)}
      </div>
    </>
  );
}
