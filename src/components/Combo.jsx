import { useEffect, useMemo, useRef, useState } from "react";

const rank = (label, q) => {
  const n = label.toLowerCase();
  if (n.startsWith(q)) return 0;
  if (n.split(/[\s,()/-]+/).some((w) => w.startsWith(q))) return 1;
  return n.includes(q) ? 2 : -1;
};

export default function Combo({ value, options, onChange, blank = "Choose…", id }) {
  const [q, setQ] = useState(null);
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const ul = useRef(null);

  const cur = options.find((o) => String(o.value) === String(value));
  const shown = q ?? (cur ? cur.label : "");

  const list = useMemo(() => {
    const t = (q ?? "").trim().toLowerCase();
    if (!t) return [{ value: "", label: blank }, ...options];
    return options.map((o) => ({ o, r: rank(o.label, t) })).filter((x) => x.r >= 0).sort((a, b) => a.r - b.r).map((x) => x.o);
  }, [options, q, blank]);

  useEffect(() => setAt(0), [list]);
  useEffect(() => { ul.current?.children[at]?.scrollIntoView({ block: "nearest" }); }, [at]);

  const pick = (o) => { onChange(o.value); setQ(null); setOpen(false); };

  const key = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setAt((at + 1) % Math.max(list.length, 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setAt((at - 1 + list.length) % Math.max(list.length, 1)); }
    else if (e.key === "Enter" && open && list[at]) { e.preventDefault(); pick(list[at]); }
    else if (e.key === "Escape") { setQ(null); setOpen(false); }
  };

  return (
    <div className="combo">
      <input
        id={id}
        value={shown}
        placeholder={blank}
        onChange={(e) => { setQ(e.target.value); setOpen(true); }}
        onFocus={(e) => { e.target.select(); setOpen(true); }}
        onBlur={() => { setQ(null); setOpen(false); }}
        onKeyDown={key}
        role="combobox"
        aria-expanded={open}
        aria-autocomplete="list"
        autoComplete="off"
      />
      {open && (
        <ul className="opts" role="listbox" ref={ul}>
          {list.length === 0 && <li className="muted">No match</li>}
          {list.map((o, i) => (
            <li key={String(o.value) + o.label} role="option" aria-selected={i === at} className={i === at ? "on" : ""} onMouseDown={(e) => { e.preventDefault(); pick(o); }} onMouseEnter={() => setAt(i)}>
              {o.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
