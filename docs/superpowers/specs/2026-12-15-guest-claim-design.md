# Guest claim with Google · design
Status: draft for Pong's approval, 15 Dec 2026. Event-day addition. Local work only until separate approvals for the Neon migration, push and deploy. Demo-ready.

## Why
Guest-only leaves holes (Pong, 15 Dec):
- A guest world-first and its NFT belong to a key in `localStorage`. Clearing site data, private mode or a new phone loses that key forever. The discovery, NFT and simulated pack share then sit on a dead wallet.
- Every new browser is a fresh guest with fresh free combines. This farms quota and inflates popularity stats (known weak spot in the base spec).
- Guest items never move to Google, so signing in later throws progress away.

Guest play stays the instant entry. Google becomes the place where ownership is safe, and the game nudges guests toward it.

## Goals
1. Guests still play with one tap. No account wall before the first combine.
2. A guest who signs in with Google keeps their book, solved pairs, world-firsts, queued mints and today's usage.
3. NFTs never mint to a guest wallet.
4. Signing in is worth it: guests get 15 free combines per day, Google players get 25.
5. The server proves an account is Google. The client cannot just claim it.

## Non-goals (today)
- Merging guest progress into a Google account that already has progress. Planned after the event.
- Recovering a guest key that was already lost.
- Stopping someone who farms with many Google accounts. Google raises the cost only.
- Changing pack price, splits, contract or the world-first rule.

## Anti-goals
- A login prompt before the first combine.
- Any NFT or real value sent to a guest wallet.
- Rewriting who discovered an item. The player row keeps its id, so `discovered_by` never changes.
- Losing guest progress silently. Every refusal says what happened and where the items are.

## Decisions (Pong, 15 Dec)
- **[P]** Guest daily free quota 15, Google 25. Replaces the single 30 per day for free play. Pack rules unchanged.
- **[P]** Guests lose the NFT (held, not minted) and get the smaller quota. Play is otherwise identical.
- **[P]** Swap only today. Full merge later.

## Approaches considered
How progress moves to Google:
1. **Swap (picked).** If the Google wallet has no player row, the guest row takes the Google wallet. Everything keyed by player id follows for free. Small and safe on demo day. Gap: a Google account with progress cannot absorb a guest.
2. **Full merge.** Combine books, solved pairs, discoveries, queued mints and usage into an existing Google row, then delete the guest row. About three times the work and conflict cases. Deferred.

How the server knows an account is Google:
1. **Verify Web3Auth `idToken` (picked).** `getAuthTokenInfo()` in the installed Web3Auth returns an `idToken` meant for server-side verification. The server checks it with `jose` against Web3Auth's JWKS.
2. **Client says "google".** Rejected: any guest could claim 25 combines and dodge the mint hold.

## Design

### Data
- Add `players.account_kind text not null default 'guest'` with check `account_kind in ('guest','google')`. One Drizzle migration. Every existing player starts as `guest`.
- Never downgrade `google` to `guest`.

### Proving Google
- Client: after Web3Auth connects, call `getAuthTokenInfo()` and send `idToken` with the login or link request.
- Server (`src/lib/auth/google.ts`): verify the JWT with `jose` and a remote JWKS. Check signature, `exp`, issuer, and audience equal to `NEXT_PUBLIC_WEB3AUTH_CLIENT_ID`. Find the wallet entry in the token's `wallets` claim, derive its EVM address from the secp256k1 public key, and require it to equal the address that signed the login message (lowercase compare).
- Confirmed 15 Dec from https://docs.metamask.com/embedded-wallets/authentication/id-token/ and https://docs.metamask.com/embedded-wallets/features/server-side-verification/ (web3auth.io docs redirect there). Social logins: JWKS `https://api-auth.web3auth.io/jwks`, issuer `https://api-auth.web3auth.io`, algorithm `ES256`, `aud` = project client ID. The docs list one JWKS for all Sapphire networks. `wallets` entries look like `{ "public_key": "02…", "type": "web3auth_app_key", "curve": "secp256k1" }`: compressed hex, no `0x`, no address field. Client method `getAuthTokenInfo()` returns `{ idToken }`.
- Missing client ID: Google stays hidden as today, and every account is a guest.

### Login (`/api/auth/verify`)
- Body gains optional `idToken`. With no token, behavior is unchanged and a new row is `guest`.
- With a valid token whose wallet matches, create or upgrade the row to `google`. An invalid token returns 401. It never falls back to guest silently.

