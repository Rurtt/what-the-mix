# Guest claim with Google Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Guests play instantly with 15 free combines. Signing in with Google gives 25, and swaps the guest's progress onto the Google wallet. NFTs never mint to guest wallets.

**Architecture:** New `players.account_kind`. The server proves Google by verifying Web3Auth's `idToken` with `jose`. A new `/api/auth/link` re-keys the guest player row to the Google wallet in one transaction. Quota and the mint queue read `account_kind`.

**Tech Stack:** Next.js route handlers, Drizzle + PGlite/Neon, viem, jose, @noble/curves, Web3Auth modal, vitest.

**Spec:** `docs/superpowers/specs/2026-12-15-guest-claim-design.md`

## Global Constraints

- Guest free quota `15`, Google free quota `25` per Bangkok day. Pack rules unchanged.
- `account_kind` values exactly `'guest'` and `'google'`, default `'guest'`. Never downgrade `google`.
- Swap only. An existing Google row is never merged into: return `{ linked: false, reason: "google_has_progress" }`.
- Never move `sent` or `done` mint jobs. Never mint to a guest wallet.
- `discovered_by` never changes. The player id is kept on swap.
- Local only. Generate the migration but do not run it against Neon. Ask Pong before `npm run db:migrate` on Neon, push or deploy. Each needs its own yes.
- Never stage `env.local` or `neon`. Stage explicit paths only. Codex shares this checkout: check `git status` before each commit and leave others' changes alone.
- Coordinate with `docs/superpowers/plans/2026-12-15-kub.md`, which edits `message.ts`, `web3authSigner.ts`, `schema.ts`, `mintQueue.ts` and the combine handler. Before Tasks 1, 5 and 6, check whether Codex has uncommitted edits in those files. If so, stop and ask Pong for the order.
- Tests run with no DB URLs or real keys in the environment.

## Review Focus

1. A guest who used more than 15 combines today, before the deploy: `freeLeft` shows 0, never a negative number. Test in Task 1.
2. An `idToken` that is valid but issued for a different wallet than the one that signed: rejected as 401, never logged in as Google. Test in Task 2.
3. Double-click on "Continue with Google" while linking: the second request finds the row already `google` and returns 409 without harm. Test in Task 4.
4. Web3Auth times out after the guest clicked claim: guest session and progress unchanged, guest play continues. Covered by the existing timeout path in `LoginPanel`. Check by hand in Task 7.
5. Reload after a swap: the session cookie points at the same id, the book is intact, and `guest_key` is gone so "Play now" after sign-out makes a fresh guest. Check by hand in Task 7.

---

### Task 1: account kind and split quota

**Files:**
- Modify: `src/lib/db/schema.ts` (players table)
- Create: `drizzle/0002_*.sql` via `npm run db:generate`
- Modify: `src/config/game.ts` (replace `FREE_PER_DAY`)
- Modify: `src/lib/combine/quota.ts:56,87`
- Modify: `src/components/QuotaBar.tsx` (compile fix only here, copy in Task 6)
- Test: `tests/quota.test.ts`, `tests/schema.test.ts`

**Interfaces:**
- Produces: `players.account_kind: 'guest' | 'google'`; `GAME.FREE_GUEST = 15`, `GAME.FREE_GOOGLE = 25`; `getBalance` returns `{ freeLeft: number; pack: number; accountKind: 'guest' | 'google' }`.

- [x] **Step 1: Write failing tests** in `tests/quota.test.ts`:
  - `guest stops at 15 free combines`: 15 `reserveCombine` calls succeed, the 16th returns `null`.
  - `google stops at 25 free combines`: set `account_kind='google'`, 25 succeed, the 26th returns `null`.
  - `freeLeft never negative`: insert `daily_usage.free_used = 20` for a guest, `getBalance(...).freeLeft === 0`.
  - `balance reports account kind`: `getBalance(...).accountKind === 'guest'`.
  - In `tests/schema.test.ts`: inserting `account_kind='admin'` throws.
