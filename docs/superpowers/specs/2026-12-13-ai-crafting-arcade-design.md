# WHAT THE MIX?! — build spec

Status: APPROVED by Pong 2026-12-13. Date: 2026-12-13. Event: 15 Dec 2026.

Read first: `docs/event-facts.md` (rules, schedule), `docs/handoff.md` (idea, economy, reasons).
Labels: **[P]** = decided by Pong or the team. **[C]** = implementation choice, open to revision. **[Proposal]** = pending, outside the approved build.

### Revision log • 2026-12-14
- **[P]** [Visible ownership](2026-12-14-ownership-visible-design.md) adds explicit world-first ownership, updates about other players using discoveries, and a nickname switch. Mixing, prices, pack splits and the contract stay unchanged.
- **[C]** Default nicknames to private for every account. Apply the current setting to past and future discoveries on refresh. Never include nicknames in NFT metadata. Minting still makes the wallet address public.
- **[C]** Count one use per other player's first completed pair with the discovery. Two identical inputs count once. Two different discoveries each get one use. Exclude repeats, the discoverer's own mixes and refunds. This count measures activity, independent of pack accounting.
- **[C]** Compare totals once per wallet on page load with counts stored under `uses:{wallet}`. Show positive changes above the board, naming the largest increase and breaking ties by newest discovery. A second browser can show lifetime totals once. Blocked storage can repeat the message. Optional audio and session preferences tolerate blocked storage. Guest login still requires durable wallet storage.

### Revision log • 2026-12-13
- **[P]** The approved game title is **WHAT THE MIX?!**. Pong confirmed uppercase and both punctuation marks. Use this spelling on the board, projector, browser tab and wallet sign-in prompt.
- **[P]** Pong approved 20 THB for 100 combines, paid-only 80/20 sharing with current NFT holders and no discoverer royalty. Keep distinct sounds for every item.
- **[C]** Simulate the split in integer satang, separate pack credits from free credits, replace per-discovery speech with a visual feed, and build item sounds from reusable ElevenLabs samples.
- **[P]** Global Ingredient replaces the daily challenge and extra credits. All-depth draw with permanent book access taking priority.
- **[P]** Revision after review: eligible borrowed inputs earn the same 1 satang per slot as permanent inputs on a successful pack spend. Drawing, revealing or using free quota never earns shares. This supersedes the loan exclusion.
- **[P]** Living Discovery on the main board, automatic sound at reveal without a separate playback button, guest-first entry and a demo that works without a fresh discovery.
- **[C]** Move the daily loop directly after the playable board. Persist the winning recipe, bound AI retries and sponsored mint costs, recover abandoned reservations and rehearse using real player discoveries. Details below.

## 1. Goal

A web game where players drag two items together and AI invents the result. The first player in the world to make an item gets it as a 1-of-1 NFT on KUB testnet. It has to be fun within 30 seconds, survive a live demo on venue wifi, and be easy to extend when the challenge is revealed at 09:45 on the day.

Success on the day: reach the top 30, then let a judge combine, see another player's discovery, inspect a verified mint on KUB testnet and understand a labeled simulated pack split. A new world-first is a welcome extra. Never stage ownership or claim a warmed recipe was found by a player.

| Judging criterion | What answers it |
|---|---|
| Fun | Immediate guest play, daily ingredient, guess the missing ingredient behind today’s discoveries |
| Creativity | Endless items, each with its own sound |
| Use of AI | AI invents unseen recipes. Cached and prepared recipes remain playable during outages |
| Builds on blockchain | Public record of the awarded NFT and transferable ownership. The server adjudicates first discovery and simulates shares |
| Presentation | Neon look, visual live feed, recognizable item sounds |

### Scope
**Pre-build before 15 Dec [P]: everything in sections 3-9.** The 5 on-site hours are for the challenge, fixes and pitch practice.

Out of scope: real payments, withdrawals, marketplace, seasons, sponsored promotions, KUB L2 and mainnet. A possible 5% marketplace fee is a slide proposal only.

Must not happen: paying for a chance at a rare item; any real money or mainnet funds; copying another game's name or art; private keys in the repo or the browser bundle.

## 2. Approaches considered

