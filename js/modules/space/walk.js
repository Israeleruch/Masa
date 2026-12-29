// Space, game 3: The spacewalk. Main skill: subtraction (how many are left inside?).
// She sends astronauts out through the hatch, then works out how many stayed behind the windows.
import { night, helmet, astro, planet, CREW } from '../../art/space.js';
import { $, $$, wait, glide, posOf, anim } from '../../core/ui.js';
import { sfx, line, unlock } from '../../core/audio.js';
import { lineText } from '../../core/he.js';
import { level, rand, shuffle } from '../../core/level.js';
import { shell, choices } from '../../core/game.js';

const T = {
  title: 'הֲלִיכַת חָלָל',
  start: (n, k) => ['בַּחֲלָלִית', String(n), 'אַסְטְרוֹנָאוּטִים.', 'הוֹצִיאִי', k === 1 ? 'אֶחָד' : String(k), 'הַחוּצָה.'],
  left: ['כַּמָּה', 'נִשְׁאֲרוּ', 'בִּפְנִים?'],
};
const ROUNDS = 4;
// n: how many at the start, k: how many go out, rows of windows, lit: can she see inside?
const LV = {
  1: { n: [3, 5], k: [1, 2], rows: 1, lit: true },
  2: { n: [4, 7], k: [1, 3], rows: 2, cols: 4, lit: false },
  3: { n: [6, 10], k: [2, 4], rows: 2, cols: 5, lit: false },
};
export function plan(lv) {
  const { n, k } = LV[lv], all = [];
  for (let a = n[0]; a <= n[1]; a++) for (let b = k[0]; b <= k[1]; b++) all.push([a, b]);
  // Four different exercises; the same number never goes out twice in a row while that can be helped.
  let best = null;
  for (let t = 0; t < 60; t++) {
    const p = shuffle(all).slice(0, ROUNDS), reps = p.filter((q, i) => i && (q[1] === p[i - 1][1] || q[0] - q[1] === p[i - 1][0] - p[i - 1][1])).length;
    if (!best || reps < best.reps) best = { p, reps };
  }
  return best.p;
}
// Three options: the answer, one off by one, and the number that went out (when it is not the answer).
export function options(n, k) {
  const a = n - k, off = shuffle([a - 1, a + 1].filter(v => v >= 0 && v !== k));
  const o = [a, off[0]];
  if (k !== a) o.push(k); else o.push(off[1] ?? a + 2);
  return shuffle(o);
}

// The door she taps, and the ring on the hull that everyone outside is tied to.
const HATCH = { x: 402, y: 306 }, RING = { x: 352, y: 436 }, OUT = [[250, 170], [120, 300], [268, 420], [110, 505]];
const DARK = '#1b2550';

