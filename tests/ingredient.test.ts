import { test, expect } from "vitest";
import { sql } from "drizzle-orm";
import { db, now, balance, tomorrow } from "./helpers/game";
import { play, eligible, steam } from "./helpers/play";
import { getDailyIngredient as draw } from "@/lib/daily/ingredient";
import { book, jobs, splits } from "@/lib/db/schema";
import { getBalance } from "@/lib/combine/quota";
test("no starters, first discovery then any depth, persistent, rotates", async () => {
  expect((await draw(db, now)).globalIngredient).toBeNull();
  await play(1, 2, 1, async () => ({ name: "Cloud", emoji: "☁️" }));
  expect((await draw(db, now)).globalIngredient?.depth).toBe(1);
  await eligible();
  const picks = await Promise.all([
    draw(db, tomorrow, () => 0),
    draw(db, tomorrow, () => 0.99),
  ]);
  expect(picks[0]).toEqual(picks[1]);
  expect(picks[0].globalIngredient?.depth).toBe(9);
  expect(picks[0].expiresAt).toBe("2026-12-15T17:00:00.000Z");
});
async function loan() {
  await eligible();
  await db.execute(
    sql`delete from player_elements where player_id=1 and element_id=91`,
  );
  await draw(db, now, () => 0);
}
const owns = async (id: number) =>
  (
    await db
      .select()
      .from(book)
      .where(sql`player_id=1 and element_id=${id}`)
  ).length;
test.each([
  [92, 91],
  [91, 91],
])("loan %i %i counts both slots", async (a, b) => {
  await loan();
  await balance();
  expect(await owns(91)).toBe(0);
  expect(await db.select().from(jobs)).toHaveLength(0);
  expect(await play(a, b)).toMatchObject({ ok: true });
  expect(await db.select().from(splits)).toMatchObject([
    {
      borrowed_a: true,
      borrowed_b: a === 91,
      team_satang: 16,
      a_satang: 1,
      b_satang: 1,
      result_satang: 2,
    },
  ]);
});
test("self return stays loan, recipe unlock and repeat across midnight", async () => {
  await loan();
  await balance(0, 3);
  const dragon = async () => ({ name: "Dragon", emoji: "🐉" });
  await play(91, 91, 1, dragon);
  expect(await owns(91)).toBe(0);
  await play(1, 2, 1, dragon);
  expect(await owns(91)).toBe(1);
  const t = () => tomorrow;
  expect(await play(91, 91, 1, steam, undefined, t)).toMatchObject({
    charged: false,
  });
  expect(await db.select().from(splits)).toMatchObject([
    { team_satang: 18, result_satang: 0, a_satang: 1, b_satang: 1 },
    { result_satang: 2 },
  ]);
});
test("free repeat and expired loan rejection, permanent result survives", async () => {
  await loan();
  await play(91, 92);
  expect(await play(91, 92)).toMatchObject({ charged: false });
  expect(await play(91, 92, 1, steam, undefined, () => tomorrow)).toMatchObject(
    { code: "NOT_OWNED" },
  );
  expect(await owns(93)).toBe(1);
  expect((await getBalance(db, 1, now)).freeLeft).toBe(14);
  expect(await db.select().from(splits)).toHaveLength(0);
});
test("midnight does not move pack charges or refunds", async () => {
  await loan();
  await balance(0, 2);
  let time = now;
  await play(
    91,
    92,
    1,
    async () => {
      time = tomorrow;
      return { name: "Storm", emoji: "🌩️" };
    },
    undefined,
    () => time,
  );
  expect(await db.select().from(splits)).toMatchObject([
    { team_satang: 18, day: "2026-12-14", borrowed_a: true },
  ]);
  time = now;
  await play(
    91,
    2,
    1,
    async () => {
      time = tomorrow;
      throw Error();
    },
    undefined,
    () => time,
  );
  expect(await getBalance(db, 1, tomorrow)).toEqual({ freeLeft: 15, pack: 1, accountKind: "guest" });
});
