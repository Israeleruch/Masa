// Paris, game 5: The museum. Main skill: adding 2–3 groups, by counting all, then counting on.
// One big hall; each step opens the curtain on another group of paintings.
// Art comes in lightly, with no task attached: hall signs and her own painting at the end.
import { avatar, DEFAULT_LOOK, SKINS, HAIR_COLORS } from '../../art/draw.js';
import { $, $$, esc, anim, wait, burst } from '../../core/ui.js';
import { sfx, line } from '../../core/audio.js';
import { level, pick, shuffle, rand } from '../../core/level.js';
import { putArt } from '../../core/store.js';
import { shell, choices } from '../../core/game.js';

const T = {
  title: 'הַמּוּזֵיאוֹן',
  halls: { portrait: 'דְּיוֹקָן', landscape: 'נוֹף', still: 'טֶבַע דּוֹמֵם' },
  first: ['כַּמָּה', 'תְּמוּנוֹת', 'אַתְּ', 'רוֹאָה?'],
  now: ['כַּמָּה', 'תְּמוּנוֹת', 'יֵשׁ', 'עַכְשָׁו', 'בָּאוּלָם?'],
  hidden: ['כַּמָּה', 'תְּמוּנוֹת', 'יֵשׁ', 'בָּאוּלָם,', '\n', 'גַּם', 'מֵאֲחוֹרֵי', 'הַוִּילוֹנוֹת?'],
  paint: ['צַיְּרִי', 'צִיּוּר', 'לַמּוּזֵיאוֹן!'], hang: 'תְּלִי בַּמּוּזֵיאוֹן',
  done: 'אַתְּ צַיֶּרֶת!',
};
const WALL = { portrait: '#a8455a', landscape: '#3f8f6b', still: '#3d5fa8' };

