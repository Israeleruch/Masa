// Paris, game 3: Arriving. Main skill: reading fluency in a connected story.
// Supporting skill: sequencing. New words: תַּיֶּרֶת, סִיּוּר, אֲרִיזוֹת.
// A quiet reader: no games while reading; one light question at the end.
import { avatar, DEFAULT_LOOK, tower, bag, item, pastry } from '../../art/draw.js';
import { $, $$, anim, wait } from '../../core/ui.js';
import { sfx, line } from '../../core/audio.js';
import { level, record, shuffle } from '../../core/level.js';
import { get } from '../../core/store.js';
import { shell, bare } from '../../core/game.js';

// {S} = the child's name, or "you"; {P} = "she", or "you". Present tense reads the same for both.
// Words in [brackets] are known words shown without niqqud at level 3.
const PAGES = [
  ['{S} נוֹחֶתֶת בְּפָּרִיז.', 'עַכְשָׁו {P} תַּיֶּרֶת!', 'בַּחוּץ קַר, וְיוֹרֵד [שֶׁלֶג] קַל.'],
  ['בַּמָּלוֹן {P} פּוֹרֶקֶת אֶת הָאֲרִיזוֹת.', 'הַכּוֹבַע וְהַצָּעִיף יוֹצְאִים מֵהַתִּיק.', 'עַכְשָׁו אֶפְשָׁר לָצֵאת לְסִיּוּר!'],
  ['{S} הוֹלֶכֶת לְיַד הַנָּהָר.', 'עַל [הַמַּיִם] שָׁטָה סִירָה קְטַנָּה.', 'הַסִּיּוּר מַתְחִיל!'],
  ['פִּתְאוֹם {P} רוֹאָה מִגְדָּל גָּבוֹהַּ.', 'זֶה מִגְדַּל אַיְפֶל!', 'הוּא גָּבוֹהַּ יוֹתֵר מִכָּל [הַבָּתִים].'],
  ['בְּסוֹף הַסִּיּוּר {P} אוֹכֶלֶת קְרוּאָסוֹן כָּשֵׁר.', 'הוּא חַם וְטָעִים.', 'מָחָר {P} הוֹלֶכֶת לַמַּאֲפִיָּה!'],
];
const ORDER_Q = ['גְּעִי', 'בַּתְּמוּנוֹת', 'לְפִי', 'הַסֵּדֶר.'];
const TITLE = 'מַגִּיעִים';
const NEXT = `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>`;
const PREV = `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>`;

const flakes = (n, x0, x1, y0, y1) => Array.from({ length: n }, (_, i) => `<circle cx="${x0 + ((i * 97) % (x1 - x0))}" cy="${y0 + ((i * 61) % (y1 - y0))}" r="${3 + (i % 3)}" fill="#fff" opacity=".9"/>`).join('');
const houses = (y, k = 1) => [[-300, 140], [-200, 110], [-100, 160], [0, 120], [90, 150], [180, 100], [930, 130], [1020, 160], [1110, 110], [1200, 150], [1290, 120], [1380, 140]]
  .map(([x, h], i) => `<g transform="translate(${x} ${y})"><rect y="${-h * k}" width="86" height="${h * k}" fill="${i % 2 ? '#c9d3ff' : '#b8c4fb'}"/><path d="M-6 ${-h * k} h98 l-12 -20 h-74z" fill="#7f8fd9"/>${[0, 1].map(c => `<rect x="${16 + c * 34}" y="${-h * k + 18}" width="18" height="22" rx="3" fill="#fff" opacity=".8"/>`).join('')}</g>`).join('');

