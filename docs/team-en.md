# WHAT THE MIX?! | What happens after a friend uses your discovery?

14 Dec 2026 · AI Arcade on KUB Chain · [ภาษาไทย](team-th.md)

**30-second summary.** Imagine you are the first person to mix fire and water into steam. A friend uses your steam to make a cloud. When you come back, the game shows one new use of Steam.

While you play, you wonder “What will these two make?” After you leave, you have a reason to ask “Has anyone used my discovery yet?”

The game runs locally. You can try the two-player story below. Pack purchases and payouts are simulations. There is no verified public game URL or confirmed NFT issuance on KUB yet.

## 1. Player — What should I try first?

**Make a guess.** What happens if you mix steam with more water?

Enter as a guest. Your book starts with Fire, Water, Stone and Spark. Drag one onto another or tap two items. Pull copies from your book whenever you want to use them again.

Listen for each item's sound. A known pair gives everyone the same result. When a recipe is missing, the game can ask AI to invent it and save the answer for the next player.

| Try it | What you see | Free mixes left |
|---|---|---|
| Start a fresh game | 4 items | 15 |
| Fire + Water | Steam becomes your fifth item | 14 |
| Water + Fire | Reversing the pair is free | 14 |
| Steam + Water | Cloud becomes your sixth item | 13 |

**Why does my friend still spend a mix on the same pair?** The game checks each player's book separately. The first time a player solves a pair costs one mix even if the result already exists. Repeats stay free whenever that player has both ingredients again.

**Why come back tomorrow?** Everyone gets to borrow the same discovery for the day. Suppose today's ingredient is Steam and a hint reads “Steam + ? = Cloud”. Try Water. Solve the original winning pair to reveal the hidden ingredient.

At midnight in Bangkok, guests get 15 fresh mixes and Google players get 25. The loan expires. You keep Cloud, the recipe and any Steam you earned independently.

## 2. Owner — What do I get when a friend uses my item?

**Suppose May discovers Steam first.** The following day Ton borrows Steam and combines it with Water. They see different things when they open the game.

| Who checks the game? | What changes? |
|---|---|
| May, who discovered Steam | Steam has one new use by someone else. |
| Ton, who just made Cloud | Cloud goes into Ton's book. If nobody has made Cloud before, Ton becomes its discoverer. |
| Anyone else who makes Steam | They can keep and use Steam. May keeps the discovery credit. |

If Ton repeats Steam + Water, the count stays at 1. If Ton then makes Train with Steam + Metal for the first time, it rises to 2. Both uses came from one person. May's own mixes add nothing.

**How much did May earn?** **0 THB.** Ton used free mixes. May sees an activity count. Only eligible pack spending can create a simulated share. No real money changes hands.

### Who owns what after a transfer?

- **Who discovered it?** May keeps the credit. Names start hidden. Each player can choose whether to show theirs.
- **Who gets to play with it?** Anyone who has made it or borrowed it today. Multiple people can use it at once.
- **Who holds the NFT?** The design calls for one transferable digital record per discovery. Once issued, a transfer changes who qualifies for future shares. It leaves original credit and earlier allocations intact.

### How would the game owner cover costs?

The proposed pack adds **100 mixes for the equivalent of 20 THB in KUB**, or **20 satang per mix**. Free mixes come first. Players would explicitly choose when to spend pack credits. Those credits do not expire. Checkout is disabled.

If all 100 spends qualify in full, the team gets **16 THB** and holders share **4 THB**. AI, hosting, sound and recording ownership still cost money. Profit per pack remains unknown.

## 3. System designer — Why these rules?

**Give latecomers something worth finding.** May already found Steam. Ton can still be first to discover Cloud. May now has a reason to come back and see what happened to Steam.