### Link (`/api/auth/link`, new)
Called when a guest session is active and the player picks "Continue with Google".
1. `requirePlayer()` gives the guest player id. Its row must be `guest`, otherwise 409.
2. Verify the Google login signature with a fresh nonce (same message and nonce rules as login) and the `idToken` as above.
3. In one transaction:
   - If no row has the Google wallet: update the guest row to `wallet = google`, `account_kind = 'google'`. Update `mint_jobs.to_wallet` from guest to Google where `status = 'queued'`. Update `pack_splits` wallet columns (`payer_wallet`, `a_wallet`, `b_wallet`, `result_wallet`) from guest to Google so simulated earnings follow. Leave `sent` and `done` jobs alone. None exist today, and an on-chain NFT cannot move.
   - If a Google row exists: change nothing in the guest row. Return `{ linked: false, reason: "google_has_progress" }`. The client then logs in to the Google account normally.
4. Set the session to the resulting player id.
- Client after a successful swap: remove `guest_key` from `localStorage`, because that wallet now has no row. A later "Play now" makes a fresh guest.
- Client on `google_has_progress`: show "This Google account already has items. Your guest items stay with the guest on this browser." and continue as the Google player. The guest key stays so the player can return to the guest after signing out.

### Quota
- `GAME.FREE_PER_DAY` becomes `GAME.FREE_GUEST = 15` and `GAME.FREE_GOOGLE = 25`.
- `reserveCombine` and `getBalance` read the limit from the player's `account_kind`. `freeLeft` is clamped at 0, because an existing guest may have used more than 15 today.
- After a swap, today's usage carries over (same player id), so a guest who used 10 has 15 left as Google.

### Mint hold
- Combine still enqueues a job for a guest world-first (`to_wallet` = guest). The discovery is recorded as now.
- `processMintQueue` only picks `queued` jobs whose `to_wallet` belongs to a `google` player. `sent` jobs keep recovering as now. Guest jobs wait until a swap moves them.
- The 15 existing queued jobs belong to a guest, so they are held. This fits "keep automatic minting off".
- Coordinate with the Mainnet plan, which also edits `mintQueue.ts`. This rule must survive its chain-namespace changes.

### Screens
- `/api/me` returns `accountKind`.
- Quota bar: guest shows `n/15` and "Sign in with Google for 25". Google shows `n/25`.
- World-first moment for a guest: keep the burst, name and sound. Replace mint status with "Sign in with Google to claim it. Guest items can be lost if you clear this browser." plus a Google button. Without a Google client ID, show only the loss warning.
- Item page for the guest discoverer: "You discovered this. Sign in to claim the NFT."
- Login panel: Play now stays primary. Change the Google line to "Keep your items safe and get 25 free mixes a day." Remove "Guest NFTs stay in your guest wallet", which is no longer true.
- Guest at 0 free combines: show "Sign in with Google for 10 more today."

## Tests (write first)
- `idToken` verification: valid token, wrong audience, expired, wallet mismatch, missing `wallets` claim. Use a locally generated JWKS key pair, no network.
- Login: no token makes a guest, a valid token makes or upgrades to Google, a bad token returns 401, Google is never downgraded.
- Link swap: book, solved pairs, `discovered_by`, today's usage and queued jobs follow. Sent or done jobs do not. Pack split wallets follow. Session points at the same id.
- Link refusal: an existing Google row leaves both rows unchanged and returns `google_has_progress`. A Google session calling link returns 409. A nonce cannot be reused.
- Quota: guest stops at 15, Google at 25, `freeLeft` never negative, swap mid-day keeps usage.
- Mint queue: a guest job is skipped, the same job runs after a swap.

## Weak spots
- Many Google accounts can still farm 25 a day each.
- A returning Google player on a new device cannot bring guest items until full merge ships.
- Web3Auth outage: guests keep playing but cannot claim. World-firsts stay recorded and held.
- Existing Neon players drop from 30 to 15 today.

## Left to the builder
- Exact JWKS URL, issuer and claim names, confirmed from Web3Auth docs and recorded here.
- Copy polish within the meaning above.
- File order that avoids clashing with the Mainnet plan's edits to `message.ts`, `web3authSigner.ts`, `schema.ts`, `mintQueue.ts` and the combine handler.
