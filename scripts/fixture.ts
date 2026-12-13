import { sql } from "drizzle-orm";
import { embedded } from "../src/lib/db/client";
import { splits } from "../src/lib/db/schema";
import { combine } from "../src/lib/combine/combine";
import { getDailyIngredient } from "../src/lib/daily/ingredient";
import { GAME } from "../src/config/game";
// Always isolated. No getDb(), user input, real player or RPC connection.
export async function demoSpend() {
  const db = await embedded();
  const now = new Date("2026-12-14T05:00:00Z");
  await db.execute(
    sql`insert into players(wallet,handle,pack_balance) values('fixture','Simulation',1),('other','Fixture',0)`,
  );
  await db.execute(
    sql`insert into elements(id,slug,name,emoji,depth,token_id,discovered_by,discovered_at) values (11,'dragon','Dragon','🐉',5,11,2,now()),(12,'ice','Ice','🧊',3,12,2,now()),(13,'ice-dragon','Ice Dragon','🐲',6,13,2,now())`,
  );
  await db.execute(
    sql`insert into player_elements(player_id,element_id) values(1,12)`,
  );
  await db.execute(
    sql`insert into daily_usage(player_id,day,free_used) values(1,'2026-12-14',${GAME.FREE_PER_DAY})`,
  );
  await getDailyIngredient(db, now, () => 0);
  const result = await combine(
    db,
    {
      now: () => now,
      invent: async () => ({ name: "Ice Dragon", emoji: "🐲" }),
      holders: async (ids) => ({
        block: 1n,
        wallets: new Map(ids.map((id) => [id, "fixture-" + id])),
      }),
    },
    { playerId: 1, aId: 12, bId: 11, allowPack: true },
  );
  if (!result.ok) throw Error(result.code);
  return (await db.select().from(splits))[0];
}
