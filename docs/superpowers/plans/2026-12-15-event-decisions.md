# What the Mix · Event-day decisions and Codex handoff (15 Dec 2026, 12:30)

Decided by Pong in a Claude chat. Read this after `docs/superpowers/specs/2026-12-15-kub.md` and `docs/superpowers/plans/2026-12-15-kub.md`. Where this file conflicts with them, this file wins.

Submissions close 17:40 Bangkok. The entry is editable until then: submit a working version early, then improve it.

[Latest team handoff](2026-12-15-team-handoff.md) · [Recipe design](../specs/2026-12-15-recipe-surprise.md) · [Local execution plan](2026-12-15-recipe-surprise.md)

## 0. Workspace rules (why chat and Codex drifted)
- Only workspace: `C:\Users\Acer\Desktop\BitKub Hackathon\what-the-mix`, branch `codex/ai-crafting-arcade`. Ignore `D:\BitKub Hackathon\what-the-mix`.
- Source of truth: git history and the plan checkboxes, not chat summaries. Tick each box with its test result when done.
- One writer at a time. Codex writes code. The Claude chat only decides and writes docs.
- At 12:29, `src/lib/chain/mintQueue.ts` and `tests/mintQueue.test.ts` had uncommitted edits, and `docs/superpowers/specs/2026-12-15-kub.md` was untracked. Finish or commit that work first.
- Every Neon migration, push, deploy and on-chain transaction still needs its own yes from Pong (AGENTS.md).

## 1. Decisions
| Topic | Decision |
|---|---|
| Network | Test on KUB Testnet (25925) first, then deploy to Mainnet (96). One codebase with a network switch, not two versions. Only Mainnet counts for submission. |
| Pack price | **1 USDT** per pack = `1000000` raw units (6 decimals). Replaces the proposed 590000. Payment stays in USDT, not KUB (the USDT bonus needs it). You may show "≈ x KUB" as a label only. |
| Testnet USDT | Testnet has no USDT and no KKUB/USDT pool. Deploy a mock USDT on testnet that matches the real one: 6 decimals, `approve`/`transfer`/`transferFrom` return no bool, and `approve` reverts unless the current allowance is 0. Use it for the checkout rehearsal only. |
| In-game KUB to USDT swap | Not in scope. Fund the demo wallet manually on kublerx.com (Pong does this himself). |
| Share / referral | Build it. +5 combines per friend. Credit only after the invited friend's first successful combine. Each friend counts once. Max 5 credited friends per inviter per day (+25). Off-chain (DB), so it needs a migration, which needs Pong's approval. |
| Trading | Stretch goal. Start only if the base game plus both bonuses are live on Mainnet and saved in the submission by **16:00**. Otherwise skip it and pitch it as V2. |
| Partner booster (+500) | Undefined on the Builder Hub. Do not build anything for it until the organizer says what qualifies. |

## 2. Order of work
1. [x] Commit or finish the in-progress `mintQueue` work. Rerun `npm test`, `npm run typecheck`, `npm --prefix contracts test`.
2. [x] Set the pack price to `1000000`. Add a mock USDT contract and a testnet deploy path (Istanbul compile, same as Mainnet).
3. Testnet rehearsal (ask Pong before each tx): deploy Discovery + PackCheckout + mock USDT on 25925, run one mint, one pack purchase (approve, then buy, then credit spent), and one Solana Memo on devnet. Record the hashes below.
   - Note: testnet uses EIP-1559 and accepts newer opcodes. Mainnet uses legacy type 0 transactions and Istanbul. A testnet pass does not prove Mainnet works.
