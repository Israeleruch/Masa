// Everything drawn for the space module: planets, astronauts, Rubi the robot, the rocket and the rover.
// Same light as the rest of the app: from the upper left.
import { SKINS, HAIR_COLORS, DEFAULT_LOOK, shade, starPath } from './draw.js';
import { esc } from '../core/ui.js';

let uid = 0;
const id = p => `${p}${++uid}`;

// ---------- Skies ----------
export function stars(n = 70, x0 = -700, y0 = -500, w = 2600, h = 1700, seed = 7) {
  let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: n }, (_, i) => {
    const x = (x0 + r() * w).toFixed(0), y = (y0 + r() * h).toFixed(0);
    return i % 9 === 0 ? `<path d="${starPath(+x, +y, 8, 3)}" fill="#ffe9a8"/>` : `<circle cx="${x}" cy="${y}" r="${(1.4 + r() * 2.2).toFixed(1)}" fill="#fff" opacity="${(0.5 + r() * 0.5).toFixed(2)}"/>`;
  }).join('');
}
export function night(n = 70, seed = 7) {
  const g = id('ns');
  return `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#101a4a"/><stop offset="1" stop-color="#2c3f8f"/></linearGradient></defs>
    <rect x="-700" y="-500" width="2600" height="1800" fill="url(#${g})"/>${stars(n, -700, -500, 2600, 1700, seed)}`;
}
// The ground of the moon, from height y down.
export function moonGround(y = 520, c = '#c9cede') {
  const d = shade(c, -0.14), l = shade(c, 0.3);
  return `<path d="M-700 ${y + 20} Q-400 ${y - 26} -60 ${y + 6} T560 ${y} T1180 ${y + 8} T1900 ${y - 6} V1300 H-700Z" fill="${c}"/>
    ${[[-240, 70, 70], [140, 60, 44], [430, 130, 66], [860, 70, 52], [1090, 140, 78], [1420, 80, 60]].map(([x, dy, r]) => `<g transform="translate(${x} ${y + dy})"><ellipse rx="${r}" ry="${r * 0.28}" fill="${d}"/><path d="M${-r} 0 A${r} ${r * 0.28} 0 0 0 ${r} 0" fill="none" stroke="${l}" stroke-width="5" opacity=".7"/></g>`).join('')}`;
}

// ---------- Planets ----------
export const PLANETS = {
  mercury: { r: 17, c: '#a3a7b3' }, venus: { r: 27, c: '#f7d25c' }, earth: { r: 29, c: '#3d86f5' }, mars: { r: 22, c: '#e2522f' },
  jupiter: { r: 92, c: '#dfae7c' }, saturn: { r: 66, c: '#ecca86' }, uranus: { r: 44, c: '#b4eadb' }, neptune: { r: 50, c: '#2a50d8' },
};
export const PLANET_ORDER = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];

