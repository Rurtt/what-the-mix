import { test, expect } from "vitest";
import { sql } from "drizzle-orm";
import { db, now, tomorrow } from "./helpers/game";
import { play } from "./helpers/play";
import { rewardInvite } from "@/lib/combine/referrals";
import { reserveCombine, refundCombine } from "@/lib/combine/quota";
import { createNonce, verifyLogin } from "@/lib/auth/nonce";
import { loginMessage } from "@/lib/auth/message";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
const balance = async () =>
  Number(
    (await db.execute(sql`select bonus_balance from players where id=1`))
      .rows[0].bonus_balance,
  );
test("new login binds once, no credit on failed mix, first success credits once", async () => {
  const code = String(
    (await db.execute(sql`select invite_code from players where id=1`)).rows[0]
      .invite_code,
  );
  const wallet = privateKeyToAccount(generatePrivateKey());
  async function login(invite: string) {
    const data = {
      address: wallet.address,
      nonce: await createNonce(db, now),
      origin: "https://game.test",
    };
    return verifyLogin(db, {
      ...data,
      now,
      invite,
      signature: await wallet.signMessage({ message: loginMessage(data) }),
    });
  }
  const { playerId } = await login(code);
  await login(
    String(
      (await db.execute(sql`select invite_code from players where id=2`))
        .rows[0].invite_code,
    ),
  );
  expect(await balance()).toBe(0);
  expect((await play(1, 999, playerId)).ok).toBe(false);
  expect(await balance()).toBe(0);
  expect((await play(1, 2, playerId)).ok).toBe(true);
  expect(await balance()).toBe(5);
  await play(1, 2, playerId, undefined, undefined, () => tomorrow);
  expect(await balance()).toBe(5);
});
test("self invite blocked, daily cap applies once per friend, Bangkok reset", async () => {
  await expect(
    db.execute(sql`update players set invited_by=id where id=1`),
  ).rejects.toThrow();
  await db.execute(
    sql`insert into players(wallet,handle,invited_by) select 'guest'||g,'Friend'||g,1 from generate_series(1,7) g`,
  );
  const reward = (id: number, time: Date) =>
    db.transaction((tx) => rewardInvite(tx, id, time));
  await Promise.all([3, 3, 4, 5, 6, 7, 8].map((id) => reward(id, now)));
  expect(await balance()).toBe(25);
  await reward(8, tomorrow);
  expect(await balance()).toBe(25);
  await reward(9, tomorrow);
  expect(await balance()).toBe(30);
});
test("referral credits follow free quota and refund once", async () => {
  await db.execute(sql`update players set bonus_balance=5 where id=1`);
  expect((await reserveCombine(db, 1, now))?.source).toBe("free");
  await db.execute(sql`update daily_usage set free_used=15 where player_id=1`);
  const r = await reserveCombine(db, 1, now);
  expect(r?.source).toBe("bonus");
  expect(await balance()).toBe(4);
  await refundCombine(db, 1, r!);
  await refundCombine(db, 1, r!);
  expect(await balance()).toBe(5);
});
