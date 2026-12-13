import { getDb } from "@/lib/db/client";
import { requirePlayer } from "@/lib/auth/session";
import { discoveries } from "@/lib/daily/discoveries";
export async function GET() {
  const now = new Date(),
    id = await requirePlayer().catch(() => null);
  if (!id) return new Response(null, { status: 401 });
  return Response.json(await discoveries(await getDb(), id, now));
}
