import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useGet } from "../hooks.js";
import Wish from "../components/Wish.jsx";
import { useAuth } from "../auth.jsx";
import { Loading, ErrorBox, EligibilityBadge, FitBars, Evidence, UpgradeNote, eur, eurRange, titleCase } from "../components/ui.jsx";
import Name from "../components/Name.jsx";

const strong = (r) => r.eligibility !== "Not Eligible" && r.fit?.Academic?.band === "High" && r.fit?.Geographic?.band !== "Low" && r.fit?.Financial?.band !== "Low";

function Card({ r }) {
  return (
    <div className="card opp">
      <div className="spread">
        <div>
          <h3><Link to={`/opportunity/${r.opportunity_id}`}><Name title={r.title} english={r.title_en} /></Link></h3>
          <span className="muted">{titleCase(r.type)}</span>
        </div>
        <EligibilityBadge value={r.eligibility} />
      </div>
      <div className="grid2" style={{ marginTop: 10 }}>
        <div><strong>Why you're seeing this</strong><Evidence items={(r.evidence || []).slice(0, 4)} polarity={["positive", "warning", "negative"]} /></div>
        <div><FitBars fit={r.fit} /><p className="muted">{r.cost_basis === "tuition_only" ? "Tuition per year after verified funding (living costs not included)" : r.cost_basis === "estimated" ? "Estimated yearly cost with living costs, after verified funding" : "Estimated yearly cost after verified funding"}: <strong>{eurRange(r.net_cost_min_eur, r.net_cost_eur)}</strong></p></div>
      </div>
      <div className="row"><Link className="btn" to={`/opportunity/${r.opportunity_id}`}>Details</Link><Wish id={r.opportunity_id} saved={r.saved} /></div>
    </div>
  );
}

export default function Dashboard() {
  const { me } = useAuth();
  const [size, setSize] = useState(30);
  const [best, setBest] = useState(false);
  const { data, error, loading, reload } = useGet(`/dashboard?limit=${size}`);
  const updating = data?.updating;
  useEffect(() => {
    if (!updating) return;
    const t = setInterval(reload, 3000);
    return () => clearInterval(t);
  }, [updating, reload]);
  return (
    <>
      <h1>For you</h1>
      {me && !me.onboardingComplete && (
        <div className="banner">Your profile is {me.completeness?.percent ?? 0}% complete. Better answers need more detail. <Link to="/onboarding">Continue setup</Link></div>
      )}
      <ErrorBox error={error} />
      {loading && !data && <Loading />}
      {updating && <div className="banner">Updating your matches with your latest details…</div>}
      {data?.limited && data.results.length >= data.weeklyLimit && <UpgradeNote>Free plans show your top {data.weeklyLimit} recommendations each week. Premium shows all of them.</UpgradeNote>}
      {data && data.results.length === 0 && (me?.onboardingComplete
        ? <div className="card">No matches yet. Your profile is complete, and we have nothing in your field of study for your countries yet. New programmes and scholarships are added every few days. You can check your education and countries in your <Link to="/profile">profile</Link>, or browse <Link to="/search">all programmes and scholarships</Link>.</div>
        : <div className="card">No matches yet. Finish your profile — education, GPA, target field, countries and budget — and we'll start matching. <Link to="/onboarding">Complete profile</Link></div>)}
      {data?.results.length > 0 && (
        <div className="row">
          <button className={best ? "" : "primary"} aria-pressed={!best} onClick={() => setBest(false)}>All matches</button>
          <button className={best ? "primary" : ""} aria-pressed={best} onClick={() => setBest(true)}>Best match</button>
        </div>
      )}
      {best && data?.results.length > 0 && !data.results.some(strong) && <div className="card">None of the matches shown is a strong one yet. Add more to your <Link to="/profile">profile</Link>, or see all matches.</div>}
      {data?.results.filter((r) => !best || strong(r)).map((r) => <Card key={r.opportunity_id} r={r} />)}
      {data && data.results.length === size && <button onClick={() => setSize(size + 100)}>Show more</button>}
    </>
  );
}
