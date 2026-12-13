import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useState } from "react";
import { cues, muted, setMuted, unlockAudio } from "@/lib/audio/playback";
import type { Me } from "@/lib/client/api";
export function Sound({ me }: { me: Me | null }) {
  const [silent, set] = useState(false);
  useEffect(() => {
    queueMicrotask(() => set(muted()));
    window.addEventListener("pointerdown", unlockAudio);
    window.addEventListener("keydown", unlockAudio);
    return () => {
      window.removeEventListener("pointerdown", unlockAudio);
      window.removeEventListener("keydown", unlockAudio);
    };
  }, []);
  useEffect(() => {
    if (me?.globalIngredient) cues.daily(me.day, me.globalIngredient.sound);
  }, [me]);
  return (
    <button
      className="sound"
      aria-label={silent ? "Unmute" : "Mute"}
      onClick={() => {
        setMuted(!silent);
        set(!silent);
      }}
    >
      {silent ? <VolumeX size={20} /> : <Volume2 size={20} />}
    </button>
  );
}
