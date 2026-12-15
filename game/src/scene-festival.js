// Scene 5 — Moon Festival Rooftops (10 differences).
// variant 0 = original (left), variant 1 = changed (right).

import {
  seeded, rr, circle, ellipse, poly, line, paintSky, paintGlow, softShadow,
  drawStars, drawCloud, drawLantern, drawRoof, drawWindow, drawTree,
  drawStringLights, drawBlackCat, paintPaperTexture, drawTeapot, drawCup,
} from './art.js';

function drawFirework(ctx, x, y, color, t, seed) {
  const rnd = seeded(seed);
  paintGlow(ctx, x, y, 58, 'rgba(255,220,150,0.35)');
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + rnd() * 0.12;
    const len = 30 + rnd() * 20;
    const ex = x + Math.cos(a) * len;
    const ey = y + Math.sin(a) * len + 5;
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.55 + rnd() * 0.45;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * 8, y + Math.sin(a) * 8);
    ctx.quadraticCurveTo(x + Math.cos(a) * len * 0.7, y + Math.sin(a) * len * 0.7, ex, ey);
    ctx.stroke();
    circle(ctx, ex, ey, 2.6, color);
  }
  ctx.globalAlpha = 1;
  circle(ctx, x, y, 4.6, '#fff8e8');
  void t;
}

function drawMoonWithRabbit(ctx, changed) {
  const x = 112, y = 84, r = 43;
  paintGlow(ctx, x, y, 118, 'rgba(255,233,184,0.55)');
  const g = ctx.createRadialGradient(x - 14, y - 16, 10, x, y, r);
  g.addColorStop(0, '#fff8e0');
  g.addColorStop(1, '#f2d492');
  circle(ctx, x, y, r, null);
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = 'rgba(196,150,70,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // craters (same in both pictures)
  for (const [dx, dy, cr] of [[-24, 18, 8], [22, 24, 6.4], [28, -20, 5.4], [-30, -14, 5]]) {
    circle(ctx, x + dx, y + dy, cr, 'rgba(214,178,110,0.5)');
  }
  // DIFF festival-moon (112,84): rabbit silhouette in the moon -> gone
  if (!changed) {
    ctx.fillStyle = 'rgba(150,110,70,0.75)';
    ellipse(ctx, x + 2, y + 12, 15, 11, 'rgba(150,110,70,0.75)', -0.25); // body
    circle(ctx, x - 11, y + 1, 8.4, 'rgba(150,110,70,0.75)');              // head
    ellipse(ctx, x - 16, y - 17, 4.4, 14, 'rgba(150,110,70,0.75)', -0.28); // ears
    ellipse(ctx, x - 7, y - 18, 4.4, 14.6, 'rgba(150,110,70,0.75)', 0.16);
    ellipse(ctx, x + 15, y + 20, 9, 5, 'rgba(150,110,70,0.75)', -0.3);     // foot
    ellipse(ctx, x - 8, y + 18, 5, 8, 'rgba(150,110,70,0.75)', 0.4);       // foreleg
  }
}

function drawRooftopLayer(ctx, baseY, color, seed, litWindows = true) {
  const rnd = seeded(seed);
  let x = -20;
  while (x < 580) {
    const w = 86 + rnd() * 76;
    const h = 44 + rnd() * 42;
    ctx.fillStyle = color;
    ctx.fillRect(x + 8, baseY - h + 22, w - 16, h);
    drawRoof(ctx, x + w / 2, baseY - h, w, 30, color, 'rgba(255,255,255,0.07)');
    if (litWindows) {
      for (let i = 0; i < 3; i++) {
        if (rnd() > 0.42) {
          rr(ctx, x + 18 + rnd() * (w - 42), baseY - h + 36 + rnd() * (h - 48), 11, 14, 2);
          ctx.fillStyle = rnd() > 0.3 ? 'rgba(255,205,110,0.9)' : 'rgba(70,64,110,0.9)';
          ctx.fill();
        }
      }
    }
    x += w + 6;
  }
}

