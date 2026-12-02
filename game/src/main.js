// Harvest Hollow — boot, the render loop, and the tiny sound effects.
// The game is turn-based, so the loop only redraws and moves particles; the
// garden itself changes when the player acts or ends the day.

import { FIELD } from './config.js';
import { createWorld } from './world.js';
import { draw, SCREEN_PLAY } from './render.js';
import { handleClick, handleKey, plotAt, stepFx } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
canvas.width = FIELD.width;
canvas.height = FIELD.height;

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || '1') || 1;
const shot = params.get('shot');

let world = createWorld(seed);
const ui = {
  screen: 'title',
  tool: 'seeds',
  seed: 'lettuce',
  mouse: null,
  hover: -1,
  fx: [],
  muted: false,
};
world.best = readBest();

// A shot stages a fixed scene from the real rules and holds it still.
if (shot) {
  ui.screen = stageShot(shot, world, ui);
  draw(ctx, world, ui);
  announce();
} else {
  requestAnimationFrame(frame);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  stepFx(ui, dt);
  draw(ctx, world, ui);
  requestAnimationFrame(frame);
}

function announce() {
  const ready = world.plots.filter((p) => p.crop && p.crop.progress >= 1).length;
  status.textContent = `Day ${world.day}. ${world.coins} coins. ${ready} bed${ready === 1 ? '' : 's'} ready to harvest. ${world.log}`;
}

function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
    y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
  };
}

canvas.addEventListener('mousemove', (event) => {
  const p = toLogical(event);
  ui.mouse = p;
  ui.hover = ui.screen === 'play' ? plotAt(p.x, p.y) : -1;
});

canvas.addEventListener('click', (event) => {
  const p = toLogical(event);
  if (handleClick(world, ui, p.x, p.y, sfx)) {
    if (world.over) saveBest();
    announce();
  }
});

window.addEventListener('keydown', (event) => {
  if (handleKey(world, ui, event.key, sfx)) {
    world = createWorld(seed);
    ui.screen = 'play';
    ui.fx = [];
  }
  announce();
});

function readBest() {
  try {
    const raw = localStorage.getItem('harvest-hollow.best-coins');
    return raw === null ? null : Number(raw);
  } catch {
    return null;
  }
}

function saveBest() {
  try {
    if (world.best === null || world.coins > world.best) {
      localStorage.setItem('harvest-hollow.best-coins', String(world.coins));
      world.best = world.coins;
    }
  } catch {
    // No storage on this host: the game plays on without it.
  }
}

// Tiny WebAudio blips, made from oscillators — no sound files, no network.
let audio = null;
function sfx(name) {
  if (ui.muted) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') void audio.resume();
    const freq = {
      click: 660, start: 523, buy: 784, deny: 160,
      seeds: 440, water: 880, harvest: 988, hoe: 330, day: 392,
    }[name] || 440;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.08, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.18);
    osc.connect(gain).connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + 0.2);
  } catch {
    // Sound is garnish: silence never blocks the game.
  }
}

export { ui, world };