function ship(lv) {
  return `<path d="M1100 150 Q1240 130 1300 60 L1290 230 Z" fill="#ff5a4e"/><path d="M1100 520 Q1240 540 1300 610 L1290 440Z" fill="#c93c33"/>
    <rect x="1130" y="250" width="150" height="170" rx="30" fill="#5b6690"/>
    <rect x="330" y="120" width="850" height="430" rx="130" fill="#f3f6ff"/><path d="M330 400 Q750 470 1180 400 V420 Q1180 550 1050 550 H460 Q330 550 330 420Z" fill="#c4cdea"/>
    <path d="M440 138 H1070" stroke="#fff" stroke-width="12" stroke-linecap="round"/><path d="M350 486 Q750 545 1160 486" stroke="#3d7bff" stroke-width="14" fill="none"/>
    <g class="hatch" transform="translate(${HATCH.x} ${HATCH.y})"><rect class="halo" x="-61" y="-107" width="122" height="214" rx="58" fill="none" stroke="#ffb000" stroke-width="11"/>
      <rect x="-52" y="-98" width="104" height="196" rx="49" fill="#8b96c4"/><rect x="-43" y="-89" width="86" height="178" rx="41" fill="#26336e"/><g class="inside"></g>
      <defs><clipPath id="doorway"><rect x="-43" y="-89" width="86" height="178" rx="41"/></clipPath></defs>
      <g clip-path="url(#doorway)"><g class="hin"><rect class="panel" x="-43" y="-89" width="86" height="178" fill="#ffd23f"/>
        <g class="push"><circle r="31" fill="#ff5a4e" stroke="#fff" stroke-width="6"/><path d="M15 0 H-13 M-3 -12 L-15 0 L-3 12" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></g></g>
      <rect x="-70" y="-116" width="140" height="232" fill="#fff" opacity="0"/></g>
    <circle cx="${RING.x}" cy="${RING.y}" r="9" fill="none" stroke="#8b96c4" stroke-width="6"/>`;
}
function windows(lv, n) {
  const { rows, cols } = LV[lv], c = rows === 1 ? 5 : cols, R = rows === 1 ? 62 : 54, gap = 636 / c;
  const out = [];
  for (let i = 0; i < rows * c; i++) {
    const row = Math.floor(i / c), x = 504 + gap * (c - 1 - (i % c) + 0.5), y = rows === 1 ? 310 : 236 + row * 150;
    out.push(`<g class="win" data-i="${i}" transform="translate(${x} ${y})"><circle r="${R}" fill="#8fa3d8"/><circle class="glass" r="${R - 8}" fill="${DARK}"/><g class="who" transform="scale(${R / 58})"></g><path d="M${-R * .5} ${-R * .3} A${R * .6} ${R * .6} 0 0 1 ${-R * .1} ${-R * .58}" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".5"/><g class="num"></g></g>`);
  }
  return out.join('');
}

