// "Did you know?" cards for Paris. Each game ends with its card; the next game opens
// with one question about it, so she remembers rather than repeats.
// pics: icons for the card. q: the later question. opts: [label, icon]; the first is right.
export const FACTS = {
  packing: {
    pics: ['flagFR', 'tower'],
    text: ['פָּרִיז נִמְצֵאת בְּצָרְפַת.', 'בְּצָרְפַת מְדַבְּרִים צָרְפָתִית.'],
    q: 'בְּאֵיזוֹ מְדִינָה נִמְצֵאת פָּרִיז?',
    opts: [['צָרְפַת', 'flagFR'], ['יִשְׂרָאֵל', 'flagIL'], ['אַמֶרִיקָה', 'flagUS']],
  },
  flight: {
    pics: ['noonHome', 'eveningParis'],
    text: ['כְּשֶׁאֶצְלֵנוּ צָהֳרַיִם, בְּפָּרִיז כְּבָר עֶרֶב.', 'הַשָּׁעוֹן שָׁם מַקְדִּים בְּשֵׁשׁ שָׁעוֹת!'],
    q: 'כְּשֶׁאֶצְלֵנוּ צָהֳרַיִם, מָה בְּפָּרִיז?',
    opts: [['עֶרֶב', 'evening'], ['בֹּקֶר', 'morning'], ['צָהֳרַיִם', 'noon']],
  },
  arriving: {
    pics: ['seine', 'bridge'],
    text: ['הַנָּהָר בְּפָּרִיז נִקְרָא סֵן.', 'יֵשׁ עָלָיו הַרְבֵּה גְּשָׁרִים.'],
    q: 'אֵיךְ קוֹרְאִים לַנָּהָר בְּפָּרִיז?',
    opts: [['סֵן', 'seine'], ['יַרְדֵּן', 'mountains'], ['נִילוּס', 'sun']],
    wordsOnly: true,
  },
  bakery: {
    pics: ['croissantMoon', 'baguette'],
    text: ['הַקְּרוּאָסוֹן מְעֻקָּל, כְּמוֹ יָרֵחַ.', 'בְּצָרְפַת קוֹנִים בָּגֶט טָרִי כָּל יוֹם.'],
    q: 'לְמָה דּוֹמֶה הַקְּרוּאָסוֹן?',
    opts: [['יָרֵחַ', 'moon'], ['שֶׁמֶשׁ', 'sun'], ['כּוֹכָב', 'star']],
  },
  museum: {
    pics: ['pyramid'],
    text: ['הַמּוּזֵיאוֹן הַגָּדוֹל בְּפָּרִיז נִקְרָא לוּבְר.', 'בַּכְּנִיסָה שֶׁלּוֹ יֵשׁ פִּירָמִידָה שֶׁל זְכוּכִית.'],
    q: 'מָה יֵשׁ בַּכְּנִיסָה לַלּוּבְר?',
    opts: [['פִּירָמִידָה', 'pyramid'], ['מִגְדָּל', 'tower'], ['גֶּשֶׁר', 'bridge']],
  },
  letter: {
    pics: ['envelope', 'mail'],
    text: ['הַבּוּל עַל הַמַּעֲטָפָה מְשַׁלֵּם עַל הַדֶּרֶךְ שֶׁל הַמִּכְתָּב.', 'הַדַּוָּרִית מְבִיאָה אֶת הַמִּכְתָּב הַבַּיְתָה.'],
    q: 'מִי מְבִיאָה אֶת הַמִּכְתָּב?',
    opts: [['הַדַּוָּרִית', 'mail'], ['הָאוֹפָה', 'baker'], ['הַטַּיֶּסֶת', 'pilot']],
  },
};

// The tower's own three facts, read first, asked after.
export const TOWER_FACTS = [
  { pics: ['tower', 'iron'], text: ['הַמִּגְדָּל עָשׂוּי מִבַּרְזֶל,', 'כְּמוֹ מַסְמְרִים.'],
    q: 'מִמָּה עָשׂוּי הַמִּגְדָּל?', opts: [['בַּרְזֶל', 'iron'], ['עֵץ', 'wood'], ['שׁוֹקוֹלָד', 'chocolate']] },
  { pics: ['night'], text: ['בַּלַּיְלָה הַמִּגְדָּל מְנַצְנֵץ בְּאוֹרוֹת.'],
    q: 'מָתַי הַמִּגְדָּל מְנַצְנֵץ?', opts: [['בַּלַּיְלָה', 'night'], ['בַּבֹּקֶר', 'morning'], ['בַּגֶּשֶׁם', 'rain']] },
  { pics: ['tall'], text: ['פַּעַם הוּא הָיָה הַבִּנְיָן', 'הֲכִי גָּבוֹהַּ בָּעוֹלָם!'],
    q: 'פַּעַם הַמִּגְדָּל הָיָה הַבִּנְיָן הֲכִי…', opts: [['גָּבוֹהַּ', 'tall'], ['נָמוּךְ', 'short'], ['עָגֹל', 'round']] },
];

export const DID_YOU_KNOW = 'הַיָּדַעְתְּ?';
export const REMEMBER = 'זוֹכֶרֶת?';

import { addFacts } from '../../core/facts.js';
addFacts('paris', { ...FACTS, tower: TOWER_FACTS });
