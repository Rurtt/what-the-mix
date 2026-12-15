import { test, expect, vi, beforeEach } from "vitest";
import { privateKeyToAccount, generatePrivateKey } from "viem/accounts";
import { sql } from "drizzle-orm";
import { db } from "./helpers/game";
import { POST } from "@/app/api/auth/link/route";
import { createNonce, AuthError } from "@/lib/auth/nonce";
import { loginMessage } from "@/lib/auth/message";
import { origin } from "@/lib/auth/origin";
import { requirePlayer, setSession } from "@/lib/auth/session";
import { verifyGoogleToken } from "@/lib/auth/google";
vi.mock("@/lib/auth/session", () => ({
  requirePlayer: vi.fn(),
  setSession: vi.fn(),
}));
vi.mock("@/lib/auth/google", () => ({ verifyGoogleToken: vi.fn() }));
vi.mock("@/lib/db/client", async (original) => ({
  ...(await original<typeof import("@/lib/db/client")>()),
  getDb: () => db,
}));
beforeEach(() => {
  vi.mocked(setSession).mockClear();
  vi.mocked(requirePlayer).mockResolvedValue(1);
  vi.mocked(verifyGoogleToken).mockResolvedValue(true);
});
async function link(body: object = {}) {
  const who = privateKeyToAccount(generatePrivateKey());
  const nonce = await createNonce(db, new Date());
  const signature = await who.signMessage({
    message: loginMessage({ address: who.address, origin: origin(), nonce }),
  });
  return POST(
    new Request("http://localhost/api/auth/link", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        address: who.address,
        nonce,
        signature,
        idToken: "t",
        ...body,
      }),
    }),
  );
}
test("swap sets session to the same player", async () => {
  const res = await link();
  expect(res.status).toBe(200);
  expect(await res.json()).toEqual({ linked: true, playerId: 1 });
  expect(setSession).toHaveBeenCalledWith(1);
});
test("no session returns 401", async () => {
  vi.mocked(requirePlayer).mockRejectedValue(new AuthError());
  expect((await link()).status).toBe(401);
});
test("bad idToken returns 401 and changes nothing", async () => {
  vi.mocked(verifyGoogleToken).mockResolvedValue(false);
  expect((await link()).status).toBe(401);
  expect(
    (await db.execute(sql`select account_kind from players where id=1`))
      .rows[0],
  ).toEqual({ account_kind: "guest" });
  expect(setSession).not.toHaveBeenCalled();
});
test("missing idToken returns 400", async () => {
  expect((await link({ idToken: undefined })).status).toBe(400);
});
test("google session returns 409", async () => {
  await db.execute(sql`update players set account_kind='google' where id=1`);
  expect((await link()).status).toBe(409);
  expect(setSession).not.toHaveBeenCalled();
});
