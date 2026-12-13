import { randomInt } from "node:crypto";
export function randomHandle() {
  return (
    ["Neon", "Orbit", "Nova", "Pixel", "Frost", "Turbo"][randomInt(6)] +
    ["Fox", "Shark", "Cat", "Bee", "Panda", "Lynx"][randomInt(6)] +
    randomInt(10, 100)
  );
}
