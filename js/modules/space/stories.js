// Space, game 4: Stories. Main skill: reading comprehension.
// One four-page story, then questions in words. She can go back to the story whenever she likes,
// and after a mistake the app opens the page that has the answer. The pictures never show an answer.
import { avatar, DEFAULT_LOOK } from '../../art/draw.js';
import { night, moonGround, rubi, astro, planet, stars } from '../../art/space.js';
import { $, esc, anim, wait } from '../../core/ui.js';
import { sfx, line } from '../../core/audio.js';
import { lineText, STORY_NAME } from '../../core/he.js';
import { level, shuffle, upNext, passed } from '../../core/level.js';
import { get } from '../../core/store.js';
import { shell } from '../../core/game.js';
import { STORIES } from './stories-text.js';

const T = { title: 'סִפּוּרֵי חָלָל', toStory: 'לַסִּפּוּר', toQuestion: 'לַשְּׁאֵלָה' };
const NEXT = `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>`;
const PREV = `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>`;
const BOOK = `<svg width="34" height="30" viewBox="0 0 34 30" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" aria-hidden="true"><path d="M17 6 Q9 1 2 4 V25 Q9 22 17 27 Q25 22 32 25 V4 Q25 1 17 6Z M17 6 V27"/></svg>`;

const at = (x, y, k, s) => `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
const garden = () => `${night(60, 13)}<path d="M-700 520 Q0 470 600 520 T1900 500 V1300 H-700Z" fill="#2f6b52"/><path d="M-700 610 Q200 570 900 610 T1900 600 V1300 H-700Z" fill="#275a46"/>
  ${[[-420, 150], [-260, 190], [1240, 170], [1400, 140]].map(([x, h]) => `<g transform="translate(${x} 520)"><rect y="${-h}" width="120" height="${h}" fill="#3a4a8f"/><path d="M-10 ${-h} h140 l-20 -36 h-100z" fill="#2b3873"/><rect x="24" y="${-h + 30}" width="26" height="30" fill="#ffe07a"/><rect x="70" y="${-h + 30}" width="26" height="30" fill="#ffe07a"/></g>`).join('')}`;
const flowers = (y) => [120, 210, 340, 700, 930, 1080].map((x, i) => `<g transform="translate(${x} ${y + (i % 3) * 22})"><path d="M0 0 V-34" stroke="#6fcf6a" stroke-width="5"/>${[0, 72, 144, 216, 288].map(a => `<circle cx="0" cy="-12" r="8" fill="${['#ff9fc0', '#ffd23f', '#c9b0ff'][i % 3]}" transform="translate(0 -40) rotate(${a})"/>`).join('')}<circle cy="-40" r="7" fill="#fff"/></g>`).join('');
const cabin = `<rect x="-700" y="-500" width="2600" height="1800" fill="#5a6cb0"/><rect x="-700" y="560" width="2600" height="700" fill="#46558f"/><path d="M-700 560 H1900" stroke="#7d8ed2" stroke-width="12"/>
  ${[-300, 40, 1090, 1430].map(x => `<rect x="${x}" y="90" width="130" height="380" rx="24" fill="#6679c2"/><circle cx="${x + 65}" cy="140" r="10" fill="#ffd23f"/><path d="M${x + 30} 190 h70 M${x + 30} 220 h70" stroke="#8b9be0" stroke-width="8" stroke-linecap="round"/>`).join('')}`;
const porthole = (x, y, r, inner) => `<g transform="translate(${x} ${y})"><defs><clipPath id="ph${x}${r}"><circle r="${r}"/></clipPath></defs><circle r="${r + 22}" fill="#a9b8f0"/><g clip-path="url(#ph${x}${r})"><rect x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" fill="#101a4a"/>${stars(26, -r, -r, 2 * r, 2 * r, 9)}${inner}</g><circle r="${r}" fill="none" stroke="#7d8ed2" stroke-width="8"/></g>`;

