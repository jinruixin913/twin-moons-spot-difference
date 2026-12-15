// Twin Moons — all rendering: HUD, framed twin panels, markers, magnifier,
// title screen, overlays and buttons. Logical space is 1280x720; HUD text is
// deliberately large so the counter, timer and score stay readable at 768px.

import {
  VIEW_W, VIEW_H, PANEL_W, PANEL_H, PANELS, COLORS, FONT_DISPLAY, FONT_UI,
  URGENCY_SECONDS, HINT_SCORE_PENALTY, HINT_TIME_PENALTY, WRONG_TIME_PENALTY, clamp,
} from './config.js';
import { SCENES, TOTAL_DIFFERENCES } from './scenes.js';
import { comboMultiplier, remainingCount, formatTime, campaignGrade } from './world.js';
import {
  rr, circle, ellipse, line, paintGlow, seeded, drawBlackCat, drawLantern,
} from './art.js';
import { drawMarketScene } from './scene-market.js';
import { drawTeahouseScene } from './scene-teahouse.js';
import { drawHarborScene } from './scene-harbor.js';
import { drawLibraryScene } from './scene-library.js';
import { drawFestivalScene } from './scene-festival.js';

const SCENE_PAINTERS = {
  market: drawMarketScene,
  teahouse: drawTeahouseScene,
  harbor: drawHarborScene,
  library: drawLibraryScene,
  festival: drawFestivalScene,
};

export function panelAt(x, y) {
  for (let i = 0; i < 2; i++) {
    const p = PANELS[i];
    if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) {
      return { panel: i, px: x - p.x, py: y - p.y };
    }
  }
  return null;
}

// Bottom-bar buttons (also used by main.js for hit testing).
export function getButtons(world) {
  const y = 632, h = 56, w = 132, gap = 10;
  const labels = [
    { id: 'hint', label: `Hint (${world.hintsLeft})`, sub: `-${HINT_SCORE_PENALTY} pts · -${HINT_TIME_PENALTY}s`, disabled: world.hintsLeft <= 0 || world.state !== 'playing' },
    { id: 'pause', label: world.state === 'paused' ? 'Resume' : 'Pause', sub: 'P' },
    { id: 'magnifier', label: 'Magnifier', sub: world.magnifier ? 'ON · G' : 'OFF · G' },
    { id: 'mute', label: world.muted ? 'Sound Off' : 'Sound On', sub: 'M' },
    { id: 'restart', label: 'Restart', sub: 'R' },
  ];
  const totalW = labels.length * w + (labels.length - 1) * gap;
  const startX = VIEW_W - 34 - totalW;
  return labels.map((b, i) => ({ ...b, x: startX + i * (w + gap), y, w, h }));
}

export function getLevelCards() {
  const w = 220, h = 176, gap = 16, y = 428;
  const startX = (VIEW_W - (SCENES.length * w + (SCENES.length - 1) * gap)) / 2;
  return SCENES.map((scene, i) => ({ index: i, scene, x: startX + i * (w + gap), y, w, h }));
}

export function getOverlayButtons(world) {
  const cx = VIEW_W / 2;
  if (world.state === 'level-complete') {
    return [
      { id: 'next', label: 'Next Scene →', x: cx - 220, y: 528, w: 200, h: 56 },
      { id: 'title', label: 'Scene Select', x: cx + 20, y: 528, w: 200, h: 56 },
    ];
  }
  if (world.state === 'game-over') {
    return [
      { id: 'retry', label: 'Try Again', x: cx - 220, y: 528, w: 200, h: 56 },
      { id: 'title', label: 'Scene Select', x: cx + 20, y: 528, w: 200, h: 56 },
    ];
  }
  if (world.state === 'campaign-complete') {
    return [{ id: 'title', label: 'Scene Select', x: cx - 110, y: 528, w: 220, h: 56 }];
  }
  if (world.state === 'paused') {
    return [
      { id: 'resume', label: 'Resume', x: cx - 220, y: 430, w: 200, h: 56 },
      { id: 'title', label: 'Scene Select', x: cx + 20, y: 430, w: 200, h: 56 },
    ];
  }
  return [];
}

