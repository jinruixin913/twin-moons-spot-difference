// Scene 3 — Harbor at Dusk (7 differences).
// variant 0 = original (left), variant 1 = changed (right).

import {
  seeded, rr, circle, ellipse, poly, line, paintSky, paintGlow, softShadow,
  drawStars, drawCloud, drawHillBand, drawLantern, drawBoatHull, drawSail,
  drawGull, drawFish, drawBlackCat, paintPaperTexture, drawWaterRipples,
  drawCrescentMoon,
} from './art.js';

function drawLighthouse(ctx, changed, t) {
  const x = 472;
  // rocks
  poly(ctx, [[x - 58, 336], [x - 30, 300], [x + 6, 314], [x + 34, 298], [x + 62, 336], [x + 52, 352], [x - 48, 352]], '#4a4468');
  poly(ctx, [[x - 34, 336], [x - 12, 308], [x + 16, 322], [x + 30, 336]], '#5d5782');
  ellipse(ctx, x - 40, 348, 26, 6, 'rgba(255,220,190,0.35)');
  ellipse(ctx, x + 44, 350, 22, 5, 'rgba(255,220,190,0.3)');
  // tapered striped tower
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - 27, 318);
  ctx.lineTo(x - 19, 118);
  ctx.lineTo(x + 19, 118);
  ctx.lineTo(x + 27, 318);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = '#fdf3dd';
  ctx.fillRect(x - 30, 112, 60, 212);
  ctx.fillStyle = '#d64541';
  for (const y of [150, 208, 266]) ctx.fillRect(x - 30, y, 60, 30);
  const shade = ctx.createLinearGradient(x - 28, 0, x + 28, 0);
  shade.addColorStop(0, 'rgba(255,255,255,0.25)');
  shade.addColorStop(0.6, 'rgba(0,0,0,0)');
  shade.addColorStop(1, 'rgba(40,24,60,0.3)');
  ctx.fillStyle = shade;
  ctx.fillRect(x - 30, 112, 60, 212);
  ctx.restore();
  ctx.strokeStyle = 'rgba(50,38,70,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 27, 318); ctx.lineTo(x - 19, 118); ctx.lineTo(x + 19, 118); ctx.lineTo(x + 27, 318);
  ctx.stroke();
  // little tower windows + door
  rr(ctx, x - 7, 188, 14, 20, 6);
  ctx.fillStyle = '#ffd873'; ctx.fill();
  rr(ctx, x - 7, 246, 14, 20, 6);
  ctx.fillStyle = '#3c3a5c'; ctx.fill();
  rr(ctx, x - 10, 282, 20, 36, 8);
  ctx.fillStyle = '#6e4a2f'; ctx.fill();
  // gallery + lamp room (difference: lamp lit with beam -> lamp dark)
  rr(ctx, x - 30, 108, 60, 10, 4);
  ctx.fillStyle = '#3a3350'; ctx.fill();
  for (let i = -3; i <= 3; i++) line(ctx, x + i * 8, 108, x + i * 8, 96, '#3a3350', 2.2);
  if (!changed) { // DIFF harbor-lighthouse (472,92)
    const beam = ctx.createLinearGradient(x - 16, 92, 120, 150);
    beam.addColorStop(0, 'rgba(255,233,168,0.5)');
    beam.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = beam;
    poly(ctx, [[x - 14, 80], [x - 14, 104], [110, 168], [110, 116]], null);
    ctx.fill();
    paintGlow(ctx, x, 92, 58, 'rgba(255,220,140,0.65)');
  }
  rr(ctx, x - 17, 74, 34, 36, 4);
  ctx.fillStyle = changed ? '#2c2947' : '#ffe6a8'; ctx.fill();
  ctx.strokeStyle = '#3a3350'; ctx.lineWidth = 3; ctx.stroke();
  line(ctx, x, 74, x, 110, '#3a3350', 2.6);
  if (!changed) circle(ctx, x, 92, 8.4, '#fff8e8');
  poly(ctx, [[x - 24, 76], [x + 24, 76], [x, 52]], '#a52f35');
  circle(ctx, x, 50, 4.6, '#f5b93f');
  void t;
}