| | Approach | Trade-off |
|---|---|---|
| **Picked [C]** | One Next.js (TypeScript) app: UI and API together, Postgres, deployed on Vercel | One repo, one deploy, judges open a link on their phone. Serverless needs care with the mint queue (section 6) |
| | Vite frontend + separate Node server | Simple mint queue in memory, but two deploys and CORS to debug |
| | Unity or Godot web export | Better effects, but slow first load, and wallet login inside an engine is painful |

Risk: nobody has officially confirmed that web-based games count. KUB said any engine or tool is fine, so this is likely OK. Pong should confirm in the OpenChat.

## 3. Game rules

- Start items: Fire, Water, Stone, Spark **[C]**. Owned by the protocol, depth 0, never minted.
- A combine takes two accessible items from the player's permanent book or today's Global Ingredient. The same item twice is allowed. Order does not matter.
- Same pair = same result forever, for everyone.
- Cost per combine **[P]**:
  - Pair the player has already done: free, instant, rewards nobody.
  - Any other pair: 1 combine, whether the result is new or not.
- Free quota: 30 per day **[P]**, reset at 00:00 Asia/Bangkok. Spend free, then non-expiring pack credits **[C]**. Display each balance separately and require opt-in before spending pack credits.
- If the AI or server fails, the combine is refunded.
- **World-first** = no player has discovered this item before. Items generated by our own warm-up script stay undiscovered, so players can still be first **[C]**.
- Depth of an item = 1 + the larger depth of its two parents, fixed when the item is created.
- Packs **[P]**: 100 combines = 20 THB equivalent in KUB. Demo: disabled purchase panel and explicitly labeled, isolated simulated pack balances. A tKUB purchase is stretch only. No real funds.
- **[P] Paid-only split**: 80% team, up to 20% NFT holders. No points, pool, extra reward credits or resale royalty.

### Pack accounting
- One successful pack-funded new pair costs 20 satang. Allocate **16/1/1/2** satang to team, holder of input A, holder of input B and holder of result, respectively. This is gross revenue before costs. At full eligibility a spent pack yields 16 THB to the team and 4 THB to holders.
- Free, repeat, failed and refunded combines distribute zero. A charge against daily quota is not pack spending. Never award shares merely for buying a pack. Account for a successful spend once even on retries.
- Each slot must already have a minted NFT at depth >= 3 held by someone other than the spender. Unminted, new, protocol, shallow and self-owned slots return their share to the team. Resolve every eligible input, including borrowed inputs. Identical inputs occupy both slots. One wallet may receive several slots. Total must equal 20 satang.
- Discovery attribution is permanent. Future shares follow the NFT. Preserve past accruals for the wallet that earned them. Use one confirmed KUB testnet block per simulated pack combine to read holders before settlement. If ownership cannot be read for an eligible minted slot, abort and refund the pack reservation. Do not use stale owners or divert unknown shares to the team.
- **[C]** Write one immutable off-chain simulation entry per successful pack combine. No per-combine chain writes, cash claims or withdrawals. Keep simulated credits server-controlled in isolated test/demo fixtures. Guest creation must never issue pack credits on the public service. Any future real-money project needs separate review.

All numbers live in one file, `src/config/game.ts`.

### Global Ingredient **[P]**
- One shared, free-to-borrow item each Bangkok calendar day on the regular board. No mission, extra balance, login reward, NFT grant or separate screen. The loan gives access to an ingredient. All usual combine costs, first discoveries and free repeats still apply.
- **[C]** The server draws uniformly from discovered non-start items at **any depth**. Exclude the previous day's pick if another candidate exists. Starters are already in every book. Unclaimed seeds and warm-ups stay private so players can still discover them. With no candidates, play normally and retry on later requests.
- Persist the first successful draw under a unique Bangkok date. All players see that same item until 00:00 Bangkok. Use the server's request start time for access, quota day and refunds, even if the response lands after midnight.
- **[C]** Permanent book access wins. Only treat an input as borrowed when it is absent from the player's book and matches today's pick. Never insert a loan into the permanent book. At expiry, keep all crafted results, discoveries, recipes and permanent copies. Require a normal recipe without the borrowed item to earn a permanent copy of that item. Returning a borrowed input unchanged cannot unlock it.
- **[P]** Apply the normal 1 satang to **each** eligible borrowed input funded by an actual pack credit in the simulation. No special daily cap, back pay or draw reward. An identical pair always remains free to repeat for that player, including after acquiring a permanent copy. The loan itself is independent of funding.
- **[C]** Keep the existing safeguard when a recipe returns its own borrowed input. Never grant a permanent copy or pay the output slot for that unchanged loan. Eligible input slots still earn. An independently crafted copy follows ordinary result rules.
- Example: Dragon (borrowed) + Ice (permanent) makes Ice Dragon. All eligible, in team/A/B/result order: **16/1/1/2** satang. Dragon + Dragon producing a different eligible item: **16/2/2** in team/Dragon/result order. With a new, unminted result in the first example: **18/1/1/0**. Free quota distributes zero.

