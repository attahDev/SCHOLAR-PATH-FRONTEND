import { useEffect, useMemo, useRef, useState } from "react";

let cache = null;
const load = () => (cache ??= import("../data/schools.json").then((m) => m.default));

const rank = (name, q) => {
  const n = name.toLowerCase();
  if (n.startsWith(q)) return 0;
  if (n.split(/[\s,()-]+/).some((w) => w.startsWith(q))) return 1;
  return n.includes(q) ? 2 : -1;
};

export default function SchoolInput({ value, country, known, onText, onPick }) {
  const [all, setAll] = useState(null);
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const box = useRef(null);

  useEffect(() => { if (open && !all) load().then(setAll); }, [open, all]);

  const list = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (!all || q.length < 2) return [];
    const hits = [];
    for (const [iso, names] of Object.entries(all)) {
      for (const name of names) {
        const r = rank(name, q);
        if (r >= 0) hits.push({ name, iso, r: r * 2 + (iso === country ? 0 : 1) });
      }
    }
    return hits.sort((a, b) => a.r - b.r || a.name.length - b.name.length).slice(0, 8);
  }, [all, value, country]);

  useEffect(() => setAt(0), [list]);

  const pick = (h) => {
    onPick(h.name, known.includes(h.iso) ? h.iso : null);
    setOpen(false);
  };

  const key = (e) => {
    if (!open || !list.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setAt((at + 1) % list.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setAt((at - 1 + list.length) % list.length); }
    else if (e.key === "Enter") { e.preventDefault(); pick(list[at]); }
    else if (e.key === "Escape") setOpen(false);
  };

  const show = open && list.length > 0;

  return (
    <div className="school" ref={box}>
      <input
        value={value}
        onChange={(e) => { onText(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={key}
        role="combobox"
        aria-expanded={show}
        aria-autocomplete="list"
        autoComplete="off"
        maxLength={200}
      />
      {show && (
        <ul className="opts" role="listbox">
          {list.map((h, i) => (
            <li key={h.iso + h.name} role="option" aria-selected={i === at} className={i === at ? "on" : ""} onMouseDown={(e) => { e.preventDefault(); pick(h); }} onMouseEnter={() => setAt(i)}>
              <span>{h.name}</span><span className="muted">{h.iso}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
