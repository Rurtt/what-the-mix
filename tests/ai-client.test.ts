import { test, expect, vi } from "vitest";
import {
  createFailover,
  createInventor,
  getInventor,
  providers,
} from "@/lib/ai/client";
import { BusyError, InventError } from "@/lib/ai/types";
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
const valid = { name: "Steam", emoji: "💨" };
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
      content: expect.stringMatching(/uses both items/i),
    });
    expect(body.messages[1].content).toContain("Ice");
    expect(body.messages[1].content).toContain("Fire");
    return answer(++calls === 1 ? "{}" : JSON.stringify(valid));
  });
  expect(await invent(a, b)).toEqual(valid);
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

test.each(["fake", ""])(
  "shared world refuses placeholder recipes when AI endpoint is %s",
  async (baseUrl) => {
    vi.stubEnv("DATABASE_URL", "postgres://example.invalid/arcade");
    vi.stubEnv("AI_BASE_URL", baseUrl);
    vi.stubEnv("AI_MODEL", "test");
    vi.stubEnv("AI_API_KEY", "fixture");
    try {
      const invent = getInventor();
      await expect(invent(a, b)).rejects.toThrow(InventError);
    } finally {
      vi.unstubAllEnvs();
    }
  },
);
test("offline local development can still use a fake", async () => {
  vi.stubEnv("DATABASE_URL", "");
  vi.stubEnv("AI_BASE_URL", "fake");
  try {
    expect(getInventor()).toBe(fakeInventor);
  } finally {
    vi.unstubAllEnvs();
  }
});
test("configured shared game invokes the Gemini endpoint for an unseen pair", async () => {
  vi.stubEnv("DATABASE_URL", "postgres://example.invalid/arcade");
  vi.stubEnv(
    "AI_BASE_URL",
    "https://generativelanguage.googleapis.com/v1beta/openai",
  );
  vi.stubEnv("AI_MODEL", "gemini-test");
  vi.stubEnv("AI_API_KEY", "fixture");
  const send = vi.fn(async () =>
    answer(JSON.stringify({ name: "Steam", emoji: "💨" })),
  );
  vi.stubGlobal("fetch", send);
  try {
    await getInventor()(a, b);
    expect(send).toHaveBeenCalledWith(
      "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
      expect.any(Object),
    );
  } finally {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  }
});
test.each([
  ["gemini-test", "low"],
  ["other-model", undefined],
])("%s gets reasoning effort %s", async (model, effort) => {
  let sent: Record<string, unknown> = {};
  await createInventor({ ...env, model }, async (_, params) => {
    sent = JSON.parse(String(params?.body));
    return answer(JSON.stringify(valid));
  })(a, b);
  expect(sent.reasoning_effort).toBe(effort);
});
test("brand name triggers the retry", async () => {
  let calls = 0;
  const invent = createInventor(env, async () =>
    answer(
      JSON.stringify(
        ++calls === 1
          ? { name: "Twitter", emoji: "🐦" }
          : { name: "Drone", emoji: "🚁" },
      ),
    ),
  );
  expect(await invent(a, b)).toEqual({ name: "Drone", emoji: "🚁" });
  expect(calls).toBe(2);
});
const keys = (...names: string[]) =>
  names.map((apiKey) => ({ ...env, apiKey }));
const keyOf = (o?: RequestInit) =>
  new Headers(o?.headers).get("authorization")?.replace("Bearer ", "");
