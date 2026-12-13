# AI Crafting Arcade Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (Pong's default is native, inline execution) or superpowers:subagent-driven-development to implement this plan task-by-task. Without those skills (for example plain Codex): do the tasks in order, test first, commit at the end of each task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A web game where players combine items, AI invents the results, and the first discoverer gets a 1-of-1 NFT on KUB testnet, demo-ready before 15 Dec 2026.

**Architecture:** One Next.js app holds the UI and API. Game logic lives in `src/lib/*` as plain functions that take a database handle and injected services, so tests run without network. Minting goes through a database-backed queue that sends one transaction at a time from our wallet.

**Tech Stack:** Next.js 16, React 19, Tailwind 4, Drizzle + Neon Postgres (PGlite in tests), viem 2, Zod 4, Vitest 5, Hardhat 3, OpenZeppelin 5.6, @web3auth/modal 11, jose 6.

**Spec:** `docs/superpowers/specs/2026-12-13-ai-crafting-arcade-design.md`

## Global Constraints

- Free quota 30/day, reset 00:00 Asia/Bangkok. Spend free, then opt-in simulated pack. 100 combines = 20 THB. No real payments or withdrawals.
- 80/20 paid-only split: 16/1/1/2 satang for team/input A/input B/output. Use current holders, depth >= 3. Return borrowed and other ineligible slots to team. No points, no discoverer royalty. See spec section 3 for settlement and refund rules.
- Global Ingredient: one shared Bangkok-day loan on the main board. Pick a discovered non-starter at any depth. Access is free. A new pair still costs one combine. Permanent copies have priority.
- Every tunable number lives in `src/config/game.ts`.
- KUB testnet only: chain ID 25925, RPC `https://rpc-testnet.bitkubchain.io`, explorer `https://testnet.kubscan.com`, symbol tKUB. No mainnet, no real funds.
- Any failure after a combine is reserved refunds it.
- The server never trusts a wallet address it has not verified by signature.
- Secrets only in `.env.local` / Vercel. Only variables named `NEXT_PUBLIC_*` may reach the browser.
- UI text in English. Works at 390 px wide. Dark neon arcade look, demo-ready.
- TypeScript: keep the version `create-next-app` installs. Do not upgrade it by hand.

## Review Focus

1. **Two tabs or a double click on the last combine:** balance never goes below zero, and the same pair sent twice costs one combine. (Tasks 3, 5)
2. **Playing across midnight in Bangkok:** quota resets at 00:00 Bangkok, not 00:00 UTC, and a refund goes to the day it was taken from. (Task 3)
3. **AI answers with a start item ("Water") or a variant of an existing name ("Lava Cats"):** the existing item is returned; start items are never discovered or minted. (Tasks 4, 5)
4. **Server dies between sending a mint and reading its receipt:** the mint finishes later and never happens twice. (Task 9)
5. **Two players at midnight:** same daily item for everyone, no stale loan abuse, no loss of permanent items, results or pending mints. (Tasks 9, 12)

## Small changes to the spec made by this plan

