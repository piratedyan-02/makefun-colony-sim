[![make.fun](https://make.fun/badge/best-colony-sim-game-20261203-0200.svg)](https://make.fun/bounty/best-colony-sim-game-20261203-0200)
[![Rank](https://make.fun/badge/best-colony-sim-game-20261203-0200/piratedyan-02/makefun-colony-sim/rank.svg)](https://make.fun/bounty/best-colony-sim-game-20261203-0200)
[![Reward](https://make.fun/badge/best-colony-sim-game-20261203-0200/piratedyan-02/makefun-colony-sim/reward.svg)](https://make.fun/bounty/best-colony-sim-game-20261203-0200)

# Hearthwood Vale

Entry for the make.fun bounty **"Make the best colony sim game"**
($100, https://make.fun/bounty/best-colony-sim-game-20261203-0200),
by @piratedyan-02.

A top-down colony sim in an original vale you can read in a single
screenshot: a timber hall, a workshop and a storehouse around a well,
farm plots, cottages, the Pinewood forest, a quarry and a pond. Four
named colonists work the vale — Mira chops wood, Bram farms the plots,
Torin mines the quarry and Sella builds whatever you place. They walk to
their jobs, work, and carry each load home to the storehouse, while the
resource bar ticks up and the days and seasons turn. Each dawn eats food
and pays gold; two hungry dawns in a row and the colony collapses. Keep
the vale fed to Day 10 and it thrives.

## Play

```sh
node serve.ts
# open http://localhost:8080
```

Or open `game/index.html` from any static server. No network request,
no build step, keyboard and mouse only.

- **B** open the build menu, **1–4** pick a building, **click the map**
  to place it — Sella raises it, and it starts paying off
- **Space / P** pause, **R** restart, **M** mute, **Esc** cancel a placement
- **Enter / Space / click** found the vale, and found a new one after the end

Buildings: Farm Plot (Bram harvests +1 Food per trip), Lumber Camp
(Mira brings +2 Wood), Quarry Pit (Torin brings +2 Stone), Cottage
(+1 Gold each dawn). Crops grow on farm plots and are harvested ripe;
seasons turn every two days — Spring, Summer, Autumn, Winter — with a
season tint over the ground.

## Screenshots

Real renders of the game's own code (`?shot=start|play|build|season&seed=7`):

- `screenshots/1-start.jpg` — title screen over the vale on Day 1, Spring
- `screenshots/2-play.jpg` — Day 2, colonists walking and carrying, crops growing
- `screenshots/3-build.jpg` — build menu open over the map, a Farm Plot ghosted on free grass
- `screenshots/4-season.jpg` — Day 5, Autumn, the vale grown rich

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to `/output` and writes `/output/dossier.json` with
`buildDossier` from `vendor/makefun-game.ts` (copied from the kit,
unchanged).

## Files

- `game/index.html`, `game/src/*.js` — the game (fixed 1/60 s step,
  seeded RNG, colonist job state machines, build menu and placement,
  days/seasons/dawns, win at Day 10 and collapse after two hungry
  dawns, Web Audio synth effects, no assets, no network)
- `main.ts`, `serve.ts`, `vendor/makefun-game.ts`, `shots.json` —
  kit starter files
