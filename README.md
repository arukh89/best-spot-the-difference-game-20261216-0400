[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/arukh89/best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/arukh89/best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

# Valley Twins — Six Painted Places

A spot-the-difference game across six bright painted places — a morning
market lane, a coral lagoon, an alpine meadow, a sunlit harbor, a bamboo
waterfall, and a golden oasis. Each scene is a whole little painting:
layered sky and hills, water, rooftops, trees, birds, flowers, and small
life everywhere. Its twin hides a handful of quiet changes: a kite
recoloured, a boat missing, a turtle flipped, a lamp gone dark, a flag
swapped.

**6 painted scenes · 57 hidden differences · twin lens 1.8x · hints ·
streaks · full keyboard play.** Difficulty climbs from 7 differences in
the market lane to 12 at the oasis. Wrong clicks cost 5 seconds; the
timer bar turns amber, then red, as it runs low. Clear a scene to earn
stars and unlock the atlas of all six valleys.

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
bounty at https://make.fun/bounty/best-spot-the-difference-game-20261216-0400.
MIT licensed; see `LICENSE`.
