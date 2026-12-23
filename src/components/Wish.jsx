import { useEffect, useState } from "react";
import { post, del } from "../api.js";

export default function Wish({ id, saved, primary }) {
  const [on, setOn] = useState(!!saved);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  useEffect(() => setOn(!!saved), [id, saved]);
  const flip = async () => {
    setBusy(true);
    setMsg(null);
    try { await (on ? del : post)(`/saved/${id}`); setOn(!on); }
    catch (e) { setMsg(e.status === 402 ? "Free plan save limit reached — see Premium." : e.message); }
    finally { setBusy(false); }
  };
  return (
    <>
      <button className={primary ? "primary" : ""} aria-pressed={on} disabled={busy} onClick={flip}>{on ? "♥ In wishlist" : "♡ Add to wishlist"}</button>
      {msg && <span className="muted">{msg}</span>}
    </>
  );
}