export function play(host, { onDone, onExit }) {
  const lv = level('space/walk'), P = plan(lv), opt = LV[lv];
  const bg = `${night(80, 31)}<g transform="translate(-40 800)">${planet('earth', 330)}</g>`;
  const g = shell(host, { title: T.title, rounds: ROUNDS, onExit, bg, stageClass: 'dark', layers: ['ship', 'wins', 'sign', 'ropes', 'outside'] });
  const { svg, L, crd, stage } = g;
  L('ship').innerHTML = ship(lv);
  L('ropes').style.pointerEvents = L('outside').style.pointerEvents = 'none';
  let r = 0, n = 0, k = 0, out = 0, misses = 0, busy = false, asking = false, crew = [], box = null;

  const seats = () => {          // the astronauts sit at random windows, so she can't count empty ones
    const w = $$('.win', svg).map(e => +e.dataset.i);
    return lv === 1 ? w.slice(0, crew.length) : shuffle(w).slice(0, crew.length);
  };
  let sit = [];
  function show(on, cheer) {
    $$('.win', svg).forEach(w => {
      const i = sit.indexOf(+w.dataset.i), c = crew[i];
      $('.glass', w).setAttribute('fill', on ? '#ffeeb0' : DARK);
      $('.who', w).innerHTML = on && c ? `<g class="face">${helmet(c.look, cheer ? 'cheer' : 'smile')}</g>` : '';
    });
  }

  const hatch = $('.hatch', svg), hin = $('.hin', svg);
  // The door opens for one astronaut and closes behind them. i: which one goes out.
  async function send(i) {
    if (busy || asking || out >= k) return;
    unlock(); busy = true;
    const [c] = crew.splice(i, 1); sit.splice(i, 1);
    const [x, y] = OUT[out];
    $('.inside', svg).innerHTML = `<g class="ast" transform="translate(0 66)"><g class="bobbing" style="animation-delay:${-out * 0.7}s"><g transform="scale(.72)">${astro(c.look, 'smile', 'float', c.accent)}</g></g></g>`;
    const a = $('.inside .ast', svg);
    sfx.pop(); hatch.classList.remove('ready'); hin.classList.add('open');
    if (opt.lit) show(true);
    await wait(380);
    out++;
    a.setAttribute('transform', `translate(${HATCH.x} ${HATCH.y + 66})`); L('outside').append(a);
    await glide(a, { x: HATCH.x, y: HATCH.y + 66 }, { x, y: y + 60 }, 900);
    if (g.gone()) return;
    L('ropes').insertAdjacentHTML('beforeend', `<path d="M${RING.x} ${RING.y} Q${(RING.x + x) / 2} ${Math.max(RING.y, y) + 60} ${x} ${y}" fill="none" stroke="#ffe2a0" stroke-width="5" stroke-linecap="round"/>`);
    hin.classList.remove('open'); sfx.zip();
    if (out === k) {
      hatch.classList.add('shut');
      await wait(500); if (g.gone()) return;
      ask();
    } else hatch.classList.add('ready');
    busy = false;
  }
  hatch.addEventListener('click', () => send(crew.length - 1));
  // Tapping an astronaut in a window works too. Through a dark window there is nobody to pick, so the door calls for her.
  L('wins').addEventListener('click', e => {
    const w = e.target.closest('.win'); if (!w || busy || asking || out >= k) return;
    const i = sit.indexOf(+w.dataset.i);
    if (opt.lit && i >= 0) send(i); else { sfx.boop(); anim($('.push', svg), 'pop'); }
  });

  function ask() {
    asking = true;
    crd.set(T.left);
    const a = n - k;
    box = choices(stage, (lv === 3 ? Array.from({ length: 11 }, (_, i) => i) : options(n, k)).map(String), async (v, b) => {
      if (busy) return;
      busy = true;
      if (+v !== a) {
        misses++; anim(b, 'wob'); show(true); g.miss();      // the windows light up; now she can count
        await wait(400); busy = false; return;
      }
      b.classList.add('right'); show(true, true);
      await wait(500);
      const inside = $$('.win', svg).filter(w => $('.face', w));
      for (let i = 0; i < inside.length; i++) {       // right: they wave and are counted, one by one
        anim($('.face', inside[i]), 'pop'); sfx.pop(); line('count' + (i + 1));
        $('.num', inside[i]).innerHTML = `<circle cx="38" cy="38" r="22" fill="#36b87a" stroke="#fff" stroke-width="4"/><text x="38" y="47" text-anchor="middle" font-size="26" font-weight="800" fill="#fff" font-family="Rubik">${i + 1}</text>`;
        await wait(750);
        if (g.gone()) return;
      }
      await g.win(r, 'space/walk', misses, { x: 780, y: 330 });
      if (g.gone()) return;
      box.remove(); await comeBack();
      if (g.gone()) return;
      r++; r < ROUNDS ? start() : g.finish('walk', lineText('walkDone'), onDone, 'space');
    }, lv === 3 ? 'row11' : '');
  }

  async function comeBack() {
    hatch.classList.remove('shut'); hin.classList.add('open'); await wait(300);
    L('ropes').innerHTML = '';
    await Promise.all($$('.ast', svg).map((a, i) => wait(i * 180).then(() => glide(a, posOf(a), { x: HATCH.x, y: HATCH.y + 66 }, 600)).then(() => a.remove())));
    hin.classList.remove('open'); await wait(300);
  }

  function start() {
    [n, k] = P[r]; out = 0; misses = 0; busy = false; asking = false;
    const from = rand(CREW.length);
    crew = Array.from({ length: n }, (_, i) => CREW[(from + i) % CREW.length]);
    g.dots(r);
    L('wins').innerHTML = windows(lv, n);
    hatch.classList.remove('shut'); hin.classList.remove('open'); hatch.classList.add('ready');
    L('sign').innerHTML = `<g transform="translate(800 ${lv === 1 ? 446 : 490})"><rect x="-44" y="-44" width="88" height="82" rx="20" fill="#fff" stroke="#3d7bff" stroke-width="7"/><text y="19" text-anchor="middle" font-size="60" font-weight="800" fill="#2756c4" font-family="Rubik">${n}</text></g>`;
    sit = seats(); show(opt.lit);
    crd.set(T.start(n, k));
  }
  line('walkIntro');
  start();
}
