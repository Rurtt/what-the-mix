import { sql } from "drizzle-orm";
import { rows, type Db } from "./db/client";
import { publicHandle } from "./names";

export type ItemDetail = {
  id: number;
  emoji: string;
  name: string;
  handle: string | null;
  mine: boolean;
  /** The viewer discovered it as a guest: the NFT waits until they sign in with Google. */
  claim: boolean;
  craft_count: number;
  a: string;
  b: string;
  hidden: boolean;
  tx_hash: string | null;
};

export async function itemDetail(
  db: Db,
  slug: string,
  playerId: number,
  day: string,
  dailyId: number,
): Promise<ItemDetail | undefined> {
  const [item] = await rows<ItemDetail>(
    db,
    sql`
    select e.id,e.emoji,e.name,${publicHandle} as handle,
      e.discovered_by=${playerId} as mine,
      (e.discovered_by=${playerId} and players.account_kind='guest') as claim,e.craft_count,a.name a,b.name b,
      (e.discovery_day=${day} and ${dailyId} in (r.a_id,r.b_id) and s.recipe_id is null) hidden,
      j.tx_hash
    from elements e join players on players.id=e.discovered_by
    join recipes r on r.id=e.discovery_recipe_id
    join elements a on a.id=r.a_id join elements b on b.id=r.b_id
    left join player_recipes s on s.recipe_id=r.id and s.player_id=${playerId}
    left join mint_jobs j on j.element_id=e.id and j.status='done'
    where e.slug=${slug}`,
  );
  return item;
}
