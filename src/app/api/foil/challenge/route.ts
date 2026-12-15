import { getDb } from "@/lib/db/client";
import { requirePlayer } from "@/lib/auth/session";
import { owned, assertCluster, solana } from "@/lib/chain/foil";
import { foils } from "@/lib/db/schema";
import { PublicKey } from "@solana/web3.js";
export async function POST(req: Request) {
  const id = await requirePlayer().catch(() => null);
  if (!id) return new Response(null, { status: 401 });
  try {
    const { element, signer } = await req.json();
    if (
      typeof signer !== "string" ||
      new PublicKey(signer).toBase58() !== signer
    )
      throw Error();
    assertCluster(await solana("getGenesisHash", []));
    const db = await getDb(),
      j = await owned(db, id, element),
      nonce = crypto.randomUUID();
    if (j.signature) throw Error();
    const memo = ["wtm:v1", j.scope, j.token_id, j.tx_hash, nonce, signer].join(
      ":",
    );
    await db
      .insert(foils)
      .values({
        nonce,
        player_id: id,
        element_id: element,
        scope: j.scope,
        signer,
        memo,
        expires_at: new Date(Date.now() + 600000),
      });
    return Response.json({ nonce, memo });
  } catch {
    return new Response(null, { status: 409 });
  }
}
