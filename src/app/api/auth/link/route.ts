import { getDb } from "@/lib/db/client";
import { AuthError } from "@/lib/auth/nonce";
import { linkGuest, LinkConflict } from "@/lib/auth/link";
import { verifyGoogleToken } from "@/lib/auth/google";
import { origin } from "@/lib/auth/origin";
import { requirePlayer, setSession } from "@/lib/auth/session";
import { z } from "zod";
import { isAddress, isHex } from "viem";
export async function POST(req: Request) {
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return new Response(null, { status: 400 });
  const parsed = z
    .strictObject({
      address: z.string().refine((v) => isAddress(v)),
      nonce: z.uuid(),
      signature: z
        .string()
        .length(132)
        .refine((v) => isHex(v)),
      idToken: z.string().max(8192),
    })
    .safeParse(await req.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  const { idToken, ...login } = parsed.data;
  const address = login.address as `0x${string}`;
  const report = (stage: string) => {
    if (process.env.NODE_ENV === "development")
      console.warn("[guest-link]", stage);
  };
  let stage = "guest-session";
  try {
    const guestId = await requirePlayer();
    if (!(await verifyGoogleToken(idToken, address, { report })))
      return new Response(null, { status: 401 });
    stage = "wallet-signature-or-nonce";
    const result = await linkGuest(await getDb(), {
      ...login,
      address,
      signature: login.signature as `0x${string}`,
      guestId,
      origin: origin(),
      now: new Date(),
    });
    await setSession(result.playerId);
    return Response.json(result);
  } catch (e) {
    if (e instanceof AuthError) {
      report(stage);
      return new Response(null, { status: 401 });
    }
    if (e instanceof LinkConflict) return new Response(null, { status: 409 });
    throw e;
  }
}
