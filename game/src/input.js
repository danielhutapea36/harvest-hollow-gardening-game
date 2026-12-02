// Harvest Hollow — keyboard and mouse. Clicks are hit-tested against the
// rects render.js draws, so the pointer always does what the picture promises.

import { layout } from './render.js';
import { buySeed, endDay, harvest, hoe, plant, water } from './world.js';
import { CROP_ORDER } from './config.js';

function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function plotAt(x, y) {
  const { plots } = layout();
  for (let i = 0; i < plots.length; i += 1) {
    if (inside(x, y, plots[i])) return i;
  }
  return -1;
}

/**
 * Handle one click at logical canvas coordinates. `ui` holds the tool in
 * hand, the seed in hand and the particle bursts; `sfx` plays a blip.
 * Returns true when the click did something.
 */
export function handleClick(world, ui, x, y, sfx) {
  if (ui.screen === 'title') {
    ui.screen = 'play';
    sfx('start');
    return true;
  }
  if (ui.screen === 'over') return false;
  const geo = layout();
  for (const tool of geo.tools) {
    if (inside(x, y, tool)) {
      ui.tool = tool.id;
      sfx('click');
      return true;
    }
  }
  for (const item of geo.shop) {
    if (inside(x, y, item)) {
      if (ui.tool === 'seeds' && world.seeds[item.type] > 0) {
        ui.seed = item.type;
        sfx('click');
      } else {
        if (buySeed(world, item.type)) {
          ui.seed = item.type;
          sfx('buy');
        } else {
          sfx('deny');
        }
      }
      return true;
    }
  }
  if (inside(x, y, geo.endDay)) {
    if (!world.over) {
      endDay(world);
      sfx('day');
      if (world.over) ui.screen = 'over';
    }
    return true;
  }
  const index = plotAt(x, y);
  if (index >= 0) {
    let done = false;
    if (ui.tool === 'seeds') done = plant(world, index, ui.seed);
    else if (ui.tool === 'water') done = water(world, index);
    else if (ui.tool === 'harvest') done = harvest(world, index);
    else if (ui.tool === 'hoe') done = hoe(world, index);
    if (done) {
      burst(ui, x, y, ui.tool);
      sfx(ui.tool);
    } else {
      sfx('deny');
    }
    return true;
  }
  return false;
}

/** A small burst of particles where an action landed (visual only). */
export function burst(ui, x, y, tool) {
  const colors = {
    seeds: '#7dc242', water: '#4aa8dd', harvest: '#f2b705', hoe: '#a9805a',
  };
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2;
    ui.fx.push({
      x: x + Math.cos(a) * 6, y: y + Math.sin(a) * 6,
      vx: Math.cos(a) * 40, vy: Math.sin(a) * 40 - 20,
      r: 3, ttl: 0.5, max: 0.5, color: colors[tool] || '#ffffff',
    });
  }
}

export function stepFx(ui, dt) {
  for (const p of ui.fx) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 120 * dt;
    p.ttl -= dt;
  }
  ui.fx = ui.fx.filter((p) => p.ttl > 0);
}

/** Handle one key press. Returns true when the game should restart. */
export function handleKey(world, ui, key, sfx) {
  const k = key.toLowerCase();
  if (ui.screen === 'title' && (k === 'enter' || k === ' ')) {
    ui.screen = 'play';
    sfx('start');
    return false;
  }
  if (ui.screen === 'over' && k === 'r') return true;
  if (ui.screen !== 'play') return false;
  if (k === '1') ui.tool = 'seeds';
  else if (k === '2') ui.tool = 'water';
  else if (k === '3') ui.tool = 'harvest';
  else if (k === '4') ui.tool = 'hoe';
  else if (k === 'n') {
    endDay(world);
    sfx('day');
    if (world.over) ui.screen = 'over';
  } else if (k === 'm') {
    ui.muted = !ui.muted;
  } else if (k === 'q' || k === 'e') {
    const dir = k === 'q' ? -1 : 1;
    const i = CROP_ORDER.indexOf(ui.seed);
    ui.seed = CROP_ORDER[(i + dir + CROP_ORDER.length) % CROP_ORDER.length];
    ui.tool = 'seeds';
  }
  return false;
}
