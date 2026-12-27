// Space, game 6: My own planet. Main skill: writing her own words.
// She builds a planet, draws on it, names it and answers two questions about it. No levels, and
// nothing is ever wrong. The planet stays in the sky of the space map.
import { night, stars, myPlanet, nameTag, fitTag, MY_COLORS, MY_SIZES, MY_EXTRAS } from '../../art/space.js';
import { $, $$, esc, anim, wait, glide, burst } from '../../core/ui.js';
import { sfx, tts, unlock, line } from '../../core/audio.js';
import { UI, lineText } from '../../core/he.js';
import { upNext, passed, rand } from '../../core/level.js';
import { putArt } from '../../core/store.js';
import { shell } from '../../core/game.js';
import { keyboard, ink, letters } from '../../core/write.js';

const T = {
  title: 'כּוֹכַב הַלֶּכֶת שֶׁלִּי',
  build: ['בְּנִי', 'כּוֹכַב', 'לֶכֶת', 'מִשֶּׁלָּךְ!'],
  draw: ['צַיְּרִי', 'עָלָיו', 'מָה', 'שֶׁבָּא', 'לָךְ.'],
  write: ['כִּתְבִי', 'אֵיךְ', 'קוֹרְאִים', 'לוֹ,', 'וַעֲנִי', 'עַל', 'הַשְּׁאֵלוֹת.'],
  name: 'אֵיךְ קוֹרְאִים לוֹ?',
};
export const QUESTIONS = [
  'מִי גָּר שָׁם?', 'מָה אוֹכְלִים שָׁם?', 'מָה הֲכִי כֵּיף לַעֲשׂוֹת שָׁם?', 'אֵילוּ חַיּוֹת יֵשׁ שָׁם?', 'אֵיךְ מֶזֶג הָאֲוִיר שָׁם?',
  'בְּאֵיזֶה צֶבַע הַשָּׁמַיִם שָׁם?', 'אֵיפֹה יְשֵׁנִים שָׁם?', 'אֵיךְ נוֹסְעִים שָׁם מִמָּקוֹם לְמָקוֹם?', 'אֶת מִי תַּזְמִינִי לְבַקֵּר שָׁם?', 'מָה אָסוּר לַעֲשׂוֹת שָׁם?',
];
const MIN_LETTERS = 2, MIN_INK = 160;     // enough writing to be a word, by keyboard or by hand
const SPK = `<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M4 9.5h3.2L12 5.2v13.6l-4.8-4.3H4z"/><path d="M15.2 8.6a4.6 4.6 0 0 1 0 6.8M17.7 6.2a8 8 0 0 1 0 11.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`;
const PEN = `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/></svg>`;
const KBD = `<svg width="30" height="26" viewBox="0 0 26 20" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="1" y="2" width="24" height="16" rx="3"/><path d="M5 7h2M9 7h2M13 7h2M17 7h2M21 7h0M7 13h12" stroke-linecap="round"/></svg>`;

