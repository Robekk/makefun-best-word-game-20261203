// BLENDSMITH — the wiring: boots the game, listens to keyboard and mouse,
// runs the round clock, and serves the ?shot= demo states the screenshots
// are taken from. The rules live in blend.js, the pictures in render.js.
import { mulberry32 } from './words.js';
import { newGame, placeLetter, startGame, startRound, submitGuess, takeBack, tick, useHint, currentBlend } from './blend.js';
import { render } from './render.js';

const BEST_KEY = 'blendsmith-best';
const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
const seedParam = Number.parseInt(params.get('seed') || '', 10);
const seed = Number.isFinite(seedParam) ? seedParam : (Date.now() % 2147483647);
const rand = mulberry32(seed);

let game = newGame(rand);
let timerId = null;

function best() {
  try { return Number(localStorage.getItem(BEST_KEY) || 0); } catch { return 0; }
}

function saveBest() {
  try {
    if (game.score > best()) localStorage.setItem(BEST_KEY, String(game.score));
  } catch { /* private mode: best score just does not persist */ }
}

function draw() {
  app.innerHTML = render(game, best());
}

function stopClock() {
  if (timerId !== null) { clearInterval(timerId); timerId = null; }
}

function startClock() {
  stopClock();
  timerId = setInterval(() => {
    if (game.phase !== 'play') { stopClock(); return; }
    if (tick(game, rand) !== null) draw();
    else draw();
    if (game.phase === 'over') { saveBest(); stopClock(); draw(); }
  }, 1000);
}

function begin() {
  startGame(game, rand);
  draw();
  startClock();
}

function forge() {
  if (game.phase !== 'play') return;
  const result = submitGuess(game, rand);
  draw();
  if (result === 'good' || game.phase === 'over') {
    // The logic advances the round after its 1.4s feedback beat; redraw then.
    setTimeout(() => { if (game.phase === 'over') { saveBest(); stopClock(); } draw(); }, 1500);
  }
}

app.addEventListener('click', (event) => {
  const tile = event.target.closest('[data-letter]');
  if (tile) {
    if (placeLetter(game, tile.dataset.letter)) draw();
    return;
  }
  const action = event.target.closest('[data-action]');
  if (!action) return;
  const name = action.dataset.action;
  if (name === 'start' || name === 'restart') begin();
  else if (name === 'submit') forge();
  else if (name === 'hint') { useHint(game); draw(); }
  else if (name === 'clear') { while (takeBack(game)) { /* empty */ } draw(); }
});

document.addEventListener('keydown', (event) => {
  if (game.phase === 'howto' && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); begin(); return; }
  if (game.phase === 'over' && event.key === 'Enter') { begin(); return; }
  if (game.phase !== 'play') return;
  const key = event.key.toUpperCase();
  if (key >= 'A' && key <= 'Z' && key.length === 1) {
    if (placeLetter(game, key)) draw();
  } else if (event.key === 'Backspace') {
    event.preventDefault();
    if (takeBack(game)) draw();
  } else if (event.key === 'Enter') {
    forge();
  } else if (key === 'H') {
    useHint(game); draw();
  }
});

// ---- demo states for the screenshots (?shot=start|play|play2|end&seed=N) ----
// The clock is frozen in every demo state so the capture is stable.
function demoShot() {
  const shot = params.get('shot');
  if (!shot) return false;
  if (shot === 'start') {
    game.phase = 'howto';
    draw();
    return true;
  }
  if (shot === 'play' || shot === 'play2') {
    begin();
    stopClock();
    // Place the first two letters of the answer so the rack reads as mid-play.
    const blend = currentBlend(game);
    placeLetter(game, blend.word[0]);
    placeLetter(game, blend.word[1]);
    game.secondsLeft = 12;
    if (shot === 'play2') {
      // A just-forged round: fill every slot so the feedback matches the board.
      for (let i = 2; i < blend.word.length; i++) placeLetter(game, blend.word[i]);
      game.score = 180;
      game.streak = 2;
      game.bestStreak = 2;
      game.forged = 1;
      game.feedback = { kind: 'good', text: `+180 — ${blend.word} forged! ${blend.a} + ${blend.b} = ${blend.word}` };
    }
    draw();
    return true;
  }
  if (shot === 'end') {
    begin();
    stopClock();
    game.score = 1240;
    game.forged = 8;
    game.correct = 8;
    game.wrong = 2;
    game.bestStreak = 4;
    game.streak = 0;
    game.hintsUsed = 1;
    game.hearts = 1;
    game.phase = 'over';
    try { localStorage.setItem(BEST_KEY, '1240'); } catch { /* ignore */ }
    draw();
    return true;
  }
  return false;
}

if (!demoShot()) draw();
