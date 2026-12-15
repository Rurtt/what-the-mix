import { requirePlayer } from "@/lib/auth/session";
import { getDb, rows } from "@/lib/db/client";
import { checkedShop } from "@/lib/chain/pack";
import { sql } from "drizzle-orm";
import { keccak256, toBytes } from "viem";
export async function POST() {
  const id = await requirePlayer().catch(() => null);
  if (!id) return new Response(null, { status: 401 });
  try {
    const config = await checkedShop();
    const db = await getDb();
    const order = keccak256(toBytes(crypto.randomUUID()));
    const [buyer] = await rows<{ wallet: string }>(
      db,
      sql`select wallet from players where id=${id} and account_kind='google'`,
    );
    if (!buyer || buyer.wallet.toLowerCase() === config.treasury.toLowerCase())
      return new Response(null, { status: 403 });
    await db.execute(
      sql`insert into orders(id,player_id,scope,amount) values(${order},${id},${config.scope},${config.amount})`,
    );
    return Response.json({ ...config, order, buyer: buyer.wallet });
  } catch {
    return new Response(null, { status: 503 });
  }
}
