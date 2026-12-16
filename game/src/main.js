// Moonlit Aquarium — game state, input and the hunt itself.
//
// Two pictures hang side by side: the original and its twin. Click a
// difference on either one and it rings on both. Wrong clicks cost five
// seconds and break your combo; quick finds in a row build it. Three
// hints per tank send a shrinking ring onto something still hiding.

import { HINTS_PER_SCENE, MISS_PENALTY_SECONDS, PANEL, SCENES, VIEW } from './config.js';
import { BUTTONS, OVERLAY_BUTTONS, drawGame, menuCardRect } from './render.js';
import { isMuted, playClick, playFind, playHint, playLose, playMiss, playWin, setMuted, unlockAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function loadProgress() {
  try {
    const raw = window.localStorage.getItem('moonlit-aquarium');
    if (raw) return JSON.parse(raw);
  } catch { /* private mode: play without saving */ }
  return { unlocked: 0, stars: {}, bestScore: 0 };
}

const progress = loadProgress();

const state = {
  mode: 'menu',
  sceneIndex: 0,
  found: new Set(),
  timeLeft: SCENES[0].seconds,
  score: 0,
  combo: 0,
  lastFindAt: -99,
  hintsLeft: HINTS_PER_SCENE,
  hint: null,
  miss: null,
  toast: null,
  particles: [],
  magnifier: { panel: 0, x: PANEL.width / 2, y: PANEL.height / 2, visible: false },
  unlocked: Math.min(progress.unlocked || 0, SCENES.length - 1),
  stars: progress.stars || {},
  bestScore: progress.bestScore || 0,
  lastStars: 0,
  lastBonus: 0,
  muted: false,
  now: 0,
  frozenTime: null,
  shakeUntil: 0,
};

function saveProgress() {
  state.bestScore = Math.max(state.bestScore, state.score);
  try {
    window.localStorage.setItem('moonlit-aquarium', JSON.stringify({
      unlocked: state.unlocked,
      stars: state.stars,
      bestScore: state.bestScore,
    }));
  } catch { /* nothing to save into */ }
}

function startScene(index, keepScore = false) {
  state.sceneIndex = index;
  state.mode = 'playing';
  state.found = new Set();
  state.timeLeft = SCENES[index].seconds;
  if (!keepScore) state.score = 0;
  state.combo = 0;
  state.lastFindAt = -99;
  state.hintsLeft = HINTS_PER_SCENE;
  state.hint = null;
  state.miss = null;
  state.toast = null;
  state.particles = [];
  state.magnifier.visible = false;
}

function burst(panelX, d) {
  const colours = ['#ffd95e', '#7be0c8', '#ff8fab', '#bfeaff', '#ffffff'];
  for (let i = 0; i < 22; i++) {
    const angle = (i / 22) * Math.PI * 2;
    const speed = 46 + (i % 5) * 22;
    state.particles.push({
      x: panelX + d.x,
      y: PANEL.top + d.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 26,
      r: 2.4 + (i % 3),
      colour: colours[i % colours.length],
      age: 0,
      life: 0.85,
    });
  }
}

function completeScene() {
  const scene = SCENES[state.sceneIndex];
  state.lastBonus = Math.round(state.timeLeft) * 5;
  state.score += state.lastBonus;
  const fraction = state.timeLeft / scene.seconds;
  state.lastStars = fraction > 0.45 ? 3 : fraction > 0.2 ? 2 : 1;
  state.stars[scene.id] = Math.max(state.stars[scene.id] || 0, state.lastStars);
  state.unlocked = Math.max(state.unlocked, Math.min(SCENES.length - 1, state.sceneIndex + 1));
  state.mode = 'complete';
  saveProgress();
  playWin();
}

function failScene() {
  state.timeLeft = 0;
  state.mode = 'failed';
  saveProgress();
  playLose();
}

function markAt(panel, x, y, screenX, screenY) {
  if (state.mode !== 'playing') return;
  const scene = SCENES[state.sceneIndex];
  let best = -1;
  let bestDistance = Infinity;
  scene.differences.forEach((d, i) => {
    if (state.found.has(i)) return;
    const distance = Math.hypot(d.x - x, d.y - y);
    if (distance < d.r && distance < bestDistance) {
      best = i;
      bestDistance = distance;
    }
  });
  if (best === -1) {
    state.combo = 0;
    state.timeLeft = Math.max(0, state.timeLeft - MISS_PENALTY_SECONDS);
    state.miss = { x: screenX, y: screenY, at: state.now };
    state.shakeUntil = state.now + 0.28;
    state.toast = { text: `nothing there — minus ${MISS_PENALTY_SECONDS} seconds`, until: state.now + 1.6 };
    playMiss();
    if (state.timeLeft <= 0) failScene();
    return;
  }
  const d = scene.differences[best];
  state.found.add(best);
  state.combo = state.now - state.lastFindAt < 6 ? state.combo + 1 : 1;
  state.lastFindAt = state.now;
  state.score += 100 + (state.combo - 1) * 25;
  state.toast = { text: d.label, until: state.now + 2.6 };
  if (state.hint && Math.hypot(state.hint.x - d.x, state.hint.y - d.y) < 4) state.hint = null;
  burst(PANEL.left, d);
  burst(PANEL.right, d);
  playFind(state.combo);
  if (state.found.size === scene.differences.length) completeScene();
}

function useHint() {
  if (state.mode !== 'playing' || state.hintsLeft <= 0) return;
  const scene = SCENES[state.sceneIndex];
  const hiding = scene.differences.filter((d, i) => !state.found.has(i));
  if (!hiding.length) return;
  const d = hiding[Math.floor(Math.random() * hiding.length)];
  state.hintsLeft -= 1;
  state.hint = { x: d.x, y: d.y, startedAt: state.now };
  playHint();
}

function toggleMute() {
  state.muted = !state.muted;
  setMuted(state.muted);
}

function inside(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function handleClick(x, y) {
  unlockAudio();
  if (state.mode === 'menu') {
    for (let i = 0; i < SCENES.length; i++) {
      if (inside(menuCardRect(i), x, y) && i <= state.unlocked) {
        playClick();
        startScene(i);
        return;
      }
    }
    return;
  }
  if (inside(BUTTONS.mute, x, y)) { toggleMute(); return; }
  if (state.mode === 'playing') {
    if (inside(BUTTONS.hint, x, y)) { useHint(); return; }
    if (inside(BUTTONS.pause, x, y)) { state.mode = 'paused'; playClick(); return; }
    for (const [panel, panelX] of [[0, PANEL.left], [1, PANEL.right]]) {
      if (x >= panelX && x <= panelX + PANEL.width && y >= PANEL.top && y <= PANEL.top + PANEL.height) {
        markAt(panel, x - panelX, y - PANEL.top, x, y);
        return;
      }
    }
    return;
  }
  // paused / complete / failed overlays
  if (inside(OVERLAY_BUTTONS.primary, x, y)) {
    playClick();
    if (state.mode === 'paused') state.mode = 'playing';
    else if (state.mode === 'complete') {
      const next = state.sceneIndex === SCENES.length - 1 ? 0 : state.sceneIndex + 1;
      startScene(next, next !== 0);
    } else startScene(state.sceneIndex);
    return;
  }
  if (inside(OVERLAY_BUTTONS.secondary, x, y)) {
    playClick();
    state.mode = 'menu';
  }
}

canvas.addEventListener('pointerdown', (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * VIEW.width;
  const y = ((event.clientY - rect.top) / rect.height) * VIEW.height;
  handleClick(x, y);
});

window.addEventListener('keydown', (event) => {
  unlockAudio();
  const key = event.key.toLowerCase();
  if (state.mode === 'menu') {
    const index = Number(key) - 1;
    if (index >= 0 && index < SCENES.length && index <= state.unlocked) startScene(index);
    if (key === 'm') toggleMute();
    return;
  }
  if (key === 'escape') { state.mode = 'menu'; return; }
  if (key === 'm') { toggleMute(); return; }
  if (key === 'p') {
    if (state.mode === 'playing') state.mode = 'paused';
    else if (state.mode === 'paused') state.mode = 'playing';
    return;
  }
  if (state.mode !== 'playing') {
    if (key === 'enter' || key === ' ') handleClick(OVERLAY_BUTTONS.primary.x + 4, OVERLAY_BUTTONS.primary.y + 4);
    return;
  }
  const mag = state.magnifier;
  const step = event.shiftKey ? 42 : 18;
  if (key === 'arrowleft') { mag.visible = true; mag.x = Math.max(10, mag.x - step); event.preventDefault(); }
  else if (key === 'arrowright') { mag.visible = true; mag.x = Math.min(PANEL.width - 10, mag.x + step); event.preventDefault(); }
  else if (key === 'arrowup') { mag.visible = true; mag.y = Math.max(10, mag.y - step); event.preventDefault(); }
  else if (key === 'arrowdown') { mag.visible = true; mag.y = Math.min(PANEL.height - 10, mag.y + step); event.preventDefault(); }
  else if (key === 'tab') { mag.visible = true; mag.panel = 1 - mag.panel; event.preventDefault(); }
  else if (key === 'enter' || key === ' ') {
    mag.visible = true;
    const panelX = mag.panel === 0 ? PANEL.left : PANEL.right;
    markAt(mag.panel, mag.x, mag.y, panelX + mag.x, PANEL.top + mag.y);
    event.preventDefault();
  } else if (key === 'h') useHint();
  else if (key === 'r') startScene(state.sceneIndex);
});

// Screenshot staging for the dossier: ?shot=play|menu|galleon|complete
// freezes a representative moment — rings on the found, several still
// hiding, and the counter saying how many remain.
function stageScreenshot(name) {
  state.frozenTime = 7.3;
  state.now = 7.3;
  state.unlocked = SCENES.length - 1;
  state.stars = { reef: 3, kelp: 2 };
  state.bestScore = 2450;
  if (name === 'menu') {
    state.mode = 'menu';
    return;
  }
  if (name === 'galleon') {
    startScene(2);
    state.found = new Set([0, 3, 5]);
    state.score = 1150;
    state.combo = 3;
    state.timeLeft = 86;
    state.hintsLeft = 2;
    state.toast = { text: SCENES[2].differences[3].label, until: 99 };
    return;
  }
  if (name === 'complete') {
    startScene(4);
    state.found = new Set(SCENES[4].differences.map((d, i) => i));
    state.score = 1980;
    state.timeLeft = 64;
    state.lastStars = 3;
    state.lastBonus = 320;
    state.mode = 'complete';
    return;
  }
  // play: the jellyfish tank, mid-hunt, hint ring closing in
  startScene(3);
  state.found = new Set([0, 2, 5]);
  state.score = 840;
  state.combo = 2;
  state.timeLeft = 92;
  state.hintsLeft = 2;
  const target = SCENES[3].differences[3];
  state.hint = { x: target.x, y: target.y, startedAt: state.now - 1.1 };
  state.toast = { text: SCENES[3].differences[0].label, until: 99 };
  state.magnifier = { panel: 1, x: 330, y: 250, visible: true };
}

const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) stageScreenshot(shot);

let lastTimestamp = performance.now();
function frame(timestamp) {
  const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
  lastTimestamp = timestamp;
  if (!shot) {
    state.now += dt;
    if (state.mode === 'playing') {
      state.timeLeft -= dt;
      if (state.timeLeft <= 0) failScene();
      if (state.hint && state.now - state.hint.startedAt > 3.2) state.hint = null;
    }
    for (const p of state.particles) {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 130 * dt;
    }
    state.particles = state.particles.filter((p) => p.age < p.life);
  }
  drawGame(ctx, state);
  window.requestAnimationFrame(frame);
}
window.requestAnimationFrame(frame);
