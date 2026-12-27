// Shared pieces of every screen: the sentence card, bubbles, sparkles, labels, dragging.
import { get } from './store.js';
import { tts, line, sfx, unlock } from './audio.js';
import { starPath } from '../art/draw.js';
import { UI } from './he.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const NS = 'http://www.w3.org/2000/svg';
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const wait = ms => new Promise(r => setTimeout(r, ms));

export function anim(el, cls) { el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); }

const SPEAKER = `<svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 9.5h3.2L12 5.2v13.6l-4.8-4.3H4z"/><path d="M15.2 8.6a4.6 4.6 0 0 1 0 6.8M17.7 6.2a8 8 0 0 1 0 11.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`;

// The sentence card. The whole sentence unlocks only after a miss, so she reads first.
// Single words can be tapped to hear them only if the parent turned that on.
export function card(host) {
  host.innerHTML = `<div class="card"><div class="sent" aria-live="polite"></div>
    <button class="spk" disabled aria-label="הַקְשִׁיבִי">${SPEAKER}</button></div>`;
  const sent = $('.sent', host), spk = $('.spk', host);
  let words = [];
  sent.addEventListener('click', e => {
    const w = e.target.closest('.w'); if (!w || !get().wordTap) return;
    unlock(); tts(w.dataset.say || w.textContent); anim(w, 'say');
    setTimeout(() => w.classList.remove('say'), 900);
  });
  spk.addEventListener('click', () => { unlock(); tts(words.join(' ')); });
  return {
    set(ws) {
      words = ws;
      sent.innerHTML = ws.map((w, i) => w === '\n' ? '<br>' : `<button class="w" data-i="${i}">${esc(w)}</button>`).join(' ');
      const n = ws.join(' ').length; sent.classList.toggle('long', n > 46); sent.classList.toggle('story', n > 170); anim(sent, 'in'); spk.disabled = true; spk.classList.remove('on');
    },
    unlockAudio() { if (spk.disabled) { spk.disabled = false; anim(spk, 'on'); } },
    hint(i) { const w = $(`.w[data-i="${i}"]`, sent); if (w) anim(w, 'hintw'); },
    light() { $$('.w', sent).forEach((w, i) => setTimeout(() => w.classList.add('lit'), i * 110)); },
  };
}

// Speech bubble over the stage.
export function bubble(host) {
  const b = document.createElement('div'); b.className = 'bub'; b.dir = 'auto'; host.append(b);
  let t = 0;
  return (text, soft, ms = 1700) => {
    clearTimeout(t); b.textContent = text; b.classList.toggle('soft', !!soft); b.classList.add('show');
    t = setTimeout(() => b.classList.remove('show'), ms);
  };
}

// Sparkle burst inside an SVG group.
export function burst(g, cx, cy, n = 18) {
  if (reduce) return;
  const cols = ['#ffd23f', '#ff6b57', '#5fe3c0', '#ffffff', '#8fb4ff', '#ff7fb0'], ps = [];
  for (let i = 0; i < n; i++) {
    const star = i % 3 === 0, el = document.createElementNS(NS, star ? 'path' : 'circle');
    if (star) el.setAttribute('d', starPath(0, 0, 11, 5)); else el.setAttribute('r', 4 + Math.random() * 4);
    el.setAttribute('fill', cols[i % cols.length]); g.append(el);
    ps.push({ el, a: i / n * Math.PI * 2 + Math.random() * 0.4, d: 90 + Math.random() * 90, sp: (Math.random() - 0.5) * 400 });
  }
  const t0 = performance.now();
  const step = now => {
    const t = Math.min(1, (now - t0) / 900), e = 1 - (1 - t) ** 3;
    ps.forEach(p => {
      p.el.setAttribute('transform', `translate(${cx + Math.cos(p.a) * p.d * e} ${cy + Math.sin(p.a) * p.d * e + 40 * t * t}) rotate(${p.sp * t}) scale(${1 - 0.5 * t})`);
      p.el.setAttribute('opacity', 1 - t);
    });
    t < 1 ? requestAnimationFrame(step) : ps.forEach(p => p.el.remove());
  };
  requestAnimationFrame(step);
}