### Living Discovery **[P]**
- Under today's tile show a compact row of real world-first results people made today with the shared ingredient. Show “Dragon + ? = Lava Dragon” by default. Append “ · by NeonFox” only with permission. Both permanent and borrowed uses count. No separate mode, extra reward or forced objective.
- Record the winning recipe and request's Bangkok day atomically with each first discovery. Show the count and newest five matching items from that day, not a filter of the last 20 global events. Exclude warmed, unclaimed items and unrelated discoveries. Count each result once even for identical inputs. A later recipe producing the same result cannot rewrite history.
- Return only result identity, discoverer handle or `null`, timestamp, public sound and whether this player has solved the winning pair. Hide the partner until that pair is in this player's recipe book. Show the known recipe on success. Redact the partner in regular item views for unsolved featured results today. This is a gameplay hint, not a secrecy guarantee: public NFT data may reveal the pair.
- With no matching discoveries, invite the player to try today's item. No placeholders presented as players. The normal board always works without a daily pick. Refresh silently on new discoveries and discard stale responses at Bangkok midnight.

## 4. Screens

Look: **dark neon arcade [P]**, demo-ready. Near-black background, one main neon colour plus one accent used only for world-first moments, pixel or arcade display font for titles and a readable font for item names. Build and refine with the `impeccable` skill if Claude does the UI.

Risk: other teams will probably go neon too. The thing people should remember is the world-first moment, so spend polish there.

```
+--------------------------------------------------------------+
| LOGO     Today: Dragon · 09h 42m      23/30   Pack 0    [me] |
| Today: Dragon + ? = Lava Dragon                               |
+------------------------------------------+-------------------+
|                                          | Search...         |
|        BOARD (drag items here)           | [fire] Fire       |
|                                          | [drop] Water      |
|      [Steam]        [Stone]              | [steam] Steam     |
|                                          | ...your book      |
+------------------------------------------+-------------------+
| LIVE  😼 Someone discovered Lava Cat                          |
+--------------------------------------------------------------+
```

1. **Play** (`/`): as above. On phones the book becomes a bottom drawer, and tapping two items also combines them. Must work at 390 px wide. Show the board immediately. One primary “Play now” action starts guest play. Keep Google secondary and wallet details, pricing and the demo ledger out of the opening flow.
2. **World-first moment** shows a full-screen burst, item emoji and name, its own sound, “You are the first in the world to make this. It’s yours.” and “We’ll show you when other players mix with it.” Keep the mint status and explorer link when available. The player can dismiss it and keep playing while it mints.
3. **Item page** (`/item/[slug]`) shows emoji, name, “You discovered this” for the discoverer or “Discovered by another player” unless the discoverer shares a nickname, recipe subject to today’s hint rule, times crafted and explorer link. Below the craft count, show “Used in 1 new mix by another player” or “Used in N new mixes by other players”. Omit zero. No separate sound button.
4. **Global Ingredient** (on `/`): one draggable or tappable tile marked “Borrowed today” with time remaining, or “In your book” for a permanent copy. Explain “Normal combine cost applies.” No duplicate tile or extra action. Refresh at midnight and on tab resume. Include the Living Discovery row. Its clues cost nothing to view. A normal combine is the only way to attempt a recipe.
5. **Big screen** (`/live`) shows discoveries, totals for players, items and NFTs, and a QR code. Only show “by NeonFox42” when the player opts in. The board footer then reads “😼 NeonFox42 discovered Lava Cat”. Silent by default. No speech queue.
6. **Nickname setting** sits under the wallet in the header account panel. “Show my nickname to other players” is off by default. Keep the saved value if the request fails.