- `AI_PROVIDER` becomes `AI_BASE_URL`. One client for any OpenAI-compatible API covers Gemini, OpenAI and probably KUB Studio. `AI_BASE_URL=fake` uses the fake inventor.
- `GET /api/feed` returns the latest 20 discoveries plus totals, with no `after` cursor. The client skips items it has already shown.
- New tables `ai_usage` (global AI cap) and `locks` (mint lease).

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
src/lib/daily/ingredient.ts
src/components/               Board, Book, WorldFirst, GlobalIngredient, Feed, LoginPanel
src/app/                      pages and api routes
tests/                        mirrors src/lib; tests/helpers/db.ts
contracts/                    separate Hardhat 3 project
scripts/                      seed.ts, warm.ts, remove-element.ts, check-env.ts, prepare-sounds.ts
```

## Needs Pong

| Before | Pong provides |
|---|---|
| Task 7 | AI API key, with its daily limit checked |
| Task 9 | Minter wallet with tKUB, Neon database, Vercel project |
| Task 10 | Web3Auth client ID (Sapphire Devnet) |
| Task 11 | Optional ElevenLabs key for offline sample generation only. Local synthesized bank when absent |

Do not wait for these. Continue with the fake service and tell Pong what is missing. Pong puts the values into `.env.local` themself; never ask for them in chat.

---

### Task 1: Project, config and database schema

**Files:**
- Create: app scaffold, `src/config/game.ts`, `src/lib/time.ts`, `src/lib/db/schema.ts`, `src/lib/db/client.ts`, `drizzle.config.ts`, `.env.example`, `scripts/check-env.ts`
- Test: `tests/helpers/db.ts`, `tests/time.test.ts`, `tests/schema.test.ts`

**Interfaces:**
- Produces: `GAME` (object below), `START_ITEMS`, `APP_NAME`; `bangkokDay(now: Date): string` as `YYYY-MM-DD`; type `Db` (Drizzle Postgres type accepted by both Neon and PGlite); `getDb(): Db`; test helper `createTestDb(): Promise<Db>` (fresh PGlite with all migrations and the four start items).

- [ ] **Step 1: Scaffold.** The folder name has a space and already contains files, so scaffold into a temp folder and move the contents up. Keep our `AGENTS.md`; do not let the template overwrite it.

```bash
git init -b main
npx create-next-app@latest app-tmp --ts --tailwind --app --src-dir --eslint --use-npm --import-alias "@/*" --disable-git
```

Set the package name to `ai-crafting-arcade`. Install `drizzle-orm @neondatabase/serverless viem zod jose` and, as dev dependencies, `drizzle-kit @electric-sql/pglite vitest tsx`. Add scripts `test` = `vitest run`, `typecheck` = `tsc --noEmit`, `db:generate`, `db:migrate`. Confirm `.gitignore` covers `.env*` except `.env.example`.

- [ ] **Step 2: Write `src/config/game.ts`**

```ts
export const APP_NAME = "Fusecade"; // working title, Pong decides
export const GAME = {
  FREE_PER_DAY: 30, PACK_SIZE: 100, PACK_PRICE_THB: 20,
  INPUT_SHARE_SATANG: 1, RESULT_SHARE_SATANG: 2, REWARD_MIN_DEPTH: 3,
  SOUND_BANK_SIZE: 32,
  COMBINES_PER_SECOND: 2, AI_CALLS_PER_DAY: 2000, AI_TIMEOUT_MS: 8000,
  MINT_LEASE_MS: 30_000, MINT_MAX_ATTEMPTS: 5, SFX_SECONDS: 2,
} as const;
export const START_ITEMS = [
  { slug: "fire", name: "Fire", emoji: "🔥" },
  { slug: "water", name: "Water", emoji: "💧" },
  { slug: "stone", name: "Stone", emoji: "🪨" },
  { slug: "spark", name: "Spark", emoji: "⚡" },
] as const;
```

- [ ] **Step 3: Failing tests**

```ts
test("day changes at midnight in Bangkok, not UTC", () => {
  expect(bangkokDay(new Date("2026-12-14T16:59:59Z"))).toBe("2026-12-14");
  expect(bangkokDay(new Date("2026-12-14T17:00:00Z"))).toBe("2026-12-15");
});
test("a pair can only have one recipe", async () => {
  // insert recipe (1,2)->3 twice with createTestDb(); second insert rejects
});
test("recipes reject a_id greater than b_id", async () => { /* insert (2,1) rejects */ });
```

- [ ] **Step 4: Run `npm test`.** Expected: FAIL, modules missing.

- [ ] **Step 5: Implement the schema.** Tables and keys from spec section 5, with these details:
  - `players`: `rate_second bigint`, `rate_count int`, `pack_balance int default 0 check >= 0`
  - `elements`: `is_start boolean`, nullable `sound_recipe jsonb` until Task 11
  - `pack_splits`: unique (player_id, recipe_id), payer wallet, Bangkok day, borrowed_a and borrowed_b booleans default false, nullable snapshot block, team and three slot amounts in integer satang, recipient addresses, created_at. Check nonnegative amounts and sum = pack unit price. Isolated demo/test fixtures only.
  - `recipes`: check `a_id <= b_id`
  - `mint_jobs`: `status` in `queued | sent | done | failed`, plus `raw_tx`, `tx_hash`, `token_id`, `sent_at`
  - `global_ingredients`: `day date primary key`, `element_id` references `elements`, `chosen_at timestamptz`
  - `ai_usage(day primary key, count)`, `locks(name primary key, lease_until)`

  `client.ts` uses `drizzle-orm/neon-serverless` with a `Pool`. Do not use `neon-http`: it has no interactive transactions, and the combine flow needs them. When `DATABASE_URL` is missing and `NODE_ENV` is not `production`, `getDb()` uses a file-based PGlite in `.data/` (git-ignored), migrated and seeded on first use, so Tasks 1-8 need no accounts. In production a missing `DATABASE_URL` is an error.

- [ ] **Step 6: `.env.example` and `check-env.ts`.** Names from spec section 9 with the `AI_BASE_URL` change. The script prints which variables are missing and which feature each one disables. It never prints values.

- [ ] **Step 7: Run `npm test && npm run typecheck && npm run build`.** Expected: all pass.

- [ ] **Step 8: Commit** `feat: scaffold app with config and schema`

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

- [ ] **Step 1: Failing tests** using viem `privateKeyToAccount`:

```ts
test("valid signature creates a player who owns the 4 start items");
test("second login with the same wallet returns the same playerId");
test("a used nonce is rejected");
test("a nonce older than 5 minutes is rejected");
test("a signature from another wallet is rejected");
test("a signature made for another origin is rejected");
```

- [ ] **Step 2: Run** `npx vitest run tests/auth.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** Mark the nonce used with one atomic `UPDATE ... WHERE used_at IS NULL AND expires_at > now RETURNING`. Store wallets in lowercase. The session is a jose HS256 JWT in cookie `session`: httpOnly, sameSite lax, secure in production, 7 days. `origin` on the server comes from `NEXT_PUBLIC_APP_URL`, not from the request body. The guest key lives in `localStorage` under `guest_key`.
- [ ] **Step 4: Run the tests.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: add signature login with guest wallet`

---

### Task 3: Quota, refunds and rate limit

**Files:**
- Create: `src/lib/combine/quota.ts`
- Test: `tests/quota.test.ts`

**Interfaces:**
- Consumes: `Db`, `GAME`, `bangkokDay`
- Produces:
  - `type Reservation = {source: "free" | "pack"; day: string}`
  - `reserveCombine(db: Db, playerId: number, now: Date, allowPack?: boolean): Promise<Reservation | null>` (null = none left)
  - `refundCombine(db: Db, playerId: number, r: Reservation): Promise<void>`
  - `getBalance(db: Db, playerId: number, now: Date): Promise<{freeLeft: number; pack: number}>`
  - `checkRate(db: Db, playerId: number, now: Date): Promise<boolean>`

- [ ] **Step 1: Failing tests**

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
```

- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement** with conditional single-statement updates (`SET free_used = free_used + 1 WHERE free_used < 30 RETURNING`). Never read then write. Derive eligibility from the server. Never accept a client balance or funding source.
- [ ] **Step 4: Run.** Expected: PASS. **Step 5: Commit** `feat: add combine quota with atomic refunds`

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

- [ ] **Step 1: Failing tests**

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

- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.** Only the last word is made singular: `ies` to `y`; `ches/shes/xes/oes` drop `es`; otherwise drop a final `s` unless the word ends in `ss`, `us` or `is`. Count emoji with `Intl.Segmenter`. Match the blocklist on whole words so "Grape" is not blocked.
- [ ] **Step 4: Run.** Expected: PASS. **Step 5: Commit** `feat: add AI output validation`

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

- [ ] **Step 1: Failing tests**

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

- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Write about 60 seeds.** Global and playful. Include short paths to Tsunami, Volcano, Robot, Dragon, Rainbow, Computer and Astronaut. Leave all non-start items undiscovered.
- [ ] **Step 4: Implement `combine`** in the order given in spec section 5, plus these rules:
  - Rate check comes first. The AI call runs outside any transaction.
  - Retry an invalid AI answer once, then throw `InventError`.
  - Discovery claim: `UPDATE elements SET discovered_by, discovered_at WHERE id = ? AND discovered_by IS NULL AND is_start = false RETURNING id`.
  - In the final transaction, insert into `player_recipes` with `ON CONFLICT DO NOTHING`. If nothing was inserted, a duplicate request won the race: refund and return `charged: false`.
  - Derive unit satang from pack price and size. For pack reservations only, read eligible minted holders together at one confirmed block outside the transaction. Use a fake reader until Task 9. Normalize addresses, never use discovered_by as owner. Insert exactly one split with the winning player_recipes row. Handle unavailable snapshots as OWNER_UNAVAILABLE.
