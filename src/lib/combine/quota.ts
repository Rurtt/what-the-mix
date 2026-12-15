import { sql, type SQL } from "drizzle-orm";
import { GAME } from "@/config/game";
import { bangkokDay } from "../time";
import { rows, type Db, type Tx } from "../db/client";
import { reservations } from "../db/schema";
export type AccountKind = "guest" | "google";
const freeLimit = (player: SQL) =>
  sql`(select case when account_kind='google' then ${GAME.FREE_GOOGLE}::int else ${GAME.FREE_GUEST}::int end from players where id=${player})`;
export type Reservation = {
  id: string;
  source: "free" | "pack" | "paid" | "bonus";
  day: string;
};
export async function checkRate(db: Db, id: number, now: Date) {
  const sec = Math.floor(+now / 1000);
  return !!(
    await rows(
      db,
      sql`update players set rate_count=case when rate_second=${sec} then rate_count+1 else 1 end, rate_second=${sec}
where id=${id} and (rate_second is distinct from ${sec} or rate_count<${GAME.COMBINES_PER_SECOND}) returning id`,
    )
  ).length;
}
async function restore(db: Db, id: number, condition: SQL) {
  return db.transaction(async (tx) => {
    const pending = await rows<Reservation>(
      tx,
      sql`update combine_reservations set status='refunded' where player_id=${id} and status='pending' and ${condition} returning id,source,day::text`,
    );
    for (const r of pending)
      await tx.execute(
        r.source === "bonus"
          ? sql`update players set bonus_balance=bonus_balance+1 where id=${id}`
          : r.source === "paid"
            ? sql`update players set paid_balance=paid_balance+1 where id=${id}`
            : r.source === "pack"
              ? sql`update players set pack_balance=pack_balance+1 where id=${id}`
              : sql`update daily_usage set free_used=free_used-1 where player_id=${id} and day=${r.day}`,
      );
  });
}
export function recoverExpired(db: Db, id: number, now: Date) {
  return restore(db, id, sql`expires_at<=${now.toISOString()}`);
}
export function refundCombine(db: Db, id: number, r: Reservation) {
  return restore(db, id, sql`id=${r.id}`);
}
export async function settle(tx: Tx, r: Reservation, now: Date) {
  return !!(
    await rows(
      tx,
      sql`update combine_reservations set status='settled' where id=${r.id} and status='pending' and expires_at>${now.toISOString()} returning id`,
    )
  ).length;
}
export async function reserveCombine(
  db: Db,
  id: number,
  now: Date,
  allowPack = false,
  usePaid = false,
): Promise<Reservation | null> {
  await recoverExpired(db, id, now);
  const day = bangkokDay(now);
  return db.transaction(async (tx) => {
    const free = usePaid
      ? []
      : await rows(
          tx,
          sql`insert into daily_usage(player_id,day,free_used) values(${id},${day},1) on conflict(player_id,day) do update set free_used=daily_usage.free_used+1 where daily_usage.free_used<${freeLimit(sql`${id}`)} returning player_id`,
        );
    const bonus =
      !usePaid &&
      !free.length &&
      (
        await rows(
          tx,
          sql`update players set bonus_balance=bonus_balance-1 where id=${id} and bonus_balance>0 returning id`,
        )
      ).length > 0;
    if (
      !free.length &&
      !bonus &&
      (usePaid
        ? !(
            await rows(
              tx,
              sql`update players set paid_balance=paid_balance-1 where id=${id} and paid_balance>0 returning id`,
            )
          ).length
        : !allowPack ||
          !(
            await rows(
              tx,
              sql`update players set pack_balance=pack_balance-1 where id=${id} and pack_balance>0 returning id`,
            )
          ).length)
    )
      return null;
    const r: Reservation = {
      id: crypto.randomUUID(),
      source: bonus
        ? "bonus"
        : usePaid
          ? "paid"
          : free.length
            ? "free"
            : "pack",
      day,
    };
    await tx.insert(reservations).values({
      ...r,
      player_id: id,
      expires_at: new Date(+now + GAME.RESERVATION_TTL_MS),
    });
    return r;
  });
}
export async function getBalance(db: Db, id: number, now: Date) {
  await recoverExpired(db, id, now);
  return (
    await rows<{ freeLeft: number; pack: number; accountKind: AccountKind }>(
      db,
      sql`select greatest(0,${freeLimit(sql`p.id`)}-coalesce(d.free_used,0))::int as "freeLeft",pack_balance as pack,account_kind as "accountKind" from players p left join daily_usage d on d.player_id=p.id and d.day=${bangkokDay(now)} where p.id=${id}`,
    )
  )[0];
}
