// Twin Moons — deterministic screenshot states (?shot=cover|market|harbor|festival).
// Each shot is a mid-hunt moment: some differences already ringed in gold,
// several still hiding, a believable timer / score / streak, and frozen
// animation time so screenshots are stable between runs. The cover shot is
// gameplay (the tea house) with the full title in the HUD — never a menu.

import { SCENES } from './scenes.js';
import { startLevel } from './world.js';

export const SHOT_TIME = 2.35; // fixed ambient-animation time for every shot

const SHOT_STATES = {
  // Cover: Bamboo Tea House, 2 found, 4 left, calm timer, title banner on.
  cover: {
    level: 1, foundIds: ['tea-window', 'tea-teapot'],
    timeLeft: 128, score: 1250, streak: 2, bestStreak: 3,
    hintsLeft: 3, message: 'Found: the teapot changed colour. 4 to go.',
    cover: true,
  },
  // Market: 3 found, 2 left, streak running, one hint already spent.
  market: {
    level: 0, foundIds: ['market-lantern', 'market-awning', 'market-oranges'],
    timeLeft: 94, score: 1840, streak: 3, bestStreak: 3,
    hintsLeft: 2, message: 'Found: the oranges vanished from the basket. 2 to go.',
  },
  // Harbor: 3 found, 4 left, dusk scene with the lighthouse ringed.
  harbor: {
    level: 2, foundIds: ['harbor-lighthouse', 'harbor-sail', 'harbor-buoy'],
    timeLeft: 71, score: 2960, streak: 4, bestStreak: 5,
    hintsLeft: 2, message: 'Found: the buoy changed colour. 4 to go.',
  },
  // Festival: 6 found, 4 left, late-game urgency and a fat combo.
  festival: {
    level: 4,
    foundIds: [
      'festival-moon', 'festival-lantern', 'festival-banner',
      'festival-window', 'festival-drum', 'festival-scarf',
    ],
    timeLeft: 43, score: 5420, streak: 6, bestStreak: 6,
    hintsLeft: 1, message: "Found: the cat's scarf changed colour. 4 to go.",
  },
};

export function isShotName(name) {
  return Object.prototype.hasOwnProperty.call(SHOT_STATES, name);
}

// Set up `world` for a screenshot and return the frozen animation time.
export function applyShot(world, name) {
  const shot = SHOT_STATES[name];
  if (!shot) return null;
  world.unlocked = SCENES.length;
  world.stars = [3, 2, 2, 1, 0];
  startLevel(world, shot.level, false);
  world.found = new Set(shot.foundIds);
  world.timeLeft = shot.timeLeft;
  world.score = shot.score;
  world.levelScore = shot.score;
  world.streak = shot.streak;
  world.bestStreak = shot.bestStreak;
  world.hintsLeft = shot.hintsLeft;
  world.hintsUsed = world.scene.hints - shot.hintsLeft;
  world.message = shot.message;
  world.shotCover = Boolean(shot.cover);
  world.frozen = true;
  world.mouse = { x: -100, y: -100, panel: -1, px: 0, py: 0 };
  world.events = [];
  // a few frozen sparkles around the most recent find, for life in stills
  const last = world.scene.differences.find((d) => d.id === shot.foundIds[shot.foundIds.length - 1]);
  if (last) {
    for (const panel of [0, 1]) {
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        const dist = last.r + 8 + (i % 4) * 7;
        world.particles.push({
          panel,
          x: last.x + Math.cos(a) * dist,
          y: last.y + Math.sin(a) * dist,
          vx: 0, vy: 0, life: 1, maxLife: 1,
          r: 2.2 + (i % 3),
          color: ['#ffd873', '#fff3cf', '#f7a8c4'][i % 3],
        });
      }
    }
  }
  return SHOT_TIME;
}
