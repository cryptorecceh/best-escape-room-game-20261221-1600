// All sound is synthesized with WebAudio — no files, no network.
// A soft clock tick under everything, bells with real partials,
// clicks, clunks and a small victory chime.
let ctx = null;
let muted = false;
let tickTimer = null;

export function setMuted(m) { muted = m; if (m) stopTick(); }
export function isMuted() { return muted; }

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, { type = 'sine', dur = 0.25, gain = 0.16, when = 0, slide = 0 } = {}) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t = c.currentTime + when;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(c.destination);
  osc.start(t); osc.stop(t + dur + 0.05);
}

function noise({ dur = 0.12, gain = 0.1, when = 0, freq = 900 } = {}) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t = c.currentTime + when;
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.9;
  const g = c.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(c.destination);
  src.start(t);
}

export const sfx = {
  click:  () => tone(660, { type: 'triangle', dur: 0.07, gain: 0.08 }),
  pick:   () => { tone(523, { dur: 0.12, gain: 0.12 }); tone(784, { dur: 0.16, gain: 0.12, when: 0.07 }); },
  unlock: () => { noise({ dur: 0.09, freq: 2400, gain: 0.14 }); tone(392, { type: 'triangle', dur: 0.22, gain: 0.14, when: 0.06 }); tone(587, { dur: 0.3, gain: 0.12, when: 0.14 }); },
  clunk:  () => { tone(110, { type: 'square', dur: 0.16, gain: 0.1, slide: -40 }); noise({ dur: 0.1, freq: 300, gain: 0.12 }); },
  error:  () => { tone(196, { type: 'sawtooth', dur: 0.18, gain: 0.07 }); tone(185, { type: 'sawtooth', dur: 0.24, gain: 0.07, when: 0.13 }); },
  page:   () => noise({ dur: 0.22, freq: 1600, gain: 0.06 }),
  gear:   () => { for (let i = 0; i < 5; i++) noise({ dur: 0.05, freq: 700 + i * 160, gain: 0.09, when: i * 0.09 }); },
  chime:  () => [523, 659, 784, 1047].forEach((f, i) => bell(f, i * 0.16, 0.1)),
  win:    () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => bell(f, i * 0.14, 0.13)),
  lose:   () => [392, 370, 349, 311].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.5, gain: 0.12, when: i * 0.3 })),
  mouse:  () => { tone(1568, { dur: 0.09, gain: 0.09 }); tone(2093, { dur: 0.12, gain: 0.09, when: 0.08 }); },
};

export function bell(freq, when = 0, gain = 0.16) {
  // A bell is inharmonic: hum, prime, tierce and nominal partials.
  tone(freq / 2, { dur: 1.6, gain: gain * 0.5, when });
  tone(freq, { dur: 1.4, gain, when });
  tone(freq * 1.19, { dur: 0.9, gain: gain * 0.45, when });
  tone(freq * 2.74, { dur: 0.5, gain: gain * 0.3, when });
  noise({ dur: 0.04, freq: freq * 4, gain: 0.05, when });
}

export function startTick() {
  stopTick();
  if (muted) return;
  let hi = false;
  tickTimer = setInterval(() => {
    hi = !hi;
    tone(hi ? 2100 : 1700, { type: 'square', dur: 0.03, gain: 0.018 });
  }, 1000);
}
export function stopTick() { if (tickTimer) { clearInterval(tickTimer); tickTimer = null; } }
