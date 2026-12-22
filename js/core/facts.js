// Fact cards and recall questions, shared by every module.
// A card is shown at the end of a game ("seen"); the next game opens by asking about it ("asked").
import { $, $$, esc, anim, wait } from './ui.js';
import { sfx, tts, unlock, line } from './audio.js';
import { get, update } from './store.js';
import { shuffle } from './level.js';
import { icon } from '../art/icons.js';
import { UI, PRAISE } from './he.js';

// Each game has an ordered list of cards. A game shows the next card on its list; the list
// starts over only after its last card. Keys: 'paris/bakery/3'; the list itself: 'paris/bakery'.
const REG = {}, POOLS = {};
export function addFacts(mod, pools) {
  for (const game in pools) {
    POOLS[`${mod}/${game}`] = pools[game].map((f, i) => { const k = `${mod}/${game}/${i}`; REG[k] = f; return k; });
  }
}
export const factFor = key => REG[key];
export const poolKeys = pool => POOLS[pool] || [];
export const pools = () => Object.keys(POOLS);

// The next n cards of a list. The first time a game is played its cards are put in a random
// order; she sees them one by one in that order, with no repeats, until all have been shown.
// Then a new random order starts (never opening with the card she just saw).
const shuffled = n => { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function nextFacts(pool, n = 1) {
  const keys = POOLS[pool]; if (!keys?.length) return [];
  let out = [];
  update(s => {
    s.factOrder = s.factOrder || {}; s.factNext = s.factNext || {};
    let order = s.factOrder[pool], at = s.factNext[pool] || 0;
    if (!order || order.length !== keys.length) { order = shuffled(keys.length); at = 0; }
    for (let i = 0; i < n; i++) {
      if (at >= order.length) {
        const last = order[order.length - 1];
        order = shuffled(keys.length);
        if (order.length > 1 && order[0] === last) [order[0], order[1]] = [order[1], order[0]];
        at = 0;
      }
      out.push(keys[order[at++]]);
    }
    s.factOrder[pool] = order; s.factNext[pool] = at;
  });
  return out;
}

const DID_YOU_KNOW = 'הַיָּדַעְתְּ?';
const SPK = `<svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor"><path d="M4 9.5h3.2L12 5.2v13.6l-4.8-4.3H4z"/><path d="M15.2 8.6a4.6 4.6 0 0 1 0 6.8M17.7 6.2a8 8 0 0 1 0 11.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`;
const REMEMBER = 'זוֹכֶרֶת?';

const words = s => s.split(' ').map(w => `<button class="w">${esc(w)}</button>`).join(' ');
function sayable(box) {
  box.addEventListener('click', e => {
    const w = e.target.closest('.w'); if (!w || !get().wordTap) return;
    unlock(); tts(w.textContent); anim(w, 'say'); setTimeout(() => w.classList.remove('say'), 900);
  });
}

// A "did you know?" card. Resolves when she taps on.
export function showFact(f, { title = DID_YOU_KNOW, button = UI.next, key = '' } = {}) {
  return new Promise(res => {
    const o = document.createElement('div');
    o.className = 'overlay';
    o.innerHTML = `<div class="fact">
      <h2 class="he">${esc(title)}</h2>
      <div class="pics">${f.pics.map(p => icon(p, 150)).join('')}</div>
      <p class="he sent">${f.text.map(words).join('<br>')}</p>
      <div class="fact-btns"><button class="spk on" aria-label="הַקְשִׁיבִי">${SPK}</button><button class="big he">${esc(button)}</button></div></div>`;
    document.body.append(o); sfx.pop(); sayable($('.sent', o));
    line('didYouKnow', title);
    $('.spk', o).addEventListener('click', () => { unlock(); line('fact:' + key, f.text.join(' ')); });
    $('.big', o).addEventListener('click', () => { o.remove(); res(); });
  });
}

// A question about a card read earlier. Answers are words; the speaker reads the question
// and the answers, since the cards are about knowledge, not reading.
export function askFact(f, { title = REMEMBER } = {}) {
  return new Promise(res => {
    const right = f.opts[0];
    const o = document.createElement('div');
    o.className = 'overlay';
    o.innerHTML = `<div class="fact ask">
      <h2 class="he">${esc(title)}</h2>
      <p class="he sent">${words(f.q)}</p>
      <div class="opts">${shuffle(f.opts).map(label => `<button class="opt wo" data-l="${esc(label)}"><span class="he">${esc(label)}</span></button>`).join('')}</div>
      <div class="fact-btns"><button class="spk on" aria-label="הַקְשִׁיבִי">${SPK}</button></div>
      <div class="bub soft"></div></div>`;
    document.body.append(o); sayable($('.sent', o));
    line('remember', title);
    $('.spk', o).addEventListener('click', () => { unlock(); tts([f.q, ...$$('.opt', o).map(b => b.dataset.l)].join('. ')); });
    let misses = 0;
    const bub = $('.bub', o);
    $('.opts', o).addEventListener('click', async e => {
      const b = e.target.closest('.opt'); if (!b || o.dataset.done) return;
      unlock();
      if (b.dataset.l === right) {
        o.dataset.done = 1; b.classList.add('right'); sfx.chime();
        const i = Math.floor(Math.random() * PRAISE.length);
        bub.textContent = PRAISE[i]; bub.classList.add('show'); line('praise' + i);
        await wait(1500); o.remove(); res(misses);
      } else {
        misses++; anim(b, 'wob'); sfx.boop();
        bub.textContent = UI.retry; bub.classList.add('show'); setTimeout(() => bub.classList.remove('show'), 1400);
        if (misses >= 2) $$('.opt', o).find(x => x.dataset.l === right)?.classList.add('glow');
      }
    });
  });
}

// Bookkeeping: which cards she has seen (for the passport), and the one card that waits for
// its question at the start of the next game.
export function markSeen(key, { ask = true } = {}) {
  update(s => { s.facts = s.facts || {}; s.facts[key] = 'seen'; if (ask) s.pendingFact = key; });
}
export function markAsked(key) { update(s => { if (s.pendingFact === key) delete s.pendingFact; }); }
export const pendingFact = () => { const k = get().pendingFact; return REG[k] ? k : null; };
export const seenFacts = () => Object.keys(get().facts || {}).filter(k => REG[k]);

// Every card as a recordable line, grouped by game, for the parent corner.
export const factLines = pool => poolKeys(pool).map(k => ({ key: 'fact:' + k, text: REG[k].text.join(' ') }));
