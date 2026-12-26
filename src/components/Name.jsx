export default function Name({ title, english }) {
  if (!english || english.toLowerCase() === title?.toLowerCase()) return title;
  return <>{english}<span className="muted" style={{ display: "block", fontSize: "0.85rem", fontWeight: 400 }} title="English title translated by AI">{title}</span></>;
}
