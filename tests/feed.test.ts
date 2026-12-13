import { test, expect } from "vitest";
import { db } from "./helpers/game";
import { sql } from "drizzle-orm";
import { feed } from "@/lib/feed";
test("recent real discoveries only, totals", async () => {
  await db.execute(
    sql`insert into elements(slug,name,emoji,discovered_by,discovered_at) select 'item'||i,'Item '||i,'✨',1,now()+i*interval '1 second' from generate_series(1,23) i`,
  );
  await db.execute(
    sql`insert into elements(slug,name,emoji) values('warm','Warm','🔥')`,
  );
  const r = await feed(db);
  expect(r.items).toHaveLength(20);
  expect(r.items[0].name).toBe("Item 23");
  expect(r.totals).toEqual({ players: 2, items: 23, nfts: 0 });
});
