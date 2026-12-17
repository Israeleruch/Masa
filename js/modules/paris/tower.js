// Paris, game 6: The Eiffel Tower. Main skill: comparing and ordering numbers.
// Supporting skill: reading "from big to small" and finding places. Knowledge: the view of a city.
import { avatar, DEFAULT_LOOK, tower, pastry } from '../../art/draw.js';
import { $, $$, esc, glide, anim, wait, burst, label } from '../../core/ui.js';
import { sfx, line } from '../../core/audio.js';
import { level, pick, shuffle, rand } from '../../core/level.js';
import { get } from '../../core/store.js';
import { shell } from '../../core/game.js';

const T = {
  title: 'מִגְדַּל אַיְפֶל',
  build: ['בְּנִי', 'אֶת', 'הַמִּגְדָּל:', 'הַמִּסְפָּר', 'הַגָּדוֹל', 'לְמַטָּה.'],
  up: ['עוֹלִים', 'בַּמַּעֲלִית!'],
  find: ['מִצְאִי', 'אֶת'],
  lookout: 'הַתַּצְפִּית',
  done: 'רָאִית אֶת כָּל פָּרִיז!',
};
const PLACES = {
  bakery: { def: 'הַמַּאֲפִיָּה.', name: 'מַאֲפִיָּה' },
  museum: { def: 'הַמּוּזֵיאוֹן.', name: 'מוּזֵיאוֹן' },
  river: { def: 'הַנָּהָר.', name: 'נָהָר' },
  hotel: { def: 'הַמָּלוֹן.', name: 'מָלוֹן' },
};
const BASE = 650, PH = 72;

function piece(num, w, h) {
  const t = w * 0.82;
  return `<path d="M${-w / 2} 0 L${-t / 2} ${-h} H${t / 2} L${w / 2} 0Z" fill="#a46a3b"/>
    <path d="M${-w / 2 + 10} -4 L${t / 2 - 8} ${-h + 4} M${w / 2 - 10} -4 L${-t / 2 + 8} ${-h + 4}" stroke="#7d4e28" stroke-width="5"/>
    <rect x="${-w / 2}" y="-8" width="${w}" height="8" fill="#7d4e28"/>
    <circle cy="${-h / 2}" r="26" fill="#fff"/><text y="${-h / 2 + 10}" text-anchor="middle" font-size="30" font-weight="800" fill="#16204a" font-family="Rubik">${num}</text>`;
}