// One picture per page. Each shows the scene, never the exact word the page asks her to read.
const SCENES = [
  look => `<rect x="-700" y="-500" width="2600" height="1800" fill="#b9e3ff"/>${flakes(40, -200, 1400, 20, 520)}
    ${houses(560, 0.9)}<rect x="-700" y="560" width="2600" height="700" fill="#e9f5ff"/><rect x="200" y="600" width="800" height="40" rx="8" fill="#8b93b8"/>
    ${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${240 + i * 130}" y="616" width="60" height="8" fill="#fff"/>`).join('')}
    <g transform="translate(600 360) rotate(12) scale(2.4)"><path d="M-46 4 L40 -12 Q50 -12 48 -4 L-38 18Z" fill="#fff"/><path d="M-6 0 L-22 -32 H-12 L12 -6Z M-8 12 L-16 34 H-6 L8 10Z" fill="#cfd8ff"/><path d="M-46 4 L-54 -14 H-46 L-34 2Z" fill="#ff5a4e"/>${[-20, -8, 4, 16, 28].map(x => `<circle cx="${x}" cy="0" r="2.2" fill="#5b8cff"/>`).join('')}</g>`,
  look => `<rect x="-700" y="-500" width="2600" height="1800" fill="#ffe1cf"/><rect x="-700" y="520" width="2600" height="700" fill="#e7b88b"/>
    <rect x="80" y="80" width="260" height="190" rx="16" fill="#9fd3ff" stroke="#fff" stroke-width="14"/>${tower(210, 262, 0.5)}
    <path d="M700 520 h420 v-150 q0-20-20-20 h-380 q-20 0-20 20z" fill="#ffb3c7"/><rect x="700" y="300" width="420" height="60" rx="20" fill="#fff"/>
    <g transform="translate(470 620)">${bag({ type: 'suitcase', color: 'blue', size: 'big' })}</g>
    <g transform="translate(410 380) rotate(-18)">${item('hat')}</g><g transform="translate(530 370) rotate(14)">${item('scarf')}</g>
    <g transform="translate(250 640) scale(1.3)">${avatar(look, 'cheer')}</g>`,
  look => `<rect x="-700" y="-500" width="2600" height="1800" fill="#cfeaff"/>${houses(380, 1)}<rect x="-700" y="380" width="2600" height="900" fill="#9ad98a"/>
    <path d="M-700 470 Q300 430 1900 480 V620 Q300 600 -700 640Z" fill="#5fb8f0"/>
    <path d="M300 470 Q600 300 900 470" fill="none" stroke="#c9b08a" stroke-width="34"/><path d="M380 470 V560 M820 470 V560" stroke="#c9b08a" stroke-width="30"/>
    <g transform="translate(980 560)"><path d="M-70 0 H70 L50 26 H-50Z" fill="#ff5a4e"/><rect x="-14" y="-40" width="6" height="40" fill="#5b3a29"/><path d="M-8 -40 L30 -16 H-8Z" fill="#fff"/></g>
    <g transform="translate(170 700) scale(1.2)">${avatar(look, 'smile')}</g>${[60, 1100].map(x => `<g transform="translate(${x} 440)"><rect x="-6" width="12" height="60" fill="#8a5a3b"/><circle cy="-10" r="40" fill="#36b87a"/></g>`).join('')}`,
  look => `<rect x="-700" y="-500" width="2600" height="1800" fill="#cfeaff"/><circle cx="1050" cy="110" r="50" fill="#ffe07a"/>${houses(560, 0.8)}
    <rect x="-700" y="560" width="2600" height="700" fill="#9ad98a"/>${tower(600, 600, 1.8)}
    <g transform="translate(860 700) scale(1.2)">${avatar(look, 'cheer')}</g>`,
  look => `<rect x="-700" y="-500" width="2600" height="1800" fill="#ffe9c9"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => `<path d="M${-100 + i * 120} 40 h120 v70 q-60 30 -120 0z" fill="${i % 2 ? '#fff' : '#ff5a4e'}"/>`).join('')}
    <rect x="-700" y="560" width="2600" height="700" fill="#d9a273"/>
    <g transform="translate(420 700) scale(1.3)">${avatar(look, 'smile')}</g>
    <rect x="560" y="470" width="360" height="24" rx="10" fill="#fff"/><rect x="720" y="494" width="24" height="170" fill="#8a5a3b"/>
    <ellipse cx="740" cy="462" rx="110" ry="20" fill="#f3f5ff"/>
    <g transform="translate(740 430) scale(1.2)">${pastry('croissant')}</g>
    <path d="M720 380 q-8 -26 6 -44 M760 380 q-8 -26 6 -44" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/>`,
];

export function play(host, { onDone, onExit }) {
  const lv = level('reading'), look = get().profile.look || DEFAULT_LOOK, name = get().profile.name;
  const S = name || 'אַתְּ', P = name ? 'הִיא' : 'אַתְּ';
  const g = shell(host, { title: TITLE, rounds: PAGES.length + 1, onExit, layers: ['pic', 'thumbs'] });
  const { L, crd, stage } = g;
  stage.insertAdjacentHTML('beforeend', `<button class="turn next" aria-label="הַלְאָה">${NEXT}</button><button class="turn prev" aria-label="אָחוֹרָה">${PREV}</button>`);
  const nextB = $('.turn.next', stage), prevB = $('.turn.prev', stage);

  const words = s => s.replace('{S}', S).replace('{P}', P).replace(/\[([^\]]+)\]/g, (m, w) => (lv >= 3 ? bare(w) : w)).split(' ');
  let page = 0;

  function show() {
    const sents = PAGES[page].slice(0, lv);
    const ws = [];
    sents.forEach((s, i) => { if (i) ws.push('\n'); ws.push(...words(s)); });
    crd.set(ws);
    L('pic').innerHTML = SCENES[page](look);
    g.dots(page);
    prevB.hidden = page === 0;
  }
  nextB.addEventListener('click', () => {
    sfx.pop();
    if (page < PAGES.length - 1) { page++; show(); anim(L('pic'), 'in'); return; }
    order();
  });
  prevB.addEventListener('click', () => { if (page > 0) { page--; show(); } });

  // Put three moments of the story in order.
  function order() {
    nextB.hidden = true; prevB.hidden = true;
    g.dots(PAGES.length);
    crd.set(ORDER_Q);
    L('pic').innerHTML = `<rect x="-700" y="-500" width="2600" height="1800" fill="#f4f6ff"/>`;
    const picks = [0, 3, 4];
    const pos = shuffle([0, 1, 2]);
    const X = [960, 600, 240];   // right to left, the way she reads
    L('thumbs').innerHTML = picks.map((p, i) => `
      <g class="thumb" data-p="${p}" transform="translate(${X[pos[i]]} 360)">
        <rect x="-170" y="-130" width="340" height="260" rx="22" fill="#fff"/>
        <svg x="-156" y="-116" width="312" height="232" viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice"><defs><clipPath id="tc${p}"><rect width="1200" height="720" rx="60"/></clipPath></defs><g clip-path="url(#tc${p})">${SCENES[p](look)}</g></svg>
        <g class="badge"></g>
      </g>`).join('');
    let next = 0, misses = 0;
    $$('.thumb', L('thumbs')).forEach(t => t.addEventListener('click', async () => {
      if (t.classList.contains('ok')) return;
      if (+t.dataset.p === picks[next]) {
        t.classList.add('ok'); sfx.pop(); next++;
        $('.badge', t).innerHTML = `<circle cx="140" cy="-100" r="34" fill="#36b87a"/><text class="he" x="140" y="-88" text-anchor="middle" font-size="40" font-weight="800" fill="#fff">${next}</text>`;
        if (next === picks.length) {
          await g.win(PAGES.length, 'reading', misses, { x: 600, y: 360 });
          g.finish('arriving', 'הַסִּיּוּר הָרִאשׁוֹן!', onDone);
        }
      } else {
        misses++; anim(t, 'wob'); g.miss();
      }
    }));
  }

  line('arrivingIntro');
  show();
}
