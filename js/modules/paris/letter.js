// Paris, game 7: A letter to Mom. Main skill: writing her own words.
// Supporting skill: remembering the trip. Free writing: nothing is ever marked wrong.
import { avatar, DEFAULT_LOOK, tower, pastry } from '../../art/draw.js';
import { $, $$, esc, anim, wait, glide, burst } from '../../core/ui.js';
import { sfx, tts, unlock, line } from '../../core/audio.js';
import { level } from '../../core/level.js';
import { get, putArt } from '../../core/store.js';
import { shell } from '../../core/game.js';

const T = {
  title: 'מִכְתָּב לְאִמָּא',
  write: ['כִּתְבִי', 'לְאִמָּא', 'מָה', 'רָאִית', 'בְּפָּרִיז.'],
  choose: ['בַּחֲרִי', 'מִלָּה:'],
  start: 'אִמָּא,',
  me: 'אֲנִי',
  tiles: ['בְּפָּרִיז', 'בַּיָּרֵחַ'],
  silly: 'מַצְחִיק! אֲבָל לֹא נָכוֹן.',
  send: 'שִׁלְחִי לְאִמָּא',
  sent: 'הַמִּכְתָּב נִשְׁלַח!',
  wall: ['פָּרִיז', 'מִגְדָּל', 'קְרוּאָסוֹן', 'מוּזֵיאוֹן', 'מָטוֹס', 'נָהָר', 'רָאִיתִי', 'אָכַלְתִּי', 'אוֹהֶבֶת'],
};
// Alphabetical, the way she learned the letters; final forms at the end.
const KEYS = [['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט', 'י'], ['כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ', 'ק', 'ר'], ['ש', 'ת', 'ך', 'ם', 'ן', 'ף', 'ץ', '⌫'], ['.', ',', '!', '?', ' ']];
const SPK = `<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M4 9.5h3.2L12 5.2v13.6l-4.8-4.3H4z"/><path d="M15.2 8.6a4.6 4.6 0 0 1 0 6.8M17.7 6.2a8 8 0 0 1 0 11.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`;
const PEN = `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/></svg>`;
const KBD = `<svg width="28" height="26" viewBox="0 0 26 20" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="1" y="2" width="24" height="16" rx="3"/><path d="M5 7h2M9 7h2M13 7h2M17 7h2M21 7h0M7 13h12" stroke-linecap="round"/></svg>`;

