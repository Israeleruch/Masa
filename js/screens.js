// Screens around the games: dress-up, the journey home, the Paris map, the parent corner.
import * as H from './core/he.js';
import { avatar, SKINS, HAIR_COLORS, HAIR_STYLES, DRESSES, DEFAULT_LOOK, parisBackdrop, STOP_ICONS, lock, sticker, tower, bag } from './art/draw.js';
import { $, $$, esc, holdToOpen, anim, bubble as makeBubble } from './core/ui.js';
import { get, update, reset, putRec, getRec, delRec, recKeys, allArt, clearArt } from './core/store.js';
import { line, sfx, tts } from './core/audio.js';
import { factFor, showFact, seenFacts, factLines, poolKeys } from './core/facts.js';

const go = h => { location.hash = h; };
const GEAR = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/></svg>`;
const BACK = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>`;

// ---------- Dress-up ----------
export function dress(host) {
  const look = { ...(get().profile.look || DEFAULT_LOOK) };
  const firstTime = !get().profile.look;
  const row = (key, vals, sw) => `<div class="row" data-k="${key}">${vals.map((v, i) => `<button class="sw" data-v="${key === 'hair' ? v : i}" aria-label="${key} ${i + 1}">${sw(v, i)}</button>`).join('')}</div>`;
  const dot = c => `<span class="chip" style="background:${c}"></span>`;
  const mini = st => `<svg viewBox="-60 -190 120 110" width="100%" height="90%">${avatar({ ...look, hair: st, dress: look.dress }, 'smile')}</svg>`;
  host.innerHTML = `
    <div class="screen dress">
      <h1 class="he title">${esc(H.UI.howYouLook)}</h1>
      <div class="dress-body">
        <div class="mirror"><svg viewBox="-110 -215 220 230"><g class="me"></g></svg></div>
        <div class="pickers">
          ${row('skin', SKINS, dot)}
          ${row('hair', HAIR_STYLES, mini)}
          ${row('hairColor', HAIR_COLORS, dot)}
          ${row('dress', DRESSES, dot)}
        </div>
      </div>
      <button class="big ready he">${esc(H.UI.ready)}</button>
    </div>`;
  const paint = () => {
    $('.me', host).innerHTML = avatar(look, 'smile');
    $$('.row', host).forEach(r => $$('.sw', r).forEach(b => b.classList.toggle('on', String(look[r.dataset.k]) === b.dataset.v)));
    $$('.row[data-k="hair"] .sw', host).forEach(b => { b.innerHTML = mini(b.dataset.v); });
  };
  host.addEventListener('click', e => {
    const b = e.target.closest('.sw'); if (!b) return;
    const k = b.closest('.row').dataset.k;
    look[k] = k === 'hair' ? b.dataset.v : +b.dataset.v;
    sfx.pop(); paint(); anim($('.mirror', host), 'bump');
  });
  $('.ready', host).addEventListener('click', () => {
    update(s => { s.profile.look = look; });
    line('pretty');
    go(firstTime ? '#home' : '#parent');
  });
  paint();
}

