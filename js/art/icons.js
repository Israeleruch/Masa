// Small pictures for fact cards and answer choices. Each is centered at (0,0), about 120 units wide.
import { avatar, tower, pastry, starPath } from './draw.js';

const cloud = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><circle cx="-18" cy="4" r="16" fill="#fff"/><circle cx="2" cy="-6" r="20" fill="#fff"/><circle cx="22" cy="4" r="15" fill="#fff"/><rect x="-34" y="4" width="70" height="16" rx="8" fill="#fff"/></g>`;
const plane = (x, y, k = 1, rot = -8) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})"><path d="M-46 4 L40 -12 Q50 -12 48 -4 L-38 18Z" fill="#fff" stroke="#cfd8ff" stroke-width="2"/><path d="M-6 0 L-22 -32 H-12 L12 -6Z M-8 12 L-16 34 H-6 L8 10Z" fill="#cfd8ff"/><path d="M-46 4 L-54 -14 H-46 L-34 2Z" fill="#ff5a4e"/></g>`;
const person = (look, hat) => `<g transform="translate(0 52) scale(.5)">${avatar(look, 'smile')}${hat}</g>`;
const bg = (c, r = 22) => `<rect x="-60" y="-60" width="120" height="120" rx="${r}" fill="${c}"/>`;

