import { test, expect, vi, afterEach } from "vitest";
import { SignJWT, exportJWK, generateKeyPair } from "jose";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import { sql } from "drizzle-orm";
import { db } from "./helpers/game";
import { POST as nonce } from "@/app/api/auth/nonce/route";
import { POST as link } from "@/app/api/auth/link/route";
import { POST as verify } from "@/app/api/auth/verify/route";
import { setSession, requirePlayer } from "@/lib/auth/session";
import { login, linkGoogle } from "@/lib/auth/guestWallet";
import { claimWithGoogle } from "@/lib/client/claim";

const jar = vi.hoisted(() => new Map<string, string>());
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (key: string) => ({ value: jar.get(key) }),
    set: (key: string, value: string) => jar.set(key, value),
  }),
}));
vi.mock("@/lib/db/client", async (original) => ({
  ...(await original<typeof import("@/lib/db/client")>()),
  getDb: () => db,
}));
afterEach(() => {
  jar.clear();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
const keys = await generateKeyPair("ES256");
const jwk = {
  ...(await exportJWK(keys.publicKey)),
  kid: "citadel-test",
  alg: "ES256",
};
const endpoint =
  "https://api.web3auth.io/citadel-service/.well-known/jwks.json";
test.each(["web3auth_threshold_key", "web3auth_app_key"])(
  "v11 %s links guest and signs back into same player",
  async (type) => {
    vi.stubEnv("NEXT_PUBLIC_WEB3AUTH_CLIENT_ID", "test-client");
    vi.stubEnv("SESSION_SECRET", crypto.randomUUID());
    vi.stubGlobal("window", { location: { search: "" } });
    const statuses: number[] = [];
    vi.stubGlobal("fetch", async (url: string | URL, init: RequestInit) => {
      if (String(url) === endpoint) return Response.json({ keys: [jwk] });
      if (String(url) === "https://api-auth.web3auth.io/jwks")
        return Response.json({ keys: [] });
      if (String(url) === "/api/auth/nonce") return nonce();
      const handler = String(url) === "/api/auth/link" ? link : verify;
      const response = await handler(
        new Request("http://localhost" + url, init),
      );
      statuses.push(response.status);
      return response;
    });
    const account = privateKeyToAccount(generatePrivateKey());
    const issue = (
      issuer: string,
      key: typeof keys.privateKey,
      audience = "test-client",
    ) =>
      new SignJWT({
        wallets: [
          { type, curve: "secp256k1", public_key: account.publicKey.slice(2) },
        ],
      })
        .setProtectedHeader({ alg: "ES256", kid: jwk.kid })
        .setIssuer(issuer)
        .setAudience(audience)
        .setExpirationTime("5m")
        .sign(key);
    const valid = await issue("web3auth.io", keys.privateKey);
    const claim = (guest: boolean, idToken = valid) =>
      claimWithGoogle({
        getSigner: async () => ({
          idToken,
          address: account.address,
          signMessage: (message: string) => account.signMessage({ message }),
        }),
        link: linkGoogle,
        login,
        isGuest: () => guest,
        timeoutMs: 5000,
      });
    await setSession(1);
    const wrongKey = await generateKeyPair("ES256");
    for (const invalid of [
      await issue("web3auth.io", wrongKey.privateKey),
      await issue("web3auth.io", keys.privateKey, "wrong-project"),
      await issue("https://api-auth.web3auth.io", keys.privateKey),
      await issue("https://invalid.example", keys.privateKey),
    ]) {
      expect(await claim(true, invalid)).toBe("failed");
      expect(await claim(false, invalid)).toBe("failed");
      expect(await requirePlayer()).toBe(1);
    }
    expect(statuses.splice(0)).toEqual(Array(8).fill(401));
    const result = await claim(true);
    expect(statuses).toEqual([200]);
    expect(result).toBe("linked");
    expect(await requirePlayer()).toBe(1);
    jar.clear();
    expect(await claim(false)).toBe("logged_in");
    expect(await requirePlayer()).toBe(1);
    expect(statuses).toEqual([200, 200]);
    expect(
      (
        await db.execute(
          sql`select account_kind,wallet from players where id=1`,
        )
      ).rows[0],
    ).toMatchObject({
      account_kind: "google",
      wallet: account.address.toLowerCase(),
    });
  },
);
