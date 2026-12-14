// Optional preferences only. Guest keys must always be persisted.
type Preference = "playing" | "muted" | "dailySound";
const fallback = new Map<Preference, string | null>();

export function preference(key: Preference) {
  if (fallback.has(key)) return fallback.get(key);
  try {
    return localStorage.getItem(key);
  } catch {
    return undefined;
  }
}

export function savePreference(key: Preference, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
    fallback.delete(key);
  } catch {
    fallback.set(key, value);
  }
}
