import { test, expect, beforeAll } from "vitest";
import { privateKeyToAccount, generatePrivateKey } from "viem/accounts";
import { createTestDb } from "./helpers/db";
import { loginMessage } from "@/lib/auth/message";
import { APP_NAME } from "@/config/game";
import { verifyLogin, createNonce, AuthError } from "@/lib/auth/nonce";
import { book } from "@/lib/db/schema";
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
