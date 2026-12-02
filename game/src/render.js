// Harvest Hollow — every pixel the player sees, drawn on one canvas.
// The layout is fixed at 1280x720; input.js hit-tests against the same rects
// this file exports, so a click always lands where the drawing says it does.

import {
  CROP_ORDER, CROPS, FIELD, FONT, GOAL_COINS, GRID, PALETTE, SEASONS, TOOLS,
} from './config.js';
import { isReady, seasonToday, stageOf, TOTAL_DAYS, weatherToday } from './world.js';

/** Geometry every other module shares: tools, shop, basket, End Day button. */
export function layout() {
  const tools = TOOLS.map((tool, i) => ({
    ...tool, x: 16, y: 96 + i * 76, w: 184, h: 64,
  }));
  const shop = CROP_ORDER.map((type, i) => ({
    type, x: 218 + i * 150, y: 654, w: 138, h: 52,
  }));
  return {
    tools,
    shop,
    endDay: { x: 1060, y: 654, w: 204, h: 52 },
    mute: { x: 1232, y: 12, w: 36, h: 36 },
    pond: { x: 1072, y: 96, w: 192, h: 110 },
    plots: gridPlots(),
  };
}

export function gridPlots() {
  const plots = [];
  for (let row = 0; row < GRID.rows; row += 1) {
    for (let col = 0; col < GRID.cols; col += 1) {
      plots.push({
        x: GRID.x + col * (GRID.w + GRID.gap),
        y: GRID.y + row * (GRID.h + GRID.gap),
        w: GRID.w,
        h: GRID.h,
      });
    }
  }
  return plots;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'left', weight = '') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.32, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** One crop at one growth stage, centred on (cx, groundY). */
