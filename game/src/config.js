// Twin Moons — shared layout, palette and timing constants.
// The game renders in a fixed 1280x720 logical space; main.js scales the
// canvas to the window while every drawing routine uses these coordinates.

export const VIEW_W = 1280;
export const VIEW_H = 720;

export const PANEL_W = 560;
export const PANEL_H = 460;
export const PANEL_Y = 106;
export const LEFT_PANEL = { x: 34, y: PANEL_Y, w: PANEL_W, h: PANEL_H };
export const RIGHT_PANEL = { x: 686, y: PANEL_Y, w: PANEL_W, h: PANEL_H };
export const PANELS = [LEFT_PANEL, RIGHT_PANEL];

export const HUD_H = 94;          // top bar: title, counter, timer, score
export const BOTTOM_Y = 580;      // bottom bar: message + buttons
export const CENTER_X = VIEW_W / 2;

export const WRONG_TIME_PENALTY = 5;    // seconds lost per wrong click
export const HINT_TIME_PENALTY = 10;    // seconds lost per hint
export const HINT_SCORE_PENALTY = 150;  // points lost per hint
export const BASE_FIND_SCORE = 100;
export const HINT_PULSE_SECONDS = 2.6;
export const URGENCY_SECONDS = 15;      // timer turns red / ticks below this

export const COLORS = {
  ink: '#2a2138',
  inkSoft: '#4a3d5e',
  paper: '#fdf3dd',
  paperDim: '#f3e3c2',
  gold: '#f5b93f',
  goldBright: '#ffd873',
  goldDeep: '#c47f16',
  red: '#d64541',
  redDeep: '#a52f35',
  teal: '#2e8b8b',
  plum: '#6b4a8f',
  night: '#1d1738',
  nightSoft: '#2b2150',
  cream: '#fff8e8',
  muted: '#b9a8d4',
};

export const FONT_DISPLAY = 'Georgia, "Times New Roman", serif';
export const FONT_UI = '"Trebuchet MS", Verdana, sans-serif';

export function clamp(value, lo, hi) {
  return Math.max(lo, Math.min(hi, value));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}