4. [x] Local only. Share / referral feature with tests (duplicate friend, self-invite, daily cap, credit only after the friend's first combine).
5. After Pong approves: deploy to Mainnet (96), deploy the app, make one real game tx, one real USDT purchase, and one Solana proof. Fill in the submission form and save it.
6. If all of step 5 is saved by 16:00: build trading (section 3). Otherwise stop and polish the demo, video and pitch.

## 3. Trading (stretch, only after the 16:00 check)
- New contract `Marketplace.sol`: `list(tokenId, priceUsdt)`, `buy(listingId)`, `cancel(listingId)`. Fixed price in USDT. Use SafeERC20 and ReentrancyGuard. Escrow the NFT on list, or check ownership and approval again on buy. Emit events for list, buy and cancel.
- Tests: buy after a transfer, double buy, cancel by a non-seller, the USDT allowance quirk, reentrancy.
- UI: a List / Buy panel in the Book. Only wallets holding KUB for gas can trade. Never fund guest wallets.
- Hard stop: if it is not live on Mainnet by 17:15, revert the UI exposure and keep the submitted version.

## 4. Questions for organizers (ask on site)
1. The official USDT address (the homepage says "TBA"; the kits list `0x21CdC3706B8C7B1836Df0E533Dd884069521350B`).
2. What qualifies for the Partner Integration Booster (+500).
3. Superteam: does a Solana Memo proving ownership of a KUB NFT count as cross-chain?

Still needed from Pong: the treasury wallet address that receives pack payments.

## 5. Evidence (fill in)
- Testnet: Discovery ___ · PackCheckout ___ · mock USDT ___ · mint tx ___ · purchase tx ___ · Solana devnet memo ___
- Mainnet: Discovery ___ · PackCheckout ___ · game tx ___ · USDT purchase tx ___ · Solana proof ___ · app URL ___ · Dev Center ___ · video ___

## Codex checks · 15 Dec

- [x] Step 1 already committed in a679c20. No outstanding queue diff. 150 tests, typecheck and 2 contract tests passed with guest claim changes.
- [x] Step 2 defaults to NEXT_PUBLIC_KUB_CHAIN_ID=25925 with Solana devnet. Set 96 at build and runtime only for approved Mainnet release, with a separate database and separate signing credentials. Signed login, order proof, explorer and mint scope follow network. Fixed pack price 1000000. Testnet client read block 37429993. Focused tests 19 Testnet and 10 Mainnet configuration, contract tests 3/3 including empty return and allowance reset. No public write.
- [ ] Step 3 waiting for a real metadata host per Pong. Existing what-the-mix.vercel.app commit c8e1ef7 uses legacy elements.token_id, not scoped mint_jobs. Do not point new NFTs at this build. Treasury still undecided. No Testnet signer or Google client configured here. MockUSDT issues 100 rehearsal units to TESTNET_BUYER during deployment. Approve each deploy and transaction separately. Use a dedicated Testnet wallet and database. Never use the shared Neon credentials for rehearsal.
- Pong explicitly authorized local Step 4 during Step 3 blockers. No release approval.

- [x] Step 4 local implementation. Invite binds at first account creation. One reward per new player ID on first settled mix. Up to five credited friends per Bangkok day. Unspent bonus combines persist and are consumed after daily free quota, before simulated packs. Explicit paid spend stays separate. Guest identity cannot prevent one person creating multiple accounts. Migration 0004 generated and exercised only on embedded PGlite. Never apply to shared Neon without separate approval.
- [x] Combined checks following 7427449. 155 app tests, 3 contract tests, typecheck, lint and production build passed. Edge fixtures at 390, 1440 and 1920 checked referral panel, RPC outage and gameplay. Built app returned KUB Testnet block 37430357. Unsigned MockUSDT estimate 375739 gas at 30 Gwei. No public transaction.
- [ ] Step 3 still pending. Use isolated Testnet database, real metadata host, test-only signer, verified Google buyer wallet and distinct treasury. Suggested Testnet treasury is deployer's public address, subject to Pong's choice. No Mainnet, push, deployment, Neon migration or submission approval.

### Testnet database · 15 Dec 2026, 14:04 Bangkok · Codex

- [x] Pong approved 0000 only. Verified what-the-mix-testnet (fancy-voice-90641376), default branch production (br-ancient-frog-biuptmm3), initially empty. Applied 0000 via direct endpoint. Pooled readback matched one Drizzle entry, timestamp and SHA-256 prefix 49d26c307035, 14 public tables, 15 foreign keys, 3 named indexes. Zero players, recipes and mint jobs. Legacy database untouched.
- [x] 14:06 Bangkok. Pong authorized 0001 through 0004 on same Testnet project. Rechecked branch and 0000 first. Applied in order, verified each through pooled connection before proceeding.
- [x] 0001 nickname privacy default false. 0002 orders, foils, mint scope, paid balance and badge. 0003 guest default and account constraint. 0004 referral tracking, unique invites, no self-invites and bonus spend. All five hashes and timestamps match local Drizzle files. 17 public tables. Zero players, recipes or mint jobs.
- [x] 14:13 Bangkok, Codex. Approved starter seed committed on verified empty Testnet after checking all five migration hashes. Verified 4 starters, all 64 unordered recipes and all 68 unclaimed elements with sound. Zero players, mint jobs and AI usage rows. Legacy DB untouched.
- [x] KUB 25925 selects Sapphire Devnet, KUB 96 retains Sapphire Mainnet. Devnet Client ID in ignored local config only. SDK lookup succeeded and allowlist includes http://localhost:3000. Use localhost, not 127.0.0.1. Regression failed on previous Mainnet selection, then 18 Testnet auth tests, 3 Mainnet mock tests, typecheck and scoped lint passed.
- [ ] Verify real Google claim and reload before selecting buyer. Allowlist final HTTPS origin when known. Separate production Client ID required for Mainnet. No deployment, push or on-chain action.

### 15 Dec 2026 · 14:33 Bangkok · Codex · local Google and Profile checks

- [x] Reproduced early connectTo in Edge and delayed connector test. Wait for AUTH readiness, handle duplicate SDK promise rejection on popup close. Allow 90s for account selection. With localhost-only game fixtures, guest sign-in reached accounts.google.com, stayed open beyond 12s and reopened on retry. SDK still logs cancellation but no uncaught page error.
- [x] 19 focused tests, typecheck, scoped lint. Edge sandbox passed at 390, 1440 and 1920. Header fits at 390. Tested Profile wallet and invite copy at 390 and 1440 with fixtures. White Google button and compact mobile header.
- [ ] Pong to complete personal Google sign-in at http://localhost:3000 and reload. Confirm Google account, retained items and buyer address. No on-chain action, push or deployment.

### 15 Dec 2026 · 14:43 Bangkok · Codex

- [x] 808478c implements selected World First copy and local Stone icon. Guest prompt and Keep playing verified at 390 and 1440. Edge fixtures passed at 390, 1440 and 1920. No recipe or database edits.
- [x] Previous guest attempt reached nonce 200 and link 401. Added development-only rejection categories, no credential or wallet values. 25 focused tests, typecheck and scoped lint passed. No verification rules relaxed.
- [ ] Retry Google from same guest session on localhost:3000. Check server [guest-link] category before choosing any auth fix. Live account link and reload remain unverified.

### 15 Dec 2026 · 14:51 Bangkok · Codex

- [x] Read-only Testnet check confirmed Firework was daily and still in discoverer inventory. Removed client filter hiding owned daily items. Edge sandbox verified borrowed exclusion, owned inclusion and search at 390, 1440 and 1920. No game data changed.
- [x] Reproduced SDK READY followed by automatic CONNECTING in fixture. Wait for restored wallet before signing. Added local diagnostic categories only. 32 focused tests, typecheck and scoped lint passed.
- [ ] Live Google link still unverified. Previous retry produced no fresh challenge. After refresh check [guest-claim], [guest-link] and response status before further changes. Original 401 remains unexplained.

### 15 Dec 2026 · Codex · Google session recovery

- [x] Reproduced No EOA when cached connector reports connected before provider exists. Gate on ethereumProvider. 27 auth tests, typecheck and scoped lint passed. Isolated Edge with synthetic stale cache reached Google twice, including after popup cancellation.
- [ ] Verify real guest link after refresh. Earlier HTTP 401 remains unresolved until a new authenticated attempt reaches the server. Preserve guest storage.

### 15 Dec 2026 · Codex · Web3Auth v11 server verification

- [x] Latest live attempt reached nonce 200 and link/verify 401. Link logged key-unavailable. Added issuer-pinned Citadel JWKS and v11 EVM wallet matching. Legacy issuer remains pinned to its original key set.
- [x] Reproduced 401 before fix. Signed synthetic v11 credentials now link and sign back into same player through both routes with isolated PGlite. Forged, wrong-project and mismatched issuer credentials rejected. 49 tests passed, typecheck and scoped lint passed. Local verifier resolved both live Citadel keys and rejected unrelated signatures.
- [ ] Actual Google account success still unobserved. No user token captured. No deployment, push, migration or shared DB change.

### 15 Dec 2026 · Codex · Live local Google confirmation

- [x] After 8376f90, localhost logged POST /api/auth/link 200 and POST /api/auth/verify 200. Read-only Testnet aggregate confirmed one Google player, owning Firework. Current browser cookie and buyer wallet not independently confirmed.
- [x] Remote default branch codex/ai-crafting-arcade and existing Vercel production build both c8e1ef7. Keep legacy Neon and 15 jobs intact. No release action taken.
- [ ] Isolate Testnet hosting and confirm Git deployment settings before push. Mainnet requires separate database, build and approvals.

### 15 Dec 2026 · Codex · Read-only integration preflight at b5792dd

- [x] Seven checkout, pack, foil and network app tests plus three isolated contract tests passed. Local API reports 25925. Public KUB RPCs returned 25925 and 96. Solana Devnet and Mainnet genesis hashes match app constants.
- [x] Organizer DeFi kit token returned 6 decimals. KUBLERX QuoterV2 exact-output read at block 37894629 returned 2.397415 wrapped KUB for 1 USDT before gas. Quote only, no swap. Existing checkout remains 1 USDT for 100 combines.
- [ ] No public rehearsal or Mainnet proof yet. Capture Discovery address, Discovered and Transfer logs, token owner, PackCheckout address, PackPurchased and USDT Transfer in purchase receipt, then Solana Memo signature. Keep credits and foil status identified as off-chain. Confirm bonus eligibility before spending.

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
