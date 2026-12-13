import { getDb } from "@/lib/db/client";
import { verifyLogin, AuthError } from "@/lib/auth/nonce";
import { origin } from "@/lib/auth/origin";
import { setSession } from "@/lib/auth/session";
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
    })
    .safeParse(await req.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  try {
    const { playerId } = await verifyLogin(await getDb(), {
      ...parsed.data,
      address: parsed.data.address as `0x${string}`,
      signature: parsed.data.signature as `0x${string}`,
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
