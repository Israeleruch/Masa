// Hebrew text with full niqqud. Every phrase the app shows to the child lives here,
// stored as ready-made forms, so code never glues prefixes onto words by itself.

export const UI = {
  appName: 'מַסָּע',
  whereTo: 'לְאָן נוֹסְעִים?',
  paris: 'פָּרִיז',
  done: 'סִיַּמְתִּי',
  retry: 'בּוֹאִי נְנַסֶּה שׁוּב',
  countAgain: 'בּוֹאִי נִסְפֹּר שׁוּב',
  needIt: 'אֶת זֶה צָרִיךְ! קַר שָׁם.',
  sticker: 'קִבַּלְתְּ מַדְבֵּקָה!',
  next: 'הַלְאָה',
  again: 'עוֹד פַּעַם',
  soon: 'בְּקָרוֹב',
  howYouLook: 'אֵיךְ אַתְּ נִרְאֵית?',
  ready: 'מוּכָנָה!',
};

export const PRAISE = ['כָּל הַכָּבוֹד!', 'יוֹפִי!', 'מְצֻיָּן!', 'אַלּוּפָה!', 'נֶהְדָּר!'];

// Lines a parent can record, by section. Until a recording exists, the device voice reads the text.
// The instructions she must read herself, and the story pages, are never recorded: reading comes first.
const G = 'כללי', PK = 'אורזים', FL = 'טיסה', AR = 'מגיעים', BK = 'המאפייה', MU = 'המוזיאון', TW = 'מגדל אייפל', LT = 'מכתב לאמא';
export const LINES = [
  { sec: G, key: 'welcome', text: 'שָׁלוֹם! מוּכָנָה לְטִיּוּל?' },
  { sec: G, key: 'pretty', text: 'אֵיזֶה יֹפִי!' },
  { sec: G, key: 'parisIntro', text: 'טָסִים לְפָּרִיז!' },
  { sec: G, key: 'praise0', text: PRAISE[0] },
  { sec: G, key: 'praise1', text: PRAISE[1] },
  { sec: G, key: 'praise2', text: PRAISE[2] },
  { sec: G, key: 'praise3', text: PRAISE[3] },
  { sec: G, key: 'praise4', text: PRAISE[4] },
  { sec: G, key: 'retry', text: UI.retry },
  { sec: G, key: 'sticker', text: UI.sticker },
  { sec: G, key: 'didYouKnow', text: 'הַיָּדַעְתְּ?' },
  { sec: G, key: 'remember', text: 'זוֹכֶרֶת?' },

  { sec: PK, key: 'packIntro', text: 'אוֹרְזִים! קִרְאִי מָה לָשִׂים, וְאֵיפֹה.' },
  { sec: PK, key: 'countAgain', text: UI.countAgain },
  { sec: PK, key: 'needIt', text: UI.needIt },
  { sec: PK, key: 'packDone', text: 'הַמִּזְוָדוֹת מוּכָנוֹת!' },

  { sec: FL, key: 'flightIntro', text: 'בּוֹאִי נַעֲזֹר לַנּוֹסְעִים לִמְצֹא אֶת הַמָּקוֹם.' },
  { sec: FL, key: 'flightDone', text: 'נָחַתְנוּ בְּפָּרִיז!' },

  { sec: AR, key: 'arrivingIntro', text: 'הִגַּעְנוּ! בּוֹאִי נִקְרָא מָה קוֹרֶה בְּפָּרִיז.' },
  { sec: AR, key: 'arrivingDone', text: 'הַסִּיּוּר הָרִאשׁוֹן!' },

  { sec: BK, key: 'bakeryIntro', text: 'בּוֹאִי נִקְנֶה מַשֶּׁהוּ טָעִים!' },
  { sec: BK, key: 'demoCosts', text: 'הַקְּרוּאָסוֹן עוֹלֶה 2 מַטְבְּעוֹת.' },
  { sec: BK, key: 'count1', text: 'אַחַת' },
  { sec: BK, key: 'count2', text: 'שְׁתַּיִם' },
  { sec: BK, key: 'demoPaid', text: 'שִׁלַּמְנוּ 2 מַטְבְּעוֹת.' },
  { sec: BK, key: 'yourTurn', text: 'עַכְשָׁו תּוֹרֵךְ!' },
  { sec: BK, key: 'tooMuch', text: 'זֶה יוֹתֵר מִדַּי!' },
  { sec: BK, key: 'notEnough', text: 'עוֹד לֹא מַסְפִּיק.' },
  { sec: BK, key: 'otherWay', text: 'בְּדֶרֶךְ אַחֶרֶת!' },
  { sec: BK, key: 'bakeryDone', text: 'קָנִית בְּפָּרִיז!' },

  { sec: MU, key: 'museumIntro', text: 'בְּרוּכָה הַבָּאָה לַמּוּזֵיאוֹן!' },
  { sec: MU, key: 'paintIntro', text: 'עַכְשָׁו צַיְּרִי צִיּוּר מִשֶּׁלָּךְ!' },
  { sec: MU, key: 'museumDone', text: 'אַתְּ צַיֶּרֶת!' },

  { sec: TW, key: 'towerIntro', text: 'בּוֹאִי נִבְנֶה אֶת מִגְדַּל אַיְפֶל!' },
  { sec: TW, key: 'towerUp', text: 'עוֹלִים לְמַעְלָה!' },
  { sec: TW, key: 'towerDone', text: 'רָאִית אֶת כָּל פָּרִיז!' },

  { sec: LT, key: 'letterIntro', text: 'בּוֹאִי נִכְתֹּב מִכְתָּב לְאִמָּא.' },
  { sec: LT, key: 'silly', text: 'מַצְחִיק! אֲבָל לֹא נָכוֹן.' },
  { sec: LT, key: 'letterDone', text: 'הַמִּכְתָּב נִשְׁלַח!' },
];
export const lineText = k => (LINES.find(l => l.key === k) || {}).text || '';

