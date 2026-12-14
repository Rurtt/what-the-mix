"use client";
import { useState, useEffect } from "react";
import { Radio } from "lucide-react";
import type { Stream } from "@/lib/feed";
export function Feed({ live = false }: { live?: boolean }) {
  const [data, set] = useState<Stream>(),
    [offline, lost] = useState(false);
  useEffect(() => {
    let active = true,
      t: ReturnType<typeof setTimeout>;
    async function poll() {
      try {
        const r = await fetch("/api/feed");
        if (!r.ok) throw Error();
        const next: Stream = await r.json();
        if (active) {
          set((old) =>
            old && JSON.stringify(old) === JSON.stringify(next) ? old : next,
          );
          lost(false);
        }
      } catch {
        if (active) lost(true);
      }
      if (active) t = setTimeout(poll, 3000);
    }
    void poll();
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, []);
  const label = (
    <b>
      <Radio size={19} />
      {offline ? "Offline" : "Live"}
    </b>
  );
  const empty = !data
    ? "Connecting…"
    : !data.items.length
      ? "Waiting for the first discovery"
      : null;
  if (!live)
    return (
      <footer>
        {label}
        {empty ??
          data?.items.slice(0, 3).map((e) => (
            <span key={e.elementId}>
              {e.emoji} {e.handle ?? "Someone"} discovered{" "}
              <strong>{e.name}</strong>
            </span>
          ))}
      </footer>
    );
  return (
    <section className="broadcast">
      <h1>{label} Discoveries</h1>
      <div className="totals">
        {Object.entries(data?.totals ?? {}).map(([key, value]) => (
          <span key={key}>
            <strong>{value}</strong> {key === "nfts" ? "NFTs" : key}
          </span>
        ))}
      </div>
      {empty ??
        data?.items.slice(0, 6).map((e) => (
          <div className="story" key={e.elementId}>
            <span>{e.emoji}</span>
            <strong>{e.name}</strong>
            {e.handle && <span>by {e.handle}</span>}
          </div>
        ))}
    </section>
  );
}
