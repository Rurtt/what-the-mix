# Visible Ownership Implementation Plan

> **For agentic workers:** Codex runs this natively: do the tasks in order, test first, commit at the end of each task, tick the checkboxes. With superpowers available, use superpowers:executing-plans.

**Goal:** Players see that a world-first is theirs, learn when others mix with it, and choose whether their nickname is public.

**Architecture:** Usage is counted from the existing `player_recipes` and `recipes` tables. A new `players.show_name` column decides whether public queries return a nickname or `null`. The browser remembers which usage counts it has already shown.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript strict, Drizzle, Postgres (Neon) or PGlite, Zod, Vitest, Playwright with Edge.

**Spec:** `docs/superpowers/specs/2026-12-14-ownership-visible-design.md`. It extends `2026-12-13-ai-crafting-arcade-design.md`.

## Global Constraints

- Branch `codex/ai-crafting-arcade`. Baseline on 14 Dec: 83 tests, typecheck and lint pass.
- Ask Pong before pushing, deploying, migrating Neon or sending any on-chain transaction. Never commit secrets.
- `.env.local` points at the shared Neon database. **Never run `npm run db:migrate` or automated players against it without Pong's yes.** Vitest always uses in-memory PGlite and is safe.
- After Task 1, the new code fails on an unmigrated database (`select` from `players` asks for `show_name`). Do not start the normal dev server against Neon until the migration in Task 4 is done.
- Game rules, quota, prices, share rules and the contract do not change. No extra step before or during a mix.
- UI copy is English and exactly as written here. No wording that promises income. Do not call the game anonymous.
- Nickname off by default, for new and existing players.

## Review Focus

1. **Player turns the switch off after being shown:** the name disappears from past discoveries too. (Task 1)
2. **Someone else's nickname leaks through the API while the screen hides it:** the response holds `null`, not the name. (Task 1)
3. **One mix uses the same item twice, or uses two of your discoveries:** the first counts once; the second adds one to each item. (Task 2)
4. **Browser storage is blocked or holds broken JSON:** the game still loads, and the line may repeat. (Task 3)
5. **A saved count is higher than the server count** (rows were cleaned up): no line and no negative number. (Task 3)

## Files

```
src/lib/names.ts               new: publicHandle SQL, setShowName
src/lib/item.ts                new: item page query, moved out of the page
src/lib/uses.ts                new: usage counts
src/lib/client/news.ts         new: compare counts, build the line, browser storage
src/components/News.tsx        new: the welcome-back line
src/app/api/me/name/route.ts   new: save the switch
drizzle/0001_*.sql             new: generated migration
```

---

### Task 1: Nickname switch

**Files:**
- Create: `src/lib/names.ts`, `src/lib/item.ts`, `src/app/api/me/name/route.ts`, `drizzle/0001_*.sql` (generated)
- Modify: `src/lib/db/schema.ts`, `src/lib/feed.ts`, `src/lib/daily/discoveries.ts`, `src/lib/chain/metadata.ts`, `src/app/item/[slug]/page.tsx`, `src/app/api/me/route.ts`, `src/lib/client/api.ts`, `src/lib/client/useGame.ts`, `src/components/{Feed,LivingDiscovery,PackPanel}.tsx`
- Test: `tests/names.test.ts` (new), `tests/nft-metadata.test.ts`

**Interfaces:**
- Produces:
  - `players.show_name`: boolean, not null, default false
  - `publicHandle`: a Drizzle `sql<string | null>` fragment, `case when players.show_name then players.handle end`. Raw queries that alias `players` as `p` must drop the alias or write the same expression with `p`.
  - `setShowName(db: Db, playerId: number, show: boolean): Promise<void>`
  - `itemDetail(db: Db, slug: string, playerId: number, day: string, dailyId: number): Promise<ItemDetail | undefined>` where `ItemDetail = { id: number; emoji: string; name: string; handle: string | null; mine: boolean; craft_count: number; a: string; b: string; hidden: boolean; tx_hash: string | null }`
  - `handle: string | null` on feed items and daily discovery items
  - `showName: boolean` in `GET /api/me` and in `Me`
  - `POST /api/me/name` with body `{ show: boolean }`: 204, or 401 without a session, or 400 for any other body

