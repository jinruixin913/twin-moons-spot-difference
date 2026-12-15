// Scene 2 — Bamboo Tea House (6 differences).
// variant 0 = original (left), variant 1 = changed (right).

import {
  seeded, rr, circle, ellipse, poly, line, paintSky, paintGlow, softShadow,
  drawHillBand, drawLantern, drawRoof, drawWindow, drawBamboo, drawTeapot,
  drawCup, drawFlower, drawBird, drawBlackCat, paintPaperTexture,
  drawGrassTufts, drawFireflies,
} from './art.js';

function drawDeck(ctx) {
  const g = ctx.createLinearGradient(0, 356, 0, 460);
  g.addColorStop(0, '#b98a5e');
  g.addColorStop(1, '#96683f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 356, 560, 104);
  ctx.strokeStyle = 'rgba(80,50,28,0.4)';
  ctx.lineWidth = 2;
  for (let y = 378; y < 460; y += 22) line(ctx, 0, y, 560, y, 'rgba(80,50,28,0.35)', 2);
  for (let x = 40; x < 560; x += 92) line(ctx, x, 356, x - 14, 460, 'rgba(80,50,28,0.25)', 2);
  // woven mat under the tea tray
  rr(ctx, 118, 386, 150, 52, 8);
  ctx.fillStyle = '#d9c08a'; ctx.fill();
  ctx.strokeStyle = 'rgba(120,90,45,0.55)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(120,90,45,0.3)';
  for (let x = 132; x < 262; x += 14) line(ctx, x, 389, x, 435, 'rgba(120,90,45,0.3)', 1.4);
  // floor cushion
  ellipse(ctx, 356, 424, 40, 13, '#6b4a8f');
  ellipse(ctx, 356, 418, 40, 13, '#7d5aa8');
  circle(ctx, 356, 418, 4.6, '#f5b93f');
}

function drawScrollPainting(ctx, changed) {
  // hanging scroll (difference: bamboo painting -> plum blossom)
  const x = 392, y = 196;
  softShadow(ctx, x + 4, y + 66, 34, 6, 0.16);
  rr(ctx, x - 29, y - 62, 58, 124, 4);
  ctx.fillStyle = '#f6ead0'; ctx.fill();
  ctx.strokeStyle = 'rgba(110,74,47,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  rr(ctx, x - 22, y - 54, 44, 108, 3);
  ctx.fillStyle = '#fdf6e2'; ctx.fill();
  line(ctx, x - 34, y - 62, x + 34, y - 62, '#6e4a2f', 5);
  line(ctx, x - 34, y + 62, x + 34, y + 62, '#6e4a2f', 5);
  circle(ctx, x - 36, y + 62, 4.4, '#8a5a2b');
  circle(ctx, x + 36, y + 62, 4.4, '#8a5a2b');
  line(ctx, x, y - 62, x, y - 82, 'rgba(74,52,40,0.7)', 2);
  if (!changed) { // DIFF tea-scroll (392,196): ink bamboo
    ctx.strokeStyle = '#3f7a4e';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 8, y + 48);
    ctx.quadraticCurveTo(x - 4, y, x + 2, y - 46);
    ctx.stroke();
    ctx.lineWidth = 2;
    for (const f of [-30, -8, 14, 36]) line(ctx, x - 9 + f * 0.06, y + f, x + 1 + f * 0.06, y + f, '#2e5c3a', 2);
    ctx.fillStyle = '#5da368';
    const leaves = [[2, -44, 1], [-2, -28, -1], [0, -12, 1], [-5, 4, -1], [-7, 22, 1]];
    for (const [dx, dy, dir] of leaves) {
      ctx.beginPath();
      ctx.moveTo(x + dx, y + dy);
      ctx.quadraticCurveTo(x + dx + dir * 15, y + dy - 7, x + dx + dir * 21, y + dy + 3);
      ctx.quadraticCurveTo(x + dx + dir * 12, y + dy + 3, x + dx, y + dy + 3);
      ctx.closePath();
      ctx.fill();
    }
  } else { // plum branch with pink blossoms
    ctx.strokeStyle = '#5a4030';
    ctx.lineWidth = 4.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 14, y + 48);
    ctx.bezierCurveTo(x - 4, y + 14, x + 8, y - 12, x + 13, y - 44);
    ctx.stroke();
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(x + 2, y - 2);
    ctx.quadraticCurveTo(x - 12, y - 16, x - 16, y - 32);
    ctx.stroke();
    for (const [dx, dy] of [[13, -44], [4, -26], [-15, -32], [-6, -12], [8, 8], [-10, 22], [2, 34]]) {
      drawFlower(ctx, x + dx, y + dy, 6.4, '#f2a0bc', '#d64541');
    }
  }
  // red seal stamp
  rr(ctx, x + 10, y + 38, 11, 11, 2);
  ctx.fillStyle = '#c0392b'; ctx.fill();
  ctx.fillStyle = '#fdf3dd';
  ctx.font = 'bold 8px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('茶', x + 15.5, y + 44);
}

