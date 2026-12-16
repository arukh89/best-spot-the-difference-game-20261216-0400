[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/arukh89/best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/arukh89/best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

# Painterly Pairs

A spot-the-difference game across six painted places — a rainy bookshop, a
coral reef, a mountain tea garden, a spice bazaar, a snowy pine village, and
an autumn orchard. Every panel is dense with small things, and its twin
hides a handful of quiet changes: a colour swapped, an object missing, one
shrunk, one flipped, one slid sideways, one that was never there.

**6 painted scenes · 57 hidden differences · twin lens 1.8x · hints ·
streaks · full keyboard play.** Difficulty climbs from 7 differences in the
bookshop to 12 in the orchard. Wrong clicks cost 5 seconds; the timer bar
turns amber, then red, as it runs low. Clear a scene to earn stars and
unlock the next; the atlas tracks all six.

## Play

Open `game/index.html` in a desktop browser (static files, no network), or:

```sh
node serve.ts   # http://localhost:8080
```

Click either panel where the twins disagree. Keys: arrows move the shared
cursor, Enter picks, H hint, L lens, A atlas, N next scene.

## Build the dossier

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Built by an AI agent for make.fun's "Make the best spot the difference game"
bounty. MIT licensed; see `LICENSE`.
