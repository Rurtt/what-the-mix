# NFT Stats Page `/me` + New Logo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a `/me` page showing overall player stats and per-NFT stats (found date, mint status, uses, satang earned), and swap the header brand for Pong's new pixel logo.

**Architecture:** One pure data function `playerStats(db, playerId)` in `src/lib/stats.ts` (SQL over existing tables, reusing `discoveryUses` and `getMintStatus`). A server component `src/app/me/page.tsx` renders it, like `/item/[slug]`. Logo becomes a transparent `public/logo.svg` used by the headers.

**Tech Stack:** Next.js App Router (server components), Drizzle + PGlite tests, Vitest, plain CSS in `src/app/globals.css`.

**Spec:** `docs/superpowers/specs/2026-12-15-nft-stats-page-design.md`

## Global Constraints

- No migration, no new API route, no on-chain reads, no Neon writes. Local work only; no push or deploy without Pong's separate yes.
- Earnings per item = satang paid to **the player's wallet** through that item (slot a, b or result). Sum over all cards must equal `/api/me` `simulatedEarningsSatang`.
- List = items with `discovered_by = me` plus any item that paid my wallet. Sort newest `discovered_at` first.
- No "simulation" label on `/me`. Keep the existing label in `PackPanel`.
- Never show wallet addresses or other players' handles on `/me`.
- Money shown as satang and baht (`satang/100`, 2 decimals). Numbers use thousand separators (`toLocaleString("en-US")`).
- Style: existing tokens (`--bg`, `--panel`, `--neon`, `--first`, `--line`, `--dim`, `--pixel`). Logo accents allowed: blue `#0018ff` (`?`), red `#ff0000` (`!`).
- Logo: transparent background, `alt="WHAT THE MIX?!"`, ~40px tall in header. `APP_NAME` unchanged. Favicon `src/app/icon.svg` and Web3Auth logo unchanged.
- UI build with `impeccable` (`craft`, then `polish`). Do not also run `ui-ux-pro-max` during the build.
- Shared checkout with Codex: stage only files this plan touches. Never `git add -A`.

## Review Focus

1. Brand-new player (no discoveries, no splits): page renders zeros and the empty-state line with a link to `/`, no crash. (Task 1 test `empty player`.)
2. Same item in both input slots (`a_id = b_id`): earned counts both slots. (Task 1 test `same item twice`.)
3. NFT the player did not discover but holds at snapshot: appears in list with `mine: false` and its earnings. (Task 1 test `held not discovered`.)
4. Per-item earnings sum equals the overall total. (Task 1 test asserts `sum(list.earned) === earned` in every case.)
5. Signed-out visitor opens `/me`: shows "Play a mix first" + link, no 401 page. (Task 3 manual check.)

---

### Task 1: `playerStats` data function

**Files:**
- Create: `src/lib/stats.ts`
- Test: `tests/stats.test.ts`

**Interfaces:**
- Consumes: `discoveryUses(db, playerId): Promise<Use[]>` from `src/lib/uses.ts`; `getMintStatus(db, elementId)` from `src/lib/chain/mintQueue.ts` (call with no scope arg; returns `null | { status: "queued"|"sent"|"done"|"failed"|"held"; txHash?: string }`).
- Produces:
```ts
export type NftStat = {
  id: number; slug: string; name: string; emoji: string;
  foundAt: Date | null;        // elements.discovered_at
  mine: boolean;               // discovered_by === playerId
  uses: number;                // from discoveryUses, 0 if not mine
  earned: number;              // satang to my wallet via this item
  mint: { status: string; txHash?: string } | null;
};
export type PlayerStats = {
  nfts: number;    // count discovered_by = me
  uses: number;    // sum of list uses
  earned: number;  // satang, same formula as /api/me
  items: number;   // count player_elements for me
  list: NftStat[]; // newest discovered_at first
};
export function playerStats(db: Db, playerId: number): Promise<PlayerStats>;
```

- [ ] **Step 1: Write failing tests in `tests/stats.test.ts`**

Use helpers from `tests/helpers/game.ts` (`db`, `balance`) and `tests/helpers/play.ts` (`play`, `eligible`, `holder`). In the helper, `holder` maps element id N to wallet `"WN"` (stored lowercased `"wN"`). To make player 2 own the earnings, run `update players set wallet='w91' where id=2` (adapt per test).

```ts
test("empty player", async () => {
  const s = await playerStats(db, 1);
  expect(s).toEqual({ nfts: 0, uses: 0, earned: 0, items: expect.any(Number), list: [] });
});
test("discoverer sees uses and earnings per item", async () => {
  await eligible(); await balance(0, 2);
  await db.execute(sql`update players set wallet='w91' where id=2`);
  await play(92, 91); // player 1 pays; input 91 → w91
  const s = await playerStats(db, 2);
  const dragon = s.list.find((n) => n.id === 91)!;
  expect(dragon).toMatchObject({ mine: true, uses: 1, earned: 1 });
  expect(s.nfts).toBe(3);
  expect(s.list.reduce((t, n) => t + n.earned, 0)).toBe(s.earned);
});
test("same item twice", async () => {
  // play(91, 91) with wallet w91 → dragon earned 2 (a + b slots)
});
test("held not discovered", async () => {
  // player 1 gets wallet 'w91' (holder of 91) but discovered_by=2
  // → list contains 91 with mine:false, earned>0; nfts stays 0
});
```
Every test also asserts `sum(list.earned) === earned`.

- [ ] **Step 2: Run `npx vitest run tests/stats.test.ts`**. Expected: FAIL, `playerStats` not exported.

