import { GoogleButton } from "./GoogleButton";
import { Zap, PackageOpen, UserRound } from "lucide-react";
import { GAME } from "@/config/game";
import { useEffect } from "react";
import type { Me } from "@/lib/client/api";
export function QuotaBar({
  me,
  open,
  claim,
  claiming,
}: {
  me: Me | null;
  open: () => void;
  claim: () => void;
  claiming: boolean;
}) {
  const google = me?.accountKind === "google";
  useEffect(() => {
    if (me && !google)
      void import("@/lib/auth/web3authSigner").then((m) => m.prewarm());
  }, [me, google]);
  return (
    <>
      {me && (
        <span
          className={"signedIn" + (google ? " google" : "")}
          title={google ? "Signed in with Google" : "Playing as guest"}
        >
          {google ? "Google ✓" : "Guest"}
        </span>
      )}
      <span className="quota" title="Free combines today">
        <Zap fill="currentColor" size={17} />
        {me?.freeLeft ?? GAME.FREE_GUEST}
        <span>/{google ? GAME.FREE_GOOGLE : GAME.FREE_GUEST}</span>
        {!!me?.bonus && <small title="Referral combines">+{me.bonus}</small>}
      </span>
      {me && !google && process.env.NEXT_PUBLIC_WEB3AUTH_CLIENT_ID && (
        <GoogleButton onClick={claim} connecting={claiming} />
      )}
      <button className="pack" onClick={open} disabled={!me}>
        <PackageOpen size={17} /> Pack {me?.paid || me?.pack || 0}
      </button>
      {me && (
        <button
          className="handle"
          aria-label={"Profile · " + me.handle}
          onClick={open}
        >
          <UserRound size={17} />
          <span>
            {me.handle}
            {me.badge && " · " + (me.badge.foil ? "✦ " : "") + me.badge.name}
          </span>
        </button>
      )}
    </>
  );
}