- [ ] **Step 5: Run `npm test`.** Expected: PASS. PGlite has one connection, so race tests there only prove the constraints. When a Neon database exists, run the two race tests once against a throwaway branch through `TEST_DATABASE_URL`.
- [ ] **Step 6: Commit** `feat: add combine flow, owner rewards and seeds`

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

- [ ] **Step 1: Failing route tests:** no session gives 401; body `{aId:"x"}` gives 400; success includes the updated balance; each error code maps to its status.
- [ ] **Step 2: Run, see FAIL, implement the routes, see PASS.**
- [ ] **Step 3: Build the play screen** from the sketch in spec section 4.
  - Use pointer events, not HTML5 drag and drop, which does not work on touch screens.
  - Drop on an overlapping item to combine. Tapping two items also combines them. Tapping a book item puts it on the board.
  - While waiting, both items merge into one pulsing "fusing" tile. On failure they return to where they were.
  - Book has search and a newest-first order; below 768 px it is a bottom drawer.
  - `LoginPanel` has one big "Play now" button (guest) with a note that clearing the browser loses the wallet. A Google button arrives in Task 10.
  - `PackPanel`: "100 combines, 20 THB in KUB. Coming soon." Purchase disabled. Show a separate labeled test balance, opt-in and simulated earnings only for isolated fixtures. Show a refund message on OWNER_UNAVAILABLE.
  - Error copy: `FIZZLED` "The machine fizzled. Your combine was refunded." `OUT_OF_COMBINES` "Out of combines. You get 30 more at midnight (Bangkok)." `TOO_FAST` "Slow down a little." `AI_BUSY` "The machine is resting. Your combine was refunded."
  - Fonts through `next/font`: Press Start 2P for titles, Space Grotesk for item names.
- [ ] **Step 4: Check in a browser** with `AI_BASE_URL=fake`, at 1440 px and 390 px: guest login, ten combines, reload keeps the book, no console errors.
- [ ] **Step 5: Commit** `feat: add playable board`

---

### Task 7: Real AI and warm-up

**Files:**
- Create: `src/lib/ai/client.ts`, `src/lib/ai/prompt.ts`, `scripts/warm.ts`, `scripts/remove-element.ts`
- Test: `tests/ai-client.test.ts`

**Interfaces:**
- Produces: `createInventor(env: {baseUrl: string; apiKey: string; model: string}, fetchFn?: typeof fetch): Inventor`; `getInventor(): Inventor` (fake when `AI_BASE_URL=fake`); `npm run warm -- --limit 300 --rpm 10`; `npm run remove-element -- <slug>`

- [ ] **Step 1: Failing tests** with a stub `fetchFn`: sends model and both names to `{baseUrl}/chat/completions`; aborts after 8000 ms; HTTP 429 and 500 throw `InventError`; the API key never appears in an error message.
- [ ] **Step 2: Implement.** Gemini base URL: `https://generativelanguage.googleapis.com/v1beta/openai`. Take the exact Flash-Lite model ID from AI Studio and put it in `AI_MODEL`. Prompt rules are in spec section 7; pass item names as a JSON user message and include 5 examples in the system message.
- [ ] **Step 3: Implement `warm.ts`.** Combine the shallowest known items that have no recipe yet, through `resolveRecipe`, so nothing is marked discovered. It can stop and continue, respects `--rpm`, and stops cleanly on a quota error. It writes `warm-review.csv` (git-ignored). `remove-element` refuses start items and discovered items, and also deletes the recipes that use the item.
- [ ] **Step 4: Run the tests.** Expected: PASS.
- [ ] **Step 5: Quality check with the real key.** Generate 30 pairs and show Pong the list. If it is dull, change the prompt before warming 300.
- [ ] **Step 6: Commit** `feat: connect AI and add warm-up script`

