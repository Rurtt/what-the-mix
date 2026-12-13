import { test, expect } from "vitest";
import { parseInvention } from "@/lib/ai/validate";
import { canonicalSlug } from "@/lib/ai/slug";
import { fakeInventor } from "@/lib/ai/fake";
test.each([
  ["Lava Cats", "lava-cat"],
  ["  lava   CAT ", "lava-cat"],
  ["Berries", "berry"],
  ["Boxes", "box"],
  ["Glass", "glass"],
  ["Cactus", "cactus"],
  ["Jack-o'-Lantern", "jack-o-lantern"],
])("slug %s", (name, slug) => expect(canonicalSlug(name)).toBe(slug));
const steam = { name: "Steam", emoji: "💨" },
  grape = { name: "Grape", emoji: "🧑‍🚀" };
test("strict invention JSON and emoji clusters", async () => {
  for (const p of [steam, grape]) {
    expect(parseInvention(JSON.stringify(p))).toEqual(p);
    expect(parseInvention("```json\n" + JSON.stringify(p) + "\n```")).toEqual(
      p,
    );
  }
  for (const name of [
    "A".repeat(25),
    "",
    "<b>Hi</b>",
    "ไทย",
    "字",
    "rape",
    "--",
  ])
    expect(parseInvention(JSON.stringify({ ...steam, name }))).toBeNull();
  for (const emoji of ["a", "🥰🥰", "1"])
    expect(parseInvention(JSON.stringify({ ...steam, emoji }))).toBeNull();
  expect(parseInvention("no")).toBeNull();
  expect(await fakeInventor(steam, grape)).toEqual(
    await fakeInventor(grape, steam),
  );
});
