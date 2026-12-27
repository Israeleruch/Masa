// Space, game 1: Fueling the rocket. Main skill: completing to a number (how much is missing?).
// She pours bottles into a closed funnel, so she can't watch the tank fill up: she has to work it out.
// Only after "done" does the fuel run down into the tank, one bottle at a time.
import { night, rocket } from '../../art/space.js';
import { $, $$, wait, glide, posOf, burst, reduce } from '../../core/ui.js';
import { sfx, line, unlock } from '../../core/audio.js';
import { UI, lineText } from '../../core/he.js';
import { level, pick } from '../../core/level.js';
import { shell } from '../../core/game.js';

const T = {
  title: 'מְתַדְלְקִים',
  empty: ['הַמְּכָל', 'רֵיק.'],
  has: n => (n === 1 ? ['יֵשׁ', 'לִיטֶר', 'אֶחָד.'] : ['יֵשׁ', String(n), 'לִיטֶר.']),
  full: n => ['מְכָל', 'מָלֵא:', String(n), 'לִיטֶר.'],
  count: ['סוֹפְרִים', 'לְאָחוֹר!'],
};
const ROUNDS = 4;
const TANK = { x: 440, w: 150, top: 176, bottom: 580 }, LINE_H = 300;   // LINE_H: from the bottom to the "full" line
const SHELF = 318, EMPTY = 566, FUEL = '#ff9a3d', GROUND = 600;

// Level 1: an empty tank and bottles of 1. Level 2: some fuel already, bottles of 1 and 2.
// Level 3: the same with a bigger tank. Only two bottles of 1, so she needs the 2s.
const BOTTLES = { 1: [1, 1, 1, 1, 1, 1, 1], 2: [1, 1, 2, 2, 2, 2], 3: [1, 1, 2, 2, 2, 2] };
export function plan(lv) {
  const all = [];
  for (let y = lv === 3 ? 4 : 3; y <= (lv === 3 ? 8 : 5); y++) {
    for (let x = lv === 1 ? 0 : 1; x < y; x++) if (lv === 1 ? x === 0 : y - x >= 2 && y - x <= 5) all.push([x, y]);
  }
  const out = [];
  while (out.length < ROUNDS) {
    const last = out[out.length - 1];
    // A new pair each time while there are any, and never the same gap twice in a row.
    const gap = p => p[1] - p[0];
    let opts = all.filter(p => !out.includes(p) && (!last || gap(p) !== gap(last)));
    if (!opts.length) opts = all.filter(p => p !== last && gap(p) !== gap(last));
    out.push(pick(opts));
  }
  return out;
}

function bottle(v, full) {
  const h = v === 2 ? 112 : 66, w = 54, y = -h;
  return `<path d="M${-w / 2} ${y + 14} Q${-w / 2} ${y} -11 ${y - 4} V${y - 20} H11 V${y - 4} Q${w / 2} ${y} ${w / 2} ${y + 14} V-8 Q${w / 2} 0 ${w / 2 - 8} 0 H${-w / 2 + 8} Q${-w / 2} 0 ${-w / 2} -8Z" fill="${full ? FUEL : '#dfe8ff'}" fill-opacity="${full ? 1 : 0.28}" stroke="#fff" stroke-width="4"/>
    ${full ? `<path d="M${w / 2 - 16} ${y + 6} V-6" stroke="#d86f12" stroke-width="10" opacity=".45" stroke-linecap="round"/>` : ''}
    <rect x="-13" y="${y - 30}" width="26" height="13" rx="4" fill="${full ? '#5b6690' : 'none'}"/>
    <circle cy="${-h / 2 + 2}" r="19" fill="#fff"/><text y="${-h / 2 + 12}" text-anchor="middle" font-size="28" font-weight="800" fill="#16204a" font-family="Rubik">${v}</text>`;
}
const pill = (x, y, n, cls, side) => `<g class="${cls}" transform="translate(${x} ${y})"><path d="${side > 0 ? 'M-34 0 l14 -10 v20z' : 'M34 0 l-14 -10 v20z'}" fill="#fff"/><rect x="-24" y="-25" width="48" height="50" rx="15" fill="#fff"/><text y="12" text-anchor="middle" font-size="34" font-weight="800" fill="#16204a" font-family="Rubik">${n}</text></g>`;

