import { useState } from "react";
import Combo from "../components/Combo.jsx";
import { Link } from "react-router-dom";
import { useGet } from "../hooks.js";
import { post } from "../api.js";
import { Loading, ErrorBox } from "../components/ui.jsx";

const FILTER = "master|program|course|degree|scholar|study|admission";

const FROM = { cricos: "Australia register", scorecard: "US College Scorecard", crawler: "Crawler", manual: "Added by hand" };

function Supply() {
  const { data, error, loading, reload } = useGet("/admin/supply");
  const [from, setFrom] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const toggle = async (r) => {
    setBusy(true); setErr(null);
    try { await post("/admin/supply", { source: r.source, iso: r.iso, paused: !r.paused }); await reload(); }
    catch (e) { setErr(e); } finally { setBusy(false); }
  };
  const rows = (data?.rows ?? []).filter((r) => !from || r.source === from);
  return (
    <div className="card scroll"><h2>Listings by country</h2>
      <p className="muted">Pause a country to stop publishing more of its waiting listings, and to stop the crawler reading new programme pages there. What is already live stays live.</p>
      <ErrorBox error={error || err} />
      <label>Source</label>
      <select value={from} onChange={(e) => setFrom(e.target.value)}>
        <option value="">All sources</option>
        {Object.entries(FROM).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
      </select>
      {loading && !data ? <Loading /> : (
        <table>
          <thead><tr><th>Country</th><th>Source</th><th>Live</th><th>Waiting</th><th>Unread pages</th><th></th></tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={`${r.source}:${r.iso}`}>
              <td>{r.country || r.iso || "Unknown"}</td><td>{FROM[r.source]}</td><td>{r.live}</td><td>{r.waiting}</td><td>{r.unread}</td>
              <td>{r.source !== "manual" && r.iso && <button disabled={busy} onClick={() => toggle(r)}>{r.paused ? "Resume" : "Pause"}</button>}</td>
            </tr>))}</tbody>
        </table>
      )}
    </div>
  );
}

