# WHAT THE MIX?! | Team and AI handoff
14 Dec 2026 · AI Arcade on KUB Chain · Bangkok · [ภาษาไทย](team-th.md)

## Read in 30 seconds

Drag Fire onto Water. You get Steam. Now imagine that someone else uses your discovery tomorrow. You can see how often that happens. **The first player to discover an item earns the claim.** The server decides who was first. A transferable 1-of-1 ERC-721 is the planned testnet proof. A queue entry proves no mint.

**Playable locally.** Guest entry, recipe book, daily loan, hints, sounds, silent projector, private nicknames and use counts work locally. Shared Neon passed one approved guest check. No public game URL, verified KUB mint, paid checkout or human playtest results are recorded. The mixing mechanic is familiar. Demonstrate what happens to the discovery after the first mix.

**15 Dec** · Check in at 09:00. Get the challenge at 09:45. Build from 12:00 to 17:00, exactly 5 hours. Confirm submission rules before building. Assign pitch, demo and engineering owners. Save a backup recording.

## Numbers to use in the pitch

| Measure | Value and meaning |
|---|---|
| Opening | 4 starters at depth 0 (Fire, Water, Stone, Spark). 64 prepared pairs. Preparing a recipe leaves the discovery open. |
| Quota | 30/day free per player. Reset at 00:00 Asia/Bangkok. Reversing or repeating a solved pair costs 0. A new pair costs 1 even when the result exists. |
| Pack proposal | 100 for 20 THB equivalent in KUB. That is 0.20 THB or 20 satang per new pair. Use free quota first, then opt in. Purchases disabled. |
| Simulated split | Team receives at least 80% gross. Current holders share at most 20%. For 100 eligible spends that is 16 THB and 4 THB. No resale royalty, cash balance or withdrawal. |
| Evidence | Last approved Neon check on 14 Dec after migration 0001. Steam took free balance from 30 to 29 and book from 4 to 5. Both players private. Solved pairs rose from 15 to 16. Mint jobs stayed at 15. These are test records. |
| Validation | 0 of 5 planned human tests recorded. Aim for unassisted understanding by 10 seconds and first mix within 30 seconds. Automation does not measure comprehension. |

## What counts and who gets credit

A player can use an item without holding its NFT. A later finder gets book access. The original discovery stays attributed after a transfer. Another player's first completion of a pair using that item counts as one use. A different pair by that player adds one more. A repeated pair, a failed attempt or the discoverer's own mix adds zero. Dragon + Dragon counts once for activity and can fill two paid input slots. The item page keeps the total. The welcome message shows changes since the last view in that browser for that wallet. It can reappear on another device. Nicknames default off. Turning visibility off hides earlier public names on refresh. Wallet addresses on-chain remain public. Metadata omits nicknames.

**Daily play.** One shared non-starter at any depth, once per Bangkok date. An empty world needs a real discovery first. Avoid yesterday's item when alternatives exist. The loan expires at midnight. Earned items and solved pairs stay. Returning the borrowed item as its own output grants neither permanent access nor an output share. The latest 5 qualifying first discoveries show clues. Solve the original winning pair to reveal the missing partner. A draw pays zero. No rerolls for a demo.

**Ledger examples in satang.** Each row represents one successful new pair paid from a simulated pack. In the first row Dragon can be borrowed.

| Pair | Team / A / B / result | Arithmetic |
|---|---|---|
| Dragon + Ice gives Ice Dragon, all eligible | 16/1/1/2 | 20 total |
| Same example with a newly created, unminted result | 18/1/1/0 | 20 total |
| Dragon + Dragon gives a different eligible result | 16/2/2 grouped by team / Dragon / result | 20 total |
| Nobody qualifies | 20/0/0/0 | 20 total |

Depth is 1 + max(parent depths), fixed at creation. A slot needs depth ≥ 3, a minted token and a current holder other than the payer or protocol. Read all holders at one confirmed block. Ineligible amounts go to the team. If a required read fails, refund. Transfers affect only later spends. Free, repeated, failed and refunded mixes distribute zero. Even 1,000 eligible input slots at 1 satang total only 10 THB. Use counts do not predict income. Real payments, a marketplace and a possible 5% fee are outside the demo.

