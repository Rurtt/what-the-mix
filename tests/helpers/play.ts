import { db, now } from "./game";
import { combine } from "@/lib/combine/combine";
import { type HolderReader } from "@/lib/combine/rewards";
import type { Inventor } from "@/lib/ai/types";
import { sql } from "drizzle-orm";
export const steam = async () => ({ name: "Steam", emoji: "💨" });
export const holder: HolderReader = async (ids) => ({
  block: 42n,
  wallets: new Map(ids.map((id) => [id, "W" + id])),
});
export function play(
  aId = 1,
  bId = 2,
  playerId = 1,
  invent: Inventor = steam,
  holders = holder,
  clock = () => now,
) {
  return combine(
    db,
    { invent, holders, now: clock },
    { aId, bId, playerId, allowPack: true },
  );
}
export async function eligible() {
  await db.execute(
    sql`insert into elements(id,name,slug,emoji,depth,token_id,discovered_by,discovered_at) values (91,'Dragon','dragon','🐉',9,91,2,now()),(92,'Ice','ice','🧊',3,92,2,now()),(93,'Steam','steam','💨',4,93,2,now())`,
  );
  await db.execute(
    sql`insert into player_elements(player_id,element_id) values(1,91),(1,92),(2,91),(2,92)`,
  );
}
