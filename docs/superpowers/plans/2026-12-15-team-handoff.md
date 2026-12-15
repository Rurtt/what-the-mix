# What the Mix?! · Pong, Claude and Codex handoff

15 Dec 2026 · Bangkok · Shared checkpoint after 403f072. Planning only. Read [event decisions](2026-12-15-event-decisions.md) first. They override the earlier [KUB spec](../specs/2026-12-15-kub.md) and [KUB plan](2026-12-15-kub.md). Keep event evidence there. [Guest claim](2026-12-15-guest-claim.md) · [Recipe spec](../specs/2026-12-15-recipe-surprise.md) · [Recipe plan](2026-12-15-recipe-surprise.md)

## Next chat

> Work only in `C:\Users\Acer\Desktop\BitKub Hackathon\what-the-mix` on `codex/ai-crafting-arcade`. Read AGENTS.md, this handoff and event decisions. Check Git status and recent commits. Recheck claim integration first. Resume Testnet readiness. If blocked on external setup, execute the local recipe plan test-first. Show Pong one short progress update per milestone. Ask separately before every Neon migration, push, deployment and public transaction. Never submit or publish without Pong's approval. Preserve unrelated changes and the 15 legacy jobs.

Pong decides product scope, wallets and releases. Claude owns decision notes, organizer answers and pitch. Codex owns implementation and tests. No simultaneous code edits. Before switching writers, record last commit, exact checks, open files and one next action here. Git and checked evidence are shared. Chat history is not.

## What exists

| Evidence | Current meaning |
|---|---|
| a679c20, 8e94ad7 | Guest mint hold and Google claim UI. Guest gets 15 free combines per Bangkok day, Google gets 25. Verify actual login and reload. |
| 7427449 | Testnet is default. Login, explorer, scoped mint, mock checkout and Solana Devnet follow network choice. Chain reads succeeded. |
| edcaa80 | Referral credits on first successful mix. +5 per friend, at most 5 friends per Bangkok day. Local migration only. 155 app tests, 3 contract tests, build and browser checks recorded before next commit. |
| 403f072 | Later claim timeout and held-mint display changes. Previous full test count cannot certify this revision. |
| Public evidence | Old Vercel build c8e1ef7 reads legacy token IDs. No new deployment, confirmed public mint, USDT payment or Solana proof recorded in event checklist. Check again before assuming status. |

## Work order

1. **Codex, local now.** Check `git status -sb` and `git log -8 --oneline`. Preserve all other edits, especially untracked credentials. Run `npm test`, `npm run typecheck` and `npm --prefix contracts test` in a clean environment. Check guest hold, Google cancel, slow link, reload, one referral reward and no duplicate credit. Record results against exact SHA.
2. **Pong, in parallel.** Confirm organizer-approved USDT address, whether Superteam accepts the signed Memo, and what qualifies for the partner booster. Pick separate Testnet buyer and treasury public addresses. Suggested treasury is Testnet deployer. Use a verified Google buyer, never a disposable guest. Configure Web3Auth allowed origins and dedicated Testnet signer via secure settings. Never paste keys into chat.
3. **Codex, Testnet first.** Prepare isolated rehearsal DB and real public HTTPS metadata host. Pong declined placeholders. Verify current migration history, including 0002_kub_mainnet, 0003_guest_claim and 0004_referrals. Older guest notes calling guest claim 0002 are stale. No shared Neon rehearsal. Ask before each migration or deployment. Use `NEXT_PUBLIC_KUB_CHAIN_ID=25925` at build and runtime and verify `/api/network`. Keep signing off. Confirm metadata route reads scoped jobs. After deploying Discovery, configure its address and verify token JSON and image after the approved mint.
4. **Public rehearsal, one approval at a time.** Deploy Discovery, then MockUSDT to the verified buyer, then PackCheckout using that token and distinct treasury. Approve one selected new mint, verify owner and badge. Approve mock allowance and buy separately. Verify 100 credits, spend one and verify 99. Approve one Devnet Memo and verify foil after reload. Record each hash and explorer link. Stop on a wrong chain, stale address or unknown recipient. Never replay legacy jobs.
5. **While externally blocked.** Use the [recipe plan](2026-12-15-recipe-surprise.md). Keep Gemini, emojis and local audio. Existing results persist. No mass regeneration. Optional offline ElevenLabs review only after core proof is safe. No sponsor points claimed without confirmation.
6. **Mainnet and submission.** After Testnet proof, confirm treasury, eligible six-decimal token, funding and deployment tooling advisories. Use separate database, secrets and build for chain 96. Recheck Istanbul bytecode, legacy gas pricing and Solana mainnet-beta. Obtain separate approvals again. Record Discovery address and successful game call, checkout address and purchase hash, and both proof links. Save playable entry early with Pong's approval. Include public app, source, Developer Center, cover, screenshots, video and AI evidence. Check links signed out.
7. **Bangkok cutoffs.** Fixed-price trading only if core game and both live bonuses are saved by 16:00. Otherwise pitch V2. Hide unfinished trading by 17:15. Submission closes 17:40. Auctions stay V2. Do not replace foil with a cross-chain auction during the event.

