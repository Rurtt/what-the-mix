import { test, expect, vi } from "vitest";
import { db } from "./helpers/game";
import { POST, statusFor } from "@/app/api/combine/handler";
import { requirePlayer } from "@/lib/auth/session";
import { AuthError } from "@/lib/auth/nonce";
vi.mock("@/lib/auth/session", () => ({ requirePlayer: vi.fn() }));
vi.mock("@/lib/db/client", async (original) => ({
  ...(await original<typeof import("@/lib/db/client")>()),
  getDb: () => db,
}));
function request(body: object) {
  return POST(
    new Request("http://localhost/api/combine", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  );
}
test("guest auth, invalid body, balance", async () => {
  vi.mocked(requirePlayer)
    .mockRejectedValueOnce(new AuthError())
    .mockResolvedValue(1);
  expect((await request({})).status).toBe(401);
  expect((await request({ aId: "x" })).status).toBe(400);
  const r = await request({ aId: 1, bId: 2 });
  expect(r.status).toBe(200);
  expect(await r.json()).toMatchObject({ ok: true, freeLeft: 29, pack: 0 });
});
test("failures", () =>
  expect(statusFor).toEqual({
    NOT_OWNED: 409,
    TOO_FAST: 429,
    OUT_OF_COMBINES: 429,
    AI_BUSY: 503,
    FIZZLED: 503,
    OWNER_UNAVAILABLE: 503,
  }));
