import { test, expect } from "vitest";
import { steps, credit } from "@/lib/chain/pack";
import { db, now } from "./helpers/game";
import { reserveCombine, refundCombine } from "@/lib/combine/quota";
import { sql } from "drizzle-orm";
test("only reset insufficient nonzero allowances", () => {
  expect(steps(1n, 2n)).toEqual([0n, 2n]);
  expect(steps(0n, 2n)).toEqual([2n]);
  expect(steps(2n, 2n)).toEqual([]);
});
test("single credit, paid debit and refund", async () => {
  await db.execute(
    sql`insert into orders(id,player_id,scope,amount) values ('abc',1,'test','1')`,
  );
  expect(await credit(db, 1, "abc", "test", "1", "hash", 0)).toBe(true);
  expect(await credit(db, 1, "abc", "test", "1", "hash", 0)).toBe(false);
  const r = await reserveCombine(db, 1, now, false, true);
  expect(r?.source).toBe("paid");
  const balance = async () =>
    (await db.execute(sql`select paid_balance from players where id=1`)).rows[0]
      .paid_balance;
  expect(await balance()).toBe(99);
  await refundCombine(db, 1, r!);
  expect(await balance()).toBe(100);
});