const pad = () => `${night(60, 23)}
  <rect x="-700" y="${GROUND}" width="2600" height="700" fill="#5a6596"/><rect x="-700" y="${GROUND}" width="2600" height="14" fill="#7d88ba"/>
  <rect x="60" y="${GROUND - 14}" width="230" height="22" rx="6" fill="#39426b"/>
  <path d="M60 ${GROUND - 10} V190 M40 ${GROUND - 10} V190" stroke="#ff7a59" stroke-width="7"/>${Array.from({ length: 9 }, (_, i) => `<path d="M40 ${210 + i * 42} L60 ${230 + i * 42}" stroke="#ff7a59" stroke-width="5"/>`).join('')}`;

const tankArt = () => {
  const { x, w, top, bottom } = TANK, l = x - w / 2, r = x + w / 2, ly = bottom - LINE_H;
  return `<path class="hose" d="M${l} ${bottom - 30} C${l - 60} ${bottom - 10} 270 ${bottom - 60} 228 ${bottom - 110}" fill="none" stroke="#39426b" stroke-width="16" stroke-linecap="round"/>
    <rect x="${l - 10}" y="${bottom - 4}" width="${w + 20}" height="26" rx="8" fill="#39426b"/>
    <rect x="${l}" y="${top}" width="${w}" height="${bottom - top}" rx="20" fill="#eaf1ff" fill-opacity=".22"/>
    <clipPath id="tankc"><rect x="${l}" y="${top}" width="${w}" height="${bottom - top}" rx="20"/></clipPath>
    <g clip-path="url(#tankc)"><rect class="fuel" x="${l}" y="${bottom}" width="${w}" height="${bottom - top}" fill="${FUEL}"/></g>
    <rect x="${l}" y="${top}" width="${w}" height="${bottom - top}" rx="20" fill="none" stroke="#fff" stroke-width="7"/>
    <path d="M${l + 18} ${top + 30} V${bottom - 40}" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".5"/>
    <path d="M${l + 4} ${ly} H${r + 16}" stroke="#ff4d6d" stroke-width="7" stroke-dasharray="16 9"/>`;
};
// A closed funnel: what is poured waits here, out of sight, until "done".
const funnel = () => `<path d="M${TANK.x - 84} 66 H${TANK.x + 84} L${TANK.x + 34} 132 H${TANK.x - 34}Z" fill="#8b96c4"/><path d="M${TANK.x + 20} 66 H${TANK.x + 84} L${TANK.x + 34} 132 H${TANK.x + 14}Z" fill="#6f79a8"/>
  <rect x="${TANK.x - 92}" y="56" width="184" height="16" rx="8" fill="#aab4dc"/><rect x="${TANK.x - 20}" y="128" width="40" height="56" fill="#6f79a8"/>
  <g class="valve" transform="translate(${TANK.x} 154)"><circle r="17" fill="#ff4d6d" stroke="#fff" stroke-width="4"/><g class="vh"><rect x="-26" y="-5" width="52" height="10" rx="5" fill="#fff"/></g></g>`;

