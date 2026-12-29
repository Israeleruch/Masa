// Space, game 2: The solar system. Main skill: reading details closely.
// A short text describes one planet without naming it. She puts an item on it, and its name appears.
// The picture and the text are always enough; she never has to know a fact in advance.
import { stars, planet, PLANETS, PLANET_ORDER, sun, moonBall, ITEMS } from '../../art/space.js';
import { $, $$, esc, wait, glide, posOf, draggable, goHomePos, svgPt, anim } from '../../core/ui.js';
import { sfx, line } from '../../core/audio.js';
import { lineText } from '../../core/he.js';
import { level, pick, shuffle } from '../../core/level.js';
import { shell } from '../../core/game.js';

const ITEM_ET = {
  flag: ['אֶת', 'הַדֶּגֶל'], ship: ['אֶת', 'הַחֲלָלִית'], robot: ['אֶת', 'הָרוֹבּוֹט'], astro: ['אֶת', 'הָאַסְטְרוֹנָאוּט'],
};
const PUT = 'שִׂימִי', ON = ['עַל', 'כּוֹכַב', 'הַלֶּכֶת'], RIGHT = 'הַנָּכוֹן.';
// clue: the words; k: the word that decides, highlighted after a second miss.
const C = (p, text, k) => ({ p, words: text.split(' '), k });
const L1 = [
  C('mars', 'הָאָדֹם.', 0),
  C('jupiter', 'הֲכִי גָּדוֹל.', 1),
  C('saturn', 'עִם הַטַּבָּעוֹת.', 1),
  C('mercury', 'הֲכִי קָרוֹב לַשֶּׁמֶשׁ.', 1),
  C('neptune', 'הֲכִי רָחוֹק מֵהַשֶּׁמֶשׁ.', 1),
];
// Two details. The first fits more than one planet, or could fool her; together they fit one.
const L2 = [
  C('earth', 'הוּא כָּחֹל, וְהוּא קָטָן.', 3),
  C('neptune', 'הוּא כָּחֹל, וְהוּא גָּדוֹל.', 3),
  C('mercury', 'הוּא אָפֹר, וְהוּא קָרוֹב לַשֶּׁמֶשׁ.', 3),
  C('mars', 'הוּא קָטָן, וְהוּא אָדֹם.', 3),
  C('venus', 'הוּא קָטָן, וְהוּא צָהֹב.', 3),
  C('jupiter', 'הוּא גָּדוֹל, וְיֵשׁ עָלָיו כֶּתֶם אָדֹם.', 4),
];
// Position, leaning on names already on the map. Each clue lists the names it needs.
const L3 = {
  mars: C('mars', 'הוּא בֵּין כַּדּוּר הָאָרֶץ לְכוֹכַב הַלֶּכֶת הֲכִי גָּדוֹל.', 1),
  venus: C('venus', 'הוּא לְיַד כַּדּוּר הָאָרֶץ, וְהוּא צָהֹב.', 5),
  jupiter: C('jupiter', 'הוּא בֵּין מַאְדִּים לְכוֹכַב הַלֶּכֶת עִם הַטַּבָּעוֹת.', 1),
  mercury: C('mercury', 'הוּא בֵּין נֹגַהּ לַשֶּׁמֶשׁ.', 1),
  saturn: C('saturn', 'הוּא לְיַד צֶדֶק, וְיֵשׁ לוֹ טַבָּעוֹת.', 5),
  uranus: C('uranus', 'הוּא בֵּין שַׁבְּתַאי לְכוֹכַב הַלֶּכֶת הֲכִי רָחוֹק מֵהַשֶּׁמֶשׁ.', 1),
};
const L3_ORDERS = [
  ['mars', 'jupiter', 'venus', 'mercury'], ['venus', 'mercury', 'mars', 'jupiter'], ['mars', 'jupiter', 'saturn', 'uranus'],
  ['venus', 'mars', 'jupiter', 'saturn'], ['mars', 'venus', 'jupiter', 'saturn'],
];
const ROUNDS = 4;
export const plan = lv => (lv === 3 ? pick(L3_ORDERS).map(p => L3[p]) : shuffle(lv === 1 ? L1 : L2).slice(0, ROUNDS));

// The sun is on the right, where reading starts; the planets go left from it.
// Bigger than in the rest of the module, all by the same amount, so an item fits even on the small ones.
const POS = { mercury: [1072, 176], venus: [984, 396], earth: [880, 184], mars: [772, 404], jupiter: [614, 190], saturn: [384, 396], uranus: [214, 166], neptune: [94, 384] };
const R = p => (p === 'moon' ? 11 : PLANETS[p].r * 1.4);
const SUN = [1312, 280], TRAY = { x: 600, y: 660 };

function sky() {
  return `<rect x="-700" y="-500" width="2600" height="1800" fill="#141f57"/>${stars(90, -700, -500, 2600, 1700, 5)}
    ${PLANET_ORDER.map(p => { const [x, y] = POS[p], r = Math.hypot(SUN[0] - x, SUN[1] - y); return `<circle cx="${SUN[0]}" cy="${SUN[1]}" r="${r.toFixed(0)}" fill="none" stroke="#fff" stroke-width="2.5" opacity=".16"/>`; }).join('')}
    <g transform="translate(${SUN})">${sun(160)}</g>
    <g transform="translate(${TRAY.x} ${TRAY.y})"><ellipse cy="12" rx="120" ry="26" fill="#fff" opacity=".16"/><ellipse cy="12" rx="120" ry="26" fill="none" stroke="#fff" stroke-width="3" opacity=".4"/></g>`;
}

