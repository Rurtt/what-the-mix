import { Play } from "lucide-react";
export function LoginPanel({
  start,
  busy,
}: {
  start: () => void;
  busy: boolean;
}) {
  return (
    <div className="entry">
      <button className="primary" onClick={() => start()} disabled={busy}>
        <Play size={18} fill="currentColor" />
        {busy ? "Starting…" : "Play now"}
      </button>
      <small>Play as a guest. Clearing browser data loses wallet access.</small>
    </div>
  );
}
