// BLENDSMITH — everything the player sees: three screens (how-to, play,
// game over) drawn as plain DOM. No canvas, no images, no network — the
// whole look is CSS and text, so the screenshots are exactly the game.
import { accuracy, currentBlend } from './blend.js';

function hearts(heartsLeft) {
  return '♥'.repeat(heartsLeft) + '♡'.repeat(3 - heartsLeft);
}

function tile(letter, cls) {
  return `<span class="tile ${cls || ''}">${letter}</span>`;
}

function exampleTiles(word) {
  return word.split('').map((c) => tile(c, 'demo')).join('');
}

export function renderHowto(game, best) {
  return `
  <header class="masthead">
    <div class="kicker">A WORD GAME ABOUT MAKING NEW WORDS</div>
    <h1>BLEND<span>SMITH</span></h1>
    <p class="tagline">Two words walk in. <b>One word</b> walks out.</p>
  </header>
  <section class="card howto">
    <h2>How to play</h2>
    <ol class="steps">
      <li><b>Read the parents.</b> Each round shows two words and a clue for the word they make together.</li>
      <li><b>Forge the blend.</b> Click the letter tiles — or just type — to spell the new word, then press <b>Forge it</b>.</li>
      <li><b>Beat the clock.</b> 15 seconds a round, 10 rounds, 3 hearts. Streaks multiply your points.</li>
    </ol>
    <div class="example">
      <div class="parents"><span class="ingot">SMOKE</span><span class="plus">+</span><span class="ingot">FOG</span><span class="arrow">→</span><span class="ingot hot">SMOG</span></div>
      <p class="example-clue">“hazy air hanging over a city” — smoke + fog forge <b>SMOG</b>.</p>
      <div class="example-tiles">${exampleTiles('SMOG')}</div>
    </div>
    <button class="big-btn" data-action="start">▶&nbsp; Start forging</button>
    <p class="controls">Keyboard: <b>A–Z</b> place a letter · <b>Backspace</b> take one back · <b>Enter</b> forge · <b>H</b> hint (−25)</p>
    <p class="best">Best score on this browser: <b>${best}</b></p>
  </section>
  <footer class="foot">36 real portmanteaus. No two games deal the same ten.</footer>`;
}

function renderPlay(game) {
  const blend = currentBlend(game);
  const slots = [];
  for (let i = 0; i < blend.word.length; i++) {
    const placed = game.guess[i];
    slots.push(`<span class="slot${placed ? ' filled' : ''}">${placed ? placed.letter : ''}</span>`);
  }
  const rack = game.rack.map((letter, i) =>
    `<button class="rack-tile${game.rackUsed[i] ? ' used' : ''}" data-letter="${letter}" data-index="${i}" ${game.rackUsed[i] ? 'disabled' : ''}>${letter}</button>`).join('');
  const fb = game.feedback
    ? `<div class="feedback ${game.feedback.kind}">${game.feedback.text}</div>`
    : `<div class="feedback empty">Spell the blend, then forge it.</div>`;
  const timerPct = Math.max(0, (game.secondsLeft / 15) * 100);
  const timerCls = game.secondsLeft <= 5 ? ' low' : '';
  return `
  <header class="hud">
    <div class="hud-item"><span class="hud-label">SCORE</span><span class="hud-value">${game.score}</span></div>
    <div class="hud-item"><span class="hud-label">STREAK</span><span class="hud-value">×${game.streak}</span></div>
    <div class="hud-item"><span class="hud-label">HEARTS</span><span class="hud-value hearts">${hearts(game.hearts)}</span></div>
    <div class="hud-item"><span class="hud-label">BLEND</span><span class="hud-value">${game.roundIndex + 1} / 10</span></div>
  </header>
  <div class="timer${timerCls}"><div class="timer-fill" style="width:${timerPct}%"></div><span class="timer-text">${game.secondsLeft}s</span></div>
  <section class="card play">
    <div class="parents big"><span class="ingot">${blend.a}</span><span class="plus">+</span><span class="ingot">${blend.b}</span><span class="arrow">→</span><span class="ingot mystery">?</span></div>
    <p class="clue">“${blend.clue}”</p>
    <div class="slots">${slots.join('')}</div>
    <div class="rack">${rack}</div>
    <div class="actions">
      <button class="big-btn small" data-action="submit">⚒ Forge it (Enter)</button>
      <button class="ghost-btn" data-action="hint">Hint −25 (H)</button>
      <button class="ghost-btn" data-action="clear">Clear</button>
    </div>
    ${fb}
  </section>
  <footer class="foot">Forged ${game.forged} · Best streak ×${game.bestStreak} · Type letters or click tiles</footer>`;
}

export function renderOver(game, best) {
  const won = game.forged >= 7;
  return `
  <header class="masthead">
    <div class="kicker">THE FORGE COOLS</div>
    <h1>${won ? 'MASTER SMITH' : 'FORGE COMPLETE'}</h1>
    <p class="tagline">${won ? 'Seven or more blends — the guild is impressed.' : 'Every blend you forged is a real word now.'}</p>
  </header>
  <section class="card over">
    <div class="final-score">${game.score}</div>
    <div class="final-label">POINTS</div>
    <div class="stats">
      <div class="stat"><span class="stat-value">${game.forged} / 10</span><span class="stat-label">blends forged</span></div>
      <div class="stat"><span class="stat-value">×${game.bestStreak}</span><span class="stat-label">best streak</span></div>
      <div class="stat"><span class="stat-value">${accuracy(game)}%</span><span class="stat-label">accuracy</span></div>
      <div class="stat"><span class="stat-value">${game.hintsUsed}</span><span class="stat-label">hints used</span></div>
    </div>
    <p class="best">Best score on this browser: <b>${best}</b>${game.score >= best && game.score > 0 ? ' — a new best!' : ''}</p>
    <button class="big-btn" data-action="restart">↻&nbsp; Forge again</button>
    <p class="controls">Same ten words never repeat in one game — every run deals a fresh set.</p>
  </section>
  <footer class="foot">BLENDSMITH — two words walk in, one word walks out.</footer>`;
}

export function render(game, best) {
  if (game.phase === 'howto') return renderHowto(game, best);
  if (game.phase === 'over') return renderOver(game, best);
  return renderPlay(game);
}
