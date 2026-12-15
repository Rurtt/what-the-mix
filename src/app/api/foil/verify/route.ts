import { getDb, rows } from "@/lib/db/client";
import { requirePlayer } from "@/lib/auth/session";
import {
  owned,
  assertCluster,
  solana,
  validMemo,
  consume,
} from "@/lib/chain/foil";
import { sql } from "drizzle-orm";
export async function POST(req: Request) {
  const id = await requirePlayer().catch(() => null);
  if (!id) return new Response(null, { status: 401 });
  try {
    const { nonce, signature } = await req.json();
    if (
      typeof signature !== "string" ||
      !/^[1-9A-HJ-NP-Za-km-z]{64,88}$/.test(signature)
    )
      throw Error();
    const db = await getDb();
    const [f] = await rows<{
      element_id: number;
      scope: string;
      signer: string;
      memo: string;
    }>(
      db,
      sql`select * from foils where nonce=${nonce} and player_id=${id} and signature is null and expires_at>now()`,
    );
    if (!f) return new Response(null, { status: 410 });
    assertCluster(await solana("getGenesisHash", []));
    const tx = await solana("getTransaction", [
      signature,
      {
        commitment: "finalized",
        encoding: "jsonParsed",
        maxSupportedTransactionVersion: 0,
      },
    ]);
    if (!tx) return new Response(null, { status: 425 });
    if (
      !validMemo(tx, f.signer, f.memo) ||
      tx.transaction.signatures[0] !== signature
    )
      throw Error();
    const j = await owned(db, id, f.element_id);
    if (
      j.scope !== f.scope ||
      f.memo !==
        ["wtm:v1", j.scope, j.token_id, j.tx_hash, nonce, f.signer].join(":") ||
      !(await consume(db, id, nonce, signature))
    )
      throw Error();
    return Response.json({ signature });
  } catch {
    return new Response(null, { status: 409 });
  }
}
