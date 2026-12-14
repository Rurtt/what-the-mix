import { eq, sql } from "drizzle-orm";
import type { Db } from "./db/client";
import { players } from "./db/schema";

export const publicHandle = sql<
  string | null
>`case when ${players.show_name} then ${players.handle} end`;

export async function setShowName(db: Db, playerId: number, show: boolean) {
  await db
    .update(players)
    .set({ show_name: show })
    .where(eq(players.id, playerId));
}
