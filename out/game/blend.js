// BLENDSMITH — the game rules, as pure state: no DOM here, so the logic can
// be tested on its own. One game = 10 blends, 3 hearts, 15 seconds a round.
// A correct forge scores 100 + 10 per letter + 5 per second left, times a
// streak multiplier (1 + streak/4, capped at x2). A wrong guess or a timeout
// costs a heart and resets the streak. A hint reveals the next letter for
// 25 points.
import { makeRack, pickRounds } from './words.js';

export const ROUNDS_PER_GAME = 10;
export const SECONDS_PER_ROUND = 15;
export const START_HEARTS = 3;
export const HINT_COST = 25;

export function newGame(rand) {
  const rounds = pickRounds(rand, ROUNDS_PER_GAME);
  return {
    phase: 'howto', // howto | play | over
    rounds,
    roundIndex: 0,
    rack: [],
    rackUsed: [],
    guess: [],
    hearts: START_HEARTS,
    score: 0,
    streak: 0,
    bestStreak: 0,
    forged: 0,
    correct: 0,
    wrong: 0,
    hintsUsed: 0,
    secondsLeft: SECONDS_PER_ROUND,
    feedback: null, // { kind: 'good' | 'bad' | 'timeout' | 'hint', text }
    lastGain: 0,
    locked: false, // set while a round's verdict is showing, before it advances
  };
}

export function currentBlend(game) {
  return game.rounds[game.roundIndex];
}

export function startRound(game, rand) {
  const blend = currentBlend(game);
  game.rack = makeRack(blend.word, rand);
  game.rackUsed = game.rack.map(() => false);
  game.guess = [];
  game.secondsLeft = SECONDS_PER_ROUND;
  game.feedback = null;
  game.locked = false;
  game.phase = 'play';
  return game;
}

export function startGame(game, rand) {
  game.phase = 'play';
  game.roundIndex = 0;
  game.hearts = START_HEARTS;
  game.score = 0;
  game.streak = 0;
  game.bestStreak = 0;
  game.forged = 0;
  game.correct = 0;
  game.wrong = 0;
  game.hintsUsed = 0;
  game.lastGain = 0;
  return startRound(game, rand);
}

// Place the next free tile of `letter` into the guess. Returns false when the
// letter is not on the rack or the guess is already full.
export function placeLetter(game, letter) {
  const blend = currentBlend(game);
  if (game.phase !== 'play' || game.locked || game.guess.length >= blend.word.length) return false;
  const idx = game.rack.findIndex((c, i) => c === letter && !game.rackUsed[i]);
  if (idx === -1) return false;
  game.rackUsed[idx] = true;
  game.guess.push({ letter, rackIndex: idx });
  return true;
}

// Take the last placed letter back onto the rack.
export function takeBack(game) {
  const last = game.guess.pop();
  if (!last) return false;
  game.rackUsed[last.rackIndex] = false;
  return true;
}

export function clearGuess(game) {
  while (game.guess.length > 0) takeBack(game);
}

// Reveal the next unfilled letter of the answer, at the hint price. The
// revealed letter is placed from the rack like a normal tile.
export function useHint(game) {
  const blend = currentBlend(game);
  if (game.phase !== 'play' || game.locked) return null;
  const next = blend.word[game.guess.length];
  if (next === undefined) return null;
  if (!placeLetter(game, next)) return null;
  game.score = Math.max(0, game.score - HINT_COST);
  game.hintsUsed++;
  game.feedback = { kind: 'hint', text: `Hint: the next letter is ${next} (−${HINT_COST})` };
  return next;
}

function streakMultiplier(game) {
  return 1 + Math.min(game.streak, 4) / 4;
}

function endGame(game) {
  game.phase = 'over';
  game.feedback = null;
}

function nextRound(game, rand) {
  game.roundIndex++;
  if (game.roundIndex >= ROUNDS_PER_GAME || game.hearts <= 0) endGame(game);
  else startRound(game, rand);
}

// Submit the current guess. Returns 'good' | 'bad' | 'short'.
export function submitGuess(game, rand) {
  const blend = currentBlend(game);
  if (game.phase !== 'play' || game.locked) return 'short';
  if (game.guess.length < blend.word.length) {
    game.feedback = { kind: 'bad', text: 'Not finished yet — fill every slot first.' };
    return 'short';
  }
  const spelled = game.guess.map((g) => g.letter).join('');
  if (spelled === blend.word) {
    const gain = Math.round((100 + 10 * blend.word.length + 5 * game.secondsLeft) * streakMultiplier(game));
    game.score += gain;
    game.lastGain = gain;
    game.streak++;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    game.forged++;
    game.correct++;
    game.feedback = { kind: 'good', text: `+${gain} — ${blend.word} forged! ${blend.a} + ${blend.b} = ${blend.word}` };
    game.locked = true;
    const g = game;
    setTimeout(() => nextRound(g, rand), 1400);
    return 'good';
  }
  game.wrong++;
  game.hearts--;
  game.streak = 0;
  game.lastGain = 0;
  if (game.hearts <= 0) {
    game.feedback = { kind: 'bad', text: `That spells ${spelled}, not ${blend.word}. The forge goes cold.` };
    game.locked = true;
    setTimeout(() => endGame(game), 1400);
  } else {
    game.feedback = { kind: 'bad', text: `That spells ${spelled}. One heart lost — try again!` };
    clearGuess(game);
  }
  return 'bad';
}

// One second of the round clock. Returns 'timeout' when the round ends.
// A timeout locks the round: later ticks must not re-apply the penalty while
// the verdict is still showing before the round advances.
export function tick(game, rand) {
  if (game.phase !== 'play' || game.locked) return null;
  game.secondsLeft--;
  if (game.secondsLeft > 0) return null;
  game.wrong++;
  game.hearts--;
  game.streak = 0;
  game.locked = true;
  if (game.hearts <= 0) {
    game.feedback = { kind: 'timeout', text: `Time ran out on ${currentBlend(game).word}. The forge goes cold.` };
    setTimeout(() => endGame(game), 1400);
  } else {
    game.feedback = { kind: 'timeout', text: `Time ran out — the answer was ${currentBlend(game).word}. One heart lost.` };
    setTimeout(() => nextRound(game, rand), 1400);
  }
  return 'timeout';
}

export function accuracy(game) {
  const total = game.correct + game.wrong;
  return total === 0 ? 100 : Math.round((100 * game.correct) / total);
}
