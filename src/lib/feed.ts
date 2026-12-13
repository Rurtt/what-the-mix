import { sql } from "drizzle-orm";
import { rows, type Db } from "./db/client";
export async function feed(db: Db) {
  const items = await rows<{
    elementId: number;
    name: string;
    emoji: string;
    handle: string;
    at: string;
  }>(
    db,
    sql`select e.id as "elementId",name,emoji,handle,discovered_at as at from elements e join players p on e.discovered_by=p.id where not is_start order by discovered_at desc,e.id desc limit 20`,
  );
  const [totals] = await rows<{ players: number; items: number; nfts: number }>(
    db,
    sql`select (select count(*)::int from players) players,count(discovered_by)::int items,count(token_id)::int nfts from elements where not is_start`,
  );
  return { items, totals };
}
export type Stream = Awaited<ReturnType<typeof feed>>;
