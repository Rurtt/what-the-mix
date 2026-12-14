# WHAT THE MIX?! Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (Pong's default is native, inline execution) or superpowers:subagent-driven-development to implement this plan task-by-task. Without those skills (for example plain Codex): do the tasks in order, test first, commit at the end of each task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A web game where players combine items, AI invents the results, and the first discoverer gets a 1-of-1 NFT on KUB testnet, demo-ready before 15 Dec 2026.

**Architecture:** One Next.js app holds the UI and API. Game logic lives in `src/lib/*` as plain functions that take a database handle and injected services, so tests run without network. Minting goes through a database-backed queue that sends one transaction at a time from our wallet.

**Tech Stack:** Next.js 16, React 19, Tailwind 4, Drizzle + Neon Postgres (PGlite in tests), viem 2, Zod 4, Vitest 5, Hardhat 3, OpenZeppelin 5.6, @web3auth/modal 11, jose 6.

**Spec:** `docs/superpowers/specs/2026-12-13-ai-crafting-arcade-design.md`

## Global Constraints

- Free quota 30/day, reset 00:00 Asia/Bangkok. Spend free, then opt-in simulated pack. 100 combines = 20 THB. No real payments or withdrawals.
- 80/20 paid-only split: 16/1/1/2 satang for team/input A/input B/output. Use current holders, depth >= 3. Eligible borrowed inputs earn 1 satang per input slot. Return only ineligible amounts to team. No points, no discoverer royalty. See spec section 3 for settlement and refund rules.
- Global Ingredient: one shared Bangkok-day loan on the main board. Pick a discovered non-starter at any depth. Access is free. A new pair still costs one combine. Permanent copies have priority.
- Every tunable number lives in `src/config/game.ts`.
- KUB testnet only: chain ID 25925, RPC `https://rpc-testnet.bitkubchain.io`, explorer `https://testnet.kubscan.com`, symbol tKUB. No mainnet, no real funds.
- Refund a failed pending reservation exactly once. A completed combine with a lost response remains settled.
- The server never trusts a wallet address it has not verified by signature.
- Secrets only in `.env.local` / Vercel. Only variables named `NEXT_PUBLIC_*` may reach the browser.
- UI text in English. Works at 390 px wide. Dark neon arcade look, demo-ready.
- TypeScript: keep the version `create-next-app` installs. Do not upgrade it by hand.

## Review Focus

1. **Two tabs or a double click on the last combine:** balance never goes below zero, and the same pair sent twice costs one combine. (Tasks 3, 5)
2. **Playing across midnight in Bangkok:** quota resets at 00:00 Bangkok, not 00:00 UTC, and a refund goes to the day it was taken from. (Task 3)
3. **AI answers with a start item ("Water") or a variant of an existing name ("Lava Cats"):** the existing item is returned; start items are never discovered or minted. (Tasks 4, 5)
4. **Server dies between sending a mint and reading its receipt:** the mint finishes later and never happens twice. (Task 10)
5. **Two players at midnight:** same daily item for everyone, no stale loan abuse, no loss of permanent items, results or pending mints. (Tasks 7, 10)

## Small changes to the spec made by this plan

- `AI_PROVIDER` becomes `AI_BASE_URL`. One client for any OpenAI-compatible API covers Gemini, OpenAI and probably KUB Studio. `AI_BASE_URL=fake` uses the fake inventor.
- `GET /api/feed` returns the latest 20 discoveries plus totals, with no `after` cursor. The client skips items it has already shown. The personalized daily strip has its own query, independent of this global page size.
- Keep reservation, discovery and usage tables aligned with spec section 5.

## Files

```
src/config/game.ts            numbers, APP_NAME, start items
src/config/seeds.ts           about 60 seed recipes
src/lib/db/schema.ts          tables
src/lib/db/client.ts          Neon connection, Db type
src/lib/time.ts               Bangkok day key
src/lib/auth/                 message.ts, nonce.ts, session.ts, handle.ts
src/lib/combine/              quota.ts, combine.ts, rewards.ts
src/lib/ai/                   types.ts, validate.ts, slug.ts, client.ts, fake.ts
src/lib/chain/                kub.ts, client.ts, mintQueue.ts
src/lib/audio/                recipe.ts, playback.ts, bank.ts
src/lib/daily/                ingredient.ts, discoveries.ts
src/components/               Board, Book, WorldFirst, GlobalIngredient, LivingDiscovery, Feed, LoginPanel
src/app/                      pages and api routes
tests/                        mirrors src/lib; tests/helpers/db.ts
contracts/                    separate Hardhat 3 project
scripts/                      seed.ts, warm.ts, remove-element.ts, check-env.ts, prepare-sounds.ts
```

## Needs Pong

| Before | Pong provides |
|---|---|
| Task 8 | AI API key, with its daily limit checked |
| Task 10 | Minter wallet with tKUB, Neon database, Vercel project and approved testnet budgets |
| Task 11 | Optional ElevenLabs key for offline sample generation only. Local synthesized bank when absent |
| Task 12 | Web3Auth client ID (Sapphire Devnet) |

Do not wait for these. Continue with the fake service and tell Pong what is missing. Pong puts the values into `.env.local` themself; never ask for them in chat.

---

### Task 1: Project, config and database schema

**Files:**
- Create: app scaffold, `src/config/game.ts`, `src/lib/time.ts`, `src/lib/db/schema.ts`, `src/lib/db/client.ts`, `drizzle.config.ts`, `.env.example`, `scripts/check-env.ts`
- Test: `tests/helpers/db.ts`, `tests/time.test.ts`, `tests/schema.test.ts`

