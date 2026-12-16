# Pocket Curio Cabinets

A spot-the-difference game in six dense curio cabinets. Each cabinet is a
shelf grid of small curios — clocks, jars, shells, keys, teapots — and its
twin hides a handful of quiet changes: a colour swapped, a curio missing,
one shrunk, a pattern flipped, an object replaced, one slid sideways.

**6 cabinets · 57 hidden differences · twin lens 1.8x · hints · streaks ·
keyboard play.** Difficulty climbs from 7 differences in the Clockmaker's
Cabinet to 12 in the Astronomer's. Wrong clicks cost 5 seconds; the timer
bar turns amber, then red, as it runs low. Clear a cabinet to earn stars
and unlock the next; the atlas tracks all six.

## Play

Open `game/index.html` in a desktop browser (static files, no network), or:

```sh
node serve.ts   # http://localhost:8080
```

- Click a changed curio in either panel
- `H` hint (3 per cabinet) · `L` twin lens · arrows + `Enter` keyboard play
- `P` pause · `R` restart cabinet · `A` atlas · `1`–`6` jump to a cabinet
- `M` mute

## Entry program

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` via the vendored make.fun library. Node 22.18+.

Original art, names and sounds; every curio is drawn procedurally on
canvas, deterministically, so the twin differs only where a difference is
registered.
