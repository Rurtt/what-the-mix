import type { Inventor } from "./types";
const motifs = [
  "Moon",
  "Velvet",
  "Cosmic",
  "Sugar",
  "Jelly",
  "Cloud",
  "Prism",
  "Quantum",
  "Echo",
  "Crystal",
  "Pocket",
  "Bubble",
  "Honey",
  "Sleepy",
  "Magma",
  "Pixel",
  "Neon",
  "Ghost",
  "Storm",
  "Disco",
];
const forms = [
  "Whale 🐳",
  "Owl 🦉",
  "Comet ☄️",
  "Diver 🤿",
  "Train 🚂",
  "Sorbet 🍧",
  "Wizard 🧙",
  "Tiger 🐅",
  "Bunny 🐰",
  "Castle 🏰",
  "Cat 🐱",
  "Fox 🦊",
  "Pearl 🦪",
  "Jellyfish 🪼",
  "Frog 🐸",
  "Cake 🍰",
  "Dragon 🐉",
  "Vortex 🌀",
  "Satellite 🛰️",
  "Penguin 🐧",
];
export const fakeInventor: Inventor = async (a, b) => {
  let hash = 0;
  for (const c of [a.name, b.name].sort().join("|"))
    hash = (Math.imul(hash, 31) + c.charCodeAt(0)) >>> 0;
  const [noun, emoji] = forms[hash % forms.length].split(" ");
  return {
    name: motifs[Math.floor(hash / forms.length) % motifs.length] + " " + noun,
    emoji,
  };
};