export function play(host, { onDone, onExit }) {
  const asked = upNext('space/planet', QUESTIONS.length, 2).map(i => QUESTIONS[i]);
  const g = shell(host, { title: T.title, rounds: 4, onExit, bg: night(90, 41), stageClass: 'dark', layers: ['me'] });
  const { svg, L, crd, stage } = g;
  const p = { size: 1, color: rand(MY_COLORS.length), extra: 'none', png: null };
  const paint = (x = 380, y = 350, R = 150) => { L('me').innerHTML = `<g class="mine" transform="translate(${x} ${y})"><g class="minei">${myPlanet(p, R)}</g></g>`; };

  // ---------- 1. Build ----------
  function build() {
    g.dots(0); crd.set(T.build); paint();
    const ui = document.createElement('div');
    ui.className = 'builder';
    const draw = () => {
      ui.innerHTML = `
        <div class="row" data-k="size">${MY_SIZES.map((s, i) => `<button class="sw" data-v="${i}" aria-label="גֹּדֶל ${i + 1}"><svg viewBox="-60 -60 120 120">${`<circle r="${[20, 32, 46][i]}" fill="${MY_COLORS[p.color]}"/>`}</svg></button>`).join('')}</div>
        <div class="row" data-k="color">${MY_COLORS.map((c, i) => `<button class="sw" data-v="${i}" aria-label="צֶבַע ${i + 1}"><span class="chip" style="background:${c}"></span></button>`).join('')}</div>
        <div class="row" data-k="extra">${MY_EXTRAS.map((x, i) => `<button class="sw" data-v="${x}" aria-label="תּוֹסֶפֶת ${i + 1}"><svg viewBox="-60 -60 120 120">${myPlanet({ size: 1, color: p.color, extra: x }, 32)}</svg></button>`).join('')}</div>
        <button class="big he">${esc(UI.next)}</button>`;
      $$('.row', ui).forEach(r => $$('.sw', r).forEach(b => b.classList.toggle('on', String(p[r.dataset.k]) === b.dataset.v)));
    };
    draw(); stage.append(ui);
    ui.addEventListener('click', e => {
      const b = e.target.closest('.sw');
      if (b) { const k = b.closest('.row').dataset.k; p[k] = k === 'extra' ? b.dataset.v : +b.dataset.v; sfx.pop(); draw(); paint(); anim($('.minei', svg), 'pop'); return; }
      if (e.target.closest('.big')) { sfx.chime(); ui.remove(); drawOn(); }
    });
  }

  // ---------- 2. Draw ----------
  function drawOn() {
    g.dots(1); crd.set(T.draw); line('planetDraw'); L('me').innerHTML = '';
    const cols = ['#16204a', '#ff5a4e', '#ff9a4d', '#ffd23f', '#36b87a', '#3d7bff', '#c77dff', '#ffffff'];
    let col = cols[1] === MY_COLORS[p.color] ? cols[0] : cols[1];
    const ui = document.createElement('div');
    ui.className = 'easel round';
    ui.innerHTML = `<div class="slot"><div class="disc" style="background:${MY_COLORS[p.color]}"><canvas width="600" height="600"></canvas></div></div>
      <div class="pal">${cols.map(c => `<button class="pcol ${c === col ? 'on' : ''}" data-c="${c}" style="background:${c}" aria-label="צֶבַע"></button>`).join('')}</div>
      <button class="big he">${esc(UI.next)}</button>`;
    stage.append(ui);
    const cv = $('canvas', ui), pad = ink(cv, { color: () => col, width: 20 });
    $('.pal', ui).addEventListener('click', e => { const b = e.target.closest('.pcol'); if (!b) return; col = b.dataset.c; $$('.pcol', ui).forEach(x => x.classList.toggle('on', x === b)); });
    $('.big', ui).addEventListener('click', () => {
      if (!pad.length()) { anim($('.disc', ui), 'wob'); return; }
      p.png = cv.toDataURL('image/png'); sfx.chime(); ui.remove(); write();
    });
  }

  // ---------- 3. Write ----------
  function write() {
    g.dots(2); crd.set(T.write); line('planetWrite');
    const rows = [T.name, ...asked].map(q => ({ q, text: '', png: null, ink: null }));
    let cur = 0, mode = 'keys';
    const ui = document.createElement('div');
    ui.className = 'writer';
    ui.innerHTML = `<div class="wrows">${rows.map((r, i) => `<div class="wrow" data-i="${i}"><span class="wq he">${esc(r.q)}</span><span class="wa he" dir="rtl"><span class="txt"></span><span class="caret"></span><img alt="" hidden></span><button class="tool readback" aria-label="הַקְשִׁיבִי" hidden>${SPK}</button></div>`).join('')}</div>
      <div class="wtools"><button class="tool mode" aria-label="כְּתַב יָד">${PEN}</button><button class="tool wipe" aria-label="מְחִיקָה" hidden>⌫</button><button class="big he fin" hidden>${esc(UI.done)}</button></div>
      <div class="kb"></div><div class="padbox" hidden><canvas class="pad" width="1200" height="300"></canvas></div>`;
    stage.append(ui);
    const has = r => letters(r.text) >= MIN_LETTERS || (r.ink?.len || 0) >= MIN_INK;
    const cv = $('.pad', ui), kb = $('.kb', ui);
    const show = () => {
      rows.forEach((r, i) => {
        const el = $(`.wrow[data-i="${i}"]`, ui), im = $('img', el);
        el.classList.toggle('on', i === cur); el.classList.toggle('full', has(r));
        $('.txt', el).textContent = r.text;
        im.hidden = !r.png; if (r.png && im.src !== r.png) im.src = r.png;
        $('.readback', el).hidden = !letters(r.text);
      });
      $('.fin', ui).hidden = !rows.every(has);
    };
    const pad = ink(cv, { width: 9, onStroke: () => { const r = rows[cur]; r.ink = pad.save(); r.png = pad.cropped(); show(); } });
    const openPad = () => {      // the pad has the shape of its box, so her writing isn't stretched
      const b = cv.getBoundingClientRect(), h = Math.round(1200 * b.height / b.width);
      if (h && cv.height !== h) cv.height = h;
      return pad.load(rows[cur].ink);
    };
    keyboard(kb, k => {
      const r = rows[cur];
      if (k === '⌫') r.text = r.text.slice(0, -1);
      else if (r.text.length < 60) r.text += k;
      show();
    });
    ui.addEventListener('click', e => {
      if (e.target.closest('.readback')) { unlock(); tts(rows[+e.target.closest('.wrow').dataset.i].text); return; }
      const w = e.target.closest('.wrow');
      if (w) { if (+w.dataset.i !== cur) { cur = +w.dataset.i; sfx.pop(); show(); if (mode === 'hand') openPad(); } return; }
      if (e.target.closest('.mode')) {
        mode = mode === 'keys' ? 'hand' : 'keys';
        kb.hidden = mode === 'hand'; $('.padbox', ui).hidden = mode !== 'hand'; $('.wipe', ui).hidden = mode !== 'hand';
        $('.mode', ui).innerHTML = mode === 'hand' ? KBD : PEN;
        if (mode === 'hand') openPad();
        return;
      }
      if (e.target.closest('.wipe')) { pad.clear(); Object.assign(rows[cur], { png: null, ink: null }); show(); return; }
      if (e.target.closest('.fin')) finish();
    });
    async function finish() {
      if (!rows.every(has)) return;
      unlock(); sfx.chime(); $('.fin', ui).disabled = true;
      const [n, ...qa] = rows.map(r => ({ q: r.q, text: r.text.trim(), png: r.png }));
      const v = { type: 'planet', planet: { ...p }, name: n.text, nameInk: n.png, qa, at: new Date().toLocaleDateString('he-IL') };
      await putArt('planet-' + Date.now(), v).catch(() => {});
      passed('space/planet', 2);
      ui.remove(); launch(v);
    }
    show();
  }

  // ---------- 4. Into space ----------
  async function launch(v) {
    g.dots(3); crd.set(lineText('planetDone').split(' '));
    L('me').innerHTML = `<g class="drift">${stars(50, -700, -500, 2600, 1700, 77)}</g><g class="mine" transform="translate(600 900)"><g class="minei">${myPlanet(p, 150)}</g></g>`;
    const m = $('.mine', svg);
    sfx.zip();
    await glide(m, { x: 600, y: 950 }, { x: 600, y: 310 }, 2200);
    if (g.gone()) return;
    L('me').insertAdjacentHTML('beforeend', nameTag(v, 600, 610));
    fitTag(svg); burst(L('fxL'), 600, 310, 22); sfx.chime();
    g.dots(4);
    await wait(2600);
    g.finish('planet', lineText('planetDone'), onDone, 'space');
  }

  line('planetIntro');
  build();
}