**Interfaces:**
- Produces: `GAME` (object below), `START_ITEMS`, `APP_NAME`; `bangkokDay(now: Date): string` as `YYYY-MM-DD`; type `Db` (Drizzle Postgres type accepted by both Neon and PGlite); `getDb(): Db`; test helper `createTestDb(): Promise<Db>` (fresh PGlite with all migrations and the four start items).

- [x] **Step 1: Scaffold.** The folder name has a space and already contains files, so scaffold into a temp folder and move the contents up. Keep our `AGENTS.md`; do not let the template overwrite it.

```bash
npx create-next-app@latest app-tmp --ts --tailwind --app --src-dir --eslint --use-npm --import-alias "@/*" --disable-git
```

Set the package name to `ai-crafting-arcade`. Install `drizzle-orm @neondatabase/serverless viem zod jose` and, as dev dependencies, `drizzle-kit @electric-sql/pglite vitest tsx`. Add scripts `test` = `vitest run`, `typecheck` = `tsc --noEmit`, `db:generate`, `db:migrate`. Confirm `.gitignore` covers `.env*` except `.env.example`.

- [x] **Step 2: Write `src/config/game.ts`**

```ts
export const APP_NAME = "WHAT THE MIX?!";
export const GAME = {
  FREE_PER_DAY: 30, PACK_SIZE: 100, PACK_PRICE_THB: 20,
  INPUT_SHARE_SATANG: 1, RESULT_SHARE_SATANG: 2, REWARD_MIN_DEPTH: 3,
  SOUND_BANK_SIZE: 32,
  COMBINES_PER_SECOND: 2, AI_CALLS_PER_DAY: 2000, AI_TIMEOUT_MS: 8000,
  RESERVATION_TTL_MS: 60_000, DAILY_DISCOVERY_LIMIT: 5,
  MINT_LEASE_MS: 30_000, MINT_MAX_ATTEMPTS: 5, SFX_SECONDS: 2,
} as const;
export const START_ITEMS = [
  { slug: "fire", name: "Fire", emoji: "🔥" },
  { slug: "water", name: "Water", emoji: "💧" },
  { slug: "stone", name: "Stone", emoji: "🪨" },
  { slug: "spark", name: "Spark", emoji: "⚡" },
] as const;
```

- [x] **Step 3: Failing tests**

```ts
test("day changes at midnight in Bangkok, not UTC", () => {
  expect(bangkokDay(new Date("2026-12-14T16:59:59Z"))).toBe("2026-12-14");
  expect(bangkokDay(new Date("2026-12-14T17:00:00Z"))).toBe("2026-12-15");
});
test("a pair can only have one recipe", async () => {
  // insert recipe (1,2)->3 twice with createTestDb(); second insert rejects
});
test("recipes reject a_id greater than b_id", async () => { /* insert (2,1) rejects */ });
test("discovery points to the winning recipe and day, and pending spends can be recovered");
```

- [x] **Step 4: Run `npm test`.** Expected: FAIL, modules missing.

- [x] **Step 5: Implement the schema.** Tables and keys from spec section 5, with these details:
  - `players`: `rate_second bigint`, `rate_count int`, `pack_balance int default 0 check >= 0`
  - `elements`: `is_start boolean`, nullable `sound_recipe jsonb` until Task 11, nullable `discovery_recipe_id` referencing recipes after both tables exist, `discovery_day date`. Index the day and timestamp.
  - `combine_reservations`: id, player_id, source, Bangkok day, expires_at and status in pending/settled/refunded. Index pending expiry per player.
  - `pack_splits`: unique (player_id, recipe_id), payer wallet, Bangkok day, borrowed_a and borrowed_b booleans default false, nullable snapshot block, team and three slot amounts in integer satang, recipient addresses, created_at. Check nonnegative amounts and sum = pack unit price. Isolated demo/test fixtures only.
  - `recipes`: check `a_id <= b_id`
  - `mint_jobs`: `status` in `queued | sent | done | failed`, plus `raw_tx`, `tx_hash`, `token_id`, `sent_at`, `reserved_fee_wei` and `budget_day` for the current attempt
  - `global_ingredients`: `day date primary key`, `element_id` references `elements`, `chosen_at timestamptz`
  - `ai_usage(day primary key, count)`, `locks(name primary key, lease_until)`. Add `mint_usage(day primary key, reserved_wei numeric)` and persist the fee reservation with each signed attempt.

  `client.ts` uses `drizzle-orm/neon-serverless` with a `Pool`. Do not use `neon-http`: it has no interactive transactions, and the combine flow needs them. When `DATABASE_URL` is missing and `NODE_ENV` is not `production`, `getDb()` uses a file-based PGlite in `.data/` (git-ignored), migrated and seeded on first use, so Tasks 1-9 need no accounts. In production a missing `DATABASE_URL` is an error.

- [x] **Step 6: `.env.example` and `check-env.ts`.** Names from spec section 9 with the `AI_BASE_URL` change. The script prints which variables are missing and which feature each one disables. It never prints values. Read server-only `MINT_DAILY_BUDGET_WEI` and `MINT_MIN_RESERVE_WEI` as integer strings. Missing values disable new signing. Use explicit fake budgets in tests.

- [x] **Step 7: Run `npm test && npm run typecheck && npm run build`.** Expected: all pass.

- [x] **Step 8: Commit** `feat: scaffold app with config and schema`

---

### Task 2: Login by signature, guest first

**Files:**
- Create: `src/lib/auth/{message,nonce,session,handle}.ts`, `src/app/api/auth/nonce/route.ts`, `src/app/api/auth/verify/route.ts`, `src/lib/auth/guestWallet.ts` (browser)
- Test: `tests/auth.test.ts`