export default function AdminSources() {
  const { data, error, loading, reload } = useGet("/admin/coverage");
  const status = useGet("/admin/crawler");
  const [f, setF] = useState({ country: "", school: "", site: "" });
  const [onlyEmpty, setOnlyEmpty] = useState(false);
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const add = async (e) => {
    e.preventDefault(); setErr(null); setMsg(null);
    if (!f.country) return setErr(new Error("Choose a country first."));
    try {
      const origin = new URL(/^https?:\/\//i.test(f.site) ? f.site : `https://${f.site}`).origin;
      const base = { school: f.school.trim(), countryIso2: f.country, sourceType: "university" };
      const r = await post("/admin/watch", { pages: [{ ...base, url: `${origin}/sitemap.xml`, kind: "sitemap", pathFilter: FILTER }, { ...base, url: `${origin}/`, kind: "index", pathFilter: FILTER }] });
      const bad = r.results.filter((x) => !x.id);
      setMsg(bad.length ? bad.map((x) => `${x.url}: ${x.error}`).join("; ") : `Added ${f.school}. Its pages will be picked up within the hour.`);
      setF({ ...f, school: "", site: "" }); await reload();
    } catch (x) { setErr(x); }
  };
  const rows = (data?.countries ?? []).filter((c) => !onlyEmpty || c.schools === 0);
  return (
    <>
      <h1>Schools and crawler</h1>
      <ErrorBox error={error || err} />
      {msg && <div className="banner">{msg}</div>}
      <div className="card"><h2>Crawler status</h2>
        {status.loading && !status.data ? <Loading /> : status.data && (() => { const d = status.data; const lr = d.lastRound; return (
          <>
            <p>{lr ? <>Last round: {new Date(lr.at).toLocaleString()}. {lr.error ? <span style={{ color: "var(--no)" }}>It failed: {lr.error}</span> : <>Seeded {lr.result.seeded} pages, queued {lr.result.discovered} school pages and {lr.result.queued} programme pages, published {lr.result.published}.</>}</> : <span style={{ color: "var(--no)" }}>No crawler round has been recorded yet. Either the new version is still deploying, or background jobs are not running (RUN_JOBS must be true on Render).</span>}</p>
            <p>AI key (GROQ_API_KEY): {d.aiConfigured ? (d.aiProvider === "gemini" ? "set (old Gemini key in use)" : "set") : <span style={{ color: "var(--no)" }}>missing, so programme pages are never read</span>}. Pending review: {d.pendingReview}. Live listings: {d.liveListings}.</p>
            {d.matchingWaiting > 0 && <p>Matching new listings to students: {d.matchingWaiting} waiting. "For you" fills in as this number drops.</p>}
            {d.aiPerDay != null && <p>AI reads today: {d.aiToday ?? 0}{d.aiPerDay > 0 ? ` of ${d.aiPerDay} allowed. The crawler stops reading new pages when the limit is reached and carries on tomorrow.` : " (no daily limit)."}</p>}
            <p className="muted">Watched pages: {d.pages.map((p) => `${p.total} ${p.kind} (${p.checked} checked)`).join(", ") || "none yet"}. Jobs: {d.jobs.map((j) => `${j.n} ${j.status}`).join(", ") || "none"}.</p>
            {d.recentErrors.length > 0 && <div className="muted">Recent page errors:{d.recentErrors.map((e) => <div key={e.url}>{e.url}: {e.last_error}</div>)}</div>}
          </>); })()}
      </div>
      {status.data?.registers && (
        <div className="card"><h2>Official registers</h2>
          <p className="muted">Programme lists from government open data, imported every 30 days with no AI use. Imported programmes show a source link to the official page, and their deadline is marked to be confirmed. {status.data.registers.pending > 0 && <strong>{status.data.registers.pending} waiting to be published.</strong>}</p>
          {status.data.registers.sources.map((r) => (
            <div key={r.source} className="item spread">
              <div>
                <strong>{r.label}</strong>
                <div className="muted">
                  {r.needsKey ? <span style={{ color: "var(--no)" }}>Needs a free API key. Add COLLEGE_SCORECARD_API_KEY on Render (sign up at api.data.gov/signup).</span>
                    : r.error ? <span style={{ color: "var(--no)" }}>Last attempt failed: {r.error}</span>
                    : r.completedAt ? <>Last import {new Date(r.completedAt).toLocaleDateString()}: {r.last?.staged ?? 0} new, {r.last?.existing ?? 0} already listed, {r.last?.updated ?? 0} updated, {r.last?.retired ?? 0} retired.{r.last?.retireNote && <span style={{ color: "var(--no)" }}> {r.last.retireNote}</span>}</>
                    : r.startedAt ? "Importing now…" : "Not imported yet. It starts within the hour."}
                </div>
              </div>
              <button disabled={r.needsKey} onClick={async () => { setErr(null); setMsg(null); try { await post(`/admin/registers/${r.source}/run`); setMsg(`Started the ${r.label} import. Refresh in a minute.`); } catch (e) { setErr(e); } }}>Import now</button>
            </div>
          ))}
        </div>
      )}
      <Supply />
      <form className="card" onSubmit={add}>
        <h2>Add a school by hand</h2>
        <div className="grid2">
          <div><label>Country</label><Combo value={f.country} blank="Type a country" options={(data?.countries ?? []).map((c) => ({ value: c.iso2, label: c.name }))} onChange={(v) => setF((s) => ({ ...s, country: v }))} /></div>
          <div><label>School name</label><input required value={f.school} onChange={set("school")} /></div>
          <div><label>School website</label><input required placeholder="https://www.example.edu" value={f.site} onChange={set("site")} /></div>
        </div>
        <p><button className="primary">Add school</button></p>
      </form>
      <div className="card row"><label style={{ display: "flex", gap: 6, alignItems: "center", margin: 0 }}><input style={{ width: "auto" }} type="checkbox" checked={onlyEmpty} onChange={(e) => setOnlyEmpty(e.target.checked)} /> Only countries with no schools</label>
        {data && <span className="muted">{data.countries.filter((c) => c.schools === 0).length} of {data.countries.length} countries have no schools yet</span>}</div>
      {loading && !data ? <Loading /> : (
        <div className="card scroll"><table>
          <thead><tr><th>Country</th><th>Schools</th><th>Programme pages found</th><th>Live listings</th></tr></thead>
          <tbody>{rows.map((c) => <tr key={c.iso2}><td>{c.name}</td><td>{c.schools}</td><td>{c.pages}</td><td>{c.live}</td></tr>)}</tbody>
        </table></div>
      )}
    </>
  );
}
