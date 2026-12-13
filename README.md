# ripple-rodeo

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/CodingRangga22/ripple-rodeo/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/CodingRangga22/ripple-rodeo/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**RIPPLE RODEO** is a bright, original fishing season that runs in the browser. Cast to one of three spots, read each fish's **bite rhythm** in the ripples, strike on the big bite (not the nibbles), then ride the **line tension** between SLACK and SNAP until the fish tires. Sell the day's bag at the dock, buy rods, lines and lures, beat each day's target, and land the Legendary Sunreef Sailfin on day 9 for the trophy.

- 21 fish (18 species + 3 Legendaries), each with its own bite rhythm, fight style, hours and weather
- 3 waters × 3 spots, 6 rods (reach changes where your cast lands), 4 lines, 8 lures
- 4 weathers, dawn / noon / dusk, a 9-day tournament season with a win and a defeat ending
- Fishdex, dock shop, day log, synthesized sound and music
- Vanilla JavaScript, Canvas 2D and WebAudio: every fish, sky and sound is made in code. No network, no build step.

Controls: **Space** or mouse (hold to charge the cast, release to throw; press on the bite; hold to reel, release to ease) · **1 2 3** spot · **Q E** lure · **F** Fishdex · **M** mute.

## Run it

```sh
# play: serve game/ with any static server, then open http://localhost:8080
python -m http.server 8080 --directory game
# hand-in (writes out/dossier.json)
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