// One planet centered at (0,0). r: how big to draw it.
export function planet(k, r = PLANETS[k].r) {
  const c = PLANETS[k].c, cl = id('pc');
  const u = v => (v * r).toFixed(1);
  const deco = {
    mercury: [[-.4, -.2, .22], [.3, .3, .26], [.1, -.55, .15], [-.3, .5, .16]].map(([x, y, q]) => `<circle cx="${u(x)}" cy="${u(y)}" r="${u(q)}" fill="#83879a"/>`).join(''),
    venus: `<path d="M${u(-1)} ${u(-.3)} Q0 ${u(-.65)} ${u(1)} ${u(-.25)} M${u(-1)} ${u(.35)} Q0 ${u(.05)} ${u(1)} ${u(.45)}" stroke="#fbe7a0" stroke-width="${u(.2)}" fill="none"/>`,
    earth: `<path d="M${u(-.75)} ${u(-.5)} Q${u(-.2)} ${u(-.95)} ${u(.1)} ${u(-.5)} Q${u(0)} ${u(-.1)} ${u(-.35)} ${u(0)} Q${u(-.5)} ${u(-.1)} ${u(-.75)} ${u(-.5)}Z M${u(.25)} ${u(-.1)} Q${u(.8)} ${u(-.3)} ${u(.8)} ${u(.2)} Q${u(.6)} ${u(.75)} ${u(.35)} ${u(.5)} Q${u(.15)} ${u(.2)} ${u(.25)} ${u(-.1)}Z M${u(-.5)} ${u(.4)} q${u(.3)} ${u(-.1)} ${u(.25)} ${u(.3)} q${u(-.2)} ${u(.15)} ${u(-.25)} ${u(-.3)}Z" fill="#4cbf6b"/><ellipse cy="${u(-.98)}" rx="${u(.5)}" ry="${u(.16)}" fill="#fff"/>`,
    mars: `<path d="M${u(-.9)} ${u(.1)} Q${u(-.2)} ${u(-.25)} ${u(.5)} ${u(.15)} Q${u(0)} ${u(.45)} ${u(-.9)} ${u(.1)}Z" fill="#b63c20"/><circle cx="${u(.35)}" cy="${u(-.45)}" r="${u(.17)}" fill="#c4452a"/><ellipse cy="${u(-.98)}" rx="${u(.36)}" ry="${u(.13)}" fill="#fff"/>`,
    jupiter: `${[[-.72, .16, '#c58a57'], [-.34, .2, '#f3dcbc'], [.02, .2, '#b97745'], [.42, .16, '#f3dcbc'], [.74, .16, '#c58a57']].map(([y, h, f]) => `<rect x="${u(-1)}" y="${u(y - h / 2)}" width="${u(2)}" height="${u(h)}" fill="${f}"/>`).join('')}<ellipse cx="${u(.32)}" cy="${u(.3)}" rx="${u(.25)}" ry="${u(.15)}" fill="#d8402a" stroke="#f7e6cf" stroke-width="${u(.04)}"/>`,
    saturn: `${[[-.5, .16], [0, .14], [.45, .16]].map(([y, h]) => `<rect x="${u(-1)}" y="${u(y)}" width="${u(2)}" height="${u(h)}" fill="#d9b067"/>`).join('')}`,
    uranus: `<path d="M${u(-.2)} ${u(-1)} Q${u(.15)} 0 ${u(-.2)} ${u(1)}" stroke="#d8f7ee" stroke-width="${u(.2)}" fill="none"/>`,
    neptune: `<path d="M${u(-1)} ${u(-.35)} Q0 ${u(-.1)} ${u(1)} ${u(-.4)} M${u(-1)} ${u(.45)} Q0 ${u(.7)} ${u(1)} ${u(.4)}" stroke="#5f82f5" stroke-width="${u(.13)}" fill="none"/><ellipse cx="${u(-.25)}" cy="${u(.12)}" rx="${u(.24)}" ry="${u(.12)}" fill="#1c3796"/>`,
  }[k];
  const ringB = `<path d="M${u(-1.75)} 0 A${u(1.75)} ${u(.5)} 0 0 1 ${u(1.75)} 0" fill="none" stroke="#c49a5b" stroke-width="${u(.26)}"/>`;
  const ringF = `<path d="M${u(-1.75)} 0 A${u(1.75)} ${u(.5)} 0 0 0 ${u(1.75)} 0" fill="none" stroke="#e8c88f" stroke-width="${u(.26)}"/><path d="M${u(-1.75)} 0 A${u(1.75)} ${u(.5)} 0 0 0 ${u(1.75)} 0" fill="none" stroke="#b98d4a" stroke-width="${u(.04)}"/>`;
  const body = `<defs><clipPath id="${cl}"><circle r="${r}"/></clipPath></defs><circle r="${r}" fill="${c}"/><g clip-path="url(#${cl})">${deco}

      <circle cx="${u(-.45)}" cy="${u(-.45)}" r="${u(1.5)}" fill="none" stroke="#0a1440" stroke-width="${u(.5)}" opacity=".2"/>
      <circle cx="${u(-.42)}" cy="${u(-.46)}" r="${u(.22)}" fill="#fff" opacity=".3"/></g>`;
  return k === 'saturn' ? `<g transform="rotate(-14)">${ringB}${body}${ringF}</g>` : body;
}

