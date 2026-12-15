import { GAME } from "@/config/game";
export const bank = [
  "fire",
  "water",
  "stone",
  "spark",
  "lava",
  "cat",
  "wind",
  "rain",
  "thunder",
  "ice",
  "glass",
  "metal",
  "machine",
  "robot",
  "bird",
  "dragon",
  "ocean",
  "tree",
  "sand",
  "bell",
  "laser",
  "steam",
  "bubble",
  "drum",
  "space",
  "rocket",
  "magic",
  "fish",
  "snow",
  "chime",
  "train",
  "frog",
] as const;
export type Clip = (typeof bank)[number];
export async function generateSample(clip: Clip, key: string, send = fetch) {
  const res = await send(
    "https://api.elevenlabs.io/v1/sound-generation?output_format=wav_22050",
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "xi-api-key": key },
      body: JSON.stringify({
        text:
          "Short isolated arcade effect, " +
          (clip === "lava"
            ? "thick bubbling lava"
            : clip === "cat"
              ? "single clear cat meow"
              : clip) +
          ", no music or voices, clean ending",
        duration_seconds: GAME.SFX_SECONDS,
      }),
    },
  );
  if (!res.ok) throw Error("Sound preparation failed");
  return new Uint8Array(await res.arrayBuffer());
}
