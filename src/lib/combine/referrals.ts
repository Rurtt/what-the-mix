import { sql } from "drizzle-orm";
import { rows, type Tx } from "../db/client";
import { bangkokDay } from "../time";

// Called inside the successful recipe transaction. A capped friend is consumed too.
export async function rewardInvite(tx: Tx, friend: number, now: Date) {
  const [invite] = await rows<{ invited_by: number }>(
    tx,
    sql`update players set invite_processed=true
where id=${friend} and invited_by is not null and invited_by<>id and not invite_processed
returning invited_by`,
  );
  if (!invite) return;
  const id = invite.invited_by;
  const credited = await rows(
    tx,
    sql`insert into referral_days(player_id,day,credited)
values (${id},${bangkokDay(now)},1)
on conflict(player_id,day) do update set credited=referral_days.credited+1
where referral_days.credited<5 returning player_id`,
  );
  if (credited.length)
    await tx.execute(
      sql`update players set bonus_balance=bonus_balance+5 where id=${id}`,
    );
}
