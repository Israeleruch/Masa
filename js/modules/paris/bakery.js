// Paris, game 4: The kosher bakery. Main skill: making amounts (5 = 2 + 2 + 1), change.
// Supporting skill: understanding buying and paying, which is new for her — so the first
// purchase is shown, prices start as coin pictures, and change is something she watches happen.
import { avatar, DEFAULT_LOOK, pastry, coin } from '../../art/draw.js';
import { $, $$, svgPt, glide, anim, wait, burst, label } from '../../core/ui.js';
import { sfx, tts, line, unlock } from '../../core/audio.js';
import { UI } from '../../core/he.js';
import { level, pick, shuffle, rand } from '../../core/level.js';
import { get } from '../../core/store.js';
import { shell, choices } from '../../core/game.js';

const T = {
  title: 'הַמַּאֲפִיָּה',
  buy: 'קְנִי', more: 'עוֹד', pay: 'שַׁלְּמִי', way: ['בְּדֶרֶךְ', 'אַחֶרֶת.'],
  have: ['יֵשׁ', 'לָךְ'], coins: 'מַטְבְּעוֹת.', left: ['כַּמָּה', 'מַטְבְּעוֹת', 'נִשְׁאֲרוּ?'],
  costs: ['הַקְּרוּאָסוֹן', 'עוֹלֶה', '2', 'מַטְבְּעוֹת.'], paid: ['שִׁלַּמְנוּ', '2', 'מַטְבְּעוֹת.'],
  yourTurn: ['עַכְשָׁו', 'תּוֹרֵךְ!'], again: 'עוֹד פַּעַם', go: 'מַתְחִילִים!',
  tooMuch: 'זֶה יוֹתֵר מִדַּי!', notEnough: 'עוֹד לֹא מַסְפִּיק.', otherWay: 'בְּדֶרֶךְ אַחֶרֶת!', kosher: 'כָּשֵׁר', done: 'קָנִית בְּפָּרִיז!',
};
const GOODS = {
  cookie: { name: 'עוּגִיָּה', and: 'וְעוּגִיָּה', price: 1 },
  croissant: { name: 'קְרוּאָסוֹן', price: 2 },
  baguette: { name: 'בָּגֶט', price: 3 },
  cake: { name: 'עוּגָה', and: 'וְעוּגָה', price: 4 },
};
const KINDS = ['cookie', 'croissant', 'baguette', 'cake'];
const CASE_X = { cookie: 320, croissant: 445, baguette: 570, cake: 695 };
const TRAY = { x: 1000, y: 405 }, REG = { x: 860, y: 380 }, ME = { x: 1120, y: 712 };
const BAKER_LOOK = { skin: 2, hairColor: 0, hair: 'bob', dress: 5 };
const ROUNDS = 4;

// Level 1: only 1-coins, one item, so paying is just counting.
// Level 2: 1- and 2-coins, one item, and "pay another way".
// Level 3: two items at once, and a round with change.
function plan(lv) {
  const twoUp = () => pick(['croissant', 'baguette', 'cake']);   // a price you can pay two ways
  const pair = () => [pick(['croissant', 'baguette']), pick(['cookie', 'cake'])];
  if (lv === 1) return shuffle(KINDS).map(k => ({ items: [k] }));
  const a = twoUp();
  if (lv === 2) return [{ items: [a] }, { items: [a], other: true }, { items: [pick(KINDS)] }, { items: [twoUp()] }];
  return [{ items: pair() }, { items: [a] }, { items: [a], other: true }, { change: true }];
}

