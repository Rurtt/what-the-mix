# What the Mix?!

Offline draft only. Submit after Testnet passes, Mainnet evidence is verified and Pong approves publication.

## Developer Center listing

**Category** Games

**Logo** [512 × 512 PNG](kub-logo.png)

**Pitch** Mix two ingredients, discover unexpected recipes and claim the first discovery as a KUB NFT.

**Description** Start with four ingredients. Pick any two to mix, then use the result in your next experiment. Race other players to discover a new recipe. A first discovery can become a collectible on KUB, with its creator and recipe recorded on-chain. Show your favorite discovery as a profile badge.

Add verified playable HTTPS URL, social link and team contact details privately in [Developer Center](https://developers.kubchain.com/). Submit there with approval, then copy the project link into the event form.

## Final evidence after public verification

- [ ] Submitted Developer Center project URL
- [ ] Playable URL, accessible source, cover, screenshots and demo video
- [ ] Discovery contract address on chain 96
- [ ] Successful mintDiscovery transaction to that same address. Show Discovered, Transfer, token ID and owner on [KUB Scan](https://www.kubscan.com/).
- [ ] PackCheckout address and successful buy hash. Show PackPurchased and 0.004 USDT Transfer to treasury. Use purchase hash, never approval or deployment.
- [ ] Solana Explorer link to finalized signed Memo and screenshot of equipped foil after reload

## Suggested copy after verification

**KUB on-chain design** KUB records each first discovery as a unique ERC-721. The contract rejects duplicate item keys. Its event records the original discoverer and recipe parents, while ownership can change. Players can verify both provenance and current ownership on KUB Scan. Everyday mixes stay off-chain to avoid gas per turn.

**USDT** One pack costs 0.004 USDT for 100 mixes. Checkout transfers USDT directly to the treasury. The server verifies the purchase and transfer events before crediting the order once.

**Solana** A KUB NFT owner signs a Solana Memo tied to the discovery and a one-time challenge. The game checks finality, signer and current KUB ownership before unlocking a foil badge. The NFT stays on KUB.
