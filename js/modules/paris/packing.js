// Paris, game 1: Packing. Main skill: reading comprehension (color, size and kind words).
// Supporting skill: counting. Knowledge: winter clothes.
//
// One pile of things sits on the bed for the whole game and empties round by round,
// as in real packing. The bags stay the same throughout. The last round asks what
// we don't need in winter; those things go back into the closet.
import * as H from '../../core/he.js';
import { bedroom, bag as drawBag, bagBox, item as drawItem, closet as drawCloset, shirtStack, shirtArt, avatar, sticker, DEFAULT_LOOK } from '../../art/draw.js';
import { $, $$, esc, card as makeCard, bubble as makeBubble, burst, label, draggable, glide, goHomePos, posOf, anim, wait, rewardOverlay } from '../../core/ui.js';
import { sfx, line } from '../../core/audio.js';
import { level, record, seen, weight, pick, shuffle, weightedPick, rand } from '../../core/level.js';
import { get } from '../../core/store.js';

const BAG_Y = 682, ITEM_Y = 404, CLOSET = { x: 128, y: BAG_Y };
const TYPES = Object.keys(H.BAG_TYPES), COLORS = Object.keys(H.COLORS);
const other = s => (s === 'big' ? 'small' : 'big');

// ---------- Session plan (constrained randomization) ----------
function bagsFor(lv) {
  const T = pick(TYPES);
  if (lv === 1) return shuffle(COLORS).slice(0, 3).map(color => ({ type: T, color, size: 'big' }));
  if (lv === 2) {
    const [c, c2, c3] = shuffle(COLORS), s = pick(['big', 'small']);
    return shuffle([{ type: T, color: c, size: s }, { type: T, color: c, size: other(s) }, { type: T, color: c2, size: s }, { type: T, color: c3, size: other(s) }]);
  }
  // Level 3: two kinds of bag, each with a near-miss twin.
  const [T1, T2] = shuffle(TYPES), [c1, c2, c3] = shuffle(COLORS), s1 = pick(['big', 'small']), s2 = pick(['big', 'small']);
  return shuffle([{ type: T1, color: c1, size: s1 }, { type: T2, color: c2, size: s2 }, { type: T1, color: c1, size: other(s1) }, { type: T2, color: c3, size: s2 }]);
}

function planFor(lv) {
  const rounds = lv === 1 ? ['one', 'one', 'one', 'one'] : lv === 2 ? shuffle(['count', 'one', 'one', 'one']) : shuffle(['count', 'two', 'one', 'one']);
  // Level 1 keeps one spare winter thing for the last round; at levels 2–3 the leftover shirts do that job.
  const nWinter = rounds.reduce((a, r) => a + (r === 'one' ? 1 : r === 'two' ? 2 : 0), 0) + (lv === 1 ? 1 : 0);
  const winter = [];
  while (winter.length < nWinter) winter.push(weightedPick(H.WINTER.filter(k => !winter.includes(k)), k => weight('word:' + k)));
  const summer = shuffle(H.SUMMER).slice(0, 2);
  const pile = rounds.includes('count');
  const objects = shuffle([...winter, ...summer, ...(pile ? ['pile'] : [])]);
  return { lv, rounds: [...rounds, 'winter'], bags: bagsFor(lv), objects, summer };
}

