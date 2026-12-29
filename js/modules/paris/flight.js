// Paris, game 2: The flight. Main skill: number order (finding a row up to 20, before/after).
// Supporting skill: reading a boarding pass. Knowledge: maps — Paris is across the ocean.
import * as H from '../../core/he.js';
import { avatar, SKINS, HAIR_COLORS, HAIR_STYLES, DRESSES, DEFAULT_LOOK, tower } from '../../art/draw.js';
import { $, $$, label, glide, anim, wait, NS } from '../../core/ui.js';
import { sfx, line } from '../../core/audio.js';
import { level, pick, shuffle, rand } from '../../core/level.js';
import { get } from '../../core/store.js';
import { shell } from '../../core/game.js';

const T = {
  title: 'טִיסָה',
  row: 'שׁוּרָה',
  window: 'חַלּוֹן',
  aisle: 'מַעֲבָר',
  yours: ['הַכַּרְטִיס', 'שֶׁלָּךְ:'],
  theRow: 'הַשּׁוּרָה',
  after: 'שֶׁאַחֲרֵי',
  before: 'שֶׁלִּפְנֵי',
  landed: 'נָחַתְנוּ בְּפָּרִיז!',
};
const ROUNDS = 5;
const FX0 = 150, FX1 = 1090, SEAT_Y = { window: 348, aisle: 426 }, WALK_Y = 560, DOOR = { x: 96, y: WALK_Y };

function cabin(n) {
  const xs = Array.from({ length: n }, (_, i) => FX0 + (FX1 - FX0) * (i + 0.5) / n);
  const w = Math.min(64, (FX1 - FX0) / n - 8);
  const seats = xs.map((x, i) => ['window', 'aisle'].map(t => `
    <g class="seat" data-row="${i + 1}" data-type="${t}" transform="translate(${x} ${SEAT_Y[t]})">
      <rect x="${-w / 2 - 4}" y="-40" width="${w + 8}" height="78" fill="transparent"/>
      <rect x="${-w / 2}" y="-30" width="${w}" height="58" rx="12" fill="${t === 'window' ? '#5b8cff' : '#7aa2ff'}"/>
      <rect x="${-w / 2}" y="-30" width="${w}" height="16" rx="8" fill="#3d6be0"/>
      <rect x="${-w / 2 + 4}" y="22" width="${w - 8}" height="9" rx="4" fill="#2f55bf"/>
      <g class="sitter"></g>
    </g>`).join('')).join('');
  const windows = xs.map(x => `<ellipse cx="${x}" cy="247" rx="${Math.min(16, w / 3)}" ry="10" fill="#bfe6ff" stroke="#fff" stroke-width="3"/>`).join('');
  const nums = xs.map((x, i) => `<g class="num" data-row="${i + 1}" transform="translate(${x} 288)"><text class="he" text-anchor="middle" font-size="${n > 12 ? 32 : 40}" font-weight="800" fill="#16204a" y="${n > 12 ? 11 : 14}">${i + 1}</text></g>`).join('');
  return { xs, svg: `
    <rect x="-700" y="-500" width="2600" height="1800" fill="#9fd7ff"/>
    <ellipse cx="200" cy="120" rx="140" ry="40" fill="#fff" opacity=".8"/><ellipse cx="980" cy="100" rx="170" ry="44" fill="#fff" opacity=".8"/>
    <path d="M70 230 H1130 Q1190 230 1190 300 V560 Q1190 640 1110 640 H70 Q-10 640 -10 435 Q-10 230 70 230Z" fill="#f4f6ff"/>
    <path d="M70 230 Q-10 230 -10 435 Q-10 470 0 500 L60 480 Q40 330 90 260Z" fill="#dfe5ff"/>
    <path d="M10 330 Q30 280 70 270 L74 320 Q40 326 26 360Z" fill="#9ad0ff"/>
    <rect x="60" y="470" width="1100" height="150" fill="#e6eaff"/>
    <path d="M60 470 H1160" stroke="#cfd6f5" stroke-width="4"/>
    <rect x="70" y="480" width="56" height="130" rx="10" fill="#ffd166" opacity=".6"/>
    ${windows}${nums}${seats}`};
}

function randomLook() {
  return { skin: rand(SKINS.length), hairColor: rand(HAIR_COLORS.length), hair: pick(HAIR_STYLES), dress: rand(DRESSES.length) };
}