---

### Task 8: Discovery contract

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

- [ ] **Step 1: Scaffold** with `npx hardhat --init` (viem toolbox, node test runner). Solidity 0.8.28, `evmVersion: "cancun"`, optimizer on. Network `kubTestnet`: chain 25925, key from `MINTER_PRIVATE_KEY`.
- [ ] **Step 2: Failing tests:** minter mints and the event has the right values. A second mint reverts with `AlreadyDiscovered`. Non-minters revert. Transfer updates `ownerOf` and preserves discovery attribution. Royalty interface 0x2a55205a is unsupported. `tokenURI(1)` is base URI + `1`.
- [ ] **Step 3: Implement** with `ERC721` and `AccessControl`. Use `_mint`, not `_safeMint`, so a receiving contract cannot run code or block the queue.
- [ ] **Step 4: Run `npx hardhat test` in `contracts/`.** Expected: PASS. Exclude `contracts/` from the root `tsconfig.json` and from Vitest.
- [ ] **Step 5: Commit** `feat: add Discovery NFT contract`

---

### Task 9: Mint queue, world-first moment and first deploy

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
  receipt(hash: Hex): Promise<"pending" | "success" | "reverted">;
}
itemKey(slug: string): Hex                                        // keccak256(toBytes(slug))
processMintQueue(db: Db, chain: ChainClient, now: Date): Promise<void>
getMintStatus(db: Db, elementId: number): Promise<{status: "queued" | "sent" | "done" | "failed"; txHash?: Hex; tokenId?: number}>
```

- [ ] **Step 1: Failing tests** with a fake `ChainClient`:

```ts
test("queued job: raw tx and hash are saved before broadcast is called");
test("crash after broadcast: next run reads the receipt and does not sign again");
test("crash before broadcast: next run sends the same saved raw tx");
test("two runs at the same time: only one gets the lease");
test("only one job is in flight; the second waits for the first");
test("item already on chain: job becomes done without signing");
test("reverted: back to queued with attempts + 1; after 5 attempts, failed");
test("RPC down: job stays as it was, and no error reaches the caller");
```

- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.** Each run takes the lease, then finishes the `sent` job if there is one. If its receipt is still pending, broadcast the saved raw tx again and stop. Otherwise take the oldest `queued` job. Save `raw_tx` and `tx_hash`, then broadcast. Release the lease at the end. Because each job keeps one signed transaction with a fixed nonce, resending can never mint twice. Wire HolderReader to testnet ownerOf reads pinned to one confirmed block. Verify transfer behavior with local fixtures first. Only use fake holders in tests or explicitly labeled isolated demos.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Connect it.** The combine route calls `after(() => processMintQueue(...))` on a world-first, and the status route calls it on every poll. Set `export const maxDuration = 60` on both. Metadata returns `name`, `description`, `image` and attributes (discoverer handle, recipe, depth). The image is an SVG with the emoji and name, XML-escaped; test it with an item named `Rock'n Roll`.
- [ ] **Step 6: World-first moment.** Full-screen burst using `--first`, emoji, name, "You are the first in the world to make this." Then "Minting...", then a "View on KUB Scan" link to `https://testnet.kubscan.com/tx/{hash}`. It can be dismissed at once; the mint continues as a small chip that is still there after a reload. After 5 failures the chip says "Queued". Respect `prefers-reduced-motion`.
- [ ] **Step 7: Item page** with the fields listed in spec section 4. The sound button arrives in Task 11.
- [ ] **Step 8: First public deploy.** Ask Pong before deploying. Deploy the contract to KUB testnet, set the address, migrate and seed Neon, deploy to Vercel, then set the contract base URI to `{APP_URL}/api/nft/`. Play on a phone until one real mint shows on the explorer. Write the contract address and the real gas used into `docs/handoff.md`.
- [ ] **Step 9: Commit** `feat: mint world-first discoveries on KUB testnet`

