export default function Tags({ tags = [], only }) {
  const list = only ? tags.filter((t) => only.includes(t.kind)) : tags;
  return <span className="tags">{list.map((t, i) => <span key={i} className={`tag ${t.kind}`}>{t.label}</span>)}</span>;
}
export const LEVEL_NAME = { bachelor: "Bachelor's", master: "Master's", phd: "PhD", research: "Research", short_course: "Short course", other: "Other" };
export const GAP_LABEL = { requirements: "No requirements", english: "No English requirement", gpa: "No grade requirement", deadline: "No deadline", tuition: "No fee or funding amount", duration: "No duration", language: "No language of teaching", delivery: "No study format", outline: "No programme outline", verified: "Not verified" };
