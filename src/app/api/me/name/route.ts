import { z } from "zod";
import { requirePlayer } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { setShowName } from "@/lib/names";

export async function POST(req: Request) {
  const id = await requirePlayer().catch(() => null);
  if (!id) return new Response(null, { status: 401 });
  const data = z
    .strictObject({ show: z.boolean() })
    .safeParse(await req.json().catch(() => null));
  if (!data.success) return new Response(null, { status: 400 });
  await setShowName(await getDb(), id, data.data.show);
  return new Response(null, { status: 204 });
}