function drawBanner(ctx, changed, t) {
  const x = 452, y = 112;
  line(ctx, x + 34, 44, x + 34, 196, '#4a3350', 5);
  line(ctx, x - 30, 62, x + 36, 62, '#4a3350', 4);
  const wave = Math.sin(t * 1.7) * 2.4;
  ctx.beginPath();
  ctx.moveTo(x - 27, 66);
  ctx.quadraticCurveTo(x + wave, 104, x - 27 + wave, 150);
  ctx.lineTo(x, 138 + wave);
  ctx.lineTo(x + 27, 150);
  ctx.quadraticCurveTo(x + 27 - wave, 104, x + 27, 66);
  ctx.closePath();
  ctx.fillStyle = '#a52f35';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,150,0.75)';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  // DIFF festival-banner (452,112): moon symbol -> star symbol
  if (!changed) {
    ctx.beginPath();
    ctx.arc(x, y, 16, Math.PI * 0.32, Math.PI * 1.68, false);
    ctx.quadraticCurveTo(x + 11.5, y, x + 16 * Math.cos(Math.PI * 0.32), y + 16 * Math.sin(Math.PI * 0.32));
    ctx.closePath();
    ctx.fillStyle = '#ffd873';
    ctx.fill();
  } else {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const rad = i % 2 ? 8 : 18;
      const px = x + Math.cos(a) * rad;
      const py = y + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = '#ffd873';
    ctx.fill();
  }
  circle(ctx, x, 82, 3.4, '#ffd873');
  circle(ctx, x, 140, 3.4, '#ffd873');
}

function drawDrum(ctx, changed) {
  const x = 318, y = 238;
  // stand
  line(ctx, x - 26, y + 30, x - 36, y + 78, '#6e4a2f', 6);
  line(ctx, x + 26, y + 30, x + 36, y + 78, '#6e4a2f', 6);
  line(ctx, x - 34, y + 62, x + 34, y + 62, '#6e4a2f', 5);
  softShadow(ctx, x, y + 84, 52, 7, 0.25);
  // barrel body + face
  ellipse(ctx, x, y, 40, 40, '#a52f35');
  circle(ctx, x, y, 40, null);
  ctx.strokeStyle = 'rgba(90,25,35,0.7)';
  ctx.lineWidth = 3;
  ctx.stroke();
  circle(ctx, x, y, 33, '#fdf0d0');
  ctx.strokeStyle = 'rgba(150,105,55,0.65)';
  ctx.lineWidth = 2;
  circle(ctx, x, y, 33, null); ctx.stroke();
  // studs around the rim
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    circle(ctx, x + Math.cos(a) * 36.5, y + Math.sin(a) * 36.5, 2.7, '#f5b93f');
  }
  // DIFF festival-drum (318,238): gold dot ring -> teal stripes
  if (!changed) {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      circle(ctx, x + Math.cos(a) * 21, y + Math.sin(a) * 21, 5.2, '#f5b93f');
    }
    circle(ctx, x, y, 9, '#d64541');
    circle(ctx, x, y, 4, '#ffd873');
  } else {
    ctx.save();
    circle(ctx, x, y, 32, null);
    ctx.clip();
    ctx.fillStyle = '#2e8b8b';
    for (const dx of [-24, -8, 8, 24]) ctx.fillRect(x + dx - 4.4, y - 34, 8.8, 68);
    ctx.restore();
    circle(ctx, x, y, 9, '#fdf0d0');
    ctx.strokeStyle = '#2e8b8b';
    ctx.lineWidth = 2.4;
    circle(ctx, x, y, 9, null); ctx.stroke();
  }
  // drumsticks resting on top
  line(ctx, x - 30, y - 44, x - 6, y - 30, '#c99a6b', 4.4);
  circle(ctx, x - 32, y - 45, 5, '#d64541');
  line(ctx, x + 30, y - 44, x + 7, y - 30, '#c99a6b', 4.4);
  circle(ctx, x + 32, y - 45, 5, '#d64541');
}