test.each([429, 500])("HTTP %i moves to the next key", async (status) => {
  const used: unknown[] = [],
    debit = vi.fn(async () => {});
  const invent = createFailover(keys("k1", "k2", "k3"), async (_, o) => {
    used.push(keyOf(o));
    return keyOf(o) === "k2"
      ? answer(JSON.stringify(valid))
      : new Response("", { status });
  });
  expect(await invent(a, b, debit)).toEqual(valid);
  expect(used).toEqual(["k1", "k2"]);
  expect(debit).toHaveBeenCalledTimes(1);
});
test("healthy first key is the only one used", async () => {
  const send = vi.fn(async () => answer(JSON.stringify(valid)));
  await createFailover(keys("k1", "k2"), send)(a, b);
  expect(send).toHaveBeenCalledTimes(1);
});
test("all keys limited reports busy without leaking keys", async () => {
  const r = createFailover(
    keys("k1", "k2"),
    async () => new Response("k1 k2", { status: 429 }),
  )(a, b);
  await expect(r).rejects.toThrow(BusyError);
  await expect(r).rejects.not.toThrow(/k1|k2/);
});
test("shared budget stops failover", async () => {
  const send = vi.fn(async () => new Response("", { status: 500 }));
  const spent = async () => {
    throw new BusyError();
  };
  await expect(
    createFailover(keys("k1", "k2"), send)(a, b, spent),
  ).rejects.toThrow(BusyError);
  expect(send).toHaveBeenCalledTimes(1);
});
test("hung key leaves time for backup, total stays 8s", async () => {
  vi.useFakeTimers();
  try {
    const hang = () => new Promise<Response>(() => {});
    const ok = createFailover(keys("k1", "k2"), async (_, o) =>
      keyOf(o) === "k1" ? hang() : answer(JSON.stringify(valid)),
    )(a, b);
    await vi.advanceTimersByTimeAsync(5000);
    expect(await ok).toEqual(valid);
    const dead = expect(
      createFailover(keys("k1", "k2", "k3"), hang)(a, b),
    ).rejects.toThrow(InventError);
    await vi.advanceTimersByTimeAsync(8000);
    await dead;
  } finally {
    vi.useRealTimers();
  }
});
test("numbered keys reuse the main endpoint unless overridden", () => {
  const main = { AI_BASE_URL: "https://g.test", AI_MODEL: "gemini-x" };
  expect(
    providers({
      ...main,
      AI_API_KEY: "k1",
      AI_API_KEY_2: "k2",
      AI_API_KEY_4: "k4",
      AI_BASE_URL_4: "https://other.test",
      AI_MODEL_4: "other",
      AI_API_KEY_5: "k5",
      AI_BASE_URL_5: "https://no-model.test",
    }),
  ).toEqual([
    { baseUrl: "https://g.test", model: "gemini-x", apiKey: "k1" },
    { baseUrl: "https://g.test", model: "gemini-x", apiKey: "k2" },
    { baseUrl: "https://other.test", model: "other", apiKey: "k4" },
  ]);
  expect(providers({ ...main, AI_BASE_URL: "fake", AI_API_KEY: "k" })).toEqual(
    [],
  );
});

const storm = { name: "Storm", emoji: "⛈️" };
const lazy = JSON.stringify({ name: "Gigastorm", emoji: "🌩️" });
test("retry once with fixed correction and no rejected text", async () => {
  const prompts: string[] = [];
  const debit = vi.fn(async () => {});
  const blackout = { name: "Blackout", emoji: "🔌" };
  const invent = createInventor(env, async (_, init) => {
    prompts.push(JSON.parse(String(init?.body)).messages[0].content);
    return answer(prompts.length === 1 ? lazy : JSON.stringify(blackout));
  });
  expect(await invent(storm, storm, debit)).toEqual(blackout);
  expect(prompts).toHaveLength(2);
  expect(prompts[1]).toContain(prompts[0]);
  expect(prompts[1].slice(prompts[0].length)).toMatch(/consequence|wordplay/i);
  expect(prompts[1]).not.toContain("Gigastorm");
  expect(debit).toHaveBeenCalledTimes(1);
});
test("two lazy results fail closed", async () => {
  const send = vi.fn(async () => answer(lazy));
  await expect(createInventor(env, send)(storm, storm)).rejects.toThrow(
    InventError,
  );
  expect(send).toHaveBeenCalledTimes(2);
});
test("no retry call when daily budget is gone", async () => {
  const send = vi.fn(async () => answer(lazy));
  await expect(
    createInventor(env, send)(storm, storm, async () => {
      throw new BusyError();
    }),
  ).rejects.toThrow(BusyError);
  expect(send).toHaveBeenCalledTimes(1);
});
