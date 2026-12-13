# Make ownership visible: short design

Status: reviewed by Pong 2026-12-14. Pong added the name switch and asked for a Codex handoff, taken as the go-ahead to build. Date: 2026-12-14. Event: 15 Dec 2026.
Extends `2026-12-13-ai-crafting-arcade-design.md`. Where the two disagree, this one wins.
Plan: `docs/superpowers/plans/2026-12-14-ownership-visible.md`.
Labels: **[P]** = Pong said so. **[C]** = proposed by the assistant, open to correction.

## Why

Pong's worry is that WHAT THE MIX?! feels too close to Infinite Craft. Several replacement cores were discussed on 14 Dec and all were dropped. Pong's reason for returning to this game: a player who mixes something new owns it automatically, with no extra step.

Today the game barely says so. The world-first screen never says the item is yours, and nothing tells you that other people used it.

This makes the game stronger. It does **not** make the mechanic original **[P]**, and the pitch must not claim that it does.

## Goals

1. A world-first says both things: you are the first to make it, and it is yours **[P]**.
2. Coming back to the game tells you how often other people used your discoveries **[P]**.
3. Nobody's name is announced to other players unless they choose it **[P: not everyone wants that, so make it adjustable]**.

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
 Lava Cat and 2 more of your discoveries were used 20 times by other players.   [x]
```

- It shows only what is new since the last time it was shown on this browser. Nothing new means no line.
- With several discoveries the line says "times", not "mixes", because one mix can use two of them.
- The named item is the one with the most new uses. Ties go to the newest discovery.

**What counts as one use [C]:** another player completes a pair for the first time with your discovery as an input. Free and pack mixes both count. Their repeats do not count, your own mixes never count, and using the same item in both slots counts once. This is a popularity number, not earnings.

### 3. A switch for your nickname, off by default

Nicknames are already random (like NeonFox42), never a real name or email. The panel that opens from your nickname in the header gets one checkbox:

```
 [ ] Show my nickname to other players
     Off: your discoveries appear without a name.
```

**Off by default [C]**, for new and existing players. A player who never opens the panel is never announced.

| Place | Switch off | Switch on |
|---|---|---|
| Live strip on the board | Someone discovered Lava Cat | NeonFox42 discovered Lava Cat |
| Big screen `/live` | Item only | by NeonFox42 |
| Today's discoveries | Dragon + ? = Lava Dragon | Dragon + ? = Lava Dragon · by NeonFox42 |
| Item page, other players | Discovered by another player | Discovered by NeonFox42 |
| Item page, yourself | You discovered this | You discovered this |
| NFT metadata | No discoverer name | No discoverer name |

- The switch covers past and future discoveries. Turning it off removes the name everywhere in the game at the next refresh.
- NFT metadata never contains the nickname, because explorers and marketplaces keep their own copies and the switch could not take it back.
- With the switch off the server does not send the nickname at all. It is not merely hidden on screen.

**Limit to be honest about:** a mint on KUB publishes the wallet address, and that cannot be hidden. Do not call the game anonymous.

The item page also gains "Used in N new mixes by other players", with the same counting rule as above.

## Approaches considered

**Names**

| | Approach | Trade-off |
|---|---|---|
| **Picked [P: adjustable, C: off by default]** | A "show my nickname" switch, off by default | Nobody is announced by accident, and those who want to brag can. Costs a database column and a migration the day before the event |
| | No names in public for anyone | Simplest, nothing to configure. Nobody can brag on the big screen |
| | Keep random nicknames everywhere | No work, but goes against what Pong asked |

**Remembering what you have already seen**

| | Approach | Trade-off |
|---|---|---|
| **Picked [C]** | Keep the last shown counts in the browser | No database change. A Google player on a second device sees the full total once |
| | Keep them in the database | Same on every device. Needs another column and a new route |

## How it is built [C]

- Count uses from `player_recipes` joined to `recipes`, where either input is the item and the player is not its `discovered_by`. No new table.
- `GET /api/me` adds `uses`: one entry per discovery of the player with at least one use (`id`, `name`, `emoji`, `count`), newest discovery first.
- The browser compares `uses` with saved counts once per page load, keyed by wallet. A missing saved count is 0. Save the new counts when the line is shown. Uses that arrive during a session appear at the next open.
- If browser storage is blocked, the line may repeat. It never blocks play.
- Use "your discoveries", not "your NFTs", in the welcome line. An NFT can be transferred outside the game, and the discovery record stays true either way.
- Add `players.show_name`, boolean, not null, default false. One additive migration. The old code keeps working after it, but **the new code fails on a database that has not been migrated**, so migrate first.
- The feed, daily discoveries and item page return the nickname or `null`. NFT metadata drops the attribute.

## Done means

- Test: another player's first-time mix adds one use. Their repeat, your own mix, and a failed or refunded mix add none. The same item in both slots adds one.
- Test: with the switch off (the default), feed, daily discoveries and item page return no nickname. On returns it, off again removes it. NFT metadata never has it.
- A world-first shows "It's yours." at 390 px without pushing "Keep playing" off the screen.
- Reopening after new uses shows the line once. Reopening again shows nothing.
- Existing tests, typecheck and lint pass.

## After this

The docs record no public deploy and no real KUB testnet mint yet. Those come next and matter more for the demo than any further polish. Each needs Pong's approval first.
