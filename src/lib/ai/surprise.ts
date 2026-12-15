export function isLazyResult(a: string, b: string, result: string): boolean {
  const normalize = (name: string) =>
    name.toLowerCase().replace(/[^a-z0-9]/g, "");
  const strip = (name: string) =>
    name.replace(/^(?:bigger|big|giant|mega|giga|super|ultra|massive)+/, "");
  const output = normalize(result);
  const core = strip(output);
  return (
    !core ||
    [a, b].some((name) => {
      const parent = normalize(name);
      return output === parent || core === strip(parent);
    })
  );
}
