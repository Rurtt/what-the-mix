import { test, expect, vi } from "vitest";
import { privateKeyToAccount, generatePrivateKey } from "viem/accounts";
import { sql } from "drizzle-orm";
import { db } from "./helpers/game";
import { POST } from "@/app/api/auth/verify/route";
import { createNonce } from "@/lib/auth/nonce";
import { loginMessage } from "@/lib/auth/message";
import { origin } from "@/lib/auth/origin";
import { setSession } from "@/lib/auth/session";
import { verifyGoogleToken } from "@/lib/auth/google";
vi.mock("@/lib/auth/session", () => ({ setSession: vi.fn() }));
vi.mock("@/lib/auth/google", () => ({ verifyGoogleToken: vi.fn() }));
vi.mock("@/lib/db/client", async (original) => ({
  ...(await original<typeof import("@/lib/db/client")>()),
  getDb: () => db,
}));
async function login(extra: object = {}) {
  const who = privateKeyToAccount(generatePrivateKey());
  const nonce = await createNonce(db, new Date());
  const signature = await who.signMessage({
    message: loginMessage({ address: who.address, origin: origin(), nonce }),
  });
  const res = await POST(
    new Request("http://localhost/api/auth/verify", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ address: who.address, nonce, signature, ...extra }),
    }),
  );
  const row = (
    await db.execute(
      sql`select account_kind from players where wallet=${who.address.toLowerCase()}`,
    )
  ).rows[0] as { account_kind: string } | undefined;
  return { res, who, kind: row?.account_kind };
}
test("bad idToken returns 401 and creates no player", async () => {
  vi.mocked(verifyGoogleToken).mockResolvedValue(false);
  const { res, kind } = await login({ idToken: "bad" });
  expect(res.status).toBe(401);
  expect(kind).toBeUndefined();
  expect(setSession).not.toHaveBeenCalled();
});
test("valid idToken logs in as google", async () => {
  vi.mocked(verifyGoogleToken).mockResolvedValue(true);
  const { res, who, kind } = await login({ idToken: "good" });
  expect(res.status).toBe(200);
  expect(kind).toBe("google");
  expect(verifyGoogleToken).toHaveBeenCalledWith("good", who.address);
});
test("no idToken logs in as guest", async () => {
  vi.mocked(verifyGoogleToken).mockClear();
  const { res, kind } = await login();
  expect(res.status).toBe(200);
  expect(kind).toBe("guest");
  expect(verifyGoogleToken).not.toHaveBeenCalled();
});