function drawShelfJars(ctx, x, y) {
  line(ctx, x - 52, y, x + 52, y, '#7a4a30', 6);
  const jars = [[-36, '#2e8b8b', 30], [-12, '#d64541', 24], [12, '#f5b93f', 34], [36, '#6b4a8f', 26]];
  for (const [dx, color, h] of jars) {
    rr(ctx, x + dx - 10, y - h, 20, h, 6);
    ctx.fillStyle = color; ctx.fill();
    ellipse(ctx, x + dx, y - h, 10, 3.6, 'rgba(255,248,232,0.9)');
    circle(ctx, x + dx, y - h / 2, 4.6, 'rgba(255,248,232,0.8)');
  }
}

function drawStoneLantern(ctx, x, y, t) {
  softShadow(ctx, x, y + 3, 26, 5, 0.22);
  rr(ctx, x - 7, y - 44, 14, 44, 3);
  ctx.fillStyle = '#8d8aa3'; ctx.fill();
  rr(ctx, x - 19, y - 74, 38, 32, 5);
  ctx.fillStyle = '#9d9ab3'; ctx.fill();
  ctx.strokeStyle = 'rgba(50,46,74,0.5)'; ctx.lineWidth = 1.8; ctx.stroke();
  paintGlow(ctx, x, y - 58, 34, 'rgba(255,205,110,0.5)');
  rr(ctx, x - 11, y - 68, 22, 20, 3);
  ctx.fillStyle = '#ffd873'; ctx.fill();
  line(ctx, x, y - 68, x, y - 48, 'rgba(110,74,47,0.7)', 2.4);
  poly(ctx, [[x - 28, y - 74], [x + 28, y - 74], [x + 12, y - 94], [x - 12, y - 94]], '#6e6a8a');
  circle(ctx, x, y - 98, 5.4, '#8d8aa3');
  ellipse(ctx, x - 16, y - 6, 13, 6, '#5da368');
  ellipse(ctx, x + 17, y - 4, 11, 5, '#4e9459');
  void t;
}

