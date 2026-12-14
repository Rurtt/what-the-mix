import { afterEach, test, expect, vi } from "vitest";
import { newsLine, loadSeen, saveSeen } from "@/lib/client/news";
import { muted, setMuted } from "@/lib/audio/playback";

afterEach(() => vi.unstubAllGlobals());

const cat = { id: 7, name: "Lava Cat", emoji: "😼", count: 14 };
const ice = { id: 8, name: "Ice", emoji: "🧊", count: 4 };
const fox = { id: 9, name: "Fox", emoji: "🦊", count: 2 };

test("one item", () => {
  expect(newsLine([cat], {})).toBe(
    "😼 Lava Cat was used in 14 new mixes by other players.",
  );
  expect(newsLine([cat], { 7: 13 })).toBe(
    "😼 Lava Cat was used in 1 new mix by another player.",
  );
});
test("several items name the most used", () => {
  expect(newsLine([ice, cat, fox], {})).toBe(
    "😼 Lava Cat and 2 more of your discoveries were used 20 times by other players.",
  );
  expect(newsLine([ice, cat], { 7: 10 })).toBe(
    // tie at 4 each: the newest discovery comes first in the list
    "🧊 Ice and 1 more of your discoveries were used 8 times by other players.",
  );
});
test("nothing new", () => {
  expect(newsLine([], {})).toBeNull();
  expect(newsLine([cat], { 7: 14 })).toBeNull();
  expect(newsLine([cat], { 7: 20 })).toBeNull();
});

test.each(["{", "null", "[]", "1", '{"7":"1"}', '{"7":-1}', '{"7":1.5}'])(
  "ignores invalid saved counts %s",
  (raw) => {
    vi.stubGlobal("localStorage", { getItem: () => raw });
    expect(loadSeen("A")).toEqual({});
  },
);

test("blocked storage does not break news or audio preferences", () => {
  const blocked = () => {
    throw new Error("blocked");
  };
  vi.stubGlobal("localStorage", { getItem: blocked, setItem: blocked });
  expect(loadSeen("A")).toEqual({});
  expect(() => saveSeen("A", [cat])).not.toThrow();
  setMuted(true);
  expect(muted()).toBe(true);
  setMuted(false);
});

test("counts belong to this browser and wallet", () => {
  const data = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
  });
  saveSeen("A", [cat]);
  expect(data.has("uses:A")).toBe(true);
  expect(loadSeen("A")).toEqual({ 7: 14 });
  expect(loadSeen("B")).toEqual({});
});