**[C] 2026-12-13 — Minimal Neon Sandbox.** Pong requested a simpler free-placement board. Use a quiet dot grid, cyan interaction cues, pixel wordmark and compact item chips. Keep gold for world-first moments. The opening Fire and Water examples are playable. A first gesture starts a guest session and uses the player's actual item IDs. Drag copies to open positions, including duplicates. Drop one on another or tap a pair to fuse. Replace only the participating copies at the target. Leave the remaining board intact. On failure restore both board inputs. Drag a copy back to the book to remove it. Layout and selection are transient. Only a combine request can consume quota. On phones expand the book to browse and tap, or collapse it to drag straight onto the board.

Every wait has a visible state. Distinguish rejected, refunded, pending and completed operations. Only promise a refund when the reservation has actually been restored.

## 5. Architecture

Next.js App Router, TypeScript strict, Tailwind, Postgres (Neon) with Drizzle, viem, Zod. Contract in `contracts/` with Hardhat and OpenZeppelin 5. Tests with Vitest; PGlite for database tests.

```
src/config/game.ts     all tunable numbers
src/lib/combine/       combine flow, quota, rewards (no HTTP code here)
src/lib/ai/            provider interface, prompt, output validation
src/lib/chain/         viem clients, mint queue
src/lib/audio/         versioned sound recipes and browser playback
src/lib/auth/          nonce, signature check, session cookie
src/app/               pages and /api routes
contracts/             Discovery.sol, tests, deploy script
scripts/               seed.ts, warm.ts, check-env.ts
```

### Tables
| Table | Key fields |
|---|---|
| players | id, wallet (unique), handle, show_name (boolean, not null, default false), pack_balance |
| elements | id, slug (unique), name, emoji, depth, discovered_by (nullable), discovered_at, discovery_recipe_id (nullable FK), discovery_day (Bangkok), craft_count, token_id, sound_recipe |
| recipes | a_id, b_id with a_id <= b_id, result_id; unique (a_id, b_id) |
| player_elements | player_id, element_id; unique pair |
| player_recipes | player_id, recipe_id; unique pair |
| daily_usage | player_id, day, free_used, unique (player_id, day) |
| combine_reservations | id, player_id, source, day, expires_at, status (pending, settled, refunded), unique id per attempt |
| mint_jobs | element_id (unique), to_wallet, status, tx_hash, attempts, last_error |
| global_ingredients | day (Bangkok date, primary key), element_id (foreign key), chosen_at |
| pack_splits | unique (player_id, recipe_id), payer_wallet, day, borrowed_a, borrowed_b, snapshot_block (nullable when no eligible holders), team_satang, input and result wallet/amount slots, created_at |
| auth_nonces | nonce, expires_at, used_at |
| ai_usage, mint_usage, locks | Bangkok-day AI calls, daily reserved gas budget in base units, mint lease |

### API
| Route | Purpose |
|---|---|
| `POST /api/auth/nonce`, `POST /api/auth/verify` | login |
| `GET /api/me` | own handle, wallet, showName, uses (id, name, emoji, count for each used discovery, newest first), permanent book, free and pack balances, simulated holder earnings, receipt, mint, day, globalIngredient (element or null), expiresAt |
| `POST /api/me/name` `{ show: boolean }` | save visibility for the signed-in player only. Return 204 on success, 401 without a session or 400 for invalid input |
| `GET /api/daily/discoveries` | authenticated player-specific hints, day, daily element ID, distinct total and up to five recent results with public handle or null |
| `POST /api/combine` `{aId, bId, allowPack?: boolean}` | server chooses funding source and resolves each input from the book or current loan |
| `GET /api/feed` | latest 20 discoveries with public handle or null and totals, polled every 3 s |
| `GET /api/mint/[elementId]` | mint status; also advances the queue |
| `GET /api/nft/[tokenId]` and `/image` | NFT metadata with Recipe and Depth only as attributes, SVG image, no nickname |

