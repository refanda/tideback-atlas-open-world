# 🐋 TIDEBACK ATLAS

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/refanda/tideback-atlas-open-world/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/refanda/tideback-atlas-open-world/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Play offline](https://img.shields.io/badge/play-offline%20in%20browser-2e9e57)](#play)

**A city on the back of a colossal tide-whale.** Five districts, a road
network that forks in every direction, and three silent Song Bells. Cross
the whale on foot or by red scooter, ring every bell in any order you like,
then sing the Storm Eel back to sleep at Headlight Point.

![Tideback Atlas cover](screenshots/1-cover.jpg)

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

No build step, no network: `game/index.html` is plain static files.

| Input | Action |
|---|---|
| WASD / arrows / click | Move in any direction |
| E | Mount / dismount the scooter |
| Shift | Sprint |
| Space | Sing a ♪ note (your weapon) |
| M | Open the Tideback Atlas map |

## The world

- **5 districts** — Tail Harbor, Coral Market, Spout Gardens, Eye of the
  Whale, Headlight Point — each with its own roofs, signs and townsfolk.
- **Landmarks that pull you forward** — the Headlight lighthouse, the giant
  Whale Eye, the Spout Mill windmill, the Rib Arch, the Tide Wheel and the
  Tail Docks.
- **Choose your route** — every district connects to at least two neighbours;
  the golden dotted route and the atlas map always show the next objective.
- **On foot or by vehicle** — the scooter is twice as fast; dismount anywhere
  and it stays parked where you left it.
- **A boss** — ring all 3 Song Bells and the Storm Eel rises at the arena.
  Sing notes at it until it sleeps, then free-roam the whale.

## Screenshots

| Crossroads: on foot, scooter parked | The atlas map |
|---|---|
| ![Crossroads](screenshots/2-crossroads.jpg) | ![Atlas map](screenshots/3-atlas-map.jpg) |

![The Storm Eel](screenshots/4-storm-eel.jpg)

## Structure

- `game/src/world.js` — districts, road graph, bells, landmarks
- `game/src/render.js` — isometric-leaning projection, terrain, buildings
- `game/src/actors.js` — hero on foot, hero on scooter, townsfolk, Storm Eel
- `game/src/hud.js` — quest chip, compass, minimap, big atlas map
- `game/src/audio.js` — WebAudio bell chimes and synth effects
- `game/src/main.js` — game loop, input, quest and boss logic
- `main.ts` — hand-in: copies `game/` + `screenshots/`, writes `dossier.json`

Built for the [make.fun Best Open World Game bounty](https://make.fun/c/best-open-world-game-20261224-0000).
MIT licensed — see [LICENSE](LICENSE).
