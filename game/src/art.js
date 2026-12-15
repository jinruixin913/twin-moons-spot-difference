// Twin Moons — shared storybook painters. Every picture in the game is drawn
// with these helpers: no image files, no network, all art in code.
// Ambient motion is driven by `t` (seconds) and is identical for both panels,
// so animation never creates a false difference.

import { PANEL_W, PANEL_H, FONT_DISPLAY } from './config.js';

// Deterministic pseudo-random generator so both panels scatter identical
// stars, grain, leaves and ripples. Same seed -> same picture.
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function line(ctx, x1, y1, x2, y2, color, width = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

// Vertical gradient sky covering the whole panel.
export function paintSky(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

// Warm radial glow (lantern light, lamp light, moon halo).
export function paintGlow(ctx, x, y, r, color = 'rgba(255,196,92,0.55)') {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(255,196,92,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// Soft elliptical contact shadow under objects and the cat.
export function softShadow(ctx, x, y, rx, ry = rx * 0.22, alpha = 0.22) {
  ellipse(ctx, x, y, rx, ry, `rgba(24,16,40,${alpha})`);
}

// Twinkling stars, identical in both panels (seeded, same t).
export function drawStars(ctx, t, seed = 7, count = 70, maxY = 240, color = '#fff3cf') {
  const rnd = seeded(seed);
  for (let i = 0; i < count; i++) {
    const x = rnd() * PANEL_W;
    const y = rnd() * maxY;
    const r = 0.8 + rnd() * 1.7;
    const tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.7 + i * 1.93));
    ctx.globalAlpha = tw;
    circle(ctx, x, y, r, color);
    if (r > 2.1) { // four-point sparkle on the brightest stars
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - r * 2.6, y); ctx.lineTo(x + r * 2.6, y);
      ctx.moveTo(x, y - r * 2.6); ctx.lineTo(x, y + r * 2.6);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}

// Drifting storybook cloud: overlapping soft ellipses.
export function drawCloud(ctx, x, y, s, color = 'rgba(255,244,224,0.9)') {
  ellipse(ctx, x, y, 34 * s, 13 * s, color);
  ellipse(ctx, x - 22 * s, y + 4 * s, 22 * s, 10 * s, color);
  ellipse(ctx, x + 24 * s, y + 4 * s, 24 * s, 11 * s, color);
  ellipse(ctx, x + 2 * s, y - 8 * s, 22 * s, 12 * s, color);
}

// Layered distant hills / rooftops silhouette band.
export function drawHillBand(ctx, baseY, amp, color, seed = 3) {
  const rnd = seeded(seed);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, PANEL_H);
  ctx.lineTo(0, baseY);
  for (let x = 0; x <= PANEL_W; x += 40) {
    ctx.quadraticCurveTo(x + 20, baseY - amp * (0.4 + rnd()), x + 40, baseY - amp * rnd() * 0.5);
  }
  ctx.lineTo(PANEL_W, PANEL_H);
  ctx.closePath();
  ctx.fill();
}

// Paper lantern with ribs, caps, tassel and a gentle sway. (x,y) = centre.
export function drawLantern(ctx, x, y, r, body, t = 0, opts = {}) {
  const sway = opts.sway === false ? 0 : Math.sin(t * 1.3 + x * 0.05) * 2.2;
  const cx = x + sway;
  if (opts.glow !== false) paintGlow(ctx, cx, y, r * 2.6, opts.glowColor);
  if (opts.string !== false) line(ctx, x, y - r - 26, cx, y - r - 4, 'rgba(42,33,56,0.65)', 1.6);
  // body with vertical shading
  const g = ctx.createRadialGradient(cx - r * 0.35, y - r * 0.3, r * 0.2, cx, y, r * 1.15);
  g.addColorStop(0, opts.light || '#ffe9b8');
  g.addColorStop(0.45, body);
  g.addColorStop(1, opts.dark || body);
  ellipse(ctx, cx, y, r * 0.88, r, null);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,40,30,0.35)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  // ribs
  ctx.strokeStyle = 'rgba(90,40,30,0.28)';
  ctx.lineWidth = 1.1;
  for (const f of [-0.62, -0.32, 0, 0.32, 0.62]) {
    ctx.beginPath();
    ctx.ellipse(cx, y, Math.abs(f) * r * 0.88 + 1.5, r * 0.98, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // caps + tassel
  rr(ctx, cx - r * 0.34, y - r - 5, r * 0.68, 7, 3);
  ctx.fillStyle = '#8a5a2b'; ctx.fill();
  rr(ctx, cx - r * 0.34, y + r - 2, r * 0.68, 7, 3);
  ctx.fill();
  ctx.strokeStyle = opts.tassel || '#d64541';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(cx + i * 2.4, y + r + 5);
    ctx.quadraticCurveTo(cx + i * 3.4 + sway * 0.6, y + r + 16, cx + i * 3.8 + sway, y + r + 24);
    ctx.stroke();
  }
  if (opts.symbol) {
    ctx.fillStyle = opts.symbolColor || 'rgba(122,32,32,0.85)';
    ctx.font = `bold ${Math.round(r * 0.95)}px ${FONT_DISPLAY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(opts.symbol, cx, y + 1);
  }
}

// Curved tiled roof with ridge and upturned eaves. (x,y) = ridge centre.
export function drawRoof(ctx, x, y, w, h, color = '#4a4a72', tile = 'rgba(255,255,255,0.14)') {
  const hw = w / 2;
  ctx.beginPath();
  ctx.moveTo(x - hw, y + h);
  ctx.quadraticCurveTo(x - hw * 0.55, y + h * 0.18, x, y);
  ctx.quadraticCurveTo(x + hw * 0.55, y + h * 0.18, x + hw, y + h);
  ctx.quadraticCurveTo(x + hw * 0.6, y + h * 0.82, x, y + h * 0.72);
  ctx.quadraticCurveTo(x - hw * 0.6, y + h * 0.82, x - hw, y + h);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  // tile arcs
  ctx.strokeStyle = tile;
  ctx.lineWidth = 1.4;
  for (let i = 1; i <= 4; i++) {
    const f = i / 5;
    ctx.beginPath();
    ctx.moveTo(x - hw * (1 - f * 0.25), y + h * (0.25 + f * 0.62));
    ctx.quadraticCurveTo(x, y + h * (0.02 + f * 0.62), x + hw * (1 - f * 0.25), y + h * (0.25 + f * 0.62));
    ctx.stroke();
  }
  // ridge beam + end ornaments
  rr(ctx, x - hw * 0.42, y - 6, hw * 0.84, 9, 4);
  ctx.fillStyle = color; ctx.fill();
  circle(ctx, x - hw * 0.44, y - 2, 6, color);
  circle(ctx, x + hw * 0.44, y - 2, 6, color);
}

// House / shop front: walls, roof, door, windows. (x,y) = ground centre.
export function drawHouse(ctx, x, y, w, h, opts = {}) {
  const wall = opts.wall || '#f2dfc0';
  softShadow(ctx, x, y + 4, w * 0.55, 8, 0.18);
  rr(ctx, x - w / 2, y - h, w, h, 4);
  ctx.fillStyle = wall; ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,40,0.35)';
  ctx.lineWidth = 1.6; ctx.stroke();
  // timber beams
  ctx.fillStyle = opts.beam || '#8a5a3b';
  ctx.fillRect(x - w / 2, y - h, 7, h);
  ctx.fillRect(x + w / 2 - 7, y - h, 7, h);
  ctx.fillRect(x - w / 2, y - h * 0.52, w, 6);
  drawRoof(ctx, x, y - h - (opts.roofH || 34) + 8, w * 1.24, opts.roofH || 34, opts.roof || '#54507e');
  if (opts.door !== false) {
    rr(ctx, x - 17, y - 62, 34, 62, 5);
    ctx.fillStyle = opts.doorColor || '#7a4a30'; ctx.fill();
    ctx.strokeStyle = 'rgba(50,30,18,0.5)'; ctx.stroke();
    line(ctx, x, y - 62, x, y, 'rgba(50,30,18,0.45)', 2);
    circle(ctx, x - 6, y - 30, 3, '#f5b93f');
    circle(ctx, x + 6, y - 30, 3, '#f5b93f');
  }
}

// Lit or dark window with lattice frame. (x,y) = centre.
export function drawWindow(ctx, x, y, w, h, lit = true, round = false) {
  if (lit) paintGlow(ctx, x, y, Math.max(w, h) * 1.15, 'rgba(255,190,90,0.4)');
  ctx.beginPath();
  if (round) ctx.arc(x, y, w / 2, 0, Math.PI * 2);
  else rr(ctx, x - w / 2, y - h / 2, w, h, 4);
  const g = ctx.createLinearGradient(x, y - h / 2, x, y + h / 2);
  if (lit) { g.addColorStop(0, '#ffe6a8'); g.addColorStop(1, '#f7b955'); }
  else { g.addColorStop(0, '#3c3a5c'); g.addColorStop(1, '#262243'); }
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = '#6e4a2f';
  ctx.lineWidth = 3.4;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(110,74,47,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (round) {
    ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y);
    ctx.moveTo(x, y - w / 2); ctx.lineTo(x, y + w / 2);
  } else {
    ctx.moveTo(x, y - h / 2); ctx.lineTo(x, y + h / 2);
    ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y);
  }
  ctx.stroke();
  if (lit) { // tiny silhouette of a plant on the sill
    ctx.fillStyle = 'rgba(90,50,30,0.55)';
    ellipse(ctx, x + w * 0.22, y + h * 0.3, 4, 7, 'rgba(90,50,30,0.55)');
    ellipse(ctx, x + w * 0.3, y + h * 0.24, 3.4, 6, 'rgba(90,50,30,0.55)', 0.5);
  }
}

// Market stall: posts, striped awning, counter. (x,y) = ground centre.
export function drawStall(ctx, x, y, w, opts = {}) {
  const postH = opts.postH || 118;
  softShadow(ctx, x, y + 4, w * 0.58, 8, 0.2);
  ctx.fillStyle = '#7a4a30';
  ctx.fillRect(x - w / 2 + 4, y - postH, 7, postH);
  ctx.fillRect(x + w / 2 - 11, y - postH, 7, postH);
  // awning with scalloped edge
  const aw = w * 1.16, ay = y - postH - 26;
  const stripeA = opts.stripeA || '#d64541';
  const stripeB = opts.stripeB || '#fdf3dd';
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - aw / 2, ay + 30);
  ctx.lineTo(x - aw * 0.36, ay);
  ctx.lineTo(x + aw * 0.36, ay);
  ctx.lineTo(x + aw / 2, ay + 30);
  ctx.closePath();
  ctx.clip();
  const sw = aw / 9;
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? stripeB : stripeA;
    ctx.fillRect(x - aw / 2 + i * sw, ay - 4, sw + 1, 40);
  }
  const shade = ctx.createLinearGradient(0, ay, 0, ay + 32);
  shade.addColorStop(0, 'rgba(255,255,255,0.18)');
  shade.addColorStop(1, 'rgba(60,20,20,0.22)');
  ctx.fillStyle = shade;
  ctx.fillRect(x - aw / 2, ay, aw, 34);
  ctx.restore();
  for (let i = 0; i < 9; i++) { // scallops
    circle(ctx, x - aw / 2 + (i + 0.5) * (aw / 9), ay + 30, aw / 18, i % 2 ? stripeB : stripeA);
  }
  // counter + front cloth
  rr(ctx, x - w / 2, y - 46, w, 46, 4);
  ctx.fillStyle = opts.counter || '#9c6642'; ctx.fill();
  ctx.strokeStyle = 'rgba(60,36,20,0.45)'; ctx.lineWidth = 1.6; ctx.stroke();
  rr(ctx, x - w / 2, y - 46, w, 13, 4);
  ctx.fillStyle = opts.cloth || '#2e8b8b'; ctx.fill();
  for (let i = 0; i < 5; i++) circle(ctx, x - w / 2 + 16 + i * (w - 32) / 4, y - 39.5, 3, '#fdf3dd');
}

// Bamboo cluster: segmented stalks with long leaves. (x,y) = ground point.
export function drawBamboo(ctx, x, y, h, t = 0, seed = 5, stalks = 4) {
  const rnd = seeded(seed);
  for (let i = 0; i < stalks; i++) {
    const bx = x + (i - (stalks - 1) / 2) * 17 + (rnd() - 0.5) * 6;
    const bh = h * (0.82 + rnd() * 0.3);
    const lean = Math.sin(t * 0.8 + i * 1.4 + seed) * 3;
    const topX = bx + lean + (rnd() - 0.5) * 10;
    ctx.strokeStyle = i % 2 ? '#4e8f5a' : '#5da368';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bx, y);
    ctx.quadraticCurveTo(bx + lean * 0.4, y - bh * 0.55, topX, y - bh);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(240,255,220,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx - 2, y - 4);
    ctx.quadraticCurveTo(bx - 2 + lean * 0.4, y - bh * 0.55, topX - 2, y - bh + 6);
    ctx.stroke();
    // node rings
    ctx.strokeStyle = 'rgba(38,80,44,0.65)';
    ctx.lineWidth = 2.4;
    for (let f = 0.18; f < 0.95; f += 0.18) {
      const nx = bx + (topX - bx) * f * f;
      line(ctx, nx - 4.4, y - bh * f, nx + 4.4, y - bh * f, 'rgba(38,80,44,0.65)', 2.4);
    }
    // leaves near the top and mid nodes
    for (let l = 0; l < 7; l++) {
      const f = 0.55 + rnd() * 0.45;
      const lx = bx + (topX - bx) * f * f;
      const ly = y - bh * f;
      const dir = rnd() > 0.5 ? 1 : -1;
      const len = 26 + rnd() * 22;
      ctx.fillStyle = l % 2 ? '#67b06e' : '#4e9459';
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.quadraticCurveTo(lx + dir * len * 0.6, ly - 9, lx + dir * len, ly + 4 + rnd() * 7);
      ctx.quadraticCurveTo(lx + dir * len * 0.55, ly + 3, lx, ly + 3);
      ctx.closePath();
      ctx.fill();
    }
  }
}

// Leafy round tree with fruit dots. (x,y) = ground point.
export function drawTree(ctx, x, y, s = 1, opts = {}) {
  const trunk = opts.trunk || '#6e4a2f';
  ctx.strokeStyle = trunk;
  ctx.lineCap = 'round';
  ctx.lineWidth = 11 * s;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x - 4 * s, y - 46 * s, x - 12 * s, y - 78 * s);
  ctx.stroke();
  ctx.lineWidth = 7 * s;
  ctx.beginPath();
  ctx.moveTo(x - 6 * s, y - 52 * s);
  ctx.quadraticCurveTo(x + 16 * s, y - 72 * s, x + 30 * s, y - 88 * s);
  ctx.stroke();
  const greens = opts.greens || ['#4e9459', '#5da368', '#6fb877'];
  const blobs = [[-34, -96, 34], [26, -104, 38], [-4, -126, 42], [-44, -72, 26], [40, -76, 28], [0, -88, 36]];
  blobs.forEach(([dx, dy, r], i) => circle(ctx, x + dx * s, y + dy * s, r * s, greens[i % 3]));
  const rnd = seeded(opts.seed || 11);
  for (let i = 0; i < 14; i++) { // fruit / blossom dots
    const a = rnd() * Math.PI * 2, d = rnd() * 46 * s;
    circle(ctx, x + Math.cos(a) * d, y - 96 * s + Math.sin(a) * d * 0.62, 3.4 * s, opts.fruit || '#f08a4b');
  }
}

// Small wooden boat hull with rim and plank lines. (x,y) = waterline centre.
export function drawBoatHull(ctx, x, y, w, color = '#8a5a3b') {
  const hw = w / 2;
  ctx.beginPath();
  ctx.moveTo(x - hw, y - 16);
  ctx.quadraticCurveTo(x - hw * 0.82, y + 20, x - hw * 0.4, y + 24);
  ctx.lineTo(x + hw * 0.42, y + 24);
  ctx.quadraticCurveTo(x + hw * 0.86, y + 18, x + hw, y - 20);
  ctx.quadraticCurveTo(x, y - 4, x - hw, y - 16);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = 'rgba(50,30,16,0.5)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(50,30,16,0.35)';
  ctx.lineWidth = 1.4;
  for (const f of [0.25, 0.55]) {
    ctx.beginPath();
    ctx.moveTo(x - hw * (1 - f * 0.3), y - 8 + f * 22);
    ctx.quadraticCurveTo(x, y + 2 + f * 22, x + hw * (1 - f * 0.3), y - 10 + f * 22);
    ctx.stroke();
  }
  rr(ctx, x - hw, y - 21, w, 8, 4);
  ctx.fillStyle = '#a5714a'; ctx.fill();
}

// Sail on a mast. (x,y) = mast base; sail bulges to the right.
export function drawSail(ctx, x, y, h, w, t = 0, opts = {}) {
  const sway = Math.sin(t * 1.1 + x) * 2;
  line(ctx, x, y, x + sway * 0.4, y - h, '#6e4a2f', 5);
  ctx.beginPath();
  ctx.moveTo(x + 3, y - h + 8);
  ctx.quadraticCurveTo(x + w, y - h * 0.52, x + 5, y - 12);
  ctx.closePath();
  const g = ctx.createLinearGradient(x, y - h, x + w, y);
  g.addColorStop(0, opts.light || '#fff6e0');
  g.addColorStop(1, opts.shade || '#ecd9b4');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,90,50,0.45)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(150,115,70,0.3)';
  ctx.lineWidth = 1.2;
  for (const f of [0.3, 0.55, 0.8]) {
    ctx.beginPath();
    ctx.moveTo(x + 4, y - h + 8 + (h - 20) * f);
    ctx.quadraticCurveTo(x + w * (1 - Math.abs(f - 0.5)), y - h + 8 + (h - 20) * f + 6, x + 5 + w * 0.28, y - h + 8 + (h - 20) * f + 10);
    ctx.stroke();
  }
}

// Open / closed book. (x,y) = centre.
export function drawBook(ctx, x, y, w, h, cover, opts = {}) {
  softShadow(ctx, x, y + h / 2 + 2, w * 0.52, 5, 0.2);
  rr(ctx, x - w / 2, y - h / 2, w, h, 4);
  ctx.fillStyle = cover; ctx.fill();
  ctx.strokeStyle = 'rgba(40,24,40,0.4)'; ctx.lineWidth = 1.5; ctx.stroke();
  rr(ctx, x - w / 2 + 4, y - h / 2 + 4, w - 8, h - 8, 3);
  ctx.strokeStyle = opts.trim || 'rgba(255,220,150,0.75)';
  ctx.lineWidth = 1.6; ctx.stroke();
  line(ctx, x - w / 2 + 9, y - h / 2 + 3, x - w / 2 + 9, y + h / 2 - 3, 'rgba(0,0,0,0.25)', 2.4);
  if (opts.symbol) {
    ctx.fillStyle = opts.trim || 'rgba(255,220,150,0.9)';
    ctx.font = `bold ${Math.round(h * 0.42)}px ${FONT_DISPLAY}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(opts.symbol, x + 4, y + 1);
  }
}

// Teapot with spout, handle and curling steam. (x,y) = body centre.
export function drawTeapot(ctx, x, y, s, body, t = 0) {
  softShadow(ctx, x, y + 20 * s, 30 * s, 5 * s, 0.22);
  // steam
  ctx.strokeStyle = 'rgba(255,252,244,0.75)';
  ctx.lineWidth = 2.4 * s;
  ctx.lineCap = 'round';
  for (const dx of [-7, 5]) {
    const wob = Math.sin(t * 2 + dx) * 3;
    ctx.beginPath();
    ctx.moveTo(x + dx * s, y - 26 * s);
    ctx.bezierCurveTo(x + (dx - 6) * s + wob, y - 38 * s, x + (dx + 7) * s - wob, y - 46 * s, x + dx * s + wob, y - 58 * s);
    ctx.stroke();
  }
  // handle + spout
  ctx.strokeStyle = body;
  ctx.lineWidth = 6 * s;
  ctx.beginPath();
  ctx.arc(x - 30 * s, y - 2 * s, 13 * s, Math.PI * 0.55, Math.PI * 1.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 22 * s, y - 6 * s);
  ctx.quadraticCurveTo(x + 42 * s, y - 16 * s, x + 46 * s, y - 26 * s);
  ctx.lineWidth = 8 * s;
  ctx.stroke();
  // body
  const g = ctx.createRadialGradient(x - 10 * s, y - 12 * s, 6 * s, x, y, 34 * s);
  g.addColorStop(0, 'rgba(255,255,255,0.55)');
  g.addColorStop(0.35, body);
  g.addColorStop(1, body);
  ellipse(ctx, x, y, 30 * s, 22 * s, null);
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = 'rgba(50,35,45,0.35)'; ctx.lineWidth = 1.4; ctx.stroke();
  // lid + knob + painted band
  ellipse(ctx, x, y - 19 * s, 15 * s, 6 * s, body);
  circle(ctx, x, y - 26 * s, 4.6 * s, '#8a5a2b');
  ctx.strokeStyle = 'rgba(255,248,232,0.8)';
  ctx.lineWidth = 2.2 * s;
  ctx.beginPath();
  ctx.ellipse(x, y + 3 * s, 29 * s, 19 * s, 0, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
}

// Small tea cup with tea surface. (x,y) = centre.
export function drawCup(ctx, x, y, s = 1, color = '#fdf3dd') {
  softShadow(ctx, x, y + 11 * s, 15 * s, 3.4 * s, 0.18);
  ctx.beginPath();
  ctx.moveTo(x - 14 * s, y - 8 * s);
  ctx.quadraticCurveTo(x - 11 * s, y + 10 * s, x, y + 10 * s);
  ctx.quadraticCurveTo(x + 11 * s, y + 10 * s, x + 14 * s, y - 8 * s);
  ctx.closePath();
  ctx.fillStyle = color; ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,60,0.4)'; ctx.lineWidth = 1.3; ctx.stroke();
  ellipse(ctx, x, y - 8 * s, 14 * s, 4.4 * s, '#b5722f');
  ellipse(ctx, x - 4 * s, y - 9 * s, 6 * s, 2 * s, 'rgba(255,230,180,0.7)');
  ctx.strokeStyle = '#2e8b8b';
  ctx.lineWidth = 1.8 * s;
  ctx.beginPath();
  ctx.ellipse(x, y + 1 * s, 12.4 * s, 8 * s, 0, Math.PI * 0.2, Math.PI * 0.8);
  ctx.stroke();
}

// Five-petal flower with stem. (x,y) = blossom centre.
export function drawFlower(ctx, x, y, r, petal, centre = '#f5b93f', stemTo = null) {
  if (stemTo !== null) {
    ctx.strokeStyle = '#4e9459';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x, y + r * 0.6);
    ctx.quadraticCurveTo(x + 4, (y + stemTo) / 2, x - 2, stemTo);
    ctx.stroke();
    ellipse(ctx, x + 8, (y + stemTo) / 2 + 6, 9, 4, '#5da368', -0.5);
  }
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ellipse(ctx, x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.62, r * 0.44, petal, a);
  }
  circle(ctx, x, y, r * 0.42, centre);
}