// Her own planet. p: { size, color, extra, ring, png }. R: radius of a middle-sized one.
export const MY_COLORS = ['#ff7fb0', '#c77dff', '#5b8cff', '#4fd3c4', '#6fcf6a', '#ffd23f', '#ff9a4d', '#e9ecf7'];
export const MY_RINGS = ['#ffd98a', '#ff7fb0', '#c77dff', '#5b8cff', '#4fd3c4', '#6fcf6a', '#ff7a59', '#ffffff'];
export const MY_SIZES = [0.7, 1, 1.3];
export const MY_EXTRAS = ['none', 'rings', 'moon', 'moons'];
export function myPlanet(p, R = 100) {
  const r = R * MY_SIZES[p.size], cl = id('mp'), c = MY_COLORS[p.color], rc = MY_RINGS[p.ring ?? 0], u = v => (v * r).toFixed(1);
  const ring = f => `<path d="M${u(-1.7)} 0 A${u(1.7)} ${u(.45)} 0 0 ${f ? 0 : 1} ${u(1.7)} 0" fill="none" stroke="${f ? rc : shade(rc, -0.22)}" stroke-width="${u(.2)}"/>`;
  const moon = (x, y, q) => `<circle cx="${u(x)}" cy="${u(y)}" r="${u(q)}" fill="#d5d9e8"/><circle cx="${u(x - q * .2)}" cy="${u(y + q * .2)}" r="${u(q * .3)}" fill="#b0b6cc"/>`;
  return `<g>${p.extra === 'rings' ? `<g transform="rotate(-12)">${ring(0)}</g>` : ''}
    <defs><clipPath id="${cl}"><circle r="${r}"/></clipPath></defs><circle r="${r}" fill="${c}"/>
    <g clip-path="url(#${cl})">${p.png ? `<image href="${p.png}" x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}"/>` : ''}
      <circle cx="${u(-.45)}" cy="${u(-.45)}" r="${u(1.5)}" fill="none" stroke="#0a1440" stroke-width="${u(.45)}" opacity=".14"/></g>
    ${p.extra === 'rings' ? `<g transform="rotate(-12)">${ring(1)}</g>` : ''}
    ${p.extra === 'moon' || p.extra === 'moons' ? moon(1.3, -.75, .2) : ''}${p.extra === 'moons' ? moon(-1.35, .6, .14) : ''}</g>`;
}

// The planet's name in a white pill: typed letters, or her handwriting.
export function nameTag(v, x, y, k = 1) {
  return `<g class="ntag" transform="translate(${x} ${y}) scale(${k})"><rect x="-110" y="-36" width="220" height="64" rx="32" fill="#fff"/>${v.name
    ? `<text class="he" y="9" text-anchor="middle" direction="rtl" font-size="38" font-weight="700" fill="#16204a">${esc(v.name)}</text>`
    : `<image href="${v.nameInk}" x="-100" y="-30" width="200" height="52" preserveAspectRatio="xMidYMid meet"/>`}</g>`;
}
export function fitTag(root) {
  root.querySelectorAll('.ntag').forEach(t => {
    const txt = t.querySelector('text'); if (!txt) return;
    const w = Math.max(90, txt.getBBox().width + 52), r = t.querySelector('rect');
    r.setAttribute('width', w); r.setAttribute('x', -w / 2);
  });
}

export const sun = r => `<circle r="${r * 1.22}" fill="#ffd23f" opacity=".18"/><circle r="${r * 1.1}" fill="#ffd23f" opacity=".3"/><circle r="${r}" fill="#ffc531"/><circle cx="${-r * .3}" cy="${-r * .3}" r="${r * .55}" fill="#ffe07a" opacity=".5"/>`;
export const moonBall = r => `<circle r="${r}" fill="#c9cede"/><circle cx="${-r * .3}" cy="${-r * .2}" r="${r * .25}" fill="#a9afc6"/><circle cx="${r * .35}" cy="${r * .3}" r="${r * .3}" fill="#a9afc6"/><circle cx="${r * .2}" cy="${-r * .5}" r="${r * .15}" fill="#a9afc6"/>`;

// ---------- Astronauts ----------
// A face inside a helmet, centered at (0,0), about 80 wide. The crew all look a little different.
export function helmet(look = DEFAULT_LOOK, mood = 'smile') {
  const skin = SKINS[look.skin] ?? SKINS[0], hc = HAIR_COLORS[look.hairColor] ?? HAIR_COLORS[1];
  const mouth = mood === 'cheer' ? `<path d="M-8 13 Q0 24 8 13Z" fill="#7a2f2f"/>`
    : mood === 'sleep' ? `<circle cy="15" r="3" fill="#7a3b2f"/>` : `<path d="M-7 13 Q0 19 7 13" fill="none" stroke="#7a3b2f" stroke-width="3" stroke-linecap="round"/>`;
  const eyes = mood === 'sleep' ? `<path d="M-15 1 q4 4 8 0 M7 1 q4 4 8 0" stroke="#2a1d1d" stroke-width="2.6" fill="none" stroke-linecap="round"/>`
    : `<ellipse cx="-11" cy="0" rx="3.6" ry="4.6" fill="#2a1d1d"/><ellipse cx="11" cy="0" rx="3.6" ry="4.6" fill="#2a1d1d"/><circle cx="-9.8" cy="-1.8" r="1.4" fill="#fff"/><circle cx="12.2" cy="-1.8" r="1.4" fill="#fff"/>`;
  return `<circle r="42" fill="#fff"/><path d="M12 -40 A42 42 0 0 1 12 40 A50 50 0 0 0 12 -40Z" fill="#c4cdea"/>
    <circle r="33" fill="#cfe3ff"/><circle cy="3" r="27" fill="${skin}"/>
    <path d="M-27 1 Q-28 -28 0 -28 Q28 -28 27 1 Q14 -16 0 -13 Q-14 -16 -27 1Z" fill="${hc}"/>${eyes}
    <circle cx="-17" cy="10" r="4.6" fill="#ff8a8a" opacity=".45"/><circle cx="17" cy="10" r="4.6" fill="#ff8a8a" opacity=".45"/>${mouth}
    <circle r="33" fill="none" stroke="#8fa3d8" stroke-width="4"/><path d="M-24 -13 A28 28 0 0 1 -10 -26" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".85"/>`;
}
// Whole astronaut, feet at (0,0), about 190 tall. pose: stand, wave, float.
export function astro(look = DEFAULT_LOOK, mood = 'smile', pose = 'stand', accent = '#ff5a4e') {
  const w = '#fff', s = '#d3daf0';
  const arm = (x, up) => up ? `<path d="M${x} -86 Q${x * 2.1} -100 ${x * 2.4} -132" stroke="${x < 0 ? w : s}" stroke-width="20" stroke-linecap="round" fill="none"/><circle cx="${x * 2.42}" cy="-138" r="11" fill="${accent}"/>`
    : `<path d="M${x} -86 Q${x * 1.9} -70 ${x * 1.75} -44" stroke="${x < 0 ? w : s}" stroke-width="20" stroke-linecap="round" fill="none"/><circle cx="${x * 1.75}" cy="-38" r="11" fill="${accent}"/>`;
  const legs = pose === 'float'
    ? `<path d="M-13 -36 L-22 -10" stroke="${w}" stroke-width="22" stroke-linecap="round"/><path d="M13 -36 L26 -14" stroke="${s}" stroke-width="22" stroke-linecap="round"/><path d="M-34 -2 h18 M20 -4 h18" stroke="#8b93b8" stroke-width="11" stroke-linecap="round"/>`
    : `<rect x="-25" y="-42" width="22" height="36" rx="9" fill="${w}"/><rect x="3" y="-42" width="22" height="36" rx="9" fill="${s}"/><rect x="-29" y="-12" width="27" height="13" rx="6" fill="#8b93b8"/><rect x="2" y="-12" width="27" height="13" rx="6" fill="#767ea6"/>`;
  return `<g class="astro">${pose === 'float' ? '' : '<ellipse cy="2" rx="38" ry="7" fill="#000" opacity=".15"/>'}
    <rect x="-34" y="-98" width="68" height="58" rx="14" fill="#a9b3d6"/>${legs}
    <path d="M-29 -92 Q0 -102 29 -92 L32 -36 Q0 -26 -32 -36Z" fill="${w}"/><path d="M8 -98 Q22 -96 29 -92 L32 -36 Q20 -31 10 -30Z" fill="${s}"/>
    ${arm(-25, pose === 'wave' || mood === 'cheer')}${arm(25, mood === 'cheer')}
    <rect x="-15" y="-74" width="30" height="19" rx="5" fill="#e6ebfa" stroke="#b8c0e6" stroke-width="2"/><circle cx="-7" cy="-64" r="3.4" fill="${accent}"/><circle cx="3" cy="-64" r="3.4" fill="#36b87a"/><rect x="8" y="-69" width="4" height="9" fill="#3d7bff"/>
    <g transform="translate(0 -132) scale(1.06)">${helmet(look, mood)}</g></g>`;
}
export const CREW = [[1, 0, '#ff5a4e'], [3, 1, '#3d7bff'], [0, 4, '#36b87a'], [2, 0, '#ffb000'], [4, 0, '#c77dff'], [0, 3, '#19b3a6'], [2, 1, '#ff7fb0'], [1, 2, '#3d7bff'], [3, 0, '#36b87a'], [0, 1, '#ff5a4e']]
  .map(([skin, hairColor, accent]) => ({ look: { skin, hairColor }, accent }));

// Rubi the robot, feet at (0,0), about 160 tall. mood: smile, cheer, worry.
export function rubi(mood = 'smile') {
  const eyes = mood === 'cheer' ? `<path d="M-22 -112 q7 -9 14 0 M8 -112 q7 -9 14 0" stroke="#7df3ff" stroke-width="5" fill="none" stroke-linecap="round"/>`
    : `<circle cx="-14" cy="-114" r="${mood === 'worry' ? 8.5 : 7}" fill="#7df3ff"/><circle cx="14" cy="-114" r="${mood === 'worry' ? 8.5 : 7}" fill="#7df3ff"/>`;
  const mouth = mood === 'worry' ? `<path d="M-8 -96 q8 -6 16 0" stroke="#7df3ff" stroke-width="4" fill="none" stroke-linecap="round"/>` : `<path d="M-9 -99 q9 8 18 0" stroke="#7df3ff" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  const arm = (x, up) => up ? `<path d="M${x} -66 Q${x * 1.7} -76 ${x * 1.75} -104" stroke="#5c8fe0" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="${x * 1.75}" cy="-108" r="9" fill="#ffb000"/>`
    : `<path d="M${x} -66 Q${x * 1.6} -56 ${x * 1.45} -36" stroke="#5c8fe0" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="${x * 1.45}" cy="-32" r="9" fill="#ffb000"/>`;
  return `<g class="rubi"><ellipse cy="2" rx="38" ry="7" fill="#000" opacity=".15"/>
    <path d="M0 -140 V-156" stroke="#5c8fe0" stroke-width="5"/><circle cy="-160" r="7" fill="#ff5a4e"/>
    <rect x="-20" y="-28" width="14" height="24" rx="5" fill="#5c8fe0"/><rect x="6" y="-28" width="14" height="24" rx="5" fill="#4676c4"/><rect x="-26" y="-10" width="24" height="12" rx="6" fill="#3a4c80"/><rect x="2" y="-10" width="24" height="12" rx="6" fill="#2e3d68"/>
    ${arm(-28, mood === 'cheer')}${arm(28, mood === 'cheer')}
    <rect x="-30" y="-80" width="60" height="56" rx="16" fill="#7fb0ff"/><path d="M8 -80 H14 Q30 -80 30 -64 V-40 Q30 -24 14 -24 H8Z" fill="#5c8fe0"/>
    <path d="M0 -42 C-14 -52 -8 -64 0 -57 C8 -64 14 -52 0 -42Z" fill="#ff5a7a"/>
    <rect x="-40" y="-142" width="80" height="60" rx="22" fill="#a9ccff"/><path d="M16 -142 H18 Q40 -142 40 -120 V-104 Q40 -82 18 -82 H16Z" fill="#7fb0ff"/>
    <rect x="-31" y="-132" width="62" height="42" rx="16" fill="#1d2f6b"/>${eyes}${mouth}
    <rect x="-47" y="-122" width="8" height="20" rx="4" fill="#5c8fe0"/><rect x="39" y="-122" width="8" height="20" rx="4" fill="#4676c4"/></g>`;
}