- [x] **Step 2: Run** `npx vitest run tests/quota.test.ts tests/schema.test.ts`. Expected: FAIL.
- [x] **Step 3: Implement.** Add `account_kind: text().notNull().default("guest")` with check `account_kind in ('guest','google')`. In quota SQL pick the limit with `case when p.account_kind='google' then 25 else 15 end` from the constants (the free reservation needs a join or subquery on `players`). Clamp with `greatest(0, ...)`. Replace every `GAME.FREE_PER_DAY` use (`grep -rn FREE_PER_DAY src tests`).
- [x] **Step 4: Run** `npx vitest run tests/quota.test.ts tests/schema.test.ts` and `npm run typecheck`. Expected: PASS.
- [x] **Step 5: Generate migration** with `npm run db:generate` and no Neon URL set. Check that the SQL only adds the column and check.
- [x] **Step 6: Commit** `feat: split free quota by account kind` (schema, config, quota, QuotaBar, tests, `drizzle/0002_*` and `drizzle/meta`).

### Task 2: verify Web3Auth idToken

**Files:**
- Create: `src/lib/auth/google.ts`
- Test: `tests/google-token.test.ts`

**Interfaces:**
- Produces: `verifyGoogleToken(idToken: string, address: Address, opts?: { jwks?: JWTVerifyGetKey; audience?: string }): Promise<boolean>`. Returns `true` only if the token is valid and its wallet matches `address`. Never throws on bad tokens.

- [x] **Step 1: Confirm Web3Auth facts** from current Web3Auth docs for server-side `idToken` verification on the network in `web3authSigner.ts`: JWKS URL, issuer, algorithm, and the `wallets` claim shape (`public_key`, `type`, `curve`). Record them, with the doc link, under "Proving Google" in the spec.
- [x] **Step 2: Write failing tests** with a local key pair (`generateKeyPair` + `createLocalJWKSet`, no network):
  - `accepts matching wallet`: token with the right audience, issuer, unexpired, `wallets: [{ type: <app key type>, curve: "secp256k1", public_key: <compressed pubkey of test account> }]` and `address` = that account gives `true`.
  - `rejects wrong audience`, `rejects expired`, `rejects wallet mismatch` (pubkey of another account), `rejects missing wallets claim`, `rejects garbage string`: each gives `false`.
- [x] **Step 3: Run** `npx vitest run tests/google-token.test.ts`. Expected: FAIL.
- [x] **Step 4: Implement.** `jwtVerify` with `createRemoteJWKSet(new URL(<confirmed URL>))` by default. Audience defaults to `process.env.NEXT_PUBLIC_WEB3AUTH_CLIENT_ID`. Return `false` when there's no audience. Decompress the key with `secp256k1.ProjectivePoint.fromHex(pk).toHex(false)` from `@noble/curves/secp256k1`, then compare `publicKeyToAddress` (viem) lowercase. If `@noble/curves` is only transitive, add it to `package.json` at the installed version.
- [x] **Step 5: Run** `npx vitest run tests/google-token.test.ts`. Expected: PASS.
- [x] **Step 6: Commit** `feat: verify Web3Auth identity tokens`.

### Task 3: login marks Google accounts

**Files:**
- Modify: `src/lib/auth/nonce.ts` (`verifyLogin`)
- Modify: `src/app/api/auth/verify/route.ts`
- Test: `tests/auth.test.ts`

**Interfaces:**
- Consumes: `verifyGoogleToken` (Task 2).
- Produces: `verifyLogin(db, p & { google?: boolean })`. When `google` is true, insert or upgrade with `account_kind='google'`. Otherwise new rows are `guest` and existing rows keep their kind.

- [x] **Step 1: Write failing tests** in `tests/auth.test.ts`:
  - `login without google creates guest`.
  - `login with google creates google`.
  - `google login upgrades existing guest row` (same id).
  - `guest login never downgrades google`.