// Grass / plant tufts along a ground line.
export function drawGrassTufts(ctx, y, seed = 9, count = 26, color = '#5da368') {
  const rnd = seeded(seed);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const x = 12 + rnd() * (PANEL_W - 24);
    const h = 8 + rnd() * 11;
    for (const d of [-4, 0, 4]) {
      ctx.beginPath();
      ctx.moveTo(x + d, y);
      ctx.quadraticCurveTo(x + d * 1.6, y - h * 0.6, x + d * 2.1, y - h);
      ctx.stroke();
    }
  }
}

// Hanging wooden sign board with a painted symbol. (x,y) = centre.
export function drawSignBoard(ctx, x, y, w, h, symbol, opts = {}) {
  line(ctx, x - w * 0.32, y - h / 2 - 14, x - w * 0.32, y - h / 2, '#5a4030', 2.4);
  line(ctx, x + w * 0.32, y - h / 2 - 14, x + w * 0.32, y - h / 2, '#5a4030', 2.4);
  rr(ctx, x - w / 2, y - h / 2, w, h, 6);
  ctx.fillStyle = opts.board || '#7a4a30'; ctx.fill();
  ctx.strokeStyle = 'rgba(40,24,14,0.55)'; ctx.lineWidth = 2; ctx.stroke();
  rr(ctx, x - w / 2 + 5, y - h / 2 + 5, w - 10, h - 10, 4);
  ctx.strokeStyle = opts.trim || '#f5b93f'; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.fillStyle = opts.ink || '#ffe9b8';
  ctx.font = `bold ${Math.round(h * 0.62)}px ${FONT_DISPLAY}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(symbol, x, y + 2);
}

// Little round bird perched facing left. (x,y) = body centre.
export function drawBird(ctx, x, y, s = 1, body = '#5b8fd6', belly = '#fdf3dd') {
  ellipse(ctx, x, y, 13 * s, 10.5 * s, body, -0.25);
  ellipse(ctx, x - 4 * s, y + 4 * s, 8 * s, 6 * s, belly, -0.25);
  circle(ctx, x - 11 * s, y - 8 * s, 7.6 * s, body);
  poly(ctx, [[x - 18 * s, y - 8 * s], [x - 25 * s, y - 5.6 * s], [x - 17.6 * s, y - 4.4 * s]], '#f08a4b');
  circle(ctx, x - 13 * s, y - 9.4 * s, 1.7 * s, '#241d33');
  ellipse(ctx, x + 3 * s, y - 2 * s, 8.6 * s, 4.6 * s, 'rgba(30,50,90,0.45)', -0.5);
  poly(ctx, [[x + 11 * s, y - 2 * s], [x + 24 * s, y + 3 * s], [x + 12 * s, y + 6 * s]], body);
  line(ctx, x - 3 * s, y + 10 * s, x - 3 * s, y + 16 * s, '#8a5a2b', 1.8 * s);
  line(ctx, x + 3 * s, y + 10 * s, x + 3 * s, y + 16 * s, '#8a5a2b', 1.8 * s);
}

// Flying gull: two arcs and a small body. (x,y) = centre.
export function drawGull(ctx, x, y, s = 1, t = 0, color = '#fdf6e8') {
  const flap = Math.sin(t * 3 + x * 0.1) * 4 * s;
  ctx.strokeStyle = color;
  ctx.lineWidth = 3 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 20 * s, y + flap);
  ctx.quadraticCurveTo(x - 9 * s, y - 8 * s, x, y);
  ctx.quadraticCurveTo(x + 9 * s, y - 8 * s, x + 20 * s, y + flap);
  ctx.stroke();
  ellipse(ctx, x, y + 1.6 * s, 7 * s, 3.4 * s, color);
  circle(ctx, x + 7.6 * s, y, 3 * s, color);
  poly(ctx, [[x + 10 * s, y], [x + 15 * s, y + 1.4 * s], [x + 10 * s, y + 2.4 * s]], '#f08a4b');
}

// Simple fish silhouette with tail and eye. (x,y) = centre, faces right.
export function drawFish(ctx, x, y, s = 1, color = '#7fb3c8') {
  ellipse(ctx, x, y, 15 * s, 7.6 * s, color);
  poly(ctx, [[x - 13 * s, y], [x - 23 * s, y - 8 * s], [x - 23 * s, y + 8 * s]], color);
  ellipse(ctx, x + 5 * s, y - 1 * s, 8 * s, 5 * s, 'rgba(255,255,255,0.35)');
  circle(ctx, x + 9 * s, y - 1.6 * s, 1.8 * s, '#241d33');
  ctx.strokeStyle = 'rgba(30,60,80,0.5)';
  ctx.lineWidth = 1.4 * s;
  ctx.beginPath();
  ctx.arc(x + 3 * s, y, 6 * s, -1.1, 1.1);
  ctx.stroke();
}

// String of glowing bulbs sagging between two points. Returns bulb positions
// so a scene can omit / recolour one declared bulb exactly.
export function stringLightPoints(x1, y1, x2, y2, sag, count) {
  const pts = [];
  for (let i = 0; i < count; i++) {
    const f = count === 1 ? 0.5 : i / (count - 1);
    pts.push({
      x: x1 + (x2 - x1) * f,
      y: y1 + (y2 - y1) * f + Math.sin(f * Math.PI) * sag,
      f,
    });
  }
  return pts;
}

export function drawStringLights(ctx, x1, y1, x2, y2, sag, count, t = 0, opts = {}) {
  ctx.strokeStyle = 'rgba(36,29,51,0.7)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag * 2, x2, y2);
  ctx.stroke();
  const palette = opts.palette || ['#ffd873', '#ff9d76', '#8fd6c9', '#f7a8c4'];
  const pts = stringLightPoints(x1, y1, x2, y2, sag, count);
  pts.forEach((p, i) => {
    if (opts.skipIndex === i) { // declared missing bulb: only the socket remains
      rr(ctx, p.x - 3, p.y, 6, 6, 2);
      ctx.fillStyle = '#3a3350'; ctx.fill();
      return;
    }
    const color = (opts.colorOverrides && opts.colorOverrides[i]) || palette[i % palette.length];
    const flicker = 0.85 + 0.15 * Math.sin(t * 2.4 + i * 1.7);
    paintGlow(ctx, p.x, p.y + 9, 17 * flicker, 'rgba(255,205,110,0.4)');
    line(ctx, p.x, p.y, p.x, p.y + 5, '#3a3350', 2.4);
    circle(ctx, p.x, p.y + 10, 5.6, color);
    circle(ctx, p.x - 1.8, p.y + 8, 1.8, 'rgba(255,255,255,0.85)');
  });
  return pts;
}

// Shimmering water ripples in a band. Identical in both panels (seeded + t).
export function drawWaterRipples(ctx, yTop, yBottom, t = 0, seed = 21, color = 'rgba(255,220,170,0.5)') {
  const rnd = seeded(seed);
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const x = rnd() * PANEL_W;
    const y = yTop + rnd() * (yBottom - yTop);
    const len = 12 + rnd() * 34;
    const drift = Math.sin(t * 1.2 + i * 2.1) * 4;
    ctx.lineWidth = 1.4 + rnd() * 1.6;
    ctx.globalAlpha = 0.35 + rnd() * 0.55;
    ctx.beginPath();
    ctx.moveTo(x + drift, y);
    ctx.quadraticCurveTo(x + drift + len / 2, y - 2.4, x + drift + len, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

// Fireflies / drifting motes. Identical in both panels.
export function drawFireflies(ctx, t, seed = 31, count = 16, yMax = 380) {
  const rnd = seeded(seed);
  for (let i = 0; i < count; i++) {
    const bx = 20 + rnd() * (PANEL_W - 40);
    const by = 60 + rnd() * (yMax - 60);
    const x = bx + Math.sin(t * 0.7 + i * 2.3) * 12;
    const y = by + Math.cos(t * 0.55 + i * 1.7) * 8;
    const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2 + i * 2.9));
    ctx.globalAlpha = pulse;
    paintGlow(ctx, x, y, 10, 'rgba(255,232,150,0.55)');
    circle(ctx, x, y, 2, '#ffeeb0');
  }
  ctx.globalAlpha = 1;
}

// Fine paper grain + vignette, painted last over a scene for a storybook feel.
export function paintPaperTexture(ctx, seed = 41) {
  const rnd = seeded(seed);
  ctx.fillStyle = 'rgba(80,55,30,0.05)';
  for (let i = 0; i < 420; i++) {
    ctx.fillRect(rnd() * PANEL_W, rnd() * PANEL_H, 1.6, 1.6);
  }
  const g = ctx.createRadialGradient(PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.42, PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.95);
  g.addColorStop(0, 'rgba(40,24,50,0)');
  g.addColorStop(1, 'rgba(40,24,50,0.20)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

// ---------------------------------------------------------------------------
// The little black cat: red collar, gold bell, amber eyes, animated tail.
// (x, y) is the ground point under the cat; s scales a ~118px-tall cat.
// opts: bellColor, scarfColor (draws a scarf), glasses, flip, blinkPhase.
// ---------------------------------------------------------------------------
export function drawBlackCat(ctx, x, y, s = 1, t = 0, opts = {}) {
  const flip = opts.flip ? -1 : 1;
  const fur = '#262233';
  const furLight = '#3a3550';
  const bell = opts.bellColor || '#f5b93f';
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip * s, s);
  softShadow(ctx, 0, 3, 44, 8, 0.28);

  // tail: thick curve sweeping right, tip swaying with t
  const sway = Math.sin(t * 1.8 + (opts.blinkPhase || 0)) * 7;
  ctx.strokeStyle = fur;
  ctx.lineCap = 'round';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(26, -14);
  ctx.bezierCurveTo(58, -10, 66, -34, 56 + sway, -58);
  ctx.stroke();
  ctx.strokeStyle = furLight;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(30, -18);
  ctx.bezierCurveTo(56, -15, 62, -34, 54 + sway, -54);
  ctx.stroke();
  circle(ctx, 56 + sway, -58, 7.5, fur);

  // haunches + body (sitting, front three-quarter)
  ellipse(ctx, -24, -20, 24, 20, fur);
  ellipse(ctx, 24, -20, 24, 20, fur);
  const bodyG = ctx.createRadialGradient(-10, -78, 12, 0, -52, 62);
  bodyG.addColorStop(0, furLight);
  bodyG.addColorStop(1, fur);
  ellipse(ctx, 0, -50, 35, 44, null);
  ctx.fillStyle = bodyG;
  ctx.fill();
  // chest patch
  ellipse(ctx, 0, -44, 15, 24, 'rgba(253,243,221,0.16)');
  // front legs + paws
  ctx.fillStyle = fur;
  rr(ctx, -19, -38, 13, 36, 6); ctx.fill();
  rr(ctx, 6, -38, 13, 36, 6); ctx.fill();
  ellipse(ctx, -13, -3, 11, 6, fur);
  ellipse(ctx, 13, -3, 11, 6, fur);
  ctx.strokeStyle = 'rgba(253,243,221,0.35)';
  ctx.lineWidth = 1.4;
  for (const px of [-16, -10, 10, 16]) line(ctx, px, -7, px, -1, 'rgba(253,243,221,0.35)', 1.4);

  // head
  const headY = -108;
  // ears
  for (const dir of [-1, 1]) {
    poly(ctx, [[dir * 26, headY - 14], [dir * 34, headY - 46], [dir * 6, headY - 30]], fur);
    poly(ctx, [[dir * 24, headY - 20], [dir * 29, headY - 38], [dir * 12, headY - 28]], '#e88ca0');
  }
  const headG = ctx.createRadialGradient(-9, headY - 12, 8, 0, headY, 38);
  headG.addColorStop(0, furLight);
  headG.addColorStop(1, fur);
  circle(ctx, 0, headY, 33, null);
  ctx.fillStyle = headG;
  ctx.fill();
  // forehead tuft
  ctx.strokeStyle = fur;
  ctx.lineWidth = 3.4;
  for (const dx of [-6, 0, 6]) {
    ctx.beginPath();
    ctx.moveTo(dx, headY - 31);
    ctx.quadraticCurveTo(dx * 1.5, headY - 40, dx * 2.1, headY - 38);
    ctx.stroke();
  }
  // eyes: amber, blink briefly every ~4s (same t in both panels)
  const blinkCycle = (t + (opts.blinkPhase || 0)) % 4.2;
  const eyeOpen = blinkCycle > 4.02 ? 0.12 : 1;
  for (const dir of [-1, 1]) {
    ellipse(ctx, dir * 13, headY - 2, 7.2, 8.6 * eyeOpen, '#f2b544');
    if (eyeOpen > 0.4) {
      ellipse(ctx, dir * 13, headY - 2, 2.6, 6.4, '#241d33');
      circle(ctx, dir * 10.6, headY - 5.6, 2, '#fff8e8');
    }
  }
  // nose + mouth + whiskers
  poly(ctx, [[-4, headY + 9], [4, headY + 9], [0, headY + 13.4]], '#e88ca0');
  ctx.strokeStyle = 'rgba(253,243,221,0.8)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(-4.4, headY + 13, 4.4, 0.15 * Math.PI, 0.95 * Math.PI);
  ctx.arc(4.4, headY + 13, 4.4, 0.05 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(253,243,221,0.55)';
  ctx.lineWidth = 1.3;
  for (const dir of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(dir * 16, headY + 7 + i * 4.4);
      ctx.quadraticCurveTo(dir * 30, headY + 5 + i * 5, dir * 42, headY + 3 + i * 6);
      ctx.stroke();
    }
  }
  // cheek blush
  ellipse(ctx, -22, headY + 9, 6.4, 3.8, 'rgba(232,140,160,0.4)');
  ellipse(ctx, 22, headY + 9, 6.4, 3.8, 'rgba(232,140,160,0.4)');

  if (opts.glasses) {
    ctx.strokeStyle = '#c47f16';
    ctx.lineWidth = 2.6;
    circle(ctx, -13, headY - 2, 12.4, null); ctx.stroke();
    circle(ctx, 13, headY - 2, 12.4, null); ctx.stroke();
    line(ctx, -1, headY - 4, 1, headY - 4, '#c47f16', 2.6);
    line(ctx, -25, headY - 4, -32, headY - 8, '#c47f16', 2.2);
    line(ctx, 25, headY - 4, 32, headY - 8, '#c47f16', 2.2);
  }

  // red collar + bell (the cat's signature), or a festival scarf over it
  ctx.strokeStyle = '#d64541';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(0, headY + 24, 24, Math.PI * 0.18, Math.PI * 0.82);
  ctx.stroke();
  if (opts.scarfColor) {
    ctx.strokeStyle = opts.scarfColor;
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.arc(0, headY + 26, 25, Math.PI * 0.1, Math.PI * 0.9);
    ctx.stroke();
    // scarf tail hanging to one side
    ctx.fillStyle = opts.scarfColor;
    rr(ctx, 14, headY + 34, 15, 40, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(255,248,232,0.75)';
    ctx.lineWidth = 2.4;
    for (const fy of [headY + 62, headY + 68]) line(ctx, 15, fy, 28, fy, 'rgba(255,248,232,0.75)', 2.4);
  }
  // bell at the front of the collar
  const bellY = headY + 50;
  paintGlow(ctx, 0, bellY, 17, 'rgba(255,205,110,0.35)');
  const bellG = ctx.createRadialGradient(-3, bellY - 4, 2, 0, bellY, 10);
  bellG.addColorStop(0, '#fff3cf');
  bellG.addColorStop(0.45, bell);
  bellG.addColorStop(1, bell);
  circle(ctx, 0, bellY, 9.4, null);
  ctx.fillStyle = bellG;
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,55,10,0.5)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, bellY + 1.5, 6.4, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  circle(ctx, 0, bellY + 4.6, 2.1, 'rgba(90,55,10,0.75)');

  ctx.restore();
}

// Crescent moon with halo. (x,y) = centre.
export function drawCrescentMoon(ctx, x, y, r, color = '#ffe9b8') {
  paintGlow(ctx, x, y, r * 2.5, 'rgba(255,233,184,0.4)');
  ctx.beginPath();
  ctx.arc(x, y, r, Math.PI * 0.32, Math.PI * 1.68, false);
  ctx.quadraticCurveTo(x + r * 0.72, y, x + r * Math.cos(Math.PI * 0.32), y + r * Math.sin(Math.PI * 0.32));
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}
