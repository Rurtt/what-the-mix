import { createInventor } from "@/lib/ai/client";
import { test, expect, vi } from "vitest";
import { db, now, balance, later, tomorrow } from "./helpers/game";
import { play, steam } from "./helpers/play";
import { getBalance, recoverExpired } from "@/lib/combine/quota";
import { jobs, elements, recipes, ai, splits } from "@/lib/db/schema";
import { seedDatabase } from "@/lib/combine/seed";
import { eq } from "drizzle-orm";
test("one charged win, reverse repeat, second player gets copy", async () => {
  const invent = vi.fn(steam);
  expect(await play(1, 2, 1, invent)).toMatchObject({
    charged: true,
    newToMe: true,
    worldFirst: true,
  });
  expect(await play(2, 1, 1, invent)).toMatchObject({
    charged: false,
    worldFirst: false,
  });
  expect(await play(2, 1, 2, invent)).toMatchObject({
    newToMe: true,
    worldFirst: false,
  });
  expect(invent).toHaveBeenCalledTimes(1);
  expect(await db.select().from(jobs)).toHaveLength(1);
  expect(await db.select().from(splits)).toHaveLength(0);
});
test.each([1, 2])("race against player %i", async (id) => {
  const results = await Promise.all([play(), play(2, 1, id)]);
  expect(results.filter((r) => r.ok && r.worldFirst)).toHaveLength(1);
  expect(results.filter((r) => r.ok && r.charged)).toHaveLength(id);
  expect(await db.select().from(jobs)).toHaveLength(1);
  expect((await getBalance(db, 1, now)).freeLeft).toBe(14);
});
test("failed and inaccessible inputs cost nothing", async () => {
  expect(await play(99)).toMatchObject({ code: "NOT_OWNED" });
  expect(
    await play(1, 1, 1, async () => {
      throw Error();
    }),
  ).toMatchObject({ code: "FIZZLED" });
  expect(await db.select().from(recipes)).toHaveLength(0);
  expect((await getBalance(db, 1, now)).freeLeft).toBe(15);
});
test("starter alias never wins", async () => {
  expect(
    await play(1, 1, 1, async () => ({ name: "Waters", emoji: "🌊" })),
  ).toMatchObject({ element: { id: 2 }, worldFirst: false });
  expect(await db.select().from(jobs)).toHaveLength(0);
});
test("alternate recipe preserves depth and win", async () => {
  await play();
  const [first] = await db
    .select()
    .from(elements)
    .where(eq(elements.slug, "steam"));
  await play(first.id, 1, 1, steam, undefined, () => tomorrow);
  expect(
    await db.select().from(elements).where(eq(elements.slug, "steam")),
  ).toEqual([{ ...first, craft_count: 2 }]);
});
test("seed remains claimable under AI cap", async () => {
  await seedDatabase(db);
  await seedDatabase(db);
  await db.insert(ai).values({ day: "2026-12-14", count: 2000 });
  const r = await play();
  expect(r).toMatchObject({ worldFirst: true });
  if (!r.ok) throw Error();
  const pair = await db
    .select()
    .from(recipes)
    .where(eq(recipes.a_id, r.element.id));
  if (!pair.some((p) => p.b_id === r.element.id)) {
    expect(await play(r.element.id, r.element.id)).toMatchObject({
      code: "AI_BUSY",
    });
    expect((await getBalance(db, 1, now)).freeLeft).toBe(14);
  }
});
test("expiry prevents late side effects", async () => {
  await balance();
  expect(
    await play(1, 2, 1, async () => {
      await recoverExpired(db, 1, later);
      return steam();
    }),
  ).toMatchObject({ ok: false });
  expect(await db.select().from(splits)).toHaveLength(0);
  expect(await db.select().from(jobs)).toHaveLength(0);
  expect((await getBalance(db, 1, now)).pack).toBe(1);
});
test("lost acknowledgement after commit cannot produce a false refund notice", async () => {
  const transact = db.transaction.bind(db);
  const spy = vi
    .spyOn(db, "transaction")
    .mockImplementation(async (callback, options) => {
      const saved = await transact(callback, options);
      if (saved && typeof saved === "object" && "charged" in saved)
        throw Error("lost acknowledgement");
      return saved;
    });
  try {
    expect(await play()).toMatchObject({
      ok: true,
      worldFirst: true,
      charged: true,
    });
    expect((await getBalance(db, 1, now)).freeLeft).toBe(14);
    expect(await play()).toMatchObject({ charged: false });
  } finally {
    spy.mockRestore();
  }
});

test("two size-only answers refund guest without creating a result or mint", async () => {
  const before = await db.select().from(elements);
  const invent = createInventor(
    { model: "fixture", baseUrl: "https://example.test", apiKey: "fixture" },
    async () =>
      Response.json({
        choices: [
          {
            message: {
              content: JSON.stringify({ name: "Mega Fire", emoji: "🔥" }),
            },
          },
        ],
      }),
  );
  expect(await play(1, 2, 1, invent)).toMatchObject({ code: "FIZZLED" });
  expect((await getBalance(db, 1, now)).freeLeft).toBe(15);
  expect(await db.select().from(ai)).toMatchObject([{ count: 2 }]);
  expect(await db.select().from(elements)).toEqual(before);
  expect(await db.select().from(recipes)).toHaveLength(0);
  expect(await db.select().from(jobs)).toHaveLength(0);
});
test("saved Gigastorm survives reversed reuse without generation", async () => {
  const old = { name: "Gigastorm", emoji: "🌩️" };
  await play(1, 2, 1, async () => old);
  const existing = await db.select().from(jobs);
  const unused = vi.fn(steam);
  expect(await play(2, 1, 1, unused)).toMatchObject({
    charged: false,
    element: old,
  });
  expect(await play(2, 1, 2, unused)).toMatchObject({
    worldFirst: false,
    element: old,
  });
  expect(unused).not.toHaveBeenCalled();
  expect(await db.select().from(jobs)).toEqual(existing);
});