- [x] **Step 2: Run** `npx vitest run tests/auth.test.ts`. Expected: FAIL.
- [x] **Step 3: Implement.** On conflict set `account_kind` to `'google'` only when `google` is true, else keep the existing value. In the route add optional `idToken: z.string().max(8192)`. If present and `verifyGoogleToken` is false, return 401. Pass `google: true` when it's valid.
- [x] **Step 4: Run** `npx vitest run tests/auth.test.ts`. Expected: PASS.
- [x] **Step 5: Commit** `feat: mark verified Google logins`.

### Task 4: link guest to Google (swap)

**Files:**
- Create: `src/lib/auth/link.ts`
- Create: `src/app/api/auth/link/route.ts`
- Test: `tests/link.test.ts`

**Interfaces:**
- Consumes: `requirePlayer`, `setSession`, the nonce check and `loginMessage` (same as `verifyLogin`), `verifyGoogleToken`.
- Produces: `linkGuest(db, p: { guestId: number; address: Address; origin: string; nonce: string; now: Date; signature: Hex }): Promise<{ linked: true; playerId: number } | { linked: false; reason: "google_has_progress"; playerId: number }>`. Throws `AuthError` on a bad signature or used nonce, and `LinkConflict` (new, exported) if the guest row is not `guest`. The route checks `idToken` before calling. It returns 401 on `AuthError`, 409 on `LinkConflict`, else JSON of the result, and sets the session to `playerId`.

- [x] **Step 1: Write failing tests** in `tests/link.test.ts` (guest with starters, one solved pair, one world-first with a `queued` job, one `done` job for another item, `daily_usage.free_used = 10`, a `pack_splits` row with `result_wallet` = guest):
  - `swap moves progress`: result `{ linked: true, playerId: guestId }`. The row has the Google wallet and `account_kind='google'`. The book and solved pairs are unchanged under the same id. `discovered_by` is unchanged. The queued job `to_wallet` is Google, the done job keeps the guest wallet, the split `result_wallet` is Google. `getBalance` gives `freeLeft === 15`.
  - `existing google row is not merged`: both rows unchanged. Result `linked: false`, `reason: "google_has_progress"`, `playerId` = the Google row id.
  - `google session cannot link`: throws `LinkConflict`.
  - `second link call after swap throws LinkConflict` (double-click).
  - `nonce cannot be reused`: throws `AuthError`.
- [x] **Step 2: Run** `npx vitest run tests/link.test.ts`. Expected: FAIL.
- [x] **Step 3: Implement** in one transaction: consume the nonce, lock the guest row `for update`, check its kind, check whether the Google wallet exists, then the swap updates from spec "Link" step 3. Reuse the signature check from `verifyLogin` (pull a shared helper into `nonce.ts` rather than copy).
- [x] **Step 4: Run** `npx vitest run tests/link.test.ts tests/auth.test.ts`. Expected: PASS.
- [x] **Step 5: Commit** `feat: link guest progress to a new Google account`.

### Task 5: hold guest mints

**Files:**
- Modify: `src/lib/chain/mintQueue.ts` (job select in `processMintQueue`)
- Test: `tests/mintQueue.test.ts`

**Interfaces:**
- Produces: `processMintQueue` picks a `queued` job only if `to_wallet` matches a `players.wallet` with `account_kind='google'`. `sent` jobs are picked as before.

- [x] **Step 1: Write failing tests**: `guest queued job is skipped` (fake chain `signMint` never called). `same job mints after the owner becomes google`.
- [x] **Step 2: Run** `npx vitest run tests/mintQueue.test.ts`. Expected: FAIL.
- [x] **Step 3: Implement.** Add `status='sent' or exists (select 1 from players where wallet=mint_jobs.to_wallet and account_kind='google')` to the select.
- [x] **Step 4: Run** `npx vitest run tests/mintQueue.test.ts`. Expected: PASS.
- [x] **Step 5: Commit** `feat: hold mints for guest wallets until claimed`.

