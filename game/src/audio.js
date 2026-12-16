// Moonlit Aquarium — synthesised sound.
//
// No audio files: every chime is a WebAudio oscillator and the music is a
// slow pentatonic pluck loop, like water dripping in a quiet gallery.
// Sound starts on the first click or key press, as browsers require.

let ctx = null;
let master = null;
let musicTimer = null;
let step = 0;
let muted = false;

const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
const MELODY = [0, 2, 4, 2, 5, 4, 2, 1, 0, 2, 4, 7, 5, 4, 2, 1];

function ensureContext() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  return true;
}

function tone(freq, when, length, type, volume, glideTo = null) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, when);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, when + length);
  gain.gain.setValueAtTime(0, when);
  gain.gain.linearRampToValueAtTime(volume, when + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + length);
  osc.connect(gain).connect(master);
  osc.start(when);
  osc.stop(when + length + 0.05);
}

export function unlockAudio() {
  if (ensureContext()) startMusic();
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
}

export function isMuted() {
  return muted;
}

function startMusic() {
  if (musicTimer || !ctx) return;
  const playStep = () => {
    if (!muted) {
      const now = ctx.currentTime;
      const note = SCALE[MELODY[step % MELODY.length]];
      tone(note, now, 1.5, 'sine', 0.055);
      tone(note * 2, now, 0.7, 'triangle', 0.016);
      if (step % 8 === 0) tone(SCALE[0] / 2, now, 3.4, 'sine', 0.05);
      if (step % 8 === 4) tone(SCALE[3] / 2, now, 3.4, 'sine', 0.04);
    }
    step += 1;
  };
  playStep();
  musicTimer = window.setInterval(playStep, 640);
}

export function playFind(combo) {
  if (!ensureContext()) return;
  const now = ctx.currentTime;
  const base = SCALE[Math.min(SCALE.length - 1, 3 + combo)];
  tone(base, now, 0.55, 'sine', 0.16);
  tone(base * 1.5, now + 0.07, 0.6, 'sine', 0.13);
  tone(base * 2, now + 0.14, 0.8, 'triangle', 0.1);
}

export function playMiss() {
  if (!ensureContext()) return;
  const now = ctx.currentTime;
  tone(196, now, 0.32, 'triangle', 0.13, 130);
}

export function playHint() {
  if (!ensureContext()) return;
  const now = ctx.currentTime;
  for (let i = 0; i < 4; i++) tone(880 + i * 220, now + i * 0.07, 0.4, 'sine', 0.07);
}

export function playWin() {
  if (!ensureContext()) return;
  const now = ctx.currentTime;
  [0, 2, 4, 5, 7].forEach((degree, i) => {
    tone(SCALE[degree], now + i * 0.13, 1.1, 'sine', 0.15);
    tone(SCALE[degree] * 2, now + i * 0.13, 0.7, 'triangle', 0.05);
  });
}

export function playLose() {
  if (!ensureContext()) return;
  const now = ctx.currentTime;
  [4, 2, 1, 0].forEach((degree, i) => tone(SCALE[degree], now + i * 0.22, 0.9, 'triangle', 0.11));
}

export function playClick() {
  if (!ensureContext()) return;
  tone(660, ctx.currentTime, 0.14, 'sine', 0.07, 880);
}