export function play(host, { onDone, onExit }) {
  const lv = level('add'), P = plan(lv), sizes = BOTTLES[lv];
  const g = shell(host, { title: T.title, rounds: ROUNDS, onExit, bg: pad(), stageClass: 'dark', layers: ['ship', 'tank', 'nums', 'shelves', 'bottles', 'pour', 'cdown'] });
  const { svg, L, crd, stage } = g;
  L('ship').innerHTML = `<g class="lift" transform="translate(172 ${GROUND - 16})"><g class="fire"></g><g transform="scale(1.2)">${rocket()}</g></g>`;
  L('tank').innerHTML = tankArt() + funnel();
  L('shelves').innerHTML = [SHELF, EMPTY].map(y => `<rect x="590" y="${y}" width="590" height="16" rx="8" fill="#c98b56"/><rect x="590" y="${y + 10}" width="590" height="6" rx="3" fill="#a96d3c"/>`).join('');
  const done = document.createElement('button');
  done.className = 'donebtn he'; done.textContent = UI.done; done.hidden = true;
  stage.append(done);

  let r = 0, x0 = 0, full = 0, misses = 0, busy = false, moving = 0, poured = [];
  const yOf = n => TANK.bottom - n * LINE_H / full;
  let shown = 0;
  const setFuel = n => {
    shown = n;
    const y = Math.max(TANK.top + 14, yOf(n));
    $('.fuel', svg).setAttribute('y', y);
    $('.now', svg)?.setAttribute('transform', `translate(${TANK.x - TANK.w / 2 - 40} ${Math.min(y, TANK.bottom - 28)})`);
  };
  const setNow = n => { $('.now text', svg).textContent = n; };
  const flow = (to, ms = 520) => new Promise(res => {
    const from = shown, t0 = performance.now();
    const step = t => {
      const k = Math.min(1, (t - t0) / (reduce ? 1 : ms));
      setFuel(from + (to - from) * k);
      k < 1 ? requestAnimationFrame(step) : res();
    };
    requestAnimationFrame(step);
  });
  const showDone = () => { done.hidden = busy || moving > 0 || !poured.length; };

  function bindBottles() {
    const gap = 560 / sizes.length;
    L('bottles').innerHTML = sizes.map((v, i) => {
      const x = Math.round(605 + gap * (i + 0.5));
      return `<g class="btl" data-v="${v}" data-x="${x}" data-y="${SHELF}" transform="translate(${x} ${SHELF})">${bottle(v, true)}</g>`;
    }).join('');
    $$('.btl', svg).forEach(b => b.addEventListener('click', () => tap(b)));
  }
  async function tap(b) {
    if (busy || b.classList.contains('busy')) return;
    unlock(); b.classList.add('busy'); moving++; showDone();
    const v = +b.dataset.v, x = +b.dataset.x;
    if (!poured.includes(b)) {
      poured.push(b);
      L('bottles').append(b);
      await glide(b, posOf(b), { x: TANK.x + 70, y: 44 }, 380);
      b.setAttribute('transform', `translate(${TANK.x + 70} 30) rotate(-105)`);
      L('pour').innerHTML = `<path d="M${TANK.x - 14} 34 q-6 14 -4 30" stroke="${FUEL}" stroke-width="13" stroke-linecap="round" fill="none"/>`;
      sfx.pop(); await wait(320);
      L('pour').innerHTML = ''; b.innerHTML = bottle(v, false);
      await glide(b, { x: TANK.x + 70, y: 44 }, { x, y: EMPTY }, 380);
    } else {          // an empty bottle goes back to the shelf, full again
      poured = poured.filter(p => p !== b);
      sfx.pop(); b.innerHTML = bottle(v, true);
      await glide(b, posOf(b), { x, y: SHELF }, 320);
    }
    b.classList.remove('busy'); moving--; showDone();
  }

  done.addEventListener('click', async () => {
    if (busy || moving || !poured.length) return;
    unlock(); busy = true; showDone();
    $('.vh', svg).setAttribute('transform', 'rotate(90)');
    let sum = x0;
    for (const b of poured) {
      sum += +b.dataset.v;
      L('pour').innerHTML = `<path d="M${TANK.x} 184 V${TANK.bottom - 6}" stroke="${FUEL}" stroke-width="16" stroke-linecap="round" opacity=".9"/>`;
      L('tank').append(L('tank').querySelector('.valve'));
      await flow(sum);
      L('pour').innerHTML = ''; setNow(sum); sfx.pop();
      await wait(380);
      if (g.gone()) return;
    }
    $('.vh', svg).setAttribute('transform', '');
    if (sum === full) {
      await g.win(r, 'add', misses, { x: TANK.x, y: yOf(full) });
      if (g.gone()) return;
      $('.hose', svg).setAttribute('stroke', FUEL);      // into the rocket
      $('.now', svg).remove(); await flow(0, 700);
      $('.hose', svg).setAttribute('stroke', '#39426b');
      r++; r < ROUNDS ? start() : launch();
      return;
    }
    misses++;
    if (sum > full) {
      L('pour').innerHTML = [-1, 1].map(d => `<path d="M${TANK.x + d * (TANK.w / 2 + 4)} ${TANK.top + 12} q${d * 22} 40 ${d * 16} 150" stroke="${FUEL}" stroke-width="14" stroke-linecap="round" fill="none"/><circle cx="${TANK.x + d * (TANK.w / 2 + 22)}" cy="${TANK.bottom + 14}" r="12" fill="${FUEL}"/>`).join('');
      g.miss('spill', lineText('spill'));
    } else g.miss('notFull', lineText('notFull'));
    if (misses >= 2) crd.hint(crd.full);
    await wait(1900);
    if (g.gone()) return;
    L('pour').innerHTML = '';
    await flow(x0, 400); setNow(x0);     // the bottles she chose stay; she adds or takes back
    busy = false; showDone();
  });

  function start() {
    [x0, full] = P[r]; misses = 0; busy = false; poured = []; moving = 0;
    g.dots(r); bindBottles(); showDone();
    L('nums').innerHTML = pill(TANK.x - TANK.w / 2 - 40, 0, x0, 'now', -1) + pill(TANK.x + TANK.w / 2 + 50, TANK.bottom - LINE_H, full, 'goal', 1);
    setFuel(x0);
    const a = x0 ? T.has(x0) : T.empty;
    crd.set([...a, ...T.full(full)]);
    crd.full = a.length + 2;
  }

  async function launch() {
    crd.set(T.count); done.remove();
    ['tank', 'nums', 'shelves', 'bottles', 'pour'].forEach(n => { const l = L(n); l.style.transition = 'opacity .5s'; l.style.opacity = 0; });
    const ship = $('.lift', svg);
    await glide(ship, { x: 172, y: GROUND - 16 }, { x: 420, y: GROUND - 16 }, 900);
    for (let n = 10; n > 0; n--) {
      if (g.gone()) return;
      L('cdown').innerHTML = `<text class="cd" x="830" y="430" text-anchor="middle" font-size="300" font-weight="800" fill="#ffd23f" font-family="Rubik">${n}</text>`;
      line('count' + n);
      if (n === 3) $('.fire', svg).innerHTML = `<g transform="scale(.6)">${rocket(true).match(/<g class="flame">.*?<\/g>/s)[0]}</g>`;
      await wait(1000);
    }
    if (g.gone()) return;
    L('cdown').innerHTML = ''; g.say(lineText('liftoff')); line('liftoff'); sfx.zip();
    $('.fire', svg).innerHTML = `<g transform="scale(1.4)">${rocket(true).match(/<g class="flame">.*?<\/g>/s)[0]}</g>`;
    burst(L('fxL'), 420, GROUND, 18);
    const t0 = performance.now();
    await new Promise(res => {
      const step = t => {
        const k = Math.min(1, (t - t0) / 2200);
        ship.setAttribute('transform', `translate(420 ${GROUND - 16 - 1300 * k * k})`);
        k < 1 ? requestAnimationFrame(step) : res();
      };
      requestAnimationFrame(step);
    });
    await wait(300);
    g.finish('fuel', lineText('fuelDone'), onDone, 'space');
  }

  line('fuelIntro');
  start();
}