**Interfaces:**
- Produces:
  - `loginMessage(p: {address: Address; nonce: string; origin: string}): string`
  - `createNonce(db: Db, now: Date): Promise<string>`, valid for 5 minutes
  - `verifyLogin(db: Db, p: {address: Address; nonce: string; signature: Hex; origin: string; now: Date}): Promise<{playerId: number}>`; throws `AuthError`
  - `setSession(playerId: number): Promise<void>`, `requirePlayer(): Promise<number>` (throws `AuthError`, which routes map to 401)
  - `randomHandle(): string`, like `NeonFox42`
  - Browser: `type Signer = {address: Address; signMessage(message: string): Promise<Hex>}`, `getGuestSigner(): Signer`, `login(signer: Signer): Promise<void>`

- [x] **Step 1: Failing tests** using viem `privateKeyToAccount`:

```ts
test("valid signature creates a player who owns the 4 start items");
test("second login with the same wallet returns the same playerId");
test("a used nonce is rejected");
test("a nonce older than 5 minutes is rejected");
test("a signature from another wallet is rejected");
test("a signature made for another origin is rejected");
```

- [x] **Step 2: Run** `npx vitest run tests/auth.test.ts`. Expected: FAIL.
- [x] **Step 3: Implement.** Mark the nonce used with one atomic `UPDATE ... WHERE used_at IS NULL AND expires_at > now RETURNING`. Store wallets in lowercase. The session is a jose HS256 JWT in cookie `session`: httpOnly, sameSite lax, secure in production, 7 days. `origin` on the server comes from `NEXT_PUBLIC_APP_URL`, not from the request body. The guest key lives in `localStorage` under `guest_key`.
- [x] **Step 4: Run the tests.** Expected: PASS.
- [x] **Step 5: Commit** `feat: add signature login with guest wallet`

---

### Task 3: Quota, refunds and rate limit

**Files:**
- Create: `src/lib/combine/quota.ts`
- Test: `tests/quota.test.ts`

**Interfaces:**
- Consumes: `Db`, `GAME`, `bangkokDay`
- Produces:
  - `type Reservation = {id: string; source: "free" | "pack"; day: string}`
  - `reserveCombine(db: Db, playerId: number, now: Date, allowPack?: boolean): Promise<Reservation | null>` (null = none left)
  - `refundCombine(db: Db, playerId: number, r: Reservation): Promise<void>`
  - `recoverExpired(db: Db, playerId: number, now: Date): Promise<void>` before balance reads or new spend attempts
  - `getBalance(db: Db, playerId: number, now: Date): Promise<{freeLeft: number; pack: number}>`
  - `checkRate(db: Db, playerId: number, now: Date): Promise<boolean>`

- [x] **Step 1: Failing tests**

```ts
test("30 free, then null without opt-in even if pack is present");
test("opted in: free before pack, then null");
test("racing on last pack credit spends once and refund restores pack only");
test("two reservations at once with 1 left: exactly one succeeds"); // Promise.all
test("refund returns to the source it came from");
test("refund after midnight goes to the old day");         // reserve 23:59, refund 00:01 Bangkok
                                                           // new day still shows 30 left, not 31
test("quota is full again at 00:00 Bangkok");
test("third combine in the same second is refused");
test("crash after debit, then two recovery workers restore the correct source once");
test("a late finalizer cannot settle a refunded or expired attempt");
test("a lost success response never refunds a settled attempt, including after midnight");
```

- [x] **Step 2: Run.** Expected: FAIL.
- [x] **Step 3: Implement** with conditional single-statement updates (`SET free_used = free_used + 1 WHERE free_used < 30 RETURNING`). Never read then write. Derive eligibility from the server. Never accept a client balance or funding source. Insert a pending row in the debit transaction. Use a conditional status transition in the same transaction as the refund. Recover expired pending rows on balance read and before the next combine. Use original source/day even across resets. Failure after commit never triggers a second credit.
- [x] **Step 4: Run.** Expected: PASS. **Step 5: Commit** `feat: add combine quota with atomic refunds`

---

### Task 4: AI output rules and the fake inventor

**Files:**
- Create: `src/lib/ai/{types,slug,validate,fake}.ts`, `src/lib/ai/blocklist.ts`
- Test: `tests/ai-validate.test.ts`

**Interfaces:**
- Produces:
  - `type Invention = {name: string; emoji: string}`
  - `type Inventor = (a: Invention, b: Invention) => Promise<Invention>`
  - `canonicalSlug(name: string): string`
  - `parseInvention(raw: string): Invention | null`
  - `fakeInventor: Inventor`, same pair always gives the same answer
  - `class InventError extends Error`

- [x] **Step 1: Failing tests**