## Event day and owners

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

| Seconds | Action |
|---|---|
| 0–20 | Guest makes Fire + Water. Reverse it. Show unchanged quota on the repeat. |
| 20–45 | Show the same daily item on phone two and solve a genuine clue. If the world is empty, explain the unlock condition. |
| 45–65 | Compare two sounds. Show the silent /live screen. Explain prepared recipes and which provider is active. |
| 65–90 | Show another player's first use on an item page. Reopen the discoverer's board. Show KUB Scan only with a verified receipt. Otherwise state that minting is pending. |
| 90–115 | Run `npm run demo`. Read the isolated 20-satang example. Free use distributes zero. |
| 115–120 | Invite the judge to choose the next pair. |

Use a tested hotspot before falling back to one local laptop. A loopback QR will not reach phones. Use known pairs during AI outages and guest entry if Google fails. Keep free play during RPC trouble. The earlier automated walkthrough is rehearsal footage only. Record the final two minutes after verification. For each of 5 testers log time, comprehension, reaching 30, desire to continue, willingness to pay and next-day return in the [runbook](demo-runbook.md).

## Resume in Claude Code or Codex

Open the project root. Read [AGENTS.md](../AGENTS.md), [latest state](handoff.md), [base spec](superpowers/specs/2026-12-13-ai-crafting-arcade-design.md), [ownership amendment](superpowers/specs/2026-12-14-ownership-visible-design.md) and [task list](superpowers/plans/2026-12-13-ai-crafting-arcade.md). Feature baseline `4b5661c` on `codex/ai-crafting-arcade`. Use current HEAD for docs. Ownership plan finished through Task 4 Step 5. Keep [P] decisions. Log [C] changes in the spec. Test first and commit each task.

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

**Remaining gates in order.**

1. Task 10.8 requires fresh approvals. Shared Neon already has migrations 0000 and 0001 and seed data. Skip initial setup there. No fake recipes, QA players, rehearsal overrides or automatic warm-up there. [Queue audit](demo-runbook.md#mint-readiness-check-on-14-dec) found 15 unsent jobs for one recipient. Confirm wallet access and sponsor limits. Keep automatic minting off. World-first and board now distinguish “Mint failed” from “Queued”. Repeat concurrency test on disposable Neon with independent connections.
2. KUB testnet only, chain ID 25925. Contract address, measured gas, explorer receipt, approved daily budget and reserve remain unknown. Keep ENABLE_TESTNET_MINT unset. Never clear a signed transaction hash. Ask Pong separately before any further push, Neon migration, deploy or each on-chain action. This migration approval covers only private GitHub transfer.
3. Task 11.5 needs real phone audio, mute, unlock, missing assets, Lava Cat and silent projector. Task 12.3 needs deployed Google return and blocked-provider guest fallback. Task 13.2/6/7/8 needs live acceptance, two-phone rehearsal, five tests, final backup and only then the event-ready tag.

**Limits and evidence.** See [game constants](../src/config/game.ts), [use counter](../src/lib/uses.ts) and [split](../src/lib/combine/rewards.ts). Limit 2 combines per player per second. Shared AI cap 2,000 calls/day includes retries and warm-up. One 8-second deadline with 5 seconds for a nonfinal provider. Up to 9 keys. A pending debit expires after 60 seconds. Refresh and retry the identical pair. A settled spend stays charged. Mint worker lease 30 seconds, failure threshold 5 attempts.

Isolated Gemini sample gave 21 distinct names from 30 pairs. A later 7-pair check returned Geyser 3 times. HTTP 429 appeared after 14 calls about 2.2 seconds apart in one run. Confirm account quota. Review 30 pairs at 10 rpm before up to 270 more. The 300-pair warm-up is pending. Daily warming covers up to 4 starters plus the self-pair. No warm-up confers discovery. No human or chain claims from fixtures.

**Paste into a fresh chat**

> Read AGENTS.md, docs/team-en.md and Start here in docs/handoff.md. Check git status and current branch. Ownership is complete. Report remaining Task 10.8 gates and propose the next local check. Preserve existing changes. No shared database writes, push, deploy, signing or transaction without fresh explicit approval. Never print credentials.
