import { GoogleButton } from "./GoogleButton";
import { Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Signer } from "@/lib/auth/guestWallet";
export function LoginPanel({
  start,
  busy,
}: {
  start: (s?: Signer) => Promise<unknown>;
  busy: boolean;
}) {
  const [status, set] = useState(""),
    attempt = useRef(0);
  useEffect(() => {
    void import("@/lib/auth/web3authSigner").then((m) => m.prewarm());
  }, []);
  async function google() {
    const id = ++attempt.current;
    set("Connecting…");
    const timer = setTimeout(() => {
      ++attempt.current;
      set("Google timed out. Play as guest or retry.");
    }, 90000);
    try {
      const { getWeb3AuthSigner } = await import("@/lib/auth/web3authSigner");
      if (id !== attempt.current) return;
      const signer = await getWeb3AuthSigner();
      if (id === attempt.current) {
        clearTimeout(timer);
        await start(signer);
        set("");
      }
    } catch (error) {
      console.error("Google sign-in failed", error);
      if (id === attempt.current)
        set(
          "Google unavailable (" +
            (error instanceof Error ? error.message : String(error)).slice(0, 120) +
            "). Guest play is ready.",
        );
    } finally {
      clearTimeout(timer);
    }
  }
  return (
    <div className="entry">
      <button
        className="primary"
        onClick={() => {
          attempt.current++;
          set("");
          void start();
        }}
        disabled={busy}
      >
        <Play size={18} fill="currentColor" />
        {busy ? "Starting…" : "Play now"}
      </button>
      <small>Guest progress stays in this browser.</small>
      {process.env.NEXT_PUBLIC_WEB3AUTH_CLIENT_ID && (
        <div className="google">
          <GoogleButton
            onClick={google}
            disabled={busy}
            connecting={status === "Connecting…"}
          />
          <small role="status">
            {status === "Connecting…"
              ? "Finish in the Google window."
              : status || "Save progress · 25 free mixes daily"}
          </small>
        </div>
      )}
    </div>
  );
}