### Task 6: client claim flow and copy

**Files:**
- Modify: `src/lib/auth/web3authSigner.ts` (return `idToken`)
- Modify: `src/lib/auth/guestWallet.ts` (`login`, new `linkGoogle`)
- Modify: `src/lib/client/useGame.ts`, `src/lib/client/api.ts` (`accountKind` on `Me`)
- Modify: `src/app/api/me/route.ts` (spread of `getBalance` already carries `accountKind`)
- Modify: `src/components/LoginPanel.tsx`, `src/components/QuotaBar.tsx`, `src/components/WorldFirst.tsx`, `src/components/Board.tsx`, `src/app/item/[slug]/page.tsx`
- Test: `tests/google.test.ts`

**Interfaces:**
- Consumes: `/api/auth/verify` with optional `idToken`, `/api/auth/link` (Tasks 3, 4).
- Produces: `getWeb3AuthSigner(): Promise<Signer & { idToken: string }>`. `login(signer: Signer & { idToken?: string })`. `linkGoogle(signer: Signer & { idToken: string }): Promise<{ linked: boolean; reason?: "google_has_progress" }>`. `useGame` exposes `claim(): Promise<void>`. It links when the current `me.accountKind === 'guest'`, else logs in. On `linked: true` it removes `localStorage.guest_key`. It then refreshes.

- [x] **Step 1: Write failing test** in `tests/google.test.ts`: `getWeb3AuthSigner result carries idToken from getAuthTokenInfo` (mock as the existing tests there do).
- [x] **Step 2: Run** `npx vitest run tests/google.test.ts`. Expected: FAIL.
- [x] **Step 3: Implement signer and API.** After connect, `await wallet.getAuthTokenInfo()`. Throw if `idToken` is missing.
- [x] **Step 4: Implement copy** (exact strings):
  - LoginPanel Google hint: `Keep your items safe and get 25 free mixes a day.`
  - QuotaBar guest: `{freeLeft}/15` plus `Sign in with Google for 25`. Google: `{freeLeft}/25`.
  - Board, guest with `freeLeft === 0`: `Sign in with Google for 10 more today.`
  - WorldFirst, guest: replace mint status with `Sign in with Google to claim it. Guest items can be lost if you clear this browser.` plus a Google button calling `claim`. Without a client ID show only the second sentence.
  - Item page, guest discoverer: `You discovered this. Sign in to claim the NFT.`
  - On `google_has_progress`: `This Google account already has items. Your guest items stay with the guest on this browser.`
  - Delete `Separate wallet. Guest NFTs stay in your guest wallet.`
- [x] **Step 5: Run** `npm test`, `npm run typecheck`, `npm run lint`. Expected: all PASS.
- [x] **Step 6: Commit** `feat: nudge guests to claim with Google`.

### Task 7: verify and hand off

- [x] **Step 1: Run** `npm test`, `npm run typecheck`, `npm run lint`, `npm run build` with no DB URLs. Expected: all PASS.
- [ ] **Step 2: Local browser check** on isolated PGlite at 390 px and 1440 px: guest combines to 15 and sees the nudge. A world-first shows the claim copy. Run Review Focus 4 and 5 by hand. If a Web3Auth client ID for localhost is available, run the real Google link and reload. Otherwise say it is untested.
- [x] **Step 3: Docs.** Add a dated entry to `docs/handoff.md` and both team briefs (`team-en.md`, `team-th.md`): 15/25 quota, guest mints held, swap only. Commit `docs: record guest claim flow`.
- [ ] **Step 4: Stop and ask Pong** before running migration `0002` on Neon. Say that it adds one column with default `'guest'`, that existing players drop to 15 today, and that the 15 queued jobs become held. No push or deploy without a separate yes.
