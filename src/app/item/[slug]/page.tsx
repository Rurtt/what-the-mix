import { ItemIcon } from "@/components/ItemIcon";
import { itemDetail } from "@/lib/item";
import { itemUses } from "@/lib/uses";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb } from "@/lib/db/client";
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
  const item = await itemDetail(db, slug, player, day, daily?.id ?? 0);
  if (!item) notFound();
  const uses = await itemUses(db, item.id);
  return (
    <main className="detail">
      <span>
        <ItemIcon item={{ slug, emoji: item.emoji }} />
      </span>
      <h1>{item.name}</h1>
      <p>
        {item.claim
          ? "You discovered this. Sign in to claim the NFT."
          : item.mine
            ? "You discovered this"
            : `Discovered by ${item.handle ?? "another player"}`}
      </p>
      <h2>{item.hidden ? daily?.name + " + ?" : item.a + " + " + item.b}</h2>
      <p>Crafted {item.craft_count} times</p>
      {uses > 0 && (
        <p>
          {uses === 1
            ? "Used in 1 new mix by another player"
            : `Used in ${uses} new mixes by other players`}
        </p>
      )}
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
