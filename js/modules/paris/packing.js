// Paris, game 1: Packing. Main skill: reading comprehension (color, size and kind words).
// Supporting skill: counting. Knowledge: winter clothes.
import * as H from '../../core/he.js';
import { bedroom, bag as drawBag, bagBox, item as drawItem, closet as drawCloset, avatar, sticker, DEFAULT_LOOK } from '../../art/draw.js';
import { $, esc, card as makeCard, bubble as makeBubble, burst, label, draggable, glide, goHomePos, posOf, anim, wait, rewardOverlay } from '../../core/ui.js';
import { sfx, line } from '../../core/audio.js';
import { level, record, seen, weight, pick, shuffle, weightedPick, rand } from '../../core/level.js';
import { get } from '../../core/store.js';

const ROUNDS = 5;
const BAG_Y = 682, ITEM_Y = 404;
const TYPES = Object.keys(H.BAG_TYPES), COLORS = Object.keys(H.COLORS);
const other = s => (s === 'big' ? 'small' : 'big');

// ---------- Round generation (constrained randomization) ----------
function bagsFor(lv, nTargets) {
  const T = pick(TYPES);
  if (lv === 1) {
    return shuffle(COLORS).slice(0, 3).map(color => ({ type: T, color, size: 'big' }));
  }
  if (lv === 2 || nTargets === 1) {
    const [c, c2, c3] = shuffle(COLORS), s = pick(['big', 'small']);
    return [{ type: T, color: c, size: s }, { type: T, color: c, size: other(s) }, { type: T, color: c2, size: s }, { type: T, color: c3, size: other(s) }];
  }
  // Level 3: two targets of different kinds, each with a near-miss twin.
  const [T1, T2] = shuffle(TYPES), [c1, c2, c3] = shuffle(COLORS), s1 = pick(['big', 'small']), s2 = pick(['big', 'small']);
  return [{ type: T1, color: c1, size: s1 }, { type: T2, color: c2, size: s2 }, { type: T1, color: c1, size: other(s1) }, { type: T2, color: c3, size: s2 }];
}

const chooseItems = (n, avoid = []) => {
  const out = [];
  while (out.length < n) {
    const pool = H.WINTER.filter(k => !out.includes(k) && !avoid.includes(k));
    out.push(weightedPick(pool, k => weight('word:' + k)));
  }
  return out;
};

function makeRound(i) {
  const lv = level('reading');
  if (i === ROUNDS - 1) {
    const items = shuffle([...H.SUMMER, ...chooseItems(3)]);
    return { kind: 'winter', lv, items, words: H.WINTER_Q };
  }
  if (lv >= 2 && Math.random() < 0.35) {
    const bags = bagsFor(1, 1), target = 0, k = 2 + rand(3);
    const words = [H.PUT, String(k), H.ITEMS.shirt.plural, ...H.bagWords(bags[target], false)];
    return { kind: 'count', lv, bags: shuffleBags(bags, [target]), k, items: [...Array(5).fill('shirt'), ...chooseItems(1)], words, numIdx: 1 };
  }
  if (lv === 3) {
    const bags = bagsFor(3, 2), [i1, i2] = chooseItems(2);
    const w1 = [H.PUT, H.ET, ...H.ITEMS[i1].def.split(' ')], b1 = H.bagWords(bags[0], true);
    const w2 = [H.AND_ET, ...H.ITEMS[i2].def.split(' ')], b2 = H.bagWords(bags[1], true);
    const words = [...w1, ...b1, ...w2, ...b2];
    const tasks = [{ item: i1, bag: 0, at: w1.length }, { item: i2, bag: 1, at: w1.length + b1.length + w2.length }];
    return { kind: 'place', lv, tasks, bags: shuffleBags(bags, [0, 1]), items: shuffle([i1, i2, ...chooseItems(3, [i1, i2])]), words, withSize: true };
  }
  const bags = bagsFor(lv, 1), [it] = chooseItems(1);
  const w = [H.PUT, H.ET, ...H.ITEMS[it].def.split(' ')];
  const words = [...w, ...H.bagWords(bags[0], lv >= 2)];
  return { kind: 'place', lv, tasks: [{ item: it, bag: 0, at: w.length }], bags: shuffleBags(bags, [0]), items: shuffle([it, ...chooseItems(3, [it])]), words, withSize: lv >= 2 };
}
// Shuffle bag order, keeping track of where the targets went.
function shuffleBags(bags, targets) {
  const order = shuffle(bags.map((_, i) => i));
  const out = order.map(i => ({ ...bags[i], target: targets.indexOf(i) }));
  return out;
}

