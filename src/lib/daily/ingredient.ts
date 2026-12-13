import { sql, eq } from "drizzle-orm";
import { bangkokDay } from "../time";
import type { Db } from "../db/client";
import { draws, elements } from "../db/schema";
import { view } from "../combine/combine";
export async function currentPick(db: Db, day: string) {
  const [found] = await db
    .select({ item: elements })
    .from(draws)
    .innerJoin(elements, eq(elements.id, draws.element_id))
    .where(eq(draws.day, day));
  return found ? view(found.item) : null;
}
export async function getDailyIngredient(
  db: Db,
  now: Date,
  random = Math.random,
) {
  const day = bangkokDay(now),
    expiresAt = new Date(
      Date.parse(day + "T00:00:00+07:00") + 86400000,
    ).toISOString();
  let globalIngredient = await currentPick(db, day);
  if (!globalIngredient) {
    const yesterday = bangkokDay(new Date(+now - 86400000));
    const pool = await db
      .select({ id: elements.id })
      .from(elements)
      .where(sql`not is_start and discovered_by is not null`)
      .orderBy(elements.id);
    const prev = await currentPick(db, yesterday);
    const candidates =
      pool.length > 1 ? pool.filter((e) => e.id !== prev?.id) : pool;
    if (candidates.length) {
      const pick = candidates[Math.floor(random() * candidates.length)];
      await db
        .insert(draws)
        .values({ day, element_id: pick.id, chosen_at: now })
        .onConflictDoNothing();
      globalIngredient = await currentPick(db, day);
    }
  }
  return { day, expiresAt, globalIngredient };
}
