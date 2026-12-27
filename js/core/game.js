// The frame every game shares: header with progress dots, sentence card, stage, praise, sticker.
import { $, $$, esc, card as makeCard, bubble as makeBubble, burst, rewardOverlay, wait } from './ui.js';
import { sfx, line } from './audio.js';
import { record } from './level.js';
import { get } from './store.js';
import { PRAISE, UI } from './he.js';
import { sticker } from '../art/draw.js';
import { factFor, showFact, markSeen, nextFacts } from './facts.js';

// End of a game: its "did you know?" card, then the sticker.
// End of a game: the next card on its list, then the sticker. The tower shows its own cards.
export async function endWithFact(pool, stopId, title, onDone) {
  if (stopId !== 'tower') {
    const [key] = nextFacts(pool, 1);
    if (key) { await showFact(factFor(key), { key }); markSeen(key); }
  }
  const voice = (stopId === 'packing' ? 'pack' : stopId) + 'Done';
  rewardOverlay({ art: sticker(stopId, 170), title, sub: UI.sticker, button: UI.next, onClose: onDone, voice });
}

const BACK = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>`;

// layers: names of SVG groups, bottom to top. bg: SVG markup for the background.
export function shell(host, { title, rounds, onExit, bg = '', layers = [], stageClass = '', noCard = false }) {
  host.innerHTML = `
    <div class="game ${noCard ? 'nocard' : ''}">
      <header class="bar">
        <button class="back" aria-label="חֲזָרָה">${BACK}</button>
        <h1 class="he">${esc(title)}</h1>
        <div class="dots">${'<i></i>'.repeat(rounds)}</div>
      </header>
      <div class="cardhost"></div>
      <div class="stage ${stageClass}">
        <svg viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid meet">
          <g class="bg">${bg}</g>${layers.map(l => `<g class="${l}"></g>`).join('')}<g class="lblL"></g><g class="fxL" pointer-events="none"></g>
        </svg>
      </div>
    </div>`;
  $('.back', host).addEventListener('click', onExit);
  const stage = $('.stage', host);
  const g = {
    host, stage,
    svg: $('.stage > svg', host),
    L: n => $('.' + n, host),
    crd: noCard ? null : makeCard($('.cardhost', host)),
    say: makeBubble(stage),
    dots(r) { $$('.dots i', host).forEach((d, i) => d.classList.toggle('on', i < r)); },
    praiseI: Math.floor(Math.random() * PRAISE.length),
    // Praise a solved round, record it for the level, light the dot.
    async win(r, skill, misses, { x = 1100, y = 500, ms = 1800 } = {}) {
      record(skill, { firstTry: misses === 0, misses });
      sfx.chime(); g.crd?.light(); burst(g.L('fxL'), x, y, 16);
      const name = get().profile.name;
      g.praiseI = (g.praiseI + 1) % PRAISE.length;
      g.say(name && Math.random() < 0.4 ? `${PRAISE[g.praiseI].replace('!', '')}, ${name}!` : PRAISE[g.praiseI]);
      line('praise' + g.praiseI);
      $$('.dots i', host)[r]?.classList.add('on');
      await wait(ms);
    },
    miss(voice = 'retry', text = UI.retry) {
      sfx.boop(); g.say(text, true); line(voice, text); g.crd?.unlockAudio();
    },
    // Did she leave the game while something was still moving?
    gone: () => !stage.isConnected,
    finish(stopId, title, onDone, mod = 'paris') { if (stage.isConnected) endWithFact(`${mod}/${stopId}`, stopId, title, onDone); },
  };
  return g;
}


// Big round choice buttons over the stage (numbers or short words).
export function choices(stage, opts, onPick, cls = '') {
  const box = document.createElement('div');
  box.className = 'choices ' + cls;
  box.innerHTML = opts.map((o, i) => `<button class="choice he" data-i="${i}">${esc(o)}</button>`).join('');
  stage.append(box);
  box.addEventListener('click', e => {
    const b = e.target.closest('.choice'); if (!b) return;
    onPick(opts[+b.dataset.i], b, box);
  });
  return box;
}
