import { test, expect, vi } from "vitest";
import { createInventor } from "@/lib/ai/client";
import { InventError } from "@/lib/ai/types";
import { db, now } from "./helpers/game";
import { play } from "./helpers/play";
import { warmDaily } from "@/lib/ai/warm";
import { getDailyIngredient } from "@/lib/daily/ingredient";
import { jobs, ai } from "@/lib/db/schema";
import { fakeInventor } from "@/lib/ai/fake";
const env = {
  model: "test",
  baseUrl: "https://example.test/v1/",
  apiKey: "private-fixture",
};
const a = { name: "Fire", emoji: "🔥" },
  b = { name: "Ice", emoji: "🧊" };
const answer = (content: string) =>
  Response.json({ choices: [{ message: { content } }] });
test("model and JSON names, invalid retry", async () => {
  let calls = 0;
  const invent = createInventor(env, async (url, params) => {
    expect(url).toBe("https://example.test/v1/chat/completions");
    const body = JSON.parse(String(params?.body));
    expect(body.model).toBe("test");
    expect(body.messages[0]).toMatchObject({
      role: "system",
      content: expect.stringMatching(/specific to this pair/i),
    });
    expect(body.messages[1].content).toContain("Ice");
    expect(body.messages[1].content).toContain("Fire");
    return answer(++calls === 1 ? "{}" : JSON.stringify(b));
  });
  expect(await invent(a, b)).toEqual(b);
});
test.each([429, 500])("HTTP %i never leaks key", async (status) => {
  const r = createInventor(
    env,
    async () => new Response(env.apiKey, { status }),
  )(a, b);
  await expect(r).rejects.toThrow(InventError);
  await expect(r).rejects.not.toThrow(env.apiKey);
});
test("shared 8s timer", async () => {
  vi.useFakeTimers();
  try {
    const invent = createInventor(env, async () => {
      await new Promise((r) => setTimeout(r, 5000));
      return answer("{}");
    });
    const done = expect(invent(a, b)).rejects.toThrow(InventError);
    await vi.advanceTimersByTimeAsync(8000);
    await done;
  } finally {
    vi.useRealTimers();
  }
});
test("skip absent pick, warm five once, preserve claims and cap", async () => {
  const run = () => warmDaily(db, now, fakeInventor);
  expect(await run()).toHaveLength(0);
  await play();
  await getDailyIngredient(db, now);
  expect(await run()).toHaveLength(5);
  expect(await run()).toHaveLength(0);
  expect(await db.select().from(jobs)).toHaveLength(1);
  expect(await db.select().from(ai)).toMatchObject([{ count: 6 }]);
});
test("retry budget exhausted", async () => {
  await db.insert(ai).values({ day: "2026-12-14", count: 1999 });
  const invent = createInventor(env, async () => answer("{}"));
  expect(await play(1, 2, 1, invent)).toMatchObject({ code: "AI_BUSY" });
  expect(await db.select().from(ai)).toMatchObject([{ count: 2000 }]);
});
