import { test, expect, beforeEach } from "vitest";
import { sql } from "drizzle-orm";
import { privateKeyToAccount, generatePrivateKey } from "viem/accounts";
import { db, now } from "./helpers/game";
import { createNonce, AuthError } from "@/lib/auth/nonce";
import { loginMessage } from "@/lib/auth/message";
import { linkGuest, LinkConflict } from "@/lib/auth/link";
import { getBalance } from "@/lib/combine/quota";

const GUEST = "0x00000000000000000000000000000000000000aa";
const ORIGIN = "https://game.test";
let google: ReturnType<typeof privateKeyToAccount>;
const one = async <T>(q: ReturnType<typeof sql>) =>
  (await db.execute(q)).rows[0] as T;

async function signed(who = google) {
  const nonce = await createNonce(db, now);
  return {
    address: who.address,
    origin: ORIGIN,
    nonce,
    now,
    signature: await who.signMessage({
      message: loginMessage({ address: who.address, origin: ORIGIN, nonce }),
    }),
  };
}

beforeEach(async () => {
  google = privateKeyToAccount(generatePrivateKey());
  // Player 1 (helpers: has every starter) becomes a guest with progress.
  await db.execute(sql`update players set wallet=${GUEST} where id=1`);
  await db.execute(
    sql`insert into elements(id,slug,name,emoji,depth,discovered_by,discovered_at) values (11,'steam','Steam','♨️',1,1,now()),(12,'lava','Lava','🌋',1,2,now())`,
  );
  await db.execute(
    sql`insert into recipes(id,a_id,b_id,result_id) values (1,1,2,11)`,
  );
  await db.execute(
    sql`insert into player_recipes(player_id,recipe_id) values (1,1)`,
  );
  await db.execute(
    sql`insert into player_elements(player_id,element_id) values (1,11)`,
  );
  await db.execute(
    sql`insert into mint_jobs(element_id,to_wallet,status) values (11,${GUEST},'queued'),(12,${GUEST},'done')`,
  );
  await db.execute(
    sql`insert into daily_usage(player_id,day,free_used) values (1,'2026-12-14',10)`,
  );
  await db.execute(
    sql`insert into pack_splits(player_id,recipe_id,payer_wallet,day,team_satang,result_wallet,result_satang) values (1,1,${GUEST},'2026-12-14',18,${GUEST},2)`,
  );
});

test("swap moves progress", async () => {
  const result = await linkGuest(db, { guestId: 1, ...(await signed()) });
  expect(result).toEqual({ linked: true, playerId: 1 });
  const wallet = google.address.toLowerCase();
  expect(
    await one(sql`select wallet,account_kind from players where id=1`),
  ).toEqual({ wallet, account_kind: "google" });
  expect(
    await one(
      sql`select count(*)::int as n from player_elements where player_id=1`,
    ),
  ).toEqual({ n: 5 });
  expect(
    await one(sql`select recipe_id from player_recipes where player_id=1`),
  ).toEqual({ recipe_id: 1 });
  expect(
    await one(sql`select discovered_by from elements where id=11`),
  ).toEqual({ discovered_by: 1 });
  expect(
    (
      await db.execute(
        sql`select element_id,to_wallet from mint_jobs order by element_id`,
      )
    ).rows,
  ).toEqual([
    { element_id: 11, to_wallet: wallet },
    { element_id: 12, to_wallet: GUEST },
  ]);
  expect(
    await one(sql`select payer_wallet,result_wallet from pack_splits`),
  ).toEqual({ payer_wallet: wallet, result_wallet: wallet });
  expect((await getBalance(db, 1, now)).freeLeft).toBe(15);
});

test("existing google row is not merged", async () => {
  const wallet = google.address.toLowerCase();
  await db.execute(
    sql`insert into players(id,wallet,handle,account_kind) values (50,${wallet},'G','google')`,
  );
  const before = (await db.execute(sql`select * from players order by id`))
    .rows;
  const result = await linkGuest(db, { guestId: 1, ...(await signed()) });
  expect(result).toEqual({
    linked: false,
    reason: "google_has_progress",
    playerId: 50,
  });
  expect((await db.execute(sql`select * from players order by id`)).rows).toEqual(
    before,
  );
  expect(
    await one(sql`select to_wallet from mint_jobs where element_id=11`),
  ).toEqual({ to_wallet: GUEST });
});

test("existing google-wallet row from before the deploy is upgraded, not merged", async () => {
  const wallet = google.address.toLowerCase();
  await db.execute(
    sql`insert into players(id,wallet,handle) values (50,${wallet},'G')`,
  );
  const result = await linkGuest(db, { guestId: 1, ...(await signed()) });
  expect(result).toMatchObject({ linked: false, playerId: 50 });
  expect(
    await one(sql`select account_kind from players where id=50`),
  ).toEqual({ account_kind: "google" });
  expect(
    await one(sql`select wallet,account_kind from players where id=1`),
  ).toEqual({ wallet: GUEST, account_kind: "guest" });
});

test("google session cannot link", async () => {
  await db.execute(sql`update players set account_kind='google' where id=1`);
  await expect(
    linkGuest(db, { guestId: 1, ...(await signed()) }),
  ).rejects.toThrow(LinkConflict);
});

test("second link call after swap throws LinkConflict", async () => {
  const [a, b] = [await signed(), await signed()];
  await linkGuest(db, { guestId: 1, ...a });
  await expect(linkGuest(db, { guestId: 1, ...b })).rejects.toThrow(
    LinkConflict,
  );
});

test("concurrent double click: one swap, one conflict", async () => {
  const [a, b] = [await signed(), await signed()];
  const results = await Promise.allSettled([
    linkGuest(db, { guestId: 1, ...a }),
    linkGuest(db, { guestId: 1, ...b }),
  ]);
  expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
  const failed = results.find((r) => r.status === "rejected");
  expect((failed as PromiseRejectedResult).reason).toBeInstanceOf(LinkConflict);
});

test("nonce cannot be reused", async () => {
  const p = await signed();
  await linkGuest(db, { guestId: 1, ...p });
  await expect(linkGuest(db, { guestId: 2, ...p })).rejects.toThrow(AuthError);
});

test("signature from another wallet is rejected", async () => {
  const p = await signed(privateKeyToAccount(generatePrivateKey()));
  await expect(
    linkGuest(db, { guestId: 1, ...p, address: google.address }),
  ).rejects.toThrow(AuthError);
});
