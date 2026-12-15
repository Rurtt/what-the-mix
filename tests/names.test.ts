import { sql } from "drizzle-orm";
import { test, expect, vi } from "vitest";
import { db, now } from "./helpers/game";
import { play, eligible } from "./helpers/play";
import { feed } from "@/lib/feed";
import { itemDetail } from "@/lib/item";
import { setShowName } from "@/lib/names";
import { discoveries } from "@/lib/daily/discoveries";
import { getDailyIngredient } from "@/lib/daily/ingredient";
import { requirePlayer } from "@/lib/auth/session";
import { AuthError } from "@/lib/auth/nonce";
import { POST } from "@/app/api/me/name/route";
import { GET } from "@/app/api/me/route";

vi.mock("@/lib/auth/session", () => ({ requirePlayer: vi.fn() }));
vi.mock("@/lib/db/client", async (original) => ({
  ...(await original<typeof import("@/lib/db/client")>()),
  getDb: () => db,
}));

test("nickname is private until switched on, and private again after", async () => {
  await play(1, 2, 1); // Alice discovers Steam
  const seen = async () => [
    (await feed(db)).items[0].handle,
    (await itemDetail(db, "steam", 2, "2026-12-14", 0))!.handle,
  ];
  expect(await seen()).toEqual([null, null]);
  expect(JSON.stringify(await feed(db))).not.toContain("Alice");
  await setShowName(db, 1, true);
  expect(await seen()).toEqual(["Alice", "Alice"]);
  await setShowName(db, 1, false);
  expect(await seen()).toEqual([null, null]);
});
test("item page knows its discoverer", async () => {
  await play(1, 2, 1);
  expect((await itemDetail(db, "steam", 1, "2026-12-14", 0))!.mine).toBe(true);
  expect((await itemDetail(db, "steam", 2, "2026-12-14", 0))!.mine).toBe(false);
  expect((await itemDetail(db, "steam", 0, "2026-12-14", 0))!.mine).toBe(false);
  expect(await itemDetail(db, "nope", 1, "2026-12-14", 0)).toBeUndefined();
});
test("item page asks a guest discoverer to claim", async () => {
  await play(1, 2, 1);
  const detail = (id: number) => itemDetail(db, "steam", id, "2026-12-14", 0);
  expect((await detail(1))!.claim).toBe(true);
  expect((await detail(2))!.claim).toBe(false);
  await db.execute(sql`update players set account_kind='google' where id=1`);
  expect((await detail(1))!.claim).toBe(false);
});
test("daily discoveries follow the switch", async () => {
  await eligible();
  await getDailyIngredient(db, now, () => 0);
  // element 91 is today's pick in this fixture, as in daily-discoveries.test.ts
  await play(91, 2, 2, async () => ({ name: "Ice Dragon", emoji: "🐉" }));
  expect((await discoveries(db, 1, now)).items[0].handle).toBeNull();
  await setShowName(db, 2, true);
  expect((await discoveries(db, 1, now)).items[0].handle).toBe("Bob");

  await setShowName(db, 2, false);
  expect((await discoveries(db, 1, now)).items[0].handle).toBeNull();
  expect(JSON.stringify(await discoveries(db, 1, now))).not.toContain("Bob");
});

test("only the signed-in player can change their own visibility", async () => {
  const request = (body: object) =>
    POST(
      new Request("http://localhost/api/me/name", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    );
  vi.mocked(requirePlayer)
    .mockRejectedValueOnce(new AuthError())
    .mockResolvedValue(1);
  expect((await request({ show: true })).status).toBe(401);
  expect((await request({})).status).toBe(400);
  expect((await request({ show: "yes" })).status).toBe(400);
  expect((await request({ show: true, playerId: 2 })).status).toBe(400);
  expect(await (await GET()).json()).toMatchObject({
    handle: "Alice",
    showName: false,
  });
  expect((await request({ show: true })).status).toBe(204);
  expect(await (await GET()).json()).toMatchObject({
    handle: "Alice",
    showName: true,
  });
  vi.mocked(requirePlayer).mockResolvedValue(2);
  expect(await (await GET()).json()).toMatchObject({
    handle: "Bob",
    showName: false,
  });
});