export function play(host, { onDone, onExit }) {
  const lv = level('space/solar'), P = plan(lv), items = shuffle(Object.keys(ITEM_ET));
  const g = shell(host, { title: 'כּוֹכְבֵי הַלֶּכֶת', rounds: ROUNDS, onExit, bg: sky(), stageClass: 'dark', layers: ['planets', 'names', 'placed', 'hand'] });
  const { svg, L, crd } = g;
  L('planets').innerHTML = PLANET_ORDER.map(p => `<g class="pl" data-p="${p}" transform="translate(${POS[p]})"><g class="pli"><circle class="aim" r="${R(p) + 13}" fill="#fff"/>${planet(p, R(p))}</g></g>`).join('')
    // The moon, gray like Mercury. Only from level 2: at level 1 it is one thing too many.
    + (lv > 1 ? `<g class="pl" data-p="moon" transform="translate(${POS.earth[0] - 52} ${POS.earth[1] - 54})"><g class="pli"><circle class="aim" r="20" fill="#fff"/>${moonBall(R('moon'))}</g></g>` : '');

  const named = new Set();
  function name(p) {
    if (named.has(p)) return;
    named.add(p);
    const [x, y] = POS[p], r = R(p);
    L('names').insertAdjacentHTML('beforeend', `<g class="nm" data-p="${p}" transform="translate(${x} ${y + r + (p === 'saturn' ? 40 : 32)})"><g class="lab"><rect rx="19" height="38" y="-20" fill="#fff"/><text class="he" y="8" text-anchor="middle" direction="rtl" font-size="25" font-weight="700" fill="#16204a">${esc(lineText('pl_' + p))}</text></g></g>`);
    const t = $(`.nm[data-p="${p}"] text`, svg), w = t.getBBox().width + 26, rect = $(`.nm[data-p="${p}"] rect`, svg);
    rect.setAttribute('width', w); rect.setAttribute('x', -w / 2);
  }
  if (lv === 3) name('earth');

  let r = 0, misses = 0, busy = false, el = null;
  // The nearest planet to a point, if it is close enough.
  const near = p => {
    let best = null, bd = 1e9;
    $$('.pl', svg).forEach(n => {
      const q = n.dataset.p, c = posOf(n), d = Math.max(0, Math.hypot(c.x - p.x, c.y - p.y) - R(q));
      if (d < bd) { bd = d; best = q; }
    });
    return bd < 34 ? best : null;
  };
  const at = p => { const n = posOf($(`.pl[data-p="${p}"]`, svg)); return p === 'moon' ? n : { x: n.x, y: n.y - R(p) * 0.82 }; };
  // The planet the item would land on lights up while she drags.
  const aim = p => $$('.pl', svg).forEach(n => n.classList.toggle('aimed', n.dataset.p === p));
  const under = (p, d) => near({ x: d.x, y: d.y }) || near(p);

  async function put(p) {
    if (busy) return;
    busy = true; el.classList.add('busy');
    await glide(el, posOf(el), at(p), 260);
    if (p === P[r].p) {
      el.innerHTML = `<g transform="scale(.78)">${ITEMS[items[r]]}</g>`;
      L('placed').append(el);
      name(p); sfx.pop(); anim($(`.pl[data-p="${p}"] .pli`, svg), 'pop');
      await Promise.race([line('pl_' + p), wait(1800)]);
      if (g.gone()) return;
      await g.win(r, 'space/solar', misses, { x: POS[p][0], y: POS[p][1] });
      if (g.gone()) return;
      r++; r < ROUNDS ? start() : g.finish('solar', lineText('solarDone'), onDone, 'space');
    } else {
      misses++; g.miss();        // the name of the wrong planet stays hidden
      if (misses >= 2) crd.hint(crd.key);
      await wait(350); await goHomePos(el);
      busy = false; el.classList.remove('busy');
    }
  }

  function start() {
    const c = P[r], it = items[r];
    misses = 0; busy = false; g.dots(r);
    const head = [PUT, ...ITEM_ET[it], ...ON];
    crd.key = (lv === 1 ? head.length : head.length + 2) + c.k;
    crd.set(lv === 1 ? [...head, ...c.words] : [...head, RIGHT, '\n', ...c.words]);
    L('hand').innerHTML = `<g class="item" data-x="${TRAY.x}" data-y="${TRAY.y}" transform="translate(${TRAY.x} ${TRAY.y})"><g class="art"><rect x="-60" y="-100" width="120" height="124" fill="#fff" opacity="0"/><g transform="scale(1.1)">${ITEMS[it]}</g></g></g>`;
    el = $('.item', L('hand'));
    draggable(svg, el, { onMove: (p, d) => aim(under(p, d)), onDrop: (_, p, d) => {
      // Aim with the bottom of the item or with the finger, whichever is on a planet.
      const hit = p && under(p, d);
      aim(null);
      hit ? put(hit) : goHomePos(el);
    } });
  }
  // A tap on a planet also sends the item there.
  svg.addEventListener('click', e => { if (e.target.closest('.item')) return; const p = e.target.closest('.pl') ? near(svgPt(svg, e)) : null; if (p && !busy) put(p); });

  line('solarIntro');
  start();
}
