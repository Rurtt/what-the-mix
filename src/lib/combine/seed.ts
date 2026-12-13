import { SEEDS } from "@/config/seeds";
import { starters, type Db } from "../db/client";
import { elements } from "../db/schema";
import { saveRecipe } from "./combine";
export async function seedDatabase(db: Db) {
  await starters(db);
  const known = new Map(
    (await db.select().from(elements)).map((e) => [e.slug, e]),
  );
  for (const [a, b, name, emoji] of SEEDS) {
    const { element } = await saveRecipe(db, known.get(a)!, known.get(b)!, {
      name,
      emoji,
    });
    known.set(element.slug, element);
  }
}
