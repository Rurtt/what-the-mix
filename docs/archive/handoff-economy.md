# AI Arcade on KUB Chain: crafting game economy questions (handoff, 2026-12-11)

## Event
"AI Arcade on KUB Chain", Bangkok, 15 Dec 2026, one day (09:00-21:00, ~6-8 build hours), team of up to 3 Thai high-school students (lead: strong C++, basic web, beginner Solidity). Hosts KUB Chain (Bitkub's EVM chain, gas paid in KUB) + Superteam Thailand. Partners: Tencent Cloud, ElevenLabs, Tether. Theme: "AI-powered on-chain game", "create games on-chain and drive their growth". Prize 10,000 THB. Judging criteria unpublished. Business-flavored event. KUB testnet chain ID 25925; MetaMask Embedded Wallets (Web3Auth) has a Bitkub guide; no confirmed paymaster on KUB. KUB also has a Layer 2.

## Current game idea (the lead likes it, it is fun)
An open-ended AI crafting game in the Infinite Craft genre (original name/art, not a copy). Start with a few basic elements; drag two together; an LLM invents the result. Everything combines with everything, so it never dead-ends. Theme: GLOBAL, not Thai-only (the lead rejected a Thai-only theme as tying our own hands).
Alternative the lead mentioned: an "X beats Y" style AI game (players submit something, AI decides what wins), but he thinks that may fit the chain less well.

## Draft economy (proposed by the main assistant, NOT validated)
- First person in the world to discover an element gets it as a 1-of-1 NFT.
- Free players get N combines/day; paid players buy more combines.
- Every combine that uses your element pays a small fee, split: X% to the element owners, Y% to the platform. Gas goes to the KUB network.
- NFT price ~ like a shophouse on a busy street: monthly royalty income (visible on-chain) times payback months, plus collectible premium for funny/viral items.
- Known weak spots: value is zero until many people play; paying to combine in hope of a valuable first discovery may look like a loot box / gambling (minors involved); early players grab the basic elements (old-player advantage); a royalty system plus marketplace can't be built in one day.

## The lead's open questions (answer every one, concretely, with numbers where possible)
1. Beyond "just playing the game", why would a person use the chain at all? (Playing for fun is good, but this is a blockchain platform event.)
2. What value does this create for Bitkub/KUB? Users alone don't matter without transactions. How do we calculate transactions? Per play, how many baht / how many KUB?
3. When someone gets a new item recorded on-chain, how is its value priced? Will people want it? How much?
4. Should we charge per play, or be free-to-play? What exactly is free and what is paid?
5. A name recorded on-chain: who would want it? Is the thing people want actually the recipe / being first?
6. Clarify the money flow: is it "when someone rolls a duplicate, part of their gas is skimmed and sent to the first discoverer, and the platform earns the gas"? Correct any misunderstanding about gas vs fees.
7. Old players get the advantage (they grab the basic elements). NFTs work like that too, but we need a balance system. How?
8. Is there a better structure (different ownership model, or the "X beats Y" variant) that answers 1-7 better while keeping the fun of Infinite Craft?

## Constraints for any answer
- The fun must stay (Infinite Craft-level casual fun). Do not tone the idea down into something boring.
- No real-money gambling (illegal in Thailand); team members may be under 18.
- Honest weak spots required. Do not oversell. If something does not work, say so.
- For the hackathon: say what to actually build in 6-8 hours vs what goes on slides.

## Advisor results (2026-12-11, 3 independent agents: economy designer, skeptic, KUB business)
Consensus:
- Gas goes to KUB network, cannot be skimmed or split. Game revenue = separate explicit fee. Duplicate combines = cache hit, no LLM call, no tx.
- Only key events on-chain (first-discovery mint, pack purchase, royalty claim). ~0-2 tx/player/day. Gas guess ~0.0025 KUB/tx (25 gwei x 100k gas), unverified: check testnet explorer.
- Free: 20-30 combines/day + free first-discovery mint. Paid: fixed-value combine packs (e.g. 100 for 10 THB) or cosmetics. Never sell a chance at a rare outcome.
- People want "I was first" + their name, not the recipe.
- Royalty math: 30% of 0.10 THB paid combine = 0.03 THB; popular element 10k uses/day, 10% paid = ~30 THB/day. A tip, not rent. Don't promise income or price.
- Balance: base elements protocol-owned; royalty only depth >= 3; ~4-week seasons reset royalties, badge stays; cap earning elements per wallet; newcomer bonus/frontier seeds.
- Retention: daily global target element.
- Stage metric for KUB: wallets created, day-2/day-7 return, tx/day, KUB held. Not revenue.
- Build (6-8h): Web3Auth login, off-chain combines + LLM + cache, ERC-721 first-discovery mint on testnet, discovery leaderboard / "used N times" counter. Slides: royalties, marketplace, seasons, fee split, tx projections, L2.
Clash: skeptic says make the NFT soulbound (non-transferable) because Thai loot-box ruling relies on nothing being cash-exchangeable (https://www.tilleke.com/insights/thailand-confirms-in-game-loot-boxes-do-not-constitute-gambling); others allow trading/royalties. OPEN DECISION for the lead.
Weak spots: no value without scale; LLM cost per new combine is ours; minors + KUB payments; offensive/duplicate LLM names need filter + canonicalisation.

## DECISION 2026-12-11
- NFT = TRADEABLE with royalties (lead chose; accepts speculation as normal on a financial platform). Mitigate: no chance-based paid outcomes, fixed-price packs only.
- Open doubt from the lead: will real people (casual or crypto users) actually play/use this? Unproven. Validate with 5 crypto-using friends before 15 Dec.
- Team update (2026-12-12): all team members are 18+. Players of a public game can still be minors.

## Numbers (2026-12-11/12, proposed by assistant, lead reviewing; not player-tested)
- 1 play = 1 combine (drag two items together), whether the result is new or a duplicate. A world-first discovery is an outcome, not a separate action.
- Re-doing a recipe already in your own book = free, instant, no royalty.
- Free: 30 combines/day (~10 min casual play).
- Paid: pack of 100 combines = 10 THB worth of KUB (0.10 THB/combine). Fixed price, no random contents.
- "World-first discovery" = a result no player in the world has ever produced before (not in the global DB yet). The finder gets the 1-of-1 NFT. Not a quest.
- Duplicate-getter pays with 1 combine from their pack (already paid when the pack was bought). They get a copy of the item in their own book, never the NFT.

### Royalty, v1 (per paid use)
- Owner gets 30% of a paid combine that produces their item (0.03 THB). Platform 70% (0.07 THB: LLM + server). Free uses = 0 THB, only the "made N times" counter.
- Self-farming loses money: pay 0.10, get back 0.03.
- Scale (30% of players craft the item, 10% of those crafts paid): 10k players = 9 THB, 1M players = 900 THB. A tip, not income. Never promise income.

### Royalty, v2 PROPOSED (2026-12-12, answers "free players pay owners nothing, owners earn too little")
- Weekly royalty pool = 30% of all pack revenue that week (option: 50%).
- Owner's share = (times their item was crafted by others this week, free AND paid) / (all such crafts) x pool. Free players now count toward the owner's share; the money still comes only from payers.
- Example: 10k players, 5% buy 1 pack/week = 5,000 THB revenue, pool 1,500 THB. Item = 0.5% of all crafts = 7.5 THB/week.
- Honest: the total pot is capped by what payers spend. v2 shares it more fairly, it does not create money.
- Extra owner income: resale royalty on NFT marketplace trades (e.g. 5% to the original discoverer via ERC-2981). Slides only.
- OPEN DECISION: v1 or v2, and pool 30% or 50%.

### Royalty, A+B (2026-12-12) — RECOMMENDED by assistant, team to confirm
- Root problem: only payers bring money in. v1/v2 only re-slice the same small cake; free players bring nothing.
- A (owners paid in combines): every 10 times others craft your item (free AND paid), you get +1 combine. Non-transferable, cap 50/day. Platform pays in its own product (cached combine costs ~0; only a world-first combine costs an LLM call). Popular item crafted 3,000 times = 300 combines (~30 THB at pack price) vs 9 THB in v1.
- B (cash from the market): NFT resale fee 5% to the original discoverer + 2.5% to the platform. Cash comes from collectors/speculators, not casual players. Slides only.
- Pack revenue = 100% platform (no cash pool).
- Considered: C brand-sponsored quests (new money, needs scale first; slides as a growth plan). D rewarded ads (low revenue, off-theme; killed).

| Model | Pros | Cons |
|---|---|---|
| v1 cash per paid use | simplest | free players pay owners 0; owners get crumbs |
| v2 weekly cash pool | free plays count; fair | platform capped at 70%; pot still tiny |
| A+B combines + market | platform keeps 100% cash; owners get ~3x value; A buildable in a day | combines are not cash; B needs real trading volume |

## Daily quest v2 (2026-12-12, proposed)
- Par score like golf: "Tsunami in 6 combines (par 8)". Skill, not just speed. Build.
- Wordle-style share card (emoji steps, no spoilers). Build.
- Quest must pass through an owned item ("use Magma Cat today"): usage spike feeds A. Slides.
- Global goal ("world discovers 500 new items today", everyone rewarded). Slides.

## Money flow (2026-12-12)
Analogy: sending a parcel. Gas = postage (goes to KUB network, whatever is inside). Our fee = price of the goods (we set it). Bitkub = post office + money changer.
- Our fee comes from ONE place: pack purchase. 10 THB into contract: 70% platform, 30% royalty pool. Each combine that hits an owned item reserves money for that owner; owners claim weekly (or when balance >= 20 THB) because 0.03 THB is likely smaller than one tx's gas.
- Combines are OFF-chain (our server): no tx, no gas, new or duplicate. The old idea "skim the duplicate player's gas to the first discoverer" does not work: no gas exists there, and gas can never be redirected by us.
- On-chain events and who pays gas: pack purchase (player), world-first NFT mint (WE sponsor it, so a player needs no KUB to get an NFT), royalty claim (owner), NFT resale (buyer; slides only).
- Gas per tx ~0.0025 KUB is UNVERIFIED: check on KUB testnet explorer.
- Bitkub gets: gas from every tx; demand for KUB (needed to buy packs); exchange fees when people buy KUB with THB (if via Bitkub Exchange); new wallets on chain (probably what they care about most at this event).
- Pitch line: "Gas belongs to the KUB network. Pack fees go to us and NFT owners. Combining itself is free and off-chain."

## ElevenLabs (2026-12-11/12)
- Use it (event partner). Credits for the event: unchecked.
- Do NOT randomize voice/no-voice on a tradeable NFT: paying combines for a chance at a cash-tradeable rarer NFT = loot-box/gambling structure. Team being 18+ does not change this (players can be minors; gambling law applies to the game, not team age; Bitkub is a regulated company).
- OK randomness: every world-first item gets a sound, random STYLE with no rarity tier (no voice is worth more than another).
- Build: (1) text-to-sound-effects per world-first item, generated once and cached; (2) global announcer "X just discovered Y!" with one fixed voice. Slides: owner pays a fixed price to change the sound (cosmetic, no chance).

## Daily quest (2026-12-12, proposed)
- Daily global target element (e.g. "craft Tsunami today"), same for everyone.
- Reward: +20 free combines (fixed), streak counter, on-chain badge (soulbound, not tradeable) for solvers, leaderboard for the first 10 solvers. No KUB/cash rewards.
