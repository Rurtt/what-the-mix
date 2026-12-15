import { test, expect, beforeAll } from "vitest";
import { privateKeyToAccount, generatePrivateKey } from "viem/accounts";
import { createTestDb } from "./helpers/db";
import { loginMessage } from "@/lib/auth/message";
import { APP_NAME } from "@/config/game";
import { verifyLogin, createNonce, AuthError } from "@/lib/auth/nonce";
import { book, players } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
let db: Awaited<ReturnType<typeof createTestDb>>;
beforeAll(async () => {
  db = await createTestDb();
});
const account = () => privateKeyToAccount(generatePrivateKey());
const user = account(),
  now = new Date();
async function signed() {
  const p = {
    origin: "https://game.test",
    address: user.address,
    nonce: await createNonce(db, now),
  };
  return {
    ...p,
    now,
    signature: await user.signMessage({ message: loginMessage(p) }),
  };
}
test("wallet sign-in identifies the same game shown to players", () => {
  const message = loginMessage({
    address: user.address,
    origin: "https://game.test",
    nonce: "test-nonce",
  });
  expect(APP_NAME).toBe("WHAT THE MIX?!");
  expect(message.split("\n")[0]).toBe(`Sign in to ${APP_NAME}`);
});
test("signature creates one player with starters and consumes nonce", async () => {
  const p = await signed(),
    first = await verifyLogin(db, p);
  expect(await db.select().from(book)).toHaveLength(4);
  await expect(verifyLogin(db, p)).rejects.toThrow(AuthError);
  expect(await verifyLogin(db, await signed())).toEqual(first);
});
test.each([
  { now: new Date(+now + 300001) },
  { address: account().address },
  { origin: "https://wrong.test" },
])("reject %o", async (change) => {
  await expect(
    verifyLogin(db, { ...(await signed()), ...change }),
  ).rejects.toThrow(AuthError);
});
async function signedBy(who: ReturnType<typeof account>) {
  const p = {
    origin: "https://game.test",
    address: who.address,
    nonce: await createNonce(db, now),
  };
  return {
    ...p,
    now,
    signature: await who.signMessage({ message: loginMessage(p) }),
  };
}
const kindOf = async (id: number) =>
  (await db.select().from(players).where(eq(players.id, id)))[0].account_kind;
test("login without google creates guest", async () => {
  const { playerId } = await verifyLogin(db, await signedBy(account()));
  expect(await kindOf(playerId)).toBe("guest");
});
test("login with google creates google", async () => {
  const { playerId } = await verifyLogin(db, {
    ...(await signedBy(account())),
    google: true,
  });
  expect(await kindOf(playerId)).toBe("google");
});
test("google login upgrades existing guest row", async () => {
  const who = account();
  const guest = await verifyLogin(db, await signedBy(who));
  const google = await verifyLogin(db, {
    ...(await signedBy(who)),
    google: true,
  });
  expect(google.playerId).toBe(guest.playerId);
  expect(await kindOf(guest.playerId)).toBe("google");
});
test("guest login never downgrades google", async () => {
  const who = account();
  const { playerId } = await verifyLogin(db, {
    ...(await signedBy(who)),
    google: true,
  });
  await verifyLogin(db, await signedBy(who));
  expect(await kindOf(playerId)).toBe("google");
});
