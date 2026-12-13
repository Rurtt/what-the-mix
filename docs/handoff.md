# AI Arcade on KUB Chain: handoff (อัปเดต 2026-12-13)

ไฟล์เดียวสำหรับทั้งทีมและ AI
- **ส่วนที่ 1 สรุป (ไทย):** คนในทีมอ่านแค่ส่วนนี้ก็พอ
- **ส่วนที่ 2 รายละเอียด (English):** สำหรับ AI (Claude / Codex) ที่ทำงานต่อ และคนที่อยากดูตัวเลขกับเหตุผลทั้งหมด

ไอเดียเก่า "ครัวไทยไม่รู้จบ" (`idea-brief.md`) ตัดทิ้งไปแล้ว เก็บไว้ดูเป็น reference เท่านั้น

---

# ส่วนที่ 1: สรุป

## ตัดสินใจแล้ว (Pong, 13 ธ.ค.)
- ผสมฟรีวันละ 30 ครั้ง แพ็ค 100 ครั้ง 20 บาท ทีมรับอย่างน้อย 80% ผู้ถือ NFT รับรวมสูงสุด 20% จากการใช้แพ็ค ตัด Royalty ผู้ค้นพบออก
- สร้างเกมให้ครบก่อนวันงาน หน้าตาแนว arcade neon มืด
- รายละเอียดสำหรับสร้าง: `superpowers/specs/2026-12-13-ai-crafting-arcade-design.md`

## ยังต้องตัดสินใจ
1. ใครทำส่วนไหน (pitch / design / build)
2. ชื่อเกม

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
- ถ้ายืมวัตถุดิบประจำวัน ช่องที่ยืมไม่รับส่วนแบ่ง เงิน 1 สตางค์ของช่องนั้นอยู่กับทีม ช่องอื่นใช้กติกาเดิม
- ผสมจากสิทธิ์ฟรี สูตรซ้ำ ผสมล้มเหลวหรือคืนสิทธิ์ ไม่เกิดส่วนแบ่ง
- ผู้ค้นพบคนแรกมีชื่อในประวัติ เมื่อโอน NFT ส่วนแบ่งครั้งถัดไปเป็นของผู้ถือใหม่ ยอดที่สะสมไปแล้วอยู่กับผู้ถือเดิม
- ไม่มี Royalty ตอนขายต่อ ตลาดซื้อขายยังไม่อยู่ในเดโม

## Global Ingredient
- ทุกวันสุ่มของที่มีคนค้นพบแล้ว 1 ชิ้นให้ทุกคนยืมบนกระดานปกติ ไม่จำกัด Depth ยกเว้นของเริ่มต้นที่ทุกคนมีอยู่แล้ว
- ยืมฟรีถึงเที่ยงคืนเวลาไทย ผสมคู่ใหม่ใช้โควต้าตามปกติ ไม่แจก NFT หรือโควต้าเพิ่ม
- เก็บผลลัพธ์ที่สร้างได้ถาวร ถ้าผสมแล้วได้ของยืมชิ้นเดิมกลับมา ของนั้นยังเป็นของยืม
- ถ้ามีของในสมุดถาวรอยู่แล้ว ใช้สำเนาถาวรตามกติกาปกติ

## ElevenLabs
- ทุกชิ้นมีเสียงประจำตัว ใช้เสียงต้นแบบ 32 เสียงจาก ElevenLabs ผสมบนเครื่องผู้เล่น เพิ่มทำนองเฉพาะชิ้น
- จอใหญ่แสดงชื่อคนและของที่ค้นพบ ตัดเสียงประกาศรายคน

## ทำในวันงาน vs ใส่สไลด์
- **ทำจริง:** login, ผสมของด้วย AI, mint NFT บน testnet, จำลองส่วนแบ่งจากแพ็ค, Global Ingredient, เสียงไอเทม และจอค้นพบสด
- **ใส่สไลด์:** ตลาด NFT, ข้อเสนอค่าตลาด 5%, season, แบรนด์สปอนเซอร์, ตัวเลข tx, KUB L2

## ต้องทำก่อน 15 ธ.ค.
1. ให้เพื่อนที่ใช้ crypto 5 คนลองเล่นหรือฟัง pitch แล้วถามว่าแพ็ค 20 บาทแพงไปไหม
2. เช็คค่า gas จริงบน KUB testnet
3. ลอง Web3Auth login บน testnet และส่ง tx 1 ครั้ง
4. ลงทะเบียนรับ ElevenLabs Creator Plan ฟรี (รายบุคคล ทุกคนในทีมควรลง ลิงก์ Google Form อยู่ในประกาศ 10 ธ.ค. ใน OpenChat)

---

