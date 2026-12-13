import { test, expect } from "vitest";
import { db, now, tomorrow, later, balance } from "./helpers/game";
import {
  reserveCombine as spend,
  getBalance as read,
  refundCombine as refund,
  checkRate,
  recoverExpired,
  settle,
} from "@/lib/combine/quota";
const take = () => spend(db, 1, now, true);
test("30 before optional pack and reset at midnight", async () => {
  await balance(30);
  for (let i = 0; i < 30; i++) expect((await take())?.source).toBe("free");
  expect(await spend(db, 1, now)).toBeNull();
  expect((await take())?.source).toBe("pack");
  expect(await take()).toBeNull();
  expect(await read(db, 1, tomorrow)).toEqual({ freeLeft: 30, pack: 0 });
});
test.each([0, 1])(
  "last credit race and idempotent source refund %i",
  async (left) => {
    await balance(left, 1 - left);
    const wins = (await Promise.all([take(), take()])).filter(Boolean);
    expect(wins).toHaveLength(1);
    const r = wins[0]!;
    expect(await read(db, 1, now)).toEqual({ freeLeft: 0, pack: 0 });
    expect(await settle(db, r, later)).toBe(false);
    await Promise.all([
      recoverExpired(db, 1, later),
      recoverExpired(db, 1, later),
    ]);
    await refund(db, 1, r);
    expect(await settle(db, r, now)).toBe(false);
    expect(await read(db, 1, now)).toEqual({ freeLeft: left, pack: 1 - left });
    expect((await read(db, 1, later)).freeLeft).toBe(30);
  },
);
test("lost success cannot refund", async () => {
  const r = (await take())!;
  expect(await settle(db, r, tomorrow)).toBe(true);
  await recoverExpired(db, 1, later);
  await refund(db, 1, r);
  expect((await read(db, 1, now)).freeLeft).toBe(29);
});
test("third refused", async () => {
  expect(
    await Promise.all(
      [now, now, now, tomorrow].map((t) => checkRate(db, 1, t)),
    ),
  ).toEqual([true, true, false, true]);
});
