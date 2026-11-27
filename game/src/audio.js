// Tiny synthesized sound: no audio files, no network. Everything is a
// WebAudio oscillator or filtered noise burst, so the game stays silent
// until the player interacts (browsers require a gesture first).

let audioContext = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function ensureAudio() {
  if (audioContext) {
    if (audioContext.state === 'suspended') audioContext.resume();
    return audioContext;
  }
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
  } catch (_err) {
    audioContext = null;
  }
  return audioContext;
}

function tone(freq, dur, type, vol, slideTo) {
  if (muted) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
  gain.gain.setValueAtTime(vol || 0.12, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + dur + 0.02);
}

function noiseBurst(dur, vol) {
  if (muted) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol || 0.15, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 900;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
}

export function playGobble() {
  tone(320, 0.09, 'square', 0.1, 180);
  setTimeout(() => tone(420, 0.08, 'square', 0.1, 240), 90);
  setTimeout(() => tone(300, 0.14, 'square', 0.12, 150), 180);
}

export function playCornPickup() {
  tone(660, 0.07, 'triangle', 0.12, 990);
}

export function playFeatherPickup() {
  tone(520, 0.08, 'sine', 0.12, 780);
  setTimeout(() => tone(780, 0.1, 'sine', 0.12, 1040), 80);
}

export function playFlap() {
  noiseBurst(0.12, 0.1);
}

export function playKnifeThud() {
  tone(140, 0.16, 'sawtooth', 0.14, 60);
  noiseBurst(0.1, 0.12);
}

export function playHurt() {
  tone(220, 0.25, 'sawtooth', 0.16, 70);
}

export function playDogBark() {
  tone(300, 0.09, 'square', 0.14, 180);
  setTimeout(() => tone(280, 0.09, 'square', 0.14, 160), 120);
}

export function playDayComplete() {
  [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.18, 'triangle', 0.13), i * 120));
}

export function playEscapeFanfare() {
  [523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.14), i * 140));
}

export function playCaughtSting() {
  [392, 370, 349, 330].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'sawtooth', 0.1), i * 160));
}
