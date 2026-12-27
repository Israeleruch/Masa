// Space, game 5: The moon rover. Main skill: adding on a number line, and going back at level 3.
// She puts a flag where the rover will stop. The rover drives only when she is right; after a
// mistake she can tap along the track and count the steps herself.
import { night, moonGround, rover, ITEMS, planet } from '../../art/space.js';
import { $, $$, wait, glide, posOf, draggable, goHomePos, anim } from '../../core/ui.js';
import { sfx, line, unlock } from '../../core/audio.js';
import { UI, lineText } from '../../core/he.js';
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

const Y = 440, FLAG = { x: 600, y: 668 };

export function play(host, { onDone, onExit }) {
  const lv = level('add'), P = plan(lv), max = LV[lv].max;
  const bg = `${night(70, 47)}<g transform="translate(980 120)">${planet('earth', 62)}</g>${moonGround(330)}`;
  const g = shell(host, { title: T.title, rounds: ROUNDS, onExit, bg, stageClass: 'dark', layers: ['track', 'marks', 'car', 'flagL'] });
  const { svg, L, crd, stage } = g;
  const step = 1100 / max, X = n => 50 + n * step, w = Math.min(step - 6, 76), fs = max === 20 ? 28 : 38;
  L('track').innerHTML = `<rect x="${X(0) - w / 2 - 14}" y="${Y - 6}" width="${1100 + w + 28}" height="86" rx="26" fill="#6b7396"/>
    ${Array.from({ length: max + 1 }, (_, n) => `<g class="spot" data-n="${n}" transform="translate(${X(n)} ${Y + 37})"><rect class="tile" x="${-w / 2}" y="-32" width="${w}" height="64" rx="15" fill="#fff"/><text y="${fs * .36}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="#16204a" font-family="Rubik">${n}</text><rect x="${-step / 2}" y="-60" width="${step}" height="150" fill="#fff" opacity="0"/></g>`).join('')}`;
  L('flagL').innerHTML = `<ellipse cx="${FLAG.x}" cy="${FLAG.y + 6}" rx="80" ry="16" fill="#fff" opacity=".35"/><g class="item" data-x="${FLAG.x}" data-y="${FLAG.y}" transform="translate(${FLAG.x} ${FLAG.y})"><g class="art"><rect x="-55" y="-110" width="120" height="130" fill="#fff" opacity="0"/><g transform="scale(1.25)">${ITEMS.flag}</g></g></g>`;
  const flag = $('.item', svg);
  const done = document.createElement('button');
  done.className = 'donebtn he'; done.textContent = UI.done; done.hidden = true;
  stage.append(done);

  let r = 0, R = null, misses = 0, busy = false, spot = null, counting = false, counted = [];
  const k = max === 20 ? 0.62 : 0.95;
  const tile = (n, c) => $(`.spot[data-n="${n}"] .tile`, svg)?.setAttribute('fill', c);
  const paint = () => { for (let n = 0; n <= max; n++) tile(n, n === spot ? '#ffd23f' : '#fff'); };

  draggable(svg, flag, { onDrop: (_, p, d) => {
    // The pole decides: the number nearest to it, if the flag was left anywhere near the track.
    const n = p && d.y > Y - 170 && d.y < Y + 150 ? Math.max(0, Math.min(max, Math.round((d.x - 18 - X(0)) / step))) : null;
    spot = n; paint(); done.hidden = n === null;
    if (n === null) { goHomePos(flag); return; }
    sfx.pop(); glide(flag, { x: d.x, y: d.y }, { x: X(n) + 18, y: Y + 4 }, 160);
  } });

  // After a mistake: tap along the track to count the steps. The place it stands on is not a step.
  const clear = () => { counted = []; L('marks').innerHTML = ''; };
  $$('.spot', svg).forEach(s => s.addEventListener('click', () => {
    if (!counting || busy) return;
    const n = +s.dataset.n;
    if (n === R.a) { sfx.boop(); anim($('.cari', svg), 'wob'); clear(); return; }
    if (counted.includes(n)) { clear(); return; }
    if (counted.length >= 10) return;
    unlock(); counted.push(n); sfx.pop(); line('count' + counted.length);
    L('marks').insertAdjacentHTML('beforeend', `<g transform="translate(${X(n)} ${Y + 112})"><circle r="${max === 20 ? 21 : 25}" fill="#36b87a" stroke="#fff" stroke-width="4"/><text y="9" text-anchor="middle" font-size="26" font-weight="800" fill="#fff" font-family="Rubik">${counted.length}</text></g>`);
  }));

  done.addEventListener('click', async () => {
    if (busy || spot === null) return;
    unlock(); busy = true; done.hidden = true; flag.classList.add('busy');
    if (spot !== R.end) {
      misses++; g.miss();
      await wait(500); spot = null; paint(); await goHomePos(flag);
      busy = false; flag.classList.remove('busy');
      if (g.gone()) return;
      if (misses >= 2) crd.hint(6);
      if (!counting) { counting = true; await wait(1300); if (!g.gone() && !busy) { g.say(lineText('roverCount'), true, 3200); line('roverCount'); } }
      return;
    }
    clear();
    const car = $('.car', L('car')), dir = R.back ? -1 : 1;
    for (let i = 1; i <= R.s; i++) {
      await glide(car, posOf(car), { x: X(R.a + dir * i), y: Y - 8 }, 620);
      sfx.pop(); line('count' + i); g.say(String(i), false, 750); tile(R.a + dir * i, '#bff0d8');
      await wait(480);
      if (g.gone()) return;
    }
    await g.win(r, 'add', misses, { x: X(R.end), y: Y - 60 });
    if (g.gone()) return;
    r++; r < ROUNDS ? start() : g.finish('rover', lineText('roverDone'), onDone, 'space');
  });

  function start() {
    R = P[r]; misses = 0; busy = false; spot = null; counting = false;
    clear(); paint(); done.hidden = true; g.dots(r);
    flag.classList.remove('busy'); flag.setAttribute('transform', `translate(${FLAG.x} ${FLAG.y})`);
    L('car').innerHTML = `<g class="car" transform="translate(${X(R.a)} ${Y - 8})"><g class="cari">${rover(k)}</g></g>`;
    crd.set(T.q(R.a, R.s, R.back));
  }
  line('roverIntro');
  start();
}