function scene(lv) {
  const tag = k => {
    const p = GOODS[k].price, x = CASE_X[k];
    const coins = Array.from({ length: p }, (_, i) => `<g transform="translate(${(i - (p - 1) / 2) * 28} ${lv === 2 ? 14 : 0}) scale(.52)">${coin(1)}</g>`).join('');
    const num = `<text class="he" y="${lv === 3 ? 14 : -8}" text-anchor="middle" font-size="${lv === 3 ? 40 : 26}" font-weight="800" fill="#16204a">${p}</text>`;
    return `<g class="tag" transform="translate(${x} 478)"><rect x="-60" y="-30" width="120" height="${lv === 2 ? 72 : 60}" rx="12" fill="#fff"/><path d="M0 -30 V-50" stroke="#fff" stroke-width="3"/>${lv === 1 ? coins : lv === 2 ? num + coins : num}</g>`;
  };
  return `
    <rect x="-700" y="-500" width="2600" height="1800" fill="#ffe9c9"/>
    <rect x="-700" y="600" width="2600" height="700" fill="#d9a273"/>
    ${[150, 250].map(y => `<rect x="300" y="${y}" width="520" height="14" rx="6" fill="#c98b56"/>`).join('')}
    ${[340, 430, 520, 610, 700, 780].map((x, i) => `<g transform="translate(${x} ${i % 2 ? 236 : 136}) scale(.55)">${pastry(i % 3 ? 'baguette' : 'croissant')}</g>`).join('')}
    <g transform="translate(1050 160)"><rect x="-86" y="-70" width="172" height="140" rx="10" fill="#c98b56"/><rect x="-74" y="-58" width="148" height="116" rx="6" fill="#fff"/>
      <text class="he" y="0" text-anchor="middle" font-size="40" font-weight="800" fill="#2756c4">${T.kosher}</text>
      <circle cx="40" cy="32" r="16" fill="none" stroke="#ff5a4e" stroke-width="4"/><circle cx="40" cy="32" r="8" fill="#ff5a4e" opacity=".6"/>
      <path d="M-50 26 H20" stroke="#8b93b8" stroke-width="3"/><path d="M-50 38 H10" stroke="#8b93b8" stroke-width="3"/></g>
    <g transform="translate(150 478) scale(1.25)">${avatar(BAKER_LOOK, 'smile')}
      <path d="M-26 -160 Q-34 -186 -14 -190 Q-10 -206 6 -200 Q20 -212 28 -192 Q42 -186 30 -160Z" fill="#fff" stroke="#e1e5f2" stroke-width="2"/><rect x="-28" y="-166" width="58" height="12" rx="4" fill="#fff" stroke="#e1e5f2" stroke-width="2"/></g>
    <rect x="40" y="410" width="1120" height="22" rx="8" fill="#f3d2b0"/><rect x="40" y="430" width="1120" height="170" fill="#c98b56"/>
    <path d="M40 430 H1160" stroke="#a96d3c" stroke-width="5"/>
    <rect x="260" y="290" width="500" height="122" rx="14" fill="#dff2ff" opacity=".55" stroke="#fff" stroke-width="5"/>
    ${KINDS.map(k => `<g transform="translate(${CASE_X[k]} 360) scale(.8)"><g class="good" data-k="${k}">${pastry(k)}</g></g>`).join('')}
    ${KINDS.map(tag).join('')}
    <g transform="translate(${REG.x} ${REG.y})"><rect x="-56" y="-34" width="112" height="64" rx="10" fill="#5b6690"/><rect x="-40" y="-60" width="80" height="30" rx="6" fill="#8b93b8"/><rect x="-30" y="-54" width="60" height="16" rx="3" fill="#bff0d8"/></g>
    <g transform="translate(${TRAY.x} ${TRAY.y})"><ellipse rx="92" ry="22" fill="#fff" stroke="#d7dcf2" stroke-width="5"/></g>
    <rect x="270" y="610" width="660" height="100" rx="24" fill="#8a5a3b"/><rect x="282" y="622" width="636" height="76" rx="16" fill="#a86f48"/>`;
}

