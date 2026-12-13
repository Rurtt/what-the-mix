import { sql } from "drizzle-orm";
import { rows, type Db } from "../db/client";
import { resolveRecipe } from "../combine/combine";
import { currentPick } from "../daily/ingredient";
import { bangkokDay } from "../time";
import type { Inventor } from "./types";
export async function warmPairs(
  db: Db,
  day: Date,
  daily: boolean,
  limit: number,
) {
  const pick = daily ? await currentPick(db, bangkokDay(day)) : null;
  if (daily && !pick) return [];
  const filter = pick
    ? sql`and ((a.id=${pick.id} and (b.is_start or b.id=a.id)) or (b.id=${pick.id} and a.is_start))`
    : sql``;
  return rows<{ a: number; b: number; left_name: string; right_name: string }>(
    db,
    sql`select a.id a,b.id b,a.name left_name,b.name right_name from elements a join elements b on a.id<=b.id left join recipes r on r.a_id=a.id and r.b_id=b.id where r.id is null ${filter} order by a.depth+b.depth,a.id,b.id limit ${limit}`,
  );
}
export async function warmDaily(db: Db, now: Date, invent: Inventor) {
  const results = [];
  for (const { a, b } of await warmPairs(db, now, true, 5))
    results.push(await resolveRecipe(db, { invent, now: () => now }, a, b));
  return results;
}
