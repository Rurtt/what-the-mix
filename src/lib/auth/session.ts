import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { AuthError } from "./nonce";
const prod = process.env.NODE_ENV === "production";
const shared = globalThis as typeof globalThis & { localSession?: string };
function key() {
  const value =
    process.env.SESSION_SECRET ||
    (!prod && (shared.localSession ??= crypto.randomUUID()));
  if (!value) throw Error("Missing SESSION_SECRET");
  return new TextEncoder().encode(value);
}
export async function setSession(id: number) {
  const jwt = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(id))
    .setExpirationTime("7d")
    .sign(key());
  (await cookies()).set("session", jwt, {
    httpOnly: true,
    secure: prod,
    sameSite: "lax",
    maxAge: 604800,
    path: "/",
  });
}
export async function requirePlayer() {
  const token = (await cookies()).get("session")?.value;
  if (!token) throw new AuthError();
  const result = await jwtVerify(token, key(), { algorithms: ["HS256"] }).catch(
    () => null,
  );
  if (!result?.payload.sub) throw new AuthError();
  return Number(result.payload.sub);
}