- [x] **Step 1: Write the failing tests** in `tests/names.test.ts`. Import `./helpers/game` and `./helpers/play`. Players are 1 `Alice` and 2 `Bob`; elements 1 to 4 are the starters. Mock the session and `getDb` for the route test the way `tests/api-combine.test.ts` does.

```ts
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
test("daily discoveries follow the switch", async () => {
  await eligible();
  await getDailyIngredient(db, now, () => 0);
  // element 91 is today's pick in this fixture, as in daily-discoveries.test.ts
  await play(91, 2, 2, async () => ({ name: "Ice Dragon", emoji: "🐉" }));
  expect((await discoveries(db, 1, now)).items[0].handle).toBeNull();
  await setShowName(db, 2, true);
  expect((await discoveries(db, 1, now)).items[0].handle).toBe("Bob");
});
```

Also in this file:
- Route test: no session gives 401; `{}` and `{ show: "yes" }` give 400; `{ show: true }` as player 1 gives 204 and changes only player 1's row.
- In `tests/nft-metadata.test.ts` remove `handle` from the item and expect `attributes` to equal exactly `[{ trait_type: "Recipe", value: "Rock + Roll" }, { trait_type: "Depth", value: 4 }]`.

- [x] **Step 2: Run** `npx vitest run tests/names.test.ts tests/nft-metadata.test.ts`. Expected: FAIL (missing modules, extra attribute).

- [x] **Step 3: Add the column, then run `npm run db:generate`.** The new SQL file must contain only `ALTER TABLE "players" ADD COLUMN "show_name" boolean DEFAULT false NOT NULL;`. Generating needs no database. Do not run `db:migrate`.

- [x] **Step 4: Implement the interfaces above.** Move the item page's query into `itemDetail` unchanged except for the added `id`, `handle` and `mine` fields. Drop `handle` from the metadata type and query.

- [x] **Step 5: Update the screens** with this exact copy:

| Place | `handle` is null | `handle` is set |
|---|---|---|
| `Feed` footer | `{emoji} Someone discovered {name}` | `{emoji} {handle} discovered {name}` |
| `Feed` big screen | no name element at all | `by {handle}` |
| `LivingDiscovery` | `{name} + ? = {result}` | same, then ` · by {handle}` |
| Item page, not mine | `Discovered by another player` | `Discovered by {handle}` |

The item page shows `You discovered this` whenever `mine` is true.

- [x] **Step 6: Add the switch to `PackPanel`**, directly under the wallet line and outside the simulation section. Checkbox label `Show my nickname to other players`, helper text `Off: your discoveries appear without a name.` `useGame` exposes `setShowName(show: boolean): Promise<void>`, which posts the change and then calls `refresh()`. The checkbox shows the saved value from `me.showName`, is disabled while saving, and on failure keeps the old value and shows `Couldn’t save. Try again.` inside the dialog.

- [x] **Step 7: Run** `npm test && npm run typecheck && npm run lint`. Expected: all pass.

- [x] **Step 8: Commit** `feat: let players choose whether their nickname is public`

---

### Task 2: Count how often others use a discovery

**Files:**
- Create: `src/lib/uses.ts`
- Modify: `src/app/api/me/route.ts`, `src/lib/client/api.ts`, `src/app/item/[slug]/page.tsx`
- Test: `tests/uses.test.ts`

**Interfaces:**
- Consumes: `ItemDetail.id` from Task 1
- Produces:
  - `type Use = { id: number; name: string; emoji: string; count: number }`
  - `discoveryUses(db: Db, playerId: number): Promise<Use[]>`: that player's discoveries with at least one use, newest discovery first
  - `itemUses(db: Db, elementId: number): Promise<number>`
  - `uses: Use[]` in `GET /api/me` and in `Me`

A use is one `player_recipes` row whose recipe has the item as either input and whose player is not the item's `discovered_by`. Join on `e.id in (r.a_id, r.b_id)` so a pair of identical inputs gives one row.

- [x] **Step 1: Write the failing tests** in `tests/uses.test.ts`. `eligible()` creates Dragon 91, Ice 92 and Steam 93, all discovered by player 2 and in both books. `play` is rate limited to 2 combines per second per player, so pass a later `clock` when one player makes more than two.

