import { verifyMessage, type Address, type Hex } from "viem";
import { sql } from "drizzle-orm";
import { loginMessage } from "./message";
import { randomHandle } from "./handle";
import type { Db, Tx } from "../db/client";
import { nonces, players } from "../db/schema";
export class AuthError extends Error {}
export async function createNonce(db: Db, now: Date) {
  const nonce = crypto.randomUUID();
  await db
    .insert(nonces)
    .values({ nonce, expires_at: new Date(+now + 300000) });
  return nonce;
}
export type SignedLogin = {
  address: Address;
  origin: string;
  nonce: string;
  now: Date;
  signature: Hex;
};
/** Checks the login signature, then runs `body` in a transaction that consumes the nonce first. Throws AuthError on a bad signature or a used/expired nonce. */
export async function withSignedNonce<T>(
  db: Db,
  p: SignedLogin,
  body: (tx: Tx) => Promise<T>,
): Promise<T> {
  if (
    !(await verifyMessage({ ...p, message: loginMessage(p) }).catch(
      () => false,
    ))
  )
    throw new AuthError();
  return db.transaction(async (tx) => {
    const [used] = await tx
      .update(nonces)
      .set({ used_at: p.now })
      .where(
        sql`nonce=${p.nonce} and used_at is null and expires_at>${p.now.toISOString()}`,
      )
      .returning();
    if (!used) throw new AuthError();
    return body(tx);
  });
}
export async function verifyLogin(
  db: Db,
  p: SignedLogin & { google?: boolean; invite?: string },
) {
  return withSignedNonce(db, p, async (tx) => {
    const wallet = p.address.toLowerCase();
    const [player] = await tx
      .insert(players)
      .values({
        wallet,
        handle: randomHandle(),
        invited_by: p.invite
          ? sql`(select id from players where invite_code=${p.invite}::uuid and wallet<>${wallet})`
          : null,
        account_kind: p.google ? "google" : "guest",
      })
      // Upgrade to google on a verified Google login; never downgrade.
      .onConflictDoUpdate({
        target: players.wallet,
        set: p.google ? { wallet, account_kind: "google" } : { wallet },
      })
      .returning();
    await tx.execute(
      sql`insert into player_elements(player_id,element_id) select ${player.id},id from elements where is_start on conflict do nothing`,
    );
    return { playerId: player.id };
  });
}
