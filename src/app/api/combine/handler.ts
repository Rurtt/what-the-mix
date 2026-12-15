import { selectedMint } from "@/lib/chain/scope";
import { z } from "zod";
import { getDb } from "@/lib/db/client";
import { requirePlayer } from "@/lib/auth/session";
import { combine } from "@/lib/combine/combine";
import { getBalance } from "@/lib/combine/quota";
import { getInventor } from "@/lib/ai/client";
import { holders, advance } from "@/lib/chain/client";
import { after } from "next/server";
export const statusFor = {
  NOT_OWNED: 409,
  TOO_FAST: 429,
  OUT_OF_COMBINES: 429,
  AI_BUSY: 503,
  FIZZLED: 503,
  OWNER_UNAVAILABLE: 503,
};
const id = z.int().positive().max(2147483647);
export async function POST(req: Request) {
  const start = new Date();
  const playerId = await requirePlayer().catch(() => null);
  if (!playerId) return new Response(null, { status: 401 });
  const data = z
    .strictObject({
      aId: id,
      bId: id,
      usePaid: z.boolean().optional(),
      allowPack: z.boolean().default(false),
    })
    .safeParse(await req.json().catch(() => null));
  if (!data.success) return new Response(null, { status: 400 });
  const db = await getDb();
  let first = true;
  const r = await combine(
    db,
    {
      invent: getInventor(),
      holders,
      now: () => {
        if (first) {
          first = false;
          return start;
        }
        return new Date();
      },
    },
    { ...data.data, playerId },
  );
  if (r.ok && r.worldFirst && selectedMint() === r.element.id)
    after(() => advance(db));
  return Response.json(
    { ...r, ...(await getBalance(db, playerId, new Date())) },
    { status: r.ok ? 200 : statusFor[r.code] },
  );
}
