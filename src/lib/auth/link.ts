import { sql } from "drizzle-orm";
import { rows, type Db } from "../db/client";
import { withSignedNonce, type SignedLogin } from "./nonce";

/** The session's player is not a guest (already google, or gone). */
export class LinkConflict extends Error {}

export type LinkResult =
  | { linked: true; playerId: number }
  | { linked: false; reason: "google_has_progress"; playerId: number };

/**
 * Swap only: the guest row takes the verified Google wallet when no row has it yet.
 * The player id is kept, so the book, solved pairs, discoveries and today's usage follow.
 * Queued mint jobs and pack split wallets move too; sent and done jobs never move.
 * The caller must verify the Google idToken for `address` first.
 */
export async function linkGuest(
  db: Db,
  p: SignedLogin & { guestId: number },
): Promise<LinkResult> {
  return withSignedNonce(db, p, async (tx) => {
    const google = p.address.toLowerCase();
    const [guest] = await rows<{ wallet: string; account_kind: string }>(
      tx,
      sql`select wallet,account_kind from players where id=${p.guestId} for update`,
    );
    if (guest?.account_kind !== "guest") throw new LinkConflict();
    const [owner] = await rows<{ id: number }>(
      tx,
      sql`update players set account_kind='google' where wallet=${google} returning id`,
    );
    // The session already is this wallet's row (signed in before account kinds existed).
    if (owner?.id === p.guestId) return { linked: true, playerId: p.guestId };
    if (owner)
      return {
        linked: false,
        reason: "google_has_progress",
        playerId: owner.id,
      };
    const from = guest.wallet;
    await tx.execute(
      sql`update players set wallet=${google},account_kind='google' where id=${p.guestId}`,
    );
    await tx.execute(
      sql`update mint_jobs set to_wallet=${google} where to_wallet=${from} and status='queued'`,
    );
    await tx.execute(
      sql`update pack_splits set
        payer_wallet=case when payer_wallet=${from} then ${google} else payer_wallet end,
        a_wallet=case when a_wallet=${from} then ${google} else a_wallet end,
        b_wallet=case when b_wallet=${from} then ${google} else b_wallet end,
        result_wallet=case when result_wallet=${from} then ${google} else result_wallet end
      where ${from} in (payer_wallet,a_wallet,b_wallet,result_wallet)`,
    );
    return { linked: true, playerId: p.guestId };
  });
}