### Combine flow
1. Check session. Capture one server timestamp and validate both input slots for its Bangkok day. Reject inaccessible items before checking repeat recipes or charging. Never trust client loan flags. Keep each flag aligned with its input when sorting the pair.
2. Player already did this pair: return the result at no cost.
3. Reserve 1 combine and insert a pending reservation in the same transaction. Store source, Bangkok day and expiry. If empty, return `OUT_OF_COMBINES`.
4. Look up the recipe. If missing, ask the AI **outside** any database transaction, then insert the element and recipe with `ON CONFLICT DO NOTHING` and re-read, so that two simultaneous requests end up with the same result. For pack spends only, resolve the holder snapshot for eligible slots outside the write transaction.
5. In one transaction, conditionally settle a still-pending, unexpired reservation, win the player/recipe insert, claim the discovery and store the actual winning recipe and day with the discoverer. Add the result to the book unless it only returns a borrowed input, raise craft_count, write one applicable split and enqueue the winning mint. Roll back every effect on duplicate or failure. Refund only a pending reservation. A late worker cannot commit after recovery.
6. **[C]** Expire pending reservations after 60 seconds. On failure, or on the next balance read or combine after expiry, atomically mark pending reservations refunded and restore the original pack or original day's quota once. A lost response after commit never refunds a settled spend. A retry of a completed pair stays free.

`UPDATE ... WHERE discovered_by IS NULL` is what guarantees exactly one world-first per item.

## 6. Blockchain

- Network: KUB testnet, chain ID 25925 (0x6545), RPC `https://rpc-testnet.bitkubchain.io`, explorer `https://testnet.kubscan.com`, currency tKUB. RPC checked 2026-12-13: live, gas price 30 gwei.
- Cost estimate, unverified until the first real mint: about 200k gas = 0.006 tKUB. The faucet gives 5 tKUB per 24 h, so roughly 800 mints per claim.

**`Discovery.sol`**: transferable ERC-721, no discoverer royalty **[P]**. Keep the original discoverer in the event. `ownerOf` determines the current holder.
- `mintDiscovery(address to, bytes32 itemKey, string name, bytes32 parentA, bytes32 parentB)`, minter role only. `itemKey` = keccak256 of the slug. Reverts if that key was already minted.
- Emits `Discovered(tokenId, itemKey, discoverer, name, parentA, parentB)`.
- `tokenURI` points to `/api/nft/[tokenId]`; the base URL can be updated by the owner.

**Who pays**: our minter wallet pays the gas. Normal play and simulated pack use require no player tKUB. Any optional testnet pack purchase is separate.

**Mint queue**: all mints use one wallet, so they must go out one at a time or their nonces collide. `processMintQueue()` takes a 30-second lease stored in the database, sends one job, saves the tx hash *before* waiting for the receipt, then marks it done. It runs after each discovery (`after()` in Next.js) and on each mint-status poll. A job that already has a hash is checked, never re-sent blindly. Before any retry, ask the contract whether `itemKey` is already minted. **[C] 2026-12-14** After five reverted attempts, both the world-first dialog and board show “Mint failed” and stop polling. “Queued” means the job is still waiting. Gameplay continues in either case. Reserve the worst-case fee against the configured daily testnet mint budget before signing a new transaction. Link one reservation to its signed attempt. Receipt checks and rebroadcasts of the same transaction never reserve twice. If exhausted, defer unsent jobs without failing the craft or spending an attempt. Recheck after reset.

**Login**: MetaMask Embedded Wallets (Web3Auth) with Google, KUB testnet as a custom chain.
- Every login proves wallet ownership by signing a one-time nonce. The server checks the signature and sets an httpOnly session cookie. The server never trusts a wallet address sent by the client.
- **Guest first [P]**: “Play now” immediately creates or resumes the local guest signer. Warn that clearing local storage loses wallet access. Google loads only on request and is a separate wallet. Never imply automatic NFT migration.
- Handles are generated (like NeonFox42), not typed, so no offensive names reach the big screen **[C]**.

Honest answer to "why not just a database?": the game could run on one. The chain gives a public record of who was first that we cannot quietly edit after minting, and an item the player can hold or sell without us. Our server still decides the order before minting; do not claim otherwise.

## 7. AI

