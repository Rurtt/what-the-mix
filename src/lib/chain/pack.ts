import { kub, packUnits, testnet } from "./kub";
import { sql } from "drizzle-orm";
import {
  parseEventLogs,
  erc20Abi,
  isAddress,
  zeroAddress,
  type TransactionReceipt,
  type Address,
  type Hex,
} from "viem";
import { rows, type Db } from "../db/client";
import { rpc } from "./rpc";
import { shopAbi } from "./shop";
export { steps } from "./shop";
export function settings() {
  const {
    USDT_ADDRESS: token,
    PACK_TREASURY: treasury,
    PACK_CHECKOUT: shop,
    PACK_PRICE_UNITS: amount,
    ENABLE_USDT,
  } = process.env;
  if (
    ENABLE_USDT !== "true" ||
    !token ||
    !shop ||
    !treasury ||
    !isAddress(token) ||
    !isAddress(shop) ||
    !isAddress(treasury) ||
    [shop, token, treasury].includes(zeroAddress) ||
    amount !== packUnits ||
    !/^[1-9][0-9]*$/.test(amount)
  )
    throw Error("Checkout disabled");
  return {
    token,
    treasury,
    shop,
    amount,
    scope: [String(kub.id), shop, token, treasury].join(":").toLowerCase(),
  };
}
export async function checkedShop() {
  const s = settings();
  if ((await rpc.getChainId()) !== kub.id) throw Error("Wrong chain");
  const target = { address: s.shop, abi: shopAbi };
  const [token, price, treasury, decimals, symbol] = await Promise.all([
    rpc.readContract({ ...target, functionName: "token" }),
    rpc.readContract({ ...target, functionName: "price" }),
    rpc.readContract({ ...target, functionName: "treasury" }),
    rpc.readContract({
      address: s.token,
      abi: erc20Abi,
      functionName: "decimals",
    }),
    rpc.readContract({
      address: s.token,
      abi: erc20Abi,
      functionName: "symbol",
    }),
  ]);
  if (
    token.toLowerCase() !== s.token.toLowerCase() ||
    treasury.toLowerCase() !== s.treasury.toLowerCase() ||
    decimals !== 6 ||
    symbol !== (testnet ? "mUSDT" : "USDT") ||
    String(price) !== s.amount
  )
    throw Error("Checkout mismatch");
  return s;
}
export function paymentLog(
  receipt: TransactionReceipt,
  s: ReturnType<typeof settings>,
  buyer: Address,
  order: Hex,
) {
  const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
  if (
    receipt.status !== "success" ||
    !receipt.to ||
    !same(receipt.to, s.shop) ||
    !same(receipt.from, buyer)
  )
    return null;
  const purchase = parseEventLogs({
    abi: shopAbi,
    eventName: "PackPurchased",
    logs: receipt.logs,
  }).find(
    (l) =>
      same(l.address, s.shop) &&
      l.args.orderId === order &&
      same(l.args.buyer, buyer) &&
      String(l.args.amount) === s.amount,
  );
  const transfer = parseEventLogs({
    abi: erc20Abi,
    eventName: "Transfer",
    logs: receipt.logs,
  }).find(
    (l) =>
      same(l.address, s.token) &&
      same(l.args.from, buyer) &&
      same(l.args.to, s.treasury) &&
      String(l.args.value) === s.amount,
  );
  return purchase && transfer ? purchase.logIndex : null;
}
export async function credit(
  db: Db,
  id: number,
  order: string,
  scope: string,
  amount: string,
  hash: string,
  index: number,
) {
  return db.transaction(async (tx) => {
    const proof = kub.id + ":" + hash.toLowerCase() + ":" + index;
    const result = await rows(
      tx,
      sql`update orders set proof=${proof} where id=${order} and scope=${scope} and amount=${amount} and player_id=${id} and proof is null returning id`,
    );
    if (!result.length) return false;
    await tx.execute(
      sql`update players set paid_balance=paid_balance+100 where id=${id}`,
    );
    return true;
  });
}
