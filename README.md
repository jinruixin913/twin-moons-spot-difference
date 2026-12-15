# twin-moons-spot-difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/jinruixin913/twin-moons-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/jinruixin913/twin-moons-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Twin Moons — The Little Black Cat Spots the Difference.** A complete, original
spot-the-difference game in plain static files. Two near-identical storybook
pictures sit side by side; a little black cat with a red collar bell hides in
every scene, and something in the right-hand picture has quietly changed. Built
for the [make.fun "Make the best spot the difference game" bounty](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).
Open `game/index.html` in a desktop browser and it plays fully offline — no
network, no external fonts, images, audio or libraries. Every scene is drawn on
Canvas and every sound is synthesised with WebAudio.

## How to play

- **Spot it:** click a difference in either picture. A gold ring marks it on
  both panels, sparkles burst, and the counter ticks down — "3 LEFT · found
  4 of 7" is always on screen.
- **Five scenes, rising difficulty:** Lantern Market Morning (5 differences),
  Bamboo Tea House (6), Harbor at Dusk (7), The Cat's Library (8) and Moon
  Festival Rooftops (10) — 36 differences in all, hidden by design: a lantern
  changes colour, a window goes dark, a sail gains a patch, a star goes
  missing, the cat's bell turns silver.
- **Time pressure:** each scene has its own clock and a draining timer bar.
  A wrong click costs 5 seconds and breaks your streak; the last 15 seconds
  pulse red and tick.
- **Streaks & score:** consecutive finds build a combo multiplier. Hints
  (3 per scene) pulse a dashed ring around one unfound difference — helpful,
  but they cost points, and stars are graded on time left, mistakes and hints.
- **Magnifier:** hover to inspect details through a lens; keyboard players
  move a crosshair with arrows/WASD and mark with Enter.
- **Keys:** H hint · P pause · M mute · R restart scene · 1–5 jump to an
  unlocked scene. Finish all five for a campaign grade.

## The scenes

Warm storybook panels with layered skies, lantern strings, market stalls,
bamboo and steam, harbour water and sails, bookshelves and a sleeping cat,
festival rooftops under a big moon — ambient motion (swaying lanterns,
shimmering water, twinkling stars, the cat's tail) runs identically in both
panels, so the only differences are the ones planted for you.

## Tech

- `game/index.html` + ES modules in `game/src/`, one job each: `config.js`
  (layout), `scenes.js` (the five scenes and their 36 differences), `art.js`
  (shared painters and the cat), one `scene-*.js` per picture, `world.js`
  (state, timer, scoring), `render.js` (HUD, panels, markers, overlays),
  `audio.js` (synthesised sound), `shots.js` (deterministic screenshot
  scenes), `main.js` (loop + input). Zero dependencies, zero network.
- `main.ts` (Node 22) hands the entry in: copies `game/` and `screenshots/`
  to `/output` and writes `dossier.json` via the kit's
  `vendor/makefun-game.ts`.

## Run it

```sh
node serve.ts
# then open http://localhost:8080 — or just open game/index.html in Chrome
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
