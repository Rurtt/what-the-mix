import { bangkokDay } from "@/lib/time";
import { owned } from "@/lib/chain/foil";
import { selectedMint, discoveryScope } from "@/lib/chain/scope";
import { sql, eq } from "drizzle-orm";
import { getDb, rows } from "@/lib/db/client";
import { players, book, elements, splits } from "@/lib/db/schema";
import { requirePlayer } from "@/lib/auth/session";
import { getBalance } from "@/lib/combine/quota";
import { view } from "@/lib/combine/combine";
import { getDailyIngredient } from "@/lib/daily/ingredient";
import { discoveryUses } from "@/lib/uses";
export async function GET() {
  const now = new Date();
  const id = await requirePlayer().catch(() => null);
  if (!id) return Response.json(null, { status: 401 });
  const db = await getDb();
  const [p] = await db.select().from(players).where(eq(players.id, id));
  if (!p) return Response.json(null, { status: 401 });
  const items = await db
    .select({ item: elements })
    .from(book)
    .innerJoin(elements, eq(elements.id, book.element_id))
    .where(eq(book.player_id, id))
    .orderBy(sql`is_start asc, earned_at desc, elements.id asc`);
  const [earn] = await rows<{ total: number }>(
    db,
    sql`select coalesce(sum((case when a_wallet=${p.wallet} then a_satang else 0 end)+(case when b_wallet=${p.wallet} then b_satang else 0 end)+(case when result_wallet=${p.wallet} then result_satang else 0 end)),0)::int as total from pack_splits`,
  );
  const [receipt] = await db
    .select({
      a: splits.a_satang,
      b: splits.b_satang,
      result: splits.result_satang,
      team: splits.team_satang,
    })
    .from(splits)
    .where(eq(splits.player_id, id))
    .orderBy(sql`created_at desc`)
    .limit(1);
  const [daily, uses] = await Promise.all([
    getDailyIngredient(db, now),
    discoveryUses(db, id),
  ]);
  return Response.json({
    ...daily,
    uses,
    badge: p.badge_id
      ? await owned(db, id, p.badge_id)
          .then((j) => ({ name: j.name, foil: !!j.signature }))
          .catch(() => null)
      : null,
    checkout: p.account_kind === "google" && process.env.ENABLE_USDT === "true",
    proofs: discoveryScope()
      ? await rows(
          db,
          sql`select e.id,e.name from elements e join mint_jobs j on j.element_id=e.id join player_elements b on b.element_id=e.id where b.player_id=${id} and j.scope=${discoveryScope()} and j.status='done'`,
        )
      : [],
    mint: (
      await rows<{ id: number; name: string }>(
        db,
        sql`select e.id,e.name from elements e join mint_jobs j on j.element_id=e.id where e.discovered_by=${id} order by (e.id=${selectedMint()}) desc nulls last,(j.scope=${discoveryScope()}) desc nulls last,(j.status='done') desc,e.discovered_at desc limit 1`,
      )
    )[0],
    inviteCode: p.invite_code,
    bonus: p.bonus_balance,
    creditedToday:
      (
        await rows<{ credited: number }>(
          db,
          sql`select credited from referral_days where player_id=${id} and day=${bangkokDay(now)}`,
        )
      )[0]?.credited ?? 0,
    paid: p.paid_balance,
    handle: p.handle,
    showName: p.show_name,
    wallet: p.wallet,
    ...(await getBalance(db, id, now)),
    simulatedEarningsSatang: earn.total,
    receipt,
    book: items.map((r) => view(r.item)),
  });
}