function drawDistantBoat(ctx, x, y, s, color) {
  poly(ctx, [[x - 34 * s, y], [x + 34 * s, y], [x + 22 * s, y + 11 * s], [x - 22 * s, y + 11 * s]], color);
  line(ctx, x, y, x, y - 46 * s, color, 3 * s);
  poly(ctx, [[x + 3 * s, y - 44 * s], [x + 26 * s, y - 4 * s], [x + 3 * s, y - 4 * s]], color);
  poly(ctx, [[x - 3 * s, y - 38 * s], [x - 20 * s, y - 4 * s], [x - 3 * s, y - 4 * s]], color);
}

function drawDock(ctx) {
  const g = ctx.createLinearGradient(0, 408, 0, 460);
  g.addColorStop(0, '#8a5f42');
  g.addColorStop(1, '#6b4630');
  ctx.fillStyle = g;
  ctx.fillRect(0, 408, 560, 52);
  ctx.strokeStyle = 'rgba(50,32,20,0.45)';
  ctx.lineWidth = 2;
  for (let x = 24; x < 560; x += 58) line(ctx, x, 410, x - 8, 460, 'rgba(50,32,20,0.4)', 2);
  line(ctx, 0, 408, 560, 408, 'rgba(255,226,180,0.35)', 3);
  for (const px of [52, 196, 340, 520]) {
    rr(ctx, px - 8, 396, 16, 64, 4);
    ctx.fillStyle = '#5f4030'; ctx.fill();
    ellipse(ctx, px, 398, 9, 4, '#7a5540');
  }
}

function drawBarrel(ctx, x, y) {
  softShadow(ctx, x, y + 3, 26, 5, 0.25);
  rr(ctx, x - 21, y - 48, 42, 48, 9);
  ctx.fillStyle = '#9c6642'; ctx.fill();
  ctx.strokeStyle = 'rgba(60,36,20,0.5)'; ctx.lineWidth = 1.8; ctx.stroke();
  for (const fy of [-38, -14]) line(ctx, x - 21, y + fy, x + 21, y + fy, '#5a4030', 4);
  ellipse(ctx, x, y - 48, 21, 6, '#b07a4e');
  line(ctx, x, y - 48, x, y, 'rgba(60,36,20,0.35)', 2);
}

