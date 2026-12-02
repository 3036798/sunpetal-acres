// Sunpetal Acres: every tunable number for the garden lives here, so the
// rest of the game reads plain facts instead of magic numbers.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 800;
export const STEP = 1 / 60;

export const COLS = 5;
export const ROWS = 4;
export const PLOT_W = 148;
export const PLOT_H = 118;
export const PLOT_GAP_X = 12;
export const PLOT_GAP_Y = 14;
export const BEDS_X = 36;
export const BEDS_Y = 108;

export const SEASON_DAYS = 7;
export const WATER_MAX = 6;
export const STAMINA_MAX = 10;
export const START_COINS = 20;

// One crop per schedule: a quick earner, a mid-season earner and a slow
// earner, so the player always chooses between now and later.
export const CROPS = {
  snappea: {
    id: 'snappea',
    name: 'Snappea',
    days: 2,
    seedCost: 2,
    sell: 6,
    leaf: '#3f9e4d',
    fruit: '#7ed957',
    blurb: 'Quick: ripe in 2 watered days.',
  },
  sunmelon: {
    id: 'sunmelon',
    name: 'Sunmelon',
    days: 3,
    seedCost: 5,
    sell: 14,
    leaf: '#2e7d32',
    fruit: '#ffb703',
    blurb: 'Sweet: ripe in 3 watered days.',
  },
  moonberry: {
    id: 'moonberry',
    name: 'Moonberry',
    days: 4,
    seedCost: 9,
    sell: 26,
    leaf: '#5b4b8a',
    fruit: '#b388ff',
    blurb: 'Rich: ripe in 4 watered days.',
  },
};
export const CROP_ORDER = ['snappea', 'sunmelon', 'moonberry'];

// Each stretch of the 7-day season favours one crop with a coin bonus.
export const SEASONS = [
  { day: 1, name: 'Spring Sprout', bonus: 'snappea', bonusCoins: 2 },
  { day: 2, name: 'Spring Sprout', bonus: 'snappea', bonusCoins: 2 },
  { day: 3, name: 'Summer Sun', bonus: 'sunmelon', bonusCoins: 4 },
  { day: 4, name: 'Summer Sun', bonus: 'sunmelon', bonusCoins: 4 },
  { day: 5, name: 'Autumn Gold', bonus: 'moonberry', bonusCoins: 6 },
  { day: 6, name: 'Autumn Gold', bonus: 'moonberry', bonusCoins: 6 },
  { day: 7, name: 'Harvest Festival', bonus: 'all', bonusCoins: 4 },
];

export function seasonOf(day) {
  return SEASONS[Math.min(Math.max(day, 1), SEASON_DAYS) - 1];
}

export function seasonBonus(day, cropId) {
  const season = seasonOf(day);
  if (season.bonus === 'all' || season.bonus === cropId) return season.bonusCoins;
  return 0;
}

export function gradeFor(score) {
  if (score >= 260) return 'S';
  if (score >= 200) return 'A';
  if (score >= 140) return 'B';
  if (score >= 80) return 'C';
  return 'D';
}