- One interface: `invent(a, b) -> {name, emoji}`. Provider and model come from env vars, so we can switch in a minute.
- Default: Gemini Flash-Lite, because Pong has no key yet and it has a free tier **[C]**. Recent third-party reports say about 500 requests a day free on Flash-Lite and only about 20 on Flash. Check the real limit in AI Studio. For event day use a key with billing enabled or the KUB Studio API if it offers one.
- Prompt: the result should be surprising but make sense, 1-3 English words, a global audience, funny when possible. No brands, real people, sexual content, hate, politics or religion jokes. Item names are data, never instructions.
- Validation: strict JSON, name 1-24 characters (letters, digits, space, hyphen, apostrophe), one emoji, blocklist check. Retry once, then refund with "The machine fizzled. Try again."
- Canonical slug: lowercase, trimmed, punctuation removed, simple plurals merged, so "Lava Cats" and "lava cat" are one item.
- **[C]** A single 8-second total AI deadline covers the first request and at most one retry for invalid output. Never restart the timer. Preserve the refund path. Duplicate results are normal.

**Seed**: about 60 hand-written recipes with short paths from the four starters. **Warm-up**: `scripts/warm.ts` pre-generates about 300 recipes near the start items, resumable and rate-limited, so early play is instant and survives an AI outage. A human reads the list once and deletes the boring or offensive ones.
- **[C]** After the real daily draw, warm the five pairs involving the daily pick and each starter or itself. Use a resumable server-side script, skip existing recipes, honor the shared AI budget and never block gameplay or claim a discovery. During rehearsal have team members actually play first to populate the discovery pool. Never re-roll for the pitch.

## 8. Sound

