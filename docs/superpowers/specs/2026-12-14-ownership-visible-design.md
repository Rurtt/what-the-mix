# Make ownership visible: short design

Status: WAITING FOR PONG'S APPROVAL. Date: 2026-12-14. Event: 15 Dec 2026.
Extends `2026-12-13-ai-crafting-arcade-design.md`. Where the two disagree, this one wins once approved.
Labels: **[P]** = Pong said so. **[C]** = proposed by the assistant, open to correction.

## Why

Pong's worry is that WHAT THE MIX?! feels too close to Infinite Craft. Several replacement cores were discussed on 14 Dec and all were dropped. Pong's reason for returning to this game: a player who mixes something new owns it automatically, with no extra step.

Today the game barely says so. The world-first screen never says the item is yours, and nothing tells you that other people used it.

This makes the game stronger. It does **not** make the mechanic original **[P]**, and the pitch must not claim that it does.

## Goals

1. A world-first says both things: you are the first to make it, and it is yours **[P]**.
2. Coming back to the game tells you how often other people used your discoveries **[P]**.
3. Nobody's name is announced to other players **[P: not everyone wants that]**.

Not goals: a new mechanic, new rules or prices, a marketplace, notifications outside the game, a profile page.

Must not happen: an extra step before or during a mix, wording that promises income, or a usage number that includes your own mixes.

## What changes

### 1. World-first screen

```
            WORLD FIRST
               🔥🐱
             Lava Cat
 You are the first in the world to make this.
                It's yours.
 We'll show you when other players mix with it.
        KUB Testnet · Minting...
            [ Keep playing ]
```

The mint status line stays as it is, so a queued mint is still shown as queued.

### 2. Welcome-back line

One quiet line on the board when the game opens, with a close button. No popup, no sound, no gold.

```
 Lava Cat was used in 14 new mixes by other players.            [x]
 Lava Cat and 2 more of your discoveries were used in 20 new mixes by other players.   [x]
```

- It shows only what is new since the last time it was shown on this browser. Nothing new means no line.
- The named item is the one with the most new uses. Ties go to the newest discovery.

**What counts as one use [C]:** another player completes a pair for the first time with your discovery as an input. Free and pack mixes both count. Their repeats do not count, your own mixes never count, and using the same item in both slots counts once. This is a popularity number, not earnings.

### 3. No names shown to other players

Nicknames are already random (like NeonFox42), never a real name or email. This removes them from every public place:

| Place | Now | After |
|---|---|---|
| Live strip on the board | NeonFox42 discovered Lava Cat | Someone discovered Lava Cat |
| Big screen `/live` | by NeonFox42 | Item only |
| Today's discoveries | Dragon + ? = Lava Dragon · by NeonFox42 | Dragon + ? = Lava Dragon |
| Item page | Discovered by NeonFox42 | "You discovered this" for you, "Discovered by another player" for everyone else |
| NFT metadata | Discoverer: NeonFox42 | Attribute removed |

The server stops sending nicknames in these responses, so they are not merely hidden on screen. You still see your own nickname in the header and the pack panel.

**Limit to be honest about:** a mint on KUB publishes the wallet address, and that cannot be hidden. Do not call the game anonymous.

The item page also gains "Used in N new mixes by other players", with the same counting rule as above.

## Approaches considered

**Names**

| | Approach | Trade-off |
|---|---|---|
| **Proposed [C]** | No names in public for anyone | Simplest, nothing to configure. The big screen loses "by NeonFox42" |
| | A "show my nickname" switch, off by default | Keeps bragging for those who want it. Adds a setting, a database column and a migration the day before the event |
| | Keep random nicknames everywhere | No work, but goes against what Pong asked |

**Remembering what you have already seen**

| | Approach | Trade-off |
|---|---|---|
| **Proposed [C]** | Keep the last shown counts in the browser | No database change. A Google player on a second device sees the full total once |
| | Keep them in the database | Same on every device. Needs a migration on the shared Neon database and a new route |

## How it is built [C]

- Count uses from `player_recipes` joined to `recipes`, where either input is the item and the player is not its `discovered_by`. No new table and no migration.
- `GET /api/me` adds `uses`: one entry per discovery of the player with at least one use (`id`, `name`, `emoji`, `count`), newest discovery first.
- The browser compares `uses` with saved counts once per page load, keyed by wallet. A missing saved count is 0. Save the new counts when the line is shown. Uses that arrive during a session appear at the next open.
- If browser storage is blocked, the line may repeat. It never blocks play.
- Use "your discoveries", not "your NFTs", in the welcome line. An NFT can be transferred outside the game, and the discovery record stays true either way.
- Remove `handle` from the feed, daily discoveries and NFT metadata, and from the item page query. Update the main spec's examples that show "by NeonFox".

## Done means

- Test: another player's first-time mix adds one use. Their repeat, your own mix, and a failed or refunded mix add none. The same item in both slots adds one.
- Test: feed, daily discoveries and NFT metadata contain no nickname.
- A world-first shows "It's yours." at 390 px without pushing "Keep playing" off the screen.
- Reopening after new uses shows the line once. Reopening again shows nothing.
- Existing tests, typecheck and lint pass.

## After this

The docs record no public deploy and no real KUB testnet mint yet. Those come next and matter more for the demo than any further polish. Each needs Pong's approval first.
