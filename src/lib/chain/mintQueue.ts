import { eq, sql } from "drizzle-orm";
import type { Address, Hex } from "viem";
import { GAME } from "@/config/game";
import { jobs, elements } from "../db/schema";
import { type Db, rows } from "../db/client";
import { bangkokDay } from "../time";
import { itemKey } from "./kub";
export type MintArgs = {
  to: Address;
  itemKey: Hex;
  itemName: string;
  parentA: Hex;
  parentB: Hex;
};
export interface ChainClient {
  scope?: string;
  selected?: number;
  all?: boolean;
  verify?: (hash: Hex, key: Hex, token: bigint, to: Address) => Promise<void>;
  tokenOfItem(key: Hex): Promise<bigint>;
  signMint(args: MintArgs): Promise<{ rawTx: Hex; hash: Hex; nonce?: number }>;
  broadcast(raw: Hex): Promise<void>;
  sponsorBalanceWei(): Promise<bigint>;
  maximumFeeWei(args: MintArgs): Promise<bigint>;
  receipt(hash: Hex): Promise<"pending" | "success" | "reverted">;
}
type Limits = { daily?: bigint; reserve?: bigint };
function wei(s?: string) {
  return s && /^\d+$/.test(s) ? BigInt(s) : undefined;
}
export async function getMintStatus(db: Db, id: number, scope?: string | null) {
  const [j] = await db.select().from(jobs).where(eq(jobs.element_id, id));
  if (!j) return null;
  if (scope !== undefined && (!scope || j.scope !== scope))
    return { status: "inactive" };
  const held =
    j.status === "queued" &&
    !guests() &&
    !(
      await rows(
        db,
        sql`select 1 from players where wallet=${j.to_wallet} and account_kind='google'`,
      )
    ).length;
  return {
    status: held ? "held" : j.status,
    txHash: j.tx_hash ?? undefined,
    tokenId: j.token_id ?? undefined,
  };
}
// Guest mints are held: a queued job runs only once its wallet belongs to a google player. Sent jobs always recover.
const guests = () => process.env.MINT_ALL_DISCOVERIES === "true";
const claimed = () =>
  guests()
    ? sql`(status in ('sent','queued'))`
    : sql`(status='sent' or (status='queued' and exists (select 1 from players where wallet=mint_jobs.to_wallet and account_kind='google')))`;
export async function processMintQueue(
  db: Db,
  chain: ChainClient,
  now: Date,
  limits: Limits = {
    daily: wei(process.env.MINT_DAILY_BUDGET_WEI),
    reserve: wei(process.env.MINT_MIN_RESERVE_WEI),
  },
) {
  const owner = crypto.randomUUID(),
    day = bangkokDay(now);
  try {
    const lease = await rows(
      db,
      sql`insert into locks(name,owner,lease_until) values('mint',${owner},${new Date(+now + GAME.MINT_LEASE_MS).toISOString()}) on conflict(name) do update set owner=excluded.owner,lease_until=excluded.lease_until where locks.lease_until<=${now.toISOString()} returning owner`,
    );
    if (!lease.length) return;
    const [job] = await db
      .select()
      .from(jobs)
      .where(
        sql`${
          chain.scope
            ? chain.all
              ? sql`scope=${chain.scope}`
              : sql`scope=${chain.scope} and element_id=${chain.selected ?? -1}`
            : sql`scope is null`
        } and ${claimed()}`,
      )
      .orderBy(sql`(status='sent') desc,created_at,element_id`)
      .limit(1);
    if (!job) return;
    if (
      chain.scope &&
      job.status === "queued" &&
      (
        await rows(
          db,
          sql`select 1 from mint_jobs where scope=${chain.scope} and status='sent' limit 1`,
        )
      ).length
    )
      return;
    const id = job.element_id;
    const [data] = await rows<{
      slug: string;
      name: string;
      a: string;
      b: string;
    }>(
      db,
      sql`select e.slug,e.name,a.slug a,b.slug b from elements e join recipes r on r.id=e.discovery_recipe_id join elements a on a.id=r.a_id join elements b on b.id=r.b_id where e.id=${id}`,
    );
    const key = itemKey(data.slug);
    const valid = sql`select owner from locks where name='mint' and owner=${owner} for update`;
    if (job.status === "sent") {
      const state = await chain.receipt(job.tx_hash as Hex);
      if (state === "pending") {
        await chain.broadcast(job.raw_tx as Hex);
        return;
      }
      if (state === "reverted") {
        const attempts = job.attempts + 1;
        await db
          .update(jobs)
          .set({
            attempts,
            status:
              chain.scope || attempts >= GAME.MINT_MAX_ATTEMPTS
                ? "failed"
                : "queued",
            last_error: "Reverted",
            pending_nonce: null,
            raw_tx: null,
            tx_hash: null,
            sent_at: null,
            budget_day: null,
            reserved_fee_wei: null,
          })
          .where(
            sql`element_id=${id} and tx_hash=${job.tx_hash} and exists (${valid})`,
          );
        return;
      }
    }
    const token = await chain.tokenOfItem(key);
    if (token) {
      if (chain.scope) {
        if (!chain.verify || !job.tx_hash || job.status !== "sent") return;
        await chain.verify(
          job.tx_hash as Hex,
          key,
          token,
          job.to_wallet as Address,
        );
      }
      await db.transaction(async (tx) => {
        if (!(await rows(tx, valid)).length) return;
        await tx
          .update(jobs)
          .set({ status: "done", token_id: Number(token), raw_tx: null })
          .where(eq(jobs.element_id, id));
        if (!chain.scope)
          await tx
            .update(elements)
            .set({ token_id: Number(token) })
            .where(eq(elements.id, id));
      });
      return;
    }
    const { daily, reserve } = limits;
    if (job.status === "sent" || !daily || reserve === undefined) return;
    const args = {
      to: job.to_wallet as Address,
      itemKey: key,
      itemName: data.name,
      parentA: itemKey(data.a),
      parentB: itemKey(data.b),
    };
    const cost = await chain.maximumFeeWei(args);
    if (
      cost <= 0n ||
      cost > daily ||
      (await chain.sponsorBalanceWei()) - cost < reserve
    )
      return;
    const signed = await db.transaction(async (tx) => {
      if (!(await rows(tx, valid)).length) return;
      const debit = await rows(
        tx,
        sql`insert into mint_usage(day,reserved_wei) values(${day},${cost.toString()}) on conflict(day) do update set reserved_wei=mint_usage.reserved_wei+excluded.reserved_wei where mint_usage.reserved_wei+excluded.reserved_wei<=${daily.toString()}::numeric returning day`,
      );
      if (!debit.length) return;
      const { hash, rawTx, nonce } = await chain.signMint(args);
      await tx
        .update(jobs)
        .set({
          status: "sent",
          pending_nonce: nonce ?? null,
          tx_hash: hash,
          raw_tx: rawTx,
          sent_at: now,
          budget_day: day,
          reserved_fee_wei: cost.toString(),
        })
        .where(eq(jobs.element_id, id));
      return rawTx;
    });
    if (signed) await chain.broadcast(signed);
  } catch {
    /* Leave the saved attempt recoverable on transport failure. */
  } finally {
    await db
      .execute(sql`delete from locks where name='mint' and owner=${owner}`)
      .catch(() => undefined);
  }
}
