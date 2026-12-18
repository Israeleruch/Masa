// Paris, game 5: The museum. Main skill: addition with 2–3 addends, counting on, missing addend.
// Art comes in lightly, with no task attached: hall signs, one close look, her own painting.
import { avatar, DEFAULT_LOOK, SKINS, HAIR_COLORS } from '../../art/draw.js';
import { $, $$, esc, anim, wait, burst } from '../../core/ui.js';
import { sfx, line } from '../../core/audio.js';
import { level, pick, shuffle, rand } from '../../core/level.js';
import { get, putArt, allArt } from '../../core/store.js';
import { shell, choices } from '../../core/game.js';

const T = {
  title: 'הַמּוּזֵיאוֹן',
  halls: { portrait: 'דְּיוֹקָן', landscape: 'נוֹף', still: 'טֶבַע דּוֹמֵם' },
  inHall: ['כַּמָּה', 'תְּמוּנוֹת', 'בָּאוּלָם?'],
  soFar: ['כַּמָּה', 'תְּמוּנוֹת', 'רָאִינוּ', 'עַד', 'עַכְשָׁו?'],
  door: (seen, n) => ['כָּאן', 'יֵשׁ', String(seen), 'תְּמוּנוֹת.', '\n', 'בִּשְׁנֵי', 'הָאוּלָמוֹת', 'יַחַד', 'יֵשׁ', String(n) + '.', '\n', 'כַּמָּה', 'מֵאֲחוֹרֵי', 'הַדֶּלֶת?'],
  feel: ['מָה', 'הִיא', 'מַרְגִּישָׁה?'], feelings: ['שְׂמֵחָה', 'עֲצוּבָה', 'רְגוּעָה'], noticed: 'יָפֶה שֶׁשַּׂמְתְּ לֵב!',
  paint: ['צַיְּרִי', 'צִיּוּר', 'לַמּוּזֵיאוֹן!'], hang: 'תְּלִי בַּמּוּזֵיאוֹן',
  yours: 'הַצִּיּוּר שֶׁלָּךְ', ticket: 'כַּרְטִיס', done: 'אַתְּ צַיֶּרֶת!',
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
function hallBg(kind, label) {
  return `<rect x="-700" y="-500" width="2600" height="1800" fill="${WALL[kind]}"/>
    <rect x="-700" y="560" width="2600" height="700" fill="#c98b56"/>${Array.from({ length: 14 }, (_, i) => `<path d="M${-700 + i * 200} 560 l-60 700" stroke="#b07440" stroke-width="3"/>`).join('')}
    <rect x="-700" y="548" width="2600" height="14" fill="#e8c9a0"/>
    <g transform="translate(600 70)"><rect x="-130" y="-34" width="260" height="66" rx="12" fill="#f4e4c1" stroke="#b9832a" stroke-width="5"/>
      <text class="he" y="14" text-anchor="middle" direction="rtl" font-size="38" font-weight="800" fill="#3a2a1a">${esc(label)}</text></g>`;
}

export function play(host, { onDone, onExit }) {
  const lv = level('math');
  const kinds = shuffle(['portrait', 'landscape', 'still']);
  const counts = lv === 1 ? [2 + rand(3), 2 + rand(3)] : lv === 2 ? [3 + rand(3), 2 + rand(3), 2 + rand(3)] : [3 + rand(3), 3 + rand(3), 2 + rand(3)];
  const steps = lv === 1 ? ['hall', 'hall', 'look', 'paint'] : lv === 2 ? ['hall', 'hall', 'hall', 'look', 'paint'] : ['hall', 'hall', 'door', 'look', 'paint'];
  const g = shell(host, { title: T.title, rounds: steps.length, onExit, layers: ['room', 'who'] });
  const { svg, L, crd, stage } = g;
  let s = 0, total = 0, misses = 0, busy = false, box = null;

  const ask = (ans, onRight) => {
    const opts = shuffle([ans, ...shuffle([ans - 2, ans - 1, ans + 1, ans + 2].filter(v => v > 0)).slice(0, 2)]);
    box?.remove();
    box = choices(stage, opts.map(String), async (v, b) => {
      if (busy) return;
      if (+v === ans) { busy = true; b.classList.add('right'); await onRight(); }
      else { misses++; anim(b, 'wob'); g.miss(); }
    });
  };

  function hall(i) {
    const kind = kinds[i], n = counts[i], before = total;
    const xs = Array.from({ length: n }, (_, k) => 600 + (k - (n - 1) / 2) * Math.min(250, 1000 / n));
    L('room').innerHTML = hallBg(kind, T.halls[kind]) + xs.map(x => frame(kind, rand(12), x, 320, '', n <= 3 ? 1.4 : n <= 4 ? 1.2 : 1)).join('') +
      (i > 0 ? `<g transform="translate(110 640) rotate(-8)"><rect x="-80" y="-48" width="160" height="96" rx="10" fill="#fff" stroke="#ff5a4e" stroke-width="4" stroke-dasharray="8 6"/>
        <text class="he" y="-12" text-anchor="middle" direction="rtl" font-size="22" font-weight="700" fill="#ff5a4e">${T.ticket}</text>
        <text y="36" text-anchor="middle" font-size="48" font-weight="800" fill="#16204a" font-family="Rubik">${before}</text></g>` : '');
    crd.set(i === 0 ? T.inHall : T.soFar);
    // Tapping a painting counts it; after the first hall, counting goes on from the ticket.
    let c = before;
    $$('.paint', L('room')).forEach(p => p.addEventListener('click', () => {
      if ($('.badge', p).innerHTML) return;
      c++; sfx.pop();
      $('.badge', p).innerHTML = `<circle cx="0" cy="0" r="26" fill="#ffd166" stroke="#fff" stroke-width="4"/><text y="10" text-anchor="middle" font-size="28" font-weight="800" fill="#16204a" font-family="Rubik">${c}</text>`;
    }));
    ask(before + n, async () => { total = before + n; await g.win(s, 'math', misses, { x: 600, y: 320 }); next(); });
  }

  function door(i) {
    const kind = kinds[i], seen = counts[i], hidden = 2 + rand(4), sum = seen + hidden;
    const xs = Array.from({ length: seen }, (_, k) => 400 + (k - (seen - 1) / 2) * Math.min(170, 600 / seen));
    L('room').innerHTML = hallBg(kind, T.halls[kind]) + xs.map(x => frame(kind, rand(12), x, 290)).join('') +
      `<g class="door" transform="translate(940 560)"><rect x="-120" y="-400" width="240" height="400" rx="10" fill="#5b3a29"/><g class="behind"></g>
        <g class="leaf"><rect x="-108" y="-388" width="216" height="388" fill="#8a5a3b"/><rect x="-90" y="-370" width="80" height="150" rx="6" fill="none" stroke="#6e4429" stroke-width="5"/><rect x="10" y="-370" width="80" height="150" rx="6" fill="none" stroke="#6e4429" stroke-width="5"/><circle cx="80" cy="-190" r="9" fill="#ffd166"/></g></g>`;
    L('who').innerHTML = `<g transform="translate(1110 700) scale(1)">${avatar({ skin: 3, hairColor: 0, hair: 'bob', dress: 5 }, 'smile')}<rect x="-30" y="-176" width="60" height="16" rx="6" fill="#16204a"/><rect x="-30" y="-166" width="76" height="8" rx="4" fill="#16204a"/></g>`;
    crd.set(T.door(seen, sum));
    // The same story as a picture: [here] + [behind the door] = [both halls].
    const icon = (x, y) => `<rect x="${x - 13}" y="${y - 17}" width="26" height="34" rx="3" fill="#d9a441"/><rect x="${x - 9}" y="${y - 13}" width="18" height="26" fill="#cfeaff"/>`;
    const w = seen * 34;
    L('who').insertAdjacentHTML('beforeend', `<g transform="translate(${470 - w / 2} 492)">
      <rect x="-24" y="-40" width="${w + 330}" height="80" rx="40" fill="#fff" opacity=".95"/>
      ${Array.from({ length: seen }, (_, k) => icon(k * 34 + 8, 0)).join('')}
      <text x="${w + 22}" y="16" text-anchor="middle" font-size="44" font-weight="800" fill="#16204a" font-family="Rubik">+</text>
      <g transform="translate(${w + 78} 0)"><rect x="-22" y="-32" width="44" height="64" rx="4" fill="#8a5a3b"/><text y="16" text-anchor="middle" font-size="40" font-weight="800" fill="#fff" font-family="Rubik">?</text></g>
      <text x="${w + 136}" y="16" text-anchor="middle" font-size="44" font-weight="800" fill="#16204a" font-family="Rubik">=</text>
      <g transform="translate(${w + 220} 0)"><circle r="32" fill="#ffd166"/><text y="15" text-anchor="middle" font-size="40" font-weight="800" fill="#16204a" font-family="Rubik">${sum}</text></g></g>`);
    const open = () => {
      $('.leaf', svg).style.display = 'none';
      $('.behind', svg).innerHTML = `<rect x="-108" y="-388" width="216" height="388" fill="${WALL[kind]}"/>` +
        Array.from({ length: hidden }, (_, k) => `<rect x="${-86 + (k % 3) * 62}" y="${-360 + Math.floor(k / 3) * 90}" width="46" height="64" rx="4" fill="#d9a441"/><rect x="${-80 + (k % 3) * 62}" y="${-354 + Math.floor(k / 3) * 90}" width="34" height="52" fill="#cfeaff"/>`).join('');
    };
    ask(hidden, async () => { open(); sfx.chime(); await wait(900); total = sum; await g.win(s, 'math', misses, { x: 940, y: 360 }); L('who').innerHTML = ''; next(); });
  }

  // One close look at a portrait. Any answer is welcome.
  function look() {
    box?.remove();
    L('room').innerHTML = `<rect x="-700" y="-500" width="2600" height="1800" fill="#2a2a3a"/><ellipse cx="600" cy="80" rx="260" ry="60" fill="#fff" opacity=".08"/>
      <g transform="translate(600 360) scale(2.6)">${frame('portrait', rand(12), 0, 0)}</g>`;
    crd.set(T.feel);
    box = choices(stage, T.feelings, async (v, b) => {
      if (busy) return; busy = true; b.classList.add('right'); g.say(T.noticed); sfx.chime();
      $$('.dots i', g.host)[s]?.classList.add('on');
      await wait(1700); box.remove(); next();
    }, 'words');
  }

  function paint() {
    box?.remove(); L('who').innerHTML = '';
    L('room').innerHTML = hallBg(kinds[0], T.halls[kinds[0]]);
    crd.set(T.paint);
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
    const st = steps[s];
    if (st === 'hall') hall(s);
    else if (st === 'door') door(s);
    else if (st === 'look') look();
    else paint();
  }

  // On a later visit, her last painting greets her at the entrance.
  async function entrance() {
    const mine = (await allArt()).filter(a => a.key.startsWith('museum-')).pop();
    if (mine) {
      L('room').innerHTML = `<rect x="-700" y="-500" width="2600" height="1800" fill="#f4e4c1"/><rect x="-700" y="560" width="2600" height="700" fill="#c98b56"/>
        <g transform="translate(600 300)"><rect x="-230" y="-180" width="460" height="350" rx="8" fill="#d9a441"/><image href="${mine.value.png}" x="-210" y="-160" width="420" height="315"/>
        <rect x="-110" y="196" width="220" height="50" rx="8" fill="#fff"/><text class="he" y="232" text-anchor="middle" direction="rtl" font-size="30" font-weight="800" fill="#16204a">${T.yours}</text></g>`;
      crd.set([T.yours]);
      await wait(2600);
    }
    g.dots(0); hall(0);
  }
  entrance();
}
