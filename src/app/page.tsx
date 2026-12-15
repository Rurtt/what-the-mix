"use client";
import { useState } from "react";
import Image from "next/image";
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
          <Image src="/logo.svg" alt={APP_NAME} width={87} height={40} priority />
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