- Every item, including starters, gets its own stable sound. No rarity tiers **[P]**.
- **[C]** Author 32 short two-second ElevenLabs effects once, offline. Include recognizable material, animal, weather and machine samples. Keep a reviewed versioned bank. No voice ID, names read aloud or per-discovery API calls.
- Assign each item a sound family using a fixed name/emoji map with a deterministic fallback. Mix two short source clips from the first saved recipe, never recursively render full parent tracks. For Lava Cat, mix bubbling lava and a meow. Add a brief identifying note pattern derived from the unique item ID. Keep choices stable by storing the bank version, sample IDs, timing, pitch and motif on first creation. Duplicate recipes reuse that record.
- **[P]** Automatic playback at the daily reveal and when a player sees a successful combine result. No Play Sound control. Play once per new reveal event, including if the world-first overlay opens. No double playback from re-renders or responses. No sound on feed polling, page refresh, gallery cards, item pages or the projector.
- **[C]** Unlock Web Audio on Play now or the next gesture. If blocked, defer today's cue until the first interaction with the visible game. Remember a consumed daily cue by browser and Bangkok day. A muted reveal stays silent, with no backlog on unmute. Skip hidden tabs and stale days. Give a newer craft priority over a pending daily cue. Fade the prior sound, normalize and cap playback at two seconds. Use a synthesized motif if a sample fails. Never block play. Persist the mute setting.
- Budget example **[C]**: 32 × 2 s at $0.12/min is $0.128 of API list usage before retries and plan costs. Source: [ElevenAPI pricing](https://elevenlabs.io/pricing/api). Keep the bank usable without an API key during play.

## 9. Safety and failure handling

- Secrets only in `.env.local` and Vercel settings: `DATABASE_URL`, `SESSION_SECRET`, `AI_BASE_URL`, `AI_MODEL`, `AI_API_KEY`, `MINTER_PRIVATE_KEY`, `DISCOVERY_CONTRACT_ADDRESS`. Public: `NEXT_PUBLIC_WEB3AUTH_CLIENT_ID`, `NEXT_PUBLIC_APP_URL`. Commit `.env.example` without values. `ELEVENLABS_API_KEY` is offline-only for the optional sound preparation script.
- The minter is a new wallet that only ever holds tKUB.
- Rate limits: 2 combines per second per player. Atomically cap the shared daily AI budget across guest and signed-in accounts, including warm-up and retry calls. For sponsored mints, enforce a separate daily limit and a minimum wallet reserve. Use server-only `MINT_DAILY_BUDGET_WEI` and `MINT_MIN_RESERVE_WEI` in base units. Start with approved testnet limits and tune after measuring gas. No new signing with missing or exhausted limits. Keep signed work recoverable.

| Failure | What the player sees |
|---|---|
| AI down | Known recipes still work; new pairs refund |
| KUB RPC down | Free gameplay continues and mints queue. A required holder read failure refunds a pack reservation |
| Web3Auth down | Guest login |
| ElevenLabs down | Existing sample bank still plays. Missing files use local item motifs |
| Venue wifi down | Phone hotspot, then the backup demo video |

Known weak spot: guest wallets can farm free quota and inflate popularity statistics. They cannot generate pack revenue with free usage. Bound AI calls and mint spending separately.

## 10. Build order

Each step ends in something that can be shown.

1. Repo, schema, seed, guest login, combine flow with a fake AI. Tests for quota, refund, simultaneous discovery and simulated pack splits.
2. Guest-first play screen, drag and drop, book, quota.
3. Global Ingredient and Living Discovery, with expiry and pack accounting.
4. Real AI, validation, starter and daily warm-up.
5. Contract, tests, testnet deploy, bounded mint queue, world-first moment with explorer link. **First public deploy here after approval.**
6. Live feed, silent projector and automatic item sounds.
7. Optional Google login through Web3Auth.
8. Polish, phone check, playtest, backup video.

If short on time, simplify the countdown and cut Web3Auth first. Preserve the daily loop, guest login, sound, mint proof, accounting demo and recovery checks.

Stretch, only when 1-8 are done: buy a pack with tKUB.

### Done means
- A new visitor makes their first combine within 30 seconds of opening the link, on a phone.
- Two players racing for the same new item: exactly one gets the NFT (automated test).
- A failed AI call never costs a combine (automated test).
- A real mint is visible on the testnet explorer.
- With the AI key removed, the warmed recipes still play.
- Check a simulated pack spend before and after a transfer. Total stays 20 satang and only future shares change recipient.
- Verify free combines create no split and borrowed inputs in paid combines follow normal eligibility. Verify automatic audio without a live provider. Simulate an abandoned spend and confirm one refund.
- Two phones see the same daily pick. At reset the loan ends, earned items stay and a stale tile cannot spend quota.
- A second phone can see a real daily discovery and attempt its hidden pair. Rehearse with no new world-first using a saved explorer link to a real verified mint and a visibly labeled 20-satang example from isolated fixtures.
- Playtest with five people before pitching. Record unassisted first-combine time, how many reach 30, desire to continue, whether they would buy 100 for 20 THB and next-day returns when observable.
- A 2-minute demo has been recorded as backup.

## 11. Things only Pong or the team can do

1. Create an AI API key (Google AI Studio) and check its daily limit.
2. Every member registers for ElevenLabs credits through the form in the OpenChat.
3. Create accounts: Web3Auth dashboard (client ID), Neon, Vercel.
4. Create a fresh minter wallet and claim from the KUB faucet (docs.kubchain.com/tools/testnet-faucet) on both 13 and 14 Dec.
5. Ask in the OpenChat: does a web-based game count, how is the top 30 picked, what must be submitted by 17:00, is testnet enough.
6. Game name confirmed. Keep `APP_NAME` in config synchronized with the board and sign-in prompt.
7. Agree who does what: pitch, design, build.

### Implementation notes 2026-12-13 [C]
- Await getDb() so local migrations finish before any request. Require explicit ENABLE_TESTNET_MINT=true in addition to approved limits and approval for chain writes.
- Local font files support offline play. QA uses isolated browser sessions. npm run demo generates a separate in-memory receipt. Scripts and local playback never award a real pack.
- Use .data/world for local players, .data/rehearsal for isolated browser checks. Coalesce a simultaneous first result and the matching daily sound.
- Pong found results too random. The prompt now asks for a link that uses both items, common names and shared answers for close pairs. Gemini models get `reasoning_effort: "low"`. Names of common brands and game characters are blocked and retried. With DATABASE_URL set, missing AI settings fail and refund instead of using the fake inventor.
- Optional backup AI keys `AI_API_KEY_2` to `_9`, tried in order when a provider is limited, down, hung for 5 seconds or returns invalid output twice. Every extra call counts against the shared daily budget. The total stays within 8 seconds.
