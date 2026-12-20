// Fact cards and recall questions, shared by every module.
// A card is shown at the end of a game ("seen"); the next game opens by asking about it ("asked").
import { $, $$, esc, anim, wait } from './ui.js';
import { sfx, tts, unlock, line } from './audio.js';
import { get, update } from './store.js';
import { shuffle } from './level.js';
import { icon } from '../art/icons.js';
import { UI, PRAISE } from './he.js';

const REG = {};
export const addFacts = (mod, facts) => { for (const k in facts) REG[`${mod}/${k}`] = facts[k]; };
export const factFor = key => REG[key];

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

// A question about a card read earlier. Resolves when she finds the answer.
export function askFact(f, { title = REMEMBER } = {}) {
  return new Promise(res => {
    const right = f.opts[0][0];
    const o = document.createElement('div');
    o.className = 'overlay';
    o.innerHTML = `<div class="fact ask">
      <h2 class="he">${esc(title)}</h2>
      <p class="he sent">${words(f.q)}</p>
      <div class="opts">${shuffle(f.opts).map(([label, pic]) => `<button class="opt ${f.wordsOnly ? 'wo' : ''}" data-l="${esc(label)}">${f.wordsOnly ? '' : icon(pic, 110)}<span class="he">${esc(label)}</span></button>`).join('')}</div>
      <div class="bub soft"></div></div>`;
    document.body.append(o); sayable($('.sent', o));
    line('remember', title);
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

// Bookkeeping: which cards were seen, and which still wait for their question.
export function markSeen(key) { update(s => { s.facts = s.facts || {}; if (!s.facts[key]) s.facts[key] = 'seen'; }); }
export function markAsked(key) { update(s => { s.facts = s.facts || {}; s.facts[key] = 'asked'; }); }
export function pendingFact(except) {
  const fs = get().facts || {};
  return Object.keys(fs).find(k => fs[k] === 'seen' && k !== except && REG[k] && !Array.isArray(REG[k]));
}
export const seenFacts = () => Object.keys(get().facts || {});

// Every card as a recordable line, for the parent corner.
export function factLines() {
  const out = [];
  for (const k in REG) {
    const f = REG[k];
    (Array.isArray(f) ? f : [f]).forEach((one, i) => out.push({ key: 'fact:' + (Array.isArray(f) ? `${k}/${i}` : k), text: one.text.join(' ') }));
  }
  return out;
}
