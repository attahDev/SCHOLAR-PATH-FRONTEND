import { useState } from "react";
import { get, post, del } from "../api.js";
import { ErrorBox, titleCase } from "./ui.jsx";

const OK = ["application/pdf", "image/png", "image/jpeg"];
const MAX = 5 * 1024 * 1024;

export default function Documents({ docs, reload }) {
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState(null);

  const send = async (type, file) => {
    setError(null);
    if (!OK.includes(file.type)) { setError(new Error("Upload a PDF, PNG or JPEG file")); return; }
    if (file.size > MAX) { setError(new Error("Files must be under 5 MB")); return; }
    setBusy(type);
    try {
      const s = await post("/profile/documents/upload-url", { type, contentType: file.type, size: file.size });
      let r;
      try { r = await fetch(s.url, { method: "PUT", headers: s.headers, body: file }); }
      catch { throw new Error("The upload didn't go through. Check your connection and try again."); }
      if (!r.ok) throw new Error("The upload was rejected. Try again.");
      await post("/profile/documents", { type, storageRef: s.key });
      await reload();
    } catch (e) { setError(e); }
    finally { setBusy(null); }
  };

  const open = async (type) => {
    setError(null);
    try { window.open((await get(`/profile/documents/${type}/download-url`)).url, "_blank", "noopener"); }
    catch (e) { setError(e); }
  };

  const drop = async (type) => {
    if (!window.confirm(`Remove your ${titleCase(type).toLowerCase()}?`)) return;
    setError(null); setBusy(type);
    try { await del(`/profile/documents/${type}`); await reload(); }
    catch (e) { setError(e); }
    finally { setBusy(null); }
  };

  return (
    <div className="card"><h2>Documents</h2>
      <ErrorBox error={error} />
      <p className="muted">PDF, PNG or JPEG, up to 5 MB each.</p>
      <div className="scroll"><table><tbody>
        {docs.map((d) => (
          <tr key={d.type}>
            <td>{titleCase(d.type)}</td>
            <td>{titleCase(d.status)}</td>
            <td>
              <div className="row">
                <label className="btn" style={{ cursor: "pointer" }}>{busy === d.type ? "Working…" : d.status === "uploaded" ? "Replace" : "Upload"}
                  <input type="file" hidden accept=".pdf,.png,.jpg,.jpeg" disabled={busy === d.type}
                    onChange={(e) => { const f = e.target.files[0]; e.target.value = ""; if (f) send(d.type, f); }} />
                </label>
                {d.status === "uploaded" && <button disabled={busy === d.type} onClick={() => open(d.type)}>View</button>}
                {d.status === "uploaded" && <button className="link" disabled={busy === d.type} onClick={() => drop(d.type)}>Remove</button>}
              </div>
            </td>
          </tr>
        ))}
      </tbody></table></div>
    </div>
  );
}
