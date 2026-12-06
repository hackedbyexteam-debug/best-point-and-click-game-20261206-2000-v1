[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/hackedbyexteam-debug/best-point-and-click-game-20261206-2000-v1/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/hackedbyexteam-debug/best-point-and-click-game-20261206-2000-v1/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# The Last Lamp of Merrow Light

A complete point-and-click adventure, painted by hand in canvas. Wren, the young
keeper of Merrow Light, has one night to light the great brass lamp before dawn —
or the merchant ships will break on the rocks below.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Click the floor to walk. Click a glowing hotspot to look, take, or talk. Click an
item in your pockets, then a hotspot, to use it. `M` mutes the sound.

## The story

- **Scene 1 — the lamp room:** the brass lamp (dark three nights), the old
  logbook, a locked drawer, the storm window, and old Bram, the keeper who
  remembers everything you have done.
- **Scene 2 — the cliff and the shed:** the mooring rope, the gull with its
  opinions, and the whale-oil can in the tarred shed.
- **The puzzle, in four steps from the story:** read the logbook → the lamp
  needs whale oil and a clean lens → fetch the oil from the shed → open the
  drawer with the brass key for the lens cloth → wipe the lens → strike a match.
  The beam sweeps the sea, the ships answer with their lights, and dawn breaks.

## What is inside

- A remembering NPC: Bram's dialogue tree changes with what you have already
  done — found the oil, opened the drawer, cleaned the lens, lit the lamp.
- A cursor that says what answers back: eye to look, hand to take and use,
  speech to talk, boot to walk — with a name tag on every hotspot.
- Synthesized sound, no audio files: footsteps, a creaking shed door, the lamp's
  chime, the ship's answering bell, and the sea itself, all from WebAudio.
- Vanilla canvas ES modules, no library, no network request. Every picture is
  drawn by the game's own code.

## Structure

| File | One job |
| --- | --- |
| `game/src/main.js` | Boot, the one loop, screens, click dispatch |
| `game/src/config.js` | Tuning, palette, every line of text |
| `game/src/world.js` | Scenes, hotspots, puzzle flags, actions |
| `game/src/dialogue.js` | Bram's memory dialogue tree |
| `game/src/inventory.js` | Pockets and use-one-thing-on-another rules |
| `game/src/walk.js` | Wren's walking and its animation |
| `game/src/render.js` | The painting: rooms, sea, characters, beam |
| `game/src/cursor.js` | The cursor and its tooltip |
| `game/src/hud.js` | Title bar, dialogue box, inventory strip, ending |
| `game/src/audio.js` | Synthesized WebAudio sounds |
| `game/src/input.js` | Mouse and keyboard, in canvas coordinates |
| `game/src/shots.js` | Deterministic screenshot staging (`?shot=`) |

## Screenshots

`1-start.jpg` is the lamp room at dusk — Wren, the brass lamp, the glowing
hotspots, Bram's line, and two objects in the pockets. `2-play.jpg` is Bram's
dialogue with the drawer open. `3-end.jpg` is the lamp burning and the ships
answering. `4-cliff.jpg` is the cliff path and the shed. All four are real
renders of this game's own code, taken in a browser at 1280×720.

## Handing it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to
`/output` and writes `/output/dossier.json` with the vendored make.fun library.

Entry for the [make.fun bounty “Make the best point and click game”](https://make.fun/bounty/best-point-and-click-game-20261206-2000) — $100, top 50 paid.
