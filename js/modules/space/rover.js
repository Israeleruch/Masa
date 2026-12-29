// Space, game 5: The moon rover. Main skill: adding on a number line, and going back at level 3.
// She taps the number where the rover will stop, and it drives there. After a mistake the first step
// is drawn for her; after another one, all of them.
import { night, moonGround, rover, ITEMS, planet } from '../../art/space.js';
import { $, $$, wait, glide, posOf, anim } from '../../core/ui.js';
import { sfx, line, unlock } from '../../core/audio.js';
import { lineText } from '../../core/he.js';
import { level, rand, shuffle } from '../../core/level.js';
import { shell } from '../../core/game.js';

const T = {
  title: 'רֶכֶב הַיָּרֵחַ',
  q: (a, s, back) => ['הָרֶכֶב', 'עוֹמֵד', 'עַל', a + '.', 'הוּא', 'נוֹסֵעַ', String(s), back ? 'אֲחוֹרָה.' : 'קָדִימָה.', '\n', 'אֵיפֹה', 'הוּא', 'יַעֲצֹר?'],
};
const ROUNDS = 4;
const LV = { 1: { max: 10, s: [1, 3] }, 2: { max: 10, s: [2, 5] }, 3: { max: 20, s: [2, 5], back: true } };
export function plan(lv) {
  const { max, s, back } = LV[lv];
  const sizes = shuffle(Array.from({ length: s[1] - s[0] + 1 }, (_, i) => s[0] + i));
  const dirs = shuffle([false, false, !!back, !!back]);     // level 3: two forward, two back
  const starts = [];
  return dirs.map((b, i) => {
    const k = sizes[i % sizes.length], lo = b ? k : 0, hi = b ? max : max - k;
    let a; do a = lo + rand(hi - lo + 1); while (starts.includes(a));
    starts.push(a);
    return { a, s: k, back: b, end: b ? a - k : a + k };
  });
}

const Y = 500;

export function play(host, { onDone, onExit }) {
  const lv = level('space/rover'), P = plan(lv), max = LV[lv].max;
  const bg = `${night(70, 47)}<g transform="translate(980 130)">${planet('earth', 70)}</g>${moonGround(380)}`;
  const g = shell(host, { title: T.title, rounds: ROUNDS, onExit, bg, stageClass: 'dark', layers: ['track', 'marks', 'flagL', 'car'] });
  const { svg, L, crd } = g;
  const step = 1100 / max, X = n => 50 + n * step, w = Math.min(step - 6, 76), fs = max === 20 ? 28 : 38;
  L('track').innerHTML = `<rect x="${X(0) - w / 2 - 14}" y="${Y - 6}" width="${1100 + w + 28}" height="86" rx="26" fill="#6b7396"/>
    ${Array.from({ length: max + 1 }, (_, n) => `<g class="spot" data-n="${n}" transform="translate(${X(n)} ${Y + 37})"><rect class="tile" x="${-w / 2}" y="-32" width="${w}" height="64" rx="15" fill="#fff"/><text y="${fs * .36}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="#16204a" font-family="Rubik">${n}</text><rect x="${-step / 2}" y="-60" width="${step}" height="150" fill="#fff" opacity="0"/></g>`).join('')}`;

  let r = 0, R = null, misses = 0, busy = false;
  const k = max === 20 ? 0.62 : 0.95;
  const tile = (n, c) => $(`.spot[data-n="${n}"] .tile`, svg).setAttribute('fill', c);
  const clean = () => { for (let n = 0; n <= max; n++) tile(n, '#fff'); L('flagL').innerHTML = ''; };
  const dir = () => (R.back ? -1 : 1);

  // Help after a mistake: the steps, drawn under the track one by one. The place it stands on is not a step.
  async function hops(n) {
    L('marks').innerHTML = '';
    for (let i = 1; i <= n; i++) {
      const a = X(R.a + dir() * (i - 1)), b = X(R.a + dir() * i), m = (a + b) / 2, y = Y + 86;
      L('marks').insertAdjacentHTML('beforeend', `<g class="hop"><path d="M${a} ${y} Q${m} ${y + 74} ${b} ${y}" fill="none" stroke="#2756c4" stroke-width="6" stroke-linecap="round"/><path d="M${b - 11} ${y + 13} L${b} ${y} L${b + 9} ${y + 15}" fill="none" stroke="#2756c4" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" transform="rotate(${dir() * 14} ${b} ${y})"/>
        <g transform="translate(${m} ${y + 56})"><circle r="${max === 20 ? 20 : 24}" fill="#36b87a" stroke="#fff" stroke-width="4"/><text y="9" text-anchor="middle" font-size="26" font-weight="800" fill="#fff" font-family="Rubik">${i}</text></g></g>`);
      sfx.pop(); line('count' + i);
      await wait(650);
      if (g.gone()) return;
    }
  }

  $$('.spot', svg).forEach(s => s.addEventListener('click', () => choose(+s.dataset.n)));
  async function choose(n) {
    if (busy) return;
    unlock(); busy = true; sfx.pop(); tile(n, '#ffd23f');
    L('flagL').innerHTML = `<g transform="translate(${X(n) + (max === 20 ? 10 : 18)} ${Y + 4})"><g class="planted"><g transform="scale(${max === 20 ? 0.95 : 1.25})">${ITEMS.flag}</g></g></g>`;
    anim($('.planted', svg), 'pop');
    await wait(450);
    if (g.gone()) return;
    if (n !== R.end) {
      misses++; g.miss();
      await wait(1100);
      if (g.gone()) return;
      clean(); g.say(lineText('roverCount'), true, 2400);
      if (misses === 1) { line('roverCount'); await hops(1); }      // only where to start counting
      else { crd.hint(6); await hops(R.s); }
      busy = false;
      return;
    }
    L('marks').innerHTML = '';
    const car = $('.car', L('car'));
    for (let i = 1; i <= R.s; i++) {
      await glide(car, posOf(car), { x: X(R.a + dir() * i), y: Y - 8 }, 620);
      sfx.pop(); line('count' + i); g.say(String(i), false, 750); tile(R.a + dir() * i, '#bff0d8');
      await wait(480);
      if (g.gone()) return;
    }
    await g.win(r, 'space/rover', misses, { x: X(R.end), y: Y - 60 });
    if (g.gone()) return;
    r++; r < ROUNDS ? start() : g.finish('rover', lineText('roverDone'), onDone, 'space');
  }

  function start() {
    R = P[r]; misses = 0; busy = false;
    clean(); L('marks').innerHTML = ''; g.dots(r);
    L('car').innerHTML = `<g class="car" transform="translate(${X(R.a)} ${Y - 8})"><g class="cari">${rover(k)}</g></g>`;
    crd.set(T.q(R.a, R.s, R.back));
  }
  line('roverIntro');
  start();
}