```ts
const other = async () => ({ name: "Other", emoji: "🐝" });
const count = async (id: number) =>
  (await discoveryUses(db, 2)).find((u) => u.id === id)?.count ?? 0;

test("only another player's first mix counts", async () => {
  await eligible();
  await play(91, 1, 2, other); // the discoverer's own mix
  expect(await count(91)).toBe(0);
  await play(91, 1, 1, other);
  expect(await count(91)).toBe(1);
  await play(1, 91, 1, other, undefined, () => later); // repeat, reversed
  expect(await count(91)).toBe(1);
  expect(await itemUses(db, 91)).toBe(1);
  expect(await discoveryUses(db, 1)).toEqual([]);
});
test("same item twice is one use, two discoveries get one each", async () => {
  await eligible();
  await play(91, 91, 1, other);
  expect(await count(91)).toBe(1);
  await play(91, 92, 1, other);
  expect(await count(91)).toBe(2);
  expect(await count(92)).toBe(1);
});
test("a refunded mix is not a use", async () => {
  await eligible();
  const r = await play(91, 1, 1, async () => {
    throw new InventError();
  });
  expect(r.ok).toBe(false);
  expect(await count(91)).toBe(0);
});
```

- [x] **Step 2: Run** `npx vitest run tests/uses.test.ts`. Expected: FAIL, module not found.
- [x] **Step 3: Implement both functions** and add `uses` to `/api/me` and `Me`.
- [x] **Step 4: Item page:** under "Crafted N times" add `Used in {n} new mixes by other players`, or `Used in 1 new mix by another player` when n is 1. Show nothing when n is 0.
- [x] **Step 5: Run** `npm test && npm run typecheck && npm run lint`. Expected: all pass.
- [x] **Step 6: Commit** `feat: count how often other players use a discovery`

---

### Task 3: World-first wording and welcome-back line

**Files:**
- Create: `src/lib/client/news.ts`, `src/components/News.tsx`
- Modify: `src/lib/client/useGame.ts`, `src/components/{Board,WorldFirst}.tsx`, `src/app/globals.css`, `scripts/sandbox-check.mjs`
- Test: `tests/news.test.ts`

**Interfaces:**
- Consumes: `Use` and `Me.uses` from Task 2
- Produces:
  - `type Seen = Record<string, number>` (item ID to last shown count)
  - `newsLine(uses: Use[], seen: Seen): string | null`
  - `loadSeen(wallet: string): Seen` and `saveSeen(wallet: string, uses: Use[]): void`, using `localStorage` key `uses:{wallet}`. Neither ever throws. Anything that is not a plain object of numbers loads as `{}`.
  - `useGame` also returns `news: string | null` and `dismissNews(): void`

- [x] **Step 1: Write the failing tests** in `tests/news.test.ts`.

```ts
const cat = { id: 7, name: "Lava Cat", emoji: "😼", count: 14 };
const ice = { id: 8, name: "Ice", emoji: "🧊", count: 4 };
const fox = { id: 9, name: "Fox", emoji: "🦊", count: 2 };

test("one item", () => {
  expect(newsLine([cat], {})).toBe(
    "😼 Lava Cat was used in 14 new mixes by other players.",
  );
  expect(newsLine([cat], { 7: 13 })).toBe(
    "😼 Lava Cat was used in 1 new mix by another player.",
  );
});
test("several items name the most used", () => {
  expect(newsLine([ice, cat, fox], {})).toBe(
    "😼 Lava Cat and 2 more of your discoveries were used 20 times by other players.",
  );
  expect(newsLine([ice, cat], { 7: 10 })).toBe(
    // tie at 4 each: the newest discovery comes first in the list
    "🧊 Ice and 1 more of your discoveries were used 8 times by other players.",
  );
});
test("nothing new", () => {
  expect(newsLine([], {})).toBeNull();
  expect(newsLine([cat], { 7: 14 })).toBeNull();
  expect(newsLine([cat], { 7: 20 })).toBeNull();
});
```

Also test storage with `vi.stubGlobal("localStorage", …)`: broken JSON, `null`, an array and a `getItem` that throws all load as `{}`; a `setItem` that throws does not escape `saveSeen`; save then load returns `{ 7: 14 }`.