export function play(host, { onDone, onExit }) {
  const lv = level('paris/bakery'), look = get().profile.look || DEFAULT_LOOK;
  const g = shell(host, { title: T.title, rounds: ROUNDS, onExit, bg: scene(lv), layers: ['me', 'flap', 'coinsL', 'goodsL'] });
  // She pays by putting coins on the tray and pressing "done": the sum is checked only then.
  const doneBtn = document.createElement('button');
  doneBtn.className = 'donebtn he'; doneBtn.hidden = true; doneBtn.textContent = UI.done;
  g.stage.append(doneBtn);
  const showDone = () => { doneBtn.hidden = busy || !onTray.length; };
  doneBtn.addEventListener('click', () => { if (!busy && onTray.length) { unlock(); check(); } });
  const { svg, L, crd, stage } = g;
  L('me').innerHTML = `<g transform="translate(${ME.x} ${ME.y}) scale(1.05)">${avatar(look, 'smile')}</g>`;
  const P = plan(lv);
  let r = 0, R = null, misses = 0, busy = false, lastPay = null, onTray = [];

  const say = t => { g.say(t); tts(t, 'fr-FR', 0.9); };
  const traySum = () => onTray.reduce((a, c) => a + +c.dataset.v, 0);

  let homes = [];
  function fillWallet(set) {
    homes = set.map((v, i) => ({ x: set.length === 1 ? 600 : 330 + i * 540 / (set.length - 1), y: 660 }));
    L('coinsL').innerHTML = set.map((v, i) => {
      const n = set.length, x = n === 1 ? 600 : 330 + i * 540 / (n - 1), y = 660;
      return `<g class="coin" data-v="${v}" data-x="${x}" data-y="${y}" transform="translate(${x} ${y})">${coin(v)}</g>`;
    }).join('');
    onTray = [];
    $$('.coin', L('coinsL')).forEach(bindCoin);
  }

  function bindCoin(el) {
    let d = null;
    el.addEventListener('pointerdown', e => {
      if (busy || el.classList.contains('busy')) return; e.preventDefault();
      try { el.setPointerCapture(e.pointerId); } catch {}
      if (onTray.includes(el)) {     // tap a coin on the tray to take it back
        onTray = onTray.filter(c => c !== el);
        glide(el, cur(el), { x: +el.dataset.x, y: +el.dataset.y }, 250); sfx.pop(); showDone(); return;
      }
      d = { p0: svgPt(svg, e), o: cur(el) };
    });
    el.addEventListener('pointermove', e => {
      if (!d) return;
      const p = svgPt(svg, e);
      el.setAttribute('transform', `translate(${d.o.x + p.x - d.p0.x} ${d.o.y + p.y - d.p0.y}) scale(1.1)`);
    });
    el.addEventListener('pointerup', e => {
      if (!d) return;
      const p = svgPt(svg, e); d = null;
      if (Math.abs(p.x - TRAY.x) < 140 && Math.abs(p.y - TRAY.y) < 110) {
        const i = onTray.length;
        onTray.push(el); sfx.pop();
        glide(el, cur(el), { x: TRAY.x - 60 + (i % 5) * 30, y: TRAY.y - 6 - Math.floor(i / 5) * 14 }, 200);
        showDone();
      } else glide(el, cur(el), { x: +el.dataset.x, y: +el.dataset.y }, 250);
    });
  }
  const cur = el => { const m = /translate\(([-\d.]+)[ ,]+([-\d.]+)\)/.exec(el.getAttribute('transform')); return { x: +m[1], y: +m[2] }; };

  function returnCoins() {
    onTray.forEach(c => glide(c, cur(c), { x: +c.dataset.x, y: +c.dataset.y }, 350));
    onTray = []; showDone();
  }

  async function check() {
    const price = R.price, sum = traySum();
    doneBtn.hidden = true;
    if (sum < price) {
      misses++; g.miss('notEnough', T.notEnough);
      if (misses >= 2) crd.hint(R.itemIdx);
      showDone(); return;
    }
    if (sum > price) {
      misses++; busy = true; await wait(300); returnCoins(); g.miss('tooMuch', T.tooMuch);
      if (misses >= 2) crd.hint(R.itemIdx);
      busy = false; return;
    }
    const pay = onTray.map(c => c.dataset.v).sort().join('');
    if (R.other && pay === lastPay) {
      misses++; busy = true; await wait(300); returnCoins(); g.miss('otherWay', T.otherWay);
      if (misses >= 2) crd.hint(R.words.length - 1);
      busy = false; return;
    }
    busy = true; lastPay = pay;
    await sale(onTray);
    if (R.change) return askChange();
    await g.win(r, 'paris/bakery', misses, { x: ME.x, y: 480 });
    next();
  }

  // Coins go into the register, the pastry comes to her, the baker says merci.
  async function sale(coins, slow = 1) {
    await Promise.all(coins.map((c, i) => wait(i * 80 * slow).then(() => glide(c, cur(c), REG, 380 * slow, ' scale(.5)')).then(() => c.remove())));
    sfx.chime();
    L('goodsL').innerHTML = R.items.map((k, i) => `<g class="sold" transform="translate(${CASE_X[k]} 360)"><g transform="scale(.8)">${pastry(k)}</g></g>`).join('');
    await Promise.all($$('.sold', L('goodsL')).map((s, i) => glide(s, cur(s), { x: ME.x - 70 + i * 40, y: 610 }, 700 * slow)));
    setTimeout(() => $$('.sold', L('goodsL')).forEach(s => { s.style.transition = 'opacity .5s'; s.style.opacity = 0; }), 1200 * slow);
    say('Merci!');
    burst(L('fxL'), ME.x, 500, 12);
  }

  function askChange() {
    // The wallet stays open: the coins she paid leave empty dashed spots, the rest are still there.
    const left = new Set($$('.coin', L('coinsL')).map(c => c.dataset.x));
    L('flap').innerHTML = homes.filter(h => !left.has(String(h.x))).map(h => `<circle cx="${h.x}" cy="${h.y}" r="24" fill="none" stroke="#ffd166" stroke-width="4" stroke-dasharray="6 6" opacity=".9"/>`).join('');
    $$('.coin', L('coinsL')).forEach(c => c.classList.add('busy'));
    crd.set(T.left); svg.classList.add('hide-tags');
    const ans = R.n - R.price;
    const opts = shuffle([...new Set([ans - 1, ans, ans + 1].filter(v => v >= 0))]).map(String);
    const box = choices(stage, opts, async (v, b) => {
      if (busy) return;
      if (+v === ans) {
        busy = true; b.classList.add('right'); L('flap').innerHTML = '';
        await g.win(r, 'paris/bakery', misses, { x: 600, y: 640 });
        box.remove(); next();
      } else { misses++; anim(b, 'wob'); g.miss(); }
    }, 'side');
    busy = false;
  }

  function next() {
    svg.classList.remove('hide-tags');
    r++;
    if (r >= ROUNDS) return g.finish('bakery', T.done, onDone);
    start();
  }

  function start() {
    R = { ...P[r] }; misses = 0; busy = false; doneBtn.hidden = true;
    L('goodsL').innerHTML = ''; L('flap').innerHTML = '';
    g.dots(r);
    if (R.change) {
      const k = pick(['croissant', 'baguette', 'cake']);
      R.items = [k]; R.n = GOODS[k].price + 2 + rand(4); R.price = GOODS[k].price;
      R.words = [...T.have, String(R.n), T.coins, T.buy, GOODS[k].name + '.'];
      R.itemIdx = 5;
      fillWallet(Array(R.n).fill(1));
    } else {
      R.price = R.items.reduce((a, k) => a + GOODS[k].price, 0);
      R.words = R.other
        ? [T.buy, T.more, GOODS[R.items[0]].name + '.', T.pay, ...T.way]
        : [T.buy, GOODS[R.items[0]].name, ...(R.items[1] ? [GOODS[R.items[1]].and] : [])];
      R.itemIdx = R.other ? 2 : 1;
      fillWallet(lv === 1 ? [1, 1, 1, 1, 1] : [1, 1, 1, 1, 1, 2, 2, 2, 2]);
    }
    crd.set(R.words);
    say('Bonjour!');
  }

  // First visit: watch one purchase before trying.
  let first = true;
  async function demo() {
    busy = true;
    L('goodsL').innerHTML = ''; L('flap').innerHTML = ''; L('coinsL').innerHTML = '';
    // 1. What it costs: the croissant and its price tag light up.
    if (first) { line('bakeryIntro'); await wait(2200); }
    first = false;
    crd.set(T.costs); line('demoCosts', T.costs.join(' '));
    const good = $('.good[data-k="croissant"]', svg);
    anim(good, 'bump'); await wait(3000);
    say('Bonjour!'); await wait(1500);
    // 2. She pays, one coin at a time, counting.
    L('coinsL').innerHTML = [0, 1].map(() => `<g class="dc" transform="translate(${ME.x - 40} 560)">${coin(1)}</g>`).join('');
    const cs = $$('.dc', L('coinsL'));
    for (let i = 0; i < cs.length; i++) {
      await glide(cs[i], cur(cs[i]), { x: TRAY.x - 20 + i * 44, y: TRAY.y - 6 }, 1100);
      sfx.pop(); g.say(String(i + 1)); line(i ? 'count2' : 'count1');
      await wait(1100);
    }
    crd.set(T.paid); line('demoPaid', T.paid.join(' ')); await wait(2400);
    // 3. The coins go to the register; the croissant comes to her.
    R = { items: ['croissant'] };
    await sale(cs, 2.2);
    await wait(1800);
    // 4. Watch again, or start.
    crd.set(T.yourTurn); line('yourTurn');
    const box = choices(stage, [T.again, T.go], v => {
      box.remove();
      if (v === T.again) demo(); else start();
    }, 'words');
    busy = false;
  }
  demo();
}
