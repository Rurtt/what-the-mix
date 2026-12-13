import { test, expect } from "vitest";
import { dropPiece, replacePair, freeSpot } from "@/lib/client/sandbox";
const a = { id: 1, slug: "fire", name: "Fire", emoji: "🔥", depth: 0 };
const b = { ...a, id: 2, name: "Water" };
const board = Array.from({ length: 7 }, (_, index) => ({
  key: index + 1,
  item: index % 2 ? a : b,
  x: 10 + index * 12,
  y: 45,
}));
test("move a duplicate in a crowd without replacing siblings", () => {
  const moved = dropPiece(board, { ...board[2], x: 93, y: 90 });
  expect(moved).toHaveLength(7);
  expect(moved.at(-1)).toMatchObject({ key: 3, x: 93, y: 90 });
  expect(moved.slice(0, -1)).toEqual(board.filter((p) => p.key !== 3));
  expect(dropPiece(moved, { ...board[0], key: 8 })).toHaveLength(8);
});
test("consume only the participating instances at the target, even with identical inputs", () => {
  const result = { ...board[4], key: 8, item: { ...a, name: "Wave" } };
  const next = replacePair(board, [3, 5], result);
  expect(next).toEqual([
    ...board.filter((p) => p.key !== 3 && p.key !== 5),
    result,
  ]);
  expect(board).toHaveLength(7);
  expect(replacePair(board, [1], result)).toHaveLength(7);
});
test("a tapped chip fits in free space near the middle, even on a phone", () => {
  const box = { width: 390, height: 300 };
  const first = freeSpot(box, [], 92);
  expect(first).toEqual({ x: 50, y: 50 });
  const second = freeSpot(
    box,
    [{ x: 195, y: 150, width: 108, height: 46 }],
    92,
  );
  expect(second.x).toBeGreaterThan(12);
  expect(second.x).toBeLessThan(88);
  expect(
    Math.abs(second.y - 50) * 3 >= 50 || Math.abs(second.x - 50) * 3.9 >= 100,
  ).toBe(true);
});

test("successive taps use both axes and leave clearance for a wider result", () => {
  const area = { width: 390, height: 414 };
  const occupied: { x: number; y: number; width: number; height: number }[] =
    [];
  for (const width of [82, 100, 98, 133, 82]) {
    const p = freeSpot(area, occupied, width);
    const next = { x: p.x * 3.9, y: p.y * 4.14, width: 112, height: 48 };
    for (const other of occupied)
      expect(
        Math.abs(other.x - next.x) >= 119 || Math.abs(other.y - next.y) >= 55,
      ).toBe(true);
    occupied.push(next);
  }
  expect(new Set(occupied.map((p) => p.x)).size).toBeGreaterThan(1);
});
