# WHAT THE MIX?! rehearsal and release gates

14 Dec 2026. Local rehearsal build only. Do not use QA handles, test totals or queued jobs as proof of real players or real mints. Pong approved a private GitHub transfer for the notebook. Any further push, public deployment or on-chain transaction requires separate approval.

## Ownership rehearsal

Pong approved the shared Neon migration and one guest check on 14 Dec. Drizzle migration `0001_fixed_proteus.sql` and the Fire + Water guest check passed. Keep automated rehearsals isolated.

Nicknames are off by default for existing and new players. Anyone who wants credit on the projector can open their nickname in the header and check **Show my nickname to other players**. Turning it off removes their name from past discoveries on refresh. NFT metadata omits nicknames. Minted wallet addresses remain public.

Have player two complete a pair they have never tried using player one's discovery. Reopen player one's board to show the new use. Reopening again on that browser should show nothing new. The item page keeps the total. Repeats and the discoverer's own mixes do not count. Keep the verified mint link ready even if no one discovers anything during the pitch.

If asked how this differs from Infinite Craft, say “Infinite Craft gives you a label. Here you own it, and you can see people using it.” Avoid claiming the mixing mechanic is new. “Queued” means the mint is pending. “Mint failed” means retries ended. The discovery stays in the book. Explain usage as activity, with no promise of income.

## Acceptance record

| Test | Observed locally | Required before event sign-off |
| --- | --- | --- |
| First combine in 30 seconds | Automated guest Fire + Water on Edge at 390 px took 1.32 s, 1440 px took 8.60 s including cold initialization. Ten crafts and reload succeeded per size. | Measure unassisted human comprehension by 10 s and first craft on actual phones. |
| Race for one discovery | PGlite tests produced one winner and one job. Hardhat rejected the second mint. | Repeat on a disposable Neon branch with independent connections. PGlite serializes queries. |
| Failure refunds | Injected HTTP 401, daily cap and exception. Each restored one debit. Failed required holder reads restore pack credit. | Confirm provider behavior in staging. |
| No AI key | 64 prepared pairs available. Known recipe succeeded during simulated provider outage. Local unknown recipes use a deterministic sample inventor. | Initial 30-pair Gemini review completed in isolation. Review the revised prompt before warming the shared cache. |
| Mint visible on KUB Scan | Blocked. Local ERC-721 tests cover authorization, uniqueness, transfer, attribution, metadata and no royalties. | Record contract, gas used and verified testnet URL below after approval. |
| Ownership and privacy | Local guest saved the switch across reload. Edge fixtures at 390, 1440 and 1920 px verified failed saves, world-first copy and one-time news. Shared Neon migration and private-by-default guest check passed. | Repeat with two real players and the projector. |
| Pack simulation | Transfer fixture preserved prior rows. New spends used updated wallet. 16 + 1 + 1 + 2 = 20 satang. No share for free, repeat, failed or refunded calls. | Repeat against real confirmed testnet holder reads after approval. |
| Loans, sounds and abandoned spends | Both eligible borrowed slots earn normally. Two recovery attempts restore one original-day debit. A settled attempt stays charged. Edge played two samples and the motif. Blocking samples preserved the motif. Reload, mute and projector stayed silent. | Check speaker clarity, unlock behavior and Lava Cat with real samples on two phones. |
| One daily draw across reset | Separate 390 px and 1440 px touch sessions saw Steam. The clock tests reject expired loans and preserve earned items. | Real device and tab-resume check around midnight Bangkok. |
| Second player can solve clue | One session crafted Cloud. Another saw Steam + ? and revealed Water by solving. Winning recipe retained. | Rehearse with real team activity and a saved mint link. |
| Five playtests | Not run. Automated test browsers do not count. | Fill the table below. |
| Backup video | Local walkthrough is a rehearsal only. | Pong records final two-minute version with real chain proof. |

## Before rehearsal

1. Confirm web eligibility, testnet acceptance, submission format and timing in the organizer channel. Check in from 09:00 on 15 Dec. Challenge reveal 09:45. Build window 12:00–17:00 Bangkok.
2. Use a separate Neon rehearsal database. Never copy local test activity into it. The linked Neon default branch was initialized on 13 Dec with 14 public tables and 64 recipes. Review any further schema or seed changes before applying them. Use a stable high-entropy SESSION_SECRET and NEXT_PUBLIC_APP_URL. Keep MINTER_PRIVATE_KEY in server secrets only. No production PGlite fallback.
3. Set AI_BASE_URL, AI_API_KEY and AI_MODEL together. For Gemini use `https://generativelanguage.googleapis.com/v1beta/openai` and the exact current Flash-Lite model ID from AI Studio. Confirm the account quota. Use `npm run warm -- --limit 30 --rpm 10`, review warm-review.csv, and remove a rejected undiscovered result with `npm run remove-element -- slug`. Check dependencies first. Continue with up to 270 more. Existing pairs persist across provider switches. The shared 2,000-call app ceiling includes retries and warm-up. Vendor limits can be lower. Keep fake recipes isolated from the live world.
4. Use `npm run sounds -- --elevenlabs` only offline with the registered account key. It stages two-second WAV files (wav_22050, no FFmpeg needed) in .data/review/v1. Listen to every clip, confirm usage rights and normalize before freezing and copying the approved v1 bank into public/audio/v1 for first release. Keep published versions immutable. The synthesized cat sounds whistle-like. Never claim the local bank uses provider samples.
5. Google is optional. Configure a Sapphire Devnet client, KUB testnet and the allowed HTTPS origin. Set NEXT_PUBLIC_WEB3AUTH_CLIENT_ID before building. Test sign-in, combine, sign out and return with the same Google identity. Block Web3Auth domains and check guest access. Guest items do not migrate.
6. Request separate approval for push, deploy and each testnet operation. Use a fresh tKUB-only minter. Check chain ID 25925, deployed contract roles, public metadata base URI and address. Configure approved MINT_DAILY_BUDGET_WEI and MINT_MIN_RESERVE_WEI as integer strings. Leave ENABLE_TESTNET_MINT unset until authorized. A signed attempt reserves its worst-case fee. Pending receipt checks and rebroadcasts reuse that transaction. Never clear a saved hash to retry. Low balance or budget defers unsent work. Recheck after Bangkok midnight. Audit the queue before enabling writes.
7. Have team members actually play to enable the first draw. Keep the persisted choice. Run `npm run warm -- --daily` after the draw and each reset. It skips known pairs and never awards discoveries. Have one player actually use the daily item. Save a verified prior item and the explorer receipt before the pitch. Never reroll for the stage.