// Paris stops, in story order.
export const PARIS_STOPS = [
  { id: 'packing', name: 'אוֹרְזִים' },
  { id: 'flight', name: 'טִיסָה' },
  { id: 'arriving', name: 'מַגִּיעִים' },
  { id: 'bakery', name: 'הַמַּאֲפִיָּה' },
  { id: 'museum', name: 'הַמּוּזֵיאוֹן' },
  { id: 'tower', name: 'מִגְדַּל אַיְפֶל' },
  { id: 'letter', name: 'מִכְתָּב לְאִמָּא' },
];

// ---------- Packing ----------
export const PUT = 'שִׂימִי';
export const ET = 'אֶת';
export const AND_ET = 'וְאֶת';

// Bags: gender decides the adjective forms.
export const BAG_TYPES = {
  bag:      { g: 'm', def: 'הַתִּיק',     inDef: 'בַּתִּיק' },
  suitcase: { g: 'f', def: 'הַמִּזְוָדָה', inDef: 'בַּמִּזְוָדָה' },
  backpack: { g: 'm', def: 'הַתַּרְמִיל',  inDef: 'בַּתַּרְמִיל' },
};

export const COLORS = {
  red:    { m: 'הָאָדֹם', f: 'הָאֲדֻמָּה', hex: '#ff5a4e', dark: '#c93c33' },
  blue:   { m: 'הַכָּחֹל', f: 'הַכְּחֻלָּה', hex: '#3d7bff', dark: '#2756c4' },
  yellow: { m: 'הַצָּהֹב', f: 'הַצְּהֻבָּה', hex: '#ffc531', dark: '#d99a12' },
  green:  { m: 'הַיָּרֹק', f: 'הַיְּרֻקָּה', hex: '#36b87a', dark: '#228a58' },
};

export const SIZES = {
  big:   { m: 'הַגָּדוֹל', f: 'הַגְּדוֹלָה' },
  small: { m: 'הַקָּטָן', f: 'הַקְּטַנָּה' },
};

// Items to pack. def = with the article; name = shown on a label after a miss.
export const ITEMS = {
  hat:      { def: 'הַכּוֹבַע',    name: 'כּוֹבַע' },
  scarf:    { def: 'הַצָּעִיף',    name: 'צָעִיף' },
  coat:     { def: 'הַמְּעִיל',    name: 'מְעִיל' },
  gloves:   { def: 'הַכְּפָפוֹת',  name: 'כְּפָפוֹת' },
  boots:    { def: 'הַמַּגָּפַיִם', name: 'מַגָּפַיִם' },
  sweater:  { def: 'הַסְּוֶדֶר',   name: 'סְוֶדֶר' },
  passport: { def: 'הַדַּרְכּוֹן',  name: 'דַּרְכּוֹן' },
  shirt:    { def: 'הַחֻלְצָה',   name: 'חֻלְצָה', plural: 'חֻלְצוֹת' },
  swimsuit: { def: 'בֶּגֶד הַיָּם', name: 'בֶּגֶד יָם' },
  ball:     { def: 'כַּדּוּר הַיָּם', name: 'כַּדּוּר יָם' },
  flipflops: { def: 'הַכַּפְכַּפִּים', name: 'כַּפְכַּפִּים' },
};
export const WINTER = ['hat', 'scarf', 'coat', 'gloves', 'boots', 'sweater', 'passport'];
export const SUMMER = ['swimsuit', 'ball', 'flipflops'];

export const WINTER_Q = ['בַּחֹרֶף', 'קַר.', 'מָה', 'לֹא', 'צָרִיךְ?', 'שִׂימִי', 'בָּאָרוֹן.'];
export const CLOSET = 'הָאָרוֹן';

// Phrase for a bag: noun, color, and (when asked) size, all agreeing in gender.
export function bagWords(bag, withSize, prefixed = true) {
  const t = BAG_TYPES[bag.type];
  const w = [prefixed ? t.inDef : t.def, COLORS[bag.color][t.g]];
  if (withSize) w.push(SIZES[bag.size][t.g]);
  return w;
}