```ts
test.each([
  ["Lava Cats", "lava-cat"], ["  lava   CAT ", "lava-cat"], ["Berries", "berry"],
  ["Boxes", "box"], ["Glass", "glass"], ["Cactus", "cactus"], ["Jack-o'-Lantern", "jack-o-lantern"],
])("slug of %s", (a, b) => expect(canonicalSlug(a)).toBe(b));

// parseInvention
// accepts {"name":"Steam","emoji":"💨"} and the same inside a ```json fence
// accepts a joined emoji such as 🧑‍🚀 as one emoji
// rejects: 25-character name, empty name, "<b>Hi</b>", Thai or Chinese letters,
//          two emoji, a letter in the emoji field, a blocklisted word, text that is not JSON
```

- [x] **Step 2: Run.** Expected: FAIL.
- [x] **Step 3: Implement.** Only the last word is made singular: `ies` to `y`; `ches/shes/xes/oes` drop `es`; otherwise drop a final `s` unless the word ends in `ss`, `us` or `is`. Count emoji with `Intl.Segmenter`. Match the blocklist on whole words so "Grape" is not blocked.
- [x] **Step 4: Run.** Expected: PASS. **Step 5: Commit** `feat: add AI output validation`

---

### Task 5: Combine flow, rewards and seed recipes

**Files:**
- Create: `src/lib/combine/{combine,rewards}.ts`, `src/config/seeds.ts`, `scripts/seed.ts`
- Test: `tests/combine.test.ts`, `tests/rewards.test.ts`, `tests/seeds.test.ts`

**Interfaces:**
- Consumes: Tasks 1, 3, 4
- Produces:

```ts
type ElementView = { id: number; slug: string; name: string; emoji: string; depth: number };
type CombineResult =
  | { ok: true; element: ElementView; charged: boolean; worldFirst: boolean; newToMe: boolean }
  | { ok: false; code: "OUT_OF_COMBINES" | "NOT_OWNED" | "TOO_FAST" | "FIZZLED" | "AI_BUSY" | "OWNER_UNAVAILABLE" };
combine(db: Db, deps: { invent: Inventor; now: () => Date; holders: HolderReader },
        input: { playerId: number; aId: number; bId: number; allowPack?: boolean }): Promise<CombineResult>
resolveRecipe(db: Db, deps, aId: number, bId: number): Promise<{ recipeId: number; element: ElementView }>
type Seed = readonly [aSlug: string, bSlug: string, name: string, emoji: string];
SEEDS: readonly Seed[];
seedDatabase(db: Db): Promise<void>  // safe to run twice
type HolderReader = (tokenIds: number[]) => Promise<{ block: bigint; wallets: Map<number, string> }>
```

- [x] **Step 1: Failing tests**

```ts
// combine.test.ts
test("new pair: charged 1, worldFirst true, one queued mint job");
test("(a,b) and (b,a) are the same recipe; AI called once");
test("same item twice works");
test("repeating my own pair is free and rewards nobody");
test("second player gets worldFirst false, newToMe true, no mint job");
test("two players race on one new pair: exactly one worldFirst, one mint job");
test("one player sends the same new pair twice at once: charged once in total");
test("AI throws: FIZZLED, balance unchanged, no recipe saved");
test("AI answers 'Waters': returns start item Water, worldFirst false, no mint job");
test("AI answers an existing item under a new pair: no duplicate element, depth unchanged");
test("inaccessible input: NOT_OWNED, not charged");
test("seeded but undiscovered item still gives worldFirst true");
test("AI daily cap reached: AI_BUSY and refunded, but known recipes still work");
test("a different recipe reaching the same item leaves the winning recipe and day intact");
test("settlement and expiry recovery are mutually exclusive and create at most one split");
// rewards.test.ts
test("free, repeat, failed and refunded combines create no shares");
test("eligible paid spend allocates 16/1/1/2 satang, total 20");
test("unminted, start, self and depth < 3 slots return to team, including a new discovery");
test("two identical inputs credit both eligible slots to the same wallet");
test("transferred token pays new holder only for future spends, preserving prior rows");
test("concurrent duplicate: one pack debit and one immutable split");
test("failed holder read refunds pack, no split or silent team allocation");
// seeds.test.ts
test("every seed input is a start item or made by an earlier seed");
test("every seed passes parseInvention and no pair appears twice");
```

- [x] **Step 2: Run.** Expected: FAIL.
- [x] **Step 3: Write about 60 seeds.** Global and playful. Include short paths to Tsunami, Volcano, Robot, Dragon, Rainbow, Computer and Astronaut. Leave all non-start items undiscovered.
- [x] **Step 4: Implement `combine`** in the order given in spec section 5, plus these rules:
  - Rate check comes first. The AI call runs outside any transaction.
  - Use one total AI deadline across both attempts. Count each real call against the global AI budget before sending. Allow at most one invalid-output retry within the remaining time.
  - Claim with `WHERE id = ? AND discovered_by IS NULL AND is_start = false RETURNING id`. Set discovered_by, discovered_at, discovery_recipe_id and discovery_day together based on the winning player and recipe, even on prepared items.
  - In the final transaction require the reservation to still be pending and unexpired, mark it settled, then insert into player_recipes with ON CONFLICT DO NOTHING. On a duplicate, roll back that transaction, refund the losing pending debit exactly once and return the saved result with charged false. Never commit book, split or mint effects from a late worker.
  - Derive unit satang from pack price and size. For pack reservations only, read eligible minted holders together at one confirmed block outside the transaction. Use a fake reader until Task 10. Normalize addresses, never use discovered_by as owner. Insert exactly one split with the winning player_recipes row. Handle unavailable snapshots as OWNER_UNAVAILABLE.
- [x] **Step 5: Run `npm test`.** Expected: PASS. PGlite has one connection, so race tests there only prove the constraints. When a Neon database exists, run the two race tests once against a throwaway branch through `TEST_DATABASE_URL`.
- [x] **Step 6: Commit** `feat: add combine flow, owner rewards and seeds`

---

### Task 6: API and play screen

**Files:**
- Create: `src/app/api/me/route.ts`, `src/app/api/combine/route.ts`, `src/app/page.tsx`, `src/components/{Board,Book,LoginPanel,QuotaBar,PackPanel,Toast}.tsx`, `src/lib/client/{api,useGame}.ts`
- Modify: `src/app/layout.tsx`, `src/app/globals.css`
- Test: `tests/api-combine.test.ts`

**Interfaces:**
- Consumes: `combine`, `requirePlayer`, `getBalance`, `login`, `getGuestSigner`
- Produces:
  - `GET /api/me` returns `{handle, wallet, freeLeft, pack, simulatedEarningsSatang, book: ElementView[]}`
  - `POST /api/combine` accepts optional boolean `allowPack` default false. Return `CombineResult & {freeLeft, pack}`. Status: 200 ok, 401 no session, 400 bad body, 409 NOT_OWNED, 429 OUT_OF_COMBINES or TOO_FAST, 503 FIZZLED, AI_BUSY or OWNER_UNAVAILABLE.
  - `useGame(): {me, combine(aId, bId), busy, error}`
  - CSS variables `--bg #07060D`, `--panel #12101F`, `--neon #21E6FF`, `--first #FFC531`. `--first` is used only for world-first moments.

