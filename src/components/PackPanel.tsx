import { Invite } from "./Invite";
import { Mint } from "./WorldFirst";
import { Checkout } from "./Checkout";
import { GoogleButton } from "./GoogleButton";
import { Copy, Check, LogOut, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Me } from "@/lib/client/api";
import { savePreference } from "@/lib/client/preferences";
export function PackPanel({
  me,
  claim,
  claiming,
  error,
  setShowName,
  nameSave,
  refresh,
  usePaid,
  setPaid,
  allowPack,
  optIn,
  close,
}: {
  me: Me;
  claim: () => void;
  claiming: boolean;
  error: string;
  setShowName: (show: boolean) => Promise<void>;
  nameSave: "idle" | "saving" | "failed";
  refresh: () => Promise<unknown>;
  usePaid: boolean;
  setPaid: (v: boolean) => void;
  allowPack: boolean;
  optIn: (v: boolean) => void;
  close: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [reveal, setReveal] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      className="profile"
      aria-labelledby="profile-title"
      ref={ref}
      onCancel={close}
    >
      <button className="close" aria-label="Close" onClick={close}>
        <X />
      </button>
      <h2 id="profile-title">Profile</h2>
      <div className="identity">
        <strong>{me.handle}</strong>
        <span>{me.accountKind === "guest" ? "Guest" : "Google"}</span>
      </div>
      <button
        className="walletCopy"
        aria-label={copied ? "Wallet copied" : "Copy wallet address"}
        title={me.wallet}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(me.wallet);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          } catch {
            setReveal(true);
          }
        }}
      >
        {copied ? <Check size={15} /> : <Copy size={15} />}
        <span aria-live="polite">
          {copied
            ? "Copied"
            : me.wallet.slice(0, 6) + "…" + me.wallet.slice(-4)}
        </span>
      </button>
      {reveal && (
        <input
          readOnly
          value={me.wallet}
          aria-label="Wallet address"
          onFocus={(e) => e.target.select()}
        />
      )}
      {me.accountKind === "guest" &&
        process.env.NEXT_PUBLIC_WEB3AUTH_CLIENT_ID && (
          <GoogleButton onClick={claim} connecting={claiming} />
        )}
      {error && <small role="alert">{error}</small>}
      <label className="nickname">
        Public nickname
        <input
          type="checkbox"
          checked={me.showName}
          disabled={nameSave === "saving"}
          onChange={(e) => void setShowName(e.target.checked)}
        />
      </label>
      {nameSave === "failed" && <p role="alert">Couldn’t save. Try again.</p>}
      <p>
        <a className="myNfts" href="/me">
          My NFTs and earnings →
        </a>
      </p>
      {me.proofs?.map((item) => (
        <p key={item.id}>
          <Mint {...item} />
        </p>
      ))}
      <Invite me={me} />
      <Checkout wallet={me.wallet} enabled={!!me.checkout} refresh={refresh} />
      {me.paid > 0 && (
        <label>
          <input
            type="checkbox"
            checked={usePaid}
            onChange={(e) => setPaid(e.target.checked)}
          />{" "}
          Spend 1 paid credit on next new mix · {me.paid} left
        </label>
      )}
      {(me.pack > 0 || me.receipt || me.simulatedEarningsSatang > 0) && (
        <section>
          <h3>Simulation · no cash value</h3>Test balance {me.pack} · Earned{" "}
          {me.simulatedEarningsSatang} satang
          <p>
            <label>
              <input
                type="checkbox"
                checked={allowPack}
                onChange={(e) => optIn(e.target.checked)}
              />{" "}
              Use pack after free combines
            </label>
          </p>
          {me.receipt && (
            <p>
              Last spend in satang · Team {me.receipt.team} · Input A{" "}
              {me.receipt.a} · Input B {me.receipt.b} · Result{" "}
              {me.receipt.result}
            </p>
          )}
        </section>
      )}
      <p>
        <button
          className="logout"
          onClick={async () => {
            const r = await fetch("/api/auth/logout", { method: "POST" });
            if (r.ok) {
              savePreference("playing", null);
              location.reload();
            }
          }}
        >
          <LogOut size={16} />
          Sign out
        </button>
      </p>
    </dialog>
  );
}