function drawDancer(ctx, changed, t) {
  const x = 472, ground = 372;
  const sway = Math.sin(t * 1.4) * 2;
  softShadow(ctx, x, ground + 4, 42, 7, 0.28);
  // flowing dress
  ctx.beginPath();
  ctx.moveTo(x - 13, ground - 96);
  ctx.quadraticCurveTo(x - 40 + sway, ground - 44, x - 44, ground);
  ctx.quadraticCurveTo(x, ground + 8, x + 44, ground);
  ctx.quadraticCurveTo(x + 38 - sway, ground - 48, x + 13, ground - 96);
  ctx.closePath();
  const dress = ctx.createLinearGradient(0, ground - 100, 0, ground);
  dress.addColorStop(0, '#e86a92');
  dress.addColorStop(1, '#a52f5e');
  ctx.fillStyle = dress;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,150,0.8)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x - 42, ground - 4);
  ctx.quadraticCurveTo(x, ground + 6, x + 42, ground - 4);
  ctx.stroke();
  for (const [dx, dy] of [[-18, -34], [8, -52], [20, -24], [-4, -76]]) {
    circle(ctx, x + dx, ground + dy, 3.6, 'rgba(255,220,150,0.85)');
  }
  // sash + torso
  rr(ctx, x - 15, ground - 104, 30, 15, 6);
  ctx.fillStyle = '#f5b93f'; ctx.fill();
  ellipse(ctx, x, ground - 116, 16, 17, '#f2a0bc');
  // arms: one raised holding the fan, one sweeping low
  ctx.strokeStyle = '#f2c4a0';
  ctx.lineCap = 'round';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x - 12, ground - 122);
  ctx.quadraticCurveTo(x - 30, ground - 116, x - 20, ground - 104);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 12, ground - 124);
  ctx.quadraticCurveTo(x - 4, ground - 112, x - 16, ground - 82);
  ctx.stroke();
  // wide sleeves
  poly(ctx, [[x - 14, ground - 130], [x - 42, ground - 104], [x - 18, ground - 92]], 'rgba(242,160,188,0.9)');
  // head + hair bun + hairpin
  circle(ctx, x, ground - 146, 15.5, '#f7d7b8');
  ctx.beginPath();
  ctx.arc(x, ground - 150, 16, Math.PI * 0.95, Math.PI * 2.05);
  ctx.quadraticCurveTo(x, ground - 162, x - 16, ground - 150);
  ctx.closePath();
  ctx.fillStyle = '#2a2138';
  ctx.fill();
  circle(ctx, x + 10, ground - 164, 8.4, '#2a2138');
  line(ctx, x + 2, ground - 170, x + 24, ground - 158, '#f5b93f', 3);
  circle(ctx, x + 25, ground - 157, 4, '#e86a92');
  circle(ctx, x - 5.4, ground - 144, 1.9, '#2a2138');
  circle(ctx, x + 5.4, ground - 144, 1.9, '#2a2138');
  ellipse(ctx, x - 9, ground - 138, 4.2, 2.6, 'rgba(232,140,160,0.65)');
  ellipse(ctx, x + 9, ground - 138, 4.2, 2.6, 'rgba(232,140,160,0.65)');
  poly(ctx, [[x - 3.4, ground - 136], [x + 3.4, ground - 136], [x, ground - 133]], '#c0392b');

  // DIFF festival-fan (452,262): pink fan -> blue fan, held high to the left
  const fx = 452, fy = 262;
  ctx.save();
  ctx.translate(fx, fy + 26);
  ctx.rotate(-0.22 + Math.sin(t * 1.4) * 0.05);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, 34, Math.PI * 1.12, Math.PI * 1.88);
  ctx.closePath();
  ctx.fillStyle = changed ? '#5b8fd6' : '#f7a8c4';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,150,0.9)';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(90,50,80,0.45)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI * (1.12 + (0.76 * i) / 6);
    line(ctx, 0, 0, Math.cos(a) * 33, Math.sin(a) * 33, 'rgba(90,50,80,0.4)', 1.6);
  }
  circle(ctx, 0, -20, 6, changed ? '#fdf3dd' : '#d64541');
  ctx.restore();
  line(ctx, fx, fy + 26, fx + 4, fy + 42, '#8a5a2b', 4);
}

