import { sql, eq } from "drizzle-orm";
import { rows, type Db } from "./db/client";
import { players } from "./db/schema";
import { discoveryUses } from "./uses";
import { getMintStatus } from "./chain/mintQueue";
import { discoveryScope } from "./chain/scope";

export type NftStat = {
  id: number;
  slug: string;
  name: string;
  emoji: string;
  foundAt: Date | null;
  mine: boolean;
  uses: number;
  earned: number;
  mint: { status: string; txHash?: string } | null;
};
export type PlayerStats = {
  nfts: number;
  uses: number;
  earned: number;
  items: number;
  list: NftStat[];
};

// Satang paid to this wallet across all pack splits (same total as /api/me).
export async function walletEarnings(db: Db, wallet: string): Promise<number> {
  const [r] = await rows<{ total: number }>(
    db,
    sql`select coalesce(sum((case when a_wallet=${wallet} then a_satang else 0 end)+(case when b_wallet=${wallet} then b_satang else 0 end)+(case when result_wallet=${wallet} then result_satang else 0 end)),0)::int as total from pack_splits`,
  );
  return r.total;
}

type Row = {
  id: number;
  slug: string;
  name: string;
  emoji: string;
  found_at: string | Date | null;
  mine: boolean;
  earned: number;
};

export async function playerStats(
  db: Db,
  playerId: number,
): Promise<PlayerStats> {
  const [p] = await db
    .select({ wallet: players.wallet })
    .from(players)
    .where(eq(players.id, playerId));
  const wallet = p?.wallet ?? "";
  // Per item: satang paid to my wallet through the slot that item filled.
  const list = await rows<Row>(
    db,
    sql`
    with paid as (
      select e.id, sum(
        (case when r.a_id=e.id and s.a_wallet=${wallet} then s.a_satang else 0 end)
       +(case when r.b_id=e.id and s.b_wallet=${wallet} then s.b_satang else 0 end)
       +(case when r.result_id=e.id and s.result_wallet=${wallet} then s.result_satang else 0 end))::int as earned
      from pack_splits s join recipes r on r.id=s.recipe_id
      join elements e on e.id in (r.a_id,r.b_id,r.result_id)
      group by e.id)
    select e.id,e.slug,e.name,e.emoji,e.discovered_at as found_at,
      coalesce(e.discovered_by=${playerId},false) as mine,
      coalesce(paid.earned,0)::int as earned
    from elements e left join paid on paid.id=e.id
    where e.discovered_by=${playerId} or paid.earned>0
    order by e.discovered_at desc nulls last,e.id desc`,
  );
  const [uses, earned, [{ items }]] = await Promise.all([
    discoveryUses(db, playerId),
    walletEarnings(db, wallet),
    rows<{ items: number }>(
      db,
      sql`select count(*)::int as items from player_elements where player_id=${playerId}`,
    ),
  ]);
  const useOf = new Map(uses.map((u) => [u.id, u.count]));
  // Same scope rule as /api/mint: a job on another contract is not a mint here.
  const scope = discoveryScope();
  const stats = await Promise.all(
    list.map(async (r) => {
      const found = await getMintStatus(db, r.id, scope);
      const m = found?.status === "inactive" ? null : found;
      return {
        id: r.id,
        slug: r.slug,
        name: r.name,
        emoji: r.emoji,
        foundAt: r.found_at ? new Date(r.found_at) : null,
        mine: r.mine,
        uses: r.mine ? (useOf.get(r.id) ?? 0) : 0,
        earned: r.earned,
        mint: m ? { status: m.status, txHash: m.txHash } : null,
      };
    }),
  );
  return {
    nfts: stats.filter((n) => n.mine).length,
    uses: stats.reduce((t, n) => t + n.uses, 0),
    earned,
    items,
    list: stats,
  };
}
