import { test, expect } from "vitest";
import { db, now } from "./helpers/game";
import { play } from "./helpers/play";
import { getBalance } from "@/lib/combine/quota";
import { createInventor } from "@/lib/ai/client";
import { demoSpend } from "../scripts/fixture";
import { seedDatabase } from "@/lib/combine/seed";
import { splits } from "@/lib/db/schema";
test("401 from provider refunds, prepared recipes still work", async () => {
  const bad = createInventor(
    { apiKey: "invalid", baseUrl: "https://invalid.test", model: "wrong" },
    async () => new Response(null, { status: 401 }),
  );
  expect(await play(1, 2, 1, bad)).toMatchObject({ code: "FIZZLED" });
  expect((await getBalance(db, 1, now)).freeLeft).toBe(30);
  await seedDatabase(db);
  expect(await play(1, 2, 1, bad)).toMatchObject({
    ok: true,
    element: { name: "Steam" },
  });
});
test("empty isolated demo records a borrowed and a permanent input and returns a 20 satang receipt", async () => {
  const r = await demoSpend();
  expect(r).toMatchObject({
    borrowed_a: true,
    borrowed_b: false,
    a_satang: 1,
    b_satang: 1,
    result_satang: 2,
    team_satang: 16,
  });
  expect(await db.select().from(splits)).toHaveLength(0);
});