function city() {
  const roofs = (x, y, n) => Array.from({ length: n }, (_, i) => `<g transform="translate(${x + i * 70} ${y})"><rect width="60" height="44" fill="${i % 2 ? '#c9d3ff' : '#b8c4fb'}"/><path d="M-4 0 h68 l-8 -14 h-52z" fill="#7f8fd9"/></g>`).join('');
  return `<rect x="-700" y="-500" width="2600" height="1800" fill="#9ad98a"/>
    <path class="place" data-p="river" d="M-700 520 Q100 440 500 330 T1900 120 V260 Q1300 300 560 470 T-700 660Z" fill="#5fb8f0"/>
    ${roofs(-120, 120, 5)}${roofs(40, 620, 4)}${roofs(820, 600, 5)}${roofs(680, 40, 4)}
    <g transform="translate(160 330)"><circle r="40" fill="#36b87a"/><circle cx="50" cy="20" r="34" fill="#2fa36b"/><circle cx="-40" cy="30" r="30" fill="#2fa36b"/></g>
    <g class="place" data-p="bakery" transform="translate(330 560)"><rect x="-90" y="-70" width="180" height="110" fill="#fff4e0"/><path d="M-100 -70 h200 l-10 -20 h-180z" fill="#c4683b"/>
      ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M${-90 + i * 22.5} -40 h22.5 v20 q-11 10 -22.5 0z" fill="${i % 2 ? '#fff' : '#ff5a4e'}"/>`).join('')}
      <g transform="translate(0 10) scale(.45)">${pastry('croissant')}</g></g>
    <g class="place" data-p="museum" transform="translate(980 420)"><path d="M-120 -60 L0 -120 L120 -60Z" fill="#e8e0d8"/><rect x="-120" y="-60" width="240" height="14" fill="#d6ccc0"/>
      ${[-90, -45, 0, 45, 90].map(x => `<rect x="${x - 9}" y="-46" width="18" height="90" fill="#f4efe8"/>`).join('')}<rect x="-130" y="44" width="260" height="16" fill="#d6ccc0"/></g>
    <g class="place" data-p="hotel" transform="translate(760 250)"><rect x="-70" y="-160" width="140" height="200" fill="#ffb3c7"/>
      ${[0, 1, 2, 3].map(r => [0, 1, 2].map(c => `<rect x="${-52 + c * 40}" y="${-144 + r * 44}" width="24" height="28" rx="3" fill="#fff"/>`).join('')).join('')}
      <path d="M0 -160 V-200" stroke="#5b3a29" stroke-width="4"/><path d="M0 -200 h34 l-8 10 l8 10 h-34z" fill="#3d7bff"/></g>`;
}

export function play(host, { onDone, onExit }) {
  const lv = level('math'), look = get().profile.look || DEFAULT_LOOK;
  const n = lv === 1 ? 3 : lv === 2 ? 4 : 5, max = lv === 3 ? 20 : 10;
  const nums = shuffle(Array.from({ length: max }, (_, i) => i + 1)).slice(0, n);
  const order = [...nums].sort((a, b) => b - a);          // biggest goes first, at the bottom
  const finds = shuffle(Object.keys(PLACES)).slice(0, 3);
  const g = shell(host, { title: T.title, rounds: 1 + finds.length, onExit, layers: ['scene', 'stack', 'pieces', 'me'] });
  const { svg, L, crd } = g;
  const sky = `<rect x="-700" y="-500" width="2600" height="1800" fill="#cfeaff"/><circle cx="1050" cy="100" r="46" fill="#ffe07a"/>
    <rect x="-700" y="${BASE}" width="2600" height="700" fill="#9ad98a"/><rect x="420" y="${BASE - 6}" width="360" height="12" rx="6" fill="#c9b08a"/>`;
  L('scene').innerHTML = sky;
  L('me').innerHTML = `<g transform="translate(1160 ${BASE + 50}) scale(.8)">${avatar(look, 'smile')}</g>`;

  // Width shows size at level 1 only; later all pieces look alike and only the number tells.
  const widthOf = num => (lv === 1 ? 110 + (num === order[0] ? 120 : num === order[1] ? 60 : 0) : 170);
  const xs = shuffle(n === 3 ? [150, 330, 880] : n === 4 ? [120, 290, 880, 1040] : [110, 260, 410, 860, 1020]);
  const homes = xs.map((x, i) => ({ x, y: BASE + (i % 2 ? 36 : 12) }));
  L('pieces').innerHTML = nums.map((num, i) => `<g class="piece" data-n="${num}" data-x="${homes[i].x}" data-y="${homes[i].y}" transform="translate(${homes[i].x} ${homes[i].y})">${piece(num, widthOf(num), PH)}</g>`).join('');

  crd.set(T.build);
  let k = 0, misses = 0, busy = false;
  const cur = el => { const m = /translate\(([-\d.]+)[ ,]+([-\d.]+)\)/.exec(el.getAttribute('transform')); return { x: +m[1], y: +m[2] }; };

  $$('.piece', svg).forEach(p => p.addEventListener('click', async () => {
    if (busy || p.classList.contains('placed')) return;
    busy = true;
    const num = +p.dataset.n, slot = { x: 600, y: BASE - k * PH };
    L('stack').append(p);  // stays above the scene
    await glide(p, cur(p), slot, 450);
    if (num === order[k]) {
      p.classList.add('placed'); sfx.pop(); k++;
      if (k === order.length) return built();
    } else {
      // The tower wobbles and the piece slides back down.
      misses++; anim(L('stack'), 'wob'); g.miss();
      if (misses >= 2) crd.hint(4);
      await wait(450);
      L('pieces').append(p);
      await glide(p, cur(p), { x: +p.dataset.x, y: +p.dataset.y }, 450);
    }
    busy = false;
  }));

  async function built() {
    await wait(300);
    L('stack').innerHTML = `<g class="real" opacity="0">${tower(600, BASE, n * PH / 318)}</g>`;
    const real = $('.real', svg); real.style.transition = 'opacity .8s'; requestAnimationFrame(() => real.setAttribute('opacity', '1'));
    await g.win(0, 'math', misses, { x: 600, y: BASE - n * PH / 2 });
    ride();
  }

  // Up in the elevator, then the view from the top.
  async function ride() {
    crd.set(T.up);
    const top = BASE - n * PH * 0.62;
    L('me').innerHTML = `<g class="lift" transform="translate(600 ${BASE - 10})"><rect x="-26" y="-70" width="52" height="66" rx="6" fill="#ffd166" stroke="#7d4e28" stroke-width="4"/><g transform="translate(0 -6) scale(.32)">${avatar(look, 'cheer')}</g></g>`;
    const lift = $('.lift', svg);
    await glide(lift, { x: 600, y: BASE - 10 }, { x: 600, y: top }, 1600);
    await wait(300);
    L('stack').innerHTML = ''; L('me').innerHTML = ''; L('pieces').innerHTML = '';
    L('scene').innerHTML = city() + `<g transform="translate(600 60)"><rect x="-120" y="-30" width="240" height="56" rx="12" fill="#fff"/><text class="he" y="12" text-anchor="middle" direction="rtl" font-size="32" font-weight="800" fill="#16204a">${T.lookout}</text></g>`;
    find(0);
  }

  function find(i) {
    misses = 0; busy = false; g.dots(1 + i);
    const want = finds[i];
    crd.set([...T.find, PLACES[want].def]);
    const handler = async e => {
      const pl = e.target.closest('.place'); if (!pl || busy) return;
      const p = pl.dataset.p;
      if (p === want) {
        busy = true; svg.removeEventListener('click', handler);
        anim(pl, 'pop'); burst(L('fxL'), ...placeXY(p));
        await g.win(1 + i, 'reading', misses, { x: placeXY(p)[0], y: placeXY(p)[1] });
        if (i + 1 < finds.length) find(i + 1);
        else g.finish('tower', T.done, onDone);
      } else {
        misses++; label(L('lblL'), ...placeXY(p), PLACES[p].name); g.miss();
        if (misses >= 2) crd.hint(2);
      }
    };
    svg.addEventListener('click', handler);
  }
  const placeXY = p => ({ bakery: [330, 520], museum: [980, 380], river: [520, 420], hotel: [760, 160] }[p]);
}
