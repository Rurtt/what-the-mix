import { expect, test } from "vitest";
import { bangkokDay } from "../src/lib/time";
test("Bangkok midnight", () => {
  expect(bangkokDay(new Date("2026-12-14T16:59:59Z"))).toBe("2026-12-14");
  expect(bangkokDay(new Date("2026-12-14T17:00:00Z"))).toBe("2026-12-15");
});
