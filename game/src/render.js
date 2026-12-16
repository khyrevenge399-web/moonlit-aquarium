// Moonlit Aquarium — frame, HUD, menu and overlays.
//
// art.js paints the tanks; this file dresses them: the gallery wall, the
// two framed pictures, the counter of differences still hiding, the
// burning-down timer, the rings on everything you have found, and the
// menus between tanks.

import { PANEL, SCENES, TOTAL_DIFFERENCES, VIEW } from './config.js';
import { paintScene } from './art.js';

export const BUTTONS = {
  hint: { x: 1052, y: 34, w: 92, h: 44, label: 'Hint' },
  pause: { x: 1156, y: 34, w: 44, h: 44, label: '❚❚' },
  mute: { x: 1212, y: 34, w: 44, h: 44, label: '♪' },
};

export const OVERLAY_BUTTONS = {
  primary: { x: 470, y: 486, w: 160, h: 52 },
  secondary: { x: 650, y: 486, w: 160, h: 52 },
};

export function menuCardRect(index) {
  const col = index % 3;
  const row = Math.floor(index / 3);
  return { x: 56 + col * 404, y: 196 + row * 238, w: 368, h: 214 };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, value, x, y, size, colour, align = 'left', weight = 700) {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

function drawWall(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, '#0b2440');
  g.addColorStop(0.55, '#0d3355');
  g.addColorStop(1, '#071a30');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.save();
  for (let i = 0; i < 90; i++) {
    const x = (i * 173) % VIEW.width;
    const y = (i * 97 + Math.sin(t * 0.5 + i) * 6 + VIEW.height) % VIEW.height;
    ctx.globalAlpha = 0.05 + (i % 5) * 0.02;
    ctx.fillStyle = '#bfeaff';
    ctx.beginPath();
    ctx.arc(x, y, 1.4 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  const glow = ctx.createRadialGradient(640, 90, 40, 640, 90, 620);
  glow.addColorStop(0, 'rgba(120,220,255,0.2)');
  glow.addColorStop(1, 'rgba(120,220,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function drawButton(ctx, rect, label, active = true) {
  ctx.save();
  ctx.globalAlpha = active ? 1 : 0.4;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fillStyle = 'rgba(16,58,92,0.92)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(140,220,255,0.65)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, 19, '#eaffff', 'center');
  ctx.restore();
}

function drawHud(ctx, state) {
  const scene = SCENES[state.sceneIndex];
  const total = scene.differences.length;
  const found = state.found.size;
  const left = total - found;
  text(ctx, 'MOONLIT AQUARIUM', 36, 38, 17, '#8fd8f2', 'left', 800);
  text(ctx, scene.name, 36, 70, 34, '#ffffff', 'left', 800);
  text(ctx, `Tank ${state.sceneIndex + 1} of ${SCENES.length}`, 36, 104, 16, '#a8c8dc', 'left', 600);

  // The counter: the heart of the game, impossible to miss.
  roundRect(ctx, 446, 22, 388, 76, 18);
  ctx.fillStyle = 'rgba(8,34,58,0.92)';
  ctx.fill();
  ctx.strokeStyle = left === 0 ? '#ffd95e' : 'rgba(140,220,255,0.7)';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(
    ctx,
    left === 0 ? 'Every difference found!' : `${left} difference${left === 1 ? '' : 's'} left to spot`,
    640, 48, 27, left === 0 ? '#ffd95e' : '#ffffff', 'center', 800,
  );
  for (let i = 0; i < total; i++) {
    ctx.beginPath();
    ctx.arc(640 + (i - (total - 1) / 2) * 30, 80, 8, 0, Math.PI * 2);
    ctx.fillStyle = i < found ? '#ffd95e' : 'rgba(180,220,245,0.28)';
    ctx.fill();
    if (i < found) {
      ctx.strokeStyle = '#fff3c4';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  text(ctx, `Score ${state.score}`, 1018, 104, 19, '#ffe9a8', 'right', 800);
  if (state.combo > 1) text(ctx, `Combo ×${state.combo}`, 1018, 128, 16, '#7be0c8', 'right', 800);
  drawButton(ctx, BUTTONS.hint, `Hint · ${state.hintsLeft}`, state.hintsLeft > 0 && state.mode === 'playing');
  drawButton(ctx, BUTTONS.pause, BUTTONS.pause.label);
  drawButton(ctx, BUTTONS.mute, state.muted ? '✕' : BUTTONS.mute.label);

  // Timer: a tide line draining across the top of the tanks.
  const fraction = Math.max(0, state.timeLeft / scene.seconds);
  roundRect(ctx, 36, 126, 1208, 10, 5);
  ctx.fillStyle = 'rgba(120,180,220,0.22)';
  ctx.fill();
  roundRect(ctx, 36, 126, 1208 * fraction, 10, 5);
  ctx.fillStyle = fraction < 0.22 ? '#ff6b6b' : fraction < 0.45 ? '#ffb35e' : '#3ec6c0';
  ctx.fill();
  const mins = Math.floor(Math.max(0, state.timeLeft) / 60);
  const secs = Math.floor(Math.max(0, state.timeLeft) % 60);
  text(ctx, `${mins}:${String(secs).padStart(2, '0')}`, 1244, 112, 17, fraction < 0.22 ? '#ff9a9a' : '#cfeaf8', 'right', 800);
}

function drawPanel(ctx, state, panelX, alt, label, t) {
  const scene = SCENES[state.sceneIndex];
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  roundRect(ctx, panelX - 6, PANEL.top - 6, PANEL.width + 12, PANEL.height + 12, 20);
  ctx.fillStyle = '#0a2c4a';
  ctx.fill();
  ctx.restore();
  ctx.save();
  roundRect(ctx, panelX, PANEL.top, PANEL.width, PANEL.height, 14);
  ctx.clip();
  ctx.translate(panelX, PANEL.top);
  paintScene(ctx, scene.id, alt, t);
  ctx.restore();
  roundRect(ctx, panelX, PANEL.top, PANEL.width, PANEL.height, 14);
  ctx.strokeStyle = 'rgba(160,225,255,0.75)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  roundRect(ctx, panelX + 16, PANEL.top + 14, alt ? 104 : 118, 32, 10);
  ctx.fillStyle = 'rgba(6,28,48,0.78)';
  ctx.fill();
  text(ctx, label, panelX + 16 + (alt ? 52 : 59), PANEL.top + 31, 16, '#eaffff', 'center', 800);
}

function ring(ctx, x, y, r, colour, width, dash = null) {
  ctx.save();
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  if (dash) ctx.setLineDash(dash);
  ctx.shadowColor = colour;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawMarkers(ctx, state, t) {
  const scene = SCENES[state.sceneIndex];
  scene.differences.forEach((d, i) => {
    const isFound = state.found.has(i);
    const reveal = state.mode === 'failed' && !isFound;
    if (!isFound && !reveal) return;
    const pulse = 1 + Math.sin(t * 3.4 + i) * 0.05;
    for (const panelX of [PANEL.left, PANEL.right]) {
      const x = panelX + d.x;
      const y = PANEL.top + d.y;
      if (isFound) {
        ring(ctx, x, y, d.r * 0.82 * pulse, '#ffd95e', 5);
        ring(ctx, x, y, d.r * 0.82 * pulse, 'rgba(255,255,255,0.85)', 1.8);
        ctx.fillStyle = '#ffd95e';
        ctx.beginPath();
        ctx.arc(x + d.r * 0.58, y - d.r * 0.58, 11, 0, Math.PI * 2);
        ctx.fill();
        text(ctx, '✓', x + d.r * 0.58, y - d.r * 0.58 + 1, 15, '#5c4300', 'center', 900);
      } else {
        ring(ctx, x, y, d.r * 0.82, '#3ee6d8', 4, [9, 7]);
      }
    }
  });

  if (state.hint && state.mode === 'playing') {
    const age = state.now - state.hint.startedAt;
    const shrink = Math.max(0.34, 1.9 - age * 0.85);
    for (const panelX of [PANEL.left, PANEL.right]) {
      ring(ctx, panelX + state.hint.x, PANEL.top + state.hint.y, 58 * shrink, '#3ee6d8', 5);
      ring(ctx, panelX + state.hint.x, PANEL.top + state.hint.y, 58 * shrink + 13, 'rgba(62,230,216,0.4)', 3);
    }
  }

  if (state.miss && state.now - state.miss.at < 0.65) {
    const { x, y } = state.miss;
    ctx.save();
    ctx.strokeStyle = '#ff5d6c';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.shadowColor = '#ff5d6c';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(x - 17, y - 17);
    ctx.lineTo(x + 17, y + 17);
    ctx.moveTo(x + 17, y - 17);
    ctx.lineTo(x - 17, y + 17);
    ctx.stroke();
    ctx.restore();
  }

  for (const p of state.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.colour;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (state.magnifier.visible && state.mode === 'playing') {
    const { panel, x, y } = state.magnifier;
    const mainX = (panel === 0 ? PANEL.left : PANEL.right) + x;
    const ghostX = (panel === 0 ? PANEL.right : PANEL.left) + x;
    ring(ctx, ghostX, PANEL.top + y, 34, 'rgba(160,225,255,0.45)', 2.4, [6, 6]);
    ring(ctx, mainX, PANEL.top + y, 34, '#ffffff', 3);
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(mainX - 12, PANEL.top + y);
    ctx.lineTo(mainX + 12, PANEL.top + y);
    ctx.moveTo(mainX, PANEL.top + y - 12);
    ctx.lineTo(mainX, PANEL.top + y + 12);
    ctx.stroke();
    ctx.restore();
  }
}

function drawFooter(ctx, state) {
  roundRect(ctx, 36, 652, 1208, 48, 14);
  ctx.fillStyle = 'rgba(8,34,58,0.9)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(140,220,255,0.4)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  if (state.toast && state.now < state.toast.until) {
    text(ctx, `✦ Found — ${state.toast.text}`, 640, 677, 23, '#ffe9a8', 'center', 800);
  } else {
    text(
      ctx,
      'Click a difference on either picture — it rings on both      H hint      Arrows + Enter mark      Tab hops panels      P pause      M mute',
      640, 677, 18, '#cfeaf8', 'center', 600,
    );
  }
}

function drawMenu(ctx, state, t) {
  text(ctx, 'MOONLIT AQUARIUM', 640, 64, 56, '#ffffff', 'center', 900);
  text(ctx, 'Six twin tanks. Every picture hides a handful of quiet changes — ring them all before the tide runs out.', 640, 112, 21, '#a8d8ee', 'center', 600);
  text(ctx, `${TOTAL_DIFFERENCES} differences hiding · best score ${state.bestScore}`, 640, 146, 18, '#7be0c8', 'center', 800);
  SCENES.forEach((scene, i) => {
    const rect = menuCardRect(i);
    const locked = i > state.unlocked;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 8;
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 18);
    ctx.fillStyle = '#0a2c4a';
    ctx.fill();
    ctx.restore();
    ctx.save();
    roundRect(ctx, rect.x + 8, rect.y + 8, rect.w - 16, 128, 12);
    ctx.clip();
    ctx.translate(rect.x + 8, rect.y + 8);
    ctx.scale((rect.w - 16) / PANEL.width, 128 / PANEL.height);
    paintScene(ctx, scene.id, false, t + i);
    ctx.restore();
    if (locked) {
      ctx.save();
      roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 18);
      ctx.fillStyle = 'rgba(4,18,34,0.62)';
      ctx.fill();
      ctx.restore();
      text(ctx, '🔒', rect.x + rect.w / 2, rect.y + 72, 40, '#ffffff', 'center');
    }
    text(ctx, `${i + 1}. ${scene.name}`, rect.x + 18, rect.y + 158, 25, '#ffffff', 'left', 800);
    text(ctx, scene.tagline, rect.x + 18, rect.y + 188, 15.5, '#a8c8dc', 'left', 600);
    const stars = state.stars[scene.id] || 0;
    text(ctx, '★'.repeat(stars) + '☆'.repeat(3 - stars), rect.x + rect.w - 18, rect.y + 158, 24, '#ffd95e', 'right', 900);
    text(ctx, `${scene.differences.length} to spot`, rect.x + rect.w - 18, rect.y + 188, 15.5, '#7be0c8', 'right', 800);
  });
  text(ctx, 'Click a tank, or press 1–6. Sound starts on your first click.', 640, 692, 17, '#8fb8cc', 'center', 600);
}

function drawOverlay(ctx, state) {
  const scene = SCENES[state.sceneIndex];
  ctx.fillStyle = 'rgba(3,14,28,0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  roundRect(ctx, 380, 196, 520, 372, 24);
  ctx.fillStyle = 'rgba(9,40,68,0.97)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(140,220,255,0.8)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  if (state.mode === 'paused') {
    text(ctx, 'Paused', 640, 300, 52, '#ffffff', 'center', 900);
    text(ctx, 'The fish are holding their breath.', 640, 356, 21, '#a8d8ee', 'center', 600);
    drawButton(ctx, OVERLAY_BUTTONS.primary, 'Resume');
    drawButton(ctx, OVERLAY_BUTTONS.secondary, 'Tank menu');
    return;
  }
  if (state.mode === 'complete') {
    const stars = state.lastStars;
    text(ctx, scene.name, 640, 248, 24, '#8fd8f2', 'center', 800);
    text(ctx, 'Tank complete!', 640, 296, 50, '#ffffff', 'center', 900);
    text(ctx, '★'.repeat(stars) + '☆'.repeat(3 - stars), 640, 356, 54, '#ffd95e', 'center', 900);
    text(ctx, `Score ${state.score} · time bonus +${state.lastBonus}`, 640, 408, 22, '#ffe9a8', 'center', 800);
    text(ctx, state.sceneIndex === SCENES.length - 1 ? 'Every tank in the aquarium is solved. Bravo!' : 'The next tank is unlocked.', 640, 444, 19, '#a8d8ee', 'center', 600);
    drawButton(ctx, OVERLAY_BUTTONS.primary, state.sceneIndex === SCENES.length - 1 ? 'Play again' : 'Next tank →');
    drawButton(ctx, OVERLAY_BUTTONS.secondary, 'Tank menu');
    return;
  }
  // failed
  const left = scene.differences.length - state.found.size;
  text(ctx, scene.name, 640, 248, 24, '#8fd8f2', 'center', 800);
  text(ctx, 'The tide ran out', 640, 296, 50, '#ffffff', 'center', 900);
  text(ctx, `${left} difference${left === 1 ? '' : 's'} stayed hidden — ringed in teal behind this card.`, 640, 356, 20, '#a8d8ee', 'center', 600);
  text(ctx, `Score ${state.score}`, 640, 408, 22, '#ffe9a8', 'center', 800);
  drawButton(ctx, OVERLAY_BUTTONS.primary, 'Try again');
  drawButton(ctx, OVERLAY_BUTTONS.secondary, 'Tank menu');
}

export function drawGame(ctx, state) {
  const t = state.frozenTime ?? state.now;
  ctx.save();
  if (state.shakeUntil && state.now < state.shakeUntil) {
    const k = (state.shakeUntil - state.now) * 22;
    ctx.translate(Math.sin(state.now * 90) * k * 0.4, Math.cos(state.now * 110) * k * 0.3);
  }
  drawWall(ctx, t);
  if (state.mode === 'menu') {
    drawMenu(ctx, state, t);
  } else {
    drawHud(ctx, state);
    drawPanel(ctx, state, PANEL.left, false, 'ORIGINAL', t);
    drawPanel(ctx, state, PANEL.right, true, 'THE TWIN', t);
    drawMarkers(ctx, state, t);
    drawFooter(ctx, state);
    if (state.mode !== 'playing') drawOverlay(ctx, state);
  }
  ctx.restore();
}
