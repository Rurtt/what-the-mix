# iPad Google Login Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Google popup opens straight from the tap on iPad, players see Guest/Google status, and WORLD FIRST shows the automatic KUB mint.

**Architecture:** Cache one initialised Web3Auth instance (`prewarm`) created on mount; the tap only calls `connectTo`. UI reads `/api/me` and `/api/mint/[id]` that already exist.

**Tech Stack:** Next.js, React, @web3auth/modal, vitest.

**Spec:** docs/superpowers/specs/2026-12-15-ipad-google-login-design.md

## Global Constraints

- Demo build only: what-the-mix-mainnet; flag `NEXT_PUBLIC_MINT_ALL_DISCOVERIES=true`.
- Prewarm never calls the game server or `start()`.
- No GitHub push. Deploy only with Pong's approval (given 2026-12-15).

## Review Focus

- Prewarm fails (network, blocked iframe): tap must retry init, not stay broken. Covered by keeping `connectionPromise` reset on error.
- Tap before prewarm finished: tap awaits the same cached promise.
- Guest with mint flag off (Testnet build): old claim prompt unchanged.

---

### Task 1: Prewarm Web3Auth

**Files:** Modify `src/lib/auth/web3authSigner.ts`, `src/components/LoginPanel.tsx`, `src/components/WorldFirst.tsx`

- [ ] Split `connectWallet()` into cached `initWallet(): Promise<{ wallet, sdk }>` (constructor + `init`, reset cache on error) and the connect part; export `prewarm(): void` that starts `initWallet()` and swallows errors.
- [ ] Call `prewarm()` in a `useEffect` in `LoginPanel` and `WorldFirst` when a client ID exists.
- [ ] `npx tsc --noEmit` passes for `src/`.

### Task 2: Status badge and guest mint view

**Files:** Modify `src/components/QuotaBar.tsx`, `src/components/WorldFirst.tsx`

- [ ] QuotaBar shows `Google ✓` or `Guest` from `me.accountKind`.
- [ ] WorldFirst: guest + `NEXT_PUBLIC_MINT_ALL_DISCOVERIES === "true"` renders `<Mint>` plus Google button labelled to save progress.
- [ ] Typecheck, `npx vitest run` mint tests pass, commit.

### Task 3: Deploy and verify

- [ ] Add `NEXT_PUBLIC_MINT_ALL_DISCOVERIES=true` to `build/ops/deploy-mainnet.mjs`, sync changed files into `build/deploy`, deploy.
- [ ] Browser check: page 200, badge visible, Google tap shows popup request. Pong tests on iPad; if no popup, start option B.
