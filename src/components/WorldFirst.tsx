import { ItemIcon } from "@/components/ItemIcon";
import { GoogleButton } from "./GoogleButton";
import { kub, explorer } from "@/lib/chain/kub";
import { Proof } from "./Proof";
import { useEffect, useRef, useState } from "react";
import { ExternalLink, X } from "lucide-react";
import type { ElementView } from "@/lib/combine/combine";
type Job = { status: string; txHash?: string; enabled: boolean };
export function Mint({ id, name }: { id: number; name: string }) {
  const [job, setJob] = useState<Job | null>(null);
  useEffect(() => {
    let active = true,
      t: ReturnType<typeof setTimeout>;
    async function poll() {
      let result: Job | null = null;
      try {
        const r = await fetch("/api/mint/" + id);
        if (r.ok) result = await r.json();
      } catch {}
      if (!active) return;
      setJob(result);
      if (
        result?.status !== "done" &&
        result?.status !== "failed" &&
        result?.enabled !== false
      )
        t = setTimeout(
          poll,
          result && result.status !== "held" ? 12000 : 60000,
        );
    }
    void poll();
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [id]);
  return (
    <span className="mint">
      {name} ·{" "}
      {job?.status === "done" && job.txHash ? (
        <a
          target="_blank"
          rel="noreferrer"
          href={explorer + "/tx/" + job.txHash}
        >
          View on KUB Scan <ExternalLink size={13} />
        </a>
      ) : !job ? (
        "Checking mint…"
      ) : job.status === "sent" ? (
        "Minting..."
      ) : job.status === "done" ? (
        "Minted"
      ) : job.status === "failed" ? (
        "Mint failed"
      ) : job.status === "inactive" ? (
        "Minting off"
      ) : job.status === "held" ? (
        "Sign in with Google to claim"
      ) : (
        "Queued"
      )}
      {job?.status === "done" && job.txHash && <Proof id={id} />}
    </span>
  );
}
export function WorldFirst({
  item,
  close,
  guest,
  claim,
  claiming,
}: {
  item: ElementView;
  close: () => void;
  guest: boolean;
  claim: () => void;
  claiming: boolean;
}) {
  const google = !!process.env.NEXT_PUBLIC_WEB3AUTH_CLIENT_ID;
  const mintsGuests = process.env.NEXT_PUBLIC_MINT_ALL_DISCOVERIES === "true";
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
    if (google && guest)
      void import("@/lib/auth/web3authSigner").then((m) => m.prewarm());
  }, [google, guest]);
  return (
    <dialog ref={ref} className="win" aria-label="World first" onCancel={close}>
      <button className="close" aria-label="Dismiss" onClick={close}>
        <X />
      </button>
      <div className="celebrate">
        <svg width="68" height="42" viewBox="0 0 34 21" fill="currentColor">
          <path d="M0 2h4v3h4v3h4V5h3V1h4v4h3v3h4V5h4V2h4v6h-2v7H2V8H0zm3 15h28v3H3z" />
        </svg>
        <h2>WORLD FIRST</h2>
        <div className="prize">
          {Array.from({ length: 24 }, (_, i) => (
            <i
              key={i}
              aria-hidden
              style={{ transform: "rotate(" + i * 15 + "deg)" }}
            >
              <b style={{ animationDelay: (i % 4) * 45 + "ms" }} />
            </i>
          ))}
          <span>
            <ItemIcon item={item} />
          </span>
        </div>
        <h1>{item.name}</h1>
        {guest && mintsGuests ? (
          <div className="claimNft">
            <Mint id={item.id} name={kub.name} />
            {google && (
              <>
                <small>Save progress with Google.</small>
                <GoogleButton onClick={claim} connecting={claiming} />
              </>
            )}
          </div>
        ) : guest ? (
          <div className="claimNft">
            <small>
              {google ? "Sign in to claim it." : "Saved on this device."}
            </small>
            {google && <GoogleButton onClick={claim} connecting={claiming} />}
          </div>
        ) : (
          <Mint id={item.id} name={kub.name} />
        )}
        <button className="primary" onClick={close}>
          Keep playing
        </button>
      </div>
    </dialog>
  );
}
