import { test, expect, vi, afterEach } from "vitest";
import { discoveryScope } from "@/lib/chain/scope";
import { sql } from "drizzle-orm";
import { db, balance } from "./helpers/game";
import { play, eligible } from "./helpers/play";
import { playerStats, type PlayerStats } from "@/lib/stats";

const adds = (s: PlayerStats) =>
  expect(s.list.reduce((t, n) => t + n.earned, 0)).toBe(s.earned);
const contract = "0x1111111111111111111111111111111111111111";
afterEach(() => {
  vi.unstubAllEnvs();
});
const bobHolds91 = () =>
  db.execute(sql`update players set wallet='w91' where id=2`);

test("empty player", async () => {
  const s = await playerStats(db, 1);
  expect(s).toMatchObject({ nfts: 0, uses: 0, earned: 0, list: [] });
  expect(s.items).toBeGreaterThan(0);
  adds(s);
});
test("discoverer sees uses and earnings per item", async () => {
  await eligible();
  await balance(0, 2);
  await bobHolds91();
  await play(92, 91);
  const s = await playerStats(db, 2);
  expect(s.list.find((n) => n.id === 91)).toMatchObject({
    mine: true,
    uses: 1,
    earned: 1,
    name: "Dragon",
  });
  expect(s.list.find((n) => n.id === 92)).toMatchObject({ earned: 0 });
  expect(s).toMatchObject({ nfts: 3, earned: 1 });
  expect(s.uses).toBe(s.list.reduce((t, n) => t + n.uses, 0));
  adds(s);
});
test("same item twice", async () => {
  await eligible();
  await balance(0, 2);
  await bobHolds91();
  await play(91, 91);
  const s = await playerStats(db, 2);
  expect(s.list.find((n) => n.id === 91)?.earned).toBe(2);
  expect(s.earned).toBe(2);
  adds(s);
});
test("held not discovered", async () => {
  await eligible();
  await balance(0, 2);
  await db.execute(sql`update elements set discovered_by=1 where id=91`);
  await bobHolds91();
  await play(92, 91);
  const s = await playerStats(db, 2);
  expect(s.list.find((n) => n.id === 91)).toMatchObject({
    mine: false,
    uses: 0,
    earned: 1,
  });
  expect(s.nfts).toBe(2);
  adds(s);
});
test("newest discovery first, mint status attached", async () => {
  vi.stubEnv("DISCOVERY_CONTRACT_ADDRESS", contract);
  await eligible();
  await db.execute(
    sql`update elements set discovered_at=now()+interval '1 hour' where id=92`,
  );
  await db.execute(
    sql`insert into mint_jobs(element_id,to_wallet,status,tx_hash,scope) values(92,'bob','done','0xabc',${discoveryScope()})`,
  );
  const s = await playerStats(db, 2);
  expect(s.list[0]).toMatchObject({
    id: 92,
    mint: { status: "done", txHash: "0xabc" },
  });
  expect(s.list.find((n) => n.id === 91)?.mint).toBeNull();
});
test("mint from another contract counts as not minted", async () => {
  vi.stubEnv("DISCOVERY_CONTRACT_ADDRESS", contract);
  await eligible();
  await db.execute(
    sql`insert into mint_jobs(element_id,to_wallet,status,tx_hash,scope) values(91,'bob','done','0xold','25925:0xoldcontract')`,
  );
  const s = await playerStats(db, 2);
  expect(s.list.find((n) => n.id === 91)?.mint).toBeNull();
});