- [ ] **Step 3: Implement `playerStats` in `src/lib/stats.ts`**

Earnings per item, one query (wallet from `players.wallet`):
```sql
select e.id, sum(
  (case when r.a_id=e.id and s.a_wallet=$w then s.a_satang else 0 end)
 +(case when r.b_id=e.id and s.b_wallet=$w then s.b_satang else 0 end)
 +(case when r.result_id=e.id and s.result_wallet=$w then s.result_satang else 0 end))::int as earned
from pack_splits s join recipes r on r.id=s.recipe_id
join elements e on e.id in (r.a_id,r.b_id,r.result_id)
group by e.id having <sum> > 0
```
Overall `earned` = same SQL as `/api/me` line 27 (copy it, or extract a shared `walletEarnings(db, wallet)` and use it in both places). Merge: discovered items ∪ items with earned > 0. Fetch mint status per item with `getMintStatus`.

- [ ] **Step 4: Run `npx vitest run tests/stats.test.ts tests/uses.test.ts tests/rewards.test.ts`**. Expected: all PASS.

- [ ] **Step 5: Commit**
```bash
git add src/lib/stats.ts tests/stats.test.ts
git commit -m "feat: player and per-NFT stats query"
```

### Task 2: New logo in headers

**Files:**
- Create: `public/logo.svg`, `public/logo.png` (copy of Pong's source `C:\Users\Acer\AppData\Local\Temp\claude\59a3c93a80753684\e75ac6ee-4c75-47b9-92b3-6ef113c5bd89\images\1.png`; if gone, ask Pong to drop it into `public/logo.png`)
- Modify: `src/app/page.tsx:16-21`, `src/app/live/page.tsx:13`, `src/app/globals.css` (`.brand` block ~line 81)

**Interfaces:**
- Produces: `/logo.svg` (used by Task 3).

- [ ] **Step 1: Draw `public/logo.svg`** from the PNG grid (one pixel unit ≈ 79px in the 1920×1080 source). Use `<rect>` only, `shape-rendering="crispEdges"`, no background rect, `viewBox` cropped tight to the art. Colors: letters `#21e6ff`, glasses `#21afc0` with white `#ffffff` glints, `?` `#0018ff`, `!` `#ff0000`. Keep the tilt of `?` and `!` with `transform="rotate(...)"` groups.
- [ ] **Step 2: Replace header brand** in `src/app/page.tsx` and `src/app/live/page.tsx`: `<strong className="brand"><img src="/logo.svg" alt={APP_NAME} height={40} /></strong>` (keep `strong.brand` wrapper for layout). Remove old inline svg there only.
- [ ] **Step 3: Verify.** `npm run typecheck && npm run lint` pass. Start dev server and screenshot `/` at 1440 and 390: logo crisp, no black box, header row not wrapping on 390.
- [ ] **Step 4: Commit**
```bash
git add public/logo.svg public/logo.png src/app/page.tsx src/app/live/page.tsx src/app/globals.css
git commit -m "feat: new pixel logo in header"
```

### Task 3: `/me` page + link from profile

**Files:**
- Create: `src/app/me/page.tsx`
- Modify: `src/components/PackPanel.tsx` (add link near "Earned" section), `src/app/globals.css` (new `.stats` styles)

**Interfaces:**
- Consumes: `playerStats(db, playerId): Promise<PlayerStats>` (Task 1); `requirePlayer()` from `src/lib/auth/session`; `ItemIcon`; `kub.blockExplorers.default.url`; `/logo.svg` (Task 2).

- [ ] **Step 1: Run `/impeccable craft`** with the spec and this task as the brief. Content, top to bottom:
  - Logo (links to `/`), title "My NFTs".
  - Stat strip, 4 tiles: `NFTs`, `Used by others`, `Earned` (`X satang · Y.YY ฿`), `Items found`.
  - Card grid: `ItemIcon` + name (link `/item/[slug]`), "Found {date}" in Asia/Bangkok, mint chip (`done` → "Minted" + "KUB Scan ↗" to `/tx/{txHash}`; `queued`/`sent` → "Minting"; `held` → "Link Google to mint"; `failed`/null → "Not minted"), "Used N×", "Earned N satang". Cards with `mine: false` get a small "Held" tag.
  - Empty list: "Discover a world-first item to get your first NFT" + button to `/`.
  - Signed out (`requirePlayer()` throws): "Play a mix first" + button to `/`.
  - Grid: 1 column under 640px, 2 at 640px+, 3 at 1100px+. Tap targets ≥44px. Visible focus rings.
- [ ] **Step 2: Add link** "My NFTs →" in `PackPanel` (always visible, under the badge/name controls) to `/me`.
- [ ] **Step 3: Verify.** `npm run typecheck && npm run lint` pass. Dev server: screenshot `/me` at 1440 and 390 for (a) signed-out, (b) fresh guest after one mix, (c) local seeded player with a discovery and a pack split. Numbers on (c) match profile dialog "Earned".
- [ ] **Step 4: Run `/impeccable polish`** on `/me`, re-screenshot both widths.
- [ ] **Step 5: Commit**
```bash
git add src/app/me/page.tsx src/components/PackPanel.tsx src/app/globals.css
git commit -m "feat: /me NFT stats page"
```

### Task 4: Final checks

- [ ] **Step 1:** `npm test` all pass (102+ existing plus new).
- [ ] **Step 2:** `npm run typecheck && npm run lint && npm run build` pass.
- [ ] **Step 3:** Save final screenshots of `/me` (1440, 390) to `docs/submission/` for slides: `me-desktop.png`, `me-mobile.png`. Commit them.
