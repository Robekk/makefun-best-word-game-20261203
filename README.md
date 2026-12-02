# BLENDSMITH — Build a Word Game People Want to Play

[![Bounty](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Robekk/makefun-best-word-game-20261203/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Robekk/makefun-best-word-game-20261203/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Two words walk in. One word walks out.**

BLENDSMITH is a small, complete word game about portmanteaus — words forged
from two parents. Each round shows two words and a clue for the word they make
together (SMOKE + FOG = **SMOG**). Click the letter tiles — or just type — to
spell the blend, then press **Forge it**. 10 rounds, 15 seconds a round,
3 hearts. Streaks multiply your points, hints cost 25.

## How to play

1. **Read the parents.** Each round shows two words and a clue for the word
   they make together.
2. **Forge the blend.** Click letter tiles (or type A–Z) to spell the new
   word, then press **Forge it** (Enter).
3. **Beat the clock.** 15 seconds a round, 10 rounds, 3 hearts. A wrong
   forge or a timeout costs a heart and resets your streak.

Scoring: 100 points per blend + 10 per letter + 5 per second left, times a
streak multiplier (up to ×2). A hint reveals the next letter for −25 points.

## Play it

No install, no network. Serve `game/` with any static server and open
`index.html`, or run `node serve.ts` and open http://localhost:8080.

- `game/words.js` — the 36 real portmanteaus, the seeded shuffle, the rack
- `game/blend.js` — the game rules as pure state (rounds, hearts, scoring)
- `game/render.js` — the three screens as plain DOM
- `game/main.js` — wiring: input, the round clock, the `?shot=` demo states
- `game/style.css` — warm paper, charcoal ink, forge orange
- `main.ts` — the hand-in program: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library

36 real portmanteaus, and no two games deal the same ten.