export function play(host, { onDone, onExit }) {
  const lv = level('reading'), look = get().profile.look || DEFAULT_LOOK, home = get().profile.home;
  const steps = lv === 1 ? ['tiles', 'write'] : ['write'];
  const g = shell(host, { title: T.title, rounds: steps.length + 1, onExit, layers: ['cafe', 'fly'] });
  const { svg, L, crd, stage } = g;
  L('cafe').innerHTML = `<rect x="-700" y="-500" width="2600" height="1800" fill="#ffe9c9"/>
    ${Array.from({ length: 22 }, (_, i) => `<path d="M${-700 + i * 120} 0 h120 v60 q-60 26 -120 0z" fill="${i % 2 ? '#fff' : '#3d7bff'}"/>`).join('')}
    <rect x="-700" y="600" width="2600" height="700" fill="#d9a273"/>`;

  let text = T.start + ' ', mode = 'keys', drew = false, s = 0, base = 0;
  const letters = t => t.replace(/[^\u05D0-\u05EA]/g, '').length;
  const ui = document.createElement('div');
  ui.className = 'letter';
  ui.innerHTML = `
    <div class="sheet">
      <div class="paper he" dir="rtl"><span class="txt"></span><span class="caret"></span></div>
      <canvas class="hand" width="900" height="360" hidden></canvas>
      <div class="tools">
        <button class="tool readback" aria-label="הַקְשִׁיבִי">${SPK}</button>
        <button class="tool mode" aria-label="כְּתַב יָד">${PEN}</button>
      </div>
    </div>
    <div class="wall"></div>
    <div class="kb"></div>
    <button class="big he sendbtn">${esc(T.send)}</button>`;
  stage.append(ui);
  const txt = $('.txt', ui), cv = $('.hand', ui), cx = cv.getContext('2d'), kb = $('.kb', ui), wall = $('.wall', ui);
  const paint = () => { txt.textContent = text; };
  paint();

  // Keyboard
  kb.innerHTML = KEYS.map(row => `<div class="kr">${row.map(k => `<button class="key he ${k === ' ' ? 'space' : ''} ${k === '⌫' ? 'del' : ''} ${/[.,!?]/.test(k) ? 'punct' : ''}" data-k="${k}">${k === ' ' ? '' : k}</button>`).join('')}</div>`).join('');
  kb.addEventListener('click', e => {
    const b = e.target.closest('.key'); if (!b) return;
    unlock(); sfx.pop();
    const k = b.dataset.k;
    if (k === '⌫') { if (text.length > T.start.length + 1) text = text.slice(0, -1); }
    else text += k;
    paint(); anim(b, 'pressed');
  });

  // Word wall: tap to hear; she copies it herself.
  wall.innerHTML = (lv === 3 ? [] : T.wall).map(w => `<button class="wchip he">${w}</button>`).join('');
  wall.addEventListener('click', e => { const b = e.target.closest('.wchip'); if (b && get().wordTap) { unlock(); tts(b.textContent); anim(b, 'pressed'); } });

  // Hear what you wrote. Invented spelling is fine; hearing it helps her notice.
  $('.readback', ui).addEventListener('click', () => { unlock(); tts(text); });

  // Handwriting
  const resetInk = () => { cx.fillStyle = 'rgba(0,0,0,0)'; cx.clearRect(0, 0, 900, 360); };
  resetInk();
  let last = null;
  const pt = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * 900 / r.width, y: (e.clientY - r.top) * 360 / r.height }; };
  cv.addEventListener('pointerdown', e => { e.preventDefault(); cv.setPointerCapture(e.pointerId); last = pt(e); });
  cv.addEventListener('pointermove', e => {
    if (!last) return; const p = pt(e);
    cx.strokeStyle = '#16204a'; cx.lineWidth = 7; cx.lineCap = 'round'; cx.lineJoin = 'round';
    cx.beginPath(); cx.moveTo(last.x, last.y); cx.lineTo(p.x, p.y); cx.stroke(); last = p; drew = true;
  });
  ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { last = null; }));
  $('.mode', ui).addEventListener('click', () => {
    mode = mode === 'keys' ? 'hand' : 'keys';
    cv.hidden = mode !== 'hand'; kb.hidden = mode === 'hand'; $('.paper', ui).classList.toggle('dim', mode === 'hand');
    $('.mode', ui).innerHTML = mode === 'hand' ? KBD : PEN;
  });

  // Level 1 warm-up: finish one sentence with a word tile; one tile is silly.
  function tiles() {
    crd.set(T.choose);
    kb.hidden = true; $('.tools', ui).hidden = true; wall.hidden = true; $('.sendbtn', ui).hidden = true;
    text = `${T.start} ${T.me} ___`; paint();
    const box = document.createElement('div');
    box.className = 'choices words';
    box.innerHTML = T.tiles.slice().sort(() => Math.random() - 0.5).map(w => `<button class="choice he">${w}</button>`).join('');
    stage.append(box);
    let misses = 0;
    box.addEventListener('click', async e => {
      const b = e.target.closest('.choice'); if (!b) return;
      if (b.textContent === T.tiles[0]) {
        b.classList.add('right'); text = `${T.start} ${T.me} ${T.tiles[0]}. `; paint();
        await g.win(0, 'reading', misses, { x: 600, y: 300 });
        box.remove(); next();
      } else { misses++; anim(b, 'wob'); g.miss('silly', T.silly); }
    });
  }

  function write() {
    crd.set(T.write); base = letters(text);
    kb.hidden = mode === 'hand'; $('.tools', ui).hidden = false; wall.hidden = lv === 3; $('.sendbtn', ui).hidden = false;
  }

  $('.sendbtn', ui).addEventListener('click', async () => {
    const own = letters(text) > base;   // at least one letter of her own
    if (!own && !drew) { anim($('.sheet', ui), 'wob'); return; }
    unlock(); sfx.chime();
    await putArt('letter-' + Date.now(), { type: 'letter', text, png: drew ? cv.toDataURL('image/png') : null, at: new Date().toLocaleDateString('he-IL') });
    $$('.dots i', g.host)[steps.length - 1]?.classList.add('on');
    ui.remove(); fly();
  });

  // Into an envelope, a stamp, and home across the map.
  async function fly() {
    crd.set(T.sent.split(' '));
    L('cafe').innerHTML = `<rect x="-700" y="-500" width="2600" height="1800" fill="#5fb8f0"/>
      <path d="M1900 120 Q1300 80 1060 170 Q960 300 1010 460 Q1060 620 1900 680Z" fill="#9ad98a"/>
      <path d="M-700 120 Q-200 80 120 160 Q220 300 160 470 Q120 640 -700 700Z" fill="#9ad98a"/>
      ${tower(1100, 360, 0.45)}
      <g transform="translate(70 330)"><rect x="-28" y="-20" width="56" height="44" fill="#ffd166"/><path d="M-36 -18 L0 -48 L36 -18Z" fill="#ff5a4e"/>${home ? `<text class="he" y="54" text-anchor="middle" direction="rtl" font-size="26" font-weight="700" fill="#16204a">${esc(home)}</text>` : ''}</g>`;
    L('fly').innerHTML = `<g class="env" transform="translate(1040 300)"><rect x="-60" y="-40" width="120" height="80" rx="8" fill="#fff"/><path d="M-60 -38 L0 6 L60 -38" fill="none" stroke="#3d7bff" stroke-width="5"/><rect x="28" y="-32" width="24" height="28" fill="#ff5a4e"/><path d="M32 -28 h16 v20 h-16z" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="3 2"/></g>`;
    const env = $('.env', svg);
    await wait(600);
    const t0 = performance.now(), dur = 2400;
    await new Promise(res => {
      const step = now => {
        const t = Math.min(1, (now - t0) / dur), u = 1 - t;
        const x = u * u * 1040 + 2 * u * t * 600 + t * t * 90, y = u * u * 300 + 2 * u * t * 40 + t * t * 320;
        env.setAttribute('transform', `translate(${x} ${y}) rotate(${-20 * Math.sin(t * Math.PI)}) scale(${1 - 0.5 * t})`);
        t < 1 ? requestAnimationFrame(step) : res();
      };
      requestAnimationFrame(step);
    });
    burst(L('fxL'), 80, 320, 18);
    await wait(700);
    g.finish('letter', T.sent, onDone);
  }

  function next() {
    s++;
    g.dots(s);
    if (steps[s] === 'write') write();
  }
  g.dots(0); line('letterIntro');
  steps[0] === 'tiles' ? tiles() : write();
}
