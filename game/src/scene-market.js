// Scene 1 — Lantern Market Morning (5 differences).
// variant 0 = original (left), variant 1 = changed (right).
// Difference coordinates match scenes.js exactly.

import {
  seeded, rr, circle, ellipse, poly, line, paintSky, paintGlow, softShadow,
  drawCloud, drawHillBand, drawLantern, drawHouse, drawWindow, drawStall,
  drawTree, drawSignBoard, drawFish, drawFlower, drawStringLights,
  drawBlackCat, paintPaperTexture, drawBird,
} from './art.js';

function drawCobbleGround(ctx) {
  const g = ctx.createLinearGradient(0, 356, 0, 460);
  g.addColorStop(0, '#c99a6b');
  g.addColorStop(1, '#a9784e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 356, 560, 104);
  const rnd = seeded(101);
  for (let row = 0; row < 4; row++) {
    const y = 372 + row * 24;
    for (let x = -10 + (row % 2) * 26; x < 560; x += 52) {
      ellipse(ctx, x + rnd() * 8, y + rnd() * 4, 24, 8.5,
        row % 2 ? 'rgba(255,226,180,0.20)' : 'rgba(90,55,30,0.16)');
    }
  }
  // morning puddle catching the light
  ellipse(ctx, 318, 438, 62, 10, 'rgba(255,214,150,0.4)');
  ellipse(ctx, 300, 436, 34, 6, 'rgba(255,244,214,0.55)');
}

function drawGoodsJars(ctx, x, y) {
  const jars = [[-34, '#2e8b8b'], [-11, '#d64541'], [12, '#f5b93f'], [34, '#6b4a8f']];
  for (const [dx, color] of jars) {
    rr(ctx, x + dx - 9, y - 26, 18, 26, 6);
    ctx.fillStyle = color; ctx.fill();
    ellipse(ctx, x + dx, y - 26, 9, 3.6, 'rgba(255,248,232,0.85)');
    circle(ctx, x + dx, y - 13, 4.4, 'rgba(255,248,232,0.8)');
  }
}

function drawBreadBasket(ctx, x, y) {
  poly(ctx, [[x - 30, y], [x + 30, y], [x + 22, y + 20], [x - 22, y + 20]], '#9c6642');
  ctx.strokeStyle = 'rgba(70,42,22,0.5)';
  ctx.lineWidth = 1.6;
  for (const f of [0.3, 0.6]) line(ctx, x - 30 + f * 8, y + f * 20, x + 30 - f * 8, y + f * 20, 'rgba(70,42,22,0.5)', 1.6);
  for (const [dx, dy] of [[-16, -6], [0, -10], [16, -6], [-8, -14], [9, -15]]) {
    ellipse(ctx, x + dx, y + dy, 13, 8, '#e0a458', dx * 0.012);
    line(ctx, x + dx - 6, y + dy - 3, x + dx + 6, y + dy - 5, 'rgba(140,85,35,0.6)', 1.8);
  }
}

function drawFabricRolls(ctx, x, y) {
  const rolls = ['#d64541', '#2e8b8b', '#f5b93f', '#6b4a8f'];
  rolls.forEach((color, i) => {
    const rx = x + (i - 1.5) * 17;
    rr(ctx, rx - 7, y - 52 + (i % 2) * 7, 14, 52 - (i % 2) * 7, 6);
    ctx.fillStyle = color; ctx.fill();
    ellipse(ctx, rx, y - 52 + (i % 2) * 7, 7, 3.4, 'rgba(255,248,232,0.85)');
    circle(ctx, rx, y - 52 + (i % 2) * 7, 2.6, color);
  });
}

function drawCrate(ctx, x, y, w, h, fill) {
  rr(ctx, x - w / 2, y - h, w, h, 4);
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = 'rgba(70,42,22,0.55)';
  ctx.lineWidth = 2; ctx.stroke();
  line(ctx, x - w / 2, y - h / 2, x + w / 2, y - h / 2, 'rgba(70,42,22,0.45)', 2);
  line(ctx, x - w / 2 + 4, y - h + 3, x + w / 2 - 4, y - 3, 'rgba(70,42,22,0.3)', 2);
  line(ctx, x + w / 2 - 4, y - h + 3, x - w / 2 + 4, y - 3, 'rgba(70,42,22,0.3)', 2);
}

function drawBunting(ctx, t) {
  const cols = ['#d64541', '#f5b93f', '#2e8b8b', '#f7a8c4', '#6b4a8f'];
  ctx.strokeStyle = 'rgba(74,52,40,0.7)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(52, 196);
  ctx.quadraticCurveTo(280, 252, 512, 200);
  ctx.stroke();
  for (let i = 0; i < 13; i++) {
    const f = (i + 0.5) / 13;
    const x = 52 + (512 - 52) * f;
    const y = 196 + (200 - 196) * f + Math.sin(f * Math.PI) * 30;
    const sway = Math.sin(t * 1.6 + i * 1.3) * 2;
    poly(ctx, [[x - 10, y], [x + 10, y], [x + sway, y + 22]], cols[i % cols.length]);
  }
}

export function drawMarketScene(ctx, variant, t) {
  const changed = variant === 1;

  // dawn sky, sun glow, clouds, distant rooftops
  paintSky(ctx, [[0, '#8fb8d8'], [0.38, '#f6c98f'], [0.72, '#f9dfae'], [1, '#f3cf9a']]);
  paintGlow(ctx, 492, 58, 130, 'rgba(255,214,140,0.65)');
  circle(ctx, 492, 58, 27, '#ffe9b8');
  drawCloud(ctx, 210, 52, 0.9, 'rgba(255,240,220,0.85)');
  drawCloud(ctx, 386, 34, 0.65, 'rgba(255,240,220,0.7)');
  drawCloud(ctx, 66, 150, 0.55, 'rgba(255,240,220,0.55)');
  drawHillBand(ctx, 252, 46, 'rgba(107,90,140,0.45)', 103);
  drawHillBand(ctx, 286, 34, 'rgba(84,80,126,0.55)', 107);

  // back-row houses
  drawHouse(ctx, 88, 356, 148, 138, { wall: '#f2dfc0', roof: '#54507e', doorColor: '#7a4a30' });
  drawWindow(ctx, 62, 268, 34, 42, true);
  drawWindow(ctx, 118, 268, 34, 42, false);
  drawHouse(ctx, 470, 362, 168, 176, { wall: '#f6e3c4', roof: '#6b4a6e', roofH: 40 });
  drawWindow(ctx, 512, 262, 36, 46, true);
  drawWindow(ctx, 512, 322, 36, 40, true);

  // centre shop with the striped awning (difference: stripe colour)
  drawHouse(ctx, 300, 372, 216, 196, { wall: '#f9e8c8', roof: '#4a5a7e', roofH: 42, door: false });
  drawWindow(ctx, 248, 292, 52, 62, true);
  drawWindow(ctx, 352, 292, 52, 62, true);
  rr(ctx, 282, 300, 36, 72, 6);
  ctx.fillStyle = '#7a4a30'; ctx.fill();
  circle(ctx, 310, 338, 3.4, '#f5b93f');
  drawStall(ctx, 300, 402, 196, {
    postH: 196,
    stripeA: changed ? '#3a6ea8' : '#d64541',   // DIFF market-awning (300,195)
    stripeB: '#fdf3dd',
    cloth: '#d64541',
  });
  drawGoodsJars(ctx, 238, 356);
  drawBreadBasket(ctx, 356, 336);

  // hanging shop sign (difference: fish -> moon symbol)
  drawSignBoard(ctx, 428, 128, 66, 52, '', { board: '#6e4a2f' }); // DIFF market-sign (428,128)
  if (!changed) {
    drawFish(ctx, 428, 128, 1.15, '#ffd873');
  } else {
    ctx.beginPath();
    ctx.arc(428, 128, 15, Math.PI * 0.32, Math.PI * 1.68, false);
    ctx.quadraticCurveTo(428 + 11, 128, 428 + 15 * Math.cos(Math.PI * 0.32), 128 + 15 * Math.sin(Math.PI * 0.32));
    ctx.closePath();
    ctx.fillStyle = '#ffd873';
    ctx.fill();
    circle(ctx, 442, 114, 3, '#ffd873');
  }

  // left stall with goods
  drawStall(ctx, 132, 414, 188, { stripeA: '#2e8b8b', stripeB: '#fdf3dd', cloth: '#f5b93f' });
  drawFabricRolls(ctx, 76, 368);
  drawGoodsJars(ctx, 196, 368);

  // basket of oranges (difference: oranges missing in changed picture)
  softShadow(ctx, 168, 372, 38, 6, 0.2);
  poly(ctx, [[168 - 34, 348], [168 + 34, 348], [168 + 25, 374], [168 - 25, 374]], '#9c6642');
  ctx.strokeStyle = 'rgba(70,42,22,0.55)';
  ctx.lineWidth = 1.8;
  for (const f of [0.25, 0.55, 0.85]) {
    line(ctx, 168 - 34 + f * 9, 348 + f * 26, 168 + 34 - f * 9, 348 + f * 26, 'rgba(70,42,22,0.5)', 1.8);
  }
  for (let i = -3; i <= 3; i++) line(ctx, 168 + i * 9, 349, 168 + i * 7, 373, 'rgba(70,42,22,0.4)', 1.5);
  if (!changed) { // DIFF market-oranges (168,340)
    const oranges = [[-20, 340], [0, 336], [20, 340], [-11, 328], [11, 328], [0, 318]];
    for (const [dx, oy] of oranges) {
      circle(ctx, 168 + dx, oy, 11.5, '#f08a2e');
      circle(ctx, 168 + dx - 3.6, oy - 3.6, 3.6, 'rgba(255,230,190,0.8)');
      ellipse(ctx, 168 + dx + 3, oy - 11, 5.4, 2.8, '#4e9459', -0.5);
    }
  } else {
    ellipse(ctx, 168, 346, 27, 7, '#e8dcc0'); // empty basket, just a cloth
    ellipse(ctx, 168, 344, 19, 5, '#f4ecd8');
  }

  drawCobbleGround(ctx);
  drawBunting(ctx, t);

  // lantern strings + the big lantern (difference: red -> teal)
  drawStringLights(ctx, 18, 30, 300, 18, 20, 9, t);
  drawStringLights(ctx, 300, 18, 548, 34, 18, 8, t);
  line(ctx, 112, 0, 112, 52, 'rgba(42,33,56,0.65)', 2);
  drawLantern(ctx, 112, 92, 34, changed ? '#2e8b8b' : '#d64541', t, { // DIFF market-lantern (112,92)
    light: changed ? '#c9f2e4' : '#ffd9a8',
    dark: changed ? '#1f6a6a' : '#a52f35',
    symbol: '福',
    symbolColor: changed ? 'rgba(16,70,70,0.85)' : 'rgba(122,32,32,0.85)',
  });
  drawLantern(ctx, 216, 74, 17, '#f5b93f', t, { symbol: '春' });
  drawLantern(ctx, 524, 96, 19, '#e86a92', t, { symbol: '喜' });
  drawLantern(ctx, 36, 216, 15, '#d64541', t, {});
  drawLantern(ctx, 528, 226, 15, '#f5b93f', t, {});

  // tree, crates, flower pots, a perched bird
  drawTree(ctx, 40, 392, 0.72, { seed: 109, fruit: '#f7a8c4' });
  drawBird(ctx, 58, 268, 0.85, '#e86a92', '#fdf3dd');
  drawCrate(ctx, 392, 432, 62, 40, '#b07a4e');
  drawCrate(ctx, 388, 394, 52, 34, '#9c6642');
  for (const [dx, dy] of [[-14, 356], [2, 350], [16, 357]]) {
    circle(ctx, 388 + dx, dy, 9.5, '#d64541');
    ellipse(ctx, 388 + dx + 3, dy - 9, 4.6, 2.4, '#4e9459', -0.5);
  }
  for (const [px, petal] of [[238, '#e86a92'], [262, '#f5b93f'], [512, '#e86a92']]) {
    poly(ctx, [[px - 13, 428], [px + 13, 428], [px + 9, 450], [px - 9, 450]], '#b45a3c');
    drawFlower(ctx, px - 6, 416, 7, petal);
    drawFlower(ctx, px + 7, 410, 6, petal === '#e86a92' ? '#f7a8c4' : '#f08a4b');
    ellipse(ctx, px, 424, 12, 5, '#5da368');
  }

  // the little black cat (difference: gold bell -> silver bell)
  drawBlackCat(ctx, 452, 414, 0.9, t, { // DIFF market-bell (452,356)
    bellColor: changed ? '#b8c7d9' : '#f5b93f',
  });

  paintPaperTexture(ctx, 113);
}
