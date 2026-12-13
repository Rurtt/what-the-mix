export type Point = { x: number; y: number };
export type Bounds = { width: number; height: number };
type Instance = { key: number };

// Keys identify physical copies on the board, never the shared recipe IDs.
export function dropPiece<T extends Instance>(board: readonly T[], piece: T) {
  return replacePair(board, [piece.key], piece);
}
export function replacePair<T extends Instance>(
  board: readonly T[],
  keys: readonly number[],
  result: T,
) {
  return [...board.filter((piece) => !keys.includes(piece.key)), result];
}

// Positions are percent of the playable area. Collision measurements are CSS pixels.
export function freeSpot(
  { width, height }: Bounds,
  occupied: (Point & Bounds)[],
  sourceWidth: number,
): Point {
  const candidates: Point[] = [];
  // Reserve space for the result, which can be wider than the starter.
  const chipWidth = Math.max(112, sourceWidth);
  const dx = Math.min(width, chipWidth + (width < 500 ? 12 : 36)),
    dy = width < 500 ? 66 : 82;
  if (!width || !height) return { x: 50, y: 50 };
  for (let x = (width / 2) % dx; x < width; x += dx) {
    for (let y = (height / 2) % dy; y < height; y += dy) {
      if (
        x < chipWidth / 2 + 6 ||
        x > width - chipWidth / 2 - 6 ||
        y < 28 ||
        y > height - 28
      )
        continue;
      candidates.push({ x, y });
    }
  }
  const distance = (p: Point) =>
    Math.hypot((p.x - width / 2) / dx, (p.y - height / 2) / dy);
  const found = candidates
    .sort((a, b) => distance(a) - distance(b))
    .find((p) =>
      occupied.every(
        (other) =>
          Math.abs(p.x - other.x) > (chipWidth + other.width) / 2 + 6 ||
          Math.abs(p.y - other.y) > other.height / 2 + 26,
      ),
    );
  if (found) return { x: (100 * found.x) / width, y: (100 * found.y) / height };
  // A crowded board still accepts new items without evicting an older copy.
  return {
    x: 20 + ((occupied.length * 17) % 60),
    y: 20 + ((occupied.length * 23) % 60),
  };
}