// ---------- The game ----------
export function play(host, { onDone, onExit }) {
  const look = get().profile.look || DEFAULT_LOOK;
  host.innerHTML = `
    <div class="game">
      <header class="bar">
        <button class="back" aria-label="חֲזָרָה"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>
        <h1 class="he">${esc(H.PARIS_STOPS[0].name)}</h1>
        <div class="dots">${'<i></i>'.repeat(ROUNDS)}</div>
      </header>
      <div class="cardhost"></div>
      <div class="stage">
        <svg viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid meet">
          <g class="bg">${bedroom()}</g>
          <g class="closetL"></g><g class="bagsL"></g><g class="who"></g><g class="itemsL"></g><g class="lblL"></g><g class="fxL" pointer-events="none"></g>
        </svg>
        <button class="done he" hidden>${esc(H.UI.done)}</button>
      </div>
    </div>`;
  const svg = $('.stage > svg', host), L = n => $('.' + n, host);
  const crd = makeCard($('.cardhost', host)), say = makeBubble($('.stage', host)), doneBtn = $('.done', host);
  $('.back', host).addEventListener('click', onExit);

  const who = L('who');
  const setMood = m => { who.innerHTML = `<g transform="translate(1122 ${BAG_Y + 4}) scale(.95)">${avatar(look, m)}</g>`; };
  setMood('smile');

  let r = 0, R = null, misses = 0, busy = false, placed = 0, bagEls = [], closetPos = null, praiseI = rand(5);

  function layout(n, from, to) { return Array.from({ length: n }, (_, i) => from + (to - from) * (n === 1 ? 0.5 : i / (n - 1))); }

  function startRound() {
    R = makeRound(r); misses = 0; placed = 0; busy = false;
    host.querySelectorAll('.dots i').forEach((d, i) => d.classList.toggle('on', i < r));
    crd.set(R.words);
    doneBtn.hidden = true;
    L('bagsL').innerHTML = ''; L('closetL').innerHTML = ''; L('itemsL').innerHTML = '';
    bagEls = [];
    if (R.kind === 'winter') {
      closetPos = { x: 190, y: BAG_Y };
      L('closetL').innerHTML = `<g class="closet" transform="translate(${closetPos.x} ${closetPos.y})"><g class="bounce">${drawCloset()}</g></g>`;
      const suit = { type: 'suitcase', color: 'blue', size: 'big', target: -1 };
      R.bags = [suit];
      placeBags([suit], [760]);
    } else {
      placeBags(R.bags, layout(R.bags.length, R.bags.length === 4 ? 200 : 260, R.bags.length === 4 ? 920 : 860));
    }
    const xs = R.kind === 'count' ? layout(R.items.length, 170, 980) : layout(R.items.length, 210, 950);
    L('itemsL').innerHTML = R.items.map((k, i) => `<g class="item" data-key="${k}" data-x="${xs[i]}" data-y="${ITEM_Y + (i % 2) * 14}" transform="translate(${xs[i]} ${ITEM_Y + (i % 2) * 14})"><circle r="70" fill="transparent"/>${drawItem(k)}</g>`).join('');
    host.querySelectorAll('.item').forEach(el => draggable(svg, el, { onDrop }));
  }

  function placeBags(bags, xs) {
    L('bagsL').innerHTML = bags.map((b, i) => `<g class="bag" data-i="${i}" transform="translate(${xs[i]} ${BAG_Y})"><g class="bounce">${drawBag(b)}</g></g>`).join('');
    bagEls = bags.map((b, i) => ({ b, x: xs[i], y: BAG_Y, box: bagBox(b), el: L('bagsL').children[i] }));
  }

  function bagAt(p) {
    let best = null, bd = 1e9;
    for (const B of bagEls) {
      const inX = Math.abs(p.x - B.x) < B.box.w / 2 + 30, inY = p.y > B.y - B.box.h - 60 && p.y < B.y + 30;
      const d = Math.abs(p.x - B.x);
      if (inX && inY && d < bd) { bd = d; best = B; }
    }
    return best;
  }
  const inCloset = p => closetPos && Math.abs(p.x - closetPos.x) < 130 && p.y > closetPos.y - 330 && p.y < closetPos.y + 30;

  async function intoTarget(el, x, y) {
    el.classList.add('busy');
    await glide(el, posOf(el), { x, y }, 260, ' scale(.5)');
    el.style.transition = 'opacity .2s'; el.style.opacity = 0;
    setTimeout(() => el.remove(), 220);
  }

  function miss({ text, hintIdx, voice }) {
    misses++; sfx.boop();
    if (text) label(L('lblL'), text.x, text.y, text.s);
    say(H.UI.retry, true); line(voice || 'retry');
    crd.unlockAudio();
    if (misses >= 2 && hintIdx != null) crd.hint(hintIdx);
  }

  async function onDrop(el, p) {
    if (busy) { goHomePos(el); return; }
    const key = el.dataset.key;
    if (!p) { anim(el, 'wiggle'); goHomePos(el); return; }

    if (R.kind === 'winter') {
      if (inCloset(p)) {
        if (H.SUMMER.includes(key)) {
          sfx.pop(); burst(L('fxL'), closetPos.x, closetPos.y - 160, 12); anim($('.closet .bounce', host), 'bump');
          await intoTarget(el, closetPos.x - 40, closetPos.y - 150);
          if (++placed === H.SUMMER.length) win();
        } else {
          goHomePos(el);
          miss({ text: { x: +el.dataset.x, y: +el.dataset.y + 92, s: H.ITEMS[key].name }, hintIdx: 3, voice: 'needIt' });
        }
        return;
      }
      const B = bagAt(p);
      if (B && H.WINTER.includes(key)) { sfx.zip(); anim($('.bounce', B.el), 'bump'); await intoTarget(el, B.x, B.y - 110); return; }
      if (B) { goHomePos(el); miss({ text: { x: +el.dataset.x, y: +el.dataset.y + 92, s: H.ITEMS[key].name }, hintIdx: 3 }); return; }
      goHomePos(el); return;
    }

    const B = bagAt(p);
    if (!B) { goHomePos(el); return; }

    if (R.kind === 'count') {
      if (key !== 'shirt') { goHomePos(el); miss({ text: { x: +el.dataset.x, y: +el.dataset.y + 92, s: H.ITEMS[key].name }, hintIdx: 2 }); return; }
      if (B.b.target !== 0) { goHomePos(el); anim(B.el, 'wob'); miss({ text: { x: B.x, y: B.y + 30, s: H.bagWords(B.b, false, false).join(' ') }, hintIdx: 4 }); return; }
      sfx.zip(); anim($('.bounce', B.el), 'bump'); placed++; await intoTarget(el, B.x, B.y - 100);
      doneBtn.hidden = false;
      return;
    }

    // Placing named items.
    const task = R.tasks.find(t => t.item === key && !t.done);
    if (!task) {
      goHomePos(el);
      const t0 = R.tasks.find(t => !t.done);
      miss({ text: { x: +el.dataset.x, y: +el.dataset.y + 92, s: H.ITEMS[key].name }, hintIdx: t0 ? t0.at - 1 : null });
      return;
    }
    const want = R.bags.find(b => b.target === R.tasks.indexOf(task));
    if (B.b === want) {
      task.done = true; sfx.zip(); anim($('.bounce', B.el), 'bump'); burst(L('fxL'), B.x, B.y - B.box.h * 0.6, 10);
      await intoTarget(el, B.x, B.y - B.box.h * 0.55);
      if (R.tasks.every(t => t.done)) win();
      return;
    }
    goHomePos(el); anim(B.el, 'wob');
    // Point the hint at the word that tells the two bags apart: kind, then color, then size.
    const g = B.b, hintIdx = g.type !== want.type ? task.at : g.color !== want.color ? task.at + 1 : task.at + 2;
    miss({ text: { x: B.x, y: B.y + 30, s: H.bagWords(g, R.withSize, false).join(' ') }, hintIdx });
  }

  doneBtn.addEventListener('click', () => {
    if (busy) return;
    if (placed === R.k) { doneBtn.hidden = true; win(); return; }
    // Wrong count: the shirts come back out to count again.
    misses++; sfx.boop(); say(H.UI.countAgain, true); line('countAgain'); crd.unlockAudio();
    if (misses >= 2) crd.hint(R.numIdx);
    placed = 0; doneBtn.hidden = true;
    const xs = layout(R.items.length, 170, 980);
    const rest = [...host.querySelectorAll('.item')].map(e => e.dataset.key);
    const keys = [...rest, ...Array(R.items.length - rest.length).fill('shirt')];
    L('itemsL').innerHTML = keys.map((k, i) => `<g class="item" data-key="${k}" data-x="${xs[i]}" data-y="${ITEM_Y + (i % 2) * 14}" transform="translate(${xs[i]} ${ITEM_Y + (i % 2) * 14})"><circle r="70" fill="transparent"/>${drawItem(k)}</g>`).join('');
    host.querySelectorAll('.item').forEach(el => draggable(svg, el, { onDrop }));
  });

  async function win() {
    busy = true;
    const first = misses === 0;
    record(R.kind === 'count' ? 'math' : 'reading', { firstTry: first, misses });
    (R.tasks || []).forEach(t => seen('word:' + t.item, first));
    sfx.chime(); crd.light(); setMood('cheer'); burst(L('fxL'), 1122, 520, 16);
    const name = get().profile.name;
    praiseI = (praiseI + 1) % H.PRAISE.length;
    say(name && Math.random() < 0.4 ? `${H.PRAISE[praiseI].replace('!', '')}, ${name}!` : H.PRAISE[praiseI]);
    line('praise' + praiseI);
    host.querySelectorAll('.dots i')[r]?.classList.add('on');
    await wait(1900);
    setMood('smile');
    r++;
    if (r >= ROUNDS) return finish();
    startRound();
  }

  function finish() {
    line('packDone');
    rewardOverlay({ art: sticker('packing', 170), title: 'הַמִּזְוָדוֹת מוּכָנוֹת!', sub: H.UI.sticker, button: H.UI.next, onClose: onDone });
  }

  line('packIntro');
  startRound();
}