- [x] **Step 2: Run** `npx vitest run tests/news.test.ts`. Expected: FAIL, module not found.
- [x] **Step 3: Implement `news.ts`.**
- [x] **Step 4: Connect it in `useGame`.** On the first successful profile load for a wallet in this page load, compute the line from `loadSeen`, set `news`, then `saveSeen`. A ref holding that wallet stops later refreshes (after each mix, on tab resume) from doing it again.
- [x] **Step 5: Show it.** `News({ text, close }: { text: string; close: () => void })` renders `<div className="news" role="status">` with the text and an `X` button labelled `Dismiss`. Put it in `Board` directly above `.stage`, outside it, so it never covers pieces. Use the dim text colour, the panel background, 14 px text that wraps and a 44 px close target. No gold, no sound, no animation.
- [x] **Step 6: World-first copy.** In `WorldFirst.tsx` replace the single paragraph with:

```tsx
<p>
  You are the first in the world to make this.
  <br />
  <strong>It’s yours.</strong>
</p>
<small>We’ll show you when other players mix with it.</small>
```

Keep the `Mint` line and the button as they are.

- [x] **Step 7: Extend `scripts/sandbox-check.mjs`.** Add `let uses = []`, and put `uses` and `showName: false` in `profile()`. Change the daily fixture's `handle` to `null`. Then assert:
  - On the world-first screen, "It’s yours." is visible and the bottom edge of "Keep playing" is inside the viewport.
  - At the end of each width, set `uses = [{ id: 16, name: "Lava Cat", emoji: "😼", count: 14 }]` and reload: `.news` contains "14 new mixes". Reload again: no `.news`.
  - The page body is still no wider than the viewport while `.news` is showing.
- [x] **Step 8: Run** `npm test && npm run typecheck && npm run lint && npm run build`. Then run the browser check on a server that cannot reach Neon. Fake recipes already leaked into Neon once this way (see `docs/handoff.md`), so check before starting. Use PowerShell 7 (`pwsh`): Windows PowerShell 5.1 deletes a variable set to `''`, and `.env.local` would then load Neon.

```powershell
$env:DATABASE_URL=''; $env:DATABASE_URL_UNPOOLED=''; $env:ARCADE_REHEARSAL='true'; $env:AI_BASE_URL='fake'
```

```powershell
node -e "require('@next/env').loadEnvConfig(process.cwd(),true);console.log(process.env.DATABASE_URL?'STOP: NEON':'safe: local database')"
```

Only if it prints `safe: local database`, start the server in that same terminal. If port 3000 is taken, ask Pong; do not stop a server you did not start.

```powershell
npm run dev -- --hostname 127.0.0.1
```

In a second terminal run `node scripts/sandbox-check.mjs`. Expected: 390, 1440 and 1920 all print "passed". The script answers game API calls from fixtures. Stop the server afterwards.

- [x] **Step 9: Check the switch by hand** on that same server: open the panel, turn it on, close, reopen. It stays on after a reload.
- [x] **Step 10: Commit** `feat: say who owns a discovery and when others use it`

---

### Task 4: Docs and the Neon gate

**Files:**
- Modify: `docs/superpowers/specs/2026-12-13-ai-crafting-arcade-design.md`, `docs/handoff.md`, `docs/demo-runbook.md`

- [ ] **Step 1: Update the main spec.** Add a 2026-12-14 revision entry pointing to the new spec. Update the `players` table row, the API table (`/api/me` fields, `POST /api/me/name`), the Living Discovery and feed examples, and the item page line.
- [ ] **Step 2: Update the runbook.** Note that names are off by default, so a team member who wants a name on the projector must switch it on. Add the pitch answer: "Infinite Craft gives you a label. Here you own it, and you can see people using it." Do not claim the mechanic is new.
- [ ] **Step 3: Log the result in `docs/handoff.md`:** what passed, what was not checked.
- [ ] **Step 4: Commit** `docs: record visible ownership and the nickname switch`
- [ ] **Step 5: Ask Pong before touching Neon.** Say it adds one column with a default and changes no existing rows. After a yes: run `npm run db:migrate`, then start the normal dev server, make one mix as a guest and open the panel. Log it in `docs/handoff.md`.

Next after this plan: Task 10 Step 8 of `docs/superpowers/plans/2026-12-13-ai-crafting-arcade.md` (first public deploy and first real mint). It needs Pong's separate approval.

## If time runs out

Task 3 Step 6 (the world-first wording) stands alone and gives the most for the least work. Do not ship Task 1 without its migration.
