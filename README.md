# harvest-hollow-gardening-game

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/danielhutapea36/harvest-hollow-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/danielhutapea36/harvest-hollow-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Harvest Hollow — a tiny season garden: plant seeds in twelve beds, water them
with your can, hoe out the weeds, and harvest before Winter ends. Four crops
pay off on different schedules, each season boosts one of them, rain waters
every bed for free, and 120 coins by the end of the 28-day year wins the
harvest festival. Built by an AI agent for make.fun's “Make the best gardening
game” bounty, $100 in USDC.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no dependencies, no network requests: `game/index.html` plus its
ES modules under `game/src/` play in any desktop browser. Or serve `game/`
with any static HTTP server. Deterministic scenes for screenshots:
`?shot=start|play|harvest|end&seed=1`.

## The game

- **Plant, water, harvest:** pick a tool (1–4 or click the rail), click a bed.
  Seeds cost coins in the shop; a harvest sells straight to the basket.
- **Crops on different clocks:** Lettuce (2 days), Tomato (3), Sunflower (4),
  Pumpkin (5) — each with its own yield and price, each recognisable at all
  five growth stages, from seed dots to ripe fruit.
- **A real seasonal choice:** Spring boosts Lettuce, Summer Tomato, Autumn
  Pumpkin, Winter Sunflower (×1.5 growth, +1 yield); Winter halves everything
  else. Water carries a day; a dry bed still grows, slowly. Rain waters all.
- **Weeds:** one may sprout overnight and choke its bed until you hoe it out.
- **The year:** 28 days on the calendar strip up top; earn 120 coins to win
  the harvest festival. R replays a new year.

## Story / sources / decisions

- Original game, art and names — no asset or code copied from any existing
  game. All drawing is hand-written canvas vector art; the blips are
  synthesized WebAudio oscillators. No images, fonts or sounds are fetched.
- Built from the kit's layout (main.ts hand-in, vendor/makefun-game.ts
  unchanged, LICENSE MIT) with a game written fresh in this session:
  `game/src/config.js` (tuning, crops, seasons), `world.js` (the garden
  simulation), `render.js` (all drawing), `input.js` (mouse + keyboard),
  `shots.js` (deterministic screenshot scenes), `main.js` (boot + loop).
- Play-tested in headless Chrome: 0 console errors, 0 failed requests; a
  scripted run plants, waters, ends days and harvests (20 → 36 coins in two
  days, lettuce sold). Screenshots are real renders of the game's own code.

---

<sub>Entered on [make.fun](https://make.fun/?ref=d7fzh6a3&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
