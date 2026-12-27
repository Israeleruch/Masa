// The on-screen Hebrew keyboard and the finger-writing pad, shared by the games where she writes.
import { anim } from './ui.js';
import { sfx, unlock } from './audio.js';

// Alphabetical, the way she learned the letters; final forms at the end.
const KEYS = [['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט', 'י'], ['כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ', 'ק', 'ר'], ['ש', 'ת', 'ך', 'ם', 'ן', 'ף', 'ץ', '⌫'], ['.', ',', '!', '?', ' ']];
export const letters = t => t.replace(/[^\u05D0-\u05EA]/g, '').length;

export function keyboard(kb, onKey) {
  kb.innerHTML = KEYS.map(row => `<div class="kr">${row.map(k => `<button class="key he ${k === ' ' ? 'space' : ''} ${k === '⌫' ? 'del' : ''} ${/[.,!?]/.test(k) ? 'punct' : ''}" data-k="${k}">${k === ' ' ? '' : k}</button>`).join('')}</div>`).join('');
  kb.addEventListener('click', e => {
    const b = e.target.closest('.key'); if (!b) return;
    unlock(); sfx.pop(); anim(b, 'pressed'); onKey(b.dataset.k);
  });
}

// Finger drawing on a canvas. width: line width, or a function for it; color(): the current color, or 'rainbow'.
// stamp(): a function that draws a shape at a point instead of a line. undo: how many steps back she can go.
export function ink(cv, { color = () => '#16204a', width: wd = 7, stamp = () => null, undo = 0, onStroke } = {}) {
  const cx = cv.getContext('2d'), past = [];
  const width = () => (typeof wd === 'function' ? wd() : wd);
  const paint = () => (color() === 'rainbow' ? `hsl(${Math.round(len * 0.7) % 360} 95% 62%)` : color());
  const press = p => { cx.save(); cx.translate(p.x, p.y); cx.fillStyle = paint(); stamp()(cx); cx.restore(); at = p; };
  let at = null;       // the last stamp
  let last = null, len = 0, box = null;      // box: the part of the canvas she wrote on
  const grow = p => { const m = width(); box = box ? [Math.min(box[0], p.x - m), Math.min(box[1], p.y - m), Math.max(box[2], p.x + m), Math.max(box[3], p.y + m)] : [p.x - m, p.y - m, p.x + m, p.y + m]; };
  const pt = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * cv.width / r.width, y: (e.clientY - r.top) * cv.height / r.height }; };
  cv.addEventListener('pointerdown', e => {
    e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch {}
    if (undo) { past.push({ im: cx.getImageData(0, 0, cv.width, cv.height), len, box }); if (past.length > undo) past.shift(); }
    last = pt(e); len += 1; grow(last);
    if (stamp()) press(last);
    else { cx.fillStyle = paint(); cx.beginPath(); cx.arc(last.x, last.y, width() / 2, 0, 7); cx.fill(); }
  });
  cv.addEventListener('pointermove', e => {
    if (!last) return;
    const p = pt(e);
    if (stamp()) { if (Math.hypot(p.x - at.x, p.y - at.y) > 85) press(p); }
    else {
      cx.strokeStyle = paint(); cx.lineWidth = width(); cx.lineCap = cx.lineJoin = 'round';
      cx.beginPath(); cx.moveTo(last.x, last.y); cx.lineTo(p.x, p.y); cx.stroke();
    }
    len += Math.hypot(p.x - last.x, p.y - last.y); last = p; grow(p);
  });
  ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { if (last) { last = null; onStroke?.(); } }));
  return {
    length: () => len,
    undo() { const s = past.pop(); if (!s) return false; cx.putImageData(s.im, 0, 0); ({ len, box } = s); return true; },
    clear() { cx.clearRect(0, 0, cv.width, cv.height); len = 0; box = null; },
    // Everything on the canvas, to go on writing later; and just the writing itself, to show elsewhere.
    save: () => ({ full: cv.toDataURL('image/png'), box, len }),
    load(s) {
      this.clear();
      return new Promise(res => {
        if (!s) return res();
        const im = new Image(); im.onload = () => { cx.drawImage(im, 0, 0); ({ box, len } = s); res(); }; im.onerror = res; im.src = s.full;
      });
    },
    cropped() {
      if (!box) return null;
      const x = Math.max(0, box[0]), y = Math.max(0, box[1]), w = Math.min(cv.width, box[2]) - x, h = Math.min(cv.height, box[3]) - y;
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      c.getContext('2d').drawImage(cv, x, y, w, h, 0, 0, w, h);
      return c.toDataURL('image/png');
    },
  };
}
