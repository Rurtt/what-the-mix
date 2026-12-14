> STATUS: KILLED 2026-12-11 (food dead-ends, chain useless to player, gas/free contradiction). Kept for reference.

# AI Arcade (KUB Chain) idea brief: ครัวไทยไม่รู้จบ (working name)

Event: AI Arcade on KUB Chain, FYI Center Bangkok, 15 Dec 2026 09:00-21:00. Team up to 3. Prize pool 10,000 THB. Judges: KUB Chain + Superteam TH. Locked 2026-12-07.

## Game
Thai-themed crafting game. Start with 4 basics (ข้าว, น้ำ, ไฟ, พริก). Drag two together, AI invents the result in Thai (food, ghosts, culture, memes). Original look and name; genre = element crafting (Little Alchemy / Infinite Craft style), not a copy.

## Why AI
Hand-written recipes run out after a few hundred. LLM makes the recipe space endless. Remove AI = no game.

## Why chain (honest: medium)
- First discoverer of each item is written on KUB Chain forever, signed by the player's own wallet (so the backend can't reorder who was first).
- Shared recipe book is public; other KUB games can read it.
- Player feels it only as bragging rights ("first in the world to make X"). A database could do the same for the player; the chain value is mostly for KUB.

## Why KUB judges care
Pitch line: "เกมที่พาคนไทยที่ไม่เคยใช้ crypto เข้า KUB โดยไม่รู้ตัว". Login with Google/LINE -> embedded wallet (MetaMask Embedded Wallets / Web3Auth has a Bitkub guide). Every new player = new KUB wallet. Every first discovery = 1 tx.

## MVP scope (6-8 build hours)
1. Drag-drop web UI (crafting board + discovered list).
2. Backend: LLM combine endpoint + cache (same pair -> same result always) + content filter in prompt.
3. Contract: `discover(a, b, result)` stores first discoverer, rejects repeats.
4. Login: Web3Auth embedded wallet on KUB testnet (chain ID 25925, RPC https://rpc-testnet.bitkubchain.io). Backend drips a little tKUB to new wallets for gas.
5. Fallback if embedded wallet fails: backend relays tx (loses "can't reorder" claim).

## Kill test before 15 Dec (1 day)
- Web3Auth login on KUB testnet + one successful tx.
- 30 Thai combos from the LLM: are results funny and readable? If flat, the fun is gone.

## Top risks
1. Chain reason is medium; prepare Q&A answer ("why not a database?").
2. Fun fades after ~30 min (genre trait).
3. Judges who know Infinite Craft see a reskin unless the Thai theme is strong.
4. Thai LLM output quality.
5. Venue wifi; record a backup demo video.

Optional demo mode: 2-player race to craft "ต้มยำกุ้ง" in 3 minutes.
