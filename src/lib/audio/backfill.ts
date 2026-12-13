import { sql, eq } from "drizzle-orm";
import type { Tx } from "../db/client";
import { elements, recipes } from "../db/schema";
import { makeSoundRecipe } from "./recipe";
export async function backfill(tx: Tx) {
  const missing = await tx
    .select()
    .from(elements)
    .where(sql`sound_recipe is null`);
  if (!missing.length) return;
  const items = new Map(
    (await tx.select().from(elements)).map((e) => [e.id, e]),
  );
  for (const e of missing) {
    const [p] = await tx
      .select()
      .from(recipes)
      .where(eq(recipes.result_id, e.id))
      .orderBy(recipes.id)
      .limit(1);
    const sound = makeSoundRecipe(
      e,
      p ? [items.get(p.a_id)!, items.get(p.b_id)!] : [],
    );
    await tx
      .update(elements)
      .set({ sound_recipe: sound })
      .where(sql`id=${e.id} and sound_recipe is null`);
  }
}
