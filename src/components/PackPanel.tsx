import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import type { Me } from "@/lib/client/api";
export function PackPanel({
  me,
  allowPack,
  optIn,
  close,
}: {
  me: Me;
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
      <h3>100 combines, 20 THB in KUB.</h3>
      <button disabled>Coming soon</button>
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
              localStorage.removeItem("playing");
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