function text(ctx, str, x, y, font, color, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function drawBackdrop(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#241b4a');
  g.addColorStop(0.55, '#1d1738');
  g.addColorStop(1, '#141126');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const rnd = seeded(601);
  for (let i = 0; i < 90; i++) {
    const x = rnd() * VIEW_W, y = rnd() * VIEW_H;
    ctx.globalAlpha = 0.14 + 0.3 * (0.5 + 0.5 * Math.sin(t * 1.4 + i * 2.2));
    circle(ctx, x, y, 1 + rnd() * 1.6, '#ffe9b8');
  }
  ctx.globalAlpha = 1;
}

function drawHud(ctx, world, t) {
  const scene = world.scene;
  const left = remainingCount(world);
  const total = scene.differences.length;

  // left: game + scene title
  text(ctx, 'TWIN MOONS', 36, 26, `bold 25px ${FONT_DISPLAY}`, COLORS.goldBright);
  if (world.shotCover) {
    text(ctx, 'The Little Black Cat Spots the Difference', 36, 56, `italic 20px ${FONT_DISPLAY}`, COLORS.cream);
    text(ctx, `${scene.name} · Scene ${scene.id} of 5`, 36, 80, `600 16px ${FONT_UI}`, COLORS.muted);
  } else {
    text(ctx, `${scene.id}. ${scene.name}`, 36, 57, `bold 26px ${FONT_DISPLAY}`, COLORS.cream);
    text(ctx, scene.subtitle, 36, 82, `italic 16px ${FONT_DISPLAY}`, COLORS.muted);
  }

  // centre: the big remaining counter
  const pillW = 392, pillX = VIEW_W / 2 - pillW / 2;
  rr(ctx, pillX, 8, pillW, 80, 20);
  const pillG = ctx.createLinearGradient(0, 8, 0, 88);
  pillG.addColorStop(0, '#3a2c5e');
  pillG.addColorStop(1, '#2b2150');
  ctx.fillStyle = pillG;
  ctx.fill();
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  const urgent = world.timeLeft <= URGENCY_SECONDS && world.state === 'playing';
  text(ctx, left === 1 ? '1 LEFT' : `${left} LEFT`, VIEW_W / 2, 38,
    `bold 47px ${FONT_UI}`, left === 0 ? '#8fd6a0' : COLORS.goldBright, 'center');
  text(ctx, `found ${world.found.size} of ${total} differences`, VIEW_W / 2, 71,
    `600 19px ${FONT_UI}`, COLORS.cream, 'center');

  // right: timer, score, streak
  const timerColor = urgent
    ? (Math.sin(t * 8) > 0 ? '#ff7a66' : '#ffb0a0')
    : COLORS.cream;
  text(ctx, 'TIME', 1052, 24, `bold 15px ${FONT_UI}`, COLORS.muted, 'center');
  text(ctx, formatTime(world.timeLeft), 1052, 56, `bold 44px ${FONT_UI}`, timerColor, 'center');
  text(ctx, 'SCORE', 1196, 24, `bold 15px ${FONT_UI}`, COLORS.muted, 'center');
  text(ctx, world.score.toLocaleString('en-US'), 1196, 54, `bold 34px ${FONT_UI}`, COLORS.goldBright, 'center');
  const combo = comboMultiplier(world);
  if (world.streak >= 2) {
    text(ctx, `streak ${world.streak} · combo ×${combo}`, 1124, 84,
      `bold 17px ${FONT_UI}`, '#f7a8c4', 'center');
  } else {
    text(ctx, `best streak ${world.bestStreak}`, 1124, 84,
      `600 15px ${FONT_UI}`, COLORS.muted, 'center');
  }

  // timer bar under the HUD: thick enough to read as time pressure in a thumbnail
  const frac = clamp(world.timeLeft / scene.timeLimit, 0, 1);
  rr(ctx, 34, 92, VIEW_W - 68, 11, 5.5);
  ctx.fillStyle = 'rgba(255,248,232,0.16)';
  ctx.fill();
  if (frac > 0) {
    rr(ctx, 34, 92, (VIEW_W - 68) * frac, 11, 5.5);
    ctx.fillStyle = urgent ? '#ff7a66' : frac < 0.35 ? '#f5b93f' : '#7fc98f';
    ctx.fill();
    // moon bead riding the draining edge of the bar
    const beadX = 34 + (VIEW_W - 68) * frac;
    ctx.fillStyle = '#fff3cf';
    circle(ctx, beadX, 97.5, 7, '#fff3cf');
    circle(ctx, beadX + 3.4, 95.8, 5.6, '#241b45');
  }
}

function drawFoundMarker(ctx, diff, t) {
  const r = Math.max(25, diff.r - 2);
  paintGlow(ctx, diff.x, diff.y, r + 20, 'rgba(255,205,110,0.4)');
  ctx.strokeStyle = COLORS.goldBright;
  ctx.lineWidth = 5;
  circle(ctx, diff.x, diff.y, r, null);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,248,232,0.9)';
  ctx.lineWidth = 1.8;
  circle(ctx, diff.x, diff.y, r - 4.4, null);
  ctx.stroke();
  // check badge at the ring's top-right
  const bx = diff.x + r * 0.72, by = diff.y - r * 0.72;
  circle(ctx, bx, by, 12.5, COLORS.gold);
  ctx.strokeStyle = '#fff8e8';
  ctx.lineWidth = 2;
  circle(ctx, bx, by, 12.5, null);
  ctx.stroke();
  ctx.strokeStyle = '#4a2c08';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bx - 5.6, by + 0.4);
  ctx.lineTo(bx - 1.6, by + 4.6);
  ctx.lineTo(bx + 6, by - 4.6);
  ctx.stroke();
  // twinkling sparkles on the ring
  for (let i = 0; i < 4; i++) {
    const a = t * 1.6 + i * (Math.PI / 2) + diff.x;
    const sx = diff.x + Math.cos(a) * r;
    const sy = diff.y + Math.sin(a) * r;
    ctx.strokeStyle = 'rgba(255,243,207,0.95)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx - 5, sy); ctx.lineTo(sx + 5, sy);
    ctx.moveTo(sx, sy - 5); ctx.lineTo(sx, sy + 5);
    ctx.stroke();
  }
}

