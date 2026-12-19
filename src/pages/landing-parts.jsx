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
  { state: "ok", stamp: "Met", label: "Bachelor's degree in a related field", note: "Yours: meets it" },
  { state: "ok", stamp: "Met", label: "Final grade of at least 3.0 of 5", note: "Yours: meets it" },
  { state: "gap", stamp: "Missing", label: "English test result", note: "Add a result or a test date" },
  { state: "unv", stamp: "Unverified", label: "Application deadline", note: "We don't guess dates" },
];

function Mark({ state }) {
  if (state === "ok") return <svg className="mk ok" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" /><path d="M5.5 10.5l3 3 6-7" pathLength="1" /></svg>;
  if (state === "gap") return <svg className="mk gap" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" /><path d="M10 5.5v5.5M10 14v.5" pathLength="1" /></svg>;
  return <svg className="mk unv" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" /></svg>;
}

function useTilt() {
  const el = useRef(null);
  useEffect(() => {
    if (reduced() || typeof matchMedia === "undefined" || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let raf = 0;
    const move = (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (!el.current) return;
        const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
        el.current.style.setProperty("--rx", `${(-y * 4).toFixed(2)}deg`);
        el.current.style.setProperty("--ry", `${(x * 5).toFixed(2)}deg`);
      });
    };
    addEventListener("pointermove", move, { passive: true });
    return () => { removeEventListener("pointermove", move); cancelAnimationFrame(raf); };
  }, []);
  return el;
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
  const tilt = useTilt();
  return (
    <aside ref={(el) => { ref.current = el; tilt.current = el; }} className="chk" aria-label="Sample eligibility check">
      <div className="chk-top"><span>Sample check</span><span>Not a real listing</span></div>
      <h3>MSc Data Science, Germany</h3>
      <ul>
        {ROWS.map((r, i) => (
          <li key={r.label} className={`${r.state}${step >= i + 1 ? " on" : ""}`}>
            <Mark state={r.state} />
            <div><b>{r.label}</b><small>{r.note}</small></div>
            <span className="stamp" aria-hidden="true">{r.stamp}</span>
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

export function RouteList() {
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
        <li key={t} className={k} style={{ "--i": i }}><div><b>{t}</b><small>{d}</small></div></li>
      ))}
    </ol>
  );
}

export function SurePanel() {
  const [ref, seen] = useInView();
  const rows = [
    ["Tuition fee", "Checked against the university page", "ok"],
    ["Language requirement", "Checked against the university page", "ok"],
    ["Scholarship deadline", "Not verified yet. Check it on the official page", "unv"],
    ["Living cost", "An estimate for the country, shown as a range", "est"],
  ];
  return (
    <ul ref={ref} className={`sure${seen ? " in" : ""}`}>
      {rows.map(([t, d, k], i) => (
        <li key={t} className={k} style={{ "--i": i }}><span className="tag">{k === "ok" ? "Checked" : k === "unv" ? "Not verified" : "Estimate"}</span><div><b>{t}</b><small>{d}</small></div></li>
      ))}
    </ul>
  );
}

export function Marquee({ names }) {
  const half = Math.ceil(names.length / 2);
  const rows = [names.slice(0, half), names.slice(half)];
  return (
    <div className="mq" aria-label={`${names.length} countries on the list`}>
      {rows.map((r, k) => (
        <div key={k} className={`mq-row${k ? " rev" : ""}`} aria-hidden="true">
          <div>{[0, 1].map((n) => <span key={n}>{r.map((c) => <i key={c}>{c}</i>)}</span>)}</div>
        </div>
      ))}
    </div>
  );
}