// ---------- The game ----------
export function play(host, { onDone, onExit }) {
  const look = get().profile.look || DEFAULT_LOOK;
  const P = planFor(level('reading'));
  const N = P.rounds.length;
  host.innerHTML = `
    <div class="game">
      <header class="bar">
        <button class="back" aria-label="חֲזָרָה"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>
        <h1 class="he">${esc(H.PARIS_STOPS[0].name)}</h1>
        <div class="dots">${'<i></i>'.repeat(N)}</div>
      </header>
      <div class="cardhost"></div>
      <div class="stage">
        <svg viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid meet">
          <g class="bg">${bedroom()}</g>
          <g class="closetL"></g><g class="bagsL"></g><g class="who"></g><g class="pileL"></g><g class="itemsL"></g><g class="lblL"></g><g class="fxL" pointer-events="none"></g>
        </svg>
        <button class="donebtn he" hidden>${esc(H.UI.done)}</button>
      </div>
    </div>`;
  const svg = $('.stage > svg', host), L = n => $('.' + n, host);
  const crd = makeCard($('.cardhost', host)), say = makeBubble($('.stage', host)), doneBtn = $('.donebtn', host);
  $('.back', host).addEventListener('click', onExit);

  const setMood = m => { L('who').innerHTML = `<g transform="translate(1122 ${BAG_Y + 4}) scale(.95)">${avatar(look, m)}</g>`; };
  setMood('smile');

  // Closet, always in the room.
  const drawClosetNow = open => { L('closetL').innerHTML = `<g class="closet" transform="translate(${CLOSET.x} ${CLOSET.y}) scale(.8)"><g class="bounce">${drawCloset(open)}</g></g>`; };
  drawClosetNow(false);

  // Bags, fixed for the whole game.
  const bxs = P.bags.length === 3 ? [400, 640, 880] : [345, 540, 735, 930];
  L('bagsL').innerHTML = P.bags.map((b, i) => `<g class="bag" data-i="${i}" transform="translate(${bxs[i]} ${BAG_Y})"><g class="bounce">${drawBag(b)}</g></g>`).join('');
  const bags = P.bags.map((b, i) => ({ b, x: bxs[i], y: BAG_Y, box: bagBox(b), el: L('bagsL').children[i] }));

  // Things on the bed, placed once.
  const n = P.objects.length, k = n > 7 ? 0.86 : 1;
  const slot = i => ({ x: 300 + (1040 - 300) * (n === 1 ? 0.5 : i / (n - 1)), y: ITEM_Y + (i % 2) * 14 });
  const itemG = (key, p) => `<g class="item" data-key="${key}" data-x="${p.x}" data-y="${p.y}" transform="translate(${p.x} ${p.y})"><circle r="64" fill="transparent"/><g transform="scale(${k})">${drawItem(key)}</g></g>`;
  let pileSlot = null, pileCount = 5;
  L('itemsL').innerHTML = P.objects.map((key, i) => {
    if (key === 'pile') { pileSlot = slot(i); return ''; }
    return itemG(key, slot(i));
  }).join('');
  $$('.item', L('itemsL')).forEach(el => draggable(svg, el, { onDrop }));

  // The shirt pile: a stack you take one shirt from at a time.
  function drawPile() {
    if (!pileSlot) return;
    const g = L('pileL');
    if (pileCount <= 0) { g.innerHTML = ''; return; }
    const top = { x: pileSlot.x, y: pileSlot.y - (pileCount - 1) * 12 * k };
    g.innerHTML = `<g transform="translate(${pileSlot.x} ${pileSlot.y}) scale(${k})">${shirtStack(pileCount - 1)}</g>` + itemG('shirt', top).replace('class="item"', 'class="item top"').replace(drawItem('shirt'), shirtArt(pileCount - 1));
    draggable(svg, $('.top', g), { onDrop });
  }
  drawPile();

  let r = 0, R = null, misses = 0, busy = false, placed = 0, praiseI = rand(5);

  function makeRound() {
    const kind = P.rounds[r], left = () => $$('.item', L('itemsL')).map(e => e.dataset.key).filter(x => H.WINTER.includes(x));
    if (kind === 'winter') return { kind, words: H.WINTER_Q };
    if (kind === 'count') {
      const target = pick(bags), kk = 2 + rand(3);
      const w = [H.PUT, String(kk), H.ITEMS.shirt.plural];
      return { kind, k: kk, target, words: [...w, ...H.bagWords(target.b, P.lv >= 2)], at: w.length, withSize: P.lv >= 2 };
    }
    const nT = kind === 'two' ? 2 : 1;
    const items = shuffle(left()).slice(0, nT), targets = shuffle(bags).slice(0, nT);
    const words = [], tasks = [];
    items.forEach((it, i) => {
      const w = [i ? H.AND_ET : H.PUT, ...(i ? [] : [H.ET]), ...H.ITEMS[it].def.split(' ')];
      words.push(...w);
      tasks.push({ item: it, bag: targets[i], at: words.length });
      words.push(...H.bagWords(targets[i].b, P.lv >= 2));
    });
    return { kind, tasks, words, withSize: P.lv >= 2 };
  }

  function startRound() {
    R = makeRound(); misses = 0; placed = 0; busy = false;
    $$('.dots i', host).forEach((d, i) => d.classList.toggle('on', i < r));
    crd.set(R.words);
    doneBtn.hidden = true;
  }

  const bagAt = p => {
    let best = null, bd = 1e9;
    for (const B of bags) {
      const inX = Math.abs(p.x - B.x) < B.box.w / 2 + 24, inY = p.y > B.y - B.box.h - 60 && p.y < B.y + 30, d = Math.abs(p.x - B.x);
      if (inX && inY && d < bd) { bd = d; best = B; }
    }
    return best;
  };
  const inCloset = p => Math.abs(p.x - CLOSET.x) < 100 && p.y > CLOSET.y - 270 && p.y < CLOSET.y + 30;
  const nameOf = key => (key === 'shirt' ? H.ITEMS.shirt.plural : H.ITEMS[key].name);
  const bagName = B => H.bagWords(B.b, R.withSize ?? P.lv >= 2, false).join(' ');
  // The word that tells the chosen bag from the wanted one: kind, then color, then size.
  const diffIdx = (g, want, at) => (g.type !== want.type ? at : g.color !== want.color ? at + 1 : at + 2);

  async function vanish(el, x, y) {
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
  const itemLabel = el => ({ x: +el.dataset.x, y: +el.dataset.y + 88, s: nameOf(el.dataset.key) });
  const isTop = el => el.classList.contains('top');

  async function shirtIn(el, B) {
    sfx.zip(); anim($('.bounce', B.el), 'bump'); placed++;
    await glide(el, posOf(el), { x: B.x, y: B.y - 100 }, 220, ' scale(.5)');
    pileCount--; drawPile();
  }

  async function onDrop(el, p) {
    if (busy || !p) { if (!p) anim(el, 'wiggle'); goHomePos(el); return; }
    const key = el.dataset.key, B = bagAt(p), C = inCloset(p);
    if (!B && !C) { goHomePos(el); return; }

    if (R.kind === 'winter') {
      if (C && P.summer.includes(key)) {
        sfx.pop(); drawClosetNow(true); burst(L('fxL'), CLOSET.x, CLOSET.y - 140, 12);
        await vanish(el, CLOSET.x, CLOSET.y - 130);
        setTimeout(() => drawClosetNow(false), 500);
        if (P.summer.every(s => !$(`.item[data-key="${s}"]:not(.busy)`, L("itemsL")))) win();
        return;
      }
      if (C) { goHomePos(el); miss({ text: itemLabel(el), hintIdx: 3, voice: 'needIt' }); return; }
      if (P.summer.includes(key)) { goHomePos(el); miss({ text: itemLabel(el), hintIdx: 3 }); return; }
      // A winter thing into a bag is always welcome.
      sfx.zip(); anim($('.bounce', B.el), 'bump');
      if (isTop(el)) { pileCount--; drawPile(); } else await vanish(el, B.x, B.y - 110);
      return;
    }

    if (R.kind === 'count') {
      if (key !== 'shirt') { goHomePos(el); miss({ text: itemLabel(el), hintIdx: 2 }); return; }
      if (C || B !== R.target) {
        goHomePos(el);
        if (B) anim(B.el, 'wob');
        miss({ text: B ? { x: B.x, y: B.y + 30, s: bagName(B) } : null, hintIdx: B ? diffIdx(B.b, R.target.b, R.at) : R.at });
        return;
      }
      await shirtIn(el, B);
      doneBtn.hidden = false;
      return;
    }

    const task = R.tasks.find(t => t.item === key && !t.done);
    if (!task) {
      goHomePos(el);
      const t0 = R.tasks.find(t => !t.done);
      miss({ text: itemLabel(el), hintIdx: t0 ? t0.at - 1 : null });
      return;
    }
    if (B === task.bag) {
      task.done = true; sfx.zip(); anim($('.bounce', B.el), 'bump'); burst(L('fxL'), B.x, B.y - B.box.h * 0.6, 10);
      await vanish(el, B.x, B.y - B.box.h * 0.55);
      if (R.tasks.every(t => t.done)) win();
      return;
    }
    goHomePos(el);
    if (B) anim(B.el, 'wob');
    miss({ text: B ? { x: B.x, y: B.y + 30, s: bagName(B) } : null, hintIdx: B ? diffIdx(B.b, task.bag.b, task.at) : task.at });
  }

  doneBtn.addEventListener('click', () => {
    if (busy || R.kind !== 'count') return;
    if (placed === R.k) { doneBtn.hidden = true; win(); return; }
    // Wrong count: the shirts come back to the pile, to count again.
    misses++; sfx.boop(); say(H.UI.countAgain, true); line('countAgain'); crd.unlockAudio();
    if (misses >= 2) crd.hint(1);
    pileCount += placed; placed = 0; doneBtn.hidden = true; drawPile();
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
    $$('.dots i', host)[r]?.classList.add('on');
    await wait(1900);
    setMood('smile');
    r++;
    if (r >= N) return finish();
    startRound();
  }

  function finish() {
    line('packDone');
    rewardOverlay({ art: sticker('packing', 170), title: 'הַמִּזְוָדוֹת מוּכָנוֹת!', sub: H.UI.sticker, button: H.UI.next, onClose: onDone });
  }

  line('packIntro');
  startRound();
}
