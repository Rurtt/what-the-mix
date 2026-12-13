import { feed } from "@/lib/feed";
import { getDb } from "@/lib/db/client";
export async function GET() {
  return Response.json(await feed(await getDb()));
}
