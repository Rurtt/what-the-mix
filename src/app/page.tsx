"use client";
import { useState } from "react";
import { Feed } from "@/components/Feed";
import { Sound } from "@/components/Sound";
import { APP_NAME } from "@/config/game";
import { useGame } from "@/lib/client/useGame";
import { Board } from "@/components/Board";
import { QuotaBar } from "@/components/QuotaBar";
import { PackPanel } from "@/components/PackPanel";
export default function Page() {
  const game = useGame(),
    [panel, show] = useState(false);
  return (
    <main className="cabinet">
      <header>
        <strong className="brand">
          <svg width="34" height="34" viewBox="0 0 32 32" fill="currentColor">
            <path d="M4 4h9v4H8v5H4zm15 0h9v9h-4V8h-5zM4 19h4v5h5v4H4zm20 0h4v9h-9v-4h5zM14 9h4v4h4v6h-4v4h-4v-4h-4v-6h4z" />
          </svg>
          {APP_NAME}
        </strong>
        <QuotaBar
          me={game.me}
          open={() => show(true)}
          claim={game.claim}
          claiming={game.claiming}
        />
        <Sound me={game.me} />
      </header>
      <div className="workspace">
        <Board game={game} />
      </div>
      <Feed />
      {panel && game.me && (
        <PackPanel {...game} me={game.me} close={() => show(false)} />
      )}
    </main>
  );
}
