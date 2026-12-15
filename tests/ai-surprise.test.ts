import { expect, test } from "vitest";
import { isLazyResult } from "@/lib/ai/surprise";

test.each([
  "Storm",
  "Big Storm",
  "Mega-Storm",
  "Gigastorm",
  "Super Mega Storm",
  "Bigger Storm",
  "Ultra",
  "Massive Giant",
])("rejects %s", (name) => {
  expect(isLazyResult("Storm", "Storm", name)).toBe(true);
});
test("compares both parents with and without stacked modifiers", () => {
  expect(isLazyResult("Big Storm", "Big Storm", "Gigastorm")).toBe(true);
  expect(isLazyResult("Rain", "Big Storm", "storm")).toBe(true);
  expect(isLazyResult("Rain", "Lab 42", "MEGA-lab42")).toBe(true);
});
test.each([
  "Blackout",
  "Big Ben",
  "Big Bang",
  "Gigabyte",
  "Supernova",
  "Storm Cloud",
])("allows %s", (name) => {
  expect(isLazyResult("Storm", "Storm", name)).toBe(false);
});
