import { kub } from "@/lib/chain/kub";
import { test, expect, vi } from "vitest";
import {
  encodeEventTopics,
  encodeAbiParameters,
  erc20Abi,
  type Address,
  type TransactionReceipt,
} from "viem";
import { paymentLog } from "@/lib/chain/pack";
import { shopAbi } from "@/lib/chain/shop";
import { assertCluster, consume, owned } from "@/lib/chain/foil";
import { db } from "./helpers/game";
import { play } from "./helpers/play";
import { sql } from "drizzle-orm";
import { verifyDiscovery } from "@/lib/chain/client";
vi.mock("@/lib/chain/client", () => ({ verifyDiscovery: vi.fn() }));
const address = (n: number): Address =>
  ("0x" + String(n).repeat(40)) as Address;
const [buyer, token, shop, treasury] = [1, 2, 3, 4].map(address);
const config = {
  token,
  shop,
  treasury,
  amount: "25",
  scope: kub.id + ":" + shop,
};
const order = ("0x" + "a".repeat(64)) as Address;
test("require correct token, transfer, buyer, successful purchase and order", () => {
  const data = encodeAbiParameters([{ type: "uint256" }], [25n]);
  const receipt = {
    status: "success",
    from: buyer,
    to: shop,
    logs: [
      {
        address: token,
        topics: encodeEventTopics({
          abi: erc20Abi,
          eventName: "Transfer",
          args: { from: buyer, to: treasury },
        }),
        data,
        logIndex: 1,
      },
      {
        address: shop,
        topics: encodeEventTopics({
          abi: shopAbi,
          eventName: "PackPurchased",
          args: { buyer, orderId: order },
        }),
        data,
        logIndex: 2,
      },
    ],
  } as unknown as TransactionReceipt;
  expect(paymentLog(receipt, config, buyer, order)).toBe(2);
  expect(
    paymentLog(receipt, { ...config, token: shop }, buyer, order),
  ).toBeNull();
  expect(paymentLog(receipt, config, treasury, order)).toBeNull();
  expect(paymentLog(receipt, config, buyer, "0x00")).toBeNull();
  expect(
    paymentLog({ ...receipt, status: "reverted" }, config, buyer, order),
  ).toBeNull();
  expect(
    paymentLog(
      { ...receipt, logs: receipt.logs.slice(1) },
      config,
      buyer,
      order,
    ),
  ).toBeNull();
});
test("reject wrong Solana cluster, transfer and replay", async () => {
  expect(() =>
    assertCluster(
      kub.id === 25925
        ? "EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG"
        : "5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d",
    ),
  ).not.toThrow();
  expect(() => assertCluster("devnet")).toThrow();
  vi.stubEnv("DISCOVERY_CONTRACT_ADDRESS", shop);
  try {
    await play();
    await db.execute(
      sql`update mint_jobs set status='done',token_id=7,tx_hash='0x01'`,
    );
    await db.execute(
      sql`insert into foils(nonce,player_id,element_id,scope,signer,memo,expires_at) select 'n',1,element_id,scope,'abc','proof',now()+interval '5 minutes' from mint_jobs`,
    );
    const id = Number(
      (await db.execute(sql`select element_id from mint_jobs`)).rows[0]
        .element_id,
    );
    vi.mocked(verifyDiscovery).mockResolvedValue("alice");
    expect((await owned(db, 1, id)).token_id).toBe(7);
    expect(await consume(db, 1, "n", "sig")).toBe(true);
    expect(await consume(db, 1, "n", "sig")).toBe(false);
    expect((await owned(db, 1, id)).signature).toBe("sig");
    vi.mocked(verifyDiscovery).mockResolvedValue("bob");
    await expect(owned(db, 1, id)).rejects.toThrow();
  } finally {
    vi.unstubAllEnvs();
  }
});
