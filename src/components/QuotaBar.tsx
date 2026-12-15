import { Zap, PackageOpen, UserRound } from "lucide-react";
import { GAME } from "@/config/game";
import type { Me } from "@/lib/client/api";
export function QuotaBar({ me, open }: { me: Me | null; open: () => void }) {
  return (
    <>
      <span className="quota" title="Free combines today">
        <Zap fill="currentColor" size={17} />
        {me?.freeLeft ?? GAME.FREE_PER_DAY}
        <span>/{GAME.FREE_PER_DAY}</span>
      </span>
      <button className="pack" onClick={open} disabled={!me}>
        <PackageOpen size={17} /> Pack {me?.paid || me?.pack || 0}
      </button>
      {me && (
        <button className="handle" aria-label={me.handle} onClick={open}>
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