- [x] **Step 1: Failing route tests:** no session gives 401; body `{aId:"x"}` gives 400; success includes the updated balance; each error code maps to its status.
- [x] **Step 2: Run, see FAIL, implement the routes, see PASS.**
- [x] **Step 3: Build the play screen** from the sketch in spec section 4.
  - Use pointer events, not HTML5 drag and drop, which does not work on touch screens.
  - Drop on an overlapping item to combine. Tapping two items also combines them. Tapping a book item puts it on the board.
  - While waiting, both items merge into one pulsing "fusing" tile. On failure they return to where they were.
  - Book has search and a newest-first order; below 768 px it is a bottom drawer.
  - `LoginPanel`: show the playable board immediately. “Play now” starts or resumes a guest with one gesture. Explain guest loss on browser reset. Keep Google secondary in Task 12. No blocking wallet prompt or pricing panel.
  - `PackPanel`: "100 combines, 20 THB in KUB. Coming soon." Purchase disabled. Show a separate labeled test balance, opt-in and simulated earnings only for isolated fixtures. Show a refund message on OWNER_UNAVAILABLE. In the isolated demo, show the server-recorded receipt with input A, input B, result and team amounts in satang. Label it “Simulation · no cash value”. Never grant a pack by client flag.
  - Error copy: `FIZZLED` "The machine fizzled. Your combine was refunded." `OUT_OF_COMBINES` "Out of combines. You get 30 more at midnight (Bangkok)." `TOO_FAST` "Slow down a little." `AI_BUSY` "The machine is resting. Your combine was refunded."
  - Fonts through `next/font`: Press Start 2P for titles, Space Grotesk for item names.
- [x] **Step 4: Check in a browser** with `AI_BASE_URL=fake`, at 1440 px and 390 px: time first guest combine (under 30 seconds), ten combines, reload keeps the book, no console errors.
- [x] **Step 5: Commit** `feat: add playable board`

---

### Task 7: Global Ingredient and Living Discovery

**Files:**
- Create: `src/lib/daily/{ingredient,discoveries}.ts`, `src/components/{GlobalIngredient,LivingDiscovery}.tsx`, `src/app/api/daily/discoveries/route.ts`
- Modify: `src/lib/combine/{combine,rewards}.ts`, `src/app/api/me/route.ts`, `src/app/page.tsx`, `src/lib/client/useGame.ts`
- Test: `tests/ingredient.test.ts`, `tests/combine.test.ts`, `tests/rewards.test.ts`, `tests/daily-discoveries.test.ts`

**Interfaces:**
- `getDailyIngredient(db, now): Promise<{globalIngredient: ElementView | null; expiresAt: string}>` uses Bangkok day and an ISO timestamp for the next reset.
- `GET /api/me` adds both fields. Keep the permanent book separate. The combine request does not accept a day, funding source or loan override.
- Derive `borrowedA` and `borrowedB` from server state before the AI call. Store the flags with the canonical pair in the simulated ledger.
- Authenticated `GET /api/daily/discoveries` returns day, daily item ID, count and up to five newest distinct first discoveries with a result, handle, time and solved flag. Return the partner only for solved pairs. Include public result sound data after Task 11.

- [x] **Step 1: Failing tests** with injected clock and deterministic draw for fixtures.

```ts
test("depth 1 and depth 9 are both eligible, starters and undiscovered seeds never are");
test("empty pool keeps play available, first discovery enables a later draw");
test("concurrent first reads converge on one persisted pick across logins and refreshes");
test("avoid yesterday's pick with alternatives, allow it as the only candidate");
test("a loan creates neither a permanent book entry nor a mint job");
test("a new free-quota pair spends one with no shares, repeat is free while accessible");
test("paid inputs, permanent or borrowed, split 16/1/1/2 when eligible");
test("Dragon + Dragon: both eligible borrowed inputs pay, 16/2/2 to team/Dragon/distinct result");
test("a fresh result redirects its 2 satang to team, eligible inputs retain 1 each");
test("a pair first tried on loan stays free after permanent unlock and never pays again");
test("reversing order preserves eligible shares and correctly records the loan slot");
test("a borrowed input returned as result earns no output share and stays a loan");
test("independent recipe permanently unlocks today's item, later uses pay normally");
test("expired loan is NOT_OWNED even on repeat, no charge, earned results survive");
test("in-flight pre-midnight spend uses original day, failed call refunds original source");
test("client flags cannot fake a loan, override permanent status or suppress holder payments");
test("the strip includes actual daily world-first wins from loan and permanent users, including double input once");
test("warm-ups, other days, duplicate results and unrelated discoveries do not populate the strip");
test("daily query is independent of latest 20, and an unsolved partner is absent from the response");
test("solving the winning pair reveals its partner, another recipe does not");
test("empty and stale daily responses never block play or mislabel the new day");
```

