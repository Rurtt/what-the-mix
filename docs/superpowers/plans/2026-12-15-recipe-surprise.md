# What the Mix?! · Recipe surprise implementation plan

> **For agentic workers:** Use superpowers:executing-plans inline. Track tasks with checkboxes and commit each verified task. One code writer.

**Goal:** Replace repetitive size upgrades with clear, surprising discoveries while preserving saved pairs.

**Architecture:** Keep the existing inventor, JSON validator, retry budget and canonical recipe store. Add a pure pair-aware check between parsing and accepting an invention. Compare prompt versions outside the shared world.

**Tech Stack:** TypeScript, Next.js, Vitest, PGlite, existing Gemini-compatible client.

**Spec:** [Recipe surprise](../specs/2026-12-15-recipe-surprise.md) · [Start here](2026-12-15-team-handoff.md)

## Global constraints

- Desktop checkout only, branch `codex/ai-crafting-arcade`. Keep changes scoped. No schema, wallet, checkout, queue, shared DB or release changes in this slice.
- Use local fixtures and isolated PGlite. Clear DB URLs, secrets and signing flags for tests. Never load untracked `env.local` or `neon`. No automated players on shared Neon.
- Existing event decisions win. Resume public rehearsal prerequisites as soon as available. Do not hold submission for this work.

## Review focus

1. A cached result can hide an improved prompt. Compare new pairs only.
2. A broad prefix ban can reject legitimate nouns. Match the whole remainder.
3. A retry or backup can exceed quota. Preserve debit and timeout handling.
4. Concurrent or reversed recipes can diverge. Keep one persisted winner.
5. Fixture tests cannot prove humor or moderation. Review real outputs separately.

## Task 1 · Establish current behavior

- [x] Read `src/lib/ai/{prompt,client,validate,slug,fake}.ts` and `src/lib/combine/combine.ts`. Identify stored examples, seeded outputs, local fake data or fresh model results from available evidence. Record unknowns. Do not query shared Neon for this task.
- [x] Run `npm test -- tests/ai-client.test.ts tests/ai-validate.test.ts tests/combine.test.ts`. Record baseline and current Git SHA. Recheck latest Google claim changes separately per handoff.
- [x] Create `tests/ai-surprise.test.ts`. Import proposed `isLazyResult(a: string, b: string, result: string): boolean` from `src/lib/ai/surprise.ts`. Assert true for Storm + Storm returning Storm, Big Storm, Mega-Storm, Gigastorm or Super Mega Storm. Also test Big Storm + Big Storm returning Gigastorm. Assert false for Blackout and unrelated legitimate words Big Ben, Gigabyte and Supernova. Run the file and confirm missing behavior.

Evidence at 74fb2b2: 37/37 focused, 162/162 full, clean typecheck and 3/3 contracts. New guard test failed on missing module as expected. Seed Cloud + Lightning gives Storm. Offline fake uses Storm as a motif. No Big Storm or Gigastorm found in seeds or fake outputs. Old prompt requests bigger duplicates. Saved vs fresh origin unknown. No shared DB read.

## Task 2 · Fix generation and retries

- [x] Implement `isLazyResult` using normalized comparisons and a small explicit modifier list such as big, bigger, giant, mega, giga, super, ultra and massive. Compare stripped and original forms of both inputs. Avoid treating single words that only look prefixed as generic banned terms. No new dependencies.
- [x] In `tests/ai-client.test.ts` mock two responses. Reject Gigastorm, then accept Blackout. Assert a corrective second prompt, exactly two fetches, one retry debit, unchanged JSON shape and no raw rejected text interpolated into instructions. Cover two rejected results, no retry budget, timeout, 429 and existing failover behavior. Watch new tests fail before editing client.
- [x] Update `src/lib/ai/prompt.ts` using the spec. Keep the tested phrase “uses both items”. In `src/lib/ai/client.ts` accept only parsed non-lazy answers. On retry request a different consequence or wordplay, keeping safety and format. Use current `beforeRetry` and deadline. Preserve `InventError` and `BusyError` behavior.
- [x] Extend `tests/combine.test.ts` for failed generation refund, no bogus element or mint, reversed pair reuse, and preexisting Gigastorm remaining untouched. Reuse existing concurrency tests. Run `npm test -- tests/ai-surprise.test.ts tests/ai-client.test.ts tests/ai-validate.test.ts tests/combine.test.ts tests/quota.test.ts`. Commit scoped changes after green.

Four failures before client change (lazy success, double rejection, exhausted retry, refund). Focused suite passed 66/66 including deadline, failover, concurrency and saved pairs. Updated older success fixtures that echoed Ice.

## Task 3 · Evaluate for demo

- [x] Add a local-only comparison script `scripts/review-recipes.ts` with injected `createInventor`, no database imports and no writes to recipes. Default to fixtures. Live mode must be explicit. Store baseline prompt from Task 1 SHA and compare with candidate using identical provider/model settings. Never print credentials. Bound the comparison to 24 primary calls and at most 24 retries total, no automatic warm-up. A local comparison does not debit app DB counters. Record external usage separately.
- [ ] Use held-out pairs: Rain + Rain, Mirror + Mirror, Clock + Clock, Cloud + Cloud, Volcano + Volcano, Cat + Keyboard, Ghost + Elevator, Bread + Fire, Fish + Bicycle, Robot + Vacation, Snow + Sun, Moon + Cheese. Replace overlaps if any entered the actual prompt. Record anonymized A/B outputs, errors, elapsed time and reviewer scores. Do not infer human scores from tests.
- [ ] Apply spec thresholds. If the candidate loses, keep baseline and record why. Run `npm test`, `npm run typecheck`, `npm run lint` and `npm run build`. Run `node scripts/sandbox-check.mjs` against the local app with mocked traffic. Confirm one free guest mix, one repeat and one refund at 390 and 1440 px.
- [ ] Record SHA, sample results, failed cases and next blocker in the handoff. No live provider test means quality remains unverified. Commit only reviewed code, tests and safe evidence. Return to event Step 3.

### Task 3 local evidence

- [x] [Blind fixture report](recipe-fixture.json) covers all 12 held-out pairs. 24 primary requests, 12 retries, zero external calls, zero final errors. Deliberately synthetic Mega Rain and Fixture test rejection only. Timing is local. Separate all-invalid test stops at 48 attempts and keeps 12 failed rows. Baseline prompt matches 74fb2b2.
- [x] 183 app tests, typecheck, lint and production build passed. Edge sandbox passed at 390, 1440 and 1920 px including guest 15 → 14, failed mix 14, repeat 14 and held mint after reload.
- [ ] Live quality gate remains open. In an isolated shell with approved AI settings only, run `npx tsx scripts/review-recipes.ts --live > review.json 2> key.txt`. Keep key separate until scoring. Count failures against 12. Require ≥10 clear links, ≥4 surprises, more than baseline, zero unsafe and zero size-only results. Retain baseline if candidate loses. No reviewer scores yet.