// A name label in a white pill, inside an SVG group.
export function label(g, x, y, text, ms = 2300) {
  g.textContent = '';
  const w = document.createElementNS(NS, 'g'), r = document.createElementNS(NS, 'rect'), t = document.createElementNS(NS, 'text');
  w.setAttribute('class', 'lab');
  for (const [k, v] of Object.entries({ x, y, 'text-anchor': 'middle', direction: 'rtl', 'font-size': 30, 'font-weight': 700, fill: '#16204a', class: 'he' })) t.setAttribute(k, v);
  t.textContent = text; w.append(r, t); g.append(w);
  const b = t.getBBox();
  for (const [k, v] of Object.entries({ x: b.x - 18, y: b.y - 6, width: b.width + 36, height: b.height + 12, rx: (b.height + 12) / 2, fill: '#fff' })) r.setAttribute(k, v);
  clearTimeout(g._t); g._t = setTimeout(() => { g.textContent = ''; }, ms);
}

export function svgPt(svg, e) {
  const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
  return p.matrixTransform(svg.getScreenCTM().inverse());
}

// Animate an SVG element's translate from a to b.
export function glide(el, from, to, ms = 380, extra = '') {
  return new Promise(res => {
    if (reduce) ms = 1;
    const t0 = performance.now();
    const step = n => {
      const t = Math.min(1, (n - t0) / ms), e = 1 - (1 - t) ** 3;
      el.setAttribute('transform', `translate(${from.x + (to.x - from.x) * e} ${from.y + (to.y - from.y) * e})${extra}`);
      t < 1 ? requestAnimationFrame(step) : res();
    };
    requestAnimationFrame(step);
  });
}

// Make SVG groups draggable. Each element needs data-x/data-y for its home.
export function draggable(svg, el, { onDrop, onStart, onMove }) {
  let drag = null;
  el.addEventListener('pointerdown', e => {
    if (el.classList.contains('busy')) return;
    e.preventDefault(); unlock();
    try { el.setPointerCapture(e.pointerId); } catch {}
    const p = svgPt(svg, e), x = +el.dataset.x, y = +el.dataset.y;
    drag = { dx: x - p.x, dy: y - p.y, x, y, moved: false };
    el.classList.add('lift'); onStart?.(el);
  });
  el.addEventListener('pointermove', e => {
    if (!drag) return;
    const p = svgPt(svg, e);
    drag.x = p.x + drag.dx; drag.y = p.y + drag.dy; drag.moved = true;
    el.setAttribute('transform', `translate(${drag.x} ${drag.y}) scale(1.08)`);
    onMove?.(p, drag);
  });
  const end = e => {
    if (!drag) return;
    const d = drag; drag = null; el.classList.remove('lift');
    const p = e.type === 'pointercancel' ? null : svgPt(svg, e);
    onDrop(el, d.moved ? p : null, { x: d.x, y: d.y });
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
}
export const goHomePos = el => glide(el, posOf(el), { x: +el.dataset.x, y: +el.dataset.y }, 350);
export function posOf(el) {
  const m = /translate\(([-\d.]+)[ ,]+([-\d.]+)\)/.exec(el.getAttribute('transform') || '');
  return m ? { x: +m[1], y: +m[2] } : { x: +el.dataset.x, y: +el.dataset.y };
}

// Full-screen reward card.
export function rewardOverlay({ art, title, sub, button, onClose, voice }) {
  const o = document.createElement('div');
  o.className = 'overlay';
  o.innerHTML = `<div class="reward">${art}<h2 class="he">${esc(title)}</h2>${sub ? `<p class="he">${esc(sub)}</p>` : ''}<button class="big">${esc(button || UI.next)}</button></div>`;
  document.body.append(o);
  sfx.fanfare();
  (async () => {   // the game's own ending line, then "you got a sticker" (both recordable)
    if (voice) await line(voice, title);
    if (sub && o.isConnected) line('sticker');
  })();
  $('button', o).addEventListener('click', () => { o.remove(); onClose?.(); });
}

// Press-and-hold to open (for the parent corner).
export function holdToOpen(btn, ms, fn) {
  let t = 0;
  const start = e => { e.preventDefault(); btn.classList.add('holding'); t = setTimeout(() => { btn.classList.remove('holding'); fn(); }, ms); };
  const stop = () => { clearTimeout(t); btn.classList.remove('holding'); };
  btn.addEventListener('pointerdown', start);
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => btn.addEventListener(ev, stop));
}
