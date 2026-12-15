# AI Arcade on KUB Chain: handoff (อัปเดต 2026-12-14)

**เพิ่งเข้าทีม เริ่มที่ [คู่มือภาษาไทย](team-th.md) หรือ [English / AI](team-en.md)** เลือกอ่านตามมุมที่สนใจได้เลย

| มุมมอง | ลองนึกภาพตาม |
|---|---|
| ผู้เล่น | เอาไฟผสมน้ำได้ไอน้ำ แล้วเอาไอน้ำผสมน้ำอีกทีจะได้อะไร? |
| เจ้าของ | ถ้าเพื่อนใช้ไอน้ำของเราไปสร้างเมฆ เราได้เครดิตอะไรบ้าง? ทีมเกมจะอยู่ได้ยังไง? |
| ผู้ออกแบบระบบ | ทำยังไงให้คนมาทีหลังยังมีของให้ค้นพบ และทำไมยอดใช้ 2 ครั้งอาจมาจากเพื่อนคนเดียว? |
| Dev | เครื่องใหม่เปิดเกมยังไง อะไรทดสอบแล้ว และทำไมงานออก NFT ทั้ง 15 งานยังต้องรอ? |

ด้านล่างเป็นบันทึกการตัดสินใจของทีม เก็บไว้ดูที่มาของกติกาและผลทดสอบ ยึดสถานะล่าสุดใน Start here ก่อนอ่านแนวคิดเดิม

ไอเดียเก่า "ครัวไทยไม่รู้จบ" (`idea-brief.md`) ตัดทิ้งไปแล้ว เก็บไว้ดูเป็น reference เท่านั้น

---

## Start here (Codex, 2026-12-14)

Current team brief and numbers in [Thai](team-th.md) and [English for Claude Code and Codex](team-en.md). Use these and the latest dated checks for implementation status. Older sections below include design targets and historical decisions.

