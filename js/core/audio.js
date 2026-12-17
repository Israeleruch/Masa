// Voice and sound: a parent's recording when one exists, else the device voice.
import { getRec } from './store.js';
import { lineText } from './he.js';

let ac = null;
export function unlock() {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
  } catch {}
}
// Unlock on the first touch anywhere (iOS needs a gesture).
addEventListener('pointerdown', unlock, { once: false, passive: true });

function tone(fs, type, gap, dur, vol) {
  if (!ac) return;
  try {
    const t0 = ac.currentTime;
    fs.forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), s = t0 + i * gap;
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0, s);
      g.gain.linearRampToValueAtTime(vol, s + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, s + dur);
      o.connect(g); g.connect(ac.destination); o.start(s); o.stop(s + dur + 0.05);
    });
  } catch {}
}
export const sfx = {
  chime: () => tone([784, 988, 1319, 1568], 'sine', 0.08, 0.45, 0.14),
  boop: () => tone([330, 247], 'triangle', 0.13, 0.32, 0.1),
  pop: () => tone([660, 990], 'sine', 0.05, 0.18, 0.1),
  zip: () => tone([400, 520, 640, 760, 880], 'square', 0.025, 0.06, 0.03),
  fanfare: () => tone([523, 659, 784, 1047, 784, 1047], 'triangle', 0.12, 0.4, 0.12),
};

let current = null;
function stopAll() {
  try { speechSynthesis.cancel(); } catch {}
  if (current) { try { current.pause(); } catch {} current = null; }
}

let heVoice = null;
function pickVoice() {
  try {
    const vs = speechSynthesis.getVoices();
    heVoice = vs.find(v => /^(he|iw)/i.test(v.lang)) || null;
  } catch {}
}
try { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; } catch {}

export function tts(text, lang = 'he-IL', rate = 0.82) {
  stopAll();
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang; u.rate = rate;
    if (lang.startsWith('he') && heVoice) u.voice = heVoice;
    speechSynthesis.speak(u);
  } catch {}
}

// Say a recorded line by key; fall back to the device voice reading its text.
export async function line(key, fallback) {
  const text = fallback ?? lineText(key);
  const blob = await getRec(key);
  if (blob) {
    stopAll();
    const a = new Audio(URL.createObjectURL(blob));
    current = a;
    a.play().catch(() => tts(text));
  } else if (text) tts(text);
}
