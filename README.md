# WHAT THE MIX?!

**15 Dec 2026** · [สรุปและรายละเอียดสำหรับทีม](docs/team-th.md) · [English team and AI handoff](docs/team-en.md) · [Demo checklist](docs/demo-runbook.md)

## Play and proof

- **Play now:** https://what-the-mix-testnet.vercel.app (mobile friendly; this build runs on KUB Testnet 25925)
- **KUB Mainnet (96) Discovery contract:** [`0x8ad8acb2218de70d011e06b2284f54564347dc9a`](https://www.kubscan.com/address/0x8ad8acb2218de70d011e06b2284f54564347dc9a)
- **Mainnet game transaction:** [`0x4e7762f1…ae8be5`](https://www.kubscan.com/tx/0x4e7762f1c0b911868caf4bf13699423a7d50444a23cebf04487eb2f2c4ae8be5): `mintDiscovery` for Steam (Fire + Water), first-discovery NFT #1 to the discoverer's Google wallet. Block 37896083, status success.
- **Testnet rehearsal:** same flow end to end on [Discovery 25925](https://testnet.kubscan.com/address/0xb08230118637aea8056c123c16cb5c683de58d4b), [mint tx](https://testnet.kubscan.com/tx/0xb733c1b8119f3267071beb15d80f79c416d2a7d7d6dbbeaa44a28869a5590d41), live metadata at https://what-the-mix-testnet.vercel.app/api/nft/1.

**What's on-chain:** each item's first discovery mints one ERC-721 on the Discovery contract. The `Discovered` event records the discoverer, item name and both parent items, so anyone can verify who found it first even after the NFT changes hands. Ordinary combines stay off-chain so play is instant and gas-free.

Built at AI Arcade 2026 with Claude Code and Codex (game logic, wallet flow, contracts, tests). In game, AI invents the name and emoji for brand-new pairs; the server validates the answer before saving so the same pair always gives the same result.

## About

WHAT THE MIX?! is a solo crafting game in a shared world. Guests can play immediately. The local build uses prepared recipes and a deterministic inventor unless a provider is configured. No money or live network writes are needed to play.

## Start locally

Use Node 24 and npm. From the repository root run

```sh
npm ci
npm --prefix contracts ci
npm run check-env
npm run dev -- --hostname 127.0.0.1
```

Open [the board](http://127.0.0.1:3000) and drag Fire onto Water or select **Play now**. Try Steam with Water next. Drag copies from the book onto the canvas, including duplicates. Tap two items or drag one onto another. The result replaces only those inputs. Drag a copy back to the book to remove it, or use Delete on a focused piece. Clearing the board leaves your book and balance intact. Positions reset on reload. A new pair costs one combine. A repeat is free. The first qualifying discovery unlocks the daily draw. [The silent projector](http://127.0.0.1:3000/live) follows the same database.

- No keys needed for local play. Development uses PGlite under `.data/world/`, automatic migrations, four starters and 64 prepared pairs. Use one process per local store. Stop the server before running database scripts on that store.
- If `DATABASE_URL` is set, the server uses Neon. Keep `.env.local` and `.neon` private. Restart the dev server after switching databases and use a separate session secret per environment. Migrations prefer `DATABASE_URL_UNPOOLED`. Keep automated players off the shared database.
- Guests own a local test signer. Clearing site data loses it. Google uses a separate wallet. Never put funds in a guest wallet.
- Paid packs are disabled. Run `npm run demo` for an isolated in-memory, 20-satang simulation using the real settlement path. No guest receives pack credits.
- Chain writes default off. Leave `ENABLE_TESTNET_MINT` unset. Get explicit approval before any deployment, push or network transaction. Rehearse on KUB Testnet 25925; KUB Mainnet 96 needs a separate signer and per-transaction approval.
- Copy variable names from `.env.example` to an ignored `.env.local`. Never commit keys. Production needs Neon, a strong session secret and the canonical HTTPS app origin. Set a test app URL for the QR code. Local loopback QR codes cannot open the laptop on a phone.
- The bundled v1 sound bank is 32 ElevenLabs sound effects (generated offline 2026-12-15, reviewed by Pong, mono 22050 Hz). Regenerate through the offline review workflow in the [runbook](docs/demo-runbook.md).

## Verification

```sh
npm test
npm run typecheck
npm run lint
npm run build
npm --prefix contracts test
npm run check-secrets
```

Regenerate the browser ABI from the compiled artifact with `node scripts/abi.mjs` inside `contracts/`. Keep compiler and contract package versions in the lockfile. The contract tests use an in-process local chain.

See the [spec](docs/superpowers/specs/2026-12-13-ai-crafting-arcade-design.md), [implementation checklist](docs/superpowers/plans/2026-12-13-ai-crafting-arcade.md) and [release gates](docs/demo-runbook.md).

Run `node scripts/sandbox-check.mjs` against the local dev server on port 3000 for isolated UI checks at 390, 1440 and 1920 px. The script intercepts game API calls with fixtures. Set `SANDBOX_SCREENSHOTS` to a local output directory to save captures.

For the other browser checks use an empty disposable rehearsal store, set ARCADE_REHEARSAL=true and AI_BASE_URL=fake in the local development process, leave DATABASE_URL unset, and use 127.0.0.1 port 3000. With Edge installed, run node scripts/play-check.mjs first, then daily-check.mjs, drag-check.mjs, audio-check.mjs and win-check.mjs from scripts. These checks create real local test activity and assume Steam wins the first draw. Never use a shared deployment or a team rehearsal store for QA.
