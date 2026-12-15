import { checkNetwork } from "@/lib/chain/rpc";
let cached: Promise<Response> | undefined,
  until = 0;
export async function GET() {
  if (!cached || Date.now() > until) {
    until = Date.now() + 30000;
    cached = checkNetwork()
      .then((data) => Response.json(data))
      .catch(() => new Response(null, { status: 503 }));
  }
  return (await cached).clone();
}
