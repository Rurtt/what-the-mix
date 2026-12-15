# AI crafting arcade (AI Arcade on KUB Chain, 15 Dec 2026)

**Current work (14 Dec):** read "Start here" in `docs/handoff.md` and `docs/team-en.md`. Check the branch and working tree. Ownership is complete through Task 4 Step 5. Shared Neon already has migration 0001 and seed data. The next gate is Task 10 Step 8 of the base plan. Do not repeat setup or assume approval for release.

Read in this order:
1. `docs/superpowers/specs/2026-12-13-ai-crafting-arcade-design.md`: what to build (approved 2026-12-13).
2. `docs/superpowers/plans/2026-12-13-ai-crafting-arcade.md`: how to build it. Do the tasks in order and tick the checkboxes.
3. `docs/event-facts.md`: official event rules and schedule. Wins over other docs about the event.
4. `docs/handoff.md`: why the idea and the economy look like this.

Ignore `docs/idea-brief.md` and `docs/archive/` (dead ideas).

Rules:
- Test first, commit after each task. If a Pong-supplied key is missing, use the fake service and keep going.
- Obtain separate approval from Pong before each Neon migration, deploy, push or on-chain transaction. Private repository transfer grants no future approval.
- Keep automated players, fake recipes and rehearsal overrides off shared Neon. Use a clean local environment with no database URLs for rehearsal.
- Do not change items marked [P] without asking Pong. Items marked [C] can change; log the change in the spec.
- Never commit secrets. Rehearse on KUB Testnet (25925) first. KUB Mainnet (96) is the submission target (event rule), allowed only with Pong's separate approval for each deploy and transaction. Never fund guest wallets. See `docs/superpowers/plans/2026-12-15-event-decisions.md`.
- Reply to Pong in the language they write in. Code and docs for agents in English.