| Goal | Rule | What to watch in a playtest |
|---|---|---|
| Let people experiment | 15 free mixes daily for guests, 25 with Google. Repeating a solved pair is free. | Do they understand why reversing the pair costs nothing? |
| Let newcomers try other people's discoveries | One shared loan per day and up to 5 recent clues. | Do they try to solve the clue without coaching? |
| Make discoveries matter to their creators | Count each new pair another player solves. Exclude repeats and self-use. | Can they explain why two uses could come from one friend? |
| Make the economics understandable | Only successful new pairs paid from packs generate simulated shares. | Can players distinguish activity from money? |

An empty world stays playable. Draw from discovered items at any level except the four starters. Avoid yesterday's choice if another exists. A loan adds no free quota. If a loan produces the borrowed item itself, it still expires at midnight.

### Where do the 20 satang go?

Imagine one successful pack mix. Both inputs and the result have eligible holders.

| Recipient | One mix | 100 fully eligible mixes |
|---|---|---|
| Game team | 16 satang | 16 THB |
| First ingredient holder | 1 satang | 1 THB |
| Second ingredient holder | 1 satang | 1 THB |
| Result holder | 2 satang | 2 THB |
| Total | 20 satang | 20 THB |

The team gets at least **80%** gross. Holders share up to **20%** of the value spent. If the result has just been discovered and has no holder yet, those 2 satang go back to the team. Its share rises to 18 satang for this mix.

**How do levels work?** Start with Fire at level 0. Add Water for Steam at level 1, again for Cloud at level 2 and once more for Rain at level 3. A new item sits one level above its higher parent. Its level is fixed at creation.

**Who qualifies?** An item must reach level 3, have an issued NFT and belong to someone other than the spender or the game. Borrowed ingredients follow the same rule.

May's Steam is too early in the chain to earn a share even if Ton spends a pack credit. Even 1,000 eligible input uses at 1 satang total only 10 THB. There are no withdrawals, marketplace or resale royalties.

**What needs testing?** There are still no recorded human results. Watch 5 people without coaching. Can they understand the game in 10 seconds and mix within 30 seconds? Do they reach 30 mixes? Ask whether they want to continue and would buy 100 for 20 THB. Check next-day return if observable.

## 4. Dev — Where do I pick up today?

**Start locally without keys.** Follow the player table and check for 15, 14, 14, 13. Use a second player to check the discovery count in a separate rehearsal database.

### What already works?

- **Guest claim with Google (15 Dec).** Guests get 15 free mixes a day, Google players 25. The server proves Google by verifying the Web3Auth `idToken`. A guest world-first is recorded but its NFT is held: the mint queue only picks jobs for google accounts. "Continue with Google" during a guest session swaps the guest row onto the Google wallet (same player id, so book, discoveries, usage, queued mints and pack splits follow). If that Google account already has a row, nothing merges: the player moves to the Google account and the guest items stay on the guest. Migration 0003 adds `players.account_kind`; not yet run on Neon. See [spec](superpowers/specs/2026-12-15-guest-claim-design.md).

- The game remembers each pair. It starts with 64 prepared recipes and asks AI only for missing pairs. Local play without a key uses a deterministic stand-in. Preparing a recipe leaves the first discovery open.
- The server records the first valid discovery. Issuing the single transferable ERC-721 on KUB is a separate step called minting. “Queued” means pending. “Mint failed” means retries stopped. The item stays in the book in either case.
- The 14 Dec read-only Neon audit found 15 unsent jobs for one wallet. The first is Life from Water + Spark. Confirm the original discoverer can still access that wallet. Never ask for the guest key or redirect a claim.
- The approved guest test after migration 0001 produced Steam. Balance went from 30 to 29 and the book from 4 to 5. Both accounts were private. Solved pairs rose from 15 to 16. Mint jobs stayed at 15. These are test records.

### Run a clean checkout

Open the project root. Read [AGENTS.md](../AGENTS.md), [latest state](handoff.md), [base spec](superpowers/specs/2026-12-13-ai-crafting-arcade-design.md), [ownership amendment](superpowers/specs/2026-12-14-ownership-visible-design.md) and [task list](superpowers/plans/2026-12-13-ai-crafting-arcade.md). Mint readiness review `dd59e5e` on `codex/ai-crafting-arcade`. Use current HEAD for docs. Ownership plan finished through Task 4 Step 5. Keep [P] decisions. Log [C] changes in the spec. Test first and commit each task.