// ---------- Paintings: simple drawings in the spirit of famous works ----------
function art(kind, v, w, h) {
  const bgc = ['#2f3b2a', '#e8d6b0', '#9fc7e8', '#f2c4a8'][v % 4];
  if (kind === 'portrait') {
    const skin = SKINS[v % SKINS.length], hair = HAIR_COLORS[(v + 1) % HAIR_COLORS.length], dress = ['#3a2a4a', '#2756c4', '#a8455a', '#228a58'][v % 4];
    return `<rect width="${w}" height="${h}" fill="${bgc}"/>
      <path d="M${w * .5 - 36} ${h * .2} Q${w * .5} ${h * .06} ${w * .5 + 36} ${h * .2} L${w * .5 + 42} ${h * .62} H${w * .5 - 42}Z" fill="${hair}"/>
      <ellipse cx="${w / 2}" cy="${h * .38}" rx="26" ry="32" fill="${skin}"/>
      <path d="M${w * .5 - 54} ${h} Q${w * .5 - 50} ${h * .62} ${w / 2} ${h * .62} Q${w * .5 + 50} ${h * .62} ${w * .5 + 54} ${h}Z" fill="${dress}"/>
      <circle cx="${w / 2 - 9}" cy="${h * .37}" r="3" fill="#2a1d1d"/><circle cx="${w / 2 + 9}" cy="${h * .37}" r="3" fill="#2a1d1d"/>
      <path d="M${w / 2 - 8} ${h * .45} Q${w / 2} ${h * .45 + (v % 2 ? 6 : 2)} ${w / 2 + 8} ${h * .45}" stroke="#7a3b2f" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  }
  if (kind === 'landscape') {
    if (v % 3 === 0) {   // a starry night sky
      return `<rect width="${w}" height="${h}" fill="#1d3a8a"/>
        ${[0, 1, 2].map(i => `<path d="M0 ${h * (.25 + i * .15)} q${w * .25} -18 ${w * .5} 0 t${w * .5} 0" stroke="#7fa8ff" stroke-width="5" fill="none"/>`).join('')}
        ${[[.2, .2], [.55, .15], [.8, .3], [.4, .35]].map(([x, y]) => `<circle cx="${w * x}" cy="${h * y}" r="${7}" fill="#ffe14d"/><circle cx="${w * x}" cy="${h * y}" r="13" fill="#ffe14d" opacity=".3"/>`).join('')}
        <circle cx="${w * .85}" cy="${h * .14}" r="12" fill="#ffe14d"/>
        <path d="M0 ${h} V${h * .75} q${w * .3} -20 ${w * .6} 0 t${w * .4} 6 V${h}Z" fill="#14285e"/>
        <path d="M${w * .16} ${h} q-6 -${h * .4} 10 -${h * .62} q12 ${h * .3} 6 ${h * .62}Z" fill="#0d1a3d"/>`;
    }
    const sea = v % 3 === 1;
    return `<rect width="${w}" height="${h}" fill="${sea ? '#bfe6ff' : '#cfeaff'}"/><circle cx="${w * .78}" cy="${h * .25}" r="14" fill="#ffd166"/>
      ${sea ? `<rect y="${h * .55}" width="${w}" height="${h * .45}" fill="#3d7bff"/><path d="M${w * .3} ${h * .55} l18 -36 v36z" fill="#fff"/>`
            : `<path d="M0 ${h} V${h * .6} q${w * .25} -40 ${w * .5} 0 t${w * .5} -10 V${h}Z" fill="#5fbf6a"/><path d="M0 ${h} V${h * .78} q${w * .4} -24 ${w} 6 V${h}Z" fill="#36b87a"/>`}`;
  }
  // Still life: a bowl of fruit, or flowers in a vase.
  if (v % 2) {
    return `<rect width="${w}" height="${h}" fill="${bgc}"/><rect y="${h * .72}" width="${w}" height="${h * .28}" fill="#8a5a3b"/>
      <circle cx="${w * .4}" cy="${h * .58}" r="14" fill="#ff5a4e"/><circle cx="${w * .58}" cy="${h * .56}" r="15" fill="#ffc531"/><circle cx="${w * .5}" cy="${h * .5}" r="13" fill="#36b87a"/>
      <path d="M${w * .25} ${h * .62} H${w * .75} Q${w * .7} ${h * .8} ${w * .5} ${h * .8} Q${w * .3} ${h * .8} ${w * .25} ${h * .62}Z" fill="#e8e0d8"/>`;
  }
  return `<rect width="${w}" height="${h}" fill="${bgc}"/>
    ${[[-.14, .3, '#ff7fb0'], [0, .22, '#ffd166'], [.14, .3, '#ff5a4e']].map(([dx, y, c]) => `<path d="M${w * .5} ${h * .6} L${w * (.5 + dx)} ${h * y}" stroke="#36b87a" stroke-width="3"/><circle cx="${w * (.5 + dx)}" cy="${h * y}" r="11" fill="${c}"/>`).join('')}
    <path d="M${w * .4} ${h * .58} H${w * .6} L${w * .56} ${h * .86} H${w * .44}Z" fill="#3d7bff"/>`;
}
function frame(kind, v, x, y, extra = '', k = 1) {
  const [w, h] = kind === 'portrait' ? [110, 140] : [160, 116];
  return `<g class="paint" transform="translate(${x} ${y}) scale(${k}) translate(${-w / 2} ${-h / 2})">
    <rect x="-12" y="-12" width="${w + 24}" height="${h + 24}" rx="6" fill="#d9a441"/><rect x="-6" y="-6" width="${w + 12}" height="${h + 12}" fill="#b9832a"/>
    <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${art(kind, v, w, h)}${extra}</svg><g class="badge"></g></g>`;
}
// The hall: a cream wall with one painted panel per group, a sign over each, and a curtain in front.
function hallBg(groups) {
  const m = groups.length, W = 1100 / m;
  return `<rect x="-700" y="-500" width="2600" height="1800" fill="#f3e6cf"/>
    <rect x="-700" y="560" width="2600" height="700" fill="#c98b56"/>${Array.from({ length: 14 }, (_, i) => `<path d="M${-700 + i * 200} 560 l-60 700" stroke="#b07440" stroke-width="3"/>`).join('')}
    <rect x="-700" y="548" width="2600" height="14" fill="#e8c9a0"/>` +
    groups.map(({ kind }, i) => {
      const cx = 1150 - W * (i + 0.5);
      return `<rect x="${cx - W / 2 + 10}" y="120" width="${W - 20}" height="428" fill="${WALL[kind]}"/>
      <g transform="translate(${cx} 72)"><rect x="-110" y="-30" width="220" height="58" rx="12" fill="#f4e4c1" stroke="#b9832a" stroke-width="5"/>
      <text class="he" y="12" text-anchor="middle" direction="rtl" font-size="32" font-weight="800" fill="#3a2a1a">${esc(T.halls[kind])}</text></g>`;
    }).join('');
}
function groupArt({ kind, n }, i, m) {
  const W = 1100 / m, cx = 1150 - W * (i + 0.5), cols = 2, k = m === 2 ? 1.05 : 0.85, rh = m === 2 ? 195 : 165;
  const rows = Math.ceil(n / cols), sp = (W - 40) / cols;
  return Array.from({ length: n }, (_, j) => {
    const r = Math.floor(j / cols), inRow = Math.min(cols, n - r * cols), c = j % cols;
    return frame(kind, rand(12), cx - (c - (inRow - 1) / 2) * sp, 350 + (r - (rows - 1) / 2) * rh, '', k);
  }).join('');
}
// A red curtain over one panel. The inner group is what moves (see the transform pitfall).
function curtain(i, m) {
  const W = 1100 / m, cx = 1150 - W * (i + 0.5), w = W - 20;
  const folds = Array.from({ length: Math.round(w / 40) }, (_, f) => `<path d="M${-w / 2 + 20 + f * 40} 0 V428" stroke="#8f1f2c" stroke-width="6" opacity=".55"/>`).join('');
  return `<g transform="translate(${cx} 120)"><g class="curt" data-i="${i}"><rect x="${-w / 2}" y="0" width="${w}" height="428" fill="#b8293a"/>${folds}
    <rect x="${-w / 2}" y="0" width="${w}" height="26" fill="#d9a441"/></g></g>`;
}

export function play(host, { onDone, onExit }) {
  const lv = level('paris/museum');
  const kinds = shuffle(['portrait', 'landscape', 'still']);
  // Level 1: two groups; earlier groups stay in view, with their number on the floor below.
  // Level 2: three groups; the earlier curtain closes and shows its number, so she counts on.
  // Level 3: three groups; the earlier curtain closes with no number, so she remembers.
  const counts = lv === 1 ? [2 + rand(3), 2 + rand(3)] : lv === 2 ? [2 + rand(3), 2 + rand(3), 2 + rand(2)] : [3 + rand(2), 2 + rand(3), 2 + rand(3)];
  const groups = counts.map((n, i) => ({ kind: kinds[i], n })), m = groups.length;
  const steps = [...groups.map(() => 'group'), 'paint'];
  const g = shell(host, { title: T.title, rounds: steps.length, onExit, layers: ['room', 'arts', 'curts', 'nums', 'who'] });
  const { svg, L, crd, stage } = g;
  let s = 0, total = 0, misses = 0, busy = false, box = null;

  L('room').innerHTML = hallBg(groups);
  L('arts').innerHTML = groups.map((gr, i) => `<g class="grp" data-i="${i}">${groupArt(gr, i, m)}</g>`).join('');
  L('curts').innerHTML = groups.map((_, i) => curtain(i, m)).join('');
  const curt = i => $(`.curt[data-i="${i}"]`, svg);
  const setCurt = (i, open) => { const c = curt(i); c.style.transition = 'transform .9s ease-in-out'; c.style.transformBox = 'fill-box'; c.style.transformOrigin = 'top'; c.style.transform = open ? 'scaleY(0.06)' : 'scaleY(1)'; };

  const ask = (ans, onRight) => {
    const opts = shuffle([ans, ...shuffle([ans - 2, ans - 1, ans + 1, ans + 2].filter(v => v > 0)).slice(0, 2)]);
    box?.remove();
    box = choices(stage, opts.map(String), async (v, b) => {
      if (busy) return;
      if (+v === ans) { busy = true; b.classList.add('right'); await onRight(); }
      else { misses++; anim(b, 'wob'); g.miss(); }
    });
  };

  // Tapping a painting puts a number on it, always from 1, so it never gives away a hidden total.
  let c = 0;
  svg.addEventListener('click', e => {
    const p = e.target.closest('.paint'); if (!p || !p.closest('.grp.open') || $('.badge', p).innerHTML) return;
    c++; sfx.pop();
    $('.badge', p).innerHTML = `<circle cx="0" cy="0" r="26" fill="#ffd166" stroke="#fff" stroke-width="4"/><text y="10" text-anchor="middle" font-size="28" font-weight="800" fill="#16204a" font-family="Rubik">${c}</text>`;
  });
  const clearBadges = () => $$('.badge', svg).forEach(b => { b.innerHTML = ''; });

  const plaque = (i, y) => {
    const W = 1100 / m, cx = 1150 - W * (i + 0.5);
    L('nums').insertAdjacentHTML('beforeend', `<g transform="translate(${cx} ${y})"><rect x="-56" y="-44" width="112" height="88" rx="16" fill="#fff" stroke="#d9a441" stroke-width="6"/>
      <text y="22" text-anchor="middle" font-size="62" font-weight="800" fill="#16204a" font-family="Rubik">${groups[i].n}</text></g>`);
  };

  async function group(i) {
    busy = true; box?.remove(); box = null;
    if (i > 0) {
      if (lv === 1) plaque(i - 1, 615);
      else { setCurt(i - 1, false); $(`.grp[data-i="${i - 1}"]`, svg).classList.remove('open'); await wait(900); if (lv === 2) plaque(i - 1, 334); }
    }
    clearBadges(); c = 0;
    setCurt(i, true); $(`.grp[data-i="${i}"]`, svg).classList.add('open'); sfx.zip?.();
    await wait(800);
    crd.set(i === 0 ? T.first : lv === 1 ? T.now : T.hidden);
    busy = false;
    const ans = total + groups[i].n;
    ask(ans, async () => {
      total = ans;
      await g.win(s, 'paris/museum', misses, { x: 1150 - (1100 / m) * (i + 0.5), y: 320 });
      next();
    });
  }

  function paint() {
    box?.remove(); L('who').innerHTML = '';
    L('arts').innerHTML = ''; L('curts').innerHTML = ''; L('nums').innerHTML = '';
    crd.set(T.paint); line('paintIntro');
    const cols = ['#16204a', '#ff5a4e', '#ffc531', '#36b87a', '#3d7bff', '#ff7fb0', '#ffffff'];
    const div = document.createElement('div');
    div.className = 'easel';
    div.innerHTML = `<div class="frame"><canvas width="640" height="480"></canvas></div>
      <div class="pal">${cols.map((c, i) => `<button class="pcol ${i ? '' : 'on'}" data-c="${c}" style="background:${c}"></button>`).join('')}</div>
      <button class="big he hang">${esc(T.hang)}</button>`;
    stage.append(div);
    const cv = $('canvas', div), cx = cv.getContext('2d');
    cx.fillStyle = '#fffdf6'; cx.fillRect(0, 0, 640, 480);
    let col = cols[0], last = null, drew = false;
    const pt = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * 640 / r.width, y: (e.clientY - r.top) * 480 / r.height }; };
    cv.addEventListener('pointerdown', e => { e.preventDefault(); cv.setPointerCapture(e.pointerId); last = pt(e); dot(last); });
    cv.addEventListener('pointermove', e => { if (!last) return; const p = pt(e); cx.strokeStyle = col; cx.lineWidth = 14; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(last.x, last.y); cx.lineTo(p.x, p.y); cx.stroke(); last = p; drew = true; });
    ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { last = null; }));
    const dot = p => { cx.fillStyle = col; cx.beginPath(); cx.arc(p.x, p.y, 7, 0, 7); cx.fill(); drew = true; };
    $('.pal', div).addEventListener('click', e => { const b = e.target.closest('.pcol'); if (!b) return; col = b.dataset.c; $$('.pcol', div).forEach(x => x.classList.toggle('on', x === b)); });
    $('.hang', div).addEventListener('click', async () => {
      if (!drew) { anim(cv, 'wob'); return; }
      await putArt('museum-' + Date.now(), { type: 'painting', png: cv.toDataURL('image/png'), at: new Date().toLocaleDateString('he-IL') });
      div.remove(); sfx.chime();
      $$('.dots i', g.host)[s]?.classList.add('on');
      g.finish('museum', T.done, onDone);
    });
  }

  function next() {
    busy = false; misses = 0; s++;
    if (s >= steps.length) return;
    g.dots(s);
    if (steps[s] === 'group') group(s);
    else paint();
  }

  line('museumIntro');
  g.dots(0); group(0);
}

