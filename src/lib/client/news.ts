import type { Use } from "../uses";

export type Seen = Record<string, number>;

export function newsLine(uses: Use[], seen: Seen): string | null {
  let top: Use | undefined;
  let highest = 0,
    total = 0,
    changed = 0;
  for (const item of uses) {
    const delta = item.count - (seen[item.id] ?? 0);
    if (delta <= 0) continue;
    changed++;
    total += delta;
    // Input is newest first. Keep the first winner on ties.
    if (delta > highest) {
      top = item;
      highest = delta;
    }
  }
  if (!top) return null;
  const name = `${top.emoji} ${top.name}`;
  if (changed > 1)
    return `${name} and ${changed - 1} more of your discoveries were used ${total} times by other players.`;
  return total === 1
    ? `${name} was used in 1 new mix by another player.`
    : `${name} was used in ${total} new mixes by other players.`;
}

export function loadSeen(wallet: string): Seen {
  try {
    const seen = JSON.parse(localStorage.getItem("uses:" + wallet) ?? "{}");
    if (!seen || typeof seen !== "object" || Array.isArray(seen)) return {};
    return Object.values(seen).every(
      (n) => typeof n === "number" && Number.isSafeInteger(n) && n >= 0,
    )
      ? seen
      : {};
  } catch {
    return {};
  }
}

export function saveSeen(wallet: string, uses: Use[]): void {
  try {
    const seen = Object.fromEntries(uses.map(({ id, count }) => [id, count]));
    localStorage.setItem("uses:" + wallet, JSON.stringify(seen));
  } catch {
    // Private browsing or full storage can repeat news on the next visit.
  }
}
