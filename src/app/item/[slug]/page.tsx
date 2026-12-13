import { sql } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb, rows } from "@/lib/db/client";
import { requirePlayer } from "@/lib/auth/session";
import { bangkokDay } from "@/lib/time";
import { currentPick } from "@/lib/daily/ingredient";
import { kub } from "@/lib/chain/kub";
export default async function Item({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = await getDb(),
    day = bangkokDay(new Date()),
    daily = await currentPick(db, day);
  const player = await requirePlayer().catch(() => 0);
  const [item] = await rows<{
    emoji: string;
    name: string;
    handle: string;
    craft_count: number;
    a: string;
    b: string;
    hidden: boolean;
    tx_hash: string;
  }>(
    db,
    sql`
select e.emoji,e.name,p.handle,e.craft_count,a.name a,b.name b,
(e.discovery_day=${day} and ${daily?.id ?? 0} in (r.a_id,r.b_id) and s.recipe_id is null) hidden,
j.tx_hash from elements e join players p on p.id=e.discovered_by join recipes r on r.id=e.discovery_recipe_id
join elements a on a.id=r.a_id join elements b on b.id=r.b_id
left join player_recipes s on s.recipe_id=r.id and s.player_id=${player}
left join mint_jobs j on j.element_id=e.id and j.status='done'
where e.slug=${slug}`,
  );
  if (!item) notFound();
  return (
    <main className="detail">
      <span>{item.emoji}</span>
      <h1>{item.name}</h1>
      <p>Discovered by {item.handle}</p>
      <h2>{item.hidden ? daily?.name + " + ?" : item.a + " + " + item.b}</h2>
      <p>Crafted {item.craft_count} times</p>
      {item.tx_hash && (
        <a href={kub.blockExplorers.default.url + "/tx/" + item.tx_hash}>
          View on KUB Scan
        </a>
      )}
      <Link className="primary" href="/">
        Back to board
      </Link>
    </main>
  );
}
