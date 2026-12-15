import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { sql } from "drizzle-orm";
import { db } from "./helpers/game";
import { POST as challenge } from "@/app/api/foil/challenge/route";
import { POST as verify } from "@/app/api/foil/verify/route";
import { verifyDiscovery } from "@/lib/chain/client";
import { kub, solGenesis } from "@/lib/chain/kub";
import { MEMO, owned } from "@/lib/chain/foil";

vi.mock("@/lib/auth/session", () => ({ requirePlayer: async () => 1 }));
vi.mock("@/lib/chain/client", () => ({ verifyDiscovery: vi.fn() }));
vi.mock("@/lib/db/client", async (original) => ({
  ...(await original<typeof import("@/lib/db/client")>()),
  getDb: () => db,
}));

const contract = "0x" + "1".repeat(40);
const owner = "0x" + "2".repeat(40);
const hash = "0x" + "3".repeat(64);
const signer = "11111111111111111111111111111111";
const signature = "4".repeat(88);
const request = (body: object) =>
  new Request("http://localhost/api/foil", {
    method: "POST",
    body: JSON.stringify(body),
  });

let tx: unknown;
let element: number;
beforeEach(async () => {
  vi.stubEnv("DISCOVERY_CONTRACT_ADDRESS", contract);
  vi.stubEnv("ENABLE_SOLANA", "true");
  vi.stubEnv("SOLANA_RPC", "https://solana.invalid");
  vi.mocked(verifyDiscovery).mockResolvedValue(owner);
  tx = null;
  vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
    const { method, params } = JSON.parse(String(init.body));
    if (method === "getGenesisHash")
      return Response.json({ result: solGenesis });
    if (
      method !== "getTransaction" ||
      params[0] !== signature ||
      params[1].commitment !== "finalized"
    )
      throw Error("Unexpected RPC");
    return Response.json({ result: tx });
  });
  await db.execute(
    sql`update players set wallet=${owner},account_kind='google' where id=1`,
  );
  const row = (
    await db.execute(sql`select id from elements order by id limit 1`)
  ).rows[0];
  element = Number(row.id);
  await db.execute(sql`insert into mint_jobs(element_id,to_wallet,scope,status,tx_hash,token_id)
    values(${element},${owner},${kub.id + ":" + contract},'done',${hash},7)`);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

async function issue() {
  const response = await challenge(request({ element, signer }));
  expect(response.status).toBe(200);
  const { memo, nonce } = await response.json();
  expect(memo).toBe(
    ["wtm:v1", kub.id, contract, 7, hash, nonce, signer].join(":"),
  );
  return { memo, submit: () => verify(request({ nonce, signature })) };
}
function receipt(memo: string, pubkey = signer) {
  return {
    meta: { err: null },
    transaction: {
      signatures: [signature],
      message: {
        accountKeys: [{ pubkey, signer: true }],
        instructions: [{ programId: MEMO, parsed: memo }],
      },
    },
  };
}

test("waits for finality, saves foil once and rejects replay", async () => {
  const { memo, submit } = await issue();
  expect((await submit()).status).toBe(425);
  tx = receipt(memo);
  expect((await submit()).status).toBe(200);
  expect((await owned(db, 1, element)).signature).toBe(signature);
  expect((await submit()).status).toBe(410);
  expect((await challenge(request({ element, signer }))).status).toBe(409);
});

test("rejects wrong signer, modified memo and transferred NFT without consuming challenge", async () => {
  const { memo, submit } = await issue();
  tx = receipt(memo, MEMO);
  expect((await submit()).status).toBe(409);
  tx = receipt(memo + ":tampered");
  expect((await submit()).status).toBe(409);
  tx = receipt(memo);
  vi.mocked(verifyDiscovery).mockResolvedValueOnce(contract);
  expect((await submit()).status).toBe(409);
  expect((await owned(db, 1, element)).signature).toBeNull();
  expect((await submit()).status).toBe(200);
});
