// Scene 4 — The Cat's Library (8 differences).
// variant 0 = original (left), variant 1 = changed (right).

import {
  seeded, rr, circle, ellipse, poly, line, paintSky, paintGlow, softShadow,
  drawStars, drawWindow, drawBook, drawCup, drawFlower, drawFish,
  drawBlackCat, paintPaperTexture, drawCrescentMoon, drawLantern,
} from './art.js';
import { FONT_DISPLAY } from './config.js';

const SPINE_COLORS = ['#a52f35', '#2e8b8b', '#c47f16', '#6b4a8f', '#3a6ea8', '#4e9459', '#8e4a7d', '#b45a3c'];

// One shelf row of book spines; skipX leaves a gap for a declared book.
function drawBookRow(ctx, x, y, w, seed, skipX = null) {
  const rnd = seeded(seed);
  let cx = x;
  while (cx < x + w - 12) {
    const bw = 13 + rnd() * 11;
    const bh = 44 + rnd() * 16;
    if (skipX !== null && Math.abs(cx + bw / 2 - skipX) < 20) { cx += bw + 2; continue; }
    rr(ctx, cx, y - bh, bw, bh, 2.4);
    ctx.fillStyle = SPINE_COLORS[Math.floor(rnd() * SPINE_COLORS.length)];
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,20,40,0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,220,150,0.75)';
    ctx.fillRect(cx + 2.4, y - bh + 6, bw - 4.8, 2.6);
    ctx.fillRect(cx + 2.4, y - 10, bw - 4.8, 2.6);
    if (rnd() > 0.72) circle(ctx, cx + bw / 2, y - bh / 2, 3, 'rgba(255,220,150,0.8)');
    cx += bw + 2;
  }
}

function drawBookshelf(ctx, x, y, w, rows, seed, skip = {}) {
  softShadow(ctx, x + w / 2, y + rows * 72 + 6, w * 0.54, 8, 0.2);
  rr(ctx, x - 8, y - 14, w + 16, rows * 72 + 22, 6);
  ctx.fillStyle = '#6e4a2f'; ctx.fill();
  ctx.strokeStyle = 'rgba(40,24,14,0.55)'; ctx.lineWidth = 2.2; ctx.stroke();
  for (let row = 0; row < rows; row++) {
    const shelfY = y + row * 72 + 58;
    rr(ctx, x, y + row * 72 - 4, w, 62, 3);
    ctx.fillStyle = '#4a3350'; ctx.fill();
    drawBookRow(ctx, x + 5, shelfY, w - 10, seed + row * 17, skip[row] ?? null);
    rr(ctx, x - 4, shelfY, w + 8, 9, 3);
    ctx.fillStyle = '#8a5a3b'; ctx.fill();
  }
}