---

### Task 10: Google login through Web3Auth

**Files:**
- Create: `src/lib/auth/web3authSigner.ts`
- Modify: `src/components/LoginPanel.tsx`

**Interfaces:**
- Consumes: `Signer`, `login`
- Produces: `getWeb3AuthSigner(): Promise<Signer>`, loaded with a dynamic import only when the button is clicked

- [ ] **Step 1: Implement** with `@web3auth/modal` on Sapphire Devnet, Google only, with KUB testnet (`0x6545`) as a custom chain. Guide: `https://docs.metamask.io/embedded-wallets/connect-blockchain/evm/bitkub/`. Check the installed package's types, because config names change between versions. The address must be a normal wallet (EOA), not a smart account, or `verifyLogin` will reject it.
- [ ] **Step 2: Login panel.** "Continue with Google" is the main button and "Play as guest" the second. If Web3Auth does not load within 10 seconds or throws, show "Google login is not available right now. Play as guest?" Hide the Google button when the client ID is missing.
- [ ] **Step 3: Check on the deployed site.** Log in with Google, combine, log out, log in again: same handle and book. Then block the Web3Auth domain in devtools: guest login still works.
- [ ] **Step 4: Run `npm test && npm run build`, then commit** `feat: add Google login`

---

### Task 11: Live feed, big screen and sound

**Files:**
- Create: `src/lib/audio/{recipe,playback,bank}.ts`, `scripts/prepare-sounds.ts`, `public/audio/v1/`, `src/app/api/feed/route.ts`, `src/app/live/page.tsx`, `src/components/Feed.tsx`
- Modify: seed and recipe creation, element views, `src/components/WorldFirst.tsx`, `src/app/item/[slug]/page.tsx`
- Test: `tests/audio.test.ts`, `tests/feed.test.ts`

**Interfaces:**
- Produces:
  - `makeSoundRecipe(element, parents): SoundRecipe` stores bank version, sample IDs, timing, pitch and a unique ID-derived motif. Backfill existing elements once. Never overwrite a recipe on later crafts.
  - `playItem(recipe: SoundRecipe): Promise<void>` mixes in the browser after a user gesture. No per-item audio API, speech or paid requests during gameplay.
  - `GET /api/feed` returns `{items: {elementId, name, emoji, handle, at}[], totals: {players, items, nfts}}`

- [ ] **Step 1: Failing tests:** starters, seeds and generated items have stable recipes. Alternate parents for an existing result do not change its sound. Different items sharing both samples get different motifs. Missing samples use the local motif. Mute is respected. Feed is newest first, capped at 20, with no undiscovered items. Neither feed nor combine calls ElevenLabs.
- [ ] **Step 2: Prepare 32 samples offline.** Test with a stub first. Reuse files by version and sample ID. Explicit offline generation uses `POST https://api.elevenlabs.io/v1/sound-generation` with `duration_seconds: 2`. Review files by ear, use synthesized samples for missing keys and never auto-generate on build, seed or warm-up.
- [ ] **Step 3: Implement the Web Audio mix** per spec section 8. Assign families from name/emoji, mix two short clips with a motif at bounded volume, cap total playback at two seconds. Use local motif fallback when a clip fails. Play on discovery and item-page replay, persist mute in localStorage.
- [ ] **Step 4: Build silent `/live`.** Poll every 3 seconds, deduplicate visual discoveries, show totals and a locally generated QR code for `NEXT_PUBLIC_APP_URL` (package `qrcode`). No speech queue.
- [ ] **Step 5: Run tests and check** phone playback with and without samples, Lava Cat recognition, replay after refresh, and simultaneous silent projector feed. Commit `feat: mix item sounds from reusable ElevenLabs samples`

---

### Task 12: Global Ingredient

**Files:**
- Create: `src/lib/daily/ingredient.ts`, `src/components/GlobalIngredient.tsx`
- Modify: `src/lib/combine/{combine,rewards}.ts`, `src/app/api/me/route.ts`, `src/app/page.tsx`, `src/lib/client/useGame.ts`
- Test: `tests/ingredient.test.ts`, `tests/combine.test.ts`, `tests/rewards.test.ts`