export function play(host, { onDone, onExit }) {
  const lv = level('paris/flight'), n = lv === 1 ? 10 : 20;
  const C = cabin(n);
  const g = shell(host, { title: T.title, rounds: ROUNDS, onExit, bg: C.svg, layers: ['paxL'] });
  const { svg, L, crd } = g;
  const me = get().profile.look || DEFAULT_LOOK;

  // At level 3 a few row numbers are covered by bags in the overhead bins.
  const hidden = new Set();
  if (lv === 3) shuffle(Array.from({ length: n }, (_, i) => i + 1).slice(1, -1)).slice(0, 5).forEach(r => hidden.add(r));
  hidden.forEach(r => {
    const num = $(`.num[data-row="${r}"]`, svg);
    num.innerHTML = `<rect x="-20" y="-16" width="40" height="30" rx="7" fill="#ff8f3f"/><rect x="-8" y="-22" width="16" height="8" rx="3" fill="none" stroke="#c96a20" stroke-width="3"/>`;
  });

  const taken = new Set();
  let r = 0, R = null, misses = 0, busy = false, pax = null;

  function makeRound() {
    const free = [];
    for (let i = 1; i <= n; i++) for (const t of ['window', 'aisle']) if (!taken.has(i + t)) free.push({ row: i, type: t });
    // Relative instructions at level 3 (rounds 2+): the row before/after a visible number.
    if (lv === 3 && r > 0 && Math.random() < 0.6) {
      const cands = free.filter(s => s.row > 1 && s.row < n);
      const s = pick(cands), after = Math.random() < 0.5, ref = after ? s.row - 1 : s.row + 1;
      if (!hidden.has(ref)) return { ...s, words: [T.theRow, after ? T.after : T.before, `${ref},`, T[s.type]], numIdx: 2, typeIdx: 3 };
    }
    const s = pick(lv === 3 ? free.filter(f => hidden.has(f.row) || Math.random() < 0.5) : free) || pick(free);
    const w = r === 0 ? [...T.yours] : [];
    return { ...s, words: [...w, T.row, `${s.row},`, T[s.type]], numIdx: w.length + 1, typeIdx: w.length + 2 };
  }

  function startRound() {
    R = makeRound(); misses = 0; busy = false;
    g.dots(r); crd.set(R.words);
    R.look = r === 0 ? me : randomLook();
    L('paxL').innerHTML = `<g class="pax" transform="translate(${DOOR.x} ${DOOR.y})"><g transform="scale(.42)">${avatar(R.look, 'smile')}</g></g>`;
    pax = $('.pax', svg);
    glide(pax, { x: DOOR.x - 80, y: DOOR.y }, DOOR, 500);
  }

  svg.addEventListener('click', async e => {
    const s = e.target.closest('.seat'); if (!s || busy) return;
    const row = +s.dataset.row, type = s.dataset.type;
    if (taken.has(row + type)) { anim(s, 'wob'); return; }
    if (row === R.row && type === R.type) {
      busy = true; sfx.pop();
      const x = C.xs[row - 1];
      await glide(pax, DOOR, { x, y: DOOR.y }, 300 + Math.abs(x - DOOR.x) * 0.9);
      await glide(pax, { x, y: DOOR.y }, { x, y: SEAT_Y[type] + 40 }, 300, ' scale(.8)');
      pax.remove(); taken.add(row + type);
      $('.sitter', s).innerHTML = `<circle cy="-4" r="15" fill="${SKINS[R.look.skin] || SKINS[0]}"/><path d="M-15 -6 Q-15 -22 0 -22 Q15 -22 15 -6 Q8 -14 0 -13 Q-8 -14 -15 -6Z" fill="${HAIR_COLORS[R.look.hairColor] || HAIR_COLORS[1]}"/>`;
      await g.win(r, 'paris/flight', misses, { x, y: SEAT_Y[type] });
      r++;
      if (r >= ROUNDS) return fly();
      startRound();
      return;
    }
    misses++; anim(s, 'wob');
    const wrongRow = row !== R.row;
    label(L('lblL'), C.xs[row - 1], wrongRow ? 210 : SEAT_Y[type] + 70, wrongRow ? `${T.row} ${row}` : T[type]);
    g.miss();
    if (misses >= 2) crd.hint(wrongRow ? R.numIdx : R.typeIdx);
  });

  // The plane crosses the ocean to Paris.
  async function fly() {
    const st = L('bg');
    st.innerHTML = `<rect x="-700" y="-500" width="2600" height="1800" fill="#5fb8f0"/>
      <path d="M-700 120 Q-200 80 120 160 Q220 300 160 470 Q120 640 -700 700Z" fill="#9ad98a"/>
      <path d="M1900 100 Q1300 60 1060 170 Q960 300 1010 460 Q1060 620 1900 680Z" fill="#9ad98a"/>
      <g transform="translate(70 330)"><rect x="-28" y="-20" width="56" height="44" fill="#ffd166"/><path d="M-36 -18 L0 -48 L36 -18Z" fill="#ff5a4e"/></g>
      ${tower(1100, 360, 0.45)}
      <path d="M120 300 Q600 60 1080 260" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="4 18" stroke-linecap="round"/>
      <g class="plane"><path d="M-46 4 L40 -12 Q50 -12 48 -4 L-38 18Z" fill="#fff"/><path d="M-6 0 L-22 -32 H-12 L12 -6Z M-8 12 L-16 34 H-6 L8 10Z" fill="#cfd8ff"/><path d="M-46 4 L-54 -14 H-46 L-34 2Z" fill="#ff5a4e"/></g>`;
    L('paxL').innerHTML = '';
    const plane = $('.plane', st);
    const t0 = performance.now(), dur = 2600;
    await new Promise(res => {
      const step = now => {
        const t = Math.min(1, (now - t0) / dur), u = 1 - t;
        const x = u * u * 120 + 2 * u * t * 600 + t * t * 1080, y = u * u * 300 + 2 * u * t * 60 + t * t * 260;
        const dx = 2 * u * (600 - 120) + 2 * t * (1080 - 600), dy = 2 * u * (60 - 300) + 2 * t * (260 - 60);
        plane.setAttribute('transform', `translate(${x} ${y}) rotate(${Math.atan2(dy, dx) * 180 / Math.PI}) scale(1.4)`);
        t < 1 ? requestAnimationFrame(step) : res();
      };
      requestAnimationFrame(step);
    });
    crd.set([...T.landed.split(' ')]);
    await wait(600);
    g.finish('flight', T.landed, onDone);
  }

  line('flightIntro');
  startRound();
}
