# What the Mix?! · Recipes worth sharing

15 Dec 2026 · Proposed implementation brief · Demo-ready on phone and desktop.
[Event decisions](../plans/2026-12-15-event-decisions.md) govern scope, money and release. [Plan](../plans/2026-12-15-recipe-surprise.md) · [Team handoff](../plans/2026-12-15-team-handoff.md)

## What should change

Pong reports chains like Storm, Big Storm, Gigastorm. The current prompt explicitly rewards bigger or stronger duplicates. This is a plausible cause. No one has traced the reported pair to a specific model response or stored recipe. Check the source before claiming a fix.

A player should want to tell a friend what happened. Keep the obvious answers that teach the game. Introduce surprises through consequences, double meanings, familiar situations and objects people use to solve a problem. Players should be able to explain the connection in one sentence. Encourage an answer that can be mixed again.

| Inputs | Example result | Why it works |
|---|---|---|
| Fire + Water | Steam 💨 | Predictable first win |
| Storm + Storm | Blackout 🔌 | Two storms take the power out |
| Blackout + Fire | Candle 🕯️ | A useful follow-up after losing power |
| Ice + Money | Frozen Assets 🧊 | A familiar phrase becomes literal |
| Ghost + Camera | Photobomb 📸 | Someone unexpected gets into the picture |
| Alarm Clock + Hammer | Snooze Button 🔨 | A very permanent way to sleep in |

Illustrative targets only. Never hard-code a winning demo, require one exact joke, or present examples as live discoveries. A consequence like Blackout is better than Mega Storm. An unrelated answer like Banana loses the connection. Allow ordinary words used in unexpected ways. Keep rare technical trivia out of starter rounds.

## Rules for new recipes

1. Keep Gemini through the current server client. Ask for one result in the existing JSON format with one emoji and a name of 1–3 words, at most 24 characters. For duplicate inputs ask what happens when there are two, too many, or when they collide. Quietly consider a physical outcome, a pun and a social consequence. Return only the best answer. Avoid mere changes in scale, power or quantity. Never require a joke on every turn.
2. After structural validation, reject an exact input echo or an output that reduces to either input after removing only leading size/intensity modifiers. Compare lowercase letters and digits without separators. Repeated prefixes count. Compare the complete remainder, so Big Ben, Big Bang, Gigabyte and Supernova remain legal when unrelated to the parent. Reject an empty remainder. Avoid substring bans. Keep existing content restrictions. Prompt bans real people, politics and protected characters. A regex cannot guarantee that. Check candidate outputs before mint approval.
3. Give one short corrective instruction on the existing retry. Keep existing per-provider limit, shared 8-second deadline, daily 2,000-call accounting and failure refunds. Never charge a second combine for a retry. Avoid extra ranking calls. Fail closed on invalid output. No fake data on shared Neon.
4. Save one canonical result per unordered pair. Repeat and reversed pairs reuse it for everyone. Preserve previously saved recipes, owners, item keys, names, token metadata and mint jobs. Existing dull pairs will stay dull. Audit them separately without editing or deleting them. Use a fresh isolated world to show changed behavior.
5. Keep emoji tiles and current SVG card. Improve presentation later through a consistent frame and existing foil treatment. Keep the 32 local effects. If time remains, audition offline ElevenLabs clips for Steam, Blackout and a discovery cue. Check usage rights and keep a versioned fallback. No per-mix audio or image API.

## Proposed quality check

Compare both prompts blind on the same 12 unseen pairs, the same provider settings and separate local data. Exclude prompt examples from the evaluation. Score each output for a clear link, surprise, and whether it invites another mix. Count failures in the denominator. Suggested release bar is at least 10/12 clear links, at least 4/12 genuinely funny or surprising results, more surprises than baseline, no modifier-only results and no unsafe results. Have Pong or a teammate judge the jokes before presenting these as player feedback. If live provider access is missing, report only fixture tests. A small sample is a demo check, not a general quality guarantee.

## Solana and auctions

Keep the signed Solana Memo and KUB ownership check for foil. Confirm eligibility with Superteam. A Memo records proof. It cannot escrow a KUB NFT, select a solvent winner or refund losing bids.

For V2, start with a timed USDT auction settled on KUB, where the NFT lives. Solana could record signed bid commitments for a cross-chain experiment. A commitment alone does not lock funds. A genuine Solana-funded auction needs a separate design for custody, verifiable settlement across chains, expiry, failed delivery and refunds. Two wallets add friction. Test whether players want to bid before adding that complexity. No auction implementation today. Fixed-price trading remains subject to the event cutoffs.