- [x] **Step 2: Run the tests, confirm failure, implement the daily draw.** Reuse `bangkokDay`. Read the row for today first. On a miss, choose uniformly from discovered non-starters, excluding yesterday when possible. Insert once using the unique day and `ON CONFLICT DO NOTHING`, then read the winning row. Do not persist an empty choice.
- [x] **Step 3: Integrate access and accounting.** Validate both inputs before repeat handling. Use the same server timestamp for draw, reservation and refund day. Keep loan flags paired with IDs during sorting. Use identical pack eligibility for borrowed and permanent inputs, including holder reads. Redirect only ineligible shares to the team. Suppress permanent unlock and output share when the result is itself a borrowed input. Other results follow ordinary discovery rules. Run the full suite.
- [x] **Step 4: Main board.** Show one tappable and draggable daily tile with time remaining and “Borrowed today · Normal combine cost applies” or “In your book”. No extra claim step. Refresh on reset, tab resume and stale access rejection. Remove expired loan tiles, retain book entries and normal results. Verify at 390 px and 1440 px using two sessions.
- [x] **Step 5: Living Discovery.** Query discovery_day and discovery_recipe_id on the server. Match either input to today's tile. Check player_recipes against the winning recipe. Display “Dragon + ? = Lava Dragon · by NeonFox” when unsolved. Poll silently alongside the feed and refresh on a win. Use a real empty-state prompt. No separate mode or reward. Test hidden clues and solved states on two phones.
- [x] **Step 6: Commit** `feat: add shared daily ingredient and player discovery hints`

---

### Task 8: Real AI and warm-up

**Files:**
- Create: `src/lib/ai/client.ts`, `src/lib/ai/prompt.ts`, `scripts/warm.ts`, `scripts/remove-element.ts`
- Test: `tests/ai-client.test.ts`

**Interfaces:**
- Produces: `createInventor(env: {baseUrl: string; apiKey: string; model: string}, fetchFn?: typeof fetch): Inventor`; `getInventor(): Inventor` (fake when `AI_BASE_URL=fake`); `npm run warm -- --limit 300 --rpm 10`; `npm run warm -- --daily`, `npm run remove-element -- <slug>`

- [x] **Step 1: Failing tests** with a stub `fetchFn`: sends model and both names to `{baseUrl}/chat/completions`; 8000 ms total AI deadline including retry, no fresh timeout on attempt two; HTTP 429 and 500 throw `InventError`; the API key never appears in an error message. Test daily warm-up handles the five pairs once, honors the global AI budget, creates no discovery and skips a missing pick.
- [x] **Step 2: Implement.** Gemini base URL: `https://generativelanguage.googleapis.com/v1beta/openai`. Take the exact Flash-Lite model ID from AI Studio and put it in `AI_MODEL`. Prompt rules are in spec section 7; pass item names as a JSON user message and include 5 examples in the system message.
- [x] **Step 3: Implement `warm.ts`.** Combine the shallowest known items that have no recipe yet, through `resolveRecipe`, so nothing is marked discovered. It can stop and continue, respects `--rpm`, and stops cleanly on a quota error. It writes `warm-review.csv` (git-ignored). `remove-element` refuses start items and discovered items, and also deletes the recipes that use the item. Add `npm run warm -- --daily` for the persisted current pick with each starter and itself. Skip existing recipes. Use only after the draw, at rehearsal and after each reset. Never mark a warm-up as a discovery or re-roll to fit the demo. Account for warm-up and retry calls against the same cap.
- [x] **Step 4: Run the tests.** Expected: PASS.
- [x] **Step 5: Quality check with the real key.** Generate 30 pairs and show Pong the list. If it is dull, change the prompt before warming 300.
- [x] **Step 6: Commit** `feat: connect AI and add warm-up script`

---

### Task 9: Discovery contract

**Files:**
- Create: `contracts/` (Hardhat 3 project with its own `package.json`), `contracts/contracts/Discovery.sol`, `contracts/scripts/deploy.ts`
- Test: `contracts/test/Discovery.ts`

**Interfaces:**
- Produces: the contract below; `src/lib/chain/discoveryAbi.ts` exported from the build as `discoveryAbi ... as const`

```solidity
constructor(address admin, address minter, string memory baseURI_)
function mintDiscovery(address to, bytes32 itemKey, string calldata itemName, bytes32 parentA, bytes32 parentB)
    external onlyRole(MINTER_ROLE) returns (uint256 tokenId);
function tokenOfItem(bytes32 itemKey) external view returns (uint256); // 0 = not minted, ids start at 1
function setBaseURI(string calldata) external onlyRole(DEFAULT_ADMIN_ROLE);
event Discovered(uint256 indexed tokenId, bytes32 indexed itemKey, address indexed discoverer,
                 string itemName, bytes32 parentA, bytes32 parentB);
error AlreadyDiscovered(bytes32 itemKey);
```

- [x] **Step 1: Scaffold** with `npx hardhat --init` (viem toolbox, node test runner). Solidity 0.8.28, `evmVersion: "cancun"`, optimizer on. Network `kubTestnet`: chain 25925, key from `MINTER_PRIVATE_KEY`.
- [x] **Step 2: Failing tests:** minter mints and the event has the right values. A second mint reverts with `AlreadyDiscovered`. Non-minters revert. Transfer updates `ownerOf` and preserves discovery attribution. Royalty interface 0x2a55205a is unsupported. `tokenURI(1)` is base URI + `1`.
- [x] **Step 3: Implement** with `ERC721` and `AccessControl`. Use `_mint`, not `_safeMint`, so a receiving contract cannot run code or block the queue.
- [x] **Step 4: Run `npx hardhat test` in `contracts/`.** Expected: PASS. Exclude `contracts/` from the root `tsconfig.json` and from Vitest.
- [x] **Step 5: Commit** `feat: add Discovery NFT contract`

