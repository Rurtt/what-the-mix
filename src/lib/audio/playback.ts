import { GAME } from "@/config/game";
import { preference, savePreference } from "../client/preferences";
import { bangkokDay } from "../time";
import type { SoundRecipe } from "./recipe";
type AudioGate = {
  day: () => string;
  hidden: () => boolean;
  muted: () => boolean;
  ready: () => boolean;
  seen: (day: string) => boolean;
  mark: (day: string) => void;
  play: (r: SoundRecipe) => void;
};
export function createCues(g: AudioGate) {
  let recent: { motif: string; day: string; at: number } | undefined;
  let pending: { day: string; r: SoundRecipe } | undefined;
  const events = new Set<string>();
  function unlock() {
    if (!pending) return;
    const { day, r } = pending;
    if (day !== g.day() || g.seen(day)) {
      pending = undefined;
      return;
    }
    if (g.hidden()) return;
    if (!g.ready() && !g.muted()) return;
    pending = undefined;
    g.mark(day);
    if (!g.muted()) g.play(r);
  }
  return {
    unlock,
    daily(day: string, r: SoundRecipe) {
      if (
        recent?.day === day &&
        recent.motif === r.motif.join("-") &&
        Date.now() - recent.at < GAME.SFX_SECONDS * 1000
      ) {
        g.mark(day);
        pending = undefined;
        return;
      }
      pending = { day, r };
      unlock();
    },
    result(id: string, r: SoundRecipe) {
      if (events.has(id)) return;
      events.add(id);
      recent = { motif: r.motif.join("-"), day: g.day(), at: Date.now() };
      if (pending) {
        g.mark(pending.day);
        pending = undefined;
      }
      if (!g.hidden() && g.ready() && !g.muted()) g.play(r);
    },
  };
}
let ctx: AudioContext | undefined,
  prior: GainNode | undefined,
  generation = 0;
export async function loadClip(
  context: AudioContext,
  id: string,
  send = fetch,
) {
  try {
    const r = await send("/audio/v1/" + id + ".wav", {
      signal: AbortSignal.timeout(600),
    });
    if (!r.ok) return null;
    const audio = await context.decodeAudioData(await r.arrayBuffer());
    const data = audio.getChannelData(0);
    let peak = 0.01;
    for (const n of data) peak = Math.max(peak, Math.abs(n));
    return { audio, peak };
  } catch {
    return null;
  }
}
function fade() {
  generation++;
  if (ctx && prior) {
    prior.gain.cancelScheduledValues(ctx.currentTime);
    prior.gain.setTargetAtTime(0, ctx.currentTime, 0.018);
  }
}
export const muted = () => preference("muted") === "1";
export function setMuted(value: boolean) {
  savePreference("muted", value ? "1" : "0");
  if (value) fade();
  cues.unlock();
}
export async function playItem(r: SoundRecipe) {
  if (!ctx || muted() || document.hidden) return;
  fade();
  const serial = generation,
    c = ctx;
  try {
    const clips = await Promise.all(r.samples.map((s) => loadClip(c, s)));
    if (serial !== generation || document.hidden || muted()) return;
    const t = c.currentTime,
      end = t + GAME.SFX_SECONDS,
      out = c.createGain();
    prior = out;
    out.connect(c.destination);
    out.gain.setValueAtTime(0.68, t);
    out.gain.setValueAtTime(0.68, end - 0.15);
    out.gain.linearRampToValueAtTime(0, end);
    clips.forEach((clip, i) => {
      if (!clip) return;
      const src = c.createBufferSource(),
        gain = c.createGain();
      src.buffer = clip.audio;
      src.playbackRate.value = r.pitch[i];
      gain.gain.value = 0.4 / clip.peak;
      src.connect(gain).connect(out);
      src.start(t + r.timing[i]);
      src.stop(end);
    });
    r.motif.forEach((note, i) => {
      const wave = c.createOscillator(),
        vol = c.createGain(),
        at = t + 0.02 + i * 0.15;
      wave.type = "triangle";
      wave.frequency.value = 330 * Math.pow(2, note / 12);
      vol.gain.setValueAtTime(0, at);
      vol.gain.linearRampToValueAtTime(0.15, at + 0.012);
      vol.gain.exponentialRampToValueAtTime(0.0001, at + 0.28);
      wave.connect(vol).connect(out);
      wave.start(at);
      wave.stop(at + 0.3);
    });
  } catch {
    /* Browser audio is optional. */
  }
}
export const cues = createCues({
  day: () => bangkokDay(new Date()),
  ready: () => ctx?.state === "running",
  hidden: () => document.hidden,
  muted,
  seen: (day) => preference("dailySound") === day,
  mark: (day) => savePreference("dailySound", day),
  play: playItem,
});
export async function unlockAudio() {
  try {
    ctx ??= new AudioContext();
    if (ctx.state !== "running") await ctx.resume();
    cues.unlock();
  } catch {
    /* Try the next gesture. */
  }
}
