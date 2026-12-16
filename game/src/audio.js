// Tiny WebAudio synth: no files, no network. Chimes rise with the streak.
let ctx = null;
let muted = false;

function ac() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); }
    catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, t0, dur, type = 'sine', gain = 0.16) {
  const a = ac();
  if (!a || muted) return;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, a.currentTime + t0);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t0 + dur);
  osc.connect(g).connect(a.destination);
  osc.start(a.currentTime + t0);
  osc.stop(a.currentTime + t0 + dur + 0.02);
}

export const sound = {
  toggleMute() { muted = !muted; return muted; },
  get muted() { return muted; },
  found(streak) {
    const base = 523 * Math.pow(2, Math.min(streak, 8) / 12);
    tone(base, 0, 0.22, 'sine', 0.18);
    tone(base * 1.5, 0.07, 0.26, 'sine', 0.14);
    tone(base * 2, 0.14, 0.3, 'triangle', 0.1);
  },
  wrong() { tone(160, 0, 0.18, 'square', 0.07); tone(120, 0.05, 0.2, 'square', 0.06); },
  hint() { tone(880, 0, 0.16, 'triangle', 0.1); tone(1174, 0.09, 0.2, 'triangle', 0.09); },
  clear() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.34, 'triangle', 0.15));
  },
  fail() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.3, 'sine', 0.13)); },
  tick() { tone(1046, 0, 0.06, 'square', 0.045); },
};