## Pitch truth

One pack buys 100 combines for 1 USDT. The game treasury receives 1 USDT gross. The player also pays network fees in KUB. The platform sponsors approved discovery minting. KUB gains network activity. NFT owners receive attribution, badge eligibility and optional foil, with no automatic pack royalties. Simulated satang are not payouts. Solana records a proof, not a bridged NFT. Describe features as live only after explorer verification.

## Update after each work session

- [x] Date, Bangkok time, writer, branch and tested commit
- [x] Checks passed, failures and work left unverified
- [x] Approved actions and public links in event evidence, never credentials
- [x] Remaining blocker, owner and next action

### 15 Dec 2026 · 13:40 Bangkok · Codex · codex/ai-crafting-arcade

- Tested checkpoint 9cefc94 includes bf1dcb3 and 7cb5092. At 74fb2b2, 162 app tests, clean typecheck, 37 recipe baseline tests and 3 local contract tests passed. Mock popup cancellation, slow link, guest hold, first referral and duplicate prevention covered. Real Google login and session restoration still unverified.
- Final 183 app tests, typecheck, lint, production build and Edge sandbox passed. Isolated browser fixtures at 390, 1440 and 1920 confirmed one free mix, refund, free repeat and held mint after reload. Initial typecheck and build overlapped intentionally missing test modules and passed on rerun. Local /api/network returned 25925 at block 37433295 with signing disabled. Journal lists 0002_kub_mainnet, 0003_guest_claim and 0004_referrals. Local production metadata requires completed scoped mint jobs. Hosted schema and public build not verified.
- Rain + Rain produced synthetic Mega Rain vs Fixture. Zero external AI calls. No real quality verdict. See recipe plan for blind scoring. No shared database changes, public actions, approvals or new links. Legacy queue untouched.
- No active code edits. Preserve existing AGENTS.md, CLAUDE.md, docs/event-facts.md, docs/handoff.md, untracked KUB spec, env.local and neon. Next action for Pong is to identify isolated Testnet database and real HTTPS metadata host via secure settings. Codex verifies target before requesting separate approval for each migration or deployment. Still need Web3Auth origin, dedicated signer, verified buyer, distinct treasury and organizer answers.

### 15 Dec 2026 · 15:31 Bangkok · Codex · Urgent parallel checkpoint 798bc4d

This supersedes all earlier 1 USDT price and pitch notes. Pong wants decisions persisted in Git for every handoff. Work in Desktop checkout on codex/ai-crafting-arcade. Pong reports about 30 minutes to cutoff. Prioritize working proof over trading and profile extras. Confirm actual cutoff with Pong.

