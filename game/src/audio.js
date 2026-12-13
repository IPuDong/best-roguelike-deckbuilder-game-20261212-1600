// audio.js — tiny WebAudio synth: card snaps, bell tolls, coin chimes.
// No audio files; every sound is an oscillator with an envelope.

let ctx = null;
let muted = false;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(value) {
  muted = value;
}
export function isMuted() {
  return muted;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.08, delay = 0) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const amp = ac.createGain();
  amp.gain.value = gain;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 1400;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  card() { tone(520, 0.08, 'triangle', 0.06, 760); },
  hit() { noise(0.14, 0.16); tone(140, 0.16, 'square', 0.08, 70); },
  heavyHit() { noise(0.22, 0.22); tone(90, 0.3, 'square', 0.12, 45); },
  block() { tone(300, 0.12, 'triangle', 0.1, 210); noise(0.06, 0.05); },
  hurt() { tone(220, 0.2, 'sawtooth', 0.07, 110); },
  coin() { tone(1180, 0.09, 'sine', 0.07); tone(1560, 0.14, 'sine', 0.07, null, 0.07); },
  bell() { tone(392, 0.9, 'sine', 0.14); tone(587, 0.7, 'sine', 0.06); tone(784, 0.5, 'sine', 0.04); },
  power() { tone(440, 0.25, 'triangle', 0.09, 660); tone(660, 0.3, 'triangle', 0.07, 880, 0.1); },
  heal() { tone(523, 0.2, 'sine', 0.08); tone(659, 0.25, 'sine', 0.08, null, 0.1); tone(784, 0.35, 'sine', 0.08, null, 0.2); },
  death() { tone(330, 0.5, 'sawtooth', 0.06, 55); noise(0.4, 0.1); },
  victory() { [392, 523, 659, 784].forEach((f, i) => tone(f, 0.5, 'triangle', 0.1, null, i * 0.14)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.55, 'triangle', 0.09, null, i * 0.18)); },
  click() { tone(700, 0.05, 'triangle', 0.05); },
};
