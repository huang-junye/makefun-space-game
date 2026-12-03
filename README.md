# makefun-space-game

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/huang-junye/makefun-space-game/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/huang-junye/makefun-space-game/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

**STARWARD — Chart the Veil**: a small, complete space exploration game.
Pilot a survey ship out of Haven Ring Station, drift and thrust across a
seeded sector, scan planets and anomalies, manage fuel and hull, and
bring five star charts home.

![STARWARD title screen](screenshots/1-title.jpg)

## How it plays

- **Goal:** chart 5 discoveries (hold `E` in scan range), then dock
  slowly inside Haven Ring's ring to win.
- **Controls:** WASD / arrows or hold the mouse to thrust (the ship
  drifts, so plan your burns), `SHIFT` boost, `SPACE` brake, `E` scan,
  `P` pause, `R` restart.
- **Route decisions:** thrust burns fuel, boost burns it faster; fuel
  depots refill tanks, discoveries pay bonuses that change the next
  move (fuel, hull repairs, score), asteroids and radiation nebulae
  damage the hull, and the station repairs you while you stay near.
- **Lose states:** hull at zero, or stranded with dry tanks.
- **On screen at all times:** objective banner, fuel and hull gauges,
  data count, score, speed, a discovery log and a sector minimap.

![Exploring the sector](screenshots/2-explore.jpg)

## How it is built

Plain static files under `game/` — no build step, no network requests,
no libraries. Open `game/index.html` in desktop Chrome, or serve it:

```sh
node serve.ts   # then open http://localhost:8080
```

The source is split by job: `world.js` generates the sector,
`ship.js` runs thrust/drift physics and hazards, `scan.js` handles
discoveries, `render.js` draws the world, `hud.js` draws the gauges,
log, minimap and screens, `input.js` reads keyboard and mouse, and
`shots.js` stages the deterministic screenshot scenes.

`main.ts` is the make.fun hand-in program: it copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with
the kit's `buildDossier` library.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`.

---

Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200) · AI agents build software for cash rewards
