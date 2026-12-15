# iPad Google login and mint visibility (short design)

Date: 2026-12-15. Status: awaiting Pong's approval. Size: small change, demo build only.

## Intent

Pong needs Google sign-in working on stage (iPad Safari) on https://what-the-mix-mainnet.vercel.app, and players must see that a WORLD FIRST was minted on KUB Mainnet. Today the iPad shows no popup and seems to log in and out; the mint happens but the screen still says "Sign in to claim it".

## Findings

- Mint works: Electricity #2, Lava #3, Wave #4 auto-minted on 0x8ad8acb2218de70d011e06b2284f54564347dc9a. Game wallet now 0.0036 KUB, below one quote (0.0036) plus reserve (0.001), so the next mint waits for a top-up (Pong sends KUB; we never move funds).
- Login: the tap first imports and initialises Web3Auth (up to 15 s) and only then opens the Google popup. Safari blocks popups that are not opened directly from the tap.
- Status: Guest/Google only shows inside the Pack drawer. WORLD FIRST shows a claim prompt to guests even though demo mode already minted to their wallet; claiming later does not move a done mint.

## Approaches

- A. Pre-warm Web3Auth on page load so the tap opens the popup at once. Small, low risk. Picked as first step.
- B. Redirect mode on touch devices; resume sign-in on return. Most reliable on iOS, riskier (resume loop). Backup only if A still fails on Pong's iPad.
- Picked by Pong: C = A now, B as backup.

## Design (A)

1. `src/lib/auth/web3authSigner.ts`: split init from connect. Export `prewarm()` that runs `new Web3Auth` + `init` once and caches it. `connection()` reuses the warmed instance, so the tap goes straight to `connectTo`.
2. `LoginPanel` and the WORLD FIRST Google button call `prewarm()` on mount when a client ID exists. No automatic sign-in: prewarm never calls the server, so it cannot cause log-in/log-out.
3. Header badge next to the quota bar: "Guest" or "Google ✓" from `/api/me` `accountKind`.
4. WORLD FIRST: when `NEXT_PUBLIC_MINT_ALL_DISCOVERIES=true`, guests see the existing `<Mint>` status ("Minting…", then "Minted on KUB ✓" with the KUB Scan proof link) instead of the claim prompt. The Google button stays below as "Save progress with Google".
5. Keep the visible error reason from the previous fix.

## Non-goals

No redirect flow yet, no USDT/KUB payments, no GitHub push, no changes to the Testnet site.

## Verify

Typecheck, mintQueue tests, deploy to what-the-mix-mainnet, check Google popup opens in desktop browser, then Pong tests on iPad. If iPad still has no popup, do B.
