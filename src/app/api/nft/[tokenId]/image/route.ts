import { getDb } from "@/lib/db/client";
import { minted, svg } from "@/lib/chain/metadata";

export async function GET(
  _: Request,
  { params }: { params: Promise<{ tokenId: string }> },
) {
  const id = Number((await params).tokenId);
  if (!Number.isSafeInteger(id) || id <= 0)
    return new Response(null, { status: 404 });
  const item = await minted(await getDb(), id);
  if (!item) return new Response(null, { status: 404 });
  return new Response(svg(item), {
    headers: {
      "Content-Type": "image/svg+xml",
      "Content-Security-Policy": "default-src 'none'",
    },
  });
}
