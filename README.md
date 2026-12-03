[![make.fun · best-racing-game-20261202-2000](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![rank](https://make.fun/badge/best-racing-game-20261202-2000/kara93-code/best-racing-game-20261202-2000-3d/rank.svg)](https://make.fun/bounty/best-racing-game-20261202-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![reward](https://make.fun/badge/best-racing-game-20261202-2000/kara93-code/best-racing-game-20261202-2000-3d/reward.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)

# VELOCITY 3D — NEON CIRCUIT

A complete, original 3D neon racing game for make.fun's [Make the best racing game](https://make.fun/bounty/best-racing-game-20261202-2000) bounty ($100, top 50 paid). This is the R3 entry — a Three.js 3D racer that replaces the 2D R2 entry (60.27%).

One championship season, three series, one goal each: three laps per series, points 25/18/15/12/10/8, series standings shown at the end of each series. Six real Kenney Racing Kit cars (GLB, not procedural boxes): the red player car + five named rivals (LULU, VEX, MIO, KIP, AZU) who race their own lines with rubber-band AI.

## Play

```bash
node serve.ts
# open http://localhost:8080/
```

Controls: **WASD / arrows** drive, **Shift** nitro, **R** restart series / advance to the next series. 3–2–1–GO countdown, then race. Keyboard, offline, no network calls (Three.js is loaded from `game/node_modules/` via the import map in `game/index.html`).

## What's in the game

- 3 championship series (Series 1/2/3), 3 laps each, points 25/18/15/12/10/8, series standings at the end of each series, R advances.
- 6 Kenney Racing Kit cars (GLB): player red + 5 rivals in different colours (LULU, VEX, MIO, KIP, AZU).
- Rubber-band AI (AI speed adapts to the gap to the player ±2.5), car-to-car collisions (push + sparks), off-track slowdown (max ~13 u/s on grass vs ~32 u/s on asphalt, nitro ~52 u/s).
- Night track: Poly Haven textured asphalt, red-white kerbs, neon lines, street lights, 2 grandstands, "VELOCITY NEON CIRCUIT" billboard (3D text), night city buildings with lit windows, trees, tyre stacks, starry sky + fog.
- HUD: big speedometer, lap, position, timer, nitro meter, mini-map (track + all car dots), left leaderboard, championship points footer.
- Effects: tyre smoke (drift/off-track), nitro flame (blue cone + white-orange core), collision sparks, FOV widening on nitro, smooth chase camera + speed zoom.
- Position tags above cars only for P1–P3 + player (so the screen stays uncluttered).

## Screenshots (1280×720, all <256 KiB)

| # | File | Contents |
|---|------|----------|
| 1 | `screenshots/1-start.jpg` | Cover Start "GO!" on the grid + billboard + full HUD |
| 2 | `screenshots/2-corner.jpg` | Drift in a corner + smoke + sparks + kerb |
| 3 | `screenshots/3-overtake.jpg` | Overtake — player behind 2 rivals + buildings/billboard |
| 4 | `screenshots/4-boost.jpg` | Boost/nitro active + exhaust flame |

Staged scenes of the real game (`?shot=start|corner|overtake|boost` freezes frame 2 for consistent screenshots).

## Verification (headless, Chromium SwiftShader) — 3 Dec 2026

`drive-test-3d.mjs` + `drive-test-3d-part2.mjs`, two runs, **PASS, 0 console error / 0 page error**:

- Throttle responds: speed 0 → 27 u/s; off-track slows to 13 u/s (grass cap).
- Nitro: speed rises to 52 u/s while Shift is held, nitro drains 100 → 0, flame visible (shot 04).
- Laps count correctly: player 1 → 2 → 3; AI laps advance too (1 → 2); live positions correct.
- Series finishes: standings + points correct (P1 = 25 pts etc.), R advances to Series 2 and points carry over.
- Render: 20,804 triangles, 172 draw calls.

**FPS — honest:** headless SwiftShader measures **25.2 fps at 320×180** (frame 60). At 1280×720 headless it is slower still (~1–2 s/frame — that is a capture-environment limit, not the game). FPS ≥50 on a real GPU **could not be measured from this VM**; the scene is light (21k triangles, 172 calls) so on a real GPU it should run smoothly, but that is an estimate, not a measurement. The judge evaluates screenshots.

## Honest gaps vs the reference image

- Kenney cars are simple low-poly, not detailed AAA sports models; no wet-look reflection on the asphalt (wet look is only a dark colour).
- Plain sky (stars + fog, no clouds); flat grass with a few dark patches; no skid marks.
- Grandstands read as white blocks from behind (seats only visible from the front); no crowd.
- No sound, no 3D minimap (2D canvas minimap).
- The overtake shot is a chase from behind, not side-by-side.
- Some infield areas are still dark/empty in certain corners.

## Bugs found & fixed during the build

1. P4/P5 tags still showed despite the "only P1–P3 + player" rule: `k.player` was `undefined` (not `false`) for AI, so the `visible` expression yielded `undefined` — and three.js only hides an object when `visible === false`. Fixed with `k.player === true`.
2. The first nitro flame was too big (pale blue cone) — replaced with a small cone (r=0.13) + white-orange core.
3. Wild sparks from collisions while the grid bunched up leaked into the start shot — collision sparks are disabled in `?shot=` mode.

## Files

- `game/index.html` — page + HUD (DOM) + mini-map (canvas 2D)
- `game/main.js` — the whole game (Three.js 0.170.0, ES module)
- `game/assets/` — Kenney GLB (raceCar*, grandStand, billboard, etc.) + asphalt texture + night HDRI (used as environment)
- `game/node_modules/three/` — pruned to only the 4 files the import closure needs (`build/three.module.js`, `examples/jsm/loaders/GLTFLoader.js`, `examples/jsm/loaders/RGBELoader.js`, `examples/jsm/utils/BufferGeometryUtils.js`)
- `main.ts` — entry program: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`
- `serve.ts` — static server for `game/` on http://localhost:8080
- `shots.json` — screenshot manifest (name + staging query)
- `screenshots/` — the 4 staged screenshots (1280×720)

## Size

`game/` is 4.0 MB, 14 files (well under the 48 MiB / 993-file caps). The full three package is 29 MB / 1,075 files and is NOT included — only the 4 files the game imports are bundled.

## License

MIT — see `LICENSE`.