1. **Visible ownership is complete** through Task 4 Step 5 in `docs/superpowers/plans/2026-12-14-ownership-visible.md`. Pong approved migration 0001 and one guest check on 14 Dec. Both passed. The shared Neon database is already seeded and migrated. Never use rehearsal overrides, fake recipes or automated players against shared Neon.
2. **Next gate is Task 10 Step 8** in `docs/superpowers/plans/2026-12-13-ai-crafting-arcade.md`. [Read-only queue audit and fee rehearsal](demo-runbook.md#mint-readiness-check-on-14-dec) complete. Confirm access to the original recipient wallet. Keep automatic minting off. No public deployment or real KUB mint is recorded. Obtain separate approvals first.
3. **Stop and ask Pong before:** migrating Neon, pushing, deploying, or any on-chain transaction. Each needs its own yes.
4. **Do not reopen the game idea.** Pong went through it on 14 Dec. See the 2026-12-14 entries in the decisions log.
5. Local checks on 14 Dec passed 102 tests, typecheck, lint, production build and Edge sandbox checks. See [ownership design](superpowers/specs/2026-12-14-ownership-visible-design.md) and [demo runbook](demo-runbook.md).
6. **Guest claim with Google (Claude, 2026-12-15)** is built locally per `docs/superpowers/plans/2026-12-15-guest-claim.md`: guests 15 free mixes a day, Google 25; guest world-first mints are held until the guest links Google; linking is swap only (`google_has_progress` if the Google wallet already has a row). Migration `0003_guest_claim` adds `players.account_kind` and is **not run on Neon**. After it runs, existing players start as guest (15 today) and the 15 queued jobs are held until their owner links Google. Needs Pong's yes before migrating, pushing or deploying.

---

# ส่วนที่ 1: บันทึกแนวคิดเดิมและเป้าหมาย

## ตัดสินใจแล้ว (Pong, 13 ธ.ค.)
- ชื่อเกม **WHAT THE MIX?!**
- ผสมฟรีวันละ 30 ครั้ง แพ็ค 100 ครั้ง 20 บาท ทีมรับอย่างน้อย 80% ผู้ถือ NFT รับรวมสูงสุด 20% จากการใช้แพ็ค ตัด Royalty ผู้ค้นพบออก
- สร้างเกมให้ครบก่อนวันงาน หน้าตาแนว arcade neon มืด
- รายละเอียดสำหรับสร้าง: `superpowers/specs/2026-12-13-ai-crafting-arcade-design.md`

## ยังต้องตัดสินใจ
- ใครทำส่วนไหน (pitch / design / build)

## งาน
AI Arcade on KUB Chain, กรุงเทพ, 15 ธ.ค. 2026, 09:00-21:00 (เวลา build ในงาน 12:00-17:00 = 5 ชม. แต่**สร้างเกมมาก่อนได้**), ทีมไม่เกิน 3 คน
- ข้อมูลงานล่าสุดจาก LINE OpenChat อยู่ใน `event-facts.md` (ถ้าขัดกับไฟล์นี้ ยึดไฟล์นั้น)
- Host: KUB Chain + Superteam Thailand
- Partner: Tencent Cloud, ElevenLabs, Tether
- โจทย์: เกม AI บน chain
- รางวัล 10,000 บาท
- เกณฑ์: ความสนุก, ความคิดสร้างสรรค์, การใช้ AI, การต่อยอดกับ Blockchain, การนำเสนอ (สัดส่วนคะแนนแจ้งในวันงาน)

## ไอเดียเกม
เกมรวมของแนว crafting ชื่อและภาพเป็นของเราเอง ไม่ก๊อปเกมไหน เริ่มจากของพื้นฐานไม่กี่ชิ้น ลากสองชิ้นมารวมกัน AI คิดผลลัพธ์ให้ รวมได้ไม่รู้จบ ธีมสากล ไม่ผูกกับไทย
- **ของใหม่ระดับโลก** คือของที่ยังไม่เคยมีใครในโลกรวมได้มาก่อน คนแรกที่รวมได้จะได้ NFT ชิ้นเดียวในโลก (mint ฟรี เราจ่ายค่า gas ให้)
- คนที่รวมได้ทีหลังได้แค่สำเนาเข้าสมุดตัวเอง ไม่ได้ NFT
- NFT ซื้อขายได้ (ตัดสินใจแล้ว) แต่ห้ามมีการจ่ายเงินลุ้นของหายาก ขายได้แค่แพ็คราคาคงที่

## เล่นยังไง นับยังไง
- 1 ครั้ง = กดรวม 1 ครั้ง ผลจะเป็นของใหม่หรือของซ้ำก็นับเท่ากัน
- สูตรที่เราเคยรวมแล้ว กดซ้ำฟรี ไม่หักโควต้า
- เล่นฟรี 30 ครั้ง/วัน
- แพ็ค 100 ครั้ง = 20 บาทเทียบเท่า KUB สิทธิ์ไม่หมดอายุ เดโมจำลองยอดเท่านั้น ไม่มีการรับหรือถอนเงินจริง

## เงินไหลยังไง
เทียบกับการส่งพัสดุ:
- **ค่า gas = ค่าส่งไปรษณีย์** เป็นของ KUB network เราแตะไม่ได้
- **ค่าแพ็ค = ราคาของในกล่อง** เราตั้งเอง
- **Bitkub = ไปรษณีย์ + ร้านแลกเงิน**

รายละเอียด:
- การรวมของเกิดบน server ของเรา ไม่ลง chain เลยไม่มีค่า gas
- เกมทำบน KUB Testnet ทีมออกค่า Gas ตอน Mint ส่วนแบ่งจำลองบันทึกในฐานข้อมูล ไม่ส่งธุรกรรมทุกครั้งที่ผสม
- ทีมยังต้องหักต้นทุน AI เสียง ระบบ และ Gas ออกจากรายรับ

## เจ้าของ NFT ได้อะไร

เมื่อผู้เล่นใช้สิทธิ์จากแพ็คผสมคู่ใหม่สำเร็จ 1 ครั้ง คิดมูลค่า 20 สตางค์

| ผู้รับ | สตางค์ |
|---|---:|
| ทีมเกม | 16 |
| ผู้ถือ NFT วัตถุดิบชิ้นแรก | 1 |
| ผู้ถือ NFT วัตถุดิบชิ้นที่สอง | 1 |
| ผู้ถือ NFT ผลลัพธ์ | 2 |

- เฉพาะ NFT ที่ Mint แล้ว มี depth ตั้งแต่ 3 และผู้ถือคนละคนกับผู้ใช้แพ็ค ส่วนที่ไม่มีสิทธิ์กลับเข้าทีม
- วัตถุดิบยืมที่เข้าเกณฑ์ได้ส่วนแบ่งเท่าของถาวรเมื่อใช้แพ็ค ช่องละ 1 สตางค์ ถ้าใช้ Dragon สองช่อง ผู้ถือได้รวม 2 สตางค์ การสุ่มเฉย ๆ ไม่จ่ายเงิน
- ผสมจากสิทธิ์ฟรี สูตรซ้ำ ผสมล้มเหลวหรือคืนสิทธิ์ ไม่เกิดส่วนแบ่ง
- ผู้ค้นพบคนแรกมีชื่อในประวัติ เมื่อโอน NFT ส่วนแบ่งครั้งถัดไปเป็นของผู้ถือใหม่ ยอดที่สะสมไปแล้วอยู่กับผู้ถือเดิม
- ไม่มี Royalty ตอนขายต่อ ตลาดซื้อขายยังไม่อยู่ในเดโม

## Global Ingredient
- ทุกวันสุ่มของที่มีคนค้นพบแล้ว 1 ชิ้นให้ทุกคนยืมบนกระดานปกติ ไม่จำกัด Depth ยกเว้นของเริ่มต้นที่ทุกคนมีอยู่แล้ว
- ยืมฟรีถึงเที่ยงคืนเวลาไทย ผสมคู่ใหม่ใช้โควต้าตามปกติ ไม่แจก NFT หรือโควต้าเพิ่ม
- เก็บผลลัพธ์ที่สร้างได้ถาวร ถ้าผสมแล้วได้ของยืมชิ้นเดิมกลับมา ของนั้นยังเป็นของยืม กรณีได้ของยืมชิ้นเดิมกลับมา งดเฉพาะส่วนแบ่งผลลัพธ์ ช่องวัตถุดิบยังคิดปกติ
- ถ้ามีของในสมุดถาวรอยู่แล้ว ใช้สำเนาถาวรตามกติกาปกติ
- เก็บประวัติสูตรไว้ถาวร แม้หมดเวลายืมแล้ว วันหลังมีวัตถุดิบครบ ผสมสูตรเดิมซ้ำฟรีและไม่จ่ายส่วนแบ่งซ้ำ
- Living Discovery แสดงสิ่งที่คนค้นพบครั้งแรกวันนี้จากวัตถุดิบประจำวัน ซ่อนอีกส่วนของสูตรจนผู้เล่นทำสูตรเดียวกันได้

## ElevenLabs
- ทุกชิ้นมีเสียงประจำตัว ปัจจุบันใช้เสียงสังเคราะห์ 32 เสียง มีแผนเปลี่ยนเป็นเสียงที่คัดจาก ElevenLabs ผสมบนเครื่องผู้เล่น เพิ่มทำนองเฉพาะชิ้น
- จอใหญ่แสดงชื่อคนและของที่ค้นพบ ตัดเสียงประกาศรายคน เสียงเล่นเองเมื่อเผยของประจำวันและผลผสม ไม่มีปุ่มเล่นเสียงแยก ปิดเสียงได้

## ขอบเขตที่วางไว้สำหรับเดโมและสไลด์
- **เป้าหมายเดโม (ยังรอทดสอบ mint):** login, ผสมของด้วย AI, mint NFT บน testnet, จำลองส่วนแบ่งจากแพ็ค, Global Ingredient, เสียงไอเทม และจอค้นพบสด
- **ใส่สไลด์:** ตลาด NFT, ข้อเสนอค่าตลาด 5%, season, แบรนด์สปอนเซอร์, ตัวเลข tx, KUB L2

## ต้องทำก่อน 15 ธ.ค.
1. ให้ 5 คนลองเล่นเอง จับเวลาผสมครั้งแรก ดูว่าเล่นครบ 30 ครั้งไหม ถามว่าอยากเล่นต่อและยอมซื้อ 100 ครั้งราคา 20 บาทไหม
2. เช็คค่า gas จริงบน KUB testnet
3. ทดสอบ Guest ก่อน Google เตรียมลิงก์ Mint จริงบน Testnet สำหรับเดโม ขออนุญาต Pong ก่อนส่งธุรกรรม
4. ลงทะเบียนรับ ElevenLabs Creator Plan ฟรี (รายบุคคล ทุกคนในทีมควรลง ลิงก์ Google Form อยู่ในประกาศ 10 ธ.ค. ใน OpenChat)

---

# ส่วนที่ 2: Details (for AI and anyone who wants the full reasoning)

## How to continue (for AI agents)
- Start with the dated status at the top and the team briefs. Part 1 describes the concept. Sections below give the numbers and reasons.
- Status legend: DECIDED = team agreed. RECOMMENDED = assistant pick, team not yet confirmed. PROPOSED = idea only. KILLED = rejected.
- Team workflow: spec, plan, new chat, execute. Follow the approved design and ordered task list. Only log new user decisions as DECIDED.
- Do not change DECIDED items without the team. Log new decisions here with a date.
- Honest weak spots are required. Do not oversell. Keep the fun (Infinite Craft-level casual fun).

## Event
"AI Arcade on KUB Chain", Bangkok, 15 Dec 2026, one day (09:00-21:00, on-site build 12:00-17:00 = 5 hours; pre-building is allowed, see `event-facts.md`), team of up to 3 (lead: strong C++, basic web, beginner Solidity). Hosts KUB Chain (Bitkub's EVM chain, gas paid in KUB) + Superteam Thailand. Partners: Tencent Cloud, ElevenLabs, Tether. Theme: "AI-powered on-chain game", "create games on-chain and drive their growth". Prize 10,000 THB. Judging: fun, creativity, AI use, blockchain extension, presentation (weights given on the day). Business-flavored event.
Tech facts: KUB testnet chain ID 25925, RPC https://rpc-testnet.bitkubchain.io. MetaMask Embedded Wallets (Web3Auth) has a Bitkub guide. No confirmed paymaster on KUB. KUB also has a Layer 2.

## Constraints
- The fun must stay. Do not tone the idea down.
- No real-money gambling (illegal in Thailand). Team is 18+ (2026-12-12), but players of a public game can be minors.
- Say what to pre-build, what to build in the 5 on-site hours, and what goes on slides.

## Game idea (DECIDED)
Open-ended AI crafting game in the Infinite Craft genre (original name/art, not a copy). Start with a few basic elements; drag two together; an LLM invents the result. Everything combines with everything, so it never dead-ends. Theme: GLOBAL, not Thai-only.
Alternative mentioned earlier: an "X beats Y" style AI game. Not pursued.

## Advisor results (2026-12-11, 3 independent agents: economy designer, skeptic, KUB business)
- Gas goes to the KUB network and cannot be skimmed or split. Game revenue = a separate explicit fee. Duplicate combines = cache hit, no LLM call, no tx.
- Only key events go on-chain. ~0-2 tx/player/day. Gas guess ~0.0025 KUB/tx (25 gwei x 100k gas), UNVERIFIED.
- Never sell a chance at a rare outcome. Paid = fixed-value packs or cosmetics.
- People want "I was first" + their name, not the recipe.
- Earlier balance ideas included seasonal resets and wallet caps. These remain outside the build. The minimum depth for holder shares is 3.
- Stage metric for KUB: wallets created, day-2/day-7 return, tx/day, KUB held. Not revenue.
- Clash: skeptic wanted soulbound NFTs (Thai loot-box ruling relies on nothing being cash-exchangeable: https://www.tilleke.com/insights/thailand-confirms-in-game-loot-boxes-do-not-constitute-gambling). Resolved below.

## Decisions log
- 2026-12-11 DECIDED: NFT = TRADEABLE (lead accepts speculation as normal on a financial platform). Mitigation: no chance-based paid outcomes, fixed-price packs only.
- 2026-12-11 OPEN DOUBT: will real people play this? Validate with 5 crypto-using friends before 15 Dec.
- 2026-12-12: team all 18+.
- 2026-12-13 FACT: organizer confirmed pre-building is allowed; on-site build is 5 hours, not 6-8.
- 2026-12-13 DECIDED (Pong): keep 30 free/day, pre-build, demo-ready dark neon. Supersede the original pack and holder reward model with 100 for 20 THB, 80/20 paid-only split to current holders and no discoverer royalty. Every item has its own sound.
- 2026-12-13 DESIGN CHOICE: pre-generate a fixed sound bank and mix locally. Retire per-discovery speech. A possible 5% marketplace fee remains unapproved.
- 2026-12-13 DECIDED (Pong): Global Ingredient replaces the daily challenge. Keep the unrestricted depth draw and no extra daily reward credits.
- 2026-12-13 DECIDED (Pong, revised): borrowed inputs receive the same 1 satang per eligible pack-funded slot as permanent inputs. Retire the prior exemption because that same pair stays free on subsequent uses. No payment for the draw alone.
- 2026-12-13 DECIDED (Pong): add Living Discovery, guest-first entry, automatic sound on reveal, no audio button, robust budgets and a demo independent of a fresh world-first.

- 2026-12-14 DECIDED (Pong): keep WHAT THE MIX?!. Pong finds it too close to Infinite Craft and looked for another core. Reason for keeping it: mixing something new makes you the owner automatically, with no extra step. Known weak spot: the core mechanic is not original. Say so if asked; never pitch it as new.
- 2026-12-14 KILLED: craft an answer to a daily crisis (a feature, not a new core), item duels (InfinityWars did it), Word Tower (less fun, chain forced), fusing only with another person (too much friction), one-line drawing read by AI (no instant payoff, heavy AI use, drawing games exist), slash by absurd rule (players will not write rules, and sample rounds were not fun). Also shown and not chosen: "how do you die today" and one shared world to dig.
- 2026-12-14 DECIDED (Pong): tell players a world-first is theirs, tell them when others used their discoveries, and let each player choose whether their nickname is shown. Assistant's calls: nickname off by default, never in NFT metadata, seen counts kept in the browser.
- 2026-12-14 NOTE: an item used a lot earns more only at depth 3 or deeper and only from pack spends. At 1 satang per input use, 1,000 uses pay 10 THB. Do not pitch holding NFTs as income.

## Current economy (not player-tested)
- 1 play = 1 combine, new or duplicate result. A world-first discovery is an outcome, not a separate action.
- Re-doing a recipe already in your own book = free, instant, no reward to owners.
- Free: 30 combines/day (~10 min casual play).
- Paid: 100 combines for 20 THB equivalent in KUB. Testnet simulation only. Spend free quota first, then opt-in pack credits.
- World-first discovery = first player to claim an undiscovered, non-start item. Seeds and warmed recipes are eligible. Finder gets the 1-of-1 NFT.
- A new pair with an existing result costs one free or pack credit. The player gets book access without an NFT.

## Holder shares (DECIDED)

- 16/1/1/2 satang from each successful new pair funded with a pack: team, input A, input B, result. Maximum 4 THB to holders and minimum 16 THB gross to team per fully spent pack. No allocation from free uses, repeats, failed or refunded spends.
- For each slot, pay the current NFT holder at a single confirmed block snapshot. Depth below 3, self, protocol and unminted slots revert to team. Borrowing does not disqualify an input. Each input slot counts even when identical. On failed reads for eligible minted slots refund the reservation.
- A transfer changes future recipients only. Discovery history and past wallet credits stay intact. No points, pooled distributions, resale royalty or holder credit awards. Popularity stats are separate from simulated earnings.
- Off-chain integer simulation, no cash balance or withdrawal. Team sponsors testnet mint gas. Testnet pack purchase is stretch only. A real payment or revenue-sharing launch requires separate approval, compliance and cost review.
- Replaced the earlier model because free accounts could create claims against paid revenue. Even a payer controlling all eligible recipient wallets receives at most 4 THB back per fully spent 20 THB pack, excluding resale activity. Abuse of free AI, gas and popularity metrics remains a risk.

## Global Ingredient (DECIDED)
- One shared daily loan at any depth. Draw once per Bangkok date from discovered non-starters. Avoid consecutive repeats if possible. Leave the board playable when no item qualifies.
- A loan gives temporary access only. Never mint or transfer an NFT for borrowing. Check permanent access first. A loan cannot turn itself into permanent access by returning the borrowed item as output. Such an output also gets no share.
- Pack examples with eligible inputs: 16/1/1/2 satang for team/A/B/result even if either input is borrowed. Dragon + Dragon with a distinct eligible result gives 16/2/2 to team/Dragon/result. With an unminted result, 18/1/1/0. No split on free quota or repeats. Winning a draw can increase exposure but never credits a wallet directly.
- Keep separately earned copies and crafted results at midnight. See spec section 3 for the full rules.
- Keep recipe history after expiry. Once the inputs are accessible again, repeating the same pair stays free even after a loan becomes permanent.
- Living Discovery shows today’s actual first discoveries with the shared ingredient. Store the winning recipe and Bangkok request day. Reveal the hidden partner to a player who completed that pair. Count both loan and permanent uses. Treat it as a hint because on-chain data is public.

## ElevenLabs sound design

- Prepare 32 reviewed two-second samples offline with ElevenLabs. Reuse them through a versioned Web Audio mix and a permanent item-specific motif. Starts and discoveries have sound, without rarity tiers. Missing key or asset uses a local synth.
- Text-only projector feed, no speech queue. No runtime provider calls for audio. Demonstrate how both ingredients are audible in Lava Cat. Automatically play once on daily reveal and on each successful result. Respect mute and browser unlock, avoid duplicate playback on refresh or feed events.
- Budget at [ElevenAPI list rates](https://elevenlabs.io/pricing/api): 64 seconds at $0.12 per minute costs $0.128 of usage before retries, subscriptions and hosting. Event credits are separate. Check detailed terms before distribution.

## Build vs slides
Build (pre-build before 15 Dec, finish on site):
1. Start with guest play and one-tap entry. Google is secondary and uses a separate wallet.
2. Off-chain combine with one 8-second AI deadline, recoverable pending debits and an independent AI budget. Implement Global Ingredient and Living Discovery immediately after the board.
3. Warm the four starter pairs with the chosen daily ingredient plus its self-pair. Keep warm-up distinct from player discovery.
4. ERC-721 testnet mint under a separate sponsor budget and reserve. Ask before deploy, push or any on-chain transaction.
5. Simulated pack splits based on current holders, silent visual feed and local automatic sounds.
6. Rehearse with a real discovery on two phones, a verified mint link and a labeled simulated receipt. A live world-first is optional.
Slides: possible marketplace fee, seasons, brand sponsors, tx projections and KUB L2.

## Weak spots
- No value without scale.
- AI cost applies to uncached pairs even when the result already exists. Free players also consume server capacity and mint gas.
- Offensive/duplicate LLM names need a filter + canonicalisation.
- Old-player advantage (see balance rules above).
- Unproven that real people will play.
- Venue wifi: record a backup demo video.

## Open items
- Team agrees on roles for pitch, design and build.
- Verify gas per mint on KUB testnet (gas price read 2026-12-13: 30 gwei).
- Rehearse guest and Google login. Secure approval before any testnet transaction.
- Each member registers for ElevenLabs credits (Google Form in OpenChat, 10 Dec).
- 5-friend validation.

- 2026-12-13 IMPLEMENTATION: Local development uses a single file-backed PGlite process. Chain writes stay disabled by default. Keep ENABLE_TESTNET_MINT unset until approval.
- 2026-12-13 LOCAL CHECK: Hardhat simulated transfer passed. No KUB deployment, contract address, gas measurement or verified transaction yet. The UI keeps awards queued while writes are disabled. Local database records are test activity only.
- 2026-12-13 AUDIO: v1 ships 32 synthesized placeholders. Reviewed short excerpts and a Lava Cat mix. The whistle-like cat needs the real meow before rehearsal. Generate privately to .data/review/v1 and audition before replacing any bank files. Never claim these local sounds were generated by ElevenLabs.
- 2026-12-13 REHEARSAL: Local browser capture runs 120 seconds with guest, drag, free repeat, daily clue, Lava Cat, silent projector and an isolated 20-satang receipt. All recording users were automation. See docs/demo-runbook.md for outstanding gates. No public proof or human playtest results.
- 2026-12-13 QA: Use ARCADE_REHEARSAL=true for browser automation and an unset DATABASE_URL. Default local store .data/world is independent of automated players. A matching first daily draw plays only once. A lost commit acknowledgement is reconciled against the reservation before reporting a refund.

- 2026-12-13 LOCAL STORAGE: A clean checkout lacked the parent of the embedded database, causing ENOENT on initial migration. Create .data recursively only after excluding configured Neon and production. Verified a fresh isolated PGlite world with the real guest, combine and profile APIs, including a free repeat and book persistence after reload.
- 2026-12-13 UI: Pong requested Minimal Neon Sandbox. Each copy has its own board ID and relative position. The opening pair starts guest play directly. Drop on a target or tap two items to craft. Only those copies are replaced. Return a piece to the book to remove it. Expanded phone book allows vertical scrolling and tapping. Collapse for dragging. Positions last until reload. Permanent inventory and balances remain server-backed.
- 2026-12-13 UI CHECK: Edge automation on an isolated local PGlite server completed five crafts at each of 390, 1440 and 1920 px, leaving 26 free after one repeat. Verified guest reload, inventory and balance. First gesture to Steam took 1.02 s, 3.20 s and 1.00 s respectively. These timings exclude reading time. Human comprehension and physical device checks remain open. scripts/sandbox-check.mjs exercises refunds, daily hints, world-first and the other interaction states with API fixtures.
- 2026-12-13 TITLE: Pong specified WHAT THE MIX?! including uppercase and punctuation. Verified the board, tab, projector and wallet message.
- 2026-12-13 NEON: Linked summer-meadow-57976429 in org-rapid-pond-63403324 with agent codex. The empty default branch was migrated and seeded with 14 public tables, four starters and 64 recipes. No local accounts, discoveries or unreviewed recipes were copied. The local dev server restarted with Neon and a fresh session secret. Existing browser guests need to enter again. The former PGlite database remains under .data/world. Never use the default branch for automated player tests. No web or contract deployment occurred.
- 2026-12-13 AI: Verified Google AI Studio with the game client in an isolated in-memory database. The 30-pair sample returned 21 distinct names. Revised the prompt for pair-specific results. A seven-pair follow-up still produced Geyser three times. Keep the 300-pair warm-up pending quality review. Never copy provider credentials or test activity into Git.
- 2026-12-13 AI ROOT CAUSE: The dev server was started with AI_BASE_URL=fake, so fake recipes reached Neon. Fixed in fb944af. Start the server without overriding .env.local.
- 2026-12-13 NEON CLEANUP: With Pong's approval, removed 10 fake recipes (ids 68-77) and 9 fake items, and refunded 10 free combines. A full pre-change dump is in .superpowers/neon/ (git-ignored, local only). Pong then approved removing the remaining chain: fake recipes 65-67 plus Gemini recipes 81 and 82 that used them, 5 items, 5 more combines refunded. No fake recipes remain.
- 2026-12-13 AI TUNING: On the same pairs, reasoning effort low beat none (off-topic answers, brands) and medium (about 3 s, plainer names). Typical wait is about 0.4-2.5 s. One of 40 low-effort pairs failed both attempts and would refund. The brand blocklist is not exhaustive, so review warm-up output. Samples called Gemini directly and wrote nothing to Neon.
- 2026-12-13 AI RATE LIMIT: Requests about 2.2 s apart started returning HTTP 429 after 14 calls. Confirm the real limit in AI Studio. Enable billing or warm the cache before several people play at once.
- 2026-12-13 AI FAILOVER: Pong asked for backup keys. See .env.example. Run `npm run check-env` for the number of providers ready. Restart the server after adding keys. Vercel needs the same variables. Stubbed tests pass, and one live call recovered from a deliberately invalid first key. No second real key tested yet.
- 2026-12-14 VISIBLE OWNERSHIP. Local commits `96dc014`, `e9c4158` and `7d66dc7` added opt-in nickname visibility, other-player usage counts, world-first copy and per-wallet browser updates. Generated `drizzle/0001_fixed_proteus.sql` adds only `players.show_name` with default false. Existing columns and values stay intact.
- 2026-12-14 LOCAL QA. In-memory PGlite covered public name removal, metadata, counts, refunds and invalid browser storage. Edge fixtures passed at 390, 1440 and 1920 px, including failed nickname saves, visible Keep playing and news on first reload only. The 390 px fixture also loaded with blocked storage. A local PGlite guest switched visibility on, closed and reopened the panel and retained the setting after reload. Both Neon URLs were blank, minting disabled and the rehearsal server stopped afterward. No Neon migration, shared guest check, public deploy, push, on-chain transaction or physical phone test in this run.
- 2026-12-14 REVIEW. Moved nickname save state into useGame so closing and reopening the panel during a pending request keeps the switch disabled and preserves failures. Reproduced before fixing. Delayed success and failed opt-out passed at all three Edge widths. Rehearsed the upgrade in memory from migration 0000 with an existing player. Every previous field stayed unchanged and both old and new players defaulted to private. Before live demo, distinguish failed mint status from queued in WorldFirst. The ownership plan explicitly preserved that existing component behavior.
- 2026-12-14 NEON APPROVED. Applied `0001_fixed_proteus.sql` with Drizzle. Both migration hashes matched. Existing player data matched before and after, excluding the new column. Verified `players.show_name` is boolean, NOT NULL, default false. Two pre-login profile reads returned 401 from the previous rehearsal session. Normal guest login succeeded. One Fire + Water mix returned Steam, free balance went from 30 to 29 and book size from 4 to 5. The panel opened with nickname sharing off. Both players were private. Solved pairs increased from 15 to 16 and mint jobs stayed at 15. The server was stopped. No push, deploy or on-chain transaction.
- 2026-12-14 MINT STATUS. Fixed the shared Mint component used by WorldFirst and the board. Terminal failures now show “Mint failed”. Waiting jobs still show “Queued”. No retry, queue or contract changes. Reproduced the wrong label in Edge before the fix. Local fixtures then passed at 390, 1440 and 1920 px. All 102 tests, typecheck, lint and production build passed. No live mint was attempted.
- 2026-12-14 MINT AUDIT. A read-only snapshot of shared Neon found 15 queued discoveries for one recipient, all matching the original discoverer and winning recipes. Life (element 13) is first. No attempts, signatures, transaction hashes, recorded fees or missing jobs. Local config lacks the minter key, contract address, daily budget, reserve and public origin. Five queue tests passed. Local simulations confirmed that a fee cap can allow multiple jobs. No Neon writes, real wallet signing, deployment or broadcast during this review.
