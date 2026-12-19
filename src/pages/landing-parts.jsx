// Animated pieces of the landing page: scroll reveal hook, sample eligibility check, cost range bar, route diagram.
import { useEffect, useRef, useState } from "react";

const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export function useInView(margin = "0px 0px -12% 0px") {
  const ref = useRef(null);
  const [seen, setSeen] = useState(() => typeof IntersectionObserver === "undefined" || reduced());
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { rootMargin: margin, threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, [seen, margin]);
  return [ref, seen];
}

export function Reveal({ as: Tag = "div", delay = 0, className = "", children, ...rest }) {
  const [ref, seen] = useInView();
  return <Tag ref={ref} data-r className={`${className}${seen ? " in" : ""}`} style={{ "--d": `${delay}ms` }} {...rest}>{children}</Tag>;
}

const ROWS = [
  { state: "ok", label: "Bachelor's degree in a related field", note: "Yours: meets it" },
  { state: "ok", label: "Final grade of at least 3.0 of 5", note: "Yours: meets it" },
  { state: "gap", label: "English test result", note: "Missing. Add a result or a test date" },
  { state: "unv", label: "Application deadline", note: "Not verified yet, so we don't guess" },
];

function Mark({ state }) {
  if (state === "ok") return <svg className="mk ok" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" /><path d="M5.5 10.5l3 3 6-7" pathLength="1" /></svg>;
  if (state === "gap") return <svg className="mk gap" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" /><path d="M10 5.5v5.5M10 14v.5" pathLength="1" /></svg>;
  return <svg className="mk unv" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" /></svg>;
}

export function CheckCard() {
  const [ref, seen] = useInView("0px 0px -5% 0px");
  const [step, setStep] = useState(0);
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (!seen) return;
    if (reduced()) { setStep(7); return; }
    setStep(0);
    const ids = [350, 1050, 1750, 2450, 3250, 4050, 4850].map((ms, i) => setTimeout(() => setStep(i + 1), ms));
    return () => ids.forEach(clearTimeout);
  }, [seen, run]);
  return (
    <aside ref={ref} className="chk" aria-label="Sample eligibility check">
      <div className="chk-top"><span>Sample check</span><span>Not a real listing</span></div>
      <h3>MSc Data Science, Germany</h3>
      <ul>
        {ROWS.map((r, i) => (
          <li key={r.label} className={`${r.state}${step >= i + 1 ? " on" : ""}`}>
            <Mark state={r.state} />
            <div><b>{r.label}</b><small>{r.note}</small></div>
          </li>
        ))}
      </ul>
      <p className={`chk-verdict${step >= 5 ? " on" : ""}`}>2 requirements met, 1 missing, 1 not verified.</p>
      <div className={`chk-route${step >= 6 ? " on" : ""}`}>
        <svg viewBox="0 0 24 40" aria-hidden="true"><path d="M12 0v30M5 24l7 8 7-8" pathLength="1" /></svg>
        <p><b>A way forward</b>Book the English test, or look at programmes that accept your degree's language of instruction instead.</p>
      </div>
      <button type="button" className="chk-replay" onClick={() => setRun((n) => n + 1)} disabled={step < 7}>Replay</button>
    </aside>
  );
}

const LOW = 11000, HIGH = 15500, BUDGET = 12000, MAX = 20000;
const pct = (v) => `${(v / MAX) * 100}%`;

export function CostBar() {
  const [ref, seen] = useInView();
  return (
    <figure ref={ref} className={`cost${seen ? " in" : ""}`} aria-label="Sample cost range against a budget">
      <div className="cost-track">
        <div className="cost-range" style={{ left: pct(LOW), width: `calc(${pct(HIGH)} - ${pct(LOW)})` }}><span>€11,000 to €15,500 a year</span></div>
        <div className="cost-budget" style={{ left: pct(BUDGET) }}><span>Your budget<br />€12,000</span></div>
      </div>
      <div className="cost-scale" aria-hidden="true">{[0, 5, 10, 15, 20].map((k) => <span key={k}>€{k}k</span>)}</div>
      <figcaption>Sample numbers. A real range is tuition plus estimated living costs for that country, and your budget sits against all of it.</figcaption>
    </figure>
  );
}

export function RouteDiagram() {
  const [ref, seen] = useInView();
  const nodes = [
    ["Your profile", "Degree, grades, budget", ""],
    ["A gap shows up", "No English test result yet", "gap"],
    ["A next step", "Add a test date, or switch to programmes that don't need one", "step"],
    ["Eligible", "The requirement is now met", "ok"],
  ];
  return (
    <ol ref={ref} className={`route${seen ? " in" : ""}`}>
      {nodes.map(([t, d, k], i) => (
        <li key={t} className={k} style={{ "--i": i }}>
          <div><b>{t}</b><small>{d}</small></div>
        </li>
      ))}
    </ol>
  );
}