export function drawTeahouseScene(ctx, variant, t) {
  const changed = variant === 1;

  // soft morning garden sky and hills
  paintSky(ctx, [[0, '#bfe0d8'], [0.45, '#f2e6c4'], [0.8, '#e8d9ae'], [1, '#dcc491']]);
  paintGlow(ctx, 84, 56, 110, 'rgba(255,230,170,0.6)');
  circle(ctx, 84, 56, 24, '#fff3cf');
  drawHillBand(ctx, 210, 52, 'rgba(94,140,110,0.4)', 211);
  drawHillBand(ctx, 258, 36, 'rgba(74,122,92,0.45)', 217);

  // tea-house back wall, pillars and roof
  softShadow(ctx, 280, 362, 250, 12, 0.18);
  rr(ctx, 58, 92, 444, 272, 6);
  const wallG = ctx.createLinearGradient(0, 92, 0, 364);
  wallG.addColorStop(0, '#f8ecd2');
  wallG.addColorStop(1, '#ecd9b4');
  ctx.fillStyle = wallG; ctx.fill();
  ctx.strokeStyle = 'rgba(110,74,47,0.4)'; ctx.lineWidth = 2; ctx.stroke();
  // shoji lattice panels
  ctx.strokeStyle = 'rgba(150,110,70,0.35)';
  ctx.lineWidth = 1.6;
  for (let x = 92; x < 500; x += 34) line(ctx, x, 96, x, 360, 'rgba(150,110,70,0.28)', 1.6);
  for (let y = 128; y < 360; y += 38) line(ctx, 62, y, 498, y, 'rgba(150,110,70,0.28)', 1.6);
  ctx.fillStyle = '#7a4a30';
  for (const px of [58, 196, 330, 488]) ctx.fillRect(px, 92, 13, 272);
  ctx.fillRect(58, 92, 444, 12);
  drawRoof(ctx, 280, 34, 560, 66, '#4e6a5e');
  drawLantern(ctx, 176, 128, 15, '#d64541', t, { symbol: '茶' });
  drawLantern(ctx, 472, 150, 14, '#f5b93f', t, {});

  // round window (difference: lit -> dark)
  drawWindow(ctx, 120, 132, 62, 62, !changed, true); // DIFF tea-window (120,132)
  // rectangular window + noren curtain
  drawWindow(ctx, 262, 158, 66, 84, true);
  for (let i = 0; i < 3; i++) {
    rr(ctx, 228 + i * 24, 206, 21, 52, 3);
    ctx.fillStyle = i === 1 ? '#2e8b8b' : '#357a7a'; ctx.fill();
    circle(ctx, 238.5 + i * 24, 228, 6, 'rgba(253,243,221,0.85)');
  }

  drawShelfJars(ctx, 128, 238);
  drawScrollPainting(ctx, changed);

  // bamboo framing both sides; the bird perches top-right
  drawBamboo(ctx, 26, 438, 372, t, 223, 3);
  drawBamboo(ctx, 530, 442, 386, t, 227, 3);
  drawBamboo(ctx, 492, 440, 300, t, 229, 2);
  // branch the bird perches on (present in both pictures)
  ctx.strokeStyle = '#6e4a2f';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(416, 120);
  ctx.quadraticCurveTo(458, 108, 502, 100);
  ctx.stroke();
  ellipse(ctx, 428, 108, 13, 5, '#5da368', -0.4);
  ellipse(ctx, 486, 94, 12, 5, '#4e9459', 0.35);
  if (!changed) drawBird(ctx, 452, 96, 1.05, '#5b8fd6'); // DIFF tea-bird (452,96)

  drawDeck(ctx);

  // side table with vase (difference: pink flowers -> yellow flowers)
  softShadow(ctx, 84, 356, 42, 6, 0.2);
  rr(ctx, 46, 326, 76, 10, 4);
  ctx.fillStyle = '#7a4a30'; ctx.fill();
  ctx.fillRect(54, 336, 8, 26);
  ctx.fillRect(106, 336, 8, 26);
  poly(ctx, [[84 - 15, 326], [84 + 15, 326], [84 + 10, 292], [84 - 10, 292]], '#2e8b8b');
  ellipse(ctx, 84, 292, 10, 3.6, '#357a7a');
  circle(ctx, 84, 310, 5.4, 'rgba(253,243,221,0.8)');
  const petal = changed ? '#f5b93f' : '#f2a0bc'; // DIFF tea-vase (84,300)
  drawFlower(ctx, 66, 272, 10, petal, '#d64541', 296);
  drawFlower(ctx, 84, 258, 11.5, petal, '#d64541', 294);
  drawFlower(ctx, 102, 274, 9.5, petal, '#d64541', 296);
  ellipse(ctx, 72, 288, 11, 5, '#5da368', -0.5);
  ellipse(ctx, 97, 289, 11, 5, '#4e9459', 0.5);

  // low tea table, teapot (difference: celadon -> plum), sweets, book
  softShadow(ctx, 300, 396, 118, 9, 0.22);
  rr(ctx, 196, 348, 208, 14, 5);
  ctx.fillStyle = '#8a5a3b'; ctx.fill();
  ctx.strokeStyle = 'rgba(60,36,20,0.5)'; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.fillRect(212, 362, 11, 32);
  ctx.fillRect(378, 362, 11, 32);
  rr(ctx, 196, 348, 208, 5, 3);
  ctx.fillStyle = 'rgba(255,240,210,0.35)'; ctx.fill();
  drawTeapot(ctx, 286, 318, 1.08, changed ? '#8e4a7d' : '#7fb8a4', t); // DIFF tea-teapot (286,318)
  // plate of sweets
  ellipse(ctx, 356, 344, 27, 7, '#fdf3dd');
  for (const [dx, c] of [[-14, '#f2a0bc'], [0, '#fdf3dd'], [14, '#a8d8b9']]) {
    circle(ctx, 356 + dx, 336, 8.4, c);
    circle(ctx, 356 + dx, 330, 2.6, '#d64541');
  }
  // closed book + reading glasses rest beside it (not a difference)
  rr(ctx, 214, 330, 44, 15, 3);
  ctx.fillStyle = '#6b4a8f'; ctx.fill();
  rr(ctx, 218, 334, 36, 7, 2);
  ctx.strokeStyle = 'rgba(255,220,150,0.8)'; ctx.lineWidth = 1.6; ctx.stroke();

  // tea tray with cups (difference: three cups -> two cups)
  rr(ctx, 132, 392, 112, 13, 5);
  ctx.fillStyle = '#6e4a2f'; ctx.fill();
  drawCup(ctx, 156, 380, 1.05);
  if (!changed) drawCup(ctx, 188, 372, 1.15); // DIFF tea-cups (188,372)
  drawCup(ctx, 220, 380, 1.05);

  drawStoneLantern(ctx, 424, 428, t);
  drawGrassTufts(ctx, 452, 233, 22, '#4e9459');
  // stepping stones + fallen petals
  const rnd = seeded(239);
  for (let i = 0; i < 5; i++) ellipse(ctx, 292 + i * 34, 442 - (i % 2) * 7, 15, 5.4, 'rgba(141,138,163,0.75)');
  for (let i = 0; i < 18; i++) {
    ellipse(ctx, 40 + rnd() * 480, 392 + rnd() * 58, 4.4, 2.6, 'rgba(242,160,188,0.65)', rnd() * 3);
  }

  // the little black cat, same in both pictures here
  drawBlackCat(ctx, 486, 436, 0.74, t, { flip: true });

  drawFireflies(ctx, t, 241, 10, 330);
  paintPaperTexture(ctx, 251);
}
