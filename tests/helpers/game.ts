import { beforeAll, beforeEach } from "vitest";
import { createTestDb } from "./db";
import { starters, type Db } from "@/lib/db/client";
import { sql } from "drizzle-orm";
import { GAME } from "@/config/game";
export let db: Db;
export const now = new Date("2026-12-14T16:59:59Z"),
  tomorrow = new Date(+now + 1000),
  later = new Date(+now + 61000);
beforeAll(async () => {
  db = await createTestDb();
});
beforeEach(async () => {
  await db.execute(
    sql`truncate players,recipes,global_ingredients,ai_usage,mint_usage,locks restart identity cascade`,
  );
  await starters(db);
  await db.execute(
    sql`insert into players(wallet,handle) values('alice','Alice'),('bob','Bob')`,
  );
  await db.execute(
    sql`insert into player_elements(player_id,element_id) select p.id,e.id from players p cross join elements e`,
  );
});
export async function balance(left = 0, pack = 1) {
  await db.execute(
    sql`insert into daily_usage(player_id,day,free_used) values(1,'2026-12-14',${GAME.FREE_GUEST - left})`,
  );
  await db.execute(sql`update players set pack_balance=${pack} where id=1`);
}
