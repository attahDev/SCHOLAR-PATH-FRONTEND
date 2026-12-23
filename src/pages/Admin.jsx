import { Link, useOutletContext } from "react-router-dom";
import { useGet } from "../hooks.js";
import { Loading, ErrorBox } from "../components/ui.jsx";
import Metrics from "../components/Metrics.jsx";

function crawlerHealth(d) {
  if (!d) return null;
  const lr = d.lastRound;
  if (!d.aiConfigured) return { tone: "no", text: "The crawler can find school pages but cannot read programme pages, because the AI key is missing on the server (GROQ_API_KEY)." };
  if (!lr) return { tone: "warn", text: "No crawler round has run yet. If this stays so for more than an hour, background jobs are off on the server (RUN_JOBS must be true)." };
  if (lr.error) return { tone: "no", text: `The last crawler round failed: ${lr.error}` };
  const hours = (Date.now() - new Date(lr.at).getTime()) / 36e5;
  const startedAfter = d.roundStartedAt && new Date(d.roundStartedAt) > new Date(lr.at);
  if (startedAfter) {
    const mins = (Date.now() - new Date(d.roundStartedAt).getTime()) / 6e4;
    if (mins < 120) return { tone: "ok", text: `A round is running now (started ${Math.max(1, Math.round(mins))} minutes ago).` };
    return { tone: "warn", text: `A round started ${Math.round(mins / 60)} hours ago and has not finished. Check the logs on Render for errors.` };
  }
  if (hours > 6) {
    const up = d.serverUpSince ? (Date.now() - new Date(d.serverUpSince).getTime()) / 36e5 : null;
    const sleepy = up != null && up < 3 ? ` The server itself only started ${Math.max(1, Math.round(up * 60))} minutes ago. If that keeps happening, your hosting is putting the server to sleep, and the crawler cannot run while it sleeps. Check the plan on Render.` : "";
    return { tone: "warn", text: `The crawler has not finished a round for ${Math.round(hours)} hours. It normally runs every hour.${sleepy}` };
  }
  return { tone: "ok", text: `Running normally. Last round ${new Date(lr.at).toLocaleString()}.` };
}

function Tile({ to, value, label, hint, tone }) {
  return (
    <Link to={to} className={`tile ${tone ?? ""}`}>
      <span className="tile-n">{value ?? "…"}</span>
      <span className="tile-l">{label}</span>
      {hint && <span className="muted">{hint}</span>}
    </Link>
  );
}

export default function Admin() {
  const { staging, reports, crawler } = useOutletContext();
  const wait = useGet("/admin/waitlist?status=waiting");
  const fb = useGet("/admin/feedback?status=new");
  const health = crawlerHealth(crawler.data);
  const review = staging.data?.staged.length;
  const open = reports.data?.reports.length;
  return (
    <>
      <h1>Overview</h1>
      <p className="muted">What needs you today, and whether the system is healthy.</p>
      <ErrorBox error={crawler.error} />
      {health && <div className={`banner ${health.tone === "no" ? "err" : health.tone === "warn" ? "warn" : ""}`}><strong>Crawler.</strong> {health.text} <Link to="/admin/sources">Open crawler details</Link></div>}
      <div className="tiles">
        <Tile to="/admin/review" value={review} label="Listings to review" hint="Found by the crawler or added by hand" tone={review > 0 ? "warn" : ""} />
        <Tile to="/admin/reports" value={open} label="Problem reports" hint="Students flagged wrong or outdated info" tone={open > 0 ? "warn" : ""} />
        <Tile to="/admin/feedback" value={fb.data?.feedback.length} label="New feedback" hint="Messages from beta users" />
        <Tile to="/admin/waitlist" value={wait.data?.counts.waiting} label="On the waitlist" hint="Waiting for an invite" />
        <Tile to="/admin/listings" value={crawler.data?.liveListings} label="Live listings" hint="Visible to students now" />
      </div>
      <div className="card">
        <h2>Common jobs</h2>
        <div className="row">
          <Link className="btn primary" to="/admin/add">Add a listing</Link>
          <Link className="btn" to="/admin/review">Review new listings</Link>
          <Link className="btn" to="/admin/sources">Add a school to crawl</Link>
          <Link className="btn" to="/admin/waitlist">Invite people</Link>
        </div>
      </div>
      <Metrics />
    </>
  );
}
