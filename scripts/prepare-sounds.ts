import env from "@next/env";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { bank, generateSample, type Clip } from "../src/lib/audio/bank";
import { GAME } from "../src/config/game";
env.loadEnvConfig(process.cwd());
function synth(clip: Clip, index: number) {
  const rate = 22050,
    n = rate * GAME.SFX_SECONDS,
    wav = Buffer.alloc(n * 2 + 44);
  wav.write("RIFF");
  wav.writeUInt32LE(36 + 2 * n, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(rate, 24);
  wav.writeUInt32LE(rate * 2, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(n * 2, 40);
  let phase = 0,
    seed = index + 1,
    low = 0;
  const sin = Math.sin;
  for (let i = 0; i < n; i++) {
    const t = i / rate,
      noise =
        (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2147483648 - 1,
      u = t % (0.115 + (index % 5) * 0.03);
    low += 0.11 * (noise - low);
    let hz = 185 + index * 22,
      level = Math.exp(-t * 3),
      hiss = 0.03;
    if (clip === "cat") {
      hz = 410 + 290 * sin(Math.min(1, t * 1.48) * Math.PI) + 12 * sin(48 * t);
      level = Math.max(0, sin(Math.min(1, t * 1.5) * Math.PI)) ** 0.55;
      hiss = 0.01;
    } else if (["lava", "water", "bubble", "ocean", "fish"].includes(clip)) {
      hz =
        (clip === "lava" ? 78 : 305) +
        u * (clip === "lava" ? 790 : 2500) +
        40 * sin(t * 25);
      level = (0.25 + 0.75 * Math.exp(-u * 24)) * Math.exp(-t * 1.65);
      hiss = 0.18;
    } else if (
      [
        "steam",
        "sand",
        "wind",
        "rain",
        "snow",
        "fire",
        "rocket",
        "tree",
      ].includes(clip)
    ) {
      level = 0.06;
      hiss = 0.7;
      hz = 80 + index * 6;
    } else if (["stone", "thunder", "drum", "dragon"].includes(clip)) {
      hz = 60 + 120 * Math.exp(-t * 12) + index;
      hiss = 0.45;
      level = Math.exp(-t * 5);
    } else if (
      ["spark", "robot", "machine", "laser", "bird", "frog", "train"].includes(
        clip,
      )
    ) {
      hz *= 1 + 0.38 * sin(t * (index + 16));
      level *= 0.7 + 0.27 * sin(t * 65);
    }
    phase += (hz * 2 * Math.PI) / rate;
    const tone =
      (sin(phase) + 0.41 * sin(phase * 2) + 0.21 * sin(phase * 3.02)) * 0.48;
    const sample =
      (tone * level +
        ((clip === "lava" ? low * 3 : noise) * hiss + low * 0.25) *
          Math.exp(-t * 3)) *
      Math.min(1, t * 90, (2 - t) * 15);
    wav.writeInt16LE(
      Math.round(Math.max(-1, Math.min(1, sample)) * 27000),
      44 + i * 2,
    );
  }
  return wav;
}
const live = process.argv.includes("--elevenlabs"),
  key = process.env.ELEVENLABS_API_KEY;
if (live && !key) throw Error("Missing offline key");
const path = live ? ".data/review/v1" : "public/audio/v1";
mkdirSync(path, { recursive: true });
for (const [i, clip] of bank.entries()) {
  const file = path + "/" + clip + ".wav";
  if (existsSync(file)) continue;
  if (live)
    execFileSync(
      "ffmpeg",
      [
        "-v",
        "error",
        "-i",
        "pipe:0",
        "-ar",
        "22050",
        "-ac",
        "1",
        "-t",
        "2",
        file,
      ],
      { input: await generateSample(clip, key!) },
    );
  else writeFileSync(file, synth(clip, i));
}
console.log(path, bank.length);
