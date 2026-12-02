// Harvest Hollow — every tuning number, crop and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to
// the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** A year is four seasons of seven days. Day 1 is the first day of Spring. */
export const DAYS_PER_SEASON = 7;
export const SEASONS = [
  { name: 'Spring', boost: 'lettuce', blurb: 'Lettuce grows fast' },
  { name: 'Summer', boost: 'tomato', blurb: 'Tomatoes love the heat' },
  { name: 'Autumn', boost: 'pumpkin', blurb: 'Pumpkins swell up' },
  { name: 'Winter', boost: 'sunflower', blurb: 'Sunflowers brave the cold' },
];

/** Coins to earn before the year ends to win the harvest festival. */
export const GOAL_COINS = 120;

/**
 * One crop: how many days it needs, what one harvest yields, what a seed
 * costs in the shop, what one unit sells for, and its colours.
 * Growth stages are 0 seed, 1 sprout, 2 young, 3 bushy, 4 ready.
 */
export const CROPS = {
  lettuce: {
    name: 'Lettuce', days: 2, yield: 3, seedCost: 2, sell: 4,
    leaf: '#7dc242', dark: '#4e8f2a', fruit: '#a8e063',
  },
  tomato: {
    name: 'Tomato', days: 3, yield: 4, seedCost: 3, sell: 6,
    leaf: '#3f8f3a', dark: '#2c6b28', fruit: '#e5484d',
  },
  pumpkin: {
    name: 'Pumpkin', days: 5, yield: 2, seedCost: 5, sell: 12,
    leaf: '#4a7d3a', dark: '#35632c', fruit: '#f08c1e',
  },
  sunflower: {
    name: 'Sunflower', days: 4, yield: 3, seedCost: 4, sell: 8,
    leaf: '#5a9e3f', dark: '#3f7a2c', fruit: '#ffc93c',
  },
};

export const CROP_ORDER = ['lettuce', 'tomato', 'pumpkin', 'sunflower'];

/** The garden: 4 beds across, 3 down. */
export const GRID = { cols: 4, rows: 3, x: 218, y: 96, w: 196, h: 148, gap: 14 };

/** Tools on the left rail, in order, with their number-key shortcuts. */
export const TOOLS = [
  { id: 'seeds', name: 'Seeds', key: '1', hint: 'Plant a seed' },
  { id: 'water', name: 'Watering can', key: '2', hint: 'Water a bed' },
  { id: 'harvest', name: 'Harvest', key: '3', hint: 'Pick ripe crops' },
  { id: 'hoe', name: 'Hoe', key: '4', hint: 'Clear weeds' },
];

/** Starting purse and seed pouch. */
export const START = {
  coins: 20,
  seeds: { lettuce: 6, tomato: 4, pumpkin: 2, sunflower: 3 },
};

/** Chance a weed sprouts on a random bed when a day ends. */
export const WEED_CHANCE = 0.22;

/** Weather odds for each new day, rolled from the seeded random stream. */
export const WEATHER = [
  { id: 'sunny', chance: 0.6, label: 'Sunny' },
  { id: 'rain', chance: 0.25, label: 'Rain' },
  { id: 'cloudy', chance: 0.15, label: 'Cloudy' },
];

/** Growth multipliers: a season's boosted crop grows faster; in Winter every
 *  other crop grows at half speed. A dry bed still grows, slowly. */
export const GROWTH = { boosted: 1.5, winter: 0.5, dry: 0.35 };

export const PALETTE = {
  sky: '#bfe6f2',
  skyWarm: '#fde9b8',
  grass: '#8ecb6a',
  grassDark: '#79b657',
  soil: '#7a5230',
  soilDark: '#5d3d22',
  soilWet: '#4e3220',
  bed: '#8a5f38',
  panel: '#fff8e7',
  panelEdge: '#d9c39a',
  text: '#3a2a18',
  muted: '#7a6a52',
  accent: '#e07840',
  gold: '#f2b705',
  water: '#4aa8dd',
  danger: '#c0392b',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best harvest is kept between visits (this browser only). */
export const BEST_KEY = 'harvest-hollow.best-coins';