export const ICONS = {
  flagFR: () => `<path d="M-46 -50 V56" stroke="#8b93b8" stroke-width="5"/><rect x="-44" y="-48" width="96" height="64" fill="#fff"/><rect x="-44" y="-48" width="32" height="64" fill="#0055a4"/><rect x="20" y="-48" width="32" height="64" fill="#ef4135"/><rect x="-44" y="-48" width="96" height="64" fill="none" stroke="#d7dcf2" stroke-width="2"/>`,
  flagIL: () => `<path d="M-46 -50 V56" stroke="#8b93b8" stroke-width="5"/><rect x="-44" y="-48" width="96" height="64" fill="#fff" stroke="#e1e5f2" stroke-width="2"/><rect x="-44" y="-42" width="96" height="9" fill="#0038b8"/><rect x="-44" y="1" width="96" height="9" fill="#0038b8"/>
    <path d="M4 -28 L16 -7 H-8Z M4 -2 L16 -21 H-8Z" fill="none" stroke="#0038b8" stroke-width="3"/>`,
  flagUS: () => `<path d="M-46 -50 V56" stroke="#8b93b8" stroke-width="5"/><rect x="-44" y="-48" width="96" height="64" fill="#fff"/>${[0, 2, 4, 6].map(i => `<rect x="-44" y="${-48 + i * 9.2}" width="96" height="9.2" fill="#d22f3d"/>`).join('')}<rect x="-44" y="-48" width="40" height="34" fill="#2b3f8f"/>${[0, 1, 2].map(r => [0, 1, 2].map(c => `<circle cx="${-36 + c * 12}" cy="${-40 + r * 10}" r="2" fill="#fff"/>`).join('')).join('')}`,
  sky: () => `${bg('#9fd7ff')}${cloud(-18, 26, 1)}${cloud(30, 34, .8)}${plane(4, -20, .8)}`,
  sea: () => `${bg('#3d7bff')}<path d="M-60 -30 q15 -10 30 0 t30 0 t30 0 t30 0" stroke="#bfe6ff" stroke-width="5" fill="none"/>
    <g transform="translate(0 18)"><ellipse rx="26" ry="14" fill="#ffc531"/><path d="M22 0 L42 -14 V14Z" fill="#ffc531"/><circle cx="-12" cy="-3" r="3.5" fill="#16204a"/></g>`,
  road: () => `${bg('#9ad98a')}<rect x="-60" y="0" width="120" height="44" fill="#6b7080"/><path d="M-60 22 H60" stroke="#fff" stroke-width="4" stroke-dasharray="12 10"/>
    <g transform="translate(0 -6)"><rect x="-34" y="-18" width="68" height="24" rx="8" fill="#ff5a4e"/><rect x="-20" y="-34" width="40" height="20" rx="6" fill="#ff5a4e"/><rect x="-14" y="-30" width="28" height="12" rx="3" fill="#bfe6ff"/><circle cx="-20" cy="8" r="8" fill="#2a2a3a"/><circle cx="20" cy="8" r="8" fill="#2a2a3a"/></g>`,
  bridge: () => `${bg('#cfeaff')}<rect x="-60" y="10" width="120" height="50" fill="#5fb8f0"/><path d="M-60 10 H60" stroke="#c9b08a" stroke-width="10"/><path d="M-50 10 Q-25 -24 0 10 Q25 -24 50 10" fill="none" stroke="#c9b08a" stroke-width="10"/>`,
  mountains: () => `${bg('#cfeaff')}<path d="M-60 50 L-20 -30 L10 20 L30 -10 L60 50Z" fill="#8b93b8"/><path d="M-20 -30 L-30 -10 L-10 -12Z" fill="#fff"/>`,
  moon: () => `${bg('#1d2f6b')}<path d="M10 -40 A42 42 0 1 0 10 40 A32 32 0 1 1 10 -40Z" fill="#ffe14d"/>`,
  sun: () => `${bg('#cfeaff')}<circle r="24" fill="#ffc531"/>${Array.from({ length: 8 }, (_, i) => `<path d="M0 -32 V-44" stroke="#ffc531" stroke-width="6" stroke-linecap="round" transform="rotate(${i * 45})"/>`).join('')}`,
  star: () => `${bg('#1d2f6b')}<path d="${starPath(0, 2, 36, 15)}" fill="#ffe14d" stroke="#ffe14d" stroke-width="6" stroke-linejoin="round"/>`,
  croissantMoon: () => `${bg('#1d2f6b')}<path d="M34 -40 A40 40 0 1 0 34 40 A30 30 0 1 1 34 -40Z" fill="#ffe14d" transform="translate(-34 -6) scale(.7)"/><g transform="translate(16 16) scale(.6)">${pastry('croissant')}</g>`,
  baguette: () => `${bg('#ffe9c9')}<g transform="scale(.8)">${pastry('baguette')}</g>`,
  pyramid: () => `${bg('#cfeaff')}<rect x="-60" y="34" width="120" height="26" fill="#d6ccc0"/><path d="M0 -40 L44 34 H-44Z" fill="#9fd3ff" stroke="#fff" stroke-width="3"/>
    <path d="M0 -40 V34 M-22 -3 H22 M-33 16 H33 M-11 -21 L22 34 M11 -21 L-22 34" stroke="#fff" stroke-width="2" opacity=".8"/>`,
  tower: () => `${bg('#cfeaff')}${tower(0, 56, 0.34)}`,
  envelope: () => `${bg('#ffe9c9')}<rect x="-42" y="-28" width="84" height="56" rx="6" fill="#fff"/><path d="M-42 -26 L0 6 L42 -26" fill="none" stroke="#3d7bff" stroke-width="4"/><rect x="20" y="-22" width="16" height="20" fill="#ff5a4e"/><path d="M23 -19 h10 v14 h-10z" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="2 2"/>`,
  mail: () => `${bg('#e6f0ff')}${person({ skin: 2, hairColor: 0, hair: 'bob', dress: 5 }, `<rect x="-34" y="-174" width="68" height="18" rx="7" fill="#2756c4"/><rect x="-34" y="-162" width="86" height="8" rx="4" fill="#2756c4"/><rect x="18" y="-80" width="44" height="40" rx="6" fill="#c4683b"/><rect x="26" y="-74" width="26" height="16" fill="#fff"/>`)}`,
  baker: () => `${bg('#fff4e0')}${person({ skin: 0, hairColor: 3, hair: 'bob', dress: 1 }, `<path d="M-26 -160 Q-34 -186 -14 -190 Q-10 -206 6 -200 Q20 -212 28 -192 Q42 -186 30 -160Z" fill="#fff" stroke="#e1e5f2" stroke-width="2"/>`)}`,
  pilot: () => `${bg('#cfeaff')}${person({ skin: 3, hairColor: 1, hair: 'pony', dress: 5 }, `<rect x="-36" y="-176" width="72" height="20" rx="8" fill="#16204a"/><rect x="-40" y="-160" width="80" height="8" rx="4" fill="#16204a"/><circle cy="-166" r="6" fill="#ffd166"/>`)}`,
  iron: () => `${bg('#e6e9f5')}<path d="M-22 -36 h44 l14 24 -14 24 h-44 l-14 -24z" fill="#9aa3bf"/><circle r="12" fill="#e6e9f5"/><rect x="-6" y="14" width="12" height="40" fill="#7f88a6"/>
    <path d="M-6 22 h12 M-6 30 h12 M-6 38 h12 M-6 46 h12" stroke="#5b6690" stroke-width="2"/>`,
  wood: () => `${bg('#e9f5e0')}<rect x="-46" y="-18" width="92" height="40" rx="20" fill="#a0693a"/><ellipse cx="46" cy="2" rx="12" ry="20" fill="#e3b87d"/><ellipse cx="46" cy="2" rx="6" ry="11" fill="none" stroke="#a0693a" stroke-width="2"/>`,
  chocolate: () => `${bg('#fff0e6')}<rect x="-40" y="-30" width="80" height="60" rx="6" fill="#6b3a22"/>${[0, 1].map(r => [0, 1, 2].map(c => `<rect x="${-34 + c * 24}" y="${-24 + r * 26}" width="20" height="22" rx="3" fill="#7d4a2c"/>`).join('')).join('')}`,
  night: () => `${bg('#1d2f6b')}${tower(0, 56, 0.34).replace(/#a46a3b/g, '#e8b04a')}${[[-30, -30], [32, -20], [-24, 10], [26, 24], [0, -44]].map(([x, y]) => `<path d="${starPath(x, y, 7, 3)}" fill="#ffe14d"/>`).join('')}`,
  noonHome: () => `${bg('#9fd7ff')}<circle cx="0" cy="-34" r="16" fill="#ffc531"/><path d="M-60 40 H60 V60 H-60Z" fill="#9ad98a"/><g transform="translate(0 40)"><rect x="-26" y="-34" width="52" height="34" fill="#ffd166"/><path d="M-34 -32 L0 -58 L34 -32Z" fill="#ff5a4e"/><rect x="-7" y="-18" width="14" height="18" fill="#a0693a"/></g>`,
  eveningParis: () => `<defs><linearGradient id="evg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b4fb8"/><stop offset="1" stop-color="#ff9a62"/></linearGradient></defs><rect x="-60" y="-60" width="120" height="120" rx="22" fill="url(#evg)"/><circle cx="-26" cy="30" r="16" fill="#ffd166"/><path d="M-60 40 H60 V60 H-60Z" fill="#5b6690"/>${tower(16, 42, 0.3)}`,
  evening: () => `<defs><linearGradient id="evg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b4fb8"/><stop offset="1" stop-color="#ff9a62"/></linearGradient></defs><rect x="-60" y="-60" width="120" height="120" rx="22" fill="url(#evg2)"/><circle cx="0" cy="34" r="22" fill="#ffd166"/><path d="M-60 40 H60 V60 H-60Z" fill="#5b6690"/>`,
  noon: () => `${bg('#9fd7ff')}<circle cx="0" cy="-20" r="24" fill="#ffc531"/>${Array.from({ length: 8 }, (_, i) => `<path d="M0 -50 V-58" stroke="#ffc531" stroke-width="5" stroke-linecap="round" transform="rotate(${i * 45} 0 -20)"/>`).join('')}<path d="M-60 34 Q0 20 60 34 V60 H-60Z" fill="#9ad98a"/>`,
  morning: () => `${bg('#cfeaff')}<circle cx="0" cy="10" r="22" fill="#ffc531"/><path d="M-60 34 Q0 14 60 34 V60 H-60Z" fill="#9ad98a"/>`,
  rain: () => `${bg('#b8c4e0')}${cloud(0, -12, 1.2)}${[-24, -4, 16, 34].map(x => `<path d="M${x} 16 l-6 18" stroke="#3d7bff" stroke-width="5" stroke-linecap="round"/>`).join('')}`,
  tall: () => `${bg('#cfeaff')}<rect x="-14" y="-50" width="28" height="104" fill="#8b93b8"/>${[0, 1, 2, 3, 4].map(r => `<rect x="-8" y="${-42 + r * 18}" width="16" height="10" fill="#fff"/>`).join('')}<path d="M-60 54 H60" stroke="#9ad98a" stroke-width="8"/>`,
  short: () => `${bg('#cfeaff')}<rect x="-36" y="20" width="72" height="34" fill="#8b93b8"/><path d="M-40 20 h80 l-8 -12 h-64z" fill="#7f8fd9"/><path d="M-60 54 H60" stroke="#9ad98a" stroke-width="8"/>`,
  round: () => `${bg('#cfeaff')}<circle cy="14" r="38" fill="#8b93b8"/><circle cx="-12" cy="4" r="6" fill="#fff"/><circle cx="12" cy="20" r="6" fill="#fff"/><path d="M-60 54 H60" stroke="#9ad98a" stroke-width="8"/>`,
  seine: () => `${bg('#cfeaff')}<rect x="-60" y="14" width="120" height="46" fill="#5fb8f0"/><path d="M-40 14 Q-20 -12 0 14 Q20 -12 40 14" fill="none" stroke="#c9b08a" stroke-width="8"/>${tower(34, 14, 0.18)}`,
};

export const icon = (k, size = 120) => `<svg viewBox="-60 -60 120 120" width="${size}" height="${size}" aria-hidden="true">${ICONS[k]()}</svg>`;
