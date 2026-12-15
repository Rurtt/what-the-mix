import {
  errors,
  decodeJwt,
  createRemoteJWKSet,
  jwtVerify,
  type JWTVerifyGetKey,
} from "jose";
import { secp256k1 } from "@noble/curves/secp256k1";
import { publicKeyToAddress } from "viem/accounts";
import type { Address } from "viem";

// SDK v11 uses Citadel on Sapphire. See https://builder.metamask.com/t/3506
export const WEB3AUTH_ISSUER = "https://api-auth.web3auth.io";
const WEB3AUTH_JWKS = new URL("https://api-auth.web3auth.io/jwks");
const CITADEL_ISSUER = "web3auth.io";
const CITADEL_JWKS = new URL(
  "https://api.web3auth.io/citadel-service/.well-known/jwks.json",
);
let remote: JWTVerifyGetKey | undefined;
let citadel: JWTVerifyGetKey | undefined;

type Wallet = { public_key?: unknown; type?: unknown; curve?: unknown };

/** True only if the token is a valid Web3Auth token for this project whose EVM wallet is `address`. Never throws. */
export async function verifyGoogleToken(
  idToken: string,
  address: Address,
  opts: {
    jwks?: JWTVerifyGetKey;
    audience?: string;
    report?: (reason: string) => void;
  } = {},
): Promise<boolean> {
  const audience = opts.audience ?? process.env.NEXT_PUBLIC_WEB3AUTH_CLIENT_ID;
  const fail = (reason: string) => {
    opts.report?.(reason);
    return false;
  };
  if (!audience) return fail("client-id-missing");
  try {
    // Unverified issuer only selects a fixed key set. Verify that same issuer below.
    const issuer = decodeJwt(idToken).iss;
    if (issuer !== CITADEL_ISSUER && issuer !== WEB3AUTH_ISSUER)
      return fail("issuer");
    const v11 = issuer === CITADEL_ISSUER;
    const { payload } = await jwtVerify(
      idToken,
      opts.jwks ??
        (v11
          ? (citadel ??= createRemoteJWKSet(CITADEL_JWKS))
          : (remote ??= createRemoteJWKSet(WEB3AUTH_JWKS))),
      { issuer, audience, algorithms: ["ES256"] },
    );
    const wallets = payload.wallets;
    if (!Array.isArray(wallets)) return fail("wallets-missing");
    let reason = "app-key-missing";
    const matched = wallets.some((w: Wallet) => {
      if (
        (w?.type !== "web3auth_app_key" &&
          !(v11 && w?.type === "web3auth_threshold_key")) ||
        w.curve !== "secp256k1" ||
        typeof w.public_key !== "string"
      )
        return false;
      try {
        const hex = w.public_key.toLowerCase().replace(/^0x/, "");
        const full = secp256k1.ProjectivePoint.fromHex(hex).toHex(false);
        reason = "wallet-mismatch";
        return (
          publicKeyToAddress(`0x${full}`).toLowerCase() ===
          address.toLowerCase()
        );
      } catch {
        reason = "wallet-key-format";
        return false;
      }
    });
    return matched || fail(reason);
  } catch (error) {
    if (error instanceof errors.JWTExpired) return fail("expired");
    if (error instanceof errors.JWTClaimValidationFailed)
      return fail(
        error.claim === "aud"
          ? "audience"
          : error.claim === "iss"
            ? "issuer"
            : "claims",
      );
    if (error instanceof errors.JWKSTimeout) return fail("key-timeout");
    if (error instanceof errors.JWKSNoMatchingKey)
      return fail("key-unavailable");
    if (error instanceof errors.JWSSignatureVerificationFailed)
      return fail("token-signature");
    return fail("token-verification");
  }
}