// ---------- Machines ----------
// Rocket with its engines at (0,0), about 330 tall.
export function rocket(fire = false) {
  return `<g class="rocket">${fire ? `<g class="flame"><path d="M-34 0 Q-30 90 0 150 Q30 90 34 0Z" fill="#ff7a2f"/><path d="M-20 0 Q-16 60 0 100 Q16 60 20 0Z" fill="#ffd23f"/></g>` : ''}
    <path d="M-46 -80 L-88 6 L-44 -14Z" fill="#ff5a4e"/><path d="M46 -80 L88 6 L44 -14Z" fill="#c93c33"/>
    <rect x="-32" y="-16" width="64" height="18" rx="6" fill="#5b6690"/>
    <path d="M-50 -14 Q-62 -210 0 -330 Q62 -210 50 -14Z" fill="#fff"/><path d="M0 -330 Q62 -210 50 -14 H16 Q34 -200 0 -330Z" fill="#c4cdea"/>
    <path d="M-34 -244 Q-20 -294 0 -330 Q20 -294 34 -244Z" fill="#ff5a4e"/><path d="M0 -330 Q20 -294 34 -244 H12 Q10 -290 0 -330Z" fill="#c93c33"/>
    <circle cy="-180" r="25" fill="#ffd23f"/><circle cy="-180" r="18" fill="#3d7bff"/><path d="M-10 -186 A13 13 0 0 1 -2 -193" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M-52 -96 Q0 -84 52 -96 L52 -72 Q0 -60 -52 -72Z" fill="#3d7bff"/></g>`;
}
// The rover, wheels on (0,0), about 100 wide, facing right.
export function rover(k = 1) {
  return `<g class="roverart" transform="scale(${k})"><ellipse cy="2" rx="54" ry="6" fill="#000" opacity=".18"/>
    <path d="M-34 -36 V-66" stroke="#8b93b8" stroke-width="5"/><path d="M-56 -84 Q-34 -54 -12 -84Z" fill="#fff" stroke="#8b93b8" stroke-width="3"/><path d="M-34 -72 V-88" stroke="#8b93b8" stroke-width="3"/><circle cx="-34" cy="-90" r="4" fill="#ff5a4e"/>
    <path d="M26 -36 V-72" stroke="#8b93b8" stroke-width="6"/><rect x="12" y="-88" width="36" height="22" rx="7" fill="#e6e9f5" stroke="#8b93b8" stroke-width="3"/><circle cx="40" cy="-77" r="6" fill="#16204a"/>
    <rect x="-50" y="-44" width="100" height="22" rx="9" fill="#ffb000"/><path d="M-50 -33 h100 v2 q0 9 -9 9 h-82 q-9 0 -9 -9z" fill="#d98d00"/>
    <path d="M-34 -24 L-34 -14 M0 -24 V-14 M34 -24 V-14" stroke="#5b6690" stroke-width="6"/>
    ${[-34, 0, 34].map(x => `<circle cx="${x}" cy="-13" r="14" fill="#3a3d55"/><circle cx="${x}" cy="-13" r="5" fill="#b8c0e6"/><path d="M${x} -26 v5 M${x} -5 v5 M${x - 13} -13 h5 M${x + 8} -13 h5" stroke="#6b7090" stroke-width="3"/>`).join('')}</g>`;
}
// Things to put on a planet; the bottom is at (0,0), about 70 tall.
export const ITEMS = {
  flag: `<path d="M-14 0 V-70" stroke="#e6e9f5" stroke-width="6" stroke-linecap="round"/><path d="M-12 -70 L34 -56 L-12 -40Z" fill="#ff5a4e"/><path d="M-12 -55 L34 -56 L-12 -40Z" fill="#c93c33" opacity=".5"/>`,
  ship: `<g transform="scale(.22)">${rocket()}</g>`,
  robot: `<g transform="scale(.44)">${rubi()}</g>`,
  astro: `<g transform="scale(.4)">${astro(CREW[2].look, 'smile', 'stand', CREW[2].accent)}</g>`,
};

// ---------- The map ----------
export function spaceBackdrop() {
  return `${night(110, 11)}
    <g transform="translate(60 900)"><circle r="380" fill="#3d86f5"/><circle r="400" fill="none" stroke="#9fd0ff" stroke-width="16" opacity=".35"/>
      <path d="M-150 -330 Q-40 -372 60 -330 Q90 -270 10 -230 Q-90 -210 -150 -330Z M150 -260 Q260 -260 320 -150 Q250 -90 180 -140Z" fill="#4cbf6b"/></g>
    <g transform="translate(1290 720)">${moonBall(230)}</g>
    <g transform="translate(600 120)">${planet('saturn', 40)}</g><g transform="translate(860 90)">${planet('mars', 24)}</g>`;
}
