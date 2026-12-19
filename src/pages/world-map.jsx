// Dotted world map with arcs flying from "You" to destination countries, drawn once the map scrolls into view.
import { useEffect, useState } from "react";
import { DOTS } from "../data/world-dots.js";
import { useInView } from "./landing-parts.jsx";

const ORIGIN = { x: 34, y: -65 };
const place = (lon, lat) => ({ x: Math.round(lon * 10), y: Math.round(-lat * 10) });
const DEST = [
  { name: "Canada", ...place(-79, 44), dx: -14, dy: -30, anchor: "end", wide: true },
  { name: "United Kingdom", ...place(-0.1, 51.5), dx: -26, dy: -34, anchor: "end" },
  { name: "Germany", ...place(13.4, 52.5), dx: 4, dy: -42, anchor: "start" },
  { name: "Sweden", ...place(18, 59.3), dx: 20, dy: -22, anchor: "start" },
  { name: "UAE", ...place(55, 25), dx: 22, dy: -6, anchor: "start" },
  { name: "Japan", ...place(139.7, 35.7), dx: -20, dy: -22, anchor: "end" },
  { name: "Australia", ...place(149, -35), dx: -20, dy: 40, anchor: "end", wide: true },
];

const arc = (a, b) => {
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, d = Math.hypot(b.x - a.x, b.y - a.y);
  return `M${a.x} ${a.y}Q${mx} ${my - d * 0.3} ${b.x} ${b.y}`;
};

const VIEW = { wide: "-1100 -720 2700 1140", narrow: "-260 -690 1740 1090" };

export default function WorldMap() {
  const [ref, seen] = useInView("0px 0px -10% 0px");
  const [narrow, setNarrow] = useState(() => typeof matchMedia !== "undefined" && matchMedia("(max-width: 700px)").matches);
  const [still] = useState(() => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const m = matchMedia("(max-width: 700px)");
    const on = () => setNarrow(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  const fs = narrow ? 58 : 34;
  const list = DEST.filter((d) => !(narrow && d.wide));
  return (
    <svg ref={ref} className={`wm${seen ? " in" : ""}`} viewBox={narrow ? VIEW.narrow : VIEW.wide} role="img" aria-label="A dotted world map with routes from you to Canada, the United Kingdom, Germany, Sweden, the UAE, Japan and Australia">
      <path className="wm-land" d={DOTS} />
      {list.map((d, i) => {
        const path = arc(ORIGIN, d);
        return (
          <g key={d.name} style={{ "--i": i }}>
            <path className="wm-arc" d={path} pathLength="1" />
            <circle className="wm-end" cx={d.x} cy={d.y} r={narrow ? 15 : 10} />
            <text className="wm-label" x={d.x + (narrow ? d.dx * 1.3 : d.dx)} y={d.y + (narrow ? d.dy * 1.3 : d.dy)} textAnchor={d.anchor} fontSize={fs}>{d.name}</text>
            {seen && !still && <circle className="wm-dot" r={narrow ? 11 : 8}><animateMotion dur="3.6s" begin={`${1.4 + i * 0.35}s`} repeatCount="indefinite" path={path} keyPoints="0;1" keyTimes="0;1" calcMode="linear" /></circle>}
          </g>
        );
      })}
      <circle className="wm-pulse" cx={ORIGIN.x} cy={ORIGIN.y} r={narrow ? 26 : 18} />
      <circle className="wm-you" cx={ORIGIN.x} cy={ORIGIN.y} r={narrow ? 15 : 10} />
      <text className="wm-label you" x={ORIGIN.x - 14} y={ORIGIN.y + (narrow ? 90 : 62)} textAnchor="middle" fontSize={fs}>You</text>
    </svg>
  );
}
