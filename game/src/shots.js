// The screenshot scenes behind ?shot=start|play|harvest|end. Each one plays
// the real rules forward from a fresh world for a fixed number of days, with a
// simple scripted gardener (plant the season's boosted crop, water every bed,
// harvest what is ripe), so the frame is what a real game looks like and the
// same seed always gives the same frame.

import { CROP_ORDER } from './config.js';
import { buySeed, endDay, harvest, hoe, isReady, plant, seasonToday, water } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Restock the pouch from the shop when a seed type runs low. */
function restock(world) {
  for (const type of CROP_ORDER) {
    while (world.seeds[type] < 3 && world.coins >= 2) {
      if (!buySeed(world, type)) break;
    }
  }
}

/** One day of the scripted gardener: hoe weeds, plant, water, harvest, sleep. */
function tendDay(world, dayPlan) {
  restock(world);
  for (let index = 0; index < world.plots.length; index += 1) {
    if (world.plots[index].weed) hoe(world, index);
  }
  for (const [index, type] of dayPlan.plant) plant(world, index, type);
  for (let index = 0; index < world.plots.length; index += 1) {
    water(world, index);
  }
  for (let index = 0; index < world.plots.length; index += 1) {
    if (isReady(world.plots[index].crop)) harvest(world, index);
  }
  endDay(world);
}

/** Plant on every empty bed, rotating crops so stages stagger. */
function fillBeds(world, day) {
  for (let index = 0; index < world.plots.length; index += 1) {
    if (!world.plots[index].crop && !world.plots[index].weed) {
      plant(world, index, CROP_ORDER[(index + day) % CROP_ORDER.length]);
    }
    water(world, index);
  }
}

function planFor(day, season) {
  // Stagger plantings so the play frame shows every growth stage at once:
  // beds planted on different days sit at different stages.
  const plant = [];
  const types = CROP_ORDER;
  for (let index = 0; index < 12; index += 1) {
    const type = types[(index + day) % types.length];
    if ((index + day) % 3 === 0 || index % 4 === 0) plant.push([index, type]);
  }
  if (day === 1) {
    // Opening day: fill the first row with the season's boosted crop.
    for (let index = 0; index < 4; index += 1) plant.push([index, season.boost]);
  }
  return { plant };
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * The watering can is left in hand for the play and harvest frames.
 */
export function stageShot(name, world, ui) {
  if (name === 'start') {
    ui.screen = SCREEN_TITLE;
    ui.tool = 'seeds';
    ui.seed = 'lettuce';
    ui.mouse = { x: 640, y: 470 };
    return SCREEN_TITLE;
  }
  const days = name === 'end' ? 28 : name === 'harvest' ? 11 : 8;
  for (let day = 1; day <= days; day += 1) {
    tendDay(world, planFor(day, seasonToday(world)));
    if (world.over) break;
  }
  if (name === 'end') {
    ui.screen = SCREEN_OVER;
    ui.tool = 'harvest';
    return SCREEN_OVER;
  }
  // Final morning: fill every empty bed and water it, but harvest nothing —
  // the frame shows seeds, sprouts, bushes and ripe crops side by side.
  restock(world);
  fillBeds(world, days + 1);
  ui.screen = SCREEN_PLAY;
  ui.tool = 'water';
  ui.mouse = { x: 560, y: 300 };
  ui.hover = 5;
  return SCREEN_PLAY;
}