# ส่วนที่ 2: Details (for AI and anyone who wants the full reasoning)

## How to continue (for AI agents)
- Read Part 1 first. It is the current state. Sections below give the numbers and reasons.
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
- 2026-12-13 DECIDED (Pong): Global Ingredient replaces the daily challenge. No extra daily reward credits. DESIGN CHOICE: adopt the proposed unrestricted depth and exclude borrowed input shares.

## Current economy (not player-tested)
- 1 play = 1 combine, new or duplicate result. A world-first discovery is an outcome, not a separate action.
- Re-doing a recipe already in your own book = free, instant, no reward to owners.
- Free: 30 combines/day (~10 min casual play).
- Paid: 100 combines for 20 THB equivalent in KUB. Testnet simulation only. Spend free quota first, then opt-in pack credits.
- World-first discovery = first player to claim an undiscovered, non-start item. Seeds and warmed recipes are eligible. Finder gets the 1-of-1 NFT.
- A new pair with an existing result costs one free or pack credit. The player gets book access without an NFT.

## Holder shares (DECIDED)

- 16/1/1/2 satang from each successful new pair funded with a pack: team, input A, input B, result. Maximum 4 THB to holders and minimum 16 THB gross to team per fully spent pack. No allocation from free uses, repeats, failed or refunded spends.
- For each slot, pay the current NFT holder at a single confirmed block snapshot. Depth below 3, borrowed input, self, protocol and unminted slots revert to team. Each input slot counts even when identical. On failed reads for eligible minted slots refund the reservation.
- A transfer changes future recipients only. Discovery history and past wallet credits stay intact. No points, pooled distributions, resale royalty or holder credit awards. Popularity stats are separate from simulated earnings.
- Off-chain integer simulation, no cash balance or withdrawal. Team sponsors testnet mint gas. Testnet pack purchase is stretch only. A real payment or revenue-sharing launch requires separate approval, compliance and cost review.
- Replaced the earlier model because free accounts could create claims against paid revenue. Even a payer controlling all eligible recipient wallets receives at most 4 THB back per fully spent 20 THB pack, excluding resale activity. Abuse of free AI, gas and popularity metrics remains a risk.

## Global Ingredient (DECIDED)
- One shared daily loan at any depth. Draw once per Bangkok date from discovered non-starters. Avoid consecutive repeats if possible. Leave the board playable when no item qualifies.
- A loan gives temporary access only. Never mint or transfer an NFT for borrowing. Check permanent access first. A loan cannot turn itself into permanent access by returning the borrowed item as output. Such an output also gets no share.
- A pack spend normally splits 16/1/1/2 satang. With just A borrowed, pay 17/0/1/2. With both inputs borrowed and a different eligible result, pay 18/0/0/2. Each example assumes the other slots qualify. On a free spend all recipients get zero.
- Keep separately earned copies and crafted results at midnight. See spec section 3 for the full rules.

## ElevenLabs sound design

- Prepare 32 reviewed two-second samples offline with ElevenLabs. Reuse them through a versioned Web Audio mix and a permanent item-specific motif. Starts and discoveries have sound, without rarity tiers. Missing key or asset uses a local synth.
- Text-only projector feed, no speech queue. No runtime provider calls for audio. Demonstrate how both ingredients are audible in Lava Cat.
- Budget at [ElevenAPI list rates](https://elevenlabs.io/pricing/api): 64 seconds at $0.12 per minute costs $0.128 of usage before retries, subscriptions and hosting. Event credits are separate. Check detailed terms before distribution.

## Build vs slides
Build (pre-build before 15 Dec, finish on site):
1. Web3Auth embedded-wallet login on KUB testnet.
2. Off-chain combine endpoint: LLM + cache (same pair = same result) + name filter/canonicalisation.
3. ERC-721 world-first mint on testnet (we pay gas).
4. Craft count and simulated pack splits to current holders.
5. Global Ingredient, ElevenLabs sample mix and silent visual feed.
Fallback if embedded wallet fails: guest wallet login.
Slides: possible marketplace fee, seasons, brand sponsors, tx projections and KUB L2.

## Weak spots
- No value without scale.
- AI cost applies to uncached pairs even when the result already exists. Free players also consume server capacity and mint gas.
- Offensive/duplicate LLM names need a filter + canonicalisation.
- Old-player advantage (see balance rules above).
- Unproven that real people will play.
- Venue wifi: record a backup demo video.

## Open items
- Team agrees roles and game name.
- Verify gas per mint on KUB testnet (gas price read 2026-12-13: 30 gwei).
- Test Web3Auth login + 1 tx on testnet.
- Each member registers for ElevenLabs credits (Google Form in OpenChat, 10 Dec).
- 5-friend validation.
