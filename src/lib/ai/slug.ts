export function canonicalSlug(name: string) {
  const key = name
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, "")
    .trim()
    .replace(/[ -]+/g, "-")
    .replace(/^-|-$/g, "");
  return key.replace(/[a-z]+$/, (w) =>
    w.endsWith("ies") && w.length > 3
      ? w.slice(0, -3) + "y"
      : /(ches|shes|xes|oes)$/.test(w)
        ? w.slice(0, -2)
        : w.length > 1 && !/(ss|us|is)$/.test(w)
          ? w.replace(/s$/, "")
          : w,
  );
}
