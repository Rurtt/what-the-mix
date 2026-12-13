import { getDb } from "@/lib/db/client";
import { createNonce } from "@/lib/auth/nonce";
import { origin } from "@/lib/auth/origin";
export async function POST() {
  return Response.json({
    nonce: await createNonce(await getDb(), new Date()),
    origin: origin(),
  });
}
