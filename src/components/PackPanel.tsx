import { Invite } from "./Invite";
import { Mint } from "./WorldFirst";
import { Checkout } from "./Checkout";
import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import type { Me } from "@/lib/client/api";
import { savePreference } from "@/lib/client/preferences";
export function PackPanel({
  me,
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
  setShowName: (show: boolean) => Promise<void>;
  nameSave: "idle" | "saving" | "failed";
  refresh: () => Promise<unknown>;
  usePaid: boolean;
  setPaid: (v: boolean) => void;
  allowPack: boolean;
  optIn: (v: boolean) => void;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog ref={ref} onCancel={close}>
      <button className="close" aria-label="Close" onClick={close}>
        <X />
      </button>
      <h2>{me.handle}</h2>
      <small>{me.wallet}</small>
      <p className="nickname">
        <label>
          <input
            type="checkbox"
            checked={me.showName}
            disabled={nameSave === "saving"}
            aria-describedby="nickname-help"
            onChange={(e) => void setShowName(e.target.checked)}
          />{" "}
          Show my nickname to other players
        </label>
        <small id="nickname-help">
          Off: your discoveries appear without a name.
        </small>
      </p>
      {nameSave === "failed" && <p role="alert">Couldn’t save. Try again.</p>}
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
          onClick={async () => {
            const r = await fetch("/api/auth/logout", { method: "POST" });
            if (r.ok) {
              savePreference("playing", null);
              location.reload();
            }
          }}
        >
          Sign out
        </button>
      </p>
    </dialog>
  );
}
