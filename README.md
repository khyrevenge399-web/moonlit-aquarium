# moonlit-aquarium

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/khyrevenge399-web/moonlit-aquarium/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/khyrevenge399-web/moonlit-aquarium/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

# Moonlit Aquarium

An original spot-the-difference game built for make.fun's **Make the best spot the difference game** bounty. Six twin tanks hang in a quiet gallery — the original and its twin — and somewhere between them a handful of quiet changes are hiding: a seahorse that blushed pink, a treasure chest swung open, a pair of eyes in the midnight dark. Ring every difference before the tide runs out.

Play it: open `game/index.html` in a desktop browser, or serve `game/` with any static file server. It plays fully offline — no network requests, no external libraries, no image or sound files. Every tank is drawn procedurally on canvas and every sound is synthesised with WebAudio.

## How to play

| Control | Action |
|---|---|
| Click / tap | Mark a difference on either picture — it rings on both |
| Arrow keys | Move the magnifier |
| Enter / Space | Mark at the magnifier |
| Tab | Hop the magnifier to the same spot on the twin |
| H | Hint: a shrinking ring closes on one unfound difference |
| P | Pause |
| M | Mute |
| R | Restart the tank |
| Esc | Back to the tank menu |
| 1–6 | Pick a tank from the menu |

## Features

- Six hand-composed procedural tanks, each painted twice with its own hidden changes: **Coral Reef**, **Kelp Forest**, **Sunken Galleon**, **Jellyfish Drift**, **Turtle Cove** and **Midnight Trench** — 41 differences in all, rising from 5 to 8 per tank
- The counter up top always says how many differences are left to spot, with progress dots beneath it
- A draining tide-line timer: wrong clicks cost 5 seconds and break your combo, quick finds in a row build combo bonus points
- Three hints per tank, each a teal ring that shrinks onto an unfound difference
- Every find is named as well as ringed ("the seahorse blushed pink"), with particle bursts on both pictures, a mirrored magnifier ghost on the twin, screen shake and a red cross on a miss
- Stars per tank, unlockable progression and a best score, saved locally
- If the tide runs out, the missed differences are revealed in teal so the retry teaches your eye
- Synthesised WebAudio throughout: pentatonic find chimes that climb with your combo, hint sparkles, a slow plucked music loop, win and lose stings
- Screenshot staging for the dossier (`?shot=play|menu|galleon|complete`)

## Files

- `game/index.html` + `game/src/` — the whole game (plain canvas 2D, ES modules)
  - `config.js` — layout constants and the six tanks with their hidden differences
  - `art.js` — the procedural paintings, original and twin
  - `audio.js` — synthesised sound and music
  - `render.js` — frame, HUD counter, menu and overlays
  - `main.js` — game state, input, timer, combos, hints and screenshot staging
- `main.ts` — hands the game in with the kit's vendored `vendor/makefun-game.ts`
- `screenshots/` — real renders of the game running in headless Chromium

## License

MIT — see [LICENSE](LICENSE).
