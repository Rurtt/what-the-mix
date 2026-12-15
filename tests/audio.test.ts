import { test, expect, vi } from "vitest";
import { db, now } from "./helpers/game";
import { eq } from "drizzle-orm";
import { elements } from "@/lib/db/schema";
import { seedDatabase } from "@/lib/combine/seed";
import { play } from "./helpers/play";
import { makeSoundRecipe } from "@/lib/audio/recipe";
import { createCues, loadClip } from "@/lib/audio/playback";
import { bank, generateSample } from "@/lib/audio/bank";
test("all items stable, Lava Cat, unique motif", async () => {
  await seedDatabase(db);
  const all = await db.select().from(elements);
  expect(all.every((e) => e.sound_recipe)).toBe(true);
  const cat = all.find((e) => e.name === "Lava Cat")!;
  expect(cat.sound_recipe).toMatchObject({ samples: ["lava", "cat"] });
  expect(makeSoundRecipe({ ...cat, id: 983 }, []).motif).not.toEqual(
    makeSoundRecipe(cat, []).motif,
  );
  await seedDatabase(db);
  expect(
    (await db.select().from(elements).where(eq(elements.id, cat.id)))[0]
      .sound_recipe,
  ).toEqual(cat.sound_recipe);
});
test("generated item reuses sound, no runtime requests", async () => {
  const fetch = vi.spyOn(globalThis, "fetch");
  const a = await play(),
    b = await play(1, 1);
  if (!a.ok || !b.ok) throw Error();
  expect(a.element.sound).toBeTruthy();
  expect(a.element.sound).toEqual(b.element.sound);
  expect(fetch).not.toHaveBeenCalled();
  fetch.mockRestore();
});
test("offline generation only, 32 clips", async () => {
  expect(bank).toHaveLength(32);
  let duration = 0,
    url = "";
  await generateSample("cat", "stub", async (u, o) => {
    url = String(u);
    duration = JSON.parse(String(o?.body)).duration_seconds;
    return new Response("clip");
  });
  expect(duration).toBe(2);
  expect(url).toContain("output_format=wav_22050");
  expect(
    await loadClip({} as AudioContext, "cat", async () => {
      throw Error();
    }),
  ).toBeNull();
});
test("gesture, silent refresh, priority, stale, mute and event dedup", () => {
  let ready = false,
    hidden = false,
    muted = false;
  const play = vi.fn(),
    seen = new Set<string>();
  const options = {
    play,
    seen: (s: string) => seen.has(s),
    mark: (s: string) => {
      seen.add(s);
    },
    ready: () => ready,
    hidden: () => hidden,
    muted: () => muted,
    day: () => "today",
  };
  const c = createCues(options);
  const sound = makeSoundRecipe({ id: 1, name: "Fire", emoji: "🔥" }, []);
  c.daily("today", sound);
  expect(play).not.toHaveBeenCalled();
  ready = true;
  c.unlock();
  c.daily("today", sound);
  createCues(options).daily("today", sound);
  expect(play).toHaveBeenCalledTimes(1);
  c.result("a", sound);
  c.result("a", sound);
  expect(play).toHaveBeenCalledTimes(2);
  hidden = true;
  c.result("b", sound);
  hidden = false;
  muted = true;
  c.result("c", sound);
  muted = false;
  c.daily("yesterday", sound);
  c.unlock();
  expect(play).toHaveBeenCalledTimes(2);
  ready = false;
  seen.clear();
  c.daily("today", sound);
  ready = true;
  c.result("d", sound);
  c.unlock();
  expect(play).toHaveBeenCalledTimes(3);
  expect(now).toBeDefined();
});
test("the first result also triggering a daily draw sounds once", () => {
  const play = vi.fn(),
    seen = new Set<string>();
  const c = createCues({
    play,
    seen: (s) => seen.has(s),
    mark: (s) => {
      seen.add(s);
    },
    day: () => "today",
    ready: () => true,
    hidden: () => false,
    muted: () => false,
  });
  const sound = makeSoundRecipe({ id: 5, name: "Steam", emoji: "💨" }, []);
  c.result("first", sound);
  c.daily("today", sound);
  expect(play).toHaveBeenCalledTimes(1);
  expect(seen.has("today")).toBe(true);
});