Contract address, verified transaction URL, gas used, approved spend limit and minimum reserve are all **pending**.

## Mint readiness check on 14 Dec

**Keep automatic minting off.** The read-only Neon check found 15 queued jobs and one recipient. All recipients matched the original discoverer. Every winning recipe matched its item and appeared in the discoverer's solved pairs. No attempts, signatures, hashes, errors, fee reservations or missing jobs appeared. Life (element 13, Water + Spark) was first. Confirm the discoverer still controls that wallet before using it for the demo. Never ask for a guest key or redirect a claim.

**Planning estimates only.** The configured KUB testnet RPC returned chain ID 25925 and 30 gwei. A local Hardhat simulation used compiled Discovery bytecode, synthetic addresses and one recipient. With the app's 20% gas margin, the estimated fee reservation was 0.00375 tKUB for Life and 0.04763 tKUB for all 15 successful first attempts. A separate constructor estimate with a placeholder metadata URL was about 0.04323 tKUB before any margin. Actual gas, retries, URI changes and network conditions can change costs. Recheck before requesting approval.

**One approval per transaction.** A status poll or world-first can advance the queue when enabled. In an isolated PGlite simulation with a fake chain, a 0.004 tKUB daily cap allowed one job at 30 gwei and two at 15 gwei. A 0.06 cap with 0.07 balance and 0.01 reserve allowed all 15 at 30 gwei. At 0.013 balance the same reserve blocked the first job. These are test inputs only. Leave the app worker disabled for a single approved mint. Use a separately reviewed one-shot operation restricted to the approved item, recipient and maximum fee. Check the receipt before seeking approval for another attempt.

**Release prerequisites.** Local config lacked a testnet minter, contract address, public app URL and approved limits at review time. Confirm the final HTTPS origin, a dedicated tKUB-only sponsor and its balance, contract roles, and exact limits. The deployment script uses the same account for admin and minter and reads the mint-enable flag. Isolate any approved deployment process from the running web app. Never turn on the web worker to run the deploy script.

## Two-minute run without a new world-first

| Time | Action |
| --- | --- |
| 0–20 s | Open the guest board. Ask the judge to make a known pair. Replay it in reverse and show the unchanged balance. |
| 20–45 s | Show the same daily ingredient on phone two. Read a genuine hint. Complete its winning recipe to reveal the partner. |
| 45–65 s | Demonstrate two different item sounds and point to the silent projector. Explain prepared recipes and provider-generated new pairs honestly. |
| 65–90 s | Open the saved item and its verified KUB Scan link. The server picks the first valid claim. The token records that award and can transfer. Skip this proof if unavailable. |
| 90–115 s | Run `npm run demo`. Point to Dragon, Ice and Ice Dragon. Simulated pack use pays 16/1/1/2 satang. The loan qualifies. A free use distributes nothing. |
| 115–120 s | Return to the game and let the judge choose the next pair. |

If Wi-Fi fails, switch the laptop and phones to a tested hotspot. Verify the HTTPS URL before showing the QR. If that fails use the local board or the saved backup. A loopback QR cannot reach another device. If AI fails use known pairs. If RPC fails keep playing on free quota and show queued state. If Google fails use guest. Do not promise a refund for an unconfirmed request. Refresh the book, wait for the 60-second reservation expiry and retry the identical pair.

## Playtest sheet

| Tester | Understand by 10 s | First craft (s) | Reached 30 | Continue | Buy 100 for 20 THB | Next day |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Unknown | Unknown | Unknown | Unknown | Unknown | Unknown |
| 2 | Unknown | Unknown | Unknown | Unknown | Unknown | Unknown |
| 3 | Unknown | Unknown | Unknown | Unknown | Unknown | Unknown |
| 4 | Unknown | Unknown | Unknown | Unknown | Unknown | Unknown |
| 5 | Unknown | Unknown | Unknown | Unknown | Unknown | Unknown |

Hold the event-ready tag until real evidence is available. Start the challenge branch from that verified tag on event day.