---

### Task 10: Mint queue, world-first moment and first deploy

**Files:**
- Create: `src/lib/chain/{kub,client,mintQueue}.ts`, `src/app/api/mint/[elementId]/route.ts`, `src/app/api/nft/[tokenId]/route.ts`, `src/app/api/nft/[tokenId]/image/route.ts`, `src/app/item/[slug]/page.tsx`, `src/components/WorldFirst.tsx`
- Modify: `src/app/api/combine/route.ts`, `src/app/page.tsx`
- Test: `tests/mintQueue.test.ts`, `tests/nft-metadata.test.ts`

**Interfaces:**
- Consumes: `mint_jobs`, `locks`, `discoveryAbi`
- Produces:

```ts
type MintArgs = { to: Address; itemKey: Hex; itemName: string; parentA: Hex; parentB: Hex };
interface ChainClient {
  tokenOfItem(itemKey: Hex): Promise<bigint>;                     // 0n = not minted
  signMint(args: MintArgs): Promise<{ rawTx: Hex; hash: Hex }>;   // signs, does not send
  broadcast(rawTx: Hex): Promise<void>;                           // "already known" is not an error
  sponsorBalanceWei(): Promise<bigint>;
  maximumFeeWei(args: MintArgs): Promise<bigint>; // bound enforced on the signed transaction
  receipt(hash: Hex): Promise<"pending" | "success" | "reverted">;
}
itemKey(slug: string): Hex                                        // keccak256(toBytes(slug))
processMintQueue(db: Db, chain: ChainClient, now: Date): Promise<void>
getMintStatus(db: Db, elementId: number): Promise<{status: "queued" | "sent" | "done" | "failed"; txHash?: Hex; tokenId?: number}>
```

- [x] **Step 1: Failing tests** with a fake `ChainClient`:

```ts
test("queued job: raw tx and hash are saved before broadcast is called");
test("crash after broadcast: next run reads the receipt and does not sign again");
test("crash before broadcast: next run sends the same saved raw tx");
test("two runs at the same time: only one gets the lease");
test("only one job is in flight; the second waits for the first");
test("item already on chain: job becomes done without signing");
test("reverted: back to queued with attempts + 1; after 5 attempts, failed");
test("missing limits, low balance or daily mint budget exhausted: defer with zero broadcasts");
test("racing workers and rebroadcasts never reserve the maximum fee twice");
test("new signing can resume after reset while earlier signed receipts remain recoverable");
test("RPC down: job stays as it was, and no error reaches the caller");
```

- [x] **Step 2: Run.** Expected: FAIL.
- [x] **Step 3: Implement.** Each run takes the lease, then finishes the `sent` job if there is one. If its receipt is still pending, broadcast the saved raw tx again and stop. Otherwise take the oldest queued job. Require configured limits and estimate the maximum gas cost before signing. Check balance minus that cost against the minimum reserve. Atomically guard the daily mint budget and persist the reserved maximum with raw_tx and tx_hash before broadcast. Count every new signed attempt once, keep an exhausted job queued without spending an attempt and continue receipt checks. Release the lease at the end. Because each job keeps one signed transaction with a fixed nonce, resending can never mint twice. Wire HolderReader to testnet ownerOf reads pinned to one confirmed block. Verify transfer behavior with local fixtures first. Only use fake holders in tests or explicitly labeled isolated demos.
- [x] **Step 4: Run.** Expected: PASS.
- [x] **Step 5: Connect it.** The combine route calls `after(() => processMintQueue(...))` on a world-first, and the status route calls it on every poll. Set `export const maxDuration = 60` on both. Metadata returns `name`, `description`, `image` and attributes (discoverer handle, recipe, depth). The image is an SVG with the emoji and name, XML-escaped; test it with an item named `Rock'n Roll`.
- [x] **Step 6: World-first moment.** Full-screen burst using `--first`, emoji, name, "You are the first in the world to make this." Then "Minting...", then a "View on KUB Scan" link to `https://testnet.kubscan.com/tx/{hash}`. It can be dismissed at once; the mint continues as a small chip that is still there after a reload. Updated 14 Dec. After five reverted attempts the dialog and chip say “Mint failed”. Pending jobs still say “Queued”. Respect `prefers-reduced-motion`.
- [x] **Step 7: Item page** with the fields in spec section 4. Respect the unsolved daily clue rule in the player view. Metadata and contract data remain public. No separate audio control.
- [ ] **Step 8: First public deploy.** Ask Pong before deploying, pushing or sending any on-chain transaction. Use only approved KUB testnet operations. Set conservative sponsor limits before enabling live mints. Deploy the contract to KUB testnet, set the address, migrate and seed Neon, deploy to Vercel, then set the contract base URI to `{APP_URL}/api/nft/`. Play on a phone until one real mint shows on the explorer. Write the contract address and the real gas used into `docs/handoff.md`.
- [x] **Step 9: Commit** `feat: mint world-first discoveries on KUB testnet`

---

### Task 11: Live feed, big screen and sound

**Files:**
- Create: `src/lib/audio/{recipe,playback,bank}.ts`, `scripts/prepare-sounds.ts`, `public/audio/v1/`, `src/app/api/feed/route.ts`, `src/app/live/page.tsx`, `src/components/Feed.tsx`
- Modify: seed and recipe creation, element views, daily reveal and result event handlers, `src/components/WorldFirst.tsx`, `src/app/item/[slug]/page.tsx`
- Test: `tests/audio.test.ts`, `tests/feed.test.ts`