// One picture per page. Each sets the scene without giving away what the questions ask about.
const SCENES = {
  sleep: [
    me => cabin + porthole(600, 290, 150, at(60, 60, 1, planet('earth', 70))) + at(330, 690, 1.35, avatar(me)),
    me => cabin + porthole(600, 330, 230, at(-90, 90, 1, planet('saturn', 56)) + at(110, -80, 1, planet('mars', 30))),
    me => cabin + porthole(880, 280, 120, at(20, 30, 1, planet('neptune', 50))) + at(480, 690, 1.7, rubi()),
    me => `${night(110, 3)}<g transform="translate(600 360) rotate(-8)"><path d="M-330 -10 L-420 -120 L-250 -80Z M-330 10 L-420 120 L-250 80Z" fill="#ff5a4e"/><rect x="-330" y="-110" width="600" height="220" rx="110" fill="#f3f6ff"/><path d="M-320 40 Q0 100 262 40 Q240 110 160 110 H-220 Q-310 110 -320 40Z" fill="#c4cdea"/>${[-180, -40, 100].map((x, i) => `<circle cx="${x}" cy="-16" r="42" fill="#8fa3d8"/><circle cx="${x}" cy="-16" r="33" fill="${i === 1 ? '#ffe9a0' : '#1b2550'}"/>`).join('')}</g><g transform="translate(1000 120)">${planet('earth', 60)}</g>`,
  ],
  prints: [
    me => night(80, 5) + at(930, 170, 1, planet('earth', 90)) + moonGround(500) + at(420, 690, 1.35, astro(me)) + at(660, 690, 1.35, rubi()),
    me => night(80, 6) + moonGround(430, '#b9bfd3') + `<path d="M760 460 Q860 280 960 330 Q1060 260 1180 470Z" fill="#9aa1bb"/>` + at(360, 700, 1.7, rubi()) + at(640, 700, 1.6, astro(me)),
    me => night(80, 8) + `<path d="M-700 480 Q-200 200 260 420 T900 330 T1900 440 V1300 H-700Z" fill="#a9afc6"/>` + moonGround(520) + at(690, 610, .7, astro(me)) + at(560, 616, .7, rubi()),
    me => night(80, 9) + at(210, 170, 1, planet('earth', 70)) + moonGround(560) + at(480, 760, 2, astro(me, 'cheer')) + at(790, 760, 2, rubi('cheer')),
  ],
  star: [
    me => garden() + flowers(650) + at(430, 910, 2, avatar(me)) + at(760, 890, 2, rubi()) + `<path d="M-700 712 Q-200 690 300 712 T1300 706 T1900 712 V1300 H-700Z" fill="#1f4d3a"/>`,
    me => garden() + `<g transform="translate(880 600)"><path d="M-130 0 L-90 -260 H90 L130 0" stroke="#e2522f" stroke-width="14" fill="none" stroke-linejoin="round"/><path d="M-46 -258 L-52 -80 M10 -258 L4 -80" stroke="#e6e9f5" stroke-width="5"/><rect x="-66" y="-84" width="84" height="14" rx="6" fill="#ffd23f"/></g>` + at(330, 700, 1.4, avatar(me, 'cheer')) + at(560, 700, 1.4, rubi()),
    me => garden() + `<path d="M470 560 L1010 520 L1010 690 Z" fill="#fff2b8" opacity=".35"/><ellipse cx="1010" cy="606" rx="60" ry="86" fill="#fff2b8" opacity=".4"/>` + flowers(640) + at(410, 700, 1.35, avatar(me)) + `<g transform="translate(456 598) rotate(-4)"><rect x="-22" y="-10" width="44" height="20" rx="6" fill="#ffd23f"/><rect x="16" y="-14" width="14" height="28" rx="4" fill="#fff"/></g>` + at(200, 700, 1.35, rubi()),
    me => night(110, 13) + `<path d="M-700 640 Q200 600 900 640 T1900 630 V1300 H-700Z" fill="#275a46"/>` + at(440, 760, 2.1, avatar(me, 'cheer')) + at(780, 760, 2.1, rubi('cheer')),
  ],
  birthday: [
    me => `<rect x="-700" y="-500" width="2600" height="1800" fill="#ffe1cf"/><rect x="-700" y="560" width="2600" height="700" fill="#e7b88b"/><rect x="560" y="80" width="420" height="320" rx="18" fill="#1d2f6b"/>${stars(26, 575, 95, 390, 290, 12)}<rect x="560" y="80" width="420" height="320" rx="18" fill="none" stroke="#fff" stroke-width="16"/><path d="M770 80 V400" stroke="#fff" stroke-width="10"/><rect x="-60" y="360" width="250" height="14" rx="6" fill="#c98b56"/>${[['#ff5a4e', 90], ['#3d7bff', 110], ['#ffd23f', 80], ['#36b87a', 100]].map(([c, h], i) => `<rect x="${-30 + i * 34}" y="${360 - h}" width="28" height="${h}" rx="4" fill="${c}"/>`).join('')}` + at(390, 690, 1.6, avatar(me)),
    me => `<rect x="-700" y="-500" width="2600" height="1800" fill="#cfe3ff"/><rect x="-700" y="600" width="2600" height="700" fill="#a9c4ef"/>` + at(480, 740, 2.1, avatar(me)) + `<circle cx="640" cy="330" r="14" fill="#fff"/><circle cx="690" cy="280" r="22" fill="#fff"/><g fill="#fff"><circle cx="800" cy="190" r="76"/><circle cx="900" cy="150" r="90"/><circle cx="1000" cy="200" r="74"/><rect x="760" y="190" width="290" height="86" rx="43"/></g><text x="900" y="232" text-anchor="middle" font-size="130" font-weight="800" fill="#3d7bff" font-family="Rubik">?</text>`,
    me => `<rect x="-700" y="-500" width="2600" height="1800" fill="#ffe1cf"/><rect x="-700" y="600" width="2600" height="700" fill="#e7b88b"/><rect x="70" y="70" width="330" height="300" rx="18" fill="#1d2f6b"/>${stars(20, 85, 85, 300, 270, 21)}<rect x="70" y="70" width="330" height="300" rx="18" fill="none" stroke="#fff" stroke-width="16"/><path d="M235 70 V370" stroke="#fff" stroke-width="10"/>` + at(850, 720, 1.9, avatar(me, 'cheer'))
      + `<path d="M250 690 V520 M690 690 V520" stroke="#a96d3c" stroke-width="22"/><rect x="200" y="500" width="540" height="26" rx="10" fill="#c98b56"/><path d="M430 500 L442 452 H498 L510 500Z" fill="#8b93b8"/><rect x="290" y="190" width="360" height="266" rx="20" fill="#e6e9f5"/><rect x="308" y="208" width="324" height="214" rx="8" fill="#141f57"/>${stars(16, 318, 216, 304, 196, 4)}<path d="M388 366 Q440 270 520 282" stroke="#ffe14d" stroke-width="7" stroke-dasharray="3 15" stroke-linecap="round" fill="none"/>` + at(362, 376, 1, planet('earth', 27)) + at(566, 276, 1, planet('mars', 36)) + `<rect x="370" y="484" width="200" height="18" rx="7" fill="#fff"/><path d="M386 493 H554" stroke="#c4cdea" stroke-width="5" stroke-dasharray="12 6"/>`,
    me => `${night(60, 19)}${['#ff5a4e', '#ffd23f', '#5fe3c0', '#c77dff', '#ff9fc0', '#5b8cff'].map((c, i) => `<g transform="translate(${170 + i * 172} ${250 + (i % 2) * 90})"><path d="M0 60 Q${i % 2 ? 22 : -22} 150 0 250" stroke="#fff" stroke-width="4" fill="none" opacity=".7"/><ellipse rx="58" ry="70" fill="${c}"/><path d="M-9 80 L0 66 L9 80Z" fill="${c}"/><ellipse cx="-18" cy="-24" rx="12" ry="20" fill="#fff" opacity=".45"/></g>`).join('')}${Array.from({ length: 60 }, (_, i) => `<rect x="-6" y="-10" width="13" height="20" rx="3" fill="${['#ff5a4e', '#ffd23f', '#5fe3c0', '#ff9fc0'][i % 4]}" transform="translate(${(i * 173 + i * i * 29) % 1400 - 100} ${(i * 97 + i * i * 53) % 720}) rotate(${i * 40})"/>`).join('')}`,
  ],
};

