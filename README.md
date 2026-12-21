# The Clockmaker's Last Hour — an escape room in three chambers

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/cryptorecceh/best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/cryptorecceh/best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

A complete, original escape room game that plays offline in a desktop
browser from its own static files — no network requests, no libraries,
no assets. The clockmaker has locked you in his house at the start of
the last hour before midnight. Every clue is hidden in plain sight:
three stopped clocks, a tapestry, a letter only glass can read. Open
nine locks across three chambers and walk out before the bell finishes.

## What's inside

- **3 chambers, one frame each** — the Workshop (three stopped clocks,
  an iron safe with a keypad, a door with three locks), the Library &
  Orrery (tapestry, bookshelf, three sky dials, fireplace), and the
  Bell Vault (midnight door, chain winch, four bells)
- **9 chained locks** — rug → brass key → desk drawer → screwdriver;
  clock code 7·2·9 → keypad safe → gear + oil; fuse → light;
  grandfather clock → library; tapestry book order → reading lens;
  lens + letter → hidden ink; orrery dials ☀☾★ → silver key;
  poker → lit candle → melted wax seal → winch crank;
  then the vault: silver key, timing winch, and the bell song
  (low · high · middle · high)
- **A real inventory** — 12 items, click-to-select and use-where-it-
  belongs, item combining (lens + letter, gear + oil), keyboard 1–9
- **Systems around the puzzles** — midnight countdown with wrong-code
  time penalties, score with difficulty multipliers (Story / Classic
  15:00 / Midnight 8:00), three-tier hints, an auto-written journal,
  pause, best-score memory, S–D escape rank, and 6 hidden clockwork
  mice to collect
- **Synthesized sound** — WebAudio clock tick, inharmonic bells,
  chimes and clunks; no audio files
- **Hand-drawn SVG rooms** — the art reacts to state: locks fall,
  lamps light, the pendulum swings, doors open onto moonlight

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` through any static file server. The entry
program hands the game in:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are real renders of the game's own code, staged with
`?shot=cover|library|vault|end` (see `shots.json`).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
