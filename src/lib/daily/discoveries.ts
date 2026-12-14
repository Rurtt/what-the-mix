import { sql, eq } from "drizzle-orm";
import { GAME } from "@/config/game";
import type { Db } from "../db/client";
import { elements, players, recipes, solved } from "../db/schema";
import { view } from "../combine/combine";
import { getDailyIngredient } from "./ingredient";
import { publicHandle } from "../names";
export async function discoveries(db: Db, id: number, now: Date) {
  const { day, globalIngredient } = await getDailyIngredient(db, now);
  const elementId = globalIngredient?.id ?? null;
  const found =
    elementId === null
      ? []
      : await db
          .select({
            win: elements,
            handle: publicHandle,
            a: recipes.a_id,
            b: recipes.b_id,
            done: solved.recipe_id,
            total: sql<number>`count(*) over()::int`,
          })
          .from(elements)
          .innerJoin(recipes, eq(elements.discovery_recipe_id, recipes.id))
          .innerJoin(players, eq(players.id, elements.discovered_by))
          .leftJoin(
            solved,
            sql`player_recipes.player_id=${id} and player_recipes.recipe_id=recipes.id`,
          )
          .where(
            sql`discovery_day=${day} and (a_id=${elementId} or b_id=${elementId})`,
          )
          .orderBy(sql`discovered_at desc,elements.id desc`)
          .limit(GAME.DAILY_DISCOVERY_LIMIT);
  const items = await Promise.all(
    found.map(async ({ win, handle, a, b, done }) => {
      const result = {
        result: view(win),
        handle,
        at: win.discovered_at!.toISOString(),
        solved: !!done,
      };
      if (!done)
        return { ...result } as typeof result & {
          partner?: ReturnType<typeof view>;
        };
      const [partner] = await db
        .select()
        .from(elements)
        .where(eq(elements.id, a === elementId ? b : a));
      return { ...result, partner: view(partner) };
    }),
  );
  return { day, elementId, count: found[0]?.total ?? 0, items };
}
export type Hints = Awaited<ReturnType<typeof discoveries>>;
