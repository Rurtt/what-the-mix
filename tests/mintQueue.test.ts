import { test, expect, vi, beforeEach } from "vitest";
import { db, now, tomorrow } from "./helpers/game";
import { play } from "./helpers/play";
import { fees, jobs } from "@/lib/db/schema";
import { sql } from "drizzle-orm";
import {
  processMintQueue,
  getMintStatus,
  type ChainClient,
} from "@/lib/chain/mintQueue";
let chain: ChainClient;
const job = async () => (await db.select().from(jobs))[0];
const run = (date = now) =>
  processMintQueue(db, chain, date, { daily: 10n, reserve: 1n });
beforeEach(async () => {
  // Mint mechanics below assume a claimed (google) owner; guest holds are tested at the end.
  await db.execute(sql`update players set account_kind='google' where id=1`);
  await play();
  chain = {
    tokenOfItem: async () => 0n,
    signMint: vi.fn(async () => ({
      rawTx: "0xab" as const,
      hash: "0xcd" as const,
    })),
    broadcast: vi.fn(async () => {}),
    sponsorBalanceWei: async () => 100n,
    maximumFeeWei: async () => 10n,
    receipt: async () => "pending",
  };
});
test("lease, save before broadcast, crash, pending, success, no re-sign", async () => {
  let saved = false;
  chain.broadcast = vi.fn(async () => {
    const j = await job();
    saved = j.raw_tx === "0xab" && j.tx_hash === "0xcd";
    throw Error();
  });
  await Promise.all([run(), run()]);
  expect(saved).toBe(true);
  expect(chain.broadcast).toHaveBeenCalledTimes(1);
  await run();
  expect(chain.broadcast).toHaveBeenLastCalledWith("0xab");
  expect(await db.select().from(fees)).toMatchObject([{ reserved_wei: "10" }]);
  chain.receipt = async () => "success";
  chain.tokenOfItem = async () => 8n;
  await run(tomorrow);
  expect(chain.signMint).toHaveBeenCalledTimes(1);
  expect(await getMintStatus(db, (await job()).element_id)).toMatchObject({
    status: "done",
    tokenId: 8,
    txHash: "0xcd",
  });
});
test("one in flight, budget exhaustion defers, reset resumes", async () => {
  await play(1, 1, 1, async () => ({ name: "Sun", emoji: "☀️" }));
  await run();
  await run();
  expect(chain.signMint).toHaveBeenCalledTimes(1);
  chain.receipt = async () => "reverted";
  await run();
  await run();
  expect(chain.signMint).toHaveBeenCalledTimes(1);
  await run(tomorrow);
  expect(chain.signMint).toHaveBeenCalledTimes(2);
});
test("missing limits, low balance and rpc outage defer without attempts", async () => {
  await processMintQueue(db, chain, now, {});
  chain.sponsorBalanceWei = async () => 10n;
  await run();
  chain.tokenOfItem = async () => {
    throw Error();
  };
  await run();
  expect(chain.broadcast).not.toHaveBeenCalled();
  expect(await job()).toMatchObject({ status: "queued", attempts: 0 });
});
test("recover already minted", async () => {
  chain.tokenOfItem = async () => 7n;
  await run();
  expect(await job()).toMatchObject({ status: "done", token_id: 7 });
  expect(chain.signMint).not.toHaveBeenCalled();
});
test("five reverts stop", async () => {
  chain.receipt = async () => "reverted";
  for (let i = 0; i < 10; i++)
    await processMintQueue(db, chain, now, { daily: 100n, reserve: 0n });
  expect(await job()).toMatchObject({ status: "failed", attempts: 5 });
});

test("mainnet cannot sign unscoped jobs", async () => {
  await processMintQueue(db, { ...chain, scope: "96:0xabc" }, now, {
    daily: 100n,
    reserve: 0n,
  });
  expect(chain.signMint).not.toHaveBeenCalled();
});

const guest = () =>
  db.execute(sql`update players set account_kind='guest' where id=1`);
test("guest queued job is skipped", async () => {
  await guest();
  await run();
  expect(chain.signMint).not.toHaveBeenCalled();
  expect(await job()).toMatchObject({ status: "queued", attempts: 0 });
});
test("same job mints after the owner becomes google", async () => {
  await guest();
  await run();
  expect(chain.signMint).not.toHaveBeenCalled();
  await db.execute(sql`update players set account_kind='google' where id=1`);
  await run(tomorrow);
  expect(chain.signMint).toHaveBeenCalledTimes(1);
});
test("sent guest job still recovers", async () => {
  await run();
  expect(chain.signMint).toHaveBeenCalledTimes(1);
  await guest();
  chain.receipt = async () => "success";
  chain.tokenOfItem = async () => 8n;
  await run(tomorrow);
  expect(await job()).toMatchObject({ status: "done", token_id: 8 });
});
test("mint status reports a guest's queued job as held", async () => {
  await guest();
  const id = (await job()).element_id;
  expect(await getMintStatus(db, id)).toMatchObject({ status: "held" });
  await db.execute(sql`update players set account_kind='google' where id=1`);
  expect(await getMintStatus(db, id)).toMatchObject({ status: "queued" });
});