export function drawCrop(ctx, type, stage, cx, groundY) {
  const crop = CROPS[type];
  ctx.save();
  ctx.translate(cx, groundY);
  if (stage === 0) {
    ctx.fillStyle = crop.dark;
    for (const [dx, dy] of [[-14, -4], [0, -8], [14, -4]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }
  const s = stage === 1 ? 0.55 : stage === 2 ? 0.8 : 1;
  ctx.scale(s, s);
  if (type === 'lettuce') {
    ctx.fillStyle = crop.leaf;
    for (const angle of [-0.9, -0.45, 0, 0.45, 0.9]) leaf(ctx, 0, -8, 34, angle, crop.leaf);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(0, -16, stage >= 4 ? 20 : 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.dark;
    ctx.beginPath();
    ctx.arc(0, -18, stage >= 4 ? 13 : 8, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 'tomato') {
    ctx.strokeStyle = crop.dark;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-8, -26, 2, -44);
    ctx.stroke();
    leaf(ctx, -4, -20, 26, -0.7, crop.leaf);
    leaf(ctx, 4, -32, 26, 0.7, crop.leaf);
    leaf(ctx, 0, -44, 22, 0, crop.leaf);
    if (stage >= 3) {
      ctx.fillStyle = stage >= 4 ? crop.fruit : '#e8a0a0';
      for (const [dx, dy, r] of [[-12, -14, 7], [12, -20, 7], [0, -34, 8]]) {
        ctx.beginPath();
        ctx.arc(dx, dy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (type === 'pumpkin') {
    leaf(ctx, -16, -8, 34, -0.8, crop.leaf);
    leaf(ctx, 16, -8, 34, 0.8, crop.leaf);
    leaf(ctx, 0, -16, 36, 0, crop.leaf);
    ctx.fillStyle = stage >= 4 ? crop.fruit : '#f5c078';
    ctx.beginPath();
    ctx.ellipse(0, -12, stage >= 4 ? 26 : 15, stage >= 4 ? 20 : 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d97a12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -30);
    ctx.quadraticCurveTo(2, -38, 6, -40);
    ctx.stroke();
  } else {
    // sunflower: tall stem, big golden head when ripe
    ctx.strokeStyle = crop.dark;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -52);
    ctx.stroke();
    leaf(ctx, -2, -22, 24, -0.8, crop.leaf);
    leaf(ctx, 2, -34, 24, 0.8, crop.leaf);
    const headR = stage >= 4 ? 20 : stage === 3 ? 13 : 8;
    ctx.fillStyle = stage >= 4 ? crop.fruit : '#e8d27a';
    ctx.beginPath();
    ctx.arc(0, -58, headR, 0, Math.PI * 2);
    ctx.fill();
    if (stage >= 4) {
      ctx.fillStyle = '#7a4a12';
      ctx.beginPath();
      ctx.arc(0, -58, 11, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** A small round icon of a crop: its fruit colour with a leaf on top. */
function drawCropIcon(ctx, type, x, y) {
  const crop = CROPS[type];
  ctx.fillStyle = crop.leaf;
  ctx.beginPath();
  ctx.ellipse(x - 5, y - 6, 6, 3.5, -0.6, 0, Math.PI * 2);
  ctx.ellipse(x + 5, y - 6, 6, 3.5, 0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = crop.fruit;
  ctx.beginPath();
  ctx.arc(x, y + 2, 8, 0, Math.PI * 2);
  ctx.fill();
}

function drawWeed(ctx, cx, groundY) {
  ctx.save();
  ctx.translate(cx, groundY);
  ctx.strokeStyle = '#5d7d2e';
  ctx.lineWidth = 3;
  for (const angle of [-0.6, -0.2, 0.2, 0.6]) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(angle * 22, -18, angle * 34, -30);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCan(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#2e8b8b';
  roundRect(ctx, -26, -22, 44, 34, 8);
  ctx.fill();
  ctx.fillStyle = '#26707a';
  ctx.beginPath();
  ctx.moveTo(18, -14);
  ctx.lineTo(44, -30);
  ctx.lineTo(48, -22);
  ctx.lineTo(20, -4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#26707a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(-28, -6, 12, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(46, -28, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWeatherIcon(ctx, id, x, y) {
  if (id === 'sunny') {
    ctx.fillStyle = '#ffcf3d';
    ctx.beginPath();
    ctx.arc(x, y, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffcf3d';
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 15, y + Math.sin(a) * 15);
      ctx.lineTo(x + Math.cos(a) * 20, y + Math.sin(a) * 20);
      ctx.stroke();
    }
  } else if (id === 'rain') {
    ctx.fillStyle = '#e8eef2';
    ctx.beginPath();
    ctx.arc(x - 6, y - 2, 8, 0, Math.PI * 2);
    ctx.arc(x + 6, y - 2, 8, 0, Math.PI * 2);
    ctx.arc(x, y - 8, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4aa8dd';
    ctx.lineWidth = 2;
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.moveTo(x + dx, y + 8);
      ctx.lineTo(x + dx - 2, y + 14);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#dfe6ea';
    ctx.beginPath();
    ctx.arc(x - 7, y, 9, 0, Math.PI * 2);
    ctx.arc(x + 7, y, 9, 0, Math.PI * 2);
    ctx.arc(x, y - 7, 10, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The whole frame: sky, garden, panels, overlays. `ui` carries the tool,
 *  the selected seed, the mouse, hovered plot and particle bursts. */
export function draw(ctx, world, ui) {
  const W = FIELD.width;
  const H = FIELD.height;
  // Sky and grass.
  const sky = ctx.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, PALETTE.sky);
  sky.addColorStop(1, '#dff3d8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, 84, W, H - 84);
  ctx.fillStyle = PALETTE.grassDark;
  for (let x = 0; x < W; x += 64) {
    ctx.beginPath();
    ctx.ellipse(x + 20, 700, 30, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Fence along the back of the garden.
  ctx.fillStyle = '#a9805a';
  for (let x = 210; x < 1060; x += 46) ctx.fillRect(x, 74, 8, 18);
  ctx.fillRect(206, 78, 856, 6);

  drawTopBar(ctx, world);
  drawTools(ctx, world, ui);
  drawRightPanel(ctx, world);
  drawBeds(ctx, world, ui);
  drawBottomBar(ctx, world, ui);
  drawFx(ctx, ui);

  // Watering can follows the mouse while the can is the tool in hand.
  if (ui.tool === 'water' && ui.mouse && ui.screen === 'play') {
    drawCan(ctx, ui.mouse.x, ui.mouse.y - 6, 0.9);
  }
  if (ui.screen === 'title') drawTitle(ctx, world);
  if (ui.screen === 'over') drawOver(ctx, world);
}

function drawTopBar(ctx, world) {
  const W = FIELD.width;
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, 0, W, 64);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, 64, W, 3);
  text(ctx, '🌻 HARVEST HOLLOW', 16, 40, 26, PALETTE.text, 'left', 'bold');
  // Coins.
  ctx.fillStyle = '#fff3c4';
  roundRect(ctx, 440, 12, 150, 40, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, '🪙', 454, 42, 20, PALETTE.text);
  text(ctx, `${world.coins} coins`, 482, 42, 20, PALETTE.text, 'left', 'bold');
  // Season calendar: one cell per day of the year, coloured by season.
  const season = seasonToday(world);
  text(ctx, `${season.name} · Day ${Math.min(world.day, TOTAL_DAYS)} / ${TOTAL_DAYS}`, 618, 26, 15, PALETTE.text, 'left', 'bold');
  text(ctx, season.blurb, 618, 46, 12, PALETTE.muted);
  const cellW = 12;
  const x0 = 846;
  for (let day = 1; day <= TOTAL_DAYS; day += 1) {
    const s = Math.floor((day - 1) / 7);
    const colors = ['#a8e063', '#ffd94d', '#f08c1e', '#9fc6e8'];
    ctx.fillStyle = day < world.day ? '#cfc4ae' : colors[s];
    ctx.fillRect(x0 + (day - 1) * (cellW + 2), 12, cellW, 20);
    if (day === world.day) {
      ctx.strokeStyle = PALETTE.danger;
      ctx.lineWidth = 2;
      ctx.strokeRect(x0 + (day - 1) * (cellW + 2) - 1, 11, cellW + 2, 22);
    }
  }
  text(ctx, 'Spring', x0, 46, 10, PALETTE.muted);
  text(ctx, 'Summer', x0 + 7 * 14, 46, 10, PALETTE.muted);
  text(ctx, 'Autumn', x0 + 14 * 14, 46, 10, PALETTE.muted);
  text(ctx, 'Winter', x0 + 21 * 14, 46, 10, PALETTE.muted);
  drawWeatherIcon(ctx, weatherToday(world), 1262, 28);
}

function drawTools(ctx, world, ui) {
  const { tools } = layout();
  text(ctx, 'TOOLS', 16, 88, 13, PALETTE.text, 'left', 'bold');
  for (const tool of tools) {
    const selected = ui.tool === tool.id;
    ctx.fillStyle = selected ? '#ffe9b0' : PALETTE.panel;
    roundRect(ctx, tool.x, tool.y, tool.w, tool.h, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.accent : PALETTE.panelEdge;
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    const icon = { seeds: '🌱', water: '🚿', harvest: '🧺', hoe: '⛏️' }[tool.id];
    text(ctx, icon, tool.x + 14, tool.y + 42, 26, PALETTE.text);
    text(ctx, tool.name, tool.x + 50, tool.y + 28, 15, PALETTE.text, 'left', 'bold');
    text(ctx, `${tool.hint}  [${tool.key}]`, tool.x + 50, tool.y + 48, 11, PALETTE.muted);
  }
  // Selected seed, shown under the tools when the seed tool is in hand.
  text(ctx, 'SEED IN HAND', 16, 420, 13, PALETTE.text, 'left', 'bold');
  const crop = CROPS[ui.seed];
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, 16, 430, 184, 64, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  drawCrop(ctx, ui.seed, 3, 48, 478);
  text(ctx, crop.name, 78, 458, 16, PALETTE.text, 'left', 'bold');
  text(ctx, `${crop.days} days · sells ${crop.sell}c`, 78, 480, 12, PALETTE.muted);
  text(ctx, 'Click a seed in the shop', 16, 516, 12, PALETTE.muted);
  text(ctx, 'to change what you plant.', 16, 534, 12, PALETTE.muted);
}

function drawRightPanel(ctx, world) {
  const { pond } = layout();
  // The pond the can refills from.
  ctx.fillStyle = '#7cc7e8';
  roundRect(ctx, pond.x, pond.y, pond.w, pond.h, 40);
  ctx.fill();
  ctx.fillStyle = '#a5dcf2';
  ctx.beginPath();
  ctx.ellipse(pond.x + 60, pond.y + 34, 46, 10, 0, 0, Math.PI * 2);
  ctx.ellipse(pond.x + 130, pond.y + 70, 56, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, '💧 the pond', pond.x + 96, pond.y + 96, 13, '#1d5a78', 'center', 'bold');
  // Season boost + goal.
  const y = 226;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, 1072, y, 192, 150, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  const season = seasonToday(world);
  text(ctx, `${season.name} boost`, 1088, y + 26, 14, PALETTE.text, 'left', 'bold');
  ctx.save();
  ctx.translate(1108, y + 96);
  ctx.scale(0.6, 0.6);
  ctx.translate(-1108, -(y + 96));
  drawCrop(ctx, season.boost, 4, 1108, y + 96);
  ctx.restore();
  text(ctx, CROPS[season.boost].name, 1144, y + 52, 15, PALETTE.text, 'left', 'bold');
  text(ctx, 'grows ×1.5 faster', 1144, y + 72, 12, PALETTE.muted);
  text(ctx, '+1 yield on harvest', 1144, y + 90, 12, PALETTE.muted);
  text(ctx, `Goal: ${GOAL_COINS} coins`, 1088, y + 122, 14, PALETTE.text, 'left', 'bold');
  const frac = Math.min(1, world.coins / GOAL_COINS);
  ctx.fillStyle = '#e8dcc2';
  roundRect(ctx, 1088, y + 130, 160, 10, 5);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  roundRect(ctx, 1088, y + 130, 160 * frac, 10, 5);
  ctx.fill();
  // Harvest tally.
  const y2 = 392;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, 1072, y2, 192, 176, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.stroke();
  text(ctx, 'HARVEST BASKET', 1088, y2 + 26, 13, PALETTE.text, 'left', 'bold');
  let row = 0;
  for (const type of CROP_ORDER) {
    const yy = y2 + 54 + row * 30;
    drawCropIcon(ctx, type, 1104, yy);
    text(ctx, `${CROPS[type].name}: ${world.basket[type]}`, 1124, yy + 5, 14, PALETTE.text);
    row += 1;
  }
  text(ctx, `Earned all year: ${world.earned}c`, 1088, y2 + 168, 12, PALETTE.muted);
}

function drawBeds(ctx, world, ui) {
  const plots = gridPlots();
  world.plots.forEach((plot, index) => {
    const r = plots[index];
    const hovered = ui.hover === index && ui.screen === 'play';
    ctx.fillStyle = hovered ? '#a06a3e' : PALETTE.bed;
    roundRect(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 12);
    ctx.fill();
    ctx.fillStyle = plot.crop && plot.crop.watered ? PALETTE.soilWet : PALETTE.soil;
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    // Furrows.
    ctx.strokeStyle = PALETTE.soilDark;
    ctx.lineWidth = 2;
    for (let fy = r.y + 26; fy < r.y + r.h; fy += 26) {
      ctx.beginPath();
      ctx.moveTo(r.x + 10, fy);
      ctx.lineTo(r.x + r.w - 10, fy);
      ctx.stroke();
    }
    const cx = r.x + r.w / 2;
    const groundY = r.y + r.h - 18;
    if (plot.crop) {
      drawCrop(ctx, plot.crop.type, stageOf(plot.crop), cx, groundY);
      if (isReady(plot.crop)) {
        ctx.strokeStyle = PALETTE.gold;
        ctx.lineWidth = 3;
        roundRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 8);
        ctx.stroke();
        text(ctx, 'READY!', cx, r.y + 24, 14, '#ffe9a8', 'center', 'bold');
      } else if (plot.crop.watered) {
        text(ctx, '💧', r.x + r.w - 22, r.y + 26, 16, PALETTE.text);
      }
    } else if (plot.weed) {
      drawWeed(ctx, cx - 20, groundY);
      drawWeed(ctx, cx + 20, groundY - 6);
      text(ctx, 'WEED', cx, r.y + 24, 13, '#d8e8b0', 'center', 'bold');
    } else {
      text(ctx, 'empty bed', cx, r.y + r.h / 2, 13, '#c9a582', 'center');
    }
    if (hovered) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      roundRect(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 12);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  });
  // The message line under the beds.
  text(ctx, world.log, GRID.x, 592, 15, PALETTE.text);
  const weather = weatherToday(world);
  text(ctx, weather === 'rain' ? '🌧 Rain waters every bed today!' : weather === 'cloudy' ? '☁️ Cloudy — a calm day.' : '☀️ Sunny — beds dry out fast, keep watering!', GRID.x, 614, 13, PALETTE.muted);
}

function drawBottomBar(ctx, world, ui) {
  const { shop, endDay } = layout();
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, 636, FIELD.width, 84);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, 636, FIELD.width, 3);
  text(ctx, 'SEED SHOP — click to buy', 218, 649, 11, PALETTE.muted, 'left', 'bold');
  for (const item of shop) {
    const selected = ui.tool === 'seeds' && ui.seed === item.type;
    const crop = CROPS[item.type];
    ctx.fillStyle = selected ? '#ffe9b0' : '#fffdf4';
    roundRect(ctx, item.x, item.y, item.w, item.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.accent : PALETTE.panelEdge;
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.stroke();
    ctx.save();
    ctx.translate(item.x + 20, item.y + 44);
    ctx.scale(0.7, 0.7);
    ctx.translate(-(item.x + 20), -(item.y + 44));
    drawCrop(ctx, item.type, 2, item.x + 20, item.y + 44);
    ctx.restore();
    text(ctx, crop.name, item.x + 50, item.y + 22, 13, PALETTE.text, 'left', 'bold');
    text(ctx, `own ${world.seeds[item.type]} · ${crop.seedCost}c`, item.x + 50, item.y + 40, 11, PALETTE.muted);
  }
  // End Day button.
  ctx.fillStyle = world.over ? '#c9bda6' : PALETTE.accent;
  roundRect(ctx, endDay.x, endDay.y, endDay.w, endDay.h, 10);
  ctx.fill();
  text(ctx, world.over ? 'Year over' : '🌙  End Day  [N]', endDay.x + endDay.w / 2, endDay.y + 33, 18, '#fff8e7', 'center', 'bold');
  text(ctx, 'plants grow · weeds may sprout', 16, 668, 13, PALETTE.muted);
  text(ctx, '1–4 tools · N end day · M mute', 16, 690, 13, PALETTE.muted);
}

function drawFx(ctx, ui) {
  for (const p of ui.fx) {
    ctx.globalAlpha = Math.max(0, p.ttl / p.max);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(46, 64, 32, 0.45)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, 290, 150, 700, 380, 18);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, '🌻', 640, 240, 64, PALETTE.text, 'center');
  text(ctx, 'HARVEST HOLLOW', 640, 300, 44, PALETTE.text, 'center', 'bold');
  text(ctx, 'A tiny season garden', 640, 336, 20, PALETTE.muted, 'center');
  text(ctx, 'Plant seeds. Water the beds. Harvest before Winter ends.', 640, 386, 17, PALETTE.text, 'center');
  text(ctx, `Earn ${GOAL_COINS} coins in 28 days to win the harvest festival.`, 640, 414, 17, PALETTE.text, 'center');
  text(ctx, 'Each season boosts one crop — plant what the season rewards.', 640, 442, 15, PALETTE.muted, 'center');
  ctx.fillStyle = PALETTE.accent;
  roundRect(ctx, 520, 470, 240, 44, 10);
  ctx.fill();
  text(ctx, '▶  Start planting', 640, 499, 19, '#fff8e7', 'center', 'bold');
  if (world.best !== null && world.best !== undefined) {
    text(ctx, `Best harvest so far: ${world.best} coins`, 640, 552, 14, PALETTE.muted, 'center');
  }
}

function drawOver(ctx, world) {
  ctx.fillStyle = 'rgba(46, 64, 32, 0.5)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, 330, 150, 620, 380, 18);
  ctx.fill();
  ctx.strokeStyle = world.won ? PALETTE.gold : PALETTE.panelEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, world.won ? '🎉 HARVEST FESTIVAL!' : '🍂 The year ends', 640, 240, 36, PALETTE.text, 'center', 'bold');
  text(ctx, world.won
    ? `You earned ${world.coins} coins — the village feasts on your garden!`
    : `You earned ${world.coins} coins — ${GOAL_COINS} were needed for the festival.`, 640, 286, 17, PALETTE.text, 'center');
  text(ctx, `Planted ${world.planted} seeds · harvested ${world.harvested} crops · cleared ${world.weedsCleared} weeds`, 640, 330, 16, PALETTE.muted, 'center');
  let row = 0;
  for (const type of CROP_ORDER) {
    const x = 480 + row * 140;
    drawCrop(ctx, type, 4, x, 400);
    text(ctx, `${world.basket[type]}`, x, 428, 16, PALETTE.text, 'center', 'bold');
    row += 1;
  }
  text(ctx, 'Press R to play another year.', 640, 480, 16, PALETTE.text, 'center');
}

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';
