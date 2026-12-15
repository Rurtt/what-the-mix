import { sql } from "drizzle-orm";
import { rows, type Db } from "../db/client";
import { verifyDiscovery } from "./client";
import { discoveryScope } from "./scope";
import { itemKey } from "./kub";
import type { Address, Hex } from "viem";
export const MEMO = "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr";
type Parsed = {
  meta: { err: unknown } | null;
  transaction: {
    message: {
      accountKeys: { pubkey: string; signer: boolean }[];
      instructions: { programId: string; parsed?: unknown }[];
    };
  };
};
export function validMemo(tx: Parsed | null, signer: string, memo: string) {
  if (!tx || tx.meta?.err !== null) return false;
  const { accountKeys, instructions } = tx.transaction.message;
  return (
    accountKeys.some((k) => k.signer && k.pubkey === signer) &&
    instructions.some((i) => i.programId === MEMO && i.parsed === memo)
  );
}
export async function solana(method: string, params: unknown[]) {
  if (process.env.ENABLE_SOLANA !== "true") throw Error("Solana off");
  const result = await fetch(
    process.env.SOLANA_RPC || "https://api.mainnet-beta.solana.com",
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
      signal: AbortSignal.timeout(8000),
    },
  );
  if (!result.ok) throw Error("Solana unavailable");
  return (await result.json()).result;
}
export function assertCluster(genesis: string) {
  if (genesis !== "5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d")
    throw Error("Expected Solana mainnet-beta");
}
export async function owned(db: Db, id: number, element: number) {
  const scope = discoveryScope();
  if (!scope || !Number.isSafeInteger(element)) throw Error("Missing scope");
  const [j] = await rows<{
    wallet: string;
    to_wallet: Address;
    tx_hash: Hex;
    token_id: number;
    slug: string;
    name: string;
    signature: string | null;
  }>(
    db,
    sql`select p.wallet,j.to_wallet,j.tx_hash,j.token_id,e.slug,e.name,
(select signature from foils f where f.player_id=p.id and f.element_id=e.id and f.scope=j.scope and signature is not null limit 1) signature
from mint_jobs j join elements e on e.id=j.element_id join players p on p.id=${id}
where j.element_id=${element} and j.scope=${scope} and j.status='done'`,
  );
  if (
    !j ||
    !j.tx_hash ||
    !j.token_id ||
    (await verifyDiscovery(
      j.tx_hash,
      itemKey(j.slug),
      BigInt(j.token_id),
      j.to_wallet,
    )) !== j.wallet.toLowerCase()
  )
    throw Error("Not owner");
  return { ...j, scope };
}
export async function consume(
  db: Db,
  id: number,
  nonce: string,
  signature: string,
) {
  return (
    (
      await rows(
        db,
        sql`update foils set signature=${signature} where nonce=${nonce} and player_id=${id} and expires_at>now() and signature is null returning nonce`,
      )
    ).length === 1
  );
}
