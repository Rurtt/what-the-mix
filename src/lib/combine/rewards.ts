import { GAME } from "@/config/game";
import type { elements } from "../db/schema";
export type Element = typeof elements.$inferSelect;
export type HolderReader = (
  tokenIds: number[],
) => Promise<{ block: bigint; wallets: Map<number, string> }>;
export class HolderError extends Error {}
export const unavailable: HolderReader = async () => {
  throw new HolderError();
};
export async function shares(
  read: HolderReader,
  payer: string,
  a: Element,
  b: Element,
  result: Element,
  skipOutput = false,
) {
  const ids = [a, b, skipOutput ? null : result].map((e) =>
    e && !e.is_start && e.discovered_by && e.depth >= GAME.REWARD_MIN_DEPTH
      ? e.token_id
      : null,
  );
  const tokens = [...new Set(ids.filter((v): v is number => v !== null))];
  const snapshot = tokens.length
    ? await read(tokens).catch(() => {
        throw new HolderError();
      })
    : null;
  const [a_wallet, b_wallet, result_wallet] = ids.map((token) => {
    if (!token) return null;
    const wallet = snapshot?.wallets.get(token)?.toLowerCase();
    if (!wallet) throw new HolderError();
    return wallet === payer ? null : wallet;
  });
  const a_satang = a_wallet ? GAME.INPUT_SHARE_SATANG : 0,
    b_satang = b_wallet ? GAME.INPUT_SHARE_SATANG : 0,
    result_satang = result_wallet ? GAME.RESULT_SHARE_SATANG : 0;
  return {
    a_wallet,
    b_wallet,
    result_wallet,
    a_satang,
    b_satang,
    result_satang,
    snapshot_block: snapshot?.block ?? null,
    team_satang:
      (GAME.PACK_PRICE_THB * 100) / GAME.PACK_SIZE -
      a_satang -
      b_satang -
      result_satang,
  };
}
