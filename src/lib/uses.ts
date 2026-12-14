import { sql } from "drizzle-orm";
import { rows, type Db } from "./db/client";

export type Use = { id: number; name: string; emoji: string; count: number };

// One row per player and solved pair, even when both slots match.
const otherUses = sql`
  from elements e
  join recipes r on e.id in (r.a_id, r.b_id)
  join player_recipes s on s.recipe_id=r.id and s.player_id<>e.discovered_by`;

export function discoveryUses(db: Db, playerId: number): Promise<Use[]> {
  return rows<Use>(
    db,
    sql`
    select e.id,e.name,e.emoji,count(*)::int as count
    ${otherUses}
    where e.discovered_by=${playerId}
    group by e.id
    order by e.discovered_at desc,e.id desc`,
  );
}

export async function itemUses(db: Db, elementId: number): Promise<number> {
  const [result] = await rows<{ count: number }>(
    db,
    sql`
    select count(*)::int as count ${otherUses} where e.id=${elementId}`,
  );
  return result.count;
}
