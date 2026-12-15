// Twin Moons — game state machine and rules.
// States: title -> playing <-> paused -> level-complete -> playing ...
//         playing -> game-over (retry) ; level 5 complete -> campaign-complete.
// Sound is decoupled: rules push event names onto world.events, main.js plays them.

import { SCENES } from './scenes.js';
import {
  BASE_FIND_SCORE, WRONG_TIME_PENALTY, HINT_TIME_PENALTY,
  HINT_SCORE_PENALTY, HINT_PULSE_SECONDS, clamp,
} from './config.js';

export function createWorld() {
  return {
    state: 'title',
    levelIndex: 0,
    scene: SCENES[0],
    found: new Set(),          // ids of differences already found
    timeLeft: SCENES[0].timeLimit,
    score: 0,                  // campaign score
    levelScore: 0,
    streak: 0,
    bestStreak: 0,
    mistakes: 0,
    hintsLeft: SCENES[0].hints,
    hintsUsed: 0,
    unlocked: 1,               // levels 1..unlocked are selectable
    stars: [0, 0, 0, 0, 0],    // best stars per level
    message: 'Find every difference between the two pictures.',
    lastFoundLabel: '',
    particles: [],             // sparkle bursts {x,y,vx,vy,life,maxLife,panel,color}
    floaters: [],              // floating score text {x,y,panel,text,life,color}
    wrongMarks: [],            // red X ripples {x,y,panel,life}
    hintPulse: null,           // {diffId, life} while a hint ring is showing
    shake: 0,                  // screen micro-shake amount, decays
    mouse: { x: -100, y: -100, panel: -1, px: 0, py: 0 },
    crosshair: { panel: 0, x: 280, y: 230, visible: false },
    magnifier: true,
    muted: false,
    frozen: false,             // screenshot mode: no timers, fixed animation t
    shotCover: false,          // screenshot cover banner
    levelBonus: 0,
    levelStars: 0,
    events: [],
    tickSecond: -1,
  };
}

export function comboMultiplier(world) {
  return Math.min(1 + Math.floor(world.streak / 3), 4);
}

export function remainingCount(world) {
  return world.scene.differences.length - world.found.size;
}

export function startLevel(world, levelIndex, keepScore = true) {
  world.levelIndex = clamp(levelIndex, 0, SCENES.length - 1);
  world.scene = SCENES[world.levelIndex];
  world.found = new Set();
  world.timeLeft = world.scene.timeLimit;
  world.levelScore = 0;
  if (!keepScore) world.score = 0;
  world.streak = 0;
  world.bestStreak = 0;
  world.mistakes = 0;
  world.hintsLeft = world.scene.hints;
  world.hintsUsed = 0;
  world.particles = [];
  world.floaters = [];
  world.wrongMarks = [];
  world.hintPulse = null;
  world.shake = 0;
  world.levelBonus = 0;
  world.levelStars = 0;
  world.lastFoundLabel = '';
  world.tickSecond = -1;
  world.crosshair = { panel: 0, x: 280, y: 230, visible: false };
  world.state = 'playing';
  world.message = `${world.scene.name}: find ${world.scene.differences.length} differences.`;
  world.events.push('click');
}

export function goToTitle(world) {
  world.state = 'title';
  world.message = 'Choose a scene to begin.';
}

function spawnSparkleBurst(world, panel, x, y) {
  const colors = ['#ffd873', '#f5b93f', '#fff3cf', '#f7a8c4'];
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + (i % 5) * 0.13;
    const speed = 46 + (i % 7) * 13;
    world.particles.push({
      panel, x, y,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed - 26,
      life: 0.75, maxLife: 0.75,
      r: 2 + (i % 3),
      color: colors[i % colors.length],
    });
  }
}

function completeLevel(world) {
  const timeBonus = Math.round(world.timeLeft) * 10;
  const cleanBonus = world.mistakes === 0 ? 300 : 0;
  world.levelBonus = timeBonus + cleanBonus;
  world.score += world.levelBonus;
  world.levelScore += world.levelBonus;
  // stars: finishing = 1, plenty of time left = 2, near-perfect = 3
  let stars = 1;
  if (world.timeLeft > world.scene.timeLimit * 0.3) stars = 2;
  if (world.timeLeft > world.scene.timeLimit * 0.45 && world.mistakes <= 1 && world.hintsUsed === 0) stars = 3;
  world.levelStars = stars;
  world.stars[world.levelIndex] = Math.max(world.stars[world.levelIndex], stars);
  world.unlocked = Math.max(world.unlocked, Math.min(SCENES.length, world.levelIndex + 2));
  world.state = world.levelIndex === SCENES.length - 1 ? 'campaign-complete' : 'level-complete';
  world.message = world.state === 'campaign-complete'
    ? 'Every scene complete. The twin moons are yours.'
    : `${world.scene.name} complete.`;
  world.events.push('fanfare');
}