**Interfaces:**
- `getDailyIngredient(db, now): Promise<{globalIngredient: ElementView | null; expiresAt: string}>` uses Bangkok day and an ISO timestamp for the next reset.
- `GET /api/me` adds both fields. Keep the permanent book separate. The combine request does not accept a day, funding source or loan override.
- Derive `borrowedA` and `borrowedB` from server state before the AI call. Store the flags with the canonical pair in the simulated ledger.

- [ ] **Step 1: Failing tests** with injected clock and deterministic draw for fixtures.

```ts
test("depth 1 and depth 9 are both eligible, starters and undiscovered seeds never are");
test("empty pool keeps play available, first discovery enables a later draw");
test("concurrent first reads converge on one persisted pick across logins and refreshes");
test("avoid yesterday's pick with alternatives, allow it as the only candidate");
test("a loan creates neither a permanent book entry nor a mint job");
test("a new free-quota pair spends one with no shares, repeat is free while accessible");
test("pack split team/A/B/result: permanent 16/1/1/2, A borrowed 17/0/1/2, both borrowed 18/0/0/2");
test("reversed inputs preserve recipients, borrowed B alone gives 17/1/0/2");
test("a borrowed input returned as result earns no output share and stays a loan");
test("independent recipe permanently unlocks today's item, later uses pay normally");
test("expired loan is NOT_OWNED even on repeat, no charge, earned results survive");
test("in-flight pre-midnight spend uses original day, failed call refunds original source");
test("client flags cannot fake a loan, override permanent status or suppress holder payments");
```

- [ ] **Step 2: Run the tests, confirm failure, implement the daily draw.** Reuse `bangkokDay`. Read the row for today first. On a miss, choose uniformly from discovered non-starters, excluding yesterday when possible. Insert once using the unique day and `ON CONFLICT DO NOTHING`, then read the winning row. Do not persist an empty choice.
- [ ] **Step 3: Integrate access and accounting.** Validate both inputs before repeat handling. Use the same server timestamp for draw, reservation and refund day. Keep loan flags paired with IDs during sorting. Skip excluded holder lookups. Redirect each excluded amount to team. Suppress permanent unlock and output share when the result is itself a borrowed input. Other results follow ordinary discovery rules. Run the full suite.
- [ ] **Step 4: Main board.** Show one tappable and draggable daily tile with time remaining and “Borrowed today · Normal combine cost applies” or “In your book”. No extra claim step. Refresh on reset, tab resume and stale access rejection. Remove expired loan tiles, retain book entries and normal results. Verify at 390 px and 1440 px using two sessions.
- [ ] **Step 5: Commit** `feat: share one daily ingredient without paying borrowed slots`

---

### Task 13: Demo readiness

**Files:**
- Create: `README.md`, `docs/demo-runbook.md`
- Modify: whatever the checks turn up

- [ ] **Step 1: Run everything:** `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`, and `npx hardhat test` in `contracts/`. All pass.
- [ ] **Step 2: Go through "Done means" in spec section 10** on the deployed site and write the result of each line into `docs/demo-runbook.md`.
- [ ] **Step 3: Break things on purpose:** wrong AI key, wrong RPC URL, missing audio sample and no ElevenLabs key during play. Each must match the table in spec section 9.
- [ ] **Step 4: Secret check.** Search `.next/static` and the git history for the first 8 characters of each secret. Expected: no matches.
- [ ] **Step 5: Visual polish** at 390 px, 1440 px and 1920 px (projector). World-first moment first.
- [ ] **Step 6: Runbook.** 2-minute demo script, the prepared answer to "why not just a database?", hotspot steps, a check of minter balance and AI quota, and how to switch AI provider.
- [ ] **Step 7: Pong records the backup video.** Commit and tag `event-ready`.

On event day, work from the tag on a branch named `challenge`, so there is always a working version to go back to.

## If time runs out

Simplify the countdown and cut Task 10 before dropping the daily loan. Keep guest login, Tasks 1-9 and the Task 12 access and payout rules. Stretch pack purchase with tKUB only after Task 13.