- [x] Pong chose fixed 0.004 USDT for 100 combines, PACK_PRICE_UNITS=4000. No automatic conversion. Organizer kit token symbol USDT and six decimals verified on chain 96. Public KUBLERX quote for 0.01 KUB returned 0.004171 USDT at block 37894815 before gas. Snapshot only. Free KUB reported, network and wallet setup pending. Testnet uses mock only.
- [x] Local checkout, pack, network and foil tests plus two new Solana route tests passed (9 distinct app tests), three local contract tests passed, typecheck and scoped lint clean. Mock treasury received 4000 units. No public proof yet. Real Google login and Firework ownership confirmed earlier.
- [ ] Pong handles separate funded Testnet deployer, treasury distinct from buyer, and Phantom Devnet with test SOL. Confirm free KUB network. Use secure settings for keys. Verify authenticated buyer public address before funding. Never fund guests.
- [ ] Codex prepares isolated what-the-mix-testnet Vercel project pending approval. No Git link or production branch push. Need real HTTPS metadata, Devnet allowed origin and Testnet-only env. Keep legacy Vercel, Neon and 15 jobs intact. Each push, deployment, migration and public transaction needs separate approval.
- [ ] After approvals deploy Discovery, MockUSDT and PackCheckout separately. Configure Discovery before crafting a fresh Google discovery. Never replay Firework or legacy jobs. Approve one scoped mint only. Capture KUB Scan Discovered, Transfer and owner. Approve exact mock allowance and buy separately. Verify 100 then 99. Save PackPurchased and token Transfer from purchase receipt.
- [ ] Solana brief from Pong asks for one clearly demonstrable feature. Profile → minted discovery → Unlock foil → confirm signed Memo in Phantom → Solana Explorer → equip badge → reload. ENABLE_SOLANA required. Tests use mocked RPC. NFT stays on KUB. No bonus guarantee. Mainnet requires separate build, database, wallets, approvals and real explorer links. No public transactions yet.

### 15 Dec 2026 · Codex · TESTNET ONLY until rehearsal passes

- [x] Pong confirmed free KUB is Mainnet and separate 5 tKUB available. Balance and wallet control not independently verified. Do not use Mainnet funds, deploy, transact or submit until Testnet works and Pong separately approves each action. Keep existing environment on 25925.
- [x] Local Hardhat 31337 simulation of Discovery, MockUSDT, PackCheckout, mint, exact approval and buy used 2,352,420 gas. At Testnet 30 gwei estimated 0.0705726 tKUB, including buyer 0.00377514. Excludes funding transfers, fee changes and retries. No live rehearsal yet.
- [ ] Next: confirm public Testnet deployer address and network, buyer gas and separate treasury, isolated HTTPS host approval, Devnet allowlist, then approved rehearsal. Validate fresh NFT owner, metadata, paid balance 100 to 99 and Solana Devnet foil after reload. Keep signing disabled until approval. No test hashes in final submission.
- [ ] Offline listing and proof template at docs/submission/kub-store.md. Organizer requires submitted Developer Center link. Final game contract is Discovery and game hash is mintDiscovery. USDT bonus uses buy hash with PackPurchased and token Transfer. No identifiers available yet.

### 15 Dec 2026 · Codex · Testnet signer ready

- [x] KUB Wallet funding address ending 921D held 5.2 tKUB at block 37440487 on chain 25925. Google buyer is distinct. No Mainnet check. User approved local signer creation only. Generated separate Testnet deployer 0xaA620c3F5F18C38F7Ad01C4E8E5A00c1FE498B38 and verified address from ignored local configuration. Minting remains disabled. Never use this signer on Mainnet.
- [ ] Next: separately authorize and verify Testnet funding, first deployer then buyer. Confirm treasury and isolated HTTPS hosting. No funds moved, no deployment approval. Preserve approval gates and never disclose signing keys.

### 15 Dec 2026 · Codex · Testnet deployer funded

- [x] Chain 25925 deployer ending 8B38 held 0.2 tKUB at block 37440781, outgoing nonce 0. Google buyer ending 892f held zero at 37440796. Check full buyer against Profile before funding. Suggested buyer gas 0.02 tKUB from Testnet funding wallet only.
- [ ] MockUSDT deployment approval requested separately. Read-only estimate 375739 gas at 30 gwei, 0.01127217 tKUB. Enforce approved cap and check nonce before sending. No broadcast yet. HTTPS host remains pending for Discovery.

### 15 Dec 2026 · Codex · MockUSDT verified on 25925

