import { test, expect } from "vitest";
import { db, later } from "./helpers/game";
import { play, eligible } from "./helpers/play";
import { InventError } from "@/lib/ai/types";
import { discoveryUses, itemUses } from "@/lib/uses";

const other = async () => ({ name: "Other", emoji: "🐝" });
const count = async (id: number) =>
  (await discoveryUses(db, 2)).find((u) => u.id === id)?.count ?? 0;

test("only another player's first mix counts", async () => {
  await eligible();
  await play(91, 1, 2, other); // the discoverer's own mix
  expect(await count(91)).toBe(0);
  await play(91, 1, 1, other);
  expect(await count(91)).toBe(1);
  await play(1, 91, 1, other, undefined, () => later); // repeat, reversed
  expect(await count(91)).toBe(1);
  expect(await itemUses(db, 91)).toBe(1);
  expect(await discoveryUses(db, 1)).toEqual([]);
});
test("same item twice is one use, two discoveries get one each", async () => {
  await eligible();
  await play(91, 91, 1, other);
  expect(await count(91)).toBe(1);
  await play(91, 92, 1, other);
  expect(await count(91)).toBe(2);
  expect(await count(92)).toBe(1);
  expect(await discoveryUses(db, 2)).toEqual([
    { id: 92, name: "Ice", emoji: "🧊", count: 1 },
    { id: 91, name: "Dragon", emoji: "🐉", count: 2 },
  ]);
  expect(await itemUses(db, 91)).toBe(2);
  expect(await itemUses(db, 93)).toBe(0);
});
test("a refunded mix is not a use", async () => {
  await eligible();
  const r = await play(91, 1, 1, async () => {
    throw new InventError();
  });
  expect(r.ok).toBe(false);
  expect(await count(91)).toBe(0);
});
