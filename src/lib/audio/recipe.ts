import { bank, type Clip } from "./bank";
import type { Invention } from "../ai/types";
type Item = Invention & { id: number };
function family(e: Item): Clip {
  const names = e.name.toLowerCase().split(/[ -]/);
  const direct = bank.find((v) => names.includes(v));
  if (direct) return direct;
  const icons: Record<string, Clip> = {
    "🔥": "fire",
    "💧": "water",
    "⚡": "spark",
    "🐱": "cat",
    "🌋": "lava",
    "💨": "steam",
    "🐉": "dragon",
    "🌊": "ocean",
    "🧊": "ice",
    "🌈": "magic",
    "⚙️": "machine",
    "🌩️": "thunder",
    "🐦": "bird",
    "🌳": "tree",
    "🤖": "robot",
  };
  return icons[e.emoji] ?? bank[e.id % bank.length];
}
export function makeSoundRecipe(e: Item, parents: Item[]) {
  const samples =
    parents.length === 2
      ? parents.map(family)
      : [family(e), bank[(e.id * 7 + 4) % bank.length]];
  const motif = Array.from(e.id.toString(16).padStart(3, "0"), (digit) =>
    parseInt(digit, 16),
  );
  return {
    version: 1,
    samples,
    timing: [0, 0.36],
    pitch: [1 + ((e.id % 7) - 3) * 0.035, 1 + ((e.id % 9) - 4) * 0.025],
    motif,
  };
}
export type SoundRecipe = ReturnType<typeof makeSoundRecipe>;
