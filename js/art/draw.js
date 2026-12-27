// All illustrations, drawn as SVG strings. Light comes from the upper left:
// each shape gets a base, a darker shadow side and a light edge.
import { COLORS } from '../core/he.js';

let uid = 0;
const id = p => `${p}${++uid}`;

// ---------- Character ----------
export const SKINS = ['#ffe0c4', '#f3c59c', '#d9a273', '#a8734a', '#6e4a33'];
export const HAIR_COLORS = ['#2b1d16', '#5b3a29', '#a0693a', '#e2b356', '#b5532a'];
export const HAIR_STYLES = ['bob', 'long', 'curly', 'pony'];
export const DRESSES = ['#8e5bd9', '#ff7fb0', '#19b3a6', '#ffc531', '#ff5a4e', '#3d7bff'];
export const DEFAULT_LOOK = { skin: 0, hairColor: 1, hair: 'bob', dress: 2 };

function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
  return '#' + [f(r), f(g), f(b)].map(v => v.toString(16).padStart(2, '0')).join('');
}
export { shade };

// Character standing with feet at (0,0), about 190 units tall.
export function avatar(look = DEFAULT_LOOK, mood = 'smile') {
  const skin = SKINS[look.skin] ?? SKINS[0];
  const hc = HAIR_COLORS[look.hairColor] ?? HAIR_COLORS[1];
  const dc = DRESSES[look.dress] ?? DRESSES[2];
  const hd = shade(hc, -0.25), dd = shade(dc, -0.22), dl = shade(dc, 0.25), sd = shade(skin, -0.12);
  const style = look.hair || 'bob';
  const back = {
    bob: `<path d="M-40 -128 Q-44 -176 0 -178 Q44 -176 40 -128 L40 -100 Q36 -94 28 -96 L-28 -96 Q-36 -94 -40 -100Z" fill="${hc}"/>`,
    long: `<path d="M-41 -128 Q-46 -178 0 -180 Q46 -178 41 -128 L46 -62 Q30 -52 14 -60 L-14 -60 Q-30 -52 -46 -62Z" fill="${hc}"/><path d="M20 -170 Q44 -150 46 -62 Q38 -56 30 -58 Z" fill="${hd}" opacity=".5"/>`,
    curly: [[-38, -150, 16], [-30, -172, 16], [-10, -184, 17], [12, -184, 17], [32, -172, 16], [40, -150, 16], [-42, -126, 15], [42, -126, 15], [-38, -104, 13], [38, -104, 13]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${hc}"/>`).join(''),
    pony: `<path d="M-38 -128 Q-42 -176 0 -178 Q42 -176 38 -128Z" fill="${hc}"/><path d="M34 -160 Q70 -150 66 -110 Q62 -84 50 -76 Q58 -104 40 -138Z" fill="${hc}"/><circle cx="38" cy="-156" r="7" fill="${dc}"/>`,
  }[style];
  const front = {
    bob: `<path d="M-36 -132 Q-30 -170 2 -168 Q32 -168 36 -134 Q20 -150 2 -146 Q-18 -152 -36 -132Z" fill="${hc}"/>`,
    long: `<path d="M-37 -130 Q-34 -170 0 -170 Q34 -170 37 -130 Q24 -152 4 -150 Q-20 -154 -37 -130Z" fill="${hc}"/>`,
    curly: `<path d="M-34 -134 Q-26 -168 0 -166 Q26 -168 34 -134 Q14 -150 0 -144 Q-14 -150 -34 -134Z" fill="${hc}"/>`,
    pony: `<path d="M-35 -132 Q-30 -168 0 -168 Q30 -168 35 -134 Q10 -146 -6 -140 Q-22 -146 -35 -132Z" fill="${hc}"/>`,
  }[style];
  const mouth = mood === 'cheer'
    ? `<path d="M-9 -112 Q0 -100 9 -112Z" fill="#7a2f2f"/>`
    : `<path d="M-8 -112 Q0 -105 8 -112" fill="none" stroke="#7a3b2f" stroke-width="3" stroke-linecap="round"/>`;
  const arms = mood === 'cheer'
    ? `<path d="M-24 -88 Q-46 -110 -52 -138" stroke="${dc}" stroke-width="15" stroke-linecap="round" fill="none"/><circle cx="-53" cy="-143" r="8" fill="${skin}"/>
       <path d="M24 -88 Q46 -110 52 -138" stroke="${dd}" stroke-width="15" stroke-linecap="round" fill="none"/><circle cx="53" cy="-143" r="8" fill="${skin}"/>`
    : `<path d="M-24 -88 Q-36 -64 -34 -44" stroke="${dc}" stroke-width="15" stroke-linecap="round" fill="none"/><circle cx="-34" cy="-40" r="8" fill="${skin}"/>
       <path d="M24 -88 Q36 -64 34 -44" stroke="${dd}" stroke-width="15" stroke-linecap="round" fill="none"/><circle cx="34" cy="-40" r="8" fill="${skin}"/>`;
  return `<g class="avatar">
    <ellipse cx="0" cy="2" rx="34" ry="7" fill="#000" opacity=".12"/>
    ${back}
    <rect x="-15" y="-34" width="11" height="30" rx="5" fill="${skin}"/><rect x="4" y="-34" width="11" height="30" rx="5" fill="${sd}"/>
    <path d="M-17 -6 h15 q4 0 4 5 v1 h-22 q-2-6 3-6z" fill="#3a2a4a"/><path d="M2 -6 h15 q5 0 5 6 v0 h-22 v-1 q0-5 2-5z" fill="#3a2a4a"/>
    <path d="M-22 -96 Q0 -102 22 -96 L40 -30 Q0 -20 -40 -30Z" fill="${dc}"/>
    <path d="M6 -99 Q16 -98 22 -96 L40 -30 Q26 -26 14 -25Z" fill="${dd}" opacity=".55"/>
    <path d="M-38 -36 Q0 -26 38 -36" stroke="${dl}" stroke-width="4" fill="none" opacity=".8"/>
    ${arms}
    <rect x="-7" y="-104" width="14" height="12" rx="4" fill="${sd}"/>
    <circle cx="0" cy="-130" r="34" fill="${skin}"/>
    <path d="M14 -158 A34 34 0 0 1 14 -102 A40 40 0 0 0 14 -158Z" fill="${sd}" opacity=".5"/>
    ${front}
    <ellipse cx="-12" cy="-126" rx="4" ry="5" fill="#2a1d1d"/><ellipse cx="12" cy="-126" rx="4" ry="5" fill="#2a1d1d"/>
    <circle cx="-10.6" cy="-128" r="1.5" fill="#fff"/><circle cx="13.4" cy="-128" r="1.5" fill="#fff"/>
    <circle cx="-21" cy="-114" r="6" fill="#ff8a8a" opacity=".45"/><circle cx="21" cy="-114" r="6" fill="#ff8a8a" opacity=".45"/>
    ${mouth}
  </g>`;
}

// ---------- Bags (bottom center at 0,0) ----------
export function bag(b) {
  const c = COLORS[b.color], k = b.size === 'big' ? 1 : 0.72;
  const base = c.hex, dark = c.dark, light = shade(base, 0.35);
  const s = `transform="scale(${k})"`;
  if (b.type === 'suitcase') {
    return `<g ${s}><ellipse cx="0" cy="4" rx="100" ry="12" fill="#000" opacity=".12"/>
      <path d="M-34 -196 v-18 q0-14 14-14 h40 q14 0 14 14 v18" fill="none" stroke="#5b5f7a" stroke-width="10" stroke-linecap="round"/>
      <rect x="-92" y="-200" width="184" height="192" rx="22" fill="${base}"/>
      <path d="M30 -200 h40 q22 0 22 22 v148 q0 22-22 22 h-40z" fill="${dark}" opacity=".45"/>
      <rect x="-92" y="-200" width="184" height="16" rx="8" fill="${light}" opacity=".7"/>
      <path d="M-40 -184 v162 M40 -184 v162" stroke="${dark}" stroke-width="7" stroke-linecap="round" opacity=".55"/>
      <circle cx="-62" cy="-2" r="9" fill="#3a3d55"/><circle cx="62" cy="-2" r="9" fill="#3a3d55"/></g>`;
  }
  if (b.type === 'backpack') {
    return `<g ${s}><ellipse cx="0" cy="4" rx="80" ry="11" fill="#000" opacity=".12"/>
      <path d="M-22 -196 q22 -26 44 0" fill="none" stroke="${dark}" stroke-width="9" stroke-linecap="round"/>
      <path d="M-74 -120 Q-74 -200 0 -200 Q74 -200 74 -120 V-18 Q74 0 56 0 H-56 Q-74 0 -74 -18Z" fill="${base}"/>
      <path d="M26 -196 Q74 -186 74 -120 V-18 Q74 0 56 0 H26Z" fill="${dark}" opacity=".45"/>
      <path d="M-58 -150 Q-50 -186 0 -188" stroke="${light}" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/>
      <rect x="-50" y="-92" width="100" height="72" rx="18" fill="${dark}" opacity=".55"/>
      <rect x="-50" y="-92" width="100" height="16" rx="8" fill="${light}" opacity=".5"/>
      <circle cx="0" cy="-60" r="5" fill="#fff" opacity=".7"/></g>`;
  }
  return `<g ${s}><ellipse cx="0" cy="4" rx="104" ry="12" fill="#000" opacity=".12"/>
    <path d="M-52 -150 Q-52 -206 -16 -206 M52 -150 Q52 -206 16 -206 M-16 -206 H16" fill="none" stroke="${dark}" stroke-width="10" stroke-linecap="round"/>
    <path d="M-86 -150 H86 L96 -14 Q96 0 82 0 H-82 Q-96 0 -96 -14Z" fill="${base}"/>
    <path d="M34 -150 H86 L96 -14 Q96 0 82 0 H34Z" fill="${dark}" opacity=".45"/>
    <rect x="-86" y="-150" width="172" height="16" rx="6" fill="${light}" opacity=".7"/>
    <path d="M-60 -98 H60" stroke="${dark}" stroke-width="6" stroke-linecap="round" opacity=".6"/>
    <circle cx="-60" cy="-98" r="6" fill="${light}"/></g>`;
}
// Height of a bag's drawing, for hit boxes.
export const bagBox = b => {
  const k = b.size === 'big' ? 1 : 0.72;
  const w = b.type === 'suitcase' ? 184 : b.type === 'backpack' ? 148 : 192;
  return { w: w * k, h: 220 * k };
};

// ---------- Items (centered at 0,0, about 110 wide) ----------
const ITEM_ART = {
  hat: () => `<path d="M-44 14 Q-46 -46 0 -48 Q46 -46 44 14Z" fill="#e84b6a"/><path d="M14 -46 Q46 -40 44 14 H14Z" fill="#b8324f" opacity=".5"/>
    <rect x="-50" y="8" width="100" height="26" rx="12" fill="#ffd166"/><path d="M-36 12 v18 M-18 12 v18 M0 12 v18 M18 12 v18 M36 12 v18" stroke="#e0a93a" stroke-width="5"/>
    <circle cx="0" cy="-54" r="15" fill="#fff4e0"/><circle cx="-5" cy="-59" r="5" fill="#fff"/>`,
  scarf: () => `<path d="M-50 -30 Q0 -50 50 -30 L50 -8 Q0 -28 -50 -8Z" fill="#2fb7a6"/>
    <path d="M22 -14 L40 46 L18 50 L4 -6Z" fill="#2fb7a6"/><path d="M30 -10 L40 46 L28 48 Z" fill="#1d8a7c" opacity=".6"/>
    <path d="M-30 -36 v24 M-6 -40 v24 M18 -38 v24 M14 10 l18 -4 M18 26 l18 -4" stroke="#fff" stroke-width="6" opacity=".85"/>
    <path d="M18 50 v10 M24 49 v10 M30 48 v10 M36 47 v10" stroke="#1d8a7c" stroke-width="4" stroke-linecap="round"/>`,
  coat: () => `<path d="M-30 -48 L-52 -40 L-62 30 L-46 34 L-40 -6 L-38 50 H38 L40 -6 L46 34 L62 30 L52 -40 L30 -48 Q0 -30 -30 -48Z" fill="#c4683b"/>
    <path d="M0 -36 L38 50 V-6 L46 34 L62 30 L52 -40 L30 -48Q16 -38 0 -36Z" fill="#9a4c27" opacity=".5"/>
    <path d="M-30 -48 L0 -20 L30 -48" fill="none" stroke="#f3d6b8" stroke-width="9" stroke-linejoin="round"/>
    <path d="M0 -20 V50" stroke="#9a4c27" stroke-width="4"/><circle cx="-8" cy="0" r="4.5" fill="#f3d6b8"/><circle cx="-8" cy="20" r="4.5" fill="#f3d6b8"/><circle cx="-8" cy="40" r="4.5" fill="#f3d6b8"/>`,
  gloves: () => [-26, 26].map((x, i) => `<g transform="translate(${x} 0) rotate(${i ? 12 : -12})">
    <path d="M-20 40 V-10 Q-22 -40 0 -42 Q22 -40 20 -10 V40Z" fill="#7a5cff"/><path d="M-20 -2 Q-36 -10 -34 -26 Q-30 -36 -20 -24Z" fill="#7a5cff"/>
    <path d="M6 -40 Q22 -36 20 -10 V40 H6Z" fill="#5638cc" opacity=".5"/><rect x="-22" y="30" width="44" height="14" rx="6" fill="#ffd166"/></g>`).join(''),
  boots: () => [-24, 26].map(x => `<g transform="translate(${x} 0)">
    <path d="M-16 -44 H14 V20 Q34 22 36 40 V46 H-18Z" fill="#7b4a2c"/><path d="M4 -44 H14 V20 Q34 22 36 40 V46 H4Z" fill="#5a331c" opacity=".5"/>
    <rect x="-20" y="-50" width="38" height="12" rx="6" fill="#f3e6d6"/><rect x="-18" y="40" width="54" height="8" rx="4" fill="#3a2414"/></g>`).join(''),
  sweater: () => `<path d="M-26 -44 L-56 -30 L-66 24 L-48 28 L-42 0 L-40 46 H40 L42 0 L48 28 L66 24 L56 -30 L26 -44 Q0 -32 -26 -44Z" fill="#ff8f3f"/>
    <path d="M0 -36 L40 46 V0 L48 28 L66 24 L56 -30 L26 -44 Q14 -38 0 -36Z" fill="#d96a1f" opacity=".45"/>
    <path d="M-40 6 H40 M-40 22 H40" stroke="#fff" stroke-width="5" stroke-dasharray="8 6" opacity=".85"/>
    <path d="M-24 -44 Q0 -26 24 -44" fill="none" stroke="#d96a1f" stroke-width="7"/>`,
  passport: () => `<rect x="-36" y="-48" width="72" height="96" rx="9" fill="#1f3f8f"/><rect x="18" y="-48" width="18" height="96" rx="6" fill="#132a63" opacity=".6"/>
    <circle cx="0" cy="-8" r="18" fill="none" stroke="#ffd166" stroke-width="4"/><path d="M-18 -8 H18 M0 -26 Q-12 -8 0 10 Q12 -8 0 -26" fill="none" stroke="#ffd166" stroke-width="3"/>
    <rect x="-18" y="22" width="36" height="5" rx="2.5" fill="#ffd166"/>`,
  shirt: (c = '#59c3ff') => `<path d="M-20 -42 L-50 -30 L-58 -6 L-38 2 L-36 44 H36 L38 2 L58 -6 L50 -30 L20 -42 Q0 -28 -20 -42Z" fill="${c}"/>
    <path d="M2 -34 L36 44 V2 L58 -6 L50 -30 L20 -42 Q12 -36 2 -34Z" fill="#2f97d6" opacity=".45"/>
    <path d="M-36 14 H36" stroke="#fff" stroke-width="8" opacity=".8"/>`,
  swimsuit: () => `<path d="M-6 -56 Q-26 -60 -30 -54 L-34 -50" fill="none" stroke="#9a5a2a" stroke-width="4" stroke-linecap="round"/><path d="M0 -62 v-8 M-34 -50 H34" stroke="#9a5a2a" stroke-width="4" stroke-linecap="round"/><path d="M-6 -70 q6 -8 12 0" fill="none" stroke="#9a5a2a" stroke-width="4" stroke-linecap="round"/>
    <path d="M-26 -48 L-20 -48 Q-20 -26 0 -24 Q20 -26 20 -48 L26 -48 Q30 -10 30 6 Q30 26 16 40 Q4 30 0 30 Q-4 30 -16 40 Q-30 26 -30 6 Q-30 -10 -26 -48Z" fill="#ff5fa2"/>
    <path d="M8 -26 Q20 -26 20 -48 L26 -48 Q30 -10 30 6 Q30 26 16 40 Q10 34 8 32Z" fill="#d93f82" opacity=".5"/>
    <path d="M-30 8 Q0 18 30 8" stroke="#ffe14d" stroke-width="7" fill="none"/>`,
  ball: () => `<defs><clipPath id="ballc"><circle r="44"/></clipPath></defs>
    <g clip-path="url(#ballc)"><rect x="-44" y="-44" width="88" height="88" fill="#fff"/>
      <rect x="-44" y="-44" width="30" height="88" fill="#ff5a4e"/><rect x="14" y="-44" width="30" height="88" fill="#ffc531"/>
      <ellipse rx="22" ry="46" fill="#fff"/><ellipse rx="11" ry="46" fill="#3d7bff"/>
      <circle cx="16" cy="16" r="44" fill="#0a1440" opacity=".1"/></g>
    <circle cy="-40" r="7" fill="#fff" stroke="#e6e9f5" stroke-width="2"/>
    <path d="M-30 -24 A34 34 0 0 1 -14 -36" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".85"/>`,
  flipflops: () => [-24, 24].map((x, i) => `<g transform="translate(${x} 0) rotate(${i ? 8 : -8})">
    <path d="M0 -46 Q18 -46 18 -20 Q18 0 13 22 Q12 46 0 46 Q-12 46 -13 22 Q-18 0 -18 -20 Q-18 -46 0 -46Z" fill="#2fc4b2"/>
    <path d="M6 -44 Q18 -40 18 -20 Q18 0 13 22 Q12 44 4 46Z" fill="#1f9a8b" opacity=".5"/>
    <path d="M0 -26 L-15 -4 M0 -26 L15 -4" stroke="#ff5fa2" stroke-width="7" stroke-linecap="round"/><circle cx="0" cy="-27" r="5" fill="#ff5fa2"/></g>`).join(''),
};
export const item = key => `<g class="art">${ITEM_ART[key]()}</g>`;

// ---------- Pastries (centered, about 120 wide) ----------
export function pastry(kind) {
  if (kind === 'croissant') {
    const segs = [[-62, 10, 13], [-32, 15, 18], [0, 19, 22], [32, 15, 18], [62, 10, 13]];
    return segs.map(([a, rx, ry]) => {
      const r = a * Math.PI / 180, x = 46 * Math.sin(r), y = 26 - 46 * Math.cos(r) + Math.abs(a) * 0.35;
      return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx}" ry="${ry}" transform="rotate(${a} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#f0a54a" stroke="#c97a22" stroke-width="3"/>`;
    }).join('') + `<path d="M-10 -24 Q0 -30 10 -24" stroke="#ffd28a" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  }
  if (kind === 'baguette') {
    return `<g transform="rotate(-14)"><rect x="-70" y="-15" width="140" height="30" rx="15" fill="#e3a35a"/><rect x="-70" y="2" width="140" height="13" rx="6.5" fill="#c9843d" opacity=".55"/>
      ${[-44, -16, 12, 40].map(x => `<path d="M${x - 8} -8 l16 9" stroke="#ffd9a0" stroke-width="5" stroke-linecap="round"/>`).join('')}</g>`;
  }
  if (kind === 'cookie') {
    return `<circle r="32" fill="#e0a35a"/><circle r="32" fill="none" stroke="#c4843f" stroke-width="4"/>${[[-12, -10], [10, -14], [14, 8], [-6, 12], [-18, 6], [2, -2]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#5b3a29"/>`).join('')}`;
  }
  return `<path d="M-40 6 V30 Q0 42 40 30 V6Z" fill="#f3d6b8"/><ellipse cy="6" rx="40" ry="12" fill="#ff9fc0"/>
    <path d="M-40 6 q6 14 12 0 q6 14 12 0 q6 14 12 0 q6 14 12 0 q6 14 12 0 q6 14 12 0 q4 10 8 0" fill="#ff9fc0"/><circle cy="-8" r="9" fill="#e8324f"/><path d="M0 -16 q4 -10 10 -12" stroke="#36b87a" stroke-width="3" fill="none"/>`;
}

// Coins: generic, marked 1 or 2.
export function coin(v) {
  const r = v === 2 ? 30 : 24;
  return `<circle r="${r}" fill="${v === 2 ? '#e6e9f5' : '#ffc531'}" stroke="${v === 2 ? '#a9b0cc' : '#d99a12'}" stroke-width="5"/>
    ${v === 2 ? '<circle r="20" fill="#ffd166" stroke="#d99a12" stroke-width="3"/>' : ''}
    <text y="${v === 2 ? 9 : 8}" text-anchor="middle" font-size="${v === 2 ? 26 : 24}" font-weight="800" fill="#7a4a00" font-family="Rubik, sans-serif">${v}</text>`;
}

// ---------- Scenes ----------
export function bedroom(w = 1200, h = 720) {
  // Wall and floor reach far past the frame, so any screen shape is filled.
  const flakes = Array.from({ length: 16 }, (_, i) => `<circle cx="${470 + (i * 53) % 260}" cy="${70 + (i * 37) % 150}" r="${2 + (i % 3)}" fill="#fff" opacity=".9"/>`).join('');
  const X0 = -700, W = w + 1400, fy = h - 220;
  return `<rect x="${X0}" y="-500" width="${W}" height="${h + 1000}" fill="#ffe1cf"/>
    <g><rect x="450" y="50" width="300" height="190" rx="16" fill="#9fd3ff"/><rect x="450" y="190" width="300" height="50" fill="#e9f5ff"/>${flakes}
      <rect x="450" y="50" width="300" height="190" rx="16" fill="none" stroke="#fff" stroke-width="14"/><path d="M600 50 V240" stroke="#fff" stroke-width="10"/></g>
    <rect x="${X0}" y="${fy}" width="${W}" height="720" fill="#e7b88b"/>
    ${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${X0} ${fy + 55 * i} H${X0 + W}" stroke="#d49e6c" stroke-width="3"/>`).join('')}
    <rect x="${X0}" y="${fy - 4}" width="${W}" height="10" fill="#f3d2b0"/>
    <path d="M90 ${h - 230} h1020 v-130 q0 -20 -20 -20 h-980 q-20 0 -20 20z" fill="#7d8cff"/>
    <path d="M90 ${h - 300} h1020 v70 h-1020z" fill="#6474ea"/>
    <path d="M90 ${h - 378} h1020" stroke="#a7b2ff" stroke-width="10" stroke-linecap="round"/>`;
}

export function closet(open = false) {
  const doors = open
    ? `<rect x="-90" y="-282" width="180" height="262" rx="8" fill="#5b3a29"/>
       <path d="M-80 -250 H80" stroke="#c9a27a" stroke-width="6" stroke-linecap="round"/>
       ${[-50, -10, 30].map((x, i) => `<path d="M${x} -250 v8 l-22 18 h44 l-22 -18" fill="none" stroke="#e8e0d8" stroke-width="4"/><rect x="${x - 20}" y="-224" width="40" height="${70 + i * 18}" rx="6" fill="${['#ff8f3f', '#7a5cff', '#36b87a'][i]}"/>`).join('')}
       <path d="M-90 -282 L-130 -270 V-30 L-90 -20Z" fill="#e8a66b"/><path d="M90 -282 L130 -270 V-30 L90 -20Z" fill="#cf8c52"/>`
    : `<rect x="-90" y="-282" width="88" height="262" rx="8" fill="#eaaa70"/><rect x="2" y="-282" width="88" height="262" rx="8" fill="#e09a5c"/>
       <rect x="-76" y="-266" width="60" height="100" rx="8" fill="none" stroke="#c9844a" stroke-width="5"/><rect x="16" y="-266" width="60" height="100" rx="8" fill="none" stroke="#bd7a40" stroke-width="5"/>
       <rect x="-76" y="-146" width="60" height="110" rx="8" fill="none" stroke="#c9844a" stroke-width="5"/><rect x="16" y="-146" width="60" height="110" rx="8" fill="none" stroke="#bd7a40" stroke-width="5"/>
       <circle cx="-12" cy="-150" r="7" fill="#ffd166"/><circle cx="12" cy="-150" r="7" fill="#ffd166"/>`;
  return `<g><ellipse cx="0" cy="4" rx="112" ry="12" fill="#000" opacity=".12"/>
    <rect x="-100" y="-300" width="200" height="290" rx="14" fill="#c98b56"/>
    <rect x="-108" y="-318" width="216" height="26" rx="10" fill="#b5763f"/>
    <rect x="-90" y="-14" width="26" height="16" rx="4" fill="#9a5f2e"/><rect x="64" y="-14" width="26" height="16" rx="4" fill="#9a5f2e"/>
    ${doors}</g>`;
}

// A stack of folded shirts (n of them), drawn under the top one.
const SHIRT_COLORS = ['#59c3ff', '#ff7fb0', '#ffc531', '#36b87a', '#a98bff'];
export function shirtStack(n) {
  return Array.from({ length: n }, (_, i) => `<g transform="translate(${i % 2 ? 3 : -3} ${-i * 12}) scale(1 .92)">${ITEM_ART.shirt(SHIRT_COLORS[i % 5])}</g>`).join('');
}
export const shirtArt = i => `<g class="art">${ITEM_ART.shirt(SHIRT_COLORS[i % 5])}</g>`;

// Paris skyline with the tower, for the module map.
export function parisBackdrop(w = 1200, h = 720) {
  const houses = [[-380, 150], [-290, 180], [-200, 130], [-110, 170], [-20, 150], [60, 170], [150, 130], [235, 190], [330, 150], [860, 160], [950, 120], [1040, 180], [1130, 140], [1220, 170], [1310, 130], [1400, 160], [1490, 190]].map(([x, hh], i) =>
    `<rect x="${x}" y="${330 - hh}" width="84" height="${hh}" fill="${i % 2 ? '#c9d3ff' : '#b8c4fb'}"/><path d="M${x - 6} ${330 - hh} h96 l-12 -22 h-72z" fill="#7f8fd9"/>` +
    [0, 1, 2].map(r => [0, 1].map(c => `<rect x="${x + 16 + c * 34}" y="${330 - hh + 18 + r * 34}" width="18" height="22" rx="3" fill="#fff" opacity=".8"/>`).join('')).join('')).join('');
  return `<defs><linearGradient id="pSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0ff"/><stop offset="1" stop-color="#dff2ff"/></linearGradient></defs>
    <rect x="-700" y="-500" width="${w + 1400}" height="${h + 1000}" fill="url(#pSky)"/>
    <circle cx="1060" cy="90" r="46" fill="#ffe07a"/><circle cx="1060" cy="90" r="64" fill="#ffe07a" opacity=".25"/>
    <g opacity=".95">${tower(600, 330, 1)}</g>
    ${houses}
    <rect x="-700" y="330" width="${w + 1400}" height="${h + 500}" fill="#9ad98a"/>
    <path d="M-700 480 Q-300 420 0 470 Q300 400 600 470 T1200 450 Q1500 430 1900 470 V560 Q1500 540 1200 545 Q900 520 600 560 T0 560 Q-300 570 -700 550Z" fill="#5fb8f0"/>
    <path d="M60 500 Q300 450 560 505" stroke="#fff" stroke-width="5" fill="none" opacity=".5" stroke-linecap="round"/>`;
}

export function tower(x, y, k = 1) {
  return `<g transform="translate(${x} ${y}) scale(${k})">
    <path d="M-78 0 Q-30 -60 -14 -200 L-6 -290 H6 L14 -200 Q30 -60 78 0 H48 Q20 -50 0 -52 Q-20 -50 -48 0Z" fill="#a46a3b"/>
    <path d="M0 -290 H6 L14 -200 Q30 -60 78 0 H48 Q20 -50 0 -52Z" fill="#7d4e28" opacity=".5"/>
    <rect x="-42" y="-112" width="84" height="12" rx="3" fill="#7d4e28"/><rect x="-24" y="-206" width="48" height="10" rx="3" fill="#7d4e28"/>
    <path d="M0 -290 V-318" stroke="#7d4e28" stroke-width="5"/></g>`;
}

// ---------- Stop icons (centered, ~60 units) ----------
export const STOP_ICONS = {
  packing: `<rect x="-26" y="-18" width="52" height="40" rx="8" fill="#ff5a4e"/><path d="M-10 -18 v-8 q0 -6 6 -6 h8 q6 0 6 6 v8" fill="none" stroke="#5b5f7a" stroke-width="5"/><path d="M-8 -14 v32 M8 -14 v32" stroke="#c93c33" stroke-width="4"/>`,
  flight: `<path d="M-30 4 L30 -10 Q36 -10 34 -4 L-26 14Z" fill="#fff"/><path d="M-4 -2 L-16 -28 H-8 L10 -6Z M-6 10 L-12 28 H-4 L6 8Z" fill="#cfd8ff"/><path d="M-30 4 L-36 -10 H-30 L-22 2Z" fill="#ff5a4e"/>`,
  arriving: `<rect x="-24" y="-28" width="48" height="56" rx="6" fill="#fff"/><path d="M-14 -14 H14 M-14 -2 H14 M-14 10 H6" stroke="#8e5bd9" stroke-width="5" stroke-linecap="round"/>`,
  bakery: `<path d="M-30 8 Q-26 -22 0 -24 Q26 -22 30 8 Q0 20 -30 8Z" fill="#f0a54a"/><path d="M-14 -20 Q-10 0 -16 12 M0 -24 V14 M14 -20 Q10 0 16 12" stroke="#c97a22" stroke-width="4" fill="none"/>`,
  museum: `<rect x="-28" y="-24" width="56" height="44" rx="4" fill="#ffd166"/><rect x="-20" y="-16" width="40" height="28" fill="#5fb8f0"/><circle cx="-8" cy="-6" r="5" fill="#ffe07a"/><path d="M-20 12 L-4 -2 L6 6 L12 0 L20 12Z" fill="#36b87a"/>`,
  tower: `<path d="M-20 26 Q-8 8 -4 -16 L-2 -30 H2 L4 -16 Q8 8 20 26 H12 Q6 12 0 12 Q-6 12 -12 26Z" fill="#a46a3b"/><rect x="-11" y="-2" width="22" height="5" fill="#7d4e28"/>`,
  letter: `<rect x="-28" y="-18" width="56" height="38" rx="5" fill="#fff"/><path d="M-28 -16 L0 6 L28 -16" fill="none" stroke="#3d7bff" stroke-width="4" stroke-linejoin="round"/><rect x="12" y="-14" width="12" height="14" fill="#ff5a4e"/>`,
  // Space
  fuel: `<g transform="rotate(20)"><path d="M-12 14 Q-16 -14 0 -34 Q16 -14 12 14Z" fill="#fff" stroke="#c4cdea" stroke-width="2"/><path d="M-8 -20 Q0 -36 8 -20Z" fill="#ff5a4e"/><circle cy="-6" r="5.5" fill="#3d7bff"/><path d="M-12 2 L-22 18 L-11 14Z M12 2 L22 18 L11 14Z" fill="#ff5a4e"/><path d="M-7 15 Q0 38 7 15Z" fill="#ffb000"/></g>`,
  solar: `<circle r="17" fill="#f0c878"/><path d="M-16 5 Q0 11 16 5" stroke="#d9a44e" stroke-width="4" fill="none"/><path d="M-15 -8 Q-34 8 -28 12 Q-18 18 8 6 Q34 -6 29 -13 Q26 -17 14 -11" fill="none" stroke="#b98d4a" stroke-width="5" stroke-linecap="round"/>`,
  walk: `<circle cy="-8" r="19" fill="#fff" stroke="#c4cdea" stroke-width="2.5"/><rect x="-13" y="-18" width="26" height="19" rx="9.5" fill="#27407f"/><path d="M-8 -13 q3 -3 8 -3" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M-20 28 Q-18 10 0 10 Q18 10 20 28Z" fill="#fff" stroke="#c4cdea" stroke-width="2.5"/><rect x="-7" y="16" width="14" height="8" rx="2" fill="#ff5a4e"/>`,
  stories: `<path d="M0 -14 Q-14 -24 -30 -18 V18 Q-14 12 0 22 Q14 12 30 18 V-18 Q14 -24 0 -14Z" fill="#fff" stroke="#3d7bff" stroke-width="4" stroke-linejoin="round"/><path d="M0 -14 V20" stroke="#3d7bff" stroke-width="4"/><path d="M-22 -8 h12 M-22 1 h12" stroke="#b8c0e6" stroke-width="3.5" stroke-linecap="round"/><path d="${starPath(15, -1, 9, 4)}" fill="#ffc531"/>`,
  rover: `<rect x="-24" y="-4" width="48" height="13" rx="5" fill="#ffb000"/><path d="M8 -4 V-18 H20" stroke="#8b93b8" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-20 -4 V-12" stroke="#8b93b8" stroke-width="4"/><path d="M-32 -20 Q-20 -6 -8 -20Z" fill="#e6e9f5" stroke="#8b93b8" stroke-width="2.5"/>${[-18, 0, 18].map(x => `<circle cx="${x}" cy="15" r="8.5" fill="#3a3d55"/><circle cx="${x}" cy="15" r="3" fill="#b8c0e6"/>`).join('')}`,
  planet: `<circle r="22" fill="#c77dff"/><path d="M-20 -8 Q0 -16 20 -9 M-21 6 Q0 -2 21 7" stroke="#e7c6ff" stroke-width="5" fill="none"/><path d="M8 24 L26 4 L33 11 L15 30 L6 32Z" fill="#ffc531"/><path d="M8 24 L15 30 L6 32Z" fill="#3a3d55"/>`,
};

export function lock() {
  return `<g><rect x="-14" y="-4" width="28" height="22" rx="5" fill="#8b93b8"/><path d="M-8 -4 v-6 q0 -9 8 -9 q8 0 8 9 v6" fill="none" stroke="#8b93b8" stroke-width="5"/></g>`;
}

export function starPath(cx, cy, R, r) {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R;
    d += (i ? 'L' : 'M') + (cx + q * Math.cos(a)).toFixed(1) + ' ' + (cy + q * Math.sin(a)).toFixed(1);
  }
  return d + 'Z';
}

export function sticker(stopId, size = 120) {
  const g = id('stk');
  return `<svg viewBox="-60 -60 120 120" width="${size}" height="${size}" aria-hidden="true">
    <defs><radialGradient id="${g}" cx=".35" cy=".3"><stop offset="0" stop-color="#fff7d6"/><stop offset="1" stop-color="#ffd166"/></radialGradient></defs>
    <circle r="56" fill="#fff"/><circle r="48" fill="url(#${g})"/>
    <g transform="scale(1.25)">${STOP_ICONS[stopId] || ''}</g></svg>`;
}
