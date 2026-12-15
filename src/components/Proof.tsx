import { testnet } from "@/lib/chain/kub";
import { useState, useEffect } from "react";
export function Proof({ id }: { id: number }) {
  const [data, setData] = useState<{
      signature?: string;
      enabled: boolean;
    } | null>(null),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  useEffect(() => {
    let active = true;
    async function check() {
      try {
        const res = await fetch("/api/badge", {
          method: "POST",
          body: JSON.stringify({ element: id }),
        });
        const next = res.ok ? await res.json() : null;
        if (active) setData(next);
      } catch {
        if (active) setData(null);
      }
    }
    void check();
    const timer = setInterval(check, 60000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [id]);
  if (!data) return null;
  return (
    <span className={data.signature ? "foil" : ""}>
      <button
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            const res = await fetch("/api/badge", {
              method: "POST",
              body: JSON.stringify({ element: id, equip: true }),
            });
            if (!res.ok) throw Error();
            location.reload();
          } catch {
            setMessage("Ownership unavailable");
            setBusy(false);
          }
        }}
      >
        Equip badge
      </button>
      {data.signature ? (
        <a
          target="_blank"
          rel="noreferrer"
          href={
            "https://explorer.solana.com/tx/" +
            data.signature +
            (testnet ? "?cluster=devnet" : "")
          }
        >
          ✦ Foil · Solana
        </a>
      ) : (
        data.enabled && (
          <button
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              setMessage("Checking proof…");
              try {
                const { exportFoil } = await import("@/lib/client/exportFoil");
                const signature = await exportFoil(id);
                setData({ ...data, signature });
                setMessage("");
              } catch (e) {
                setMessage(e instanceof Error ? e.message : "Export cancelled");
              } finally {
                setBusy(false);
              }
            }}
          >
            Unlock foil
          </button>
        )
      )}
      {message}
    </span>
  );
}