// ---------- Journey home ----------
const DESTS = [
  { id: 'paris', name: H.UI.paris, open: true },
  { id: 'space', open: false },
  { id: 'body', open: false },
  { id: 'build', open: false },
];
const DEST_ART = {
  paris: `<rect width="240" height="200" rx="28" fill="#cfeaff"/><circle cx="190" cy="48" r="20" fill="#ffe07a"/><rect y="150" width="240" height="50" fill="#9ad98a"/>${tower(120, 168, 0.48)}`,
  space: `<rect width="240" height="200" rx="28" fill="#1c2f7c"/>${[[30, 30], [70, 150], [200, 40], [180, 160], [120, 20], [40, 100]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#fff"/>`).join('')}<circle cx="170" cy="70" r="30" fill="#f3d08a"/><ellipse cx="170" cy="70" rx="52" ry="11" fill="none" stroke="#ffe2a0" stroke-width="6" transform="rotate(-15 170 70)"/><path d="M90 150 q-10-60 20-100 q30 40 20 100z" fill="#fff"/><circle cx="110" cy="100" r="9" fill="#3d7bff"/>`,
  body: `<rect width="240" height="200" rx="28" fill="#ffe0ea"/><path d="M120 160 C40 110 60 40 105 55 Q120 62 120 78 Q120 62 135 55 C180 40 200 110 120 160Z" fill="#ff5a7a"/><path d="M100 70 q-14 4 -16 20" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".7"/>`,
  build: `<rect width="240" height="200" rx="28" fill="#fff0c2"/><rect y="158" width="240" height="42" fill="#e7b88b"/>
    <path d="M196 158 l12 -40 l12 40z" fill="#ff7a2f"/><rect x="199" y="132" width="18" height="7" fill="#fff"/><rect x="190" y="156" width="36" height="6" rx="2" fill="#ff7a2f"/>
    <g transform="translate(24 0)"><rect x="34" y="136" width="118" height="26" rx="13" fill="#3a3d55"/>${[50, 75, 100, 125, 140].map(x => `<circle cx="${x - 3}" cy="149" r="7" fill="#8b93b8"/>`).join('')}
    <rect x="44" y="96" width="98" height="42" rx="8" fill="#ffb000"/><rect x="100" y="70" width="44" height="46" rx="8" fill="#ffb000"/>
    <rect x="108" y="78" width="28" height="22" rx="4" fill="#bfe6ff"/><path d="M120 116 v20" stroke="#d99a00" stroke-width="4"/>
    <path d="M56 104 L30 62 L4 96" fill="none" stroke="#ffb000" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M-6 92 q4 26 26 20 l-6 -20z" fill="#3a3d55"/>
    <rect x="44" y="96" width="98" height="10" rx="5" fill="#ffd35c"/></g>`,
};

export function home(host) {
  const look = get().profile.look || DEFAULT_LOOK;
  host.innerHTML = `
    <div class="screen home">
      <header class="bar">
        <button class="gear" aria-label="פינת ההורים">${GEAR}</button>
        <h1 class="he">${esc(H.UI.appName)}</h1><span></span>
      </header>
      <div class="home-body">
        <div class="hero"><svg viewBox="-150 -230 300 245"><g transform="translate(-58 0)">${avatar(look, 'smile')}</g><g transform="translate(70 0) scale(.55)">${bag({ type: 'suitcase', color: 'red', size: 'big' })}</g></svg></div>
        <div class="dest-wrap">
          <h2 class="he q">${esc(H.UI.whereTo)}</h2>
          <div class="dests">${DESTS.map(d => `<button class="dest ${d.open ? 'open' : 'locked'}" data-id="${d.id}" ${d.open ? '' : 'aria-disabled="true"'}>
            <svg viewBox="0 0 240 200">${DEST_ART[d.id]}${d.open ? '' : `<rect width="240" height="200" rx="28" fill="#fff" opacity=".45"/><g transform="translate(120 100) scale(1.6)">${lock()}</g>`}</svg>
            <span class="he">${esc(d.open ? d.name : H.UI.soon)}</span></button>`).join('')}</div>
        </div>
      </div>
      <p class="gear-hint">לפינת ההורים: לחיצה ארוכה על גלגל השיניים</p>
    </div>`;
  holdToOpen($('.gear', host), 1500, () => go('#parent'));
  $('.gear', host).addEventListener('click', () => { const h = $('.gear-hint', host); h.classList.add('show'); setTimeout(() => h.classList.remove('show'), 2500); });
  $$('.dest', host).forEach(b => b.addEventListener('click', () => {
    if (b.classList.contains('open')) { sfx.pop(); line('parisIntro'); go('#paris'); }
    else { sfx.boop(); anim(b, 'wob'); }
  }));
}

// ---------- Paris map ----------
const STOP_POS = [[170, 560], [330, 600], [480, 515], [640, 575], [800, 500], [955, 565], [1075, 465]];
export const BUILT = { packing: true, flight: true, arriving: true, bakery: true, museum: true, tower: true, letter: true };

export function paris(host) {
  const st = get().stickers;
  const done = H.PARIS_STOPS.map(s => !!st['paris/' + s.id]);
  const openIdx = done.findIndex(d => !d);
  const path = 'M' + STOP_POS.map(p => p.join(' ')).join(' L');
  host.innerHTML = `
    <div class="screen map">
      <header class="bar">
        <button class="back" aria-label="חֲזָרָה">${BACK}</button>
        <h1 class="he">${esc(H.UI.paris)}</h1>
        <button class="stk-count passport-btn" aria-label="דַּרְכּוֹן"><svg width="24" height="28" viewBox="0 0 24 28"><rect x="2" y="1" width="20" height="26" rx="3" fill="#1f3f8f"/><circle cx="12" cy="12" r="5" fill="none" stroke="#ffd166" stroke-width="2"/></svg><span>${done.filter(Boolean).length} / ${H.PARIS_STOPS.length}</span></button>
      </header>
      <div class="stage">
        <svg viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid meet">
          ${parisBackdrop()}
          <path d="${path}" fill="none" stroke="#fff" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>
          <path d="${path}" fill="none" stroke="#f0b36a" stroke-width="6" stroke-dasharray="2 18" stroke-linecap="round"/>
          ${H.PARIS_STOPS.map((s, i) => {
            const [x, y] = STOP_POS[i], isDone = done[i], isOpen = i === openIdx || (!isDone && !!get().unlockAll), locked = !isDone && !isOpen;
            return `<g class="stop ${isDone ? 'finished' : ''} ${isOpen ? 'next' : ''} ${locked ? 'locked' : ''}" data-i="${i}" transform="translate(${x} ${y})">
              <g class="pin">
                <circle r="54" fill="${isDone ? '#ffd166' : isOpen ? '#fff' : '#e7ecff'}" stroke="${isDone ? '#f0a500' : isOpen ? '#ff5a4e' : '#b8c0e6'}" stroke-width="7"/>
                <g opacity="${locked ? 0.45 : 1}">${STOP_ICONS[s.id]}</g>
                ${locked ? `<g transform="translate(34 -34) scale(.8)"><circle r="20" fill="#fff"/>${lock()}</g>` : ''}
                ${isDone ? `<g transform="translate(36 -36)"><circle r="18" fill="#36b87a"/><path d="M-8 0 l6 6 l10 -12" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>` : ''}
              </g>
              <g transform="translate(0 84)"><rect x="-80" y="-24" width="160" height="40" rx="20" fill="#fff" opacity=".92"/><text class="he" y="6" text-anchor="middle" direction="rtl" font-size="24" font-weight="700" fill="#16204a">${esc(s.name)}</text></g>
            </g>`;
          }).join('')}
        </svg>
      </div>
    </div>`;
  const say = makeBubble($('.stage', host));
  $('.back', host).addEventListener('click', () => go('#home'));
  $('.passport-btn', host).addEventListener('click', () => passport(done));
  $$('.stop', host).forEach(g => g.addEventListener('click', () => {
    const s = H.PARIS_STOPS[+g.dataset.i];
    if (g.classList.contains('locked')) { sfx.boop(); anim($('.pin', g), 'wob'); return; }
    if (!BUILT[s.id]) { sfx.pop(); say(H.UI.soon, true); anim($('.pin', g), 'wob'); return; }
    sfx.pop(); go('#play/paris/' + s.id);
  }));
}

// Recordable lines, grouped: general, each game, then the "did you know?" cards.
function recGroups() {
  const groups = [];
  for (const l of H.LINES) {
    let g = groups.find(x => x[0] === l.sec);
    if (!g) groups.push(g = [l.sec, []]);
    g[1].push(l);
  }
  const names = { packing: 'אורזים', flight: 'טיסה', arriving: 'מגיעים', bakery: 'המאפייה', museum: 'המוזיאון', tower: 'מגדל אייפל', letter: 'מכתב לאמא' };
  for (const st of H.PARIS_STOPS) groups.push([`הידעת? — ${names[st.id]}`, factLines('paris/' + st.id)]);
  return groups;
}

// The passport: her stickers, and the cards she has seen, to reread game by game.
function passport(done) {
  const seen = new Set(seenFacts());
  const got = st => poolKeys('paris/' + st.id).filter(k => seen.has(k));
  const o = document.createElement('div');
  o.className = 'overlay';
  o.innerHTML = `<div class="passport"><h2 class="he">${esc(H.UI.paris)}</h2>
    <div class="pp-grid">${H.PARIS_STOPS.map((st, i) => `<button class="pp ${done[i] ? 'got' : ''}" data-i="${i}" ${got(st).length ? '' : 'disabled'}>
      ${done[i] ? sticker(st.id, 96) : `<svg viewBox="-60 -60 120 120" width="96" height="96"><circle r="54" fill="#eef1ff" stroke="#d7dcf2" stroke-width="4" stroke-dasharray="8 8"/><g opacity=".35" transform="scale(1.2)">${STOP_ICONS[st.id]}</g></svg>`}
      <span class="he">${esc(st.name)}</span>${got(st).length ? `<small class="ppn">${got(st).length}</small>` : ''}</button>`).join('')}</div>
    <button class="big he close">${esc(H.UI.next)}</button></div>`;
  document.body.append(o); sfx.pop();
  $('.close', o).addEventListener('click', () => o.remove());
  o.addEventListener('click', async e => {
    const b = e.target.closest('.pp'); if (!b || b.disabled) return;
    o.style.display = 'none';
    for (const k of got(H.PARIS_STOPS[+b.dataset.i])) await showFact(factFor(k), { key: k });
    o.style.display = '';
  });
}

// ---------- Parent corner (for adults: plain Hebrew) ----------
const SKILLS = [
  ['reading', 'קריאה', 'אורזים, מגיעים, מכתב'],
  ['num', 'מספרים', 'טיסה, מגדל, ספירת חולצות'],
  ['add', 'חיבור', 'מאפייה, מוזיאון'],
];

export function parent(host) {
  const s = get();
  host.innerHTML = `
    <div class="screen parent" dir="rtl">
      <header class="bar">
        <button class="back" aria-label="חזרה">${BACK}</button>
        <h1>פינת ההורים</h1><span></span>
      </header>
      <div class="pc">
        <p class="note">כל מה שכאן נשמר רק במכשיר הזה ולא עולה לשום מקום.</p>

        <section><h2>פרטים</h2>
          <label>שם הילדה <span class="hint">מופיע בשבחים. אפשר להקליד עם ניקוד.</span><input id="pc-name" type="text" value="${esc(s.profile.name)}" autocomplete="off"></label>
          <label>עיר הבית <span class="hint">לא חובה. ישמש במכתב בסוף המסע.</span><input id="pc-home" type="text" value="${esc(s.profile.home)}" autocomplete="off"></label>
          <button class="btn" id="pc-look">לשנות את הדמות</button>
        </section>

        <section><h2>ההקלטות שלכם</h2>
          <p class="hint">כל שורה שתוקלט תחליף את הקול של המכשיר. ההוראות שהיא קוראת בעצמה ודפי הסיפור לא מוקלטים, כדי שתקרא. מומלץ להקליט בשקט, קרוב למכשיר.</p>
          ${recGroups().map(([sec, lines]) => `<details class="recgroup"><summary>${esc(sec)} <span class="cnt" data-sec="${esc(sec)}"></span></summary><ul class="recs">${lines.map(l => `<li data-k="${esc(l.key)}"><span class="he txt">${esc(l.text)}</span>
            <span class="ctl"><button class="btn rec">● הקלטה</button><button class="btn play" hidden>▶</button><button class="btn del" hidden>✕</button></span></li>`).join('')}</ul></details>`).join('')}
        </section>

        <section><h2>רמות</h2>
          <p class="hint">הרמות לא משתנות לבד, רק כאן. ליד כל רמה: כמה מעשר התשובות האחרונות היו נכונות בניסיון הראשון.</p>
          ${SKILLS.map(([k, name, what]) => { const a = (s.stats || {})[k] || []; return `<div class="lv" data-k="${k}"><span>${name}<small class="hint">${what}</small></span>${[1, 2, 3].map(n => `<button class="btn seg ${s.levels[k] === n ? 'on' : ''}" data-n="${n}">${n}</button>`).join('')}<small class="hint lvstat">${a.length ? `${a.reduce((x, y) => x + y, 0)} מתוך ${a.length}` : 'עוד אין תשובות'}</small></div>`; }).join('')}
          <label class="tog"><input type="checkbox" id="pc-wordtap" ${s.wordTap ? 'checked' : ''}> לחיצה על מילה מקריאה אותה</label>
        </section>

        <section><h2>הציורים והמכתבים שלה</h2>
          <div class="gallery"><p class="hint">עוד אין.</p></div>
        </section>

        <section><h2>מדבקות</h2>
          <div class="stks">${H.PARIS_STOPS.map(p => s.stickers['paris/' + p.id] ? sticker(p.id, 64) : '').join('') || '<p class="hint">עוד אין מדבקות.</p>'}</div>
          <label class="tog"><input type="checkbox" id="pc-unlock" ${s.unlockAll ? 'checked' : ''}> לפתוח את כל התחנות (לבדיקה)</label>
          <button class="btn danger" id="pc-reset">איפוס כל ההתקדמות</button>
        </section>
      </div>
    </div>`;
  $('.back', host).addEventListener('click', () => go('#home'));
  $('#pc-name', host).addEventListener('input', e => update(st => { st.profile.name = e.target.value.trim(); }));
  $('#pc-home', host).addEventListener('input', e => update(st => { st.profile.home = e.target.value.trim(); }));
  $('#pc-look', host).addEventListener('click', () => go('#dress'));
  $('#pc-wordtap', host).addEventListener('change', e => update(st => { st.wordTap = e.target.checked; }));
  $('#pc-unlock', host).addEventListener('change', e => update(st => { st.unlockAll = e.target.checked; }));
  $$('.lv', host).forEach(row => row.addEventListener('click', e => {
    const b = e.target.closest('.seg'); if (!b) return;
    update(st => { st.levels[row.dataset.k] = +b.dataset.n; });
    $$('.seg', row).forEach(x => x.classList.toggle('on', x === b));
  }));
  const rb = $('#pc-reset', host); let armed = false;
  rb.addEventListener('click', () => {
    if (!armed) { armed = true; rb.textContent = 'בטוח? לחיצה נוספת תמחק את ההתקדמות, הציורים והמכתבים'; setTimeout(() => { armed = false; rb.textContent = 'איפוס כל ההתקדמות'; }, 4000); return; }
    const keep = get().profile; reset(); update(st => { st.profile = keep; });
    clearArt().catch(() => {}).finally(() => go('#home'));
  });
  setupRecordings(host);
  allArt().then(items => {
    if (!items.length) return;
    $('.gallery', host).innerHTML = items.slice().reverse().map(({ value: v }) => `<figure class="art-item">
      ${v.png ? `<img src="${v.png}" alt="">` : ''}${v.text ? `<p class="he" dir="rtl">${esc(v.text)}</p>` : ''}
      <figcaption>${v.type === 'letter' ? 'מכתב' : 'ציור'} · ${esc(v.at || '')}</figcaption></figure>`).join('');
  });
}

async function setupRecordings(host) {
  const have = new Set(await recKeys());
  const mark = li => {
    const k = li.dataset.k, has = have.has(k);
    $('.play', li).hidden = !has; $('.del', li).hidden = !has; li.classList.toggle('has', has);
  };
  $$('.recs li', host).forEach(mark);
  const counts = () => $$('.recgroup', host).forEach(g => {
    const lis = $$('li', g), n = lis.filter(li => li.classList.contains('has')).length;
    $('.cnt', g).textContent = `(${n}/${lis.length})`;
  });
  counts();
  host.addEventListener('click', () => setTimeout(counts, 300));
  let rec = null, chunks = [], recLi = null, stream = null;
  const stopRec = () => { try { rec?.stop(); } catch {} };
  host.addEventListener('click', async e => {
    const li = e.target.closest('.recs li'); if (!li) return;
    const k = li.dataset.k;
    if (e.target.closest('.play')) { const b = await getRec(k); if (b) new Audio(URL.createObjectURL(b)).play().catch(() => {}); return; }
    if (e.target.closest('.del')) { await delRec(k); have.delete(k); mark(li); return; }
    if (!e.target.closest('.rec')) return;
    if (rec && recLi === li) { stopRec(); return; }
    if (rec) return;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch { alertBox(host, 'אין גישה למיקרופון. אפשר לאשר גישה בהגדרות של הדפדפן.'); return; }
    const type = ['audio/mp4', 'audio/webm', ''].find(t => !t || (window.MediaRecorder && MediaRecorder.isTypeSupported?.(t)));
    rec = new MediaRecorder(stream, type ? { mimeType: type } : undefined); chunks = []; recLi = li;
    rec.ondataavailable = ev => ev.data.size && chunks.push(ev.data);
    rec.onstop = async () => {
      stream.getTracks().forEach(t => t.stop());
      const blob = new Blob(chunks, { type: rec.mimeType || 'audio/mp4' });
      await putRec(k, blob); have.add(k);
      $('.rec', li).textContent = '● הקלטה'; li.classList.remove('live'); mark(li);
      rec = null; recLi = null;
    };
    rec.start(); li.classList.add('live'); $('.rec', li).textContent = '■ עצירה';
  });
}

function alertBox(host, msg) {
  const d = document.createElement('div'); d.className = 'toast'; d.textContent = msg; host.append(d);
  setTimeout(() => d.remove(), 4000);
}
export { tts };
