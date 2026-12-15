// Twin Moons — all sound is synthesized with WebAudio; no audio files.
// The context is created lazily on the first user gesture (browser policy).

let ctx = null;
let master = null;
let muted = false;

export function initAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
}

export function isMuted() {
  return muted;
}

// One soft sine/triangle note with a gentle decay envelope.
function note(freq, { at = 0, dur = 0.25, type = 'sine', gain = 0.22 } = {}) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// Found it: a bright pentatonic chime that climbs with the streak.
export function playFind(streak = 1) {
  const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
  const step = Math.min(streak - 1, scale.length - 3);
  note(scale[step], { dur: 0.3, gain: 0.2 });
  note(scale[step + 1], { at: 0.07, dur: 0.3, gain: 0.18 });
  note(scale[step + 2], { at: 0.14, dur: 0.45, gain: 0.2 });
  note(scale[step + 2] * 2, { at: 0.14, dur: 0.3, gain: 0.05 });
}

// Wrong click: a short, low, forgiving buzz.
export function playWrong() {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(160, t0);
  osc.frequency.linearRampToValueAtTime(110, t0 + 0.18);
  env.gain.setValueAtTime(0.07, t0);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.2);
  osc.connect(env).connect(master);
  osc.start(t0);
  osc.stop(t0 + 0.22);
}

// Hint: a little sparkle of high notes.
export function playHint() {
  [1567.98, 2093, 2637.02].forEach((f, i) =>
    note(f, { at: i * 0.06, dur: 0.35, gain: 0.08 }));
}

// Final-seconds clock tick.
export function playTick() {
  note(1180, { dur: 0.06, type: 'triangle', gain: 0.1 });
}

// UI click.
export function playClick() {
  note(740, { dur: 0.08, type: 'triangle', gain: 0.1 });
}

// Level complete: a small warm fanfare.
export function playFanfare() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
    note(f, { at: i * 0.11, dur: 0.55, type: 'triangle', gain: 0.18 }));
  note(1318.51, { at: 0.46, dur: 0.8, gain: 0.16 });
  note(659.25, { at: 0.46, dur: 0.8, gain: 0.08 });
}

// Time up: two descending notes, not harsh.
export function playGameOver() {
  note(392, { dur: 0.4, type: 'triangle', gain: 0.16 });
  note(311.13, { at: 0.28, dur: 0.7, type: 'triangle', gain: 0.16 });
}
