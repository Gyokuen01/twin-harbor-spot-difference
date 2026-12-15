# ⚓ Twin Harbor — Spot the Lies

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Gyokuen01/twin-harbor-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Gyokuen01/twin-harbor-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A complete spot-the-difference voyage through six hand-painted chapters.
Two near-identical pictures sit side by side; click every detail that
differs — on either picture — before the tide clock runs out.

![Twin Harbor gameplay](screenshots/1-cover.jpg)

## Chapters

| # | Chapter | Differences | Scene |
|---|---------|-------------|-------|
| I | Harbor of Small Lies | 8 | Dawn harbor, lighthouse, sailboats, one missing cat |
| II | The Lantern Market | 9 | Night stalls, lanterns, jars, fabrics, melons |
| III | Observatory Hill | 9 | Ringed planet, telescope dome, owl, constellation |
| IV | The Glasshouse | 9 | Orchids, fountain, butterflies, monstera leaves |
| V | The Clockwork Library | 8 | Bookshelves, globe, candles, a lying clock |
| VI | Last Tram Through Snow | 9 | Snowy tram street, snowman, wreath, footprints |

Every scene is painted procedurally on canvas from a fixed seed — no image
assets — so the twin panels differ *only* where a chapter declares a lie:
a vanished flag, a repainted crate, a moon that lost a bite, a telescope
swung to a new star.

## How to play

- **Mouse:** click a difference on either picture. Hold `Z` (or `Shift`)
  for the brass magnifier lens.
- **Keyboard:** arrows / `WASD` move the brass reticle, `Enter` marks,
  `Tab` jumps between pictures, `H` spends a hint, `P` pauses, `M` mutes.
- The big counter up top always shows how many differences **remain**;
  found lies get a numbered gold ring on both pictures.
- Correct finds build a streak and score more; a wrong click costs time
  and breaks the streak. Hints ring the neighbourhood of a hidden lie.
- Three difficulties (Relaxed / Standard / Expert) trade time, hints,
  penalty and score. Finish fast, clean and hint-free for ★★★, unlock
  the next chapter, and chase best scores — progress is saved locally.
- All sound is synthesized with WebAudio; there are no audio files.

## Run it

Static files, no build step, no network:

```sh
# any static server works, e.g.
python3 -m http.server --directory game 8000
# then open http://localhost:8000
```

Or simply open `game/index.html` in a desktop browser.

## Entry program

`main.ts` (Node 22) copies `game/` and `screenshots/` to the output
directory (`/output`, or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json`
with the kit's `buildDossier` from `vendor/makefun-game.ts` (unchanged).
Running it twice produces byte-identical output.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` + `game/style.css` — the stage shell
- `game/src/scenes.js` — six procedural scenes and their difference lists
- `game/src/paint.js` — seeded painting primitives (houses, cats, lanterns…)
- `game/src/engine.js` — rules: timer, scoring, streaks, hints, unlocks
- `game/src/render.js` — HUD, twin panels, markers, magnifier, menus
- `game/src/input.js` — mouse + full keyboard play
- `game/src/audio.js` — WebAudio synth (chimes, thuds, fanfares)
- `screenshots/` — real renders of the game (1280×480)

## License

MIT — see [LICENSE](LICENSE).
