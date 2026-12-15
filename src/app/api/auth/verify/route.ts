import { getDb } from "@/lib/db/client";
import { verifyLogin, AuthError } from "@/lib/auth/nonce";
import { origin } from "@/lib/auth/origin";
import { setSession } from "@/lib/auth/session";
import { z } from "zod";
import { isAddress, isHex } from "viem";
import { verifyGoogleToken } from "@/lib/auth/google";
export async function POST(req: Request) {
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return new Response(null, { status: 400 });
  const parsed = z
    .strictObject({
      address: z.string().refine((v) => isAddress(v)),
      nonce: z.uuid(),
      invite: z.uuid().optional(),
      signature: z
        .string()
        .length(132)
        .refine((v) => isHex(v)),
      idToken: z.string().max(8192).optional(),
    })
    .safeParse(await req.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  const { idToken, ...login } = parsed.data;
  const address = login.address as `0x${string}`;
  // A token that fails verification never falls back to a guest login.
  if (idToken !== undefined && !(await verifyGoogleToken(idToken, address)))
    return new Response(null, { status: 401 });
  try {
    const { playerId } = await verifyLogin(await getDb(), {
      ...login,
      google: idToken !== undefined,
      address,
      signature: login.signature as `0x${string}`,
      origin: origin(),
      now: new Date(),
    });
    await setSession(playerId);
    return Response.json({ ok: true });
  } catch (e) {
    if (e instanceof AuthError) return new Response(null, { status: 401 });
    throw e;
  }
}
