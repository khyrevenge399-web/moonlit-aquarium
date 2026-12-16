// Moonlit Aquarium — the paintings.
//
// Each tank is drawn procedurally on canvas, twice: the original and its
// twin. The twin (`alt`) carries the scene's hidden changes, exactly where
// config.js says they hide. No image files, no fonts, no network: every
// fish, frond and bubble is a path drawn here.

const TAU = Math.PI * 2;

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function water(ctx, top, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, 480);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 584, 480);
}

function lightRays(ctx, colour, count, t) {
  ctx.save();
  ctx.globalAlpha = 0.1;
  ctx.fillStyle = colour;
  for (let i = 0; i < count; i++) {
    const x = 40 + i * (520 / count) + Math.sin(t * 0.4 + i) * 8;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 34, 0);
    ctx.lineTo(x + 96, 480);
    ctx.lineTo(x + 18, 480);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function plankton(ctx, seed, count, colour, alpha) {
  const rnd = seeded(seed);
  ctx.save();
  ctx.fillStyle = colour;
  for (let i = 0; i < count; i++) {
    ctx.globalAlpha = alpha * (0.35 + rnd() * 0.65);
    ctx.beginPath();
    ctx.arc(rnd() * 584, rnd() * 480, 1 + rnd() * 2.2, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function sand(ctx, colour, dark, seed) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, 430);
  ctx.bezierCurveTo(140, 404, 300, 442, 584, 418);
  ctx.lineTo(584, 480);
  ctx.lineTo(0, 480);
  ctx.closePath();
  ctx.fill();
  const rnd = seeded(seed);
  ctx.fillStyle = dark;
  for (let i = 0; i < 90; i++) {
    ctx.globalAlpha = 0.16 + rnd() * 0.2;
    ctx.beginPath();
    ctx.ellipse(rnd() * 584, 428 + rnd() * 46, 2 + rnd() * 5, 1.2 + rnd() * 2, 0, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function rock(ctx, x, y, w, h, colour, shade) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.bezierCurveTo(x - w / 2, y - h, x - w / 6, y - h * 1.15, x + w / 8, y - h);
  ctx.bezierCurveTo(x + w / 2.4, y - h * 0.8, x + w / 2, y - h * 0.3, x + w / 2, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.ellipse(x - w / 6, y - h * 0.62, w / 4.4, h / 3.4, -0.4, 0, TAU);
  ctx.fill();
}

function bubble(ctx, x, y, r) {
  ctx.save();
  ctx.strokeStyle = 'rgba(235,250,255,0.85)';
  ctx.lineWidth = 1.6;
  ctx.fillStyle = 'rgba(210,240,255,0.16)';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.arc(x - r * 0.36, y - r * 0.38, Math.max(1.2, r * 0.2), 0, TAU);
  ctx.fill();
  ctx.restore();
}

function bubbleColumn(ctx, x, y, count, t, spread = 8) {
  for (let i = 0; i < count; i++) {
    const rise = ((t * 14 + i * 37) % 150);
    bubble(ctx, x + Math.sin(t * 1.4 + i * 1.7) * spread, y - rise, 3.5 + (i % 3) * 1.8);
  }
}

function fish(ctx, x, y, size, body, fin, flip = 1, stripes = null, t = 0) {
  const wag = Math.sin(t * 5 + x * 0.05) * 0.14;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  ctx.fillStyle = fin;
  ctx.save();
  ctx.rotate(wag);
  ctx.beginPath();
  ctx.moveTo(-size * 0.82, 0);
  ctx.lineTo(-size * 1.34, -size * 0.52);
  ctx.lineTo(-size * 1.22, 0);
  ctx.lineTo(-size * 1.34, size * 0.52);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, 0, size, size * 0.56, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.ellipse(-size * 0.08, -size * 0.52, size * 0.42, size * 0.22, -0.35, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(size * 0.18, size * 0.3, size * 0.34, size * 0.17, 0.7, 0, TAU);
  ctx.fill();
  if (stripes) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, size, size * 0.56, 0, 0, TAU);
    ctx.clip();
    ctx.fillStyle = stripes;
    for (const sx of [-0.52, -0.14, 0.26]) ctx.fillRect(size * sx, -size * 0.6, size * 0.17, size * 1.2);
    ctx.restore();
  }
  ctx.fillStyle = '#10222e';
  ctx.beginPath();
  ctx.arc(size * 0.58, -size * 0.14, Math.max(2, size * 0.11), 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(size * 0.62, -size * 0.19, Math.max(0.9, size * 0.045), 0, TAU);
  ctx.fill();
  ctx.restore();
}

function coralBranch(ctx, x, y, h, colour, tip, lean = 0) {
  ctx.save();
  ctx.strokeStyle = colour;
  ctx.lineCap = 'round';
  const branch = (bx, by, len, angle, width, depth) => {
    const ex = bx + Math.sin(angle) * len;
    const ey = by - Math.cos(angle) * len;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.fillStyle = tip;
    ctx.beginPath();
    ctx.arc(ex, ey, width * 0.72, 0, TAU);
    ctx.fill();
    if (depth <= 0) return;
    branch(ex, ey, len * 0.68, angle - 0.42, width * 0.72, depth - 1);
    branch(ex, ey, len * 0.62, angle + 0.38, width * 0.68, depth - 1);
  };
  branch(x, y, h, lean, 11, 3);
  ctx.restore();
}

function fanCoral(ctx, x, y, r, colour) {
  ctx.save();
  ctx.strokeStyle = colour;
  ctx.globalAlpha = 0.75;
  ctx.lineWidth = 1.6;
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI + (i / 10) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    ctx.stroke();
  }
  for (const f of [0.4, 0.65, 0.88]) {
    ctx.beginPath();
    ctx.arc(x, y, r * f, Math.PI, TAU);
    ctx.stroke();
  }
  ctx.restore();
}

function anemone(ctx, x, y, colour, tip, t) {
  ctx.save();
  ctx.strokeStyle = colour;
  ctx.lineCap = 'round';
  ctx.lineWidth = 5;
  for (let i = -5; i <= 5; i++) {
    const sway = Math.sin(t * 1.8 + i * 0.8 + x) * 5;
    ctx.beginPath();
    ctx.moveTo(x + i * 5, y);
    ctx.quadraticCurveTo(x + i * 7 + sway, y - 18, x + i * 9 + sway * 1.6, y - 30 - Math.abs(5 - Math.abs(i)) * 2);
    ctx.stroke();
    ctx.fillStyle = tip;
    ctx.beginPath();
    ctx.arc(x + i * 9 + sway * 1.6, y - 30 - Math.abs(5 - Math.abs(i)) * 2, 3.4, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function starfish(ctx, x, y, r, colour, dot, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = colour;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i / 10) * TAU;
    const rad = i % 2 === 0 ? r : r * 0.46;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = dot;
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i / 5) * TAU;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, r * 0.09, 0, TAU);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.13, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function seahorse(ctx, x, y, colour, belly, t) {
  const bob = Math.sin(t * 1.6 + x) * 4;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(0, 6, 17, 30, 0.25, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(12, -26, 13, 12, 0.3, 0, TAU);
  ctx.fill();
  ctx.fillRect(20, -30, 20, 7);
  ctx.beginPath();
  ctx.arc(40, -26, 4.5, 0, TAU);
  ctx.fill();
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-6 + i * 4, -36 + i * 2);
    ctx.lineTo(-12 + i * 4, -48 + i * 2);
    ctx.lineTo(0 + i * 4, -38 + i * 2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = colour;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, 32);
  ctx.bezierCurveTo(-26, 44, -30, 66, -8, 68);
  ctx.bezierCurveTo(8, 70, 10, 54, -2, 54);
  ctx.stroke();
  ctx.fillStyle = belly;
  ctx.beginPath();
  ctx.ellipse(9, 10, 10, 22, 0.25, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.ellipse(-18, 2, 16, 8, -0.7 + Math.sin(t * 7) * 0.25, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#10222e';
  ctx.beginPath();
  ctx.arc(15, -29, 3, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function kelp(ctx, x, base, h, colour, leaf, t, leaves = 7) {
  ctx.save();
  ctx.strokeStyle = colour;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, base);
  for (let i = 1; i <= 8; i++) {
    ctx.lineTo(x + Math.sin(t * 0.9 + i * 0.9 + x) * 9 * (i / 8), base - (h / 8) * i);
  }
  ctx.stroke();
  ctx.fillStyle = leaf;
  for (let i = 0; i < leaves; i++) {
    const f = (i + 1) / (leaves + 1);
    const lx = x + Math.sin(t * 0.9 + f * 7 + x) * 9 * f;
    const ly = base - h * f;
    const side = i % 2 === 0 ? 1 : -1;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(side * (0.75 + Math.sin(t * 1.3 + i) * 0.12));
    ctx.beginPath();
    ctx.ellipse(side * 24, 0, 27, 8, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function crab(ctx, x, y, colour, dark, clawsUp = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = dark;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(side * 22, 6 + i * 4);
      ctx.lineTo(side * (40 + i * 4), 16 + i * 7);
      ctx.stroke();
    }
    const cy = clawsUp ? -34 : -12;
    ctx.beginPath();
    ctx.moveTo(side * 20, -4);
    ctx.lineTo(side * 38, cy + 12);
    ctx.stroke();
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.ellipse(side * 44, cy, 15, 11, side * 0.5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.ellipse(side * 52, cy - 6, 8, 5, side * 0.8, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(0, 0, 30, 20, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = dark;
  ctx.globalAlpha = 0.35;
  ctx.beginPath();
  ctx.ellipse(0, -6, 20, 10, 0, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = dark;
  ctx.lineWidth = 3;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 9, -16);
    ctx.lineTo(side * 11, -28);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(side * 11, -30, 6, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#10222e';
    ctx.beginPath();
    ctx.arc(side * 11, -30, 3, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function clam(ctx, x, y, shell, open, pearl) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = shell;
  ctx.beginPath();
  ctx.ellipse(0, 8, 42, 22, 0, 0, Math.PI);
  ctx.fill();
  ctx.save();
  ctx.rotate(open ? -0.72 : -0.08);
  ctx.beginPath();
  ctx.ellipse(0, -4, 42, 24, 0, Math.PI, TAU);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(60,30,60,0.35)';
  ctx.lineWidth = 2.4;
  for (const f of [-0.7, -0.35, 0, 0.35, 0.7]) {
    ctx.beginPath();
    ctx.moveTo(f * 14, 24);
    ctx.lineTo(f * 40, 2);
    ctx.stroke();
  }
  if (open && pearl) {
    const g = ctx.createRadialGradient(-4, -8, 2, 0, -4, 15);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(1, '#cbb8e8');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, -4, 13, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function jelly(ctx, x, y, r, colour, glow, t, spots = false, longTentacle = false) {
  const pulse = 1 + Math.sin(t * 1.7 + x * 0.04) * 0.05;
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 0.8 + x) * 5);
  ctx.scale(pulse, 2 - pulse);
  const g = ctx.createRadialGradient(0, -r * 0.4, r * 0.1, 0, 0, r * 1.25);
  g.addColorStop(0, glow);
  g.addColorStop(1, colour);
  ctx.globalAlpha = 0.88;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, Math.PI, TAU);
  ctx.bezierCurveTo(r, r * 0.34, r * 0.55, r * 0.2, r * 0.3, r * 0.36);
  ctx.bezierCurveTo(r * 0.05, r * 0.52, -r * 0.2, r * 0.2, -r * 0.45, r * 0.36);
  ctx.bezierCurveTo(-r * 0.72, r * 0.52, -r, r * 0.34, -r, 0);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(-r * 0.36, -r * 0.52, r * 0.3, r * 0.17, -0.5, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
  if (spots) {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (const [sx, sy, sr] of [[-0.45, -0.35, 0.13], [0.05, -0.62, 0.16], [0.48, -0.3, 0.12], [0.22, -0.12, 0.1]]) {
      ctx.beginPath();
      ctx.arc(sx * r, sy * r, sr * r, 0, TAU);
      ctx.fill();
    }
  }
  ctx.strokeStyle = colour;
  ctx.lineCap = 'round';
  for (let i = -3; i <= 3; i++) {
    const len = r * (1.25 + (3 - Math.abs(i)) * 0.16) * (longTentacle && i === 1 ? 1.75 : 1);
    ctx.lineWidth = Math.max(2.4, r * 0.07);
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.moveTo(i * r * 0.24, r * 0.3);
    ctx.bezierCurveTo(
      i * r * 0.24 + Math.sin(t * 2 + i) * 8, r * 0.3 + len * 0.4,
      i * r * 0.24 - Math.sin(t * 2 + i) * 8, r * 0.3 + len * 0.72,
      i * r * 0.24 + Math.sin(t * 1.6 + i * 1.4) * 10, r * 0.3 + len,
    );
    ctx.stroke();
  }
  ctx.restore();
}

function turtle(ctx, x, y, size, shell, skin, t, missingSpot = false) {
  const paddle = Math.sin(t * 2.2 + x) * 0.3;
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 0.9 + x) * 4);
  ctx.fillStyle = skin;
  for (const [fx, fy, rot] of [[-0.55, 0.42, 0.7 + paddle], [0.62, 0.4, -0.6 - paddle], [-0.72, -0.28, 2.5 - paddle], [0.78, -0.3, -2.4 + paddle]]) {
    ctx.save();
    ctx.translate(fx * size, fy * size);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(size * 0.3, 0, size * 0.34, size * 0.15, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.ellipse(size * 1.12, -size * 0.08, size * 0.3, size * 0.24, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#10222e';
  ctx.beginPath();
  ctx.arc(size * 1.26, -size * 0.16, size * 0.055, 0, TAU);
  ctx.fill();
  const g = ctx.createRadialGradient(-size * 0.3, -size * 0.35, size * 0.1, 0, 0, size * 1.1);
  g.addColorStop(0, '#8fd0a0');
  g.addColorStop(1, shell);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, size, size * 0.68, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(24,64,40,0.55)';
  ctx.lineWidth = 3;
  const plates = [[0, 0, 0.34], [-0.52, -0.2, 0.26], [0.52, -0.2, 0.26], [-0.5, 0.3, 0.24], [0.5, 0.3, 0.24], [0, -0.46, 0.22]];
  plates.forEach(([px, py, pr], i) => {
    if (missingSpot && i === 0) return;
    ctx.fillStyle = 'rgba(30,90,52,0.5)';
    ctx.beginPath();
    ctx.ellipse(px * size, py * size, pr * size, pr * size * 0.78, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
  });
  ctx.restore();
}

function chest(ctx, x, y, open) {
  ctx.save();
  ctx.translate(x, y);
  if (open) {
    ctx.fillStyle = '#ffd95e';
    ctx.beginPath();
    ctx.ellipse(0, -18, 46, 17, 0, Math.PI, TAU);
    ctx.fill();
    ctx.fillStyle = '#fff0a0';
    for (const [cx, cy] of [[-28, -26], [-8, -34], [14, -30], [30, -22], [0, -22]]) {
      ctx.beginPath();
      ctx.arc(cx, cy, 7, 0, TAU);
      ctx.fill();
    }
    ctx.save();
    ctx.translate(-52, -14);
    ctx.rotate(-0.62);
    ctx.fillStyle = '#7a4a26';
    ctx.fillRect(0, -26, 104, 28);
    ctx.fillStyle = '#5d3719';
    ctx.fillRect(0, -26, 104, 7);
    ctx.restore();
  } else {
    ctx.fillStyle = '#7a4a26';
    ctx.beginPath();
    ctx.ellipse(0, -14, 54, 30, 0, Math.PI, TAU);
    ctx.fill();
    ctx.fillStyle = '#5d3719';
    ctx.fillRect(-54, -18, 108, 8);
  }
  ctx.fillStyle = '#8a572c';
  ctx.fillRect(-54, -14, 108, 52);
  ctx.fillStyle = '#6e421f';
  for (const px of [-54, -18, 18]) ctx.fillRect(px, -14, 7, 52);
  ctx.fillStyle = '#3d3d4a';
  ctx.fillRect(-54, 30, 108, 8);
  ctx.fillStyle = '#ffd95e';
  ctx.fillRect(-10, -16, 20, 26);
  ctx.fillStyle = '#8a6a14';
  ctx.beginPath();
  ctx.arc(0, -4, 4.5, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function octopus(ctx, x, y, colour, t, tucked = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = colour;
  ctx.lineCap = 'round';
  const arms = tucked ? 6 : 7;
  for (let i = 0; i < arms; i++) {
    const fx = -42 + i * (84 / Math.max(1, arms - 1));
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(fx * 0.6, 18);
    ctx.bezierCurveTo(fx, 38, fx + Math.sin(t * 2 + i * 1.6) * 12, 52, fx + (i % 2 ? 16 : -16), 62);
    ctx.stroke();
  }
  const g = ctx.createRadialGradient(-14, -34, 8, 0, -8, 62);
  g.addColorStop(0, '#ffb3c8');
  g.addColorStop(1, colour);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, -12, 46, 42, 0, Math.PI, TAU);
  ctx.bezierCurveTo(46, 22, 26, 30, 0, 30);
  ctx.bezierCurveTo(-26, 30, -46, 22, -46, -12);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (const [sx, sy] of [[-22, -38], [6, -48], [24, -28]]) {
    ctx.beginPath();
    ctx.arc(sx, sy, 5, 0, TAU);
    ctx.fill();
  }
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(side * 17, -12, 9, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#241428';
    ctx.beginPath();
    ctx.arc(side * 17, -11, 4.6, 0, TAU);
    ctx.fill();
  }
  ctx.strokeStyle = '#7a2a4a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 4, 9, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

function crystal(ctx, x, y, h, colour, glow) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(-13, 0);
  ctx.lineTo(-6, -h * 0.72);
  ctx.lineTo(2, -h);
  ctx.lineTo(12, -h * 0.6);
  ctx.lineTo(14, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = glow;
  ctx.globalAlpha = 0.75;
  ctx.beginPath();
  ctx.moveTo(2, -h);
  ctx.lineTo(12, -h * 0.6);
  ctx.lineTo(14, 0);
  ctx.lineTo(3, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function glowDot(ctx, x, y, r, colour) {
  const g = ctx.createRadialGradient(x, y, 1, x, y, r * 3.2);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = 0.85;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r * 3.2, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------- scenes

function paintReef(ctx, alt, t) {
  water(ctx, '#37b8c9', '#14607e');
  lightRays(ctx, '#d8fbff', 5, t);
  plankton(ctx, 11, 70, '#eaffff', 0.5);
  rock(ctx, 90, 448, 230, 92, '#5d7d8c', '#7fa0ae');
  rock(ctx, 500, 452, 250, 110, '#54707f', '#7b99a8');
  sand(ctx, '#ecd9a8', '#c9ad72', 12);
  fanCoral(ctx, 66, 420, 74, '#c86dd7');
  fanCoral(ctx, 540, 404, 60, '#ff8fab');
  coralBranch(ctx, 512, 438, 62, '#ff7d9c', '#ffd1dc', 0.1);
  if (!alt) coralBranch(ctx, 502, 356, 34, '#ff5d8f', '#ffe3ec', -0.5);
  coralBranch(ctx, 150, 444, 52, '#ff9e5e', '#ffe0bd', -0.12);
  coralBranch(ctx, 356, 450, 44, '#b388ff', '#e4d7ff', 0.16);
  anemone(ctx, 250, 438, '#ff8fab', '#fff0f5', t);
  anemone(ctx, 430, 446, '#4dd0c4', '#e0fffa', t + 2);
  starfish(ctx, 302, 398, 30, alt ? '#1fb6a6' : '#8e5bd6', '#ffe9a8', 0.4);
  starfish(ctx, 96, 452, 19, '#ff9e5e', '#fff1d6', 1.1);
  clam(ctx, 408, 448, '#c98bb9', false, false);
  fish(ctx, 118, 148, 34, alt ? '#ff7b33' : '#ffd93b', alt ? '#d6531a' : '#f2a81d', 1, null, t);
  fish(ctx, 330, 108, 26, '#3ec6e0', '#1d7fa8', 1, '#eaffff', t + 1);
  fish(ctx, 452, 196, 22, '#ff8fab', '#d6537a', -1, null, t + 2);
  fish(ctx, 238, 66, 17, '#7be0a3', '#2f9e63', 1, null, t + 3);
  fish(ctx, 520, 120, 16, '#ffd93b', '#f2a81d', -1, '#ff7b33', t + 4);
  seahorse(ctx, 208, 272, alt ? '#ff7fae' : '#f2b33d', alt ? '#ffd1e3' : '#ffe3a3', t);
  if (!alt) bubble(ctx, 458, 92, 14);
  bubble(ctx, 482, 66, 8);
  bubble(ctx, 436, 62, 6);
  bubbleColumn(ctx, 84, 330, 5, t);
  bubbleColumn(ctx, 548, 300, 4, t + 3);
}

function paintKelp(ctx, alt, t) {
  water(ctx, '#2e9e7b', '#0d4d43');
  lightRays(ctx, '#d9ffe8', 4, t);
  plankton(ctx, 21, 80, '#eafff2', 0.45);
  rock(ctx, 120, 452, 280, 86, '#3f6b5e', '#5d8a7a');
  rock(ctx, 486, 456, 240, 100, '#37594f', '#557a6c');
  sand(ctx, '#d9c491', '#b39b62', 22);
  kelp(ctx, 52, 462, 392, '#1d7a4f', '#35b06f', t, 8);
  kelp(ctx, 150, 466, 330, '#176344', '#2c9a5f', t + 1.4, 7);
  kelp(ctx, 482, 464, 368, '#1d7a4f', '#35b06f', t + 2.2, alt ? 5 : 8);
  kelp(ctx, 552, 460, 300, '#14553a', '#278754', t + 0.7, 6);
  kelp(ctx, 300, 468, 240, '#176344', '#2c9a5f', t + 3.1, 5);
  anemone(ctx, 220, 446, '#7be0a3', '#eafff2', t);
  starfish(ctx, 386, 440, 21, '#ffb35e', '#fff1d6', 0.8);
  fish(ctx, 96, 112, 32, '#ffd93b', '#e08a1d', 1, alt ? null : '#274156', t);
  fish(ctx, 392, 232, 24, '#4dd0c4', '#17808a', -1, null, t + 1);
  fish(ctx, 196, 300, 19, '#ff8fab', '#d6537a', 1, '#ffffff', t + 2);
  fish(ctx, 520, 150, 17, '#a8e063', '#4d9e2f', -1, null, t + 3);
  if (alt) jelly(ctx, 252, 182, 30, '#c86dd7', '#f3d9ff', t, false);
  crab(ctx, 424, 138, alt ? '#3ec6b8' : '#e4572e', alt ? '#14707a' : '#9c3418', false);
  rock(ctx, 424, 196, 150, 34, '#4a7264', '#67907f');
  clam(ctx, 162, 362, '#b388d9', alt, true);
  if (alt) {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU;
      bubble(ctx, 332 + Math.cos(a) * 24, 88 + Math.sin(a) * 20, 6.5);
    }
  } else {
    bubble(ctx, 332, 88, 7);
    bubble(ctx, 352, 70, 5);
  }
  bubbleColumn(ctx, 262, 420, 5, t + 1);
}

function paintGalleon(ctx, alt, t) {
  water(ctx, '#1d5f8a', '#0a2e4a');
  lightRays(ctx, '#bfeaff', 3, t);
  plankton(ctx, 31, 90, '#dff6ff', 0.4);
  sand(ctx, '#cbb27e', '#a08454', 32);
  // hull
  ctx.fillStyle = '#5d3a1e';
  ctx.beginPath();
  ctx.moveTo(70, 300);
  ctx.lineTo(520, 300);
  ctx.bezierCurveTo(500, 392, 430, 430, 300, 434);
  ctx.bezierCurveTo(180, 434, 100, 396, 70, 300);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6e4626';
  ctx.fillRect(62, 282, 466, 26);
  ctx.strokeStyle = 'rgba(30,16,6,0.5)';
  ctx.lineWidth = 3;
  for (const y of [336, 368, 400]) {
    ctx.beginPath();
    ctx.moveTo(92, y);
    ctx.bezierCurveTo(240, y + 16, 400, y + 14, 498, y - 8);
    ctx.stroke();
  }
  // portholes
  for (let i = 0; i < 5; i++) {
    const px = 150 + i * 76;
    const lit = !(alt && i === 2);
    ctx.fillStyle = '#2c2c38';
    ctx.beginPath();
    ctx.arc(px, 356, 17, 0, TAU);
    ctx.fill();
    ctx.fillStyle = lit ? '#ffd95e' : '#12242f';
    ctx.beginPath();
    ctx.arc(px, 356, 12, 0, TAU);
    ctx.fill();
    if (lit) glowDot(ctx, px, 356, 4, 'rgba(255,217,94,0.55)');
  }
  // masts, sails, flag
  ctx.strokeStyle = '#4a2c14';
  ctx.lineCap = 'round';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(190, 292);
  ctx.lineTo(178, 84);
  ctx.stroke();
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(404, 292);
  ctx.lineTo(416, 118);
  ctx.stroke();
  ctx.fillStyle = 'rgba(240,230,205,0.92)';
  ctx.beginPath();
  ctx.moveTo(184, 110);
  ctx.bezierCurveTo(252, 128, 258, 196, 188, 228);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(412, 140);
  ctx.bezierCurveTo(462, 154, 466, 206, 414, 232);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = alt ? '#1fb6a6' : '#e4572e';
  ctx.beginPath();
  ctx.moveTo(178, 84);
  ctx.lineTo(148, 118);
  ctx.lineTo(180, 124);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(220,235,245,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(178, 88);
  ctx.lineTo(82, 288);
  ctx.moveTo(416, 122);
  ctx.lineTo(512, 288);
  ctx.stroke();
  if (!alt) {
    ctx.strokeStyle = '#2c2c38';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(416, 122);
    ctx.lineTo(456, 140);
    ctx.stroke();
    ctx.fillStyle = '#3d3d4a';
    ctx.fillRect(444, 140, 24, 34);
    glowDot(ctx, 456, 158, 7, 'rgba(255,201,71,0.9)');
  }
  chest(ctx, 122, 352, alt);
  octopus(ctx, 382, 382, '#e56b9a', t, alt);
  // cannonballs
  ctx.fillStyle = '#2c2c38';
  const balls = alt ? [[488, 356], [524, 356]] : [[488, 356], [524, 356], [506, 332]];
  for (const [bx, by] of balls) {
    ctx.beginPath();
    ctx.arc(bx, by, 17, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(bx - 6, by - 6, 5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#2c2c38';
  }
  // fish school
  const school = [[242, 302], [286, 282], [210, 272], [322, 312], [262, 332]];
  school.forEach(([fx, fy], i) => {
    if (alt && i === 0) return;
    fish(ctx, fx, fy, 15, '#9adbe8', '#3e8fb0', 1, null, t + i);
  });
  fish(ctx, 96, 168, 21, '#ffb35e', '#d67a1d', 1, '#7a3b12', t + 2);
  coralBranch(ctx, 548, 452, 40, '#ff7d9c', '#ffd1dc', 0.2);
  starfish(ctx, 262, 448, 18, '#ff8fab', '#fff0f5', 0.5);
  bubbleColumn(ctx, 64, 300, 5, t);
  bubbleColumn(ctx, 540, 260, 4, t + 2);
}

function paintJelly(ctx, alt, t) {
  water(ctx, '#4a3a8a', '#170f38');
  plankton(ctx, 41, 140, '#e6dcff', 0.65);
  rock(ctx, 110, 462, 300, 76, '#32265e', '#4a3a80');
  rock(ctx, 490, 466, 260, 88, '#2a1f52', '#42336e');
  sand(ctx, '#5a4a86', '#42336e', 42);
  coralBranch(ctx, 196, 452, 42, '#8e6bd8', '#d9c8ff', -0.1);
  coralBranch(ctx, 470, 456, 36, '#c86dd7', '#f3d9ff', 0.14);
  // mushroom coral
  ctx.fillStyle = alt ? '#1fb6a6' : '#ff7d9c';
  ctx.beginPath();
  ctx.ellipse(92, 392, 44, 26, 0, Math.PI, TAU);
  ctx.fill();
  ctx.fillRect(78, 392, 28, 34);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (const [sx, sy] of [[70, 380], [96, 372], [116, 384]]) {
    ctx.beginPath();
    ctx.arc(sx, sy, 5, 0, TAU);
    ctx.fill();
  }
  jelly(ctx, 132, 132, 56, alt ? '#7b4fd0' : '#ff7fae', alt ? '#c9a8ff' : '#ffd1e3', t);
  if (!alt) jelly(ctx, 302, 92, 32, '#4dd0c4', '#d9fff8', t + 1);
  jelly(ctx, 452, 182, 48, '#ffb35e', '#ffe9c4', t + 2, !alt);
  jelly(ctx, 202, 302, 42, '#6db3f2', '#d6ecff', t + 3, false, alt);
  jelly(ctx, 512, 360, 28, '#c86dd7', '#f3d9ff', t + 4);
  jelly(ctx, 352, 252, 24, '#ff8fab', '#ffe3ec', t + 5);
  if (alt) glowDot(ctx, 402, 342, 7, 'rgba(255,240,160,0.95)');
  else glowDot(ctx, 402, 342, 3, 'rgba(180,170,230,0.5)');
  glowDot(ctx, 286, 392, 4, 'rgba(160,230,255,0.8)');
  glowDot(ctx, 540, 250, 4, 'rgba(255,190,230,0.8)');
  fish(ctx, 330, 420, 16, '#9adbe8', '#3e8fb0', -1, null, t);
  bubble(ctx, 512, 92, 10);
  bubble(ctx, 534, 66, 7);
  if (alt) {
    bubble(ctx, 492, 66, 8);
    bubble(ctx, 512, 40, 6);
    bubble(ctx, 490, 116, 6);
  }
  bubbleColumn(ctx, 60, 300, 4, t + 1);
}

function paintCove(ctx, alt, t) {
  water(ctx, '#43c6c0', '#17708a');
  lightRays(ctx, '#eafffb', 5, t);
  plankton(ctx, 51, 70, '#eaffff', 0.5);
  sand(ctx, '#f2e2b0', '#d3b878', 52);
  rock(ctx, 540, 452, 190, 80, '#6b8a94', '#8fb0ba');
  kelp(ctx, 44, 462, 250, '#1d7a4f', '#35b06f', t, 6);
  kelp(ctx, 548, 458, 210, '#176344', '#2c9a5f', t + 2, 5);
  anemone(ctx, 392, 448, '#ff8fab', '#fff0f5', t);
  turtle(ctx, 202, 172, 74, '#2f7a4a', '#7fc98f', t, alt);
  if (!alt) turtle(ctx, 422, 122, 38, '#35855a', '#8fd6a0', t + 2);
  fish(ctx, 262, 82, 24, alt ? '#cfd8dc' : '#ffd93b', alt ? '#8a9ba3' : '#f2a81d', 1, null, t);
  fish(ctx, 120, 92, 18, '#3ec6e0', '#1d7fa8', 1, '#ffffff', t + 1);
  fish(ctx, 502, 196, 17, '#ff8fab', '#d6537a', -1, null, t + 3);
  crab(ctx, 112, 322, '#e4572e', '#9c3418', alt);
  starfish(ctx, 300, 386, 20, '#ff9e5e', '#fff1d6', 0.6);
  if (alt) starfish(ctx, 332, 362, 24, '#c86dd7', '#f3d9ff', 1.2);
  else starfish(ctx, 368, 398, 15, '#ffb35e', '#fff1d6', 0.2);
  // sea flower
  ctx.strokeStyle = '#1d7a4f';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(502, 330);
  ctx.quadraticCurveTo(494, 296, 502, 268);
  ctx.stroke();
  if (alt) {
    ctx.fillStyle = '#d6537a';
    ctx.beginPath();
    ctx.ellipse(502, 262, 13, 22, 0, 0, TAU);
    ctx.fill();
  } else {
    ctx.fillStyle = '#ff8fab';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      ctx.beginPath();
      ctx.ellipse(502 + Math.cos(a) * 17, 262 + Math.sin(a) * 17, 15, 9, a, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#ffd93b';
    ctx.beginPath();
    ctx.arc(502, 262, 10, 0, TAU);
    ctx.fill();
  }
  clam(ctx, 462, 402, '#d9a8c8', true, !alt);
  // sand dollar
  ctx.save();
  ctx.translate(152, 432);
  ctx.rotate(alt ? 0.9 : 0.15);
  ctx.fillStyle = alt ? '#e8dcc0' : '#fff6e0';
  ctx.beginPath();
  ctx.ellipse(0, 0, 30, 24, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#c9b088';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i / 5) * TAU;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 20, Math.sin(a) * 15);
    ctx.stroke();
  }
  ctx.restore();
  bubbleColumn(ctx, 330, 300, 5, t);
  bubbleColumn(ctx, 84, 260, 4, t + 3);
}

function paintTrench(ctx, alt, t) {
  water(ctx, '#0d2138', '#02060f');
  plankton(ctx, 61, 160, '#bfeaff', 0.7);
  rock(ctx, 100, 466, 320, 96, '#16283e', '#243a56');
  rock(ctx, 500, 470, 280, 110, '#122136', '#20344e');
  sand(ctx, '#1c2f47', '#101e30', 62);
  // hydrothermal vent
  ctx.fillStyle = '#243a56';
  ctx.beginPath();
  ctx.moveTo(438, 430);
  ctx.lineTo(462, 268);
  ctx.lineTo(486, 268);
  ctx.lineTo(512, 430);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.globalAlpha = alt ? 0.16 : 0.5;
  ctx.fillStyle = '#9fb6c9';
  for (let i = 0; i < (alt ? 3 : 8); i++) {
    const yy = 252 - i * 22;
    ctx.beginPath();
    ctx.ellipse(474 + Math.sin(t * 1.2 + i * 1.4) * 12, yy, 15 + i * 4, 12 + i * 2, 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  glowDot(ctx, 474, 262, 6, 'rgba(255,140,60,0.9)');
  // anglerfish
  ctx.save();
  ctx.translate(142, 142 + Math.sin(t * 0.8) * 5);
  ctx.fillStyle = '#2a3d5c';
  ctx.beginPath();
  ctx.ellipse(0, 0, 62, 44, 0, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-56, 0);
  ctx.lineTo(-96, -30);
  ctx.lineTo(-88, 0);
  ctx.lineTo(-96, 30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#16283e';
  ctx.beginPath();
  ctx.ellipse(38, 14, 30, 20, 0.2, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#eaffff';
  for (let i = 0; i < 6; i++) {
    const tx = 18 + i * 9;
    ctx.beginPath();
    ctx.moveTo(tx, 2);
    ctx.lineTo(tx + 4, 16);
    ctx.lineTo(tx + 8, 2);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(tx, 30);
    ctx.lineTo(tx + 4, 18);
    ctx.lineTo(tx + 8, 30);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#bfeaff';
  ctx.beginPath();
  ctx.arc(30, -18, 6, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#2a3d5c';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(6, -40);
  ctx.quadraticCurveTo(46, -78, 74, -52);
  ctx.stroke();
  ctx.restore();
  glowDot(ctx, 218, 92, 9, alt ? 'rgba(90,255,150,0.95)' : 'rgba(255,220,110,0.95)');
  // lantern jelly
  if (alt) jelly(ctx, 322, 102, 34, '#33475e', '#4a6076', t + 1);
  else {
    jelly(ctx, 322, 102, 34, '#4dd0c4', '#d9fff8', t + 1);
    glowDot(ctx, 322, 96, 8, 'rgba(120,255,230,0.8)');
  }
  fish(ctx, 286, 208, 26, '#3e6b8a', '#274a63', 1, alt ? null : '#8affd8', t + 2);
  fish(ctx, 452, 96, 17, '#2a4a66', '#1a324a', -1, '#6db3f2', t + 3);
  crab(ctx, 212, 302, alt ? '#e58bb0' : '#eef3f6', alt ? '#a04a72' : '#93a7b5', false);
  rock(ctx, 212, 352, 170, 36, '#1c2f47', '#2c4562');
  // crystals
  crystal(ctx, 372, 430, 66, '#3e8fb0', '#aee9ff');
  crystal(ctx, 402, 434, alt ? 96 : 58, '#6db3f2', '#d6ecff');
  crystal(ctx, 432, 432, 52, '#8e6bd8', '#e4d7ff');
  if (alt) crystal(ctx, 402, 362, 30, '#b388ff', '#f0e6ff');
  glowDot(ctx, 402, alt ? 340 : 372, 6, 'rgba(160,220,255,0.85)');
  // tube worms
  for (let i = 0; i < 7; i++) {
    const wx = 62 + i * 12;
    const wh = 44 + (i % 3) * 14;
    ctx.strokeStyle = '#d9e2ea';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(wx, 438);
    ctx.lineTo(wx + Math.sin(t * 1.4 + i) * 4, 438 - wh);
    ctx.stroke();
    ctx.fillStyle = alt ? '#4dd0c4' : '#ff5d6c';
    ctx.beginPath();
    ctx.ellipse(wx + Math.sin(t * 1.4 + i) * 4, 434 - wh, 8, 6, 0, 0, TAU);
    ctx.fill();
  }
  if (alt) {
    glowDot(ctx, 500, 332, 5, 'rgba(255,240,160,0.95)');
    glowDot(ctx, 528, 332, 5, 'rgba(255,240,160,0.95)');
  }
  glowDot(ctx, 96, 210, 4, 'rgba(140,220,255,0.8)');
  glowDot(ctx, 540, 140, 4, 'rgba(255,170,220,0.8)');
  bubbleColumn(ctx, 540, 300, 4, t + 2);
}

const PAINTERS = {
  reef: paintReef,
  kelp: paintKelp,
  galleon: paintGalleon,
  jelly: paintJelly,
  cove: paintCove,
  trench: paintTrench,
};

export function paintScene(ctx, sceneId, alt, t) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 584, 480);
  ctx.clip();
  PAINTERS[sceneId](ctx, alt, t);
  ctx.restore();
}