function drawRabbitLantern(ctx, changed, t) {
  const x = 428, y = 376;
  const body = changed ? '#5ec8b8' : '#f7a8c4'; // DIFF festival-rabbit (428,376)
  const dark = changed ? '#2e8b8b' : '#e86a92';
  paintGlow(ctx, x, y, 62, 'rgba(255,205,150,0.5)');
  softShadow(ctx, x, y + 34, 42, 7, 0.28);
  // ears
  ellipse(ctx, x - 13, y - 44, 8, 24, body, -0.22);
  ellipse(ctx, x + 13, y - 46, 8, 25, body, 0.2);
  ellipse(ctx, x - 13, y - 44, 3.8, 16, 'rgba(255,248,232,0.85)', -0.22);
  ellipse(ctx, x + 13, y - 46, 3.8, 17, 'rgba(255,248,232,0.85)', 0.2);
  // round glowing body with lantern ribs
  const g = ctx.createRadialGradient(x - 10, y - 12, 8, x, y, 40);
  g.addColorStop(0, '#fff6e0');
  g.addColorStop(0.5, body);
  g.addColorStop(1, dark);
  ellipse(ctx, x, y, 36, 33, null);
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = 'rgba(120,50,80,0.4)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(120,50,80,0.25)';
  ctx.lineWidth = 1.3;
  for (const f of [-0.6, -0.3, 0.3, 0.6]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(f) * 36 + 2, 32, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // face + feet + tail
  circle(ctx, x - 12, y - 6, 3.2, '#2a2138');
  circle(ctx, x + 12, y - 6, 3.2, '#2a2138');
  poly(ctx, [[x - 3.4, y + 2], [x + 3.4, y + 2], [x, y + 6]], '#c0392b');
  ellipse(ctx, x - 20, y + 5, 6, 3.6, 'rgba(232,106,146,0.55)');
  ellipse(ctx, x + 20, y + 5, 6, 3.6, 'rgba(232,106,146,0.55)');
  ellipse(ctx, x - 20, y + 31, 13, 6, dark);
  ellipse(ctx, x + 20, y + 31, 13, 6, dark);
  circle(ctx, x + 37, y + 16, 8, '#fdf3dd');
  void t;
}

export function drawFestivalScene(ctx, variant, t) {
  const changed = variant === 1;

  // deep festival night
  paintSky(ctx, [[0, '#1d1a44'], [0.45, '#37306e'], [0.78, '#5d447e'], [1, '#7a527e']]);
  drawStars(ctx, t, 503, 90, 260);
  drawCloud(ctx, 250, 130, 0.8, 'rgba(150,135,200,0.35)');
  drawCloud(ctx, 500, 196, 0.62, 'rgba(150,135,200,0.3)');
  drawMoonWithRabbit(ctx, changed);
  // DIFF festival-firework (392,64): gold burst -> violet burst
  drawFirework(ctx, 392, 64, changed ? '#b388e8' : '#ffd873', t, 509);
  drawFirework(ctx, 206, 52, '#f7a8c4', t, 521);

  // distant pagoda silhouette
  ctx.fillStyle = 'rgba(40,34,80,0.9)';
  ctx.fillRect(516, 196, 26, 96);
  for (let i = 0; i < 3; i++) drawRoof(ctx, 529, 182 + i * 34, 62 - i * 8, 20, 'rgba(40,34,80,0.95)', 'rgba(255,255,255,0.05)');
  line(ctx, 529, 168, 529, 182, 'rgba(40,34,80,0.95)', 4);
  circle(ctx, 529, 164, 4, '#ffd873');

  drawRooftopLayer(ctx, 330, 'rgba(52,44,96,0.85)', 523);
  drawRooftopLayer(ctx, 372, 'rgba(44,36,84,0.95)', 541);

  // left house with the round window (difference: lit -> dark)
  rr(ctx, 66, 176, 164, 158, 6);
  ctx.fillStyle = '#4a3d6e'; ctx.fill();
  ctx.strokeStyle = 'rgba(20,16,44,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  drawRoof(ctx, 148, 138, 204, 48, '#322a5c');
  drawWindow(ctx, 148, 216, 58, 58, !changed, true); // DIFF festival-window (148,216)
  drawWindow(ctx, 104, 292, 34, 44, true);
  drawWindow(ctx, 192, 292, 34, 44, false);
  rr(ctx, 134, 282, 30, 52, 5);
  ctx.fillStyle = '#5d4030'; ctx.fill();
  circle(ctx, 158, 308, 3, '#f5b93f');

  // string lights across the rooftops (difference: centre bulb missing)
  drawStringLights(ctx, 70, 118, 350, 118, 32, 9, t, { // DIFF festival-bulb (210,150)
    skipIndex: changed ? 4 : -1,
  });
  drawStringLights(ctx, 350, 118, 548, 140, 24, 7, t);

  // tall festival lantern (difference: red -> teal)
  line(ctx, 286, 0, 286, 40, 'rgba(20,16,44,0.8)', 2.2);
  drawLantern(ctx, 286, 74, 27, changed ? '#2e8b8b' : '#d64541', t, { // DIFF festival-lantern (286,74)
    light: changed ? '#c9f2e4' : '#ffd9a8',
    dark: changed ? '#1f6a6a' : '#a52f35',
    symbol: '月',
    symbolColor: changed ? 'rgba(16,70,70,0.85)' : 'rgba(122,32,32,0.85)',
  });
  drawLantern(ctx, 52, 252, 15, '#f5b93f', t, {});
  drawLantern(ctx, 366, 170, 14, '#e86a92', t, { symbol: '秋' });
  drawLantern(ctx, 528, 300, 16, '#d64541', t, {});

  drawBanner(ctx, changed, t);
  drawDrum(ctx, changed);
  drawDancer(ctx, changed, t);

  // foreground rooftop terrace with tiles and railing
  const terrace = ctx.createLinearGradient(0, 384, 0, 460);
  terrace.addColorStop(0, '#5d4a72');
  terrace.addColorStop(1, '#42335c');
  ctx.fillStyle = terrace;
  ctx.fillRect(0, 384, 560, 76);
  ctx.strokeStyle = 'rgba(255,220,180,0.16)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row++) {
    for (let x = -16 + (row % 2) * 24; x < 560; x += 48) {
      ctx.beginPath();
      ctx.arc(x + 24, 404 + row * 22, 24, Math.PI, Math.PI * 2);
      ctx.stroke();
    }
  }
  line(ctx, 0, 384, 560, 384, 'rgba(255,220,180,0.4)', 3);

  // osmanthus tree, mooncake table, tea things
  drawTree(ctx, 46, 444, 0.78, { seed: 547, fruit: '#f5b93f', greens: ['#3a6a52', '#47805e', '#548c68'] });
  softShadow(ctx, 128, 440, 58, 7, 0.25);
  rr(ctx, 76, 404, 104, 12, 5);
  ctx.fillStyle = '#7a4a30'; ctx.fill();
  ctx.fillRect(88, 416, 10, 26);
  ctx.fillRect(158, 416, 10, 26);
  ellipse(ctx, 112, 402, 34, 8, '#fdf3dd');
  for (const [dx, dy] of [[-18, 392], [2, 388], [20, 393], [-6, 380]]) {
    circle(ctx, 112 + dx, dy, 11, '#d9a05e');
    circle(ctx, 112 + dx, dy, 6.4, null);
    ctx.strokeStyle = 'rgba(140,90,40,0.7)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    circle(ctx, 112 + dx, dy, 2.2, '#a52f35');
  }
  drawTeapot(ctx, 162, 388, 0.62, '#8e4a7d', t);
  drawCup(ctx, 140, 398, 0.8);

  // the little black cat in its festival scarf (difference: scarf colour)
  drawBlackCat(ctx, 238, 419, 0.9, t, { // DIFF festival-scarf (238,368)
    scarfColor: changed ? '#2e8b8b' : '#d64541',
  });
  drawRabbitLantern(ctx, changed, t);

  paintPaperTexture(ctx, 557);
}
