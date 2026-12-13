import { getDb } from "@/lib/db/client";
import { minted, metadata } from "@/lib/chain/metadata";
import { origin } from "@/lib/auth/origin";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ tokenId: string }> },
) {
  const id = Number((await params).tokenId);
  if (!Number.isSafeInteger(id) || id <= 0)
    return new Response(null, { status: 404 });
  const item = await minted(await getDb(), id);
  if (!item) return new Response(null, { status: 404 });
  return Response.json(metadata(item, origin(), id));
}
