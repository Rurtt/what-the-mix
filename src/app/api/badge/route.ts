import { requirePlayer } from "@/lib/auth/session";
import { owned } from "@/lib/chain/foil";
import { getDb } from "@/lib/db/client";
import { sql } from "drizzle-orm";
export async function POST(req: Request) {
  const id = await requirePlayer().catch(() => null);
  if (!id) return new Response(null, { status: 401 });
  try {
    const { element, equip } = await req.json(),
      db = await getDb();
    const j = await owned(db, id, element);
    if (equip === true)
      await db.execute(
        sql`update players set badge_id=${element} where id=${id}`,
      );
    return Response.json({
      signature: j.signature,
      enabled: process.env.ENABLE_SOLANA === "true",
    });
  } catch {
    return new Response(null, { status: 409 });
  }
}