- [x] Pong approved one MockUSDT deployment only, fee cap 0.02 tKUB. Success block 37440871. Fee 0.01114866 tKUB. [Contract](https://testnet.kubscan.com/address/0x643c606778A9bb331b697659c6d774982506bf79) · [Receipt](https://testnet.kubscan.com/tx/0xec8a38668697ed55e6616a40a43ffbb8b62daad5b2254de099ee32f64bf7c203). Runtime bytecode matched local build. Six decimals, all 100 mUSDT held by Google buyer ending 892f. Do not redeploy.
- [ ] Buyer needs Testnet gas. Confirm treasury distinct from buyer, request separate PackCheckout approval for 4000 units. Isolated HTTPS host still needed for Discovery. No Mainnet action or further deployment approved.

### 15 Dec 2026 · Codex · Fresh chat start here

- [x] Verified Google buyer ending 892f has 0.02 tKUB and 100 mUSDT on 25925 at block 37441103. No further funding required now. MockUSDT already deployed, see 0d8fd96. Dedicated deployer ending 8B38 configured locally. No other deployment authorized.
- [ ] Next request explicit approval for one Testnet PackCheckout deployment only, token 0x643c606778A9bb331b697659c6d774982506bf79, proposed treasury 0xaC9c66186F4b45983FcC73F36E859aa2a3D0921D, 4000 units for 100 combines, estimate 0.00794172 tKUB, hard cap 0.01 tKUB. Recheck before sending. User confirmed funding only. Verify receipt and immutables. Separate approvals for approval transaction and purchase.
- [ ] In parallel prepare isolated Testnet HTTPS host for Discovery. Empty Vercel project decision pending. Protect old Vercel branch, legacy Neon and 15 jobs. Do not publish, push, deploy, migrate or send transactions without separate permission. Testnet first. No Mainnet activity until rehearsal passes. Keep both handoffs current.

### 15 Dec 2026 · Codex · Core rehearsal only, time critical

- [x] Pong narrowed gate to authenticated fresh discovery, Testnet mint, verified owner and metadata. Skip optional USDT and Solana proof. No Mainnet operation authorized. Separate approval per deployment, migration, push, transaction and submission.
- [x] 25925 preflight block 37441241, buyer 0.02 tKUB and 100 mUSDT, MockUSDT runtime matched. Approved [PackCheckout](https://testnet.kubscan.com/address/0xE213a6A6e7734fDb5F9A6475Df4DE31D756555A6) [creation](https://testnet.kubscan.com/tx/0xf71ac3d5e6e1a70c78f36c88a23c46ef201107eed45921e78f7ce4114ea87f43) block 37441350 cost 0.00784443 tKUB under 0.01. Checked input and getters, token 0x643c606778A9bb331b697659c6d774982506bf79, treasury 0xaC9c66186F4b45983FcC73F36E859aa2a3D0921D, price 4000. No allowance or buy.
- [x] Approved empty Vercel project what-the-mix-testnet, no Git link. Domain verified. Approved [Discovery](https://testnet.kubscan.com/address/0xb08230118637aea8056c123c16cb5c683de58d4b) [creation](https://testnet.kubscan.com/tx/0x60609be77329cfe982af2ed5fcd17826224b420a8b31134ad2e5681ae2bc6035) block 37441551 cost 0.04467561 tKUB under 0.05. Checked creation input including https://what-the-mix-testnet.vercel.app/api/nft/ and admin/minter roles for deployer ending 8B38.
- [x] One approved isolated Testnet site build from b266adc. 134 tracked files staged and scanned. Isolated Testnet branch checked, 14 Vercel settings created. Signing keys remain local. Verify web deployment before claiming live status. Never submit Testnet hashes.
- [ ] Confirm Web3Auth Devnet allowlist. Use new Google discovery only. No Firework or queue replay. Obtain separate scoped mint approval. Mainnet needs independent setup. Use actual KUB Store developer submission link per latest form.
- [x] Vercel dpl_DbpuDzQQpRi9XMS5k1BiKA39ebHx READY. https://what-the-mix-testnet.vercel.app/ returned HTTP 200 and game title. Initial scoped job list empty. Public GitHub repo still behind local. Thai copy, 1600x900 cover and local rehearsal captures in docs/submission. No Store or event submission.
- [x] Verified public mobile landing at 390 CSS px with Google and Play now visible, no overflow. Pre-mint metadata 1 returned 404 as expected. Added public Discovery address to ignored Testnet .env.local, localhost:3000 HTTP 200. No signing enabled. Embedded mintQueue and nft-metadata tests 11/11 passed. Await Google account ending 892f fresh World First. Check exact scope 25925:0xb08230118637aea8056c123c16cb5c683de58d4b before requesting one mint.

### START HERE · Claude Code takeover · 15 Dec 2026 · Steam ready for approval

Pong requested immediate handoff due to usage limits. Time critical. Use ONLY C:\Users\Acer\Desktop\BitKub Hackathon\what-the-mix on codex/ai-crafting-arcade, even if shell opens on D:. Read AGENTS.md, CLAUDE.md and latest sections of both shared handoffs. Prior checkpoint e23d550. Preserve unrelated edits and untracked spec. Reply terse English. Explain changes before implementation.

1. VERIFIED read-only on isolated Neon what-the-mix-testnet, br-ancient-frog-biuptmm3. Pong saw WORLD FIRST. Steam element_id 5, Google discoverer ending 892f matches job recipient, scope 25925:0xb08230118637aea8056c123c16cb5c683de58d4b, queued, attempts 0, tx_hash and token_id null. No need to play again. Element ID is NOT NFT token ID. No mint authorized or sent. Never reassign or replay Firework, unscoped jobs or legacy queue.
2. NEXT recheck row, chain 25925, role, balance, pending nonce and tokenOfItem. Estimate mintDiscovery using actual DB recipient, item and ordered recipe parent keys as in src/lib/chain/mintQueue.ts. Quote max fee including 20% gas buffer. ASK Pong for one Steam mint with explicit tKUB cap before signing. Do not redeploy Discovery. All prior approvals consumed.
3. After approval only, use local one-shot process in repo with ignored .env.local and existing src/lib/chain/client.ts advance(db) via tsx and getDb(). Verify isolated DB first. Set process-only NEXT_PUBLIC_KUB_CHAIN_ID=25925, DISCOVERY_CONTRACT_ADDRESS=0xb08230118637aea8056c123c16cb5c683de58d4b, APPROVED_MINT_ELEMENT_ID=5, ENABLE_TESTNET_MINT=true, ENABLE_MAINNET_MINT=false, MINT_DAILY_BUDGET_WEI and MINT_MIN_RESERVE_WEI. Check existing daily reservations and enforce approved cap. Never print secrets, export signer to Vercel, enable general worker or send second transaction. Inspect saved hash and receipt before advancing sent job for finalization. Pending path can rebroadcast, wait for confirmed receipt first.
4. Verify successful Discovered and ERC721 Transfer, tokenOfItem, ownerOf matching Google wallet, tokenURI and live JSON plus image at https://what-the-mix-testnet.vercel.app/api/nft/{actualTokenId}. Confirm done row. Log evidence in BOTH handoffs. Live site and localhost:3000 configured for same Discovery, signing disabled. Web3Auth HTTPS allowlist unconfirmed. 11 focused tests passed.
5. Core rehearsal only per Pong. Skip Solana and USDT bonuses. NO Mainnet actions until core passes. Then prioritize separate Mainnet credentials, DB, production auth and build, Discovery on 96 and real game mint. Ask separately before EVERY deploy, migration, push, transaction and submission. Never reuse Testnet signer or evidence. Do not touch legacy Vercel, shared Neon or 15 jobs. Do not push default branch automatically.
6. Submission assets in docs/submission/ including form-th.md, cover.png, gameplay-start.png and gameplay-mobile.png. Public https://github.com/Rurtt/what-the-mix behind local. Need playable final URL, submitted game link from https://www.kubstore.online/developer, Mainnet Discovery address and successful gameplay mint hash to same contract. Neither Store nor event form submitted by Codex. No Mainnet proof yet.

### 15 Dec 2026 · Claude Code · Core Testnet rehearsal PASSED

- [x] Preflight block 37442688: isolated Neon br-ancient-frog-biuptmm3, job element 5 queued for Google wallet ending 892f, signer ending 8B38 had MINTER_ROLE, 0.1363 tKUB, nonce 3, tokenOfItem(steam)=0. Quote 126189 gas incl. 20% buffer at 30 gwei = 0.00378567 tKUB.
- [x] Pong approved ONE Steam mint, cap 0.005 tKUB. Sent once via advance(db) with process-only env (budget 5e15 wei, reserve 1e17 wei). [Tx](https://testnet.kubscan.com/tx/0xb733c1b8119f3267071beb15d80f79c416d2a7d7d6dbbeaa44a28869a5590d41) success block 37442728, gas 104162, fee 0.00312486 tKUB.
- [x] Verified Transfer mint and Discovered events (tokenId 1, itemName Steam, parents fire and water). ownerOf(1)=0xa1E5…892f. tokenURI(1)=https://what-the-mix-testnet.vercel.app/api/nft/1 returns Steam JSON; image endpoint HTTP 200 image/svg+xml. Job row done, token_id 1. Testnet evidence only: never submit these hashes.
- [ ] Next: Mainnet (96) setup with NEW signer, separate DB, production auth and build, Discovery deploy on 96, one real gameplay mint, then KUB Store developer link and event form. Separate approval for every deploy, migration, push, transaction and submission. Bonuses skipped.

### 15 Dec 2026 16:20 · Claude Code · Mainnet signer created, awaiting funding

- [x] Pong approved new local Mainnet signer only. Address 0xCF61F10244B1972FC21ABbEF66bCc6e4C0602609, key in ignored .env.mainnet.local (chain 96, mint flags false). Never export to Vercel. Mainnet gas 30 gwei: Discovery deploy ≈0.045 KUB, one mint ≈0.004 KUB.
- [ ] Pong funds signer (~0.1 KUB) directly and creates new Neon DB + new Vercel project in dashboards, then shares non-secret names. Then: separate approvals for migration, Vercel deploy, Discovery deploy on 96 with https://<mainnet-host>/api/nft/, one gameplay mint. Entry editable until 17:40.

### 15 Dec 2026 · Claude Code · Mainnet Discovery deployed

- [x] Pong funded signer 0xCF61F10244B1972FC21ABbEF66bCc6e4C0602609 to 0.06 KUB. Approved ONE Discovery deploy on 96, cap 0.05 KUB, metadata base https://what-the-mix-mainnet.vercel.app/api/nft/. [Discovery](https://www.kubscan.com/address/0x8ad8acb2218de70d011e06b2284f54564347dc9a) [creation](https://www.kubscan.com/tx/0x668c3a69b21f2ce7d509001090fc1c2575ba7da33fb1f18150d6a9919142839d), fee 0.04432131 KUB. Runtime matches artifact; signer has admin and minter roles. Balance 0.01567869 KUB, enough for one mint (~0.0038 max). Address appended to ignored .env.mainnet.local.
- [ ] Next: Pong creates Vercel project what-the-mix-mainnet and new Neon DB. Separate approvals: migration, Vercel deploy with chain 96 and this Discovery address, then ONE gameplay mint (deployment hash does not count for submission).

### 15 Dec 2026 16:35 · Claude Code · Mainnet gameplay mint + GitHub push

- [x] Pong approved ONE Mainnet mint, cap 0.005 KUB. mintDiscovery Steam (fire + water) to Google discoverer 0xa1E5…892f. [Tx](https://www.kubscan.com/tx/0x4e7762f1c0b911868caf4bf13699423a7d50444a23cebf04487eb2f2c4ae8be5) success block 37896083, fee 0.00301386 KUB. Transfer + Discovered verified, ownerOf(1)=discoverer, tokenURI https://what-the-mix-mainnet.vercel.app/api/nft/1 (needs Mainnet Vercel project to resolve). Sent directly from local signer, not via Mainnet DB queue.
- [x] Pong approved push. codex/ai-crafting-arcade pushed to Rurtt/what-the-mix up to 1563854 (includes Codex logo commit). Secret scan passed; keys absent from history.
- [ ] Pong: Developer Center project link, video link, submit form before 17:40.
