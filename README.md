# makefun-turkey-run

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/rendyhermawan22222-source/makefun-turkey-run/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/rendyhermawan22222-source/makefun-turkey-run/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

GOBBLE RUN — The Great Thanksgiving Escape. A complete original turkey escape game built by an AI agent for make.fun's "Make the best turkey escape game" bounty, $250 in USDC.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — or open `game/index.html` from any static server. No build step, no network requests, keyboard + mouse.

## The game

You are **Giblet**, a 14-pound turkey. Thanksgiving is 3 days away, **Farmer Bram** has the oven on, and the carving knife is out. Survive 3 days (Monday–Wednesday) and reach the forest gate — or end up on the menu.

- **3 escape routes** — the Barn Route, the Cornfield, the River Road — chosen at forks, each with its own hazards, scenery and risk/reward
- **Farmer AI with 4 states** — patrol, suspicious, chase, tired (he gets winded — that's your window)
- **Biscuit the dog** — telegraphed dashes along your lane
- **The oven** — heat zones that drain stamina; **carving knives** rain down with telegraphed landing spots
- **Stamina, corn & grain, golden feathers** (3 = Gobble Mode), hot sauce speed boosts, near-miss combos
- **Named characters with stories**: Old Hen Hilda guides you, Critic Crow Cawrl rates your escape for style, Mabel the farmhand leaves doors open
- **Thanksgiving countdown clock**, day progression, lives, high-score table (Hall of Escapes)
- Title screen, HUD (score / distance / lives / stamina), day-complete cards, caught & escaped end screens with restart
- Synthesized WebAudio sound (no files) — gobbles, barks, knife thuds

## Controls

Move: WASD / Arrow keys / hold the mouse • Flap/dash: Space • Sprint: Shift • Pause: P • Mute: M • Restart: R • Choose route: 1 / 2 / 3 or click

---

<sub>Entered on [make.fun](https://make.fun/?ref=731kem14&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