// Mark a point (panel-local coords) in either picture.
export function attemptMark(world, panel, px, py) {
  if (world.state !== 'playing') return 'ignored';
  const diff = world.scene.differences.find((d) =>
    !world.found.has(d.id) && Math.hypot(d.x - px, d.y - py) <= d.r);
  if (diff) {
    world.found.add(diff.id);
    world.streak += 1;
    world.bestStreak = Math.max(world.bestStreak, world.streak);
    const points = BASE_FIND_SCORE * comboMultiplier(world);
    world.score += points;
    world.levelScore += points;
    world.lastFoundLabel = diff.label;
    if (world.hintPulse && world.hintPulse.diffId === diff.id) world.hintPulse = null;
    spawnSparkleBurst(world, 0, diff.x, diff.y);
    spawnSparkleBurst(world, 1, diff.x, diff.y);
    world.floaters.push({
      panel, x: diff.x, y: diff.y - diff.r - 6,
      text: `+${points}`, life: 1.15, color: '#ffd873',
    });
    const left = remainingCount(world);
    world.message = left > 0
      ? `Found: ${diff.label}. ${left} to go.`
      : `Found: ${diff.label}. That was the last one!`;
    world.events.push(`find:${world.streak}`);
    if (left === 0) completeLevel(world);
    return 'found';
  }
  // clicking an already-found difference is not a mistake
  const already = world.scene.differences.some((d) =>
    world.found.has(d.id) && Math.hypot(d.x - px, d.y - py) <= d.r);
  if (already) {
    world.message = 'Already found that one.';
    return 'already';
  }
  world.mistakes += 1;
  world.streak = 0;
  world.timeLeft = Math.max(0, world.timeLeft - WRONG_TIME_PENALTY);
  world.shake = 6;
  world.wrongMarks.push({ panel, x: px, y: py, life: 0.85 });
  world.floaters.push({
    panel, x: px, y: py - 26,
    text: `-${WRONG_TIME_PENALTY}s`, life: 1.0, color: '#ff9d8a',
  });
  world.message = `Not there. Minus ${WRONG_TIME_PENALTY} seconds.`;
  world.events.push('wrong');
  if (world.timeLeft <= 0) gameOver(world);
  return 'wrong';
}

export function useHint(world) {
  if (world.state !== 'playing') return false;
  if (world.hintsLeft <= 0) {
    world.message = 'No hints left in this scene.';
    return false;
  }
  const unfound = world.scene.differences.filter((d) => !world.found.has(d.id));
  if (unfound.length === 0) return false;
  const pick = unfound[Math.floor(Math.random() * unfound.length)];
  world.hintsLeft -= 1;
  world.hintsUsed += 1;
  world.streak = 0;
  world.score = Math.max(0, world.score - HINT_SCORE_PENALTY);
  world.levelScore = Math.max(0, world.levelScore - HINT_SCORE_PENALTY);
  world.timeLeft = Math.max(0, world.timeLeft - HINT_TIME_PENALTY);
  world.hintPulse = { diffId: pick.id, life: HINT_PULSE_SECONDS };
  world.message = `Hint: look inside the dashed ring. (-${HINT_SCORE_PENALTY} pts, -${HINT_TIME_PENALTY}s)`;
  world.events.push('hint');
  if (world.timeLeft <= 0) gameOver(world);
  return true;
}

function gameOver(world) {
  world.state = 'game-over';
  world.hintPulse = null;
  world.message = `Time up. ${remainingCount(world)} difference${remainingCount(world) === 1 ? '' : 's'} remained.`;
  world.events.push('gameover');
}

export function togglePause(world) {
  if (world.state === 'playing') {
    world.state = 'paused';
    world.message = 'Paused.';
    world.events.push('click');
  } else if (world.state === 'paused') {
    world.state = 'playing';
    world.message = 'Back to the hunt.';
    world.events.push('click');
  }
}

export function advanceFromOverlay(world) {
  if (world.state === 'level-complete') {
    startLevel(world, world.levelIndex + 1);
  } else if (world.state === 'game-over') {
    // retrying a failed scene refunds nothing, but the level score resets
    world.score = Math.max(0, world.score - world.levelScore);
    startLevel(world, world.levelIndex);
  } else if (world.state === 'campaign-complete') {
    goToTitle(world);
  } else if (world.state === 'title') {
    startLevel(world, 0, false);
  }
}

export function campaignGrade(world) {
  const totalStars = world.stars.reduce((a, b) => a + b, 0);
  if (totalStars >= 14) return 'S — Moonlight Master';
  if (totalStars >= 11) return 'A — Sharp-Eyed Cat';
  if (totalStars >= 8) return 'B — Lantern Watcher';
  return 'C — Curious Kitten';
}

export function updateWorld(world, dt) {
  if (world.frozen) return;
  // particles, floaters and marks animate in every state
  for (const p of world.particles) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 130 * dt;
    p.vx *= 0.96;
  }
  world.particles = world.particles.filter((p) => p.life > 0);
  for (const f of world.floaters) {
    f.life -= dt;
    f.y -= 34 * dt;
  }
  world.floaters = world.floaters.filter((f) => f.life > 0);
  for (const m of world.wrongMarks) m.life -= dt;
  world.wrongMarks = world.wrongMarks.filter((m) => m.life > 0);
  world.shake = Math.max(0, world.shake - dt * 26);
  if (world.hintPulse) {
    world.hintPulse.life -= dt;
    if (world.hintPulse.life <= 0) world.hintPulse = null;
  }

  if (world.state !== 'playing') return;
  world.timeLeft -= dt;
  const whole = Math.ceil(world.timeLeft);
  if (whole <= 10 && whole > 0 && whole !== world.tickSecond) {
    world.tickSecond = whole;
    world.events.push('tick');
  }
  if (world.timeLeft <= 0) {
    world.timeLeft = 0;
    gameOver(world);
  }
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
