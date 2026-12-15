import { kub } from "@/lib/chain/kub";
import { requirePlayer } from "@/lib/auth/session";
import { getDb, rows } from "@/lib/db/client";
import { checkedShop, paymentLog, credit } from "@/lib/chain/pack";
import { rpc } from "@/lib/chain/rpc";
import { sql } from "drizzle-orm";
import type { Address } from "viem";
export async function POST(req: Request) {
  const id = await requirePlayer().catch(() => null);
  if (!id) return new Response(null, { status: 401 });
  try {
    const { order, hash } = await req.json();
    if (
      ![order, hash].every(
        (v) => typeof v === "string" && /^0x[a-f0-9]{64}$/.test(v),
      )
    )
      throw Error();
    const db = await getDb();
    const [buyer] = await rows<{ wallet: Address; proof: string | null }>(
      db,
      sql`select wallet,proof from players p join orders o on o.player_id=p.id where p.id=${id} and o.id=${order}`,
    );
    if (!buyer) throw Error();
    if (buyer.proof?.startsWith(kub.id + ":" + hash + ":"))
      return Response.json({ credited: true });
    const s = await checkedShop();
    const receipt = await rpc.getTransactionReceipt({ hash });
    const index = paymentLog(receipt, s, buyer.wallet, order);
    if (
      index === null ||
      !(await credit(db, id, order, s.scope, s.amount, hash, index))
    )
      throw Error();
    return Response.json({ credited: true });
  } catch {
    return new Response(null, { status: 409 });
  }
}
