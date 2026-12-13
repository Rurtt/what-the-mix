import { test, expect } from "vitest";
import { db, now, tomorrow } from "./helpers/game";
import { play, eligible } from "./helpers/play";
import { sql } from "drizzle-orm";
import { discoveries } from "@/lib/daily/discoveries";
import { getDailyIngredient } from "@/lib/daily/ingredient";
test("empty, real winners, permanent and loan, unrelated, public redaction until solved", async () => {
  expect((await discoveries(db, 1, now)).count).toBe(0);
  await eligible();
  await getDailyIngredient(db, now, () => 0);
  await db.execute(
    sql`delete from player_elements where player_id=1 and element_id=91`,
  );
  const ice = async () => ({ name: "Ice Dragon", emoji: "🐉" });
  await play(91, 2, 2, ice);
  await play(1, 2, 1, ice);
  await play(91, 91, 1, async () => ({ name: "Twins", emoji: "👯" }));
  await db.execute(
    sql`insert into elements(slug,name,emoji,discovered_at,discovered_by,discovery_day) select 'other'||i,'Other','🐝',now(),1,'2026-12-14' from generate_series(1,25) i`,
  );
  const result = await discoveries(db, 1, now);
  expect(result.count).toBe(2);
  expect(result.items[1]).not.toHaveProperty("partner");
  expect(result.items[0].solved).toBe(true);
  const tick = new Date(+now - 1000);
  await play(2, 91, 1, ice, undefined, () => tick);
  expect((await discoveries(db, 1, now)).items[1].partner?.name).toBe("Water");
  expect((await discoveries(db, 1, tomorrow)).count).toBe(0);
});
