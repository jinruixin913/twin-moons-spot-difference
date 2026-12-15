// Twin Moons — entry point: canvas scaling, input (mouse + keyboard),
// the animation loop, sound-event routing and aria-live status updates.

import { VIEW_W, VIEW_H, PANEL_W, PANEL_H, clamp } from './config.js';
import {
  createWorld, startLevel, goToTitle, attemptMark, useHint,
  togglePause, advanceFromOverlay, updateWorld,
} from './world.js';
import { drawGame, panelAt, getButtons, getLevelCards, getOverlayButtons } from './render.js';
import { applyShot, isShotName } from './shots.js';
import {
  initAudio, setMuted, playFind, playWrong, playHint, playTick,
  playClick, playFanfare, playGameOver,
} from './audio.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');
const world = createWorld();

// deterministic screenshot mode: ?shot=cover|market|harbor|festival
const shotName = new URLSearchParams(window.location.search).get('shot');
let frozenTime = null;
if (shotName && isShotName(shotName)) {
  frozenTime = applyShot(world, shotName);
}

// --- canvas sizing: fixed 1280x720 logical space, scaled to fit, DPR-aware
function resize() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  const cssW = Math.floor(VIEW_W * scale);
  const cssH = Math.floor(VIEW_H * scale);
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(VIEW_W * dpr);
  canvas.height = Math.round(VIEW_H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

function hitButton(buttons, x, y) {
  return buttons.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) || null;
}

function drainEvents() {
  for (const event of world.events) {
    if (event.startsWith('find:')) playFind(Number(event.slice(5)) || 1);
    else if (event === 'wrong') playWrong();
    else if (event === 'hint') playHint();
    else if (event === 'tick') playTick();
    else if (event === 'fanfare') playFanfare();
    else if (event === 'gameover') playGameOver();
    else if (event === 'click') playClick();
  }
  world.events = [];
}

function announce() {
  if (statusEl && statusEl.textContent !== world.message) {
    statusEl.textContent = world.message;
  }
}

function toggleMute() {
  world.muted = !world.muted;
  setMuted(world.muted);
  world.message = world.muted ? 'Sound off.' : 'Sound on.';
  if (!world.muted) playClick();
}

function handleButton(id) {
  initAudio();
  if (id === 'hint') useHint(world);
  else if (id === 'pause' || id === 'resume') togglePause(world);
  else if (id === 'mute') toggleMute();
  else if (id === 'magnifier') {
    world.magnifier = !world.magnifier;
    world.message = world.magnifier ? 'Magnifier on — hover a picture to zoom.' : 'Magnifier off.';
    playClick();
  } else if (id === 'restart') {
    world.score = Math.max(0, world.score - world.levelScore);
    startLevel(world, world.levelIndex);
  } else if (id === 'next' || id === 'retry') {
    advanceFromOverlay(world);
  } else if (id === 'title') {
    goToTitle(world);
    playClick();
  }
  drainEvents();
  announce();
}

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = toLogical(event);
  const hit = panelAt(x, y);
  world.mouse = hit
    ? { x, y, panel: hit.panel, px: hit.px, py: hit.py }
    : { x, y, panel: -1, px: 0, py: 0 };
});

canvas.addEventListener('pointerleave', () => {
  world.mouse = { x: -100, y: -100, panel: -1, px: 0, py: 0 };
});

canvas.addEventListener('pointerdown', (event) => {
  initAudio();
  canvas.focus();
  const { x, y } = toLogical(event);

  if (world.state === 'title') {
    const card = getLevelCards().find((c) =>
      x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h);
    if (card) {
      if (card.index + 1 <= world.unlocked) {
        startLevel(world, card.index, card.index !== 0);
      } else {
        world.message = 'That scene is locked — finish the one before it.';
        playWrong();
      }
      drainEvents();
      announce();
    }
    return;
  }

  const overlayButton = hitButton(getOverlayButtons(world), x, y);
  if (overlayButton) {
    handleButton(overlayButton.id);
    return;
  }
  if (world.state === 'paused' || world.state === 'level-complete'
    || world.state === 'game-over' || world.state === 'campaign-complete') {
    return; // overlays swallow picture clicks
  }

  const button = hitButton(getButtons(world), x, y);
  if (button) {
    if (!button.disabled) handleButton(button.id);
    return;
  }

  const hit = panelAt(x, y);
  if (hit && world.state === 'playing') {
    world.crosshair.visible = false;
    attemptMark(world, hit.panel, hit.px, hit.py);
    drainEvents();
    announce();
  }
});

function moveCrosshair(dx, dy) {
  const c = world.crosshair;
  c.visible = true;
  c.x += dx;
  c.y += dy;
  // crossing the centre spine flips to the other picture
  if (c.x > PANEL_W) { c.x -= PANEL_W; c.panel = 1 - c.panel; }
  if (c.x < 0) { c.x += PANEL_W; c.panel = 1 - c.panel; }
  c.x = clamp(c.x, 8, PANEL_W - 8);
  c.y = clamp(c.y, 8, PANEL_H - 8);
}

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  const arrows = ['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '];
  if (arrows.includes(key)) event.preventDefault();
  initAudio();

  if (key === 'm') { toggleMute(); announce(); return; }
  if (key === 'g') { handleButton('magnifier'); return; }

  if (world.state === 'title') {
    if (key === 'enter' || key === ' ') {
      startLevel(world, 0, false);
    } else if (key >= '1' && key <= '5') {
      const index = Number(key) - 1;
      if (index + 1 <= world.unlocked) startLevel(world, index, index !== 0);
      else world.message = 'That scene is locked — finish the one before it.';
    }
    drainEvents();
    announce();
    return;
  }

  if (key === 'p' || key === 'escape') { togglePause(world); drainEvents(); announce(); return; }
  if (world.state === 'paused') {
    if (key === 'enter') togglePause(world);
    drainEvents();
    announce();
    return;
  }
  if (world.state !== 'playing') {
    if (key === 'enter' || key === ' ') advanceFromOverlay(world);
    drainEvents();
    announce();
    return;
  }

  const step = event.shiftKey ? 6 : 18;
  if (key === 'h') useHint(world);
  else if (key === 'r') handleButton('restart');
  else if (key === 'arrowleft' || key === 'a') moveCrosshair(-step, 0);
  else if (key === 'arrowright' || key === 'd') moveCrosshair(step, 0);
  else if (key === 'arrowup' || key === 'w') moveCrosshair(0, -step);
  else if (key === 'arrowdown' || key === 's') moveCrosshair(0, step);
  else if (key === 'tab') {
    event.preventDefault();
    world.crosshair.panel = 1 - world.crosshair.panel;
    world.crosshair.visible = true;
  } else if ((key === 'enter' || key === ' ') && world.crosshair.visible) {
    attemptMark(world, world.crosshair.panel, world.crosshair.x, world.crosshair.y);
  } else if (key >= '1' && key <= '5') {
    const index = Number(key) - 1;
    if (index + 1 <= world.unlocked && index !== world.levelIndex) {
      world.score = Math.max(0, world.score - world.levelScore);
      startLevel(world, index);
    }
  }
  drainEvents();
  announce();
});

// --- main loop
let lastTimestamp = performance.now();
let elapsed = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
  lastTimestamp = now;
  elapsed += dt;
  updateWorld(world, dt);
  drainEvents();
  announce();
  drawGame(ctx, world, frozenTime !== null ? frozenTime : elapsed);
  requestAnimationFrame(frame);
}
announce();
requestAnimationFrame(frame);
