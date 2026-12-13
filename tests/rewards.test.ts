import { test, expect } from "vitest";
import { db, now, balance } from "./helpers/game";
import { play, eligible, holder } from "./helpers/play";
import { splits } from "@/lib/db/schema";
import { getBalance } from "@/lib/combine/quota";
import { sql } from "drizzle-orm";
const ledger = () => db.select().from(splits);
test("paid 16/1/1/2, same input twice, future transfers only", async () => {
  await eligible();
  await balance(0, 2);
  await play(92, 91);
  await play(91, 91, 1, undefined, async (ids) => {
    const record = await holder(ids);
    record.wallets.set(91, "New");
    return record;
  });
  expect(await ledger()).toMatchObject([
    {
      team_satang: 16,
      a_wallet: "w91",
      a_satang: 1,
      b_satang: 1,
      result_satang: 2,
      snapshot_block: 42n,
    },
    { team_satang: 16, a_wallet: "new", b_wallet: "new", result_wallet: "w93" },
  ]);
});
test("self, starters, shallow and unminted return to team", async () => {
  await eligible();
  await balance(0, 2);
  await db.execute(sql`update elements set depth=2 where id=92`);
  await play(
    91,
    92,
    1,
    async () => ({ name: "Rain", emoji: "🌧️" }),
    async () => ({ block: 1n, wallets: new Map([[91, "ALICE"]]) }),
  );
  await play(1, 2, 1, async () => ({ name: "Cloud", emoji: "☁️" }));
  expect(await ledger()).toMatchObject([
    { team_satang: 20 },
    { team_satang: 20 },
  ]);
});
test("two funded duplicates settle once", async () => {
  await balance(0, 2);
  await Promise.all([play(), play()]);
  expect(await ledger()).toHaveLength(1);
  expect((await getBalance(db, 1, now)).pack).toBe(1);
});
test("unknown holder refunds", async () => {
  await eligible();
  await balance();
  expect(
    await play(91, 92, 1, undefined, async () => {
      throw Error();
    }),
  ).toMatchObject({ code: "OWNER_UNAVAILABLE" });
  expect(await ledger()).toHaveLength(0);
  expect((await getBalance(db, 1, now)).pack).toBe(1);
});