function drawHintPulse(ctx, world, t) {
  if (!world.hintPulse) return;
  const diff = world.scene.differences.find((d) => d.id === world.hintPulse.diffId);
  if (!diff) return;
  const pulse = 0.5 + 0.5 * Math.sin(t * 7);
  const r = diff.r + 12 + pulse * 9;
  ctx.strokeStyle = '#8fd6ff';
  ctx.lineWidth = 4.4;
  ctx.setLineDash([11, 8]);
  ctx.lineDashOffset = -t * 34;
  circle(ctx, diff.x, diff.y, r, null);
  ctx.stroke();
  ctx.setLineDash([]);
  paintGlow(ctx, diff.x, diff.y, r + 16, 'rgba(143,214,255,0.3)');
}

function drawPanelContents(ctx, world, panel, t) {
  const painter = SCENE_PAINTERS[world.scene.key];
  painter(ctx, panel, t);
  // revealed answers after time-up
  if (world.state === 'game-over') {
    for (const diff of world.scene.differences) {
      if (!world.found.has(diff.id)) {
        ctx.strokeStyle = '#ff7a66';
        ctx.lineWidth = 4.4;
        ctx.setLineDash([9, 7]);
        circle(ctx, diff.x, diff.y, Math.max(25, diff.r - 2), null);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  }
  for (const diff of world.scene.differences) {
    if (world.found.has(diff.id)) drawFoundMarker(ctx, diff, t);
  }
  drawHintPulse(ctx, world, t);
  // wrong-click X marks
  for (const m of world.wrongMarks) {
    if (m.panel !== panel) continue;
    const a = clamp(m.life / 0.85, 0, 1);
    ctx.globalAlpha = a;
    ctx.strokeStyle = '#ff5a4a';
    ctx.lineWidth = 5.4;
    ctx.lineCap = 'round';
    const s = 15;
    ctx.beginPath();
    ctx.moveTo(m.x - s, m.y - s); ctx.lineTo(m.x + s, m.y + s);
    ctx.moveTo(m.x + s, m.y - s); ctx.lineTo(m.x - s, m.y + s);
    ctx.stroke();
    ctx.lineWidth = 3;
    circle(ctx, m.x, m.y, 24 + (1 - a) * 22, null);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // sparkle particles
  for (const p of world.particles) {
    if (p.panel !== panel) continue;
    ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
    circle(ctx, p.x, p.y, p.r, p.color);
  }
  ctx.globalAlpha = 1;
  // floating score text
  for (const f of world.floaters) {
    if (f.panel !== panel) continue;
    ctx.globalAlpha = clamp(f.life, 0, 1);
    ctx.font = `bold 30px ${FONT_UI}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(30,20,50,0.85)';
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
    ctx.globalAlpha = 1;
  }
  // keyboard crosshair
  if (world.crosshair.visible && world.crosshair.panel === panel && world.state === 'playing') {
    const { x, y } = world.crosshair;
    ctx.strokeStyle = COLORS.goldBright;
    ctx.lineWidth = 3;
    circle(ctx, x, y, 21, null);
    ctx.stroke();
    line(ctx, x - 30, y, x - 12, y, COLORS.goldBright, 3);
    line(ctx, x + 12, y, x + 30, y, COLORS.goldBright, 3);
    line(ctx, x, y - 30, x, y - 12, COLORS.goldBright, 3);
    line(ctx, x, y + 12, x, y + 30, COLORS.goldBright, 3);
    circle(ctx, x, y, 3, COLORS.goldBright);
  }
}

function drawPanel(ctx, world, panel, t) {
  const p = PANELS[panel];
  // wooden frame with gold inner trim
  rr(ctx, p.x - 9, p.y - 9, p.w + 18, p.h + 18, 16);
  const frameG = ctx.createLinearGradient(p.x, p.y - 9, p.x, p.y + p.h + 9);
  frameG.addColorStop(0, '#8a5a3b');
  frameG.addColorStop(1, '#5f4030');
  ctx.fillStyle = frameG;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,150,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  rr(ctx, p.x - 3, p.y - 3, p.w + 6, p.h + 6, 11);
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  // the picture itself, clipped to the panel
  ctx.save();
  rr(ctx, p.x, p.y, p.w, p.h, 8);
  ctx.clip();
  ctx.translate(p.x, p.y);
  drawPanelContents(ctx, world, panel, t);
  ctx.restore();
  // ORIGINAL / CHANGED label pill
  const label = panel === 0 ? 'ORIGINAL' : 'CHANGED';
  ctx.font = `bold 17px ${FONT_UI}`;
  const labelW = ctx.measureText(label).width + 30;
  rr(ctx, p.x + 14, p.y + 13, labelW, 32, 16);
  ctx.fillStyle = 'rgba(29,23,56,0.82)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,150,0.75)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  text(ctx, label, p.x + 14 + labelW / 2, p.y + 30, `bold 17px ${FONT_UI}`,
    panel === 0 ? '#8fd6c9' : '#f7a8c4', 'center');
}

function drawCentreSpine(ctx, world, t) {
  const cx = VIEW_W / 2;
  // twin moons emblem
  paintGlow(ctx, cx, 168, 46, 'rgba(255,220,150,0.4)');
  circle(ctx, cx - 13, 168, 17, '#ffe9b8');
  circle(ctx, cx + 13, 168, 17, '#f7c8d8');
  circle(ctx, cx - 6, 162, 14, 'rgba(29,23,56,0.28)');
  text(ctx, 'vs', cx, 206, `italic bold 24px ${FONT_DISPLAY}`, COLORS.muted, 'center');
  // progress dots: one per difference, gold when found
  const diffs = world.scene.differences;
  const startY = 248;
  const gap = Math.min(38, 250 / Math.max(1, diffs.length - 1 || 1));
  diffs.forEach((diff, i) => {
    const y = startY + i * gap;
    const found = world.found.has(diff.id);
    if (found) {
      paintGlow(ctx, cx, y, 17, 'rgba(255,205,110,0.5)');
      circle(ctx, cx, y, 10.5, COLORS.gold);
      ctx.strokeStyle = '#4a2c08';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 4.6, y + 0.4);
      ctx.lineTo(cx - 1.2, y + 4);
      ctx.lineTo(cx + 5, y - 4);
      ctx.stroke();
    } else {
      circle(ctx, cx, y, 10.5, 'rgba(255,248,232,0.12)');
      ctx.strokeStyle = 'rgba(255,220,170,0.65)';
      ctx.lineWidth = 2.2;
      circle(ctx, cx, y, 10.5, null);
      ctx.stroke();
      text(ctx, '?', cx, y + 1, `bold 15px ${FONT_UI}`, COLORS.muted, 'center');
    }
  });
  void t;
}

function drawButton(ctx, b, primary = false) {
  rr(ctx, b.x, b.y, b.w, b.h, 14);
  const g = ctx.createLinearGradient(0, b.y, 0, b.y + b.h);
  if (b.disabled) {
    g.addColorStop(0, '#3a3350');
    g.addColorStop(1, '#2c2947');
  } else if (primary) {
    g.addColorStop(0, '#f5b93f');
    g.addColorStop(1, '#d9941e');
  } else {
    g.addColorStop(0, '#4a3d6e');
    g.addColorStop(1, '#382c58');
  }
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = b.disabled ? 'rgba(255,248,232,0.18)' : 'rgba(255,214,150,0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
  const mainColor = b.disabled ? '#8d84ad' : primary ? '#3a2408' : COLORS.cream;
  const subColor = b.disabled ? '#6e6690' : primary ? 'rgba(58,36,8,0.75)' : COLORS.muted;
  if (b.sub) {
    text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 - 10, `bold 19px ${FONT_UI}`, mainColor, 'center');
    text(ctx, b.sub, b.x + b.w / 2, b.y + b.h / 2 + 15, `600 14px ${FONT_UI}`, subColor, 'center');
  } else {
    text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, `bold 20px ${FONT_UI}`, mainColor, 'center');
  }
}

function drawBottomBar(ctx, world) {
  // message line
  text(ctx, world.message, 36, 606, `600 23px ${FONT_UI}`, COLORS.cream);
  // scene progress pips
  SCENES.forEach((scene, i) => {
    const x = 52 + i * 44, y = 656;
    const active = i === world.levelIndex;
    const done = world.stars[i] > 0;
    circle(ctx, x, y, active ? 17 : 14, done ? COLORS.gold : active ? '#4a3d6e' : 'rgba(255,248,232,0.12)');
    ctx.strokeStyle = active ? COLORS.goldBright : 'rgba(255,220,170,0.5)';
    ctx.lineWidth = active ? 3 : 2;
    circle(ctx, x, y, active ? 17 : 14, null);
    ctx.stroke();
    text(ctx, String(i + 1), x, y + 1, `bold 17px ${FONT_UI}`,
      done ? '#4a2c08' : COLORS.cream, 'center');
  });
  text(ctx, `Scene ${world.levelIndex + 1} of 5`, 36, 696, `600 15px ${FONT_UI}`, COLORS.muted);
  for (const b of getButtons(world)) drawButton(ctx, b, b.id === 'hint' && !b.disabled);
  text(ctx, 'Click either picture · wrong click -5s · H hint · P pause · M mute · G magnifier · arrows + Enter',
    VIEW_W - 34, 706, `600 14.5px ${FONT_UI}`, COLORS.muted, 'right');
}

function drawMagnifier(ctx, world, t) {
  if (!world.magnifier || world.state !== 'playing' || world.frozen) return;
  const { panel, px, py, x, y } = world.mouse;
  if (panel < 0) return;
  const R = 82;
  const zoom = 1.9;
  // handle
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + R * 0.68, y + R * 0.68);
  ctx.lineTo(x + R * 1.28, y + R * 1.28);
  ctx.stroke();
  // lens contents: the same panel, zoomed around the cursor
  ctx.save();
  circle(ctx, x, y, R, null);
  ctx.clip();
  ctx.fillStyle = '#1d1738';
  ctx.fillRect(x - R, y - R, R * 2, R * 2);
  ctx.translate(x, y);
  ctx.scale(zoom, zoom);
  ctx.translate(-px, -py);
  drawPanelContents(ctx, world, panel, t);
  ctx.restore();
  // rim + glass highlight
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 6;
  circle(ctx, x, y, R, null);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,248,232,0.85)';
  ctx.lineWidth = 2;
  circle(ctx, x, y, R - 5, null);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(x, y, R - 18, Math.PI * 1.08, Math.PI * 1.42);
  ctx.stroke();
  circle(ctx, x, y, 2.6, 'rgba(255,216,115,0.95)');
}

function drawStarsRow(ctx, cx, y, earned, size = 30) {
  for (let i = 0; i < 3; i++) {
    const x = cx + (i - 1) * (size * 2 + 14);
    const big = i === 1 ? size * 1.22 : size;
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2 - Math.PI / 2;
      const rad = k % 2 ? big * 0.46 : big;
      const px = x + Math.cos(a) * rad;
      const py = y + Math.sin(a) * rad;
      if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    if (i < earned) {
      paintGlow(ctx, x, y, big * 1.7, 'rgba(255,205,110,0.5)');
      ctx.fillStyle = COLORS.gold;
      ctx.fill();
      ctx.strokeStyle = '#fff3cf';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(255,248,232,0.14)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,220,170,0.45)';
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }
  }
}

function drawOverlayCard(ctx, title, subtitle) {
  ctx.fillStyle = 'rgba(16,12,34,0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const w = 680, h = 470, x = VIEW_W / 2 - w / 2, y = 118;
  rr(ctx, x, y, w, h, 26);
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#372b5e');
  g.addColorStop(1, '#241b4a');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 3;
  ctx.stroke();
  rr(ctx, x + 12, y + 12, w - 24, h - 24, 20);
  ctx.strokeStyle = 'rgba(255,214,150,0.4)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  text(ctx, title, VIEW_W / 2, y + 62, `bold 46px ${FONT_DISPLAY}`, COLORS.goldBright, 'center');
  if (subtitle) {
    text(ctx, subtitle, VIEW_W / 2, y + 104, `italic 21px ${FONT_DISPLAY}`, COLORS.cream, 'center');
  }
  return { x, y, w, h };
}

function statRow(ctx, label, value, y) {
  text(ctx, label, VIEW_W / 2 - 190, y, `600 21px ${FONT_UI}`, COLORS.muted);
  text(ctx, value, VIEW_W / 2 + 190, y, `bold 23px ${FONT_UI}`, COLORS.cream, 'right');
}

function drawOverlays(ctx, world, t) {
  if (world.state === 'paused') {
    drawOverlayCard(ctx, 'Paused', 'The moons wait for you.');
    drawBlackCat(ctx, VIEW_W / 2, 408, 0.72, t, {});
    for (const b of getOverlayButtons(world)) drawButton(ctx, b, b.id === 'resume');
    return;
  }
  if (world.state === 'level-complete') {
    drawOverlayCard(ctx, 'Scene Complete!', world.scene.name);
    drawStarsRow(ctx, VIEW_W / 2, 282, world.levelStars);
    statRow(ctx, 'Time left', formatTime(world.timeLeft), 348);
    statRow(ctx, 'Mistakes', String(world.mistakes), 386);
    statRow(ctx, 'Hints used', String(world.hintsUsed), 424);
    statRow(ctx, 'Time & clean bonus', `+${world.levelBonus.toLocaleString('en-US')}`, 462);
    statRow(ctx, 'Total score', world.score.toLocaleString('en-US'), 500);
    for (const b of getOverlayButtons(world)) drawButton(ctx, b, b.id === 'next');
    return;
  }
  if (world.state === 'game-over') {
    drawOverlayCard(ctx, 'Time Up', `${remainingCount(world)} still hiding — dashed in red behind this card`);
    drawBlackCat(ctx, VIEW_W / 2 - 262, 472, 0.72, t, {});
    statRow(ctx, 'Found', `${world.found.size} of ${world.scene.differences.length}`, 348);
    statRow(ctx, 'Mistakes', String(world.mistakes), 390);
    statRow(ctx, 'Best streak', String(world.bestStreak), 432);
    statRow(ctx, 'Total score', world.score.toLocaleString('en-US'), 474);
    for (const b of getOverlayButtons(world)) drawButton(ctx, b, b.id === 'retry');
    return;
  }
  if (world.state === 'campaign-complete') {
    drawOverlayCard(ctx, 'Twin Moons Complete!', `All ${TOTAL_DIFFERENCES} differences found across five scenes`);
    drawStarsRow(ctx, VIEW_W / 2, 292, 3);
    const totalStars = world.stars.reduce((a, b) => a + b, 0);
    statRow(ctx, 'Final score', world.score.toLocaleString('en-US'), 366);
    statRow(ctx, 'Stars earned', `${totalStars} of 15`, 406);
    statRow(ctx, 'Grade', campaignGrade(world), 446);
    drawBlackCat(ctx, VIEW_W / 2 + 236, 512, 0.62, t, {});
    for (const b of getOverlayButtons(world)) drawButton(ctx, b, true);
  }
}

function wrapName(ctx, name, cx, y, maxW, font, color) {
  ctx.font = font;
  const words = name.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const trial = current ? `${current} ${word}` : word;
    if (ctx.measureText(trial).width > maxW && current) {
      lines.push(current);
      current = word;
    } else current = trial;
  }
  if (current) lines.push(current);
  lines.forEach((ln, i) => text(ctx, ln, cx, y + i * 27, font, color, 'center'));
  return lines.length;
}

function drawTitle(ctx, world, t) {
  // festival rooftops as a full-bleed backdrop, dimmed for legibility
  ctx.save();
  ctx.scale(VIEW_W / PANEL_W, VIEW_H / PANEL_H);
  drawFestivalScene(ctx, 0, t);
  ctx.restore();
  const dim = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  dim.addColorStop(0, 'rgba(20,16,44,0.55)');
  dim.addColorStop(0.55, 'rgba(20,16,44,0.68)');
  dim.addColorStop(1, 'rgba(20,16,44,0.88)');
  ctx.fillStyle = dim;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  drawLantern(ctx, 108, 96, 30, '#d64541', t, { symbol: '月' });
  drawLantern(ctx, 1172, 96, 30, '#2e8b8b', t, { symbol: '月' });
  paintGlow(ctx, VIEW_W / 2, 108, 190, 'rgba(255,220,150,0.32)');
  text(ctx, 'TWIN MOONS', VIEW_W / 2, 92, `bold 84px ${FONT_DISPLAY}`, COLORS.goldBright, 'center');
  text(ctx, 'The Little Black Cat Spots the Difference', VIEW_W / 2, 152,
    `italic 32px ${FONT_DISPLAY}`, COLORS.cream, 'center');
  text(ctx, 'Two pictures look the same. They are not. Find every difference before the moon sets.',
    VIEW_W / 2, 196, `600 20px ${FONT_UI}`, '#e8dcff', 'center');

  // how-to-play strip
  const stripW = 940, stripX = VIEW_W / 2 - stripW / 2;
  rr(ctx, stripX, 226, stripW, 92, 18);
  ctx.fillStyle = 'rgba(29,23,56,0.82)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,150,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  const tips = [
    ['◎', 'Click either picture', 'gold ring = found'],
    ['✕', `Wrong click -${WRONG_TIME_PENALTY}s`, 'streak resets'],
    ['?', `Hint -${HINT_SCORE_PENALTY} pts · -${HINT_TIME_PENALTY}s`, '3 hints per scene'],
    ['×2', 'Chain finds', 'combo up to ×4'],
  ];
  tips.forEach(([icon, main, sub], i) => {
    const cx = stripX + (i + 0.5) * (stripW / 4);
    circle(ctx, cx, 252, 17, 'rgba(245,185,63,0.2)');
    text(ctx, icon, cx, 253, `bold 19px ${FONT_UI}`, COLORS.goldBright, 'center');
    text(ctx, main, cx, 284, `bold 17.5px ${FONT_UI}`, COLORS.cream, 'center');
    text(ctx, sub, cx, 304, `600 14.5px ${FONT_UI}`, COLORS.muted, 'center');
  });

  text(ctx, 'Choose a scene — or press Enter to start', VIEW_W / 2, 356,
    `bold 24px ${FONT_UI}`, COLORS.cream, 'center');
  text(ctx, `5 scenes · ${TOTAL_DIFFERENCES} differences · keys 1-5 select an unlocked scene`,
    VIEW_W / 2, 388, `600 17px ${FONT_UI}`, COLORS.muted, 'center');

  // level select cards
  for (const card of getLevelCards()) {
    const { scene, index, x, y, w, h } = card;
    const locked = index + 1 > world.unlocked;
    rr(ctx, x, y, w, h, 18);
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    if (locked) { g.addColorStop(0, 'rgba(52,46,84,0.92)'); g.addColorStop(1, 'rgba(36,32,64,0.92)'); }
    else { g.addColorStop(0, 'rgba(74,58,110,0.95)'); g.addColorStop(1, 'rgba(48,38,84,0.95)'); }
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = locked ? 'rgba(255,248,232,0.2)' : 'rgba(255,214,150,0.7)';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    circle(ctx, x + w / 2, y + 34, 20, locked ? 'rgba(255,248,232,0.14)' : COLORS.gold);
    text(ctx, locked ? '🔒' : String(scene.id), x + w / 2, y + 35,
      `bold 20px ${FONT_UI}`, locked ? COLORS.muted : '#4a2c08', 'center');
    wrapName(ctx, scene.name, x + w / 2, y + 76, w - 26, `bold 21px ${FONT_DISPLAY}`,
      locked ? '#9a92bd' : COLORS.cream);
    text(ctx, `${scene.differences.length} differences · ${formatTime(scene.timeLimit)}`,
      x + w / 2, y + 128, `600 16px ${FONT_UI}`, locked ? '#7d76a3' : COLORS.muted, 'center');
    if (locked) {
      text(ctx, 'locked', x + w / 2, y + 154, `italic 16px ${FONT_DISPLAY}`, '#7d76a3', 'center');
    } else if (world.stars[index] > 0) {
      drawStarsRow(ctx, x + w / 2, y + 152, world.stars[index], 11);
    } else {
      text(ctx, '▶ play', x + w / 2, y + 154, `bold 17px ${FONT_UI}`, COLORS.goldBright, 'center');
    }
  }

  drawBlackCat(ctx, 96, 692, 0.62, t, {});
  text(ctx, 'H hint · P pause · M mute · G magnifier · arrows + Enter to mark by keyboard',
    VIEW_W / 2 + 40, 688, `600 16px ${FONT_UI}`, COLORS.muted, 'center');
}

export function drawGame(ctx, world, t) {
  drawBackdrop(ctx, t);
  if (world.state === 'title') {
    drawTitle(ctx, world, t);
    return;
  }
  ctx.save();
  if (world.shake > 0) {
    ctx.translate((Math.random() - 0.5) * world.shake, (Math.random() - 0.5) * world.shake);
  }
  drawHud(ctx, world, t);
  drawPanel(ctx, world, 0, t);
  drawPanel(ctx, world, 1, t);
  drawCentreSpine(ctx, world, t);
  drawBottomBar(ctx, world);
  ctx.restore();
  drawMagnifier(ctx, world, t);
  drawOverlays(ctx, world, t);
}

export { PANEL_W, PANEL_H };
