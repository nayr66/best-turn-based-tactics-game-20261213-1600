# SLUICEWARD — open the floodgates and drown the low ground

[![make.fun](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/c/best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/nayr66/best-turn-based-tactics-game-20261213-1600/rank.svg)](https://make.fun/c/best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/nayr66/best-turn-based-tactics-game-20261213-1600/reward.svg)](https://make.fun/c/best-turn-based-tactics-game-20261213-1600)

A complete turn-based tactics game for the
[make.fun best turn-based tactics game bounty](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600).
Your wardens hold a flooding valley of channels and banks. Every tile
has an elevation, the water level rises as rounds pass, and any unit
standing beside a floodgate can open it: the water jumps a level at
once, units caught on the newly flooded ground are pushed uphill or
soaked for -2 defense, and the low ground stops being safe for
whoever trusted it. Drown them before the water takes your own bank.

## What is in the valley

- **120 maps** — 12 districts x 10 maps, each with its own name,
  objective, board size, floodgate count and enemy roster, laid out
  deterministically from its seed.
- **12 districts** — Millrace to Headgate, each with its own palette
  and terrain character.
- **24 unit classes** — Gate Wardens, Sluice Runners, Pump Mages,
  Heron Duelists and twenty more, each with a distinct silhouette,
  move, range, attack, defense and speed.
- **36 abilities** — Gatecall, Surge Push, Pump Blast, Ebb Hex and
  the rest; every class carries two, with cooldowns.
- **4 objective kinds** — rout, seize the ward shrine, survive the
  rising water, bring down the captain.
- A speed-based **turn order** across both forces, honest damage
  previews with elevation counted in the open, terrain that matters
  (reeds and stones defend, floodwater slows and soaks), and an
  enemy that climbs out of the flood and opens gates of its own.
- A red **danger zone** outlining every tile an enemy can strike next
  turn (outline only, so the terrain stays readable), dashed
  **telegraphs** naming each foe's intended target and
  damage, and a full **forecast panel**: damage, hit chance, counter,
  height and flanking bonuses, soaked defense, foe HP before/after.
- Every warden carries a **level and gear** (arm, waxed coat, gate
  key), the squad shares an **inventory** of gate keys, sandbags,
  mend tonics and reed rope, and victory pays out loot and stars.

## How to play

Units act fastest first. On your unit's turn, click a yellow tile to
move, click a red-ringed foe to attack, or use the panel: open an
adjacent floodgate, fire one of two abilities, or wait. Arrow keys
step the active unit, 1/2 ready abilities, G opens a gate, Space
waits, M opens the campaign map. The water rises one level every
two rounds — and immediately when a gate opens — flooding every
tile below the new level and soaking whoever stands there.
Progress unlocks the next map and saves in the browser.

## Run it

Static files, no build step, no network: serve `game/` with any
static server, or `node serve.ts` and open http://localhost:8080.
Hand in with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
