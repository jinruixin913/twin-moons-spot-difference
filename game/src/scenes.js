// Twin Moons — the five scenes and every declared difference.
//
// Coordinates are panel-local: each picture is 560x460, (0,0) top-left.
// `r` is the click-tolerance radius; the visual change itself is smaller.
// Scene painters (scene-*.js) implement each difference with a variant check
// at exactly these coordinates: variant 0 = left/original, 1 = right/changed.
// Differences are spread across the panel, centres >70px apart, away from edges.

export const SCENES = [
  {
    id: 1,
    key: 'market',
    name: 'Lantern Market Morning',
    subtitle: 'Stalls waking under paper lanterns',
    timeLimit: 180,
    hints: 3,
    differences: [
      { id: 'market-lantern', x: 112, y: 92, r: 34, label: 'the big lantern changed colour' },
      { id: 'market-awning', x: 300, y: 195, r: 36, label: 'the awning stripes changed colour' },
      { id: 'market-sign', x: 428, y: 128, r: 32, label: 'the shop sign shows a different symbol' },
      { id: 'market-oranges', x: 168, y: 340, r: 34, label: 'the oranges vanished from the basket' },
      { id: 'market-bell', x: 452, y: 356, r: 30, label: "the cat's bell changed colour" },
    ],
  },
  {
    id: 2,
    key: 'teahouse',
    name: 'Bamboo Tea House',
    subtitle: 'Steam, bamboo shade and a quiet cup',
    timeLimit: 170,
    hints: 3,
    differences: [
      { id: 'tea-window', x: 120, y: 132, r: 32, label: 'the round window went dark' },
      { id: 'tea-bird', x: 452, y: 96, r: 30, label: 'the little bird flew away' },
      { id: 'tea-scroll', x: 392, y: 196, r: 32, label: 'the hanging scroll shows a different painting' },
      { id: 'tea-vase', x: 84, y: 300, r: 32, label: 'the vase flowers changed colour' },
      { id: 'tea-teapot', x: 286, y: 318, r: 32, label: 'the teapot changed colour' },
      { id: 'tea-cups', x: 188, y: 372, r: 30, label: 'one tea cup is missing' },
    ],
  },
  {
    id: 3,
    key: 'harbor',
    name: 'Harbor at Dusk',
    subtitle: 'Boats coming home under a violet sky',
    timeLimit: 160,
    hints: 3,
    differences: [
      { id: 'harbor-gull', x: 238, y: 72, r: 28, label: 'one gull is missing from the sky' },
      { id: 'harbor-lighthouse', x: 472, y: 92, r: 32, label: 'the lighthouse lamp went out' },
      { id: 'harbor-sail', x: 168, y: 150, r: 34, label: 'the sail patch changed shape and colour' },
      { id: 'harbor-flag', x: 300, y: 210, r: 30, label: 'the boat flag changed colour' },
      { id: 'harbor-cabin', x: 372, y: 300, r: 30, label: 'the cabin window went dark' },
      { id: 'harbor-buoy', x: 92, y: 356, r: 30, label: 'the buoy changed colour' },
      { id: 'harbor-fish', x: 452, y: 376, r: 32, label: 'the fish vanished from the crate' },
    ],
  },
  {
    id: 4,
    key: 'library',
    name: "The Cat's Library",
    subtitle: 'Old books, warm lamplight, one small reader',
    timeLimit: 150,
    hints: 3,
    differences: [
      { id: 'library-picture', x: 84, y: 84, r: 30, label: 'the framed picture changed' },
      { id: 'library-clock', x: 286, y: 86, r: 32, label: 'the clock shows a different time' },
      { id: 'library-book', x: 104, y: 176, r: 28, label: 'one book changed colour' },
      { id: 'library-globe', x: 452, y: 168, r: 30, label: 'the globe changed colour' },
      { id: 'library-ribbon', x: 226, y: 240, r: 26, label: 'the bookmark ribbon changed colour' },
      { id: 'library-lamp', x: 164, y: 320, r: 30, label: 'the lamp shade changed colour' },
      { id: 'library-plant', x: 492, y: 300, r: 28, label: 'the plant lost its flower' },
      { id: 'library-glasses', x: 392, y: 352, r: 28, label: "the cat's reading glasses are missing" },
    ],
  },
  {
    id: 5,
    key: 'festival',
    name: 'Moon Festival Rooftops',
    subtitle: 'Lanterns, drums and a rabbit in the moon',
    timeLimit: 140,
    hints: 3,
    differences: [
      { id: 'festival-moon', x: 112, y: 84, r: 30, label: 'the rabbit left the moon' },
      { id: 'festival-lantern', x: 286, y: 74, r: 28, label: 'the tall lantern changed colour' },
      { id: 'festival-firework', x: 392, y: 64, r: 26, label: 'the firework changed colour' },
      { id: 'festival-banner', x: 452, y: 112, r: 28, label: 'the rooftop banner shows a different symbol' },
      { id: 'festival-bulb', x: 210, y: 150, r: 26, label: 'one string-light bulb is missing' },
      { id: 'festival-window', x: 148, y: 216, r: 28, label: 'the round window went dark' },
      { id: 'festival-drum', x: 318, y: 238, r: 28, label: 'the drum pattern changed' },
      { id: 'festival-fan', x: 452, y: 262, r: 28, label: 'the dancer\u2019s fan changed colour' },
      { id: 'festival-scarf', x: 238, y: 368, r: 28, label: "the cat's scarf changed colour" },
      { id: 'festival-rabbit', x: 428, y: 376, r: 30, label: 'the rabbit lantern changed colour' },
    ],
  },
];

export const TOTAL_DIFFERENCES = SCENES.reduce((sum, s) => sum + s.differences.length, 0);

export function sceneByKey(key) {
  return SCENES.find((s) => s.key === key) || SCENES[0];
}
