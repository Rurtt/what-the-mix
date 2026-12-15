import { kub, explorer, currency, packPrice } from "@/lib/chain/kub";
import { useState, useEffect } from "react";
import { purchase } from "@/lib/client/checkout";
export function Checkout({
  wallet,
  enabled,
  refresh,
}: {
  wallet: string;
  enabled: boolean;
  refresh: () => Promise<unknown>;
}) {
  const [network, setNetwork] = useState("Checking KUB…"),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false),
    [hash, setHash] = useState("");
  useEffect(() => {
    fetch("/api/network")
      .then((r) => r.json())
      .then((data) => setNetwork(kub.name + " · Block " + data.block))
      .catch(() => setNetwork("KUB unavailable · free play open"));
  }, []);
  return (
    <section className="packOffer">
      <h3>Mix pack</h3>
      <p>
        100 mixes · {packPrice} {currency}
      </p>
      <small>{network}</small>
      <details className="payment-info">
        <summary>Fees & rewards</summary>
        <p>
          You get 100 combines. The game treasury receives {packPrice}{" "}
          {currency}. Your wallet also pays network fees in{" "}
          {kub.nativeCurrency.symbol} for approval, if needed, and purchase.
        </p>
        <p>
          The game sponsors discovery minting. NFT holders can equip a badge and
          unlock foil. Pack sales do not pay royalties.
        </p>
      </details>
      <button
        disabled={!enabled || busy}
        onClick={async () => {
          setBusy(true);
          setMessage("Connecting wallet…");
          try {
            setHash(await purchase(wallet, setMessage));
            await refresh();
            setMessage("100 paid combines added");
          } catch (e) {
            setMessage(e instanceof Error ? e.message : "Purchase cancelled");
          } finally {
            setBusy(false);
          }
        }}
      >
        {enabled ? "Buy or verify pack" : "Checkout off"}
      </button>
      {message && <p role="status">{message}</p>}
      {hash && (
        <a href={explorer + "/tx/" + hash} target="_blank" rel="noreferrer">
          Payment on KUB Scan
        </a>
      )}
    </section>
  );
}
