# makefun-point-and-click-game

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/rongt9161-oss/makefun-point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/rongt9161-oss/makefun-point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**The Last Light of Marrow Bay** — a point-and-click adventure for the [make.fun best point-and-click game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

Dusk on a cliff above the sea. The lighthouse lamp has been dark for an hour, a ferry is blinking for help out on the water, and Mara — the old keeper in the red shawl — can no longer climb the stairs. Talk to her, pry the rusted barrel lid with the hook on her late husband's watch chain, fill the oil can, light the lamp, and answer the ferry's signal: three short, one long.

Everything is drawn in code on a canvas (no images, no libraries, no network) and every sound is synthesized with WebAudio. Mara remembers what you did — her lines change as the story moves. The whole game is completable in about three to five minutes, with no waiting and no dead ends: every wrong pairing gets a story answer, never a bare "that doesn't work".

## Controls

- **Mouse:** click a place to walk there and use it; click an inventory item, then a place, to use the item there. Click the folded note to read it.
- **Keyboard:** Tab cycles the hotspots, Enter uses the focused one, Esc closes dialogue and overlays.
- **Goal:** relight the lamp and answer the ferry before the dark swallows her.

## Run it

```sh
python3 -m http.server -d game 8080
```

Then open http://localhost:8080 — no build step, no install.

## Screenshots

Deterministic states of the same game, via `?shot=`:

- `?shot=cover` — the opening scene
- `?shot=play` — the barrel lid pried, Mara's answer
- `?shot=puzzle` — the lamp room, lamp lit, note clue open
- `?shot=end` — dawn, the ferry turning home

## Files

- `game/index.html` — the page; `game/src/main.js` boots the game
- `game/src/paintScene.js` — all the painting: sky, sea, lighthouse, Mara
- `game/src/hotspots.js` — clickable places, outlines, labels
- `game/src/dialogue.js` — the dialogue box and Mara's lines
- `game/src/inventory.js` — the inventory strip and item use
- `game/src/puzzles.js` — the story state machine
- `game/src/cursor.js` — cursor shapes and labels
- `game/src/sounds.js` — WebAudio synth sounds
- `game/src/shots.js` — the deterministic `?shot=` states
- `main.ts` — builds the submission (copies `game/` + `screenshots/`, writes `dossier.json`)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
