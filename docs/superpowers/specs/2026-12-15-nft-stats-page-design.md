# NFT stats page `/me` (design, 2026-12-15)

## Why
Real players want to see what their world-first NFTs are doing for them. Pong will also screenshot it for slides and show it live in the pitch demo. Today the data is scattered: one satang total in the profile dialog, per-item use counts on `/item/[slug]`, and `uses` from `/api/me` only feeding the news line.

## Goals
- One page with overall player stats plus one row per NFT: when found, mint status, times used, satang earned.
- Looks good with zero data (new players) and with real data (demo).
- Screenshot-ready at 1440 and 390 widths.

## Non-goals
- No public profiles, no other players' pages.
- No migration, no new API route, no on-chain reads.
- No "simulation / no cash value" label on this page (Pong explains it in the pitch). The existing label in `PackPanel` stays.

## Anti-goals
- Numbers that disagree with the profile dialog total.
- Showing wallet addresses or other players' handles.

## Approaches
1. **New server page `/me`, linked from the profile dialog** (picked by Pong). Full screen, reads DB directly like `/item/[slug]`.
2. Grow the `PackPanel` dialog with a per-NFT list. Cheapest, but cramped and weak on a slide.
3. Public `/p/[handle]`. Good pitch line, but needs privacy handling and time we don't have.

## Design
**Route:** `src/app/me/page.tsx`, async server component. `requirePlayer()`; if not signed in, show a short "Play a mix first" message with a link to `/`.

**Top strip (player stats), 4 numbers:**
- NFTs: elements with `discovered_by = me`
- Used by others: sum of `discoveryUses(db, me)` counts
- Earned: same SQL as `/api/me` `simulatedEarningsSatang`, shown as satang and baht (`/100`, 2 decimals)
- Items in book: count of `player_elements` for me

**NFT list (one card per element), sorted newest first by `discovered_at`:**
- Item icon (`ItemIcon`) + name, links to `/item/[slug]`
- Found date from `elements.discovered_at` (Bangkok time)
- Mint status from latest `mint_jobs` row for the element: Minted (with KUB Scan tx link) / Queued / Held until Google link / Not minted
- Used N times (from `discoveryUses`)
- Earned X satang for that item

**Earnings per item (rule):** money paid to *my wallet* through that item only:
```sql
select e.id, sum(
  (case when r.a_id=e.id and s.a_wallet=$wallet then s.a_satang else 0 end)
 +(case when r.b_id=e.id and s.b_wallet=$wallet then s.b_satang else 0 end)
 +(case when r.result_id=e.id and s.result_wallet=$wallet then s.result_satang else 0 end))::int
from pack_splits s join recipes r on r.id=s.recipe_id
join elements e on e.id in (r.a_id,r.b_id,r.result_id)
group by e.id
```
Sum across items equals the top-strip total.

**List membership (Claude's call):** items I discovered, plus any item that paid my wallet (covers an NFT bought from someone else). Avoids earnings appearing in the total but on no card.

**Empty state:** strip shows zeros; list shows one line "Discover a world-first item to get your first NFT" with a link back to the board.

**Entry point:** link "My NFTs" in `PackPanel` profile dialog.

**Style:** reuse existing arcade neon dark tokens in `globals.css` and the `.detail` page pattern. Stat numbers large; cards in a grid (1 column mobile, 2-3 desktop).

**Design process (Pong's call):** `ui-ux-pro-max` lookup done at spec time (result: keep existing dark neon / Cyberpunk-lite direction; empty state needs message + action; format numbers with separators). Build and polish with `impeccable` (`/impeccable craft`, then `polish`). Logo colors (blue `?`, red `!`) may be used as small accents on `/me`.

## Logo change (added 2026-12-15)
Pong supplied a new logo: pixel "MIX" in cyan `#21e6ff` wearing teal pixel sunglasses, blue `?` top-left, red `!` top-right, black background (source PNG 1920x1080).
- Recreate it as `public/logo.svg` from pixel rects with a **transparent** background, so it sits on `--bg` with no black box and stays sharp at any size. Keep the source PNG as `public/logo.png` for slides.
- Header (`src/app/page.tsx` and `src/app/live/page.tsx`): replace the square icon + "WHAT THE MIX?!" text with the logo image, about 40px tall, `alt="WHAT THE MIX?!"`. `APP_NAME` stays for tab title, sign-in message and share text.
- `/me` page header uses the same logo, linking to `/`.
- Favicon `src/app/icon.svg` and the Web3Auth logo (Claude's call): keep the old square icon, since a wide logo is unreadable at 16px.

## Left to the builder
- Exact class names and grid breakpoints.
- Whether the query lives in `src/lib/uses.ts` or a new `src/lib/stats.ts`.
- Tests: one unit test that per-item earnings sum to the total, using the existing PGlite test setup.

## Change log
- 2026-12-15 (Pong, during build): layout changed from "4 stat tiles + card grid" to an **arcade high-score table**. Rows ranked by satang earned (ties: uses, then newest), columns Rank / Item / Found / Used / Earned / Mint, and a TOTAL footer row (NFTs, items found, total uses, satang and baht). On phones each row folds into rank + item + earned, then found + used, then mint status. Reason: `impeccable` flags the tile + card template as generic; the table reads better on a slide.