export function pickQuestions(story, lv) {
  const all = story.qs.filter(q => !q.why), why = shuffle(story.qs.filter(q => q.why));
  const out = lv === 1 ? shuffle(all).slice(0, 3) : lv === 2 ? shuffle(all).slice(0, 4) : [...shuffle(all).slice(0, 3), why[0]];
  return out.sort((a, b) => story.qs.indexOf(a) - story.qs.indexOf(b));      // in the order of the story
}

export function play(host, { onDone, onExit }) {
  const lv = level('space/stories'), me = get().profile.look || DEFAULT_LOOK, name = get().profile.name || STORY_NAME;
  const story = STORIES[upNext('space/stories', STORIES.length)[0]], qs = pickQuestions(story, lv);
  const fill = s => s.replaceAll('{n}', name), words = s => fill(s).split(' ');
  const g = shell(host, { title: fill(story.title), rounds: story.pages.length + qs.length, onExit, stageClass: 'dark', layers: ['pic'] });
  const { L, crd, stage } = g;
  stage.insertAdjacentHTML('beforeend', `<button class="turn next" aria-label="הַלְאָה">${NEXT}</button><button class="turn prev" aria-label="אָחוֹרָה">${PREV}</button>
    <button class="pillbtn he tostory" hidden>${BOOK}<span>${esc(T.toStory)}</span></button><button class="pillbtn he toq" hidden>${esc(T.toQuestion)}</button><div class="answers" hidden></div>`);
  const nextB = $('.turn.next', stage), prevB = $('.turn.prev', stage), toStory = $('.tostory', stage), toQ = $('.toq', stage), box = $('.answers', stage);
  let page = 0, qi = -1, misses = 0, busy = false, order = [], wrong = new Set();

  function showPage(i) {
    page = i;
    crd.set(words(story.pages[i][lv - 1]));
    L('pic').innerHTML = SCENES[story.id][i](me); anim(L('pic'), 'in');
    prevB.hidden = i === 0; nextB.hidden = qi >= 0 && i === story.pages.length - 1;
    toQ.hidden = qi < 0; toStory.hidden = true; box.hidden = true;
    if (qi < 0) g.dots(i);
  }
  nextB.addEventListener('click', () => {
    sfx.pop();
    if (page < story.pages.length - 1) return showPage(page + 1);
    ask(0);
  });
  prevB.addEventListener('click', () => { if (page > 0) { sfx.pop(); showPage(page - 1); } });
  toStory.addEventListener('click', () => { if (!busy) { sfx.pop(); showPage(0); } });
  toQ.addEventListener('click', () => { sfx.pop(); showQuestion(); });

  function ask(i) {
    qi = i; misses = 0; busy = false; wrong = new Set(); order = shuffle([0, 1, 2]);
    g.dots(story.pages.length + i);
    showQuestion();
  }
  function showQuestion() {
    const q = qs[qi];
    crd.set(words(q.q));
    if (misses) crd.unlockAudio();
    L('pic').innerHTML = night(90, 21);
    nextB.hidden = prevB.hidden = toQ.hidden = true; toStory.hidden = false; box.hidden = false;
    box.innerHTML = order.map(k => `<button class="answer he ${wrong.has(k) ? 'was' : ''}" data-k="${k}">${esc(fill(q.opts[k]))}</button>`).join('');
  }
  box.addEventListener('click', async e => {
    const b = e.target.closest('.answer'); if (!b || busy) return;
    busy = true;
    const k = +b.dataset.k;
    if (k === 0) {
      b.classList.add('right');
      await g.win(story.pages.length + qi, 'space/stories', misses, { x: 600, y: 360 });
      if (g.gone()) return;
      if (qi + 1 < qs.length) return ask(qi + 1);
      passed('space/stories');
      return g.finish('stories', lineText('storiesDone'), onDone, 'space');
    }
    misses++; wrong.add(k); anim(b, 'wob'); g.miss();
    await wait(1500);
    if (g.gone()) return;
    busy = false;
    showPage(qs[qi].page); crd.unlockAudio();         // back to the page that has the answer
    g.say(lineText('lookBack'), true, 2600); line('lookBack');
  });

  line('storiesIntro');
  showPage(0);
}
