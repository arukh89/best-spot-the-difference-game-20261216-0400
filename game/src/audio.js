// audio.js — tiny WebAudio chimes, created on first user gesture.
let ac = null;
function ctx() {
  if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
function tone(freq, t0, dur, type, gain) {
  const a = ctx(), o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(gain, a.currentTime + t0);
  g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + t0 + dur);
  o.connect(g).connect(a.destination);
  o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur);
}
export const sfx = {
  found(streak) { tone(660 + streak * 60, 0, .16, 'sine', .16); tone(990 + streak * 60, .07, .2, 'sine', .12); },
  wrong() { tone(180, 0, .22, 'triangle', .14); },
  hint() { tone(1180, 0, .14, 'sine', .1); },
  clear() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * .11, .3, 'sine', .14)); },
  tick() { tone(880, 0, .05, 'square', .04); },
};
