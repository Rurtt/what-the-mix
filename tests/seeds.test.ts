import { test, expect } from "vitest";
import { SEEDS } from "@/config/seeds";
import { canonicalSlug } from "@/lib/ai/slug";
import { parseInvention } from "@/lib/ai/validate";
test("ordered, valid and unique seeds", () => {
  const known = new Set(["fire", "water", "stone", "spark"]),
    seen = new Set();
  for (const [a, b, name, emoji] of SEEDS) {
    expect(known.has(a) && known.has(b), name).toBe(true);
    expect(parseInvention(JSON.stringify({ name, emoji })), name).toBeTruthy();
    const pair = [a, b].sort().join("/");
    expect(seen.has(pair), pair).toBe(false);
    seen.add(pair);
    known.add(canonicalSlug(name));
  }
  expect(known.size).toBeGreaterThanOrEqual(64);
});
