const num = (v) => (v === "" || v == null ? undefined : Number(v));
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== ""));

export function buildRecord(f) {
  const isProgram = f.type === "program";
  const p = clean({
    type: f.type, title: f.title.trim(), degreeLevel: f.degreeLevel, fieldSlug: f.fieldSlug, countryIso2: f.countryIso2,
    applicationUrl: f.applicationUrl.trim() || undefined,
    providerName: !isProgram ? f.providerName.trim() || undefined : undefined,
    source: { url: f.sourceUrl.trim(), type: f.sourceType },
    university: f.school.trim() ? clean({ name: f.school.trim(), countryIso2: f.countryIso2, city: f.city.trim(), website: f.website.trim() }) : undefined,
  });
  if (isProgram) {
    p.program = clean({
      durationMonths: num(f.duration), tuitionAmount: num(f.tuition),
      tuitionCurrency: f.tuition !== "" ? f.tuitionCurrency.toUpperCase() : undefined, tuitionPeriod: f.tuition !== "" ? f.tuitionPeriod : undefined,
      delivery: f.delivery, studyMode: f.studyMode,
    });
  } else {
    p.scholarship = clean({ fundingType: f.funding, amount: num(f.amount), currency: f.amount !== "" ? f.amountCurrency.toUpperCase() : undefined, amountPeriod: f.amount !== "" ? f.amountPeriod : undefined });
  }
  p.requirements = [];
  if (f.gpa !== "") p.requirements.push({ kind: "min_gpa", strictness: "hard", operator: ">=", value: { value: Number(f.gpa), scale: Number(f.gpaScale) } });
  if (f.ielts !== "") p.requirements.push({ kind: "ielts_min", strictness: "hard", value: { overall: Number(f.ielts) } });
  p.deadlines = f.deadlines.filter((d) => d.opensOn || d.closesOn).map((d) => clean({ type: d.type, opensOn: d.opensOn, closesOn: d.closesOn }));
  return p;
}
