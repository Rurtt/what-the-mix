import Image from "next/image";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { ItemIcon } from "@/components/ItemIcon";
import { APP_NAME } from "@/config/game";
import { getDb } from "@/lib/db/client";
import { requirePlayer } from "@/lib/auth/session";
import { kub } from "@/lib/chain/kub";
import { playerStats, type NftStat } from "@/lib/stats";

export const dynamic = "force-dynamic";
export const metadata = { title: `My NFTs · ${APP_NAME}` };

const num = (n: number) => n.toLocaleString("en-US");
const baht = (satang: number) =>
  (satang / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
const found = (d: Date | null) =>
  d
    ? d.toLocaleString("en-GB", {
        timeZone: "Asia/Bangkok",
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";

// Score screen order: biggest earner first, then most used, then newest.
const ranked = (list: NftStat[]) =>
  [...list].sort(
    (a, b) =>
      b.earned - a.earned ||
      b.uses - a.uses ||
      (b.foundAt?.getTime() ?? 0) - (a.foundAt?.getTime() ?? 0),
  );

function Mint({ mint }: { mint: NftStat["mint"] }) {
  switch (mint?.status) {
    case "done":
      return mint.txHash ? (
        <a
          className="mint done"
          href={kub.blockExplorers.default.url + "/tx/" + mint.txHash}
          target="_blank"
          rel="noreferrer"
        >
          Minted <ExternalLink size={13} aria-label="View on KUB Scan" />
        </a>
      ) : (
        <span className="mint done">Minted</span>
      );
    case "queued":
    case "sent":
      return <span className="mint busy">Minting</span>;
    case "held":
      return <span className="mint held">Link Google to mint</span>;
    default:
      return <span className="mint">Not minted</span>;
  }
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="scores">
      <header>
        <Link href="/" aria-label="Back to board">
          <Image src="/logo.svg" alt={APP_NAME} width={87} height={40} />
        </Link>
        <Link href="/" className="back">
          Back to board
        </Link>
      </header>
      {children}
    </main>
  );
}

export default async function Me() {
  const player = await requirePlayer().catch(() => 0);
  if (!player)
    return (
      <Shell>
        <section className="blank">
          <h1>My NFTs</h1>
          <p>Play a mix first. Your NFTs and earnings show up here.</p>
          <Link className="primary" href="/">
            Play now
          </Link>
        </section>
      </Shell>
    );
  const s = await playerStats(await getDb(), player);
  const rows = ranked(s.list);
  return (
    <Shell>
      <h1>My NFTs</h1>
      {rows.length === 0 ? (
        <section className="blank">
          <p>
            Discover a world-first item to get your first NFT. Every time
            someone else mixes with it, you earn.
          </p>
          <p className="found">{num(s.items)} items found so far</p>
          <Link className="primary" href="/">
            Keep mixing
          </Link>
        </section>
      ) : (
        <table>
          <thead>
            <tr>
              <th scope="col">Rank</th>
              <th scope="col">Item</th>
              <th scope="col">Found</th>
              <th scope="col">Used</th>
              <th scope="col">Earned</th>
              <th scope="col">Mint</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((n, i) => (
              <tr key={n.id} className={i === 0 && n.earned > 0 ? "top" : ""}>
                <td className="rank">{i + 1}</td>
                <th scope="row" className="item">
                  <div>
                    <span aria-hidden="true">
                      <ItemIcon item={n} />
                    </span>
                    <Link href={`/item/${n.slug}`}>{n.name}</Link>
                    {!n.mine && <small className="tag">Held</small>}
                  </div>
                </th>
                <td className="when">{found(n.foundAt)}</td>
                <td className="used">
                  {num(n.uses)}
                  <small>×</small>
                </td>
                <td className="earned">
                  {num(n.earned)}
                  <small> st</small>
                </td>
                <td className="state">
                  <Mint mint={n.mint} />
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row" colSpan={2}>
                Total
                <small>
                  {num(s.nfts)} NFT{s.nfts === 1 ? "" : "s"} ·{" "}
                  {num(s.items)} items found
                </small>
              </th>
              <td className="when" aria-hidden="true" />
              <td className="used">
                {num(s.uses)}
                <small>×</small>
              </td>
              <td className="earned">
                {num(s.earned)}
                <small> st = {baht(s.earned)} ฿</small>
              </td>
              <td className="state" aria-hidden="true" />
            </tr>
          </tfoot>
        </table>
      )}
    </Shell>
  );
}
