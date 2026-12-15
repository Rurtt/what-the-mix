import { selectedMint, discoveryScope, mintsAll } from "@/lib/chain/scope";
import { after } from "next/server";
import { getDb } from "@/lib/db/client";
import { getMintStatus } from "@/lib/chain/mintQueue";
import { advance } from "@/lib/chain/client";
export const maxDuration = 60;
export async function GET(
  _: Request,
  { params }: { params: Promise<{ elementId: string }> },
) {
  const id = Number((await params).elementId);
  if (!Number.isSafeInteger(id) || id < 1)
    return new Response(null, { status: 400 });
  const db = await getDb(),
    job = await getMintStatus(db, id, discoveryScope());
  if (!job) return new Response(null, { status: 404 });
  const on = selectedMint() === id || mintsAll();
  if (on) after(() => advance(db));
  return Response.json({
    ...job,
    enabled: on,
  });
}