export function drawHarborScene(ctx, variant, t) {
  const changed = variant === 1;

  // violet dusk sky, early stars, crescent moon, setting sun
  paintSky(ctx, [[0, '#2e2a5e'], [0.34, '#6b4a8f'], [0.58, '#d66a6a'], [0.74, '#f2a35e'], [1, '#f7c873']]);
  drawStars(ctx, t, 307, 56, 170);
  drawCrescentMoon(ctx, 66, 62, 22);
  paintGlow(ctx, 330, 286, 150, 'rgba(255,170,90,0.55)');
  circle(ctx, 330, 292, 34, '#ffd9a0');
  drawCloud(ctx, 150, 108, 0.85, 'rgba(247,168,196,0.5)');
  drawCloud(ctx, 396, 150, 0.7, 'rgba(247,168,196,0.42)');
  drawCloud(ctx, 250, 44, 0.6, 'rgba(200,180,230,0.4)');
  drawHillBand(ctx, 296, 44, 'rgba(58,48,96,0.75)', 311);
  drawDistantBoat(ctx, 96, 288, 0.8, 'rgba(46,40,84,0.85)');
  drawDistantBoat(ctx, 392, 278, 0.62, 'rgba(46,40,84,0.8)');

  // gulls (difference: the centre gull is missing in the changed picture)
  drawGull(ctx, 128, 58, 0.85, t);
  if (!changed) drawGull(ctx, 238, 72, 1.05, t); // DIFF harbor-gull (238,72)
  drawGull(ctx, 348, 50, 0.75, t);
  drawGull(ctx, 420, 118, 0.65, t);

  // sea
  const sea = ctx.createLinearGradient(0, 298, 0, 460);
  sea.addColorStop(0, '#7a5a8f');
  sea.addColorStop(0.35, '#4a5a8f');
  sea.addColorStop(1, '#2e3a6e');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 298, 560, 162);
  // sun glitter path
  const rnd = seeded(313);
  for (let i = 0; i < 30; i++) {
    const y = 306 + rnd() * 96;
    const w = 14 + rnd() * 44 * (0.4 + (y - 306) / 120);
    ctx.globalAlpha = 0.25 + rnd() * 0.5;
    ellipse(ctx, 330 + (rnd() - 0.5) * 70, y, w / 2, 2.4, '#ffd9a0');
  }
  ctx.globalAlpha = 1;
  drawWaterRipples(ctx, 310, 408, t, 317, 'rgba(200,215,255,0.45)');

  drawLighthouse(ctx, changed, t);

  // main sailboat: sail patch (difference: red diamond -> blue circle)
  const bob = Math.sin(t * 1.1) * 2.4;
  ctx.save();
  ctx.translate(0, bob);
  drawSail(ctx, 150, 312, 198, 114, t);
  if (!changed) { // DIFF harbor-sail (168,150)
    poly(ctx, [[168, 132], [186, 150], [168, 168], [150, 150]], '#d64541');
    ctx.strokeStyle = 'rgba(122,32,32,0.7)';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(168, 130); ctx.lineTo(188, 150); ctx.lineTo(168, 170); ctx.lineTo(148, 150);
    ctx.closePath(); ctx.stroke();
    ctx.setLineDash([]);
  } else {
    circle(ctx, 168, 150, 15, '#3a6ea8');
    ctx.strokeStyle = 'rgba(30,60,110,0.7)';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([4, 3]);
    circle(ctx, 168, 150, 17.4, null);
    ctx.stroke();
    ctx.setLineDash([]);
    circle(ctx, 168, 150, 5.4, '#fdf3dd');
  }
  // stern mast + flag (difference: orange flag -> purple flag)
  line(ctx, 284, 322, 284, 192, '#6e4a2f', 4.6);
  const flagWave = Math.sin(t * 3.2) * 3;
  ctx.beginPath();
  ctx.moveTo(284, 196);
  ctx.quadraticCurveTo(308, 200 + flagWave, 328, 210 + flagWave);
  ctx.quadraticCurveTo(308, 218 + flagWave, 284, 224);
  ctx.closePath();
  ctx.fillStyle = changed ? '#8e4a9e' : '#f08a2e'; // DIFF harbor-flag (300,210)
  ctx.fill();
  circle(ctx, 300, 210 + flagWave * 0.6, 5, '#fdf3dd');
  drawBoatHull(ctx, 212, 326, 264, '#8a5a3b');
  // lantern on the bow + coiled rope + crates aboard
  drawLantern(ctx, 104, 296, 13, '#d64541', t, {});
  ctx.strokeStyle = '#d9c08a';
  ctx.lineWidth = 3;
  circle(ctx, 238, 316, 11, null); ctx.stroke();
  circle(ctx, 238, 316, 6.4, null); ctx.stroke();
  ctx.restore();
  ellipse(ctx, 212, 362 + bob * 0.4, 128, 8, 'rgba(20,24,60,0.35)');

  // cabin boat (difference: cabin window lit -> dark)
  const bob2 = Math.sin(t * 1.1 + 2) * 2;
  ctx.save();
  ctx.translate(0, bob2);
  drawBoatHull(ctx, 398, 340, 168, '#6e4a6e');
  rr(ctx, 338, 272, 86, 58, 6);
  ctx.fillStyle = '#f2dfc0'; ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,40,0.5)'; ctx.lineWidth = 2; ctx.stroke();
  poly(ctx, [[330, 274], [432, 274], [414, 254], [348, 254]], '#a52f35');
  rr(ctx, 356, 284, 32, 32, 4);
  ctx.fillStyle = changed ? '#2c2947' : '#ffd873'; // DIFF harbor-cabin (372,300)
  ctx.fill();
  if (!changed) paintGlow(ctx, 372, 300, 34, 'rgba(255,205,110,0.45)');
  ctx.strokeStyle = '#6e4a2f'; ctx.lineWidth = 3; ctx.stroke();
  line(ctx, 372, 284, 372, 316, '#6e4a2f', 2.4);
  line(ctx, 356, 300, 388, 300, '#6e4a2f', 2.4);
  rr(ctx, 398, 288, 18, 42, 4);
  ctx.fillStyle = '#7a4a30'; ctx.fill();
  circle(ctx, 412, 310, 2.8, '#f5b93f');
  line(ctx, 448, 336, 448, 262, '#6e4a2f', 4);
  drawLantern(ctx, 448, 282, 11, '#f5b93f', t, {});
  ctx.restore();
  ellipse(ctx, 398, 372 + bob2 * 0.4, 84, 7, 'rgba(20,24,60,0.35)');

  // buoy (difference: red stripes -> green stripes)
  const buoyBob = Math.sin(t * 1.6 + 1) * 3;
  ctx.save();
  ctx.translate(92, 356 + buoyBob);
  ellipse(ctx, 0, 26, 30, 6, 'rgba(200,215,255,0.4)');
  poly(ctx, [[-19, 24], [19, 24], [12, -8], [-12, -8]], changed ? '#2e9e6b' : '#d64541'); // DIFF harbor-buoy (92,356)
  poly(ctx, [[-15.4, 8], [15.4, 8], [13.6, -2], [-13.6, -2]], '#fdf3dd');
  rr(ctx, -5, -24, 10, 17, 3);
  ctx.fillStyle = '#3a3350'; ctx.fill();
  paintGlow(ctx, 0, -28, 20, 'rgba(255,220,140,0.55)');
  circle(ctx, 0, -28, 5.4, '#ffe6a8');
  ctx.restore();

  drawDock(ctx);
  drawBarrel(ctx, 116, 446);
  drawBarrel(ctx, 152, 450);
  // fishing net draped on a post
  ctx.strokeStyle = 'rgba(217,192,138,0.75)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(318 + i * 11, 404);
    ctx.quadraticCurveTo(322 + i * 11, 428, 318 + i * 11, 448);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(316, 410 + i * 9);
    ctx.quadraticCurveTo(340, 416 + i * 9, 364, 410 + i * 9);
    ctx.stroke();
  }

  // crate of fish (difference: fish missing in the changed picture)
  softShadow(ctx, 452, 404, 52, 7, 0.25);
  rr(ctx, 452 - 44, 356, 88, 46, 5);
  ctx.fillStyle = '#9c6642'; ctx.fill();
  ctx.strokeStyle = 'rgba(60,36,20,0.55)'; ctx.lineWidth = 2.2; ctx.stroke();
  line(ctx, 408, 379, 496, 379, 'rgba(60,36,20,0.45)', 2.2);
  line(ctx, 452, 356, 452, 402, 'rgba(60,36,20,0.35)', 2);
  if (!changed) { // DIFF harbor-fish (452,376)
    drawFish(ctx, 434, 366, 0.95, '#8fc3d9');
    drawFish(ctx, 472, 372, 0.85, '#6fa8c4');
    drawFish(ctx, 452, 352, 0.8, '#a8d4e6');
  } else {
    ellipse(ctx, 452, 362, 34, 8, '#e8dcc0'); // empty crate, just packing cloth
    ellipse(ctx, 452, 359, 24, 6, '#f4ecd8');
  }

  // the little black cat watching the boats come home
  drawBlackCat(ctx, 252, 450, 0.72, t, {});

  paintPaperTexture(ctx, 331);
}
