import { test, expect, vi } from "vitest";
import {
  SignJWT,
  createLocalJWKSet,
  exportJWK,
  generateKeyPair,
  type CryptoKey,
} from "jose";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import { verifyGoogleToken, WEB3AUTH_ISSUER } from "@/lib/auth/google";

const AUD = "test-client-id";
const keys = await generateKeyPair("ES256", { extractable: true });
const jwk = { ...(await exportJWK(keys.publicKey)), kid: "k1", alg: "ES256" };
const jwks = createLocalJWKSet({ keys: [jwk] });
const account = privateKeyToAccount(generatePrivateKey());
const other = privateKeyToAccount(generatePrivateKey());
// viem gives 0x04 + x + y; Web3Auth sends the compressed form without 0x.
const compressed = (uncompressed: `0x${string}`) => {
  const x = uncompressed.slice(4, 68);
  const y = BigInt("0x" + uncompressed.slice(68));
  return (y % 2n ? "03" : "02") + x;
};
const wallet = (pub: `0x${string}`) => ({
  public_key: compressed(pub),
  type: "web3auth_app_key",
  curve: "secp256k1",
});
async function token(
  claims: Record<string, unknown> = { wallets: [wallet(account.publicKey)] },
  opts: { aud?: string; exp?: string | number; key?: CryptoKey } = {},
) {
  return new SignJWT(claims)
    .setProtectedHeader({ alg: "ES256", kid: "k1" })
    .setIssuer(WEB3AUTH_ISSUER)
    .setAudience(opts.aud ?? AUD)
    .setIssuedAt()
    .setExpirationTime(opts.exp ?? "1h")
    .sign(opts.key ?? keys.privateKey);
}
const check = (t: string, address = account.address) =>
  verifyGoogleToken(t, address, { jwks, audience: AUD });

test("accepts matching wallet", async () => {
  expect(await check(await token())).toBe(true);
});
test("accepts matching wallet with lowercase address", async () => {
  expect(
    await check(await token(), account.address.toLowerCase() as `0x${string}`),
  ).toBe(true);
});
test("rejects wrong audience", async () => {
  expect(await check(await token(undefined, { aud: "other-project" }))).toBe(
    false,
  );
});
test("rejects expired", async () => {
  const past = Math.floor(Date.now() / 1000) - 60;
  expect(await check(await token(undefined, { exp: past }))).toBe(false);
});
test("rejects wallet mismatch", async () => {
  expect(await check(await token({ wallets: [wallet(other.publicKey)] }))).toBe(
    false,
  );
});
test("rejects missing wallets claim", async () => {
  expect(await check(await token({}))).toBe(false);
});
test("rejects token signed by another key", async () => {
  const stranger = await generateKeyPair("ES256");
  expect(
    await check(await token(undefined, { key: stranger.privateKey })),
  ).toBe(false);
});
test("rejects garbage string", async () => {
  expect(await check("not-a-jwt")).toBe(false);
});
test("rejects when no audience is configured", async () => {
  expect(
    await verifyGoogleToken(await token(), account.address, {
      jwks,
      audience: "",
    }),
  ).toBe(false);
});

test("reports only safe failure categories for guest linking", async () => {
  const report = vi.fn();
  const verify = (jwt: string) =>
    verifyGoogleToken(jwt, account.address, { jwks, audience: AUD, report });
  expect(await verify(await token(undefined, { aud: "other-project" }))).toBe(
    false,
  );
  expect(
    await verify(await token({ wallets: [wallet(other.publicKey)] })),
  ).toBe(false);
  expect(await verify(await token({}))).toBe(false);
  expect(await verify(await token())).toBe(true);
  expect(report.mock.calls).toEqual([
    ["audience"],
    ["wallet-mismatch"],
    ["wallets-missing"],
  ]);
});
