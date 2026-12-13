# Fusecade

Working title for the AI Crafting Arcade entry. Guest-first crafting for one player in a shared world. The local build uses prepared recipes and a deterministic inventor unless a provider is configured. No money or live network writes are needed to play.

## Start locally

Use Node 24 and npm. From the repository root run

```sh
npm ci
npm --prefix contracts ci
npm run check-env
npm run dev -- --hostname 127.0.0.1
```

Open [the board](http://127.0.0.1:3000) and select **Play now**. Try Fire with Water, then combine Steam and Water. Tap two items or drag one onto another. A new pair costs one combine. A repeat is free. The first qualifying discovery unlocks the daily draw. [The silent projector](http://127.0.0.1:3000/live) follows the same database.

- No keys needed for local play. Development uses PGlite under `.data/world/`, automatic migrations, four starters and 64 prepared pairs. Use one process per local store. Stop the server before running database scripts on that store.
- Guests own a local test signer. Clearing site data loses it. Google uses a separate wallet. Never put funds in a guest wallet.
- Paid packs are disabled. Run `npm run demo` for an isolated in-memory, 20-satang simulation using the real settlement path. No guest receives pack credits.
- Chain writes default off. Leave `ENABLE_TESTNET_MINT` unset. Get explicit approval before any deployment, push or network transaction. Only KUB testnet 25925 is in scope.
- Copy variable names from `.env.example` to an ignored `.env.local`. Never commit keys. Production needs Neon, a strong session secret and the canonical HTTPS app origin. Set a test app URL for the QR code. Local loopback QR codes cannot open the laptop on a phone.
- The bundled v1 sound bank is synthesized. Use the offline review workflow in the [runbook](docs/demo-runbook.md) for ElevenLabs.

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

For browser checks use an empty disposable rehearsal store, set ARCADE_REHEARSAL=true and AI_BASE_URL=fake in the local development process, leave DATABASE_URL unset, and use 127.0.0.1 port 3000. With Edge installed, run node scripts/play-check.mjs first, then daily-check.mjs, drag-check.mjs, audio-check.mjs and win-check.mjs from scripts. These checks create real local test activity and assume Steam wins the first draw. Never use a shared deployment or a team rehearsal store for QA.