function drawClock(ctx, changed) {
  const x = 286, y = 86;
  softShadow(ctx, x, y + 40, 36, 6, 0.18);
  circle(ctx, x, y, 37, '#6e4a2f');
  circle(ctx, x, y, 32, '#fdf3dd');
  ctx.strokeStyle = 'rgba(90,60,40,0.5)';
  ctx.lineWidth = 1.6;
  circle(ctx, x, y, 32, null); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const big = i % 3 === 0;
    line(ctx,
      x + Math.cos(a) * (big ? 24 : 27), y + Math.sin(a) * (big ? 24 : 27),
      x + Math.cos(a) * 30, y + Math.sin(a) * 30,
      '#4a3d5e', big ? 3 : 1.8);
  }
  // DIFF library-clock (286,86): about 7:05 -> about 4:40
  const hourAngle = changed ? ((4 + 40 / 60) / 12) * Math.PI * 2 - Math.PI / 2
    : ((7 + 5 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minuteAngle = changed ? (40 / 60) * Math.PI * 2 - Math.PI / 2
    : (5 / 60) * Math.PI * 2 - Math.PI / 2;
  line(ctx, x, y, x + Math.cos(hourAngle) * 16, y + Math.sin(hourAngle) * 16, '#2a2138', 4.6);
  line(ctx, x, y, x + Math.cos(minuteAngle) * 24, y + Math.sin(minuteAngle) * 24, '#2a2138', 3.2);
  circle(ctx, x, y, 4, '#c47f16');
  // pendulum case below
  rr(ctx, x - 13, y + 36, 26, 34, 5);
  ctx.fillStyle = '#6e4a2f'; ctx.fill();
  rr(ctx, x - 8, y + 41, 16, 24, 4);
  ctx.fillStyle = 'rgba(253,243,221,0.85)'; ctx.fill();
  line(ctx, x, y + 42, x + 4, y + 58, '#8a5a2b', 2.2);
  circle(ctx, x + 4.6, y + 60, 5, '#f5b93f');
}

function drawPicture(ctx, changed) {
  const x = 84, y = 84;
  rr(ctx, x - 40, y - 32, 80, 64, 5);
  ctx.fillStyle = '#8a5a2b'; ctx.fill();
  ctx.strokeStyle = 'rgba(50,32,14,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  rr(ctx, x - 33, y - 25, 66, 50, 3);
  const g = ctx.createLinearGradient(0, y - 25, 0, y + 25);
  g.addColorStop(0, '#2e2a5e');
  g.addColorStop(1, '#6b4a8f');
  ctx.fillStyle = g; ctx.fill();
  // DIFF library-picture (84,84): crescent moon -> golden fish
  if (!changed) {
    drawCrescentMoon(ctx, x - 6, y - 4, 16);
    circle(ctx, x + 20, y - 14, 2.4, '#fff3cf');
    circle(ctx, x + 14, y + 10, 1.9, '#fff3cf');
    circle(ctx, x - 24, y + 14, 1.9, '#fff3cf');
  } else {
    drawFish(ctx, x, y, 1.25, '#f5b93f');
    circle(ctx, x - 22, y - 14, 2.6, 'rgba(200,230,255,0.85)');
    circle(ctx, x + 22, y + 12, 2.2, 'rgba(200,230,255,0.85)');
    circle(ctx, x + 16, y - 16, 1.8, 'rgba(200,230,255,0.85)');
  }
}

function drawGlobe(ctx, changed) {
  const x = 452, y = 168;
  // stand
  line(ctx, x, y + 30, x, y + 52, '#8a5a2b', 5);
  ellipse(ctx, x, y + 56, 26, 7, '#6e4a2f');
  ctx.strokeStyle = '#c47f16';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, 35, Math.PI * 0.72, Math.PI * 1.95);
  ctx.stroke();
  // DIFF library-globe (452,168): teal oceans -> plum oceans
  const ocean = changed ? '#8e4a9e' : '#2e8b8b';
  const land = changed ? '#f5b93f' : '#a8d8a0';
  const g = ctx.createRadialGradient(x - 11, y - 13, 6, x, y, 34);
  g.addColorStop(0, 'rgba(255,255,255,0.5)');
  g.addColorStop(0.4, ocean);
  g.addColorStop(1, ocean);
  circle(ctx, x, y, 31, null);
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = 'rgba(40,30,60,0.45)'; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.save();
  circle(ctx, x, y, 31, null);
  ctx.clip();
  ellipse(ctx, x - 13, y - 10, 13, 9, land, -0.4);
  ellipse(ctx, x + 12, y + 4, 15, 10, land, 0.35);
  ellipse(ctx, x - 4, y + 19, 10, 7, land, 0.2);
  ellipse(ctx, x + 18, y - 17, 8, 6, land, -0.3);
  ctx.strokeStyle = 'rgba(255,248,232,0.4)';
  ctx.lineWidth = 1.4;
  for (const f of [-0.55, 0, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(f) * 31 + 2, 31, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawOpenBookOnLectern(ctx, changed) {
  const x = 226;
  // lectern stand
  line(ctx, x, 268, x, 392, '#6e4a2f', 8);
  poly(ctx, [[x - 34, 398], [x + 34, 398], [x + 18, 386], [x - 18, 386]], '#6e4a2f');
  line(ctx, x - 52, 272, x + 52, 272, '#7a4a30', 7);
  // open pages
  softShadow(ctx, x, 276, 62, 7, 0.2);
  ctx.beginPath();
  ctx.moveTo(x, 216);
  ctx.quadraticCurveTo(x - 34, 202, x - 58, 212);
  ctx.lineTo(x - 58, 262);
  ctx.quadraticCurveTo(x - 30, 252, x, 264);
  ctx.quadraticCurveTo(x + 30, 252, x + 58, 262);
  ctx.lineTo(x + 58, 212);
  ctx.quadraticCurveTo(x + 34, 202, x, 216);
  ctx.closePath();
  ctx.fillStyle = '#fdf6e2'; ctx.fill();
  ctx.strokeStyle = 'rgba(120,90,60,0.55)'; ctx.lineWidth = 2; ctx.stroke();
  line(ctx, x, 216, x, 264, 'rgba(120,90,60,0.5)', 2);
  // printed lines + a small moon illustration
  ctx.strokeStyle = 'rgba(90,75,110,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    line(ctx, x - 48, 226 + i * 9, x - 10, 222 + i * 9, 'rgba(90,75,110,0.5)', 2);
    line(ctx, x + 22, 224 + i * 9, x + 48, 228 + i * 9, 'rgba(90,75,110,0.5)', 2);
  }
  drawCrescentMoon(ctx, x + 12, 228, 8, '#c47f16');
  // DIFF library-ribbon (226,240): red bookmark ribbon -> blue ribbon
  ctx.fillStyle = changed ? '#3a6ea8' : '#d64541';
  poly(ctx, [[x - 6, 212], [x + 6, 212], [x + 6, 268], [x, 258], [x - 6, 268]], null);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,248,232,0.65)';
  ctx.fillRect(x - 2, 216, 4, 40);
}

export function drawLibraryScene(ctx, variant, t) {
  const changed = variant === 1;

  // warm lamplit wall with wood panelling
  paintSky(ctx, [[0, '#5d4a72'], [0.5, '#7a5a72'], [1, '#8a6248']]);
  ctx.fillStyle = 'rgba(255,220,170,0.07)';
  for (let x = 0; x < 560; x += 56) ctx.fillRect(x, 0, 28, 392);
  line(ctx, 0, 392, 560, 392, 'rgba(40,24,20,0.5)', 3);

  // arched moon window in the centre back wall
  rr(ctx, 246, 168, 80, 128, 38);
  const winG = ctx.createLinearGradient(0, 168, 0, 296);
  winG.addColorStop(0, '#2e2a5e');
  winG.addColorStop(1, '#6b4a8f');
  ctx.fillStyle = winG; ctx.fill();
  ctx.strokeStyle = '#6e4a2f'; ctx.lineWidth = 5; ctx.stroke();
  ctx.save();
  rr(ctx, 246, 168, 80, 128, 38);
  ctx.clip();
  drawStars(ctx, t, 401, 26, 280);
  drawCrescentMoon(ctx, 300, 206, 17);
  poly(ctx, [[246, 296], [246, 262], [282, 244], [316, 262], [326, 296]], 'rgba(36,29,64,0.9)');
  ctx.restore();
  line(ctx, 286, 172, 286, 296, '#6e4a2f', 3.4);
  line(ctx, 248, 236, 324, 236, '#6e4a2f', 3.4);
  // curtains
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(286 + dir * 46, 160);
    ctx.quadraticCurveTo(286 + dir * 30, 230, 286 + dir * 44, 302);
    ctx.lineTo(286 + dir * 58, 302);
    ctx.lineTo(286 + dir * 58, 160);
    ctx.closePath();
    ctx.fillStyle = '#a52f35';
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,20,30,0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(286 + dir * (48 + i * 4), 166);
      ctx.quadraticCurveTo(286 + dir * (38 + i * 4), 232, 286 + dir * (50 + i * 3), 298);
      ctx.stroke();
    }
  }
  line(ctx, 222, 158, 350, 158, '#8a5a2b', 5);
  circle(ctx, 220, 158, 6, '#f5b93f');
  circle(ctx, 352, 158, 6, '#f5b93f');

  drawPicture(ctx, changed);
  drawClock(ctx, changed);

  // bookshelves left and right (one declared spine on the left shelf)
  drawBookshelf(ctx, 30, 149, 150, 3, 409, { 0: 104 });
  // DIFF library-book (104,176): red spine -> teal spine
  rr(ctx, 104 - 13, 176 - 31, 26, 62, 3);
  ctx.fillStyle = changed ? '#2e8b8b' : '#c0392b'; ctx.fill();
  ctx.strokeStyle = 'rgba(30,20,40,0.45)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = 'rgba(255,220,150,0.9)';
  ctx.fillRect(104 - 9, 176 - 24, 18, 3.4);
  ctx.fillRect(104 - 9, 176 + 18, 18, 3.4);
  ctx.fillStyle = '#ffe9b8';
  ctx.font = `bold 17px ${FONT_DISPLAY}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('月', 104, 176);
  drawBookshelf(ctx, 402, 236, 128, 2, 419);
  drawGlobe(ctx, changed);
  drawLantern(ctx, 516, 84, 16, '#d64541', t, { symbol: '书' });

  // floor + patterned rug
  const floor = ctx.createLinearGradient(0, 392, 0, 460);
  floor.addColorStop(0, '#8a5f42');
  floor.addColorStop(1, '#6b4630');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 392, 560, 68);
  ctx.strokeStyle = 'rgba(50,32,20,0.4)';
  for (let x = 30; x < 560; x += 64) line(ctx, x, 394, x - 10, 460, 'rgba(50,32,20,0.35)', 2);
  ellipse(ctx, 286, 436, 196, 26, '#7a3a52');
  ellipse(ctx, 286, 436, 172, 20, '#8e4a5e');
  ellipse(ctx, 286, 436, 120, 13, '#a85a6e');
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    circle(ctx, 286 + Math.cos(a) * 148, 436 + Math.sin(a) * 16.5, 4, '#f5b93f');
  }

  drawOpenBookOnLectern(ctx, changed);

  // desk with lamp (difference: green shade -> amber shade), cup, book stack
  softShadow(ctx, 150, 404, 104, 8, 0.22);
  rr(ctx, 52, 356, 196, 14, 5);
  ctx.fillStyle = '#7a4a30'; ctx.fill();
  ctx.strokeStyle = 'rgba(50,32,18,0.5)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillRect(64, 370, 12, 40);
  ctx.fillRect(224, 370, 12, 40);
  rr(ctx, 84, 374, 62, 26, 4);
  ctx.fillStyle = '#6e4a2f'; ctx.fill();
  circle(ctx, 115, 387, 3.6, '#f5b93f');
  paintGlow(ctx, 164, 322, 66, 'rgba(255,205,110,0.5)');
  line(ctx, 164, 356, 164, 332, '#8a5a2b', 5);
  ellipse(ctx, 164, 358, 20, 5.4, '#6e4a2f');
  poly(ctx, [[164 - 30, 336], [164 + 30, 336], [164 + 18, 304], [164 - 18, 304]],
    changed ? '#f08a2e' : '#2e7d5b'); // DIFF library-lamp (164,320)
  ellipse(ctx, 164, 336, 30, 6, changed ? '#ffd9a0' : '#ffe6a8');
  circle(ctx, 164, 334, 6, '#fff3cf');
  drawCup(ctx, 216, 344, 1.05);
  drawBook(ctx, 96, 342, 52, 30, '#3a6ea8', { symbol: '★' });
  drawBook(ctx, 100, 318, 44, 26, '#a52f35', { symbol: '☾' });

  // potted plant (difference: pink flower -> no flower)
  softShadow(ctx, 492, 404, 40, 6, 0.22);
  rr(ctx, 462, 356, 60, 10, 4);
  ctx.fillStyle = '#7a4a30'; ctx.fill();
  ctx.fillRect(470, 366, 9, 38);
  ctx.fillRect(505, 366, 9, 38);
  poly(ctx, [[492 - 24, 356], [492 + 24, 356], [492 + 17, 322], [492 - 17, 322]], '#b45a3c');
  rr(ctx, 492 - 26, 314, 52, 11, 4);
  ctx.fillStyle = '#c96a48'; ctx.fill();
  const leafAngles = [-1.15, -0.7, -0.25, 0.25, 0.7, 1.15];
  leafAngles.forEach((a, i) => {
    const lx = 492 + Math.sin(a) * 34;
    const ly = 316 - Math.cos(a) * 34;
    ellipse(ctx, lx, ly, 17, 7, i % 2 ? '#5da368' : '#4e9459', a + Math.PI / 2);
    line(ctx, 492, 318, lx, ly, 'rgba(46,92,58,0.7)', 2.2);
  });
  if (!changed) drawFlower(ctx, 492, 300, 12, '#f2a0bc', '#d64541'); // DIFF library-plant (492,300)
  drawFlower(ctx, 464, 316, 7, '#f7a8c4', '#d64541');
  drawFlower(ctx, 520, 318, 7, '#f7a8c4', '#d64541');

  // armchair behind the cat + stacked books on the floor
  rr(ctx, 330, 330, 104, 78, 16);
  ctx.fillStyle = '#6b4a8f'; ctx.fill();
  rr(ctx, 342, 342, 80, 54, 12);
  ctx.fillStyle = '#7d5aa8'; ctx.fill();
  ellipse(ctx, 334, 392, 17, 24, '#5d3f7d');
  ellipse(ctx, 430, 392, 17, 24, '#5d3f7d');
  drawBook(ctx, 292, 420, 58, 22, '#2e8b8b', {});
  drawBook(ctx, 296, 400, 50, 20, '#c47f16', {});
  drawBook(ctx, 290, 382, 42, 18, '#a52f35', {});

  // the little black cat reading (difference: glasses missing in changed)
  drawBlackCat(ctx, 392, 445, 0.85, t, { glasses: !changed }); // DIFF library-glasses (392,352)
  // open book at the cat's paws
  ctx.beginPath();
  ctx.moveTo(392, 438);
  ctx.quadraticCurveTo(368, 430, 350, 436);
  ctx.lineTo(350, 452);
  ctx.quadraticCurveTo(370, 446, 392, 452);
  ctx.quadraticCurveTo(414, 446, 434, 452);
  ctx.lineTo(434, 436);
  ctx.quadraticCurveTo(416, 430, 392, 438);
  ctx.closePath();
  ctx.fillStyle = '#fdf6e2'; ctx.fill();
  ctx.strokeStyle = 'rgba(120,90,60,0.55)'; ctx.lineWidth = 1.8; ctx.stroke();

  // wall sconce glows
  paintGlow(ctx, 210, 84, 44, 'rgba(255,205,110,0.4)');
  paintGlow(ctx, 368, 84, 44, 'rgba(255,205,110,0.4)');
  circle(ctx, 210, 84, 6, '#ffe6a8');
  circle(ctx, 368, 84, 6, '#ffe6a8');

  paintPaperTexture(ctx, 421);
}