**Interfaces:**
- Produces:
  - `makeSoundRecipe(element, parents): SoundRecipe` stores bank version, sample IDs, timing, pitch and a unique ID-derived motif. Backfill existing elements once. Never overwrite a recipe on later crafts.
  - `playItem(recipe: SoundRecipe): Promise<void>` mixes in the browser after a user gesture. No per-item audio API, speech or paid requests during gameplay.
  - `GET /api/feed` returns `{items: {elementId, name, emoji, handle, at}[], totals: {players, items, nfts}}`

- [x] **Step 1: Failing tests:** starters, seeds and generated items have stable recipes. Alternate parents for an existing result do not change its sound. Different items sharing both samples get different motifs. Missing samples use the local motif. Mute is respected. Feed is newest first, capped at 20, with no undiscovered items. Neither feed nor combine calls ElevenLabs. Test automatic playback once on daily reveal, one per successful combine, no duplicate when an overlay opens, no audio on polling or reload, mute and stale cue handling, and gesture unlock after a blocked reveal.
- [x] **Step 2: Prepare 32 samples offline.** Test with a stub first. Reuse files by version and sample ID. Explicit offline generation uses `POST https://api.elevenlabs.io/v1/sound-generation` with `duration_seconds: 2`. Review files by ear, use synthesized samples for missing keys and never auto-generate on build, seed or warm-up.
- [x] **Step 3: Web Audio mix.** Use the versioned two-clip mix and fallback motif in spec section 8. Persist mute. Unlock on Play now or next gesture. Drive automatic playback from the visible daily reveal (once per browser/Bangkok day) and successful result events only. No playback button. Suppress duplicates, stale cues, muted reveals, hidden tabs, gallery and live updates. Prefer the newest result over pending sounds.
- [x] **Step 4: Build silent `/live`.** Poll every 3 seconds, deduplicate visual discoveries, show totals and a locally generated QR code for `NEXT_PUBLIC_APP_URL` (package `qrcode`). No speech queue.
- [ ] **Step 5: Run tests and check** phone playback with and without samples, Lava Cat recognition, silent refresh and first gesture after blocked audio, and simultaneous silent projector feed. Commit `feat: mix item sounds from reusable ElevenLabs samples`

---

### Task 12: Google login through Web3Auth

**Files:**
- Create: `src/lib/auth/web3authSigner.ts`
- Modify: `src/components/LoginPanel.tsx`

**Interfaces:**
- Consumes: `Signer`, `login`
- Produces: `getWeb3AuthSigner(): Promise<Signer>`, loaded with a dynamic import only when the button is clicked

- [x] **Step 1: Implement** with `@web3auth/modal` on Sapphire Devnet, Google only, with KUB testnet (`0x6545`) as a custom chain. Guide: `https://docs.metamask.io/embedded-wallets/connect-blockchain/evm/bitkub/`. Check the installed package's types, because config names change between versions. The address must be a normal wallet (EOA), not a smart account, or `verifyLogin` will reject it.
- [x] **Step 2: Login panel.** Guest stays primary. “Continue with Google” is secondary and loads Web3Auth only on request. A timeout or failure leaves guest play immediately available. Hide Google without a client ID. Explain wallet separation before switching. Never imply that a guest NFT moves automatically.
- [ ] **Step 3: Check on the deployed site.** Log in with Google, combine, log out, log in again: same handle and book. Then block the Web3Auth domain in devtools: guest login still works.
- [x] **Step 4: Run `npm test && npm run build`, then commit** `feat: add Google login`

---

### Task 13: Demo readiness

**Files:**
- Create: `README.md`, `docs/demo-runbook.md`
- Modify: whatever the checks turn up

- [x] **Step 1: Run everything:** `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`, and `npx hardhat test` in `contracts/`. All pass.
- [ ] **Step 2: Go through "Done means" in spec section 10** on the deployed site and write the result of each line into `docs/demo-runbook.md`.
- [x] **Step 3: Break things on purpose:** wrong AI key, wrong RPC URL, missing audio sample and no ElevenLabs key during play. Each must match the table in spec section 9. Simulate a process stopping after debit, verify one recovery, and check no extra charge after a lost response. Test low mint budget and held jobs.
- [x] **Step 4: Secret check.** Search `.next/static` and the git history for the first 8 characters of each secret. Expected: no matches.
- [x] **Step 5: Visual polish** at 390 px, 1440 px and 1920 px (projector). World-first moment first.
- [ ] **Step 6: Runbook.** Have the team play real recipes before rehearsal to populate the first draw. Prewarm the daily pairs and save a verified mint link from authorized testnet play. Rehearse a two-minute demo with no new world-first: guest combines, second phone sees a real clue, open the existing explorer proof and show the isolated simulated 20-satang split. No artificial discovery labels. Include database limitations, hotspot steps, budgets and provider switch.
- [ ] **Step 7: Playtest.** Record first-combine time without coaching, who reaches 30, desire to continue, willingness to buy at 20 THB and next-day return if observable. Keep unknowns explicit.
- [ ] **Step 8: Pong records the backup video.** Commit and tag `event-ready`.

On event day, work from the tag on a branch named `challenge`, so there is always a working version to go back to.

## If time runs out

Simplify the countdown and drop Task 12 first. Preserve guest play, Tasks 1-11, demo checks and backup. Stretch pack purchase with tKUB only after Task 13.
