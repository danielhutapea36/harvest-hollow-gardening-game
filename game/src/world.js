// Harvest Hollow — the garden simulation. Turn-based: the player plants,
// waters, harvests and hoes, then ends the day and everything grows.
// All randomness comes from the seeded stream, so a seed replays the same year.

import {
  CROPS, CROP_ORDER, DAYS_PER_SEASON, GOAL_COINS, GRID, GROWTH,
  SEASONS, START, WEATHER, WEED_CHANCE,
} from './config.js';
import { createRandom } from './random.js';

export const TOTAL_DAYS = DAYS_PER_SEASON * SEASONS.length;

export function seasonOf(day) {
  return SEASONS[Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON))];
}

export function seasonDayOf(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

/** Roll one day's weather from the seeded stream. */
function rollWeather(rng) {
  const roll = rng();
  let acc = 0;
  for (const w of WEATHER) {
    acc += w.chance;
    if (roll < acc) return w.id;
  }
  return 'sunny';
}

/** A fresh garden: twelve empty beds, a pouch of seeds, twenty coins. */
export function createWorld(seed) {
  const rng = createRandom(seed);
  const weatherByDay = [];
  for (let day = 1; day <= TOTAL_DAYS; day += 1) weatherByDay.push(rollWeather(rng));
  const world = {
    seed,
    rng,
    day: 1,
    coins: START.coins,
    seeds: { ...START.seeds },
    basket: { lettuce: 0, tomato: 0, pumpkin: 0, sunflower: 0 },
    plots: [],
    weatherByDay,
    log: 'Welcome to Harvest Hollow! Plant a seed, water it, harvest it.',
    planted: 0,
    harvested: 0,
    earned: 0,
    weedsCleared: 0,
    over: false,
    won: false,
  };
  for (let index = 0; index < GRID.cols * GRID.rows; index += 1) {
    world.plots.push({ crop: null, weed: false });
  }
  return world;
}

export function weatherToday(world) {
  return world.weatherByDay[world.day - 1];
}

export function seasonToday(world) {
  return seasonOf(world.day);
}

/** Growth stage of a crop: 0 seed, 1 sprout, 2 young, 3 bushy, 4 ready. */
export function stageOf(crop) {
  return Math.min(4, Math.floor(crop.progress * 5));
}

export function isReady(crop) {
  return crop !== null && crop.progress >= 1;
}

/** Today's growth multiplier for a crop type. */
export function growthMultiplier(world, type) {
  const season = seasonToday(world);
  if (type === season.boost) return GROWTH.boosted;
  if (season.name === 'Winter') return GROWTH.winter;
  return 1;
}

/** Plant a seed of `type` on plot `index`. Returns true when it took. */
export function plant(world, index, type) {
  if (world.over) return false;
  const plot = world.plots[index];
  if (!plot || plot.crop || plot.weed) return false;
  if ((world.seeds[type] | 0) <= 0) {
    world.log = `No ${CROPS[type].name} seeds left — buy more in the shop below.`;
    return false;
  }
  world.seeds[type] -= 1;
  plot.crop = { type, progress: 0, watered: false };
  world.planted += 1;
  world.log = `Planted ${CROPS[type].name}. Water it so it grows!`;
  return true;
}

/** Water plot `index`: the soil stays moist until the day ends. */
export function water(world, index) {
  if (world.over) return false;
  const plot = world.plots[index];
  if (!plot || !plot.crop) return false;
  if (plot.crop.watered) {
    world.log = 'That bed is already moist.';
    return false;
  }
  plot.crop.watered = true;
  world.log = 'Splish! The soil is moist now.';
  return true;
}

/** Harvest a ripe crop: its yield goes to the basket and sells for coins. */
export function harvest(world, index) {
  if (world.over) return false;
  const plot = world.plots[index];
  if (!plot || !isReady(plot.crop)) return false;
  const { type } = plot.crop;
  const crop = CROPS[type];
  let amount = crop.yield;
  if (type === seasonToday(world).boost) amount += 1;
  const coins = amount * crop.sell;
  world.basket[type] += amount;
  world.coins += coins;
  world.earned += coins;
  world.harvested += amount;
  plot.crop = null;
  world.log = `Harvested ${amount} ${crop.name} — sold for ${coins} coins!`;
  return true;
}

/** Hoe a plot: clears a weed, or tidies an empty bed. */
export function hoe(world, index) {
  if (world.over) return false;
  const plot = world.plots[index];
  if (!plot || !plot.weed) return false;
  plot.weed = false;
  world.weedsCleared += 1;
  world.log = 'Weed cleared. The bed breathes again.';
  return true;
}

/** Buy one seed of `type` from the shop, when the purse allows. */
export function buySeed(world, type) {
  if (world.over) return false;
  const crop = CROPS[type];
  if (world.coins < crop.seedCost) {
    world.log = `Not enough coins for ${crop.name} seeds (${crop.seedCost} coins).`;
    return false;
  }
  world.coins -= crop.seedCost;
  world.seeds[type] += 1;
  world.log = `Bought a ${crop.name} seed for ${crop.seedCost} coins.`;
  return true;
}

/**
 * End the day: crops grow (faster watered, faster in their season, slower
 * dry or in Winter), rain waters every bed for free, a weed may sprout, and
 * the year ends after the last day of Winter.
 */
export function endDay(world) {
  if (world.over) return;
  const rain = weatherToday(world) === 'rain';
  for (const plot of world.plots) {
    if (!plot.crop) continue;
    const crop = plot.crop;
    const watered = crop.watered || rain;
    if (plot.weed) {
      world.log = 'A weed choked a crop today — hoe it out!';
    } else {
      let rate = (watered ? 1 : GROWTH.dry) * growthMultiplier(world, crop.type);
      crop.progress = Math.min(1, crop.progress + rate / CROPS[crop.type].days);
    }
    crop.watered = false;
  }
  if (world.rng() < WEED_CHANCE) {
    const index = Math.floor(world.rng() * world.plots.length);
    if (!world.plots[index].weed) {
      world.plots[index].weed = true;
      world.log = 'A weed sprouted overnight!';
    }
  }
  world.day += 1;
  if (world.day > TOTAL_DAYS) {
    world.over = true;
    world.won = world.coins >= GOAL_COINS;
    world.log = world.won
      ? `Harvest festival! ${world.coins} coins — the village feasts!`
      : `The year ends at ${world.coins} coins — short of ${GOAL_COINS}.`;
    return;
  }
  const season = seasonToday(world);
  if (seasonDayOf(world.day) === 1) {
    world.log = `${season.name} arrives — ${season.blurb}.`;
  } else if (weatherToday(world) === 'rain') {
    world.log = 'Rain today — every bed is watered for free!';
  } else {
    world.log = `Day ${world.day} of ${TOTAL_DAYS}. Keep the beds moist!`;
  }
}

/** Every crop type the pouch holds, in shop order. */
export function shopList() {
  return CROP_ORDER;
}
