import { expect, test } from "vitest";
import { createTestDb } from "./helpers/db";
import { sql } from "drizzle-orm";
test("unique ordered pair", async () => {
  const db = await createTestDb();
  const q = sql`insert into recipes(a_id,b_id,result_id) values(1,2,3)`;
  await db.execute(q);
  await expect(db.execute(q)).rejects.toThrow();
  await expect(
    db.execute(sql`insert into recipes(a_id,b_id,result_id) values (2,1,3)`),
  ).rejects.toThrow();
  await expect(
    db.execute(
      sql`update elements set discovery_recipe_id=990, discovery_day=current_date`,
    ),
  ).rejects.toThrow();
  await db.execute(
    sql`select expires_at, source, day from combine_reservations where status='pending'`,
  );
});
test("account kind is guest or google", async () => {
  const db = await createTestDb();
  await db.execute(sql`insert into players(wallet,handle) values('g','G')`);
  expect(
    (await db.execute(sql`select account_kind from players where wallet='g'`))
      .rows[0],
  ).toEqual({ account_kind: "guest" });
  await expect(
    db.execute(
      sql`insert into players(wallet,handle,account_kind) values('x','X','admin')`,
    ),
  ).rejects.toThrow();
});