Clean Windows checkout, Node 24, Git and npm. Start with no local secrets and no inherited database or mint variables. Use one server per PGlite store. A new browser creates a new guest. Google has a separate wallet. Never fund a guest wallet.

```powershell
npm.cmd ci
npm.cmd --prefix contracts ci
npm.cmd run check-env
npm.cmd test
npm.cmd --prefix contracts test
npm.cmd run demo
npm.cmd run dev -- --hostname 127.0.0.1
```

Open http://127.0.0.1:3000 and http://127.0.0.1:3000/live on this laptop. Development creates .data/world and uses a deterministic local inventor without keys. Keep automated players on isolated rehearsal data. See [README](../README.md) for build, lint, typecheck and secret checks.

### Remaining release checks

1. Task 10.8 requires fresh approvals. Shared Neon already has migrations 0000 and 0001 and seed data. Skip initial setup there. No fake recipes, QA players, rehearsal overrides or automatic warm-up there. [Queue audit](demo-runbook.md#mint-readiness-check-on-14-dec) found 15 unsent jobs for one recipient. Confirm wallet access and sponsor limits. Keep automatic minting off. World-first and board now distinguish “Mint failed” from “Queued”. Repeat concurrency test on disposable Neon with independent connections.
2. KUB testnet only, chain ID 25925. Contract address, measured gas, explorer receipt, approved daily budget and reserve remain unknown. Keep ENABLE_TESTNET_MINT unset. Never clear a signed transaction hash. Ask Pong separately before any further push, Neon migration, deploy or each on-chain action. This migration approval covers only private GitHub transfer.
3. Task 11.5 needs real phone audio, mute, unlock, missing assets, Lava Cat and silent projector. Task 12.3 needs deployed Google return and blocked-provider guest fallback. Task 13.2/6/7/8 needs live acceptance, two-phone rehearsal, five tests, final backup and only then the event-ready tag.

### Limits and evidence

See [game constants](../src/config/game.ts), [use counter](../src/lib/uses.ts) and [split](../src/lib/combine/rewards.ts). Limit 2 combines per player per second. Shared AI cap 2,000 calls/day includes retries and warm-up. One 8-second deadline with 5 seconds for a nonfinal provider. Up to 9 keys. A pending debit expires after 60 seconds. Refresh and retry the identical pair. A settled spend stays charged. Mint worker lease 30 seconds, failure threshold 5 attempts.

Isolated Gemini sample gave 21 distinct names from 30 pairs. A later 7-pair check returned Geyser 3 times. HTTP 429 appeared after 14 calls about 2.2 seconds apart in one run. Confirm account quota. Review 30 pairs at 10 rpm before up to 270 more. The 300-pair warm-up is pending. Daily warming covers up to 4 starters plus the self-pair. No warm-up confers discovery. No human or chain claims from fixtures.

The [fee simulation](demo-runbook.md#mint-readiness-check-on-14-dec) at 30 gwei includes a 20% margin for minting. It estimated 0.00375 tKUB for Life and 0.04763 tKUB for all 15 if each succeeds on its first attempt. Deployment alone was estimated at 0.04323 tKUB before margin. These are planning figures. No spend is approved. A fee cap cannot guarantee a single transaction. Keep the web worker disabled.

Use counts persist on the item page. News is scoped to wallet and browser. Reopening on the same browser should show no repeat notice. New devices can show earlier news. Players can choose Show my nickname to other players. Opting out hides earlier names on refresh. Metadata excludes nicknames. On-chain addresses remain public.

### How to read npm run demo

The isolated example sets borrowed Dragon to depth 5 and Ice to depth 3 so both qualify. In the actual starter recipes, Life + Fire creates Dragon at depth 2. That Dragon would not qualify.

| Simulated example | Satang in team / input A / input B / result order |
|---|---|
| All eligible | 16/1/1/2 |
| Result has no holder yet | 18/1/1/0 |
| Identical eligible inputs and a different eligible result | 16/2/2 after grouping both inputs. Activity increases once. |
| No eligible holders | 20/0/0/0 |

Read every holder at one confirmed block. Refund when a required read fails. A loan returning itself earns no output share. Free, repeated, failed and refunded mixes distribute nothing.

### Paste into a fresh AI chat

> Read AGENTS.md, docs/team-en.md and Start here in docs/handoff.md. Check git status and current branch. Ownership is complete. Report remaining Task 10.8 gates and propose the next local check. Preserve existing changes. No shared database writes, push, deploy, signing or transaction without fresh explicit approval. Never print credentials.

## Event day and team roles · 15 Dec 2026

Check in at 09:00. Challenge at 09:45. Build from 12:00 to 17:00, exactly 5 hours.

[Organizer notes](event-facts.md) reflect LINE through 13 Dec. Pre-building allowed. Judging covers fun, creativity, AI, blockchain extension and presentation. Weights, web eligibility, selection method, submission format and cutoff, testnet sufficiency, pitch duration and KUB Studio APIs still need confirmation. English pitching allowed. Earlier team notes mention up to 3 members and 10,000 THB. Confirm prize terms before quoting.

| Bangkok time, 15 Dec | Official schedule |
|---|---|
| 09:00–09:45 / 09:45–10:00 | Check-in / opening and challenge |
| 10:00–10:30 / 10:30–10:50 | Tencent Cloud / Extend Interactive |
| 10:50–11:15 / 11:15–11:30 / 11:30–12:00 | KUB / Superteam Thailand / lunch |
| 12:00–17:00 / 17:00–18:00 | Build with mentors / Top 30 announcement |
| 18:00–20:45 / 20:45–21:00 | Live demos and final pitch / awards |

Suggested split, still unassigned. **Pitch** checks rules, captures the exact challenge and owns submission. **Demo** runs two phones, speaker, projector, hotspot and timed user tests. **Engineering** owns the clean build, challenge change, queue review and evidence. Keep one editor per file. Reserve the last 30 minutes for submission if the organizer confirms a 17:00 cutoff. Bring charger, mouse and signed-in AI accounts. Complete badge missions for the certificate.

Each member should check the organizer form for ElevenLabs Creator, 1 month and 131,000 credits per person. The organizer listed Pro for first place (3 months, 600,000/month) and Scale for Best Project with ElevenLabs (3 months, 1,800,000/month). Both awards are team plans. Our 32 clips × 2 seconds = 64 seconds of synthesized audio. Reviewed ElevenLabs replacements remain pending.

## 120-second rehearsal

**Opening line** “If I discover Steam first and my friend uses it to make Cloud, who owns what? Let's try it on two phones.”

| Seconds | Action |
|---|---|
| 0–20 | Guest makes Fire + Water. Reverse it. Show unchanged quota on the repeat. |
| 20–45 | Show the same daily item on phone two and solve a genuine clue. If the world is empty, explain the unlock condition. |
| 45–65 | Compare two sounds. Show the silent /live screen. Explain prepared recipes and which provider is active. |
| 65–90 | Show another player's first use on an item page. Reopen the discoverer's board. Show KUB Scan only with a verified receipt. Otherwise read the actual status on screen. |
| 90–115 | Run `npm run demo`. Read the isolated 20-satang example. Free use distributes zero. |
| 115–120 | Invite the judge to choose the next pair. |

Use a tested hotspot before falling back to one local laptop. A loopback QR will not reach phones. Use known pairs during AI outages and guest entry if Google fails. Keep free play during RPC trouble. The earlier automated walkthrough is rehearsal footage only. Record the final two minutes after verification. For each of 5 testers log time, comprehension, reaching 30, desire to continue, willingness to pay and next-day return in the [runbook](demo-runbook.md).
