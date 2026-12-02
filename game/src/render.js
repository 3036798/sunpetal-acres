// Sunpetal Acres: everything the player sees. All art is drawn with
// canvas shapes, so the game loads nothing from anywhere.
import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  CROPS,
  CROP_ORDER,
  SEASON_DAYS,
  WATER_MAX,
  STAMINA_MAX,
  seasonOf,
} from './config.js';
import { isRipe, stageOf, SCREEN_OVER, SCREEN_TITLE } from './garden.js';
import { SIDEBAR_X, SIDEBAR_W, MESSAGE_Y, plotRect, seedCardRect, buyRect, endDayRect } from './layout.js';

const SKY = '#bfe8a8';
const GRASS = '#7ec850';
const SOIL = '#8a5a33';
const SOIL_MOIST = '#5d3a1e';
const PANEL = '#fff8e7';
const INK = '#2b2118';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, value, x, y, size, color, weight, align) {
  ctx.fillStyle = color;
  ctx.font = `${weight || 'bold'} ${size}px sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

function leaf(ctx, x, y, size, color, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, size, size * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawDrop(ctx, x, y, size, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.quadraticCurveTo(x + size * 0.8, y, x, y + size * 0.8);
  ctx.quadraticCurveTo(x - size * 0.8, y, x, y - size);
  ctx.fill();
}

function drawCan(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#3a86d8';
  roundRect(ctx, 0, 10, 64, 44, 8);
  ctx.fill();
  ctx.fillStyle = '#2f6fb0';
  ctx.beginPath();
  ctx.moveTo(64, 20);
  ctx.lineTo(96, 6);
  ctx.lineTo(100, 16);
  ctx.lineTo(66, 32);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2f6fb0';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(6, 30, 16, Math.PI * 0.6, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#9fd4ff';
  drawDrop(ctx, 108, 30, 7, '#9fd4ff');
  drawDrop(ctx, 118, 44, 5, '#9fd4ff');
  ctx.restore();
}

function drawCrop(ctx, plot, rect) {
  const cx = rect.x + rect.w / 2;
  const base = rect.y + rect.h - 18;
  if (!plot.crop) {
    if (plot.weed) {
      ctx.strokeStyle = '#1e6b2e';
      ctx.lineWidth = 3;
      for (let i = -1; i <= 1; i += 1) {
        ctx.beginPath();
        ctx.moveTo(cx + i * 18, base);
        ctx.quadraticCurveTo(cx + i * 18 + 6, base - 26, cx + i * 18 - 4, base - 38);
        ctx.stroke();
      }
      text(ctx, 'WEED', cx, rect.y + 16, 13, '#e8f5d0', 'bold', 'center');
    }
    return;
  }
  const crop = CROPS[plot.crop.kind];
  const stage = stageOf(plot);
  if (stage === 0) {
    ctx.fillStyle = '#f5e6c8';
    for (const [dx, dy] of [[-14, 0], [0, -6], [14, 0]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, base + dy, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    text(ctx, crop.name.toUpperCase(), cx, rect.y + 16, 12, '#e8f5d0', 'bold', 'center');
    return;
  }
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, base);
  ctx.lineTo(cx, base - 34 - stage * 8);
  ctx.stroke();
  leaf(ctx, cx - 14, base - 22, 14, crop.leaf, -0.5);
  leaf(ctx, cx + 14, base - 28, 14, crop.leaf, 0.5);
  if (stage >= 2) {
    leaf(ctx, cx - 20, base - 40, 16, crop.leaf, -0.9);
    leaf(ctx, cx + 20, base - 40, 16, crop.leaf, 0.9);
    leaf(ctx, cx, base - 48, 15, crop.leaf, 0);
  }
  if (stage === 3) {
    ctx.fillStyle = crop.fruit;
    for (const [dx, dy, r] of [[-18, -34, 10], [14, -44, 11], [0, -28, 9]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, base + dy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath();
      ctx.arc(cx + dx - 3, base + dy - 3, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.fruit;
    }
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.arc(cx + 52, rect.y + 20, 9, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, 'READY!', cx, rect.y + 16, 14, '#fff3b0', 'bold', 'center');
  } else {
    text(ctx, crop.name.toUpperCase(), cx, rect.y + 16, 12, '#e8f5d0', 'bold', 'center');
  }
}

function drawBeds(ctx, garden) {
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 5; col += 1) {
      const plot = garden.plots[row * 5 + col];
      const r = plotRect(col, row);
      ctx.fillStyle = plot.moisture > 0 ? SOIL_MOIST : SOIL;
      roundRect(ctx, r.x, r.y, r.w, r.h, 12);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.25)';
      ctx.lineWidth = 2;
      ctx.stroke();
      if (plot.moisture > 0) {
        text(ctx, 'MOIST', r.x + 10, r.y + r.h - 10, 11, '#9fd4ff', 'bold', 'left');
      }
      if (isRipe(plot)) {
        ctx.strokeStyle = '#ffd23f';
        ctx.lineWidth = 4;
        roundRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 10);
        ctx.stroke();
      }
      drawCrop(ctx, plot, r);
    }
  }
}

function drawHud(ctx, garden) {
  ctx.fillStyle = '#3e6b2f';
  ctx.fillRect(0, 0, CANVAS_WIDTH, 72);
  text(ctx, 'SUNPETAL ACRES', 24, 24, 24, '#fff8e7', 'bold', 'left');
  text(ctx, 'a gardening game', 24, 52, 14, '#cdebb0', 'normal', 'left');
  text(ctx, `SCORE ${garden.score}`, CANVAS_WIDTH / 2, 30, 40, '#ffd23f', 'bold', 'center');
  text(ctx, `COINS ${garden.coins}`, CANVAS_WIDTH / 2, 58, 16, '#fff8e7', 'bold', 'center');
  const season = seasonOf(Math.min(garden.day, SEASON_DAYS));
  text(ctx, `DAY ${Math.min(garden.day, SEASON_DAYS)} / ${SEASON_DAYS}`, CANVAS_WIDTH - 24, 24, 24, '#fff8e7', 'bold', 'right');
  text(ctx, season.name.toUpperCase(), CANVAS_WIDTH - 24, 52, 14, '#ffd23f', 'bold', 'right');
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(0, 72, CANVAS_WIDTH, 30);
  drawDrop(ctx, 40, 87, 8, '#6ec1ff');
  text(ctx, `WATER ${garden.water}/${WATER_MAX}`, 56, 87, 17, '#eaf6ff', 'bold', 'left');
  ctx.fillStyle = '#ff6b81';
  for (let i = 0; i < STAMINA_MAX; i += 1) {
    ctx.beginPath();
    ctx.arc(300 + i * 20, 87, i < garden.stamina ? 7 : 5, 0, Math.PI * 2);
    ctx.fillStyle = i < garden.stamina ? '#ff6b81' : '#5a4632';
    ctx.fill();
  }
  text(ctx, `ENERGY ${garden.stamina}/${STAMINA_MAX}`, 300 + STAMINA_MAX * 20 + 8, 87, 17, '#ffe3e8', 'bold', 'left');
  text(ctx, 'Click a bed: plant, water, harvest  |  1/2/3 seeds  |  SPACE end day  |  R restart', 1280 - 24, 87, 14, '#d8c9a8', 'normal', 'right');
}

function drawSidebar(ctx, garden) {
  ctx.fillStyle = PANEL;
  roundRect(ctx, SIDEBAR_X, 108, SIDEBAR_W, 180, 14);
  ctx.fill();
  text(ctx, 'WATERING CAN IN HAND', SIDEBAR_X + 18, 132, 17, INK, 'bold', 'left');
  drawCan(ctx, SIDEBAR_X + 16, 148, 1.2);
  text(ctx, `${garden.water} splashes left today`, SIDEBAR_X + 150, 176, 17, '#3a6ea8', 'bold', 'left');
  text(ctx, 'Watered soil stays moist', SIDEBAR_X + 150, 202, 14, '#6b5a44', 'normal', 'left');
  text(ctx, 'into tomorrow, so crops', SIDEBAR_X + 150, 222, 14, '#6b5a44', 'normal', 'left');
  text(ctx, 'grow for two days.', SIDEBAR_X + 150, 242, 14, '#6b5a44', 'normal', 'left');
  text(ctx, 'Water costs 1 stamina. Ripe crops', SIDEBAR_X + 18, 258, 14, '#6b5a44', 'normal', 'left');
  text(ctx, 'glow gold. Click them to harvest.', SIDEBAR_X + 18, 276, 14, '#6b5a44', 'normal', 'left');

  text(ctx, 'SEED INVENTORY', SIDEBAR_X, 300, 15, '#fff8e7', 'bold', 'left');
  for (let index = 0; index < CROP_ORDER.length; index += 1) {
    const id = CROP_ORDER[index];
    const crop = CROPS[id];
    const r = seedCardRect(index);
    const chosen = garden.selected === id;
    ctx.fillStyle = chosen ? '#ffe9a8' : PANEL;
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    if (chosen) {
      ctx.strokeStyle = '#e8a100';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(r.x + 26, r.y + 22, 11, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `${crop.name}  x${garden.seeds[id]}`, r.x + 48, r.y + 20, 19, INK, 'bold', 'left');
    text(ctx, `${crop.blurb} Sells for ${crop.sell} coins.`, r.x + 48, r.y + 46, 13, '#6b5a44', 'normal', 'left');
    const b = buyRect(index);
    ctx.fillStyle = '#3e6b2f';
    roundRect(ctx, b.x, b.y, b.w, b.h, 6);
    ctx.fill();
    text(ctx, `BUY ${crop.seedCost}c`, b.x + b.w / 2, b.y + 13, 13, '#fff8e7', 'bold', 'center');
  }

  const hy = 306 + CROP_ORDER.length * 72 + 8;
  text(ctx, 'HARVEST INVENTORY', SIDEBAR_X, hy, 15, '#fff8e7', 'bold', 'left');
  ctx.fillStyle = PANEL;
  roundRect(ctx, SIDEBAR_X, hy + 10, SIDEBAR_W, 46, 10);
  ctx.fill();
  const parts = CROP_ORDER.map((id) => `${CROPS[id].name} ${garden.harvested[id]}`);
  text(ctx, parts.join('   ·   '), SIDEBAR_X + 16, hy + 33, 17, INK, 'bold', 'left');

  const cy = hy + 72;
  text(ctx, 'SEASON CALENDAR — bonus crop under each day', SIDEBAR_X, cy, 15, '#fff8e7', 'bold', 'left');
  for (let day = 1; day <= SEASON_DAYS; day += 1) {
    const box = { x: SIDEBAR_X + (day - 1) * 56, y: cy + 10, w: 50, h: 44 };
    const current = day === Math.min(garden.day, SEASON_DAYS);
    const season = seasonOf(day);
    ctx.fillStyle = current ? '#ffd23f' : PANEL;
    roundRect(ctx, box.x, box.y, box.w, box.h, 8);
    ctx.fill();
    text(ctx, `D${day}`, box.x + 25, box.y + 14, 14, INK, 'bold', 'center');
    text(ctx, season.bonus === 'all' ? 'ALL' : season.bonus === 'snappea' ? 'PEA' : season.bonus === 'sunmelon' ? 'MELON' : 'BERRY', box.x + 25, box.y + 32, 10, '#6b5a44', 'bold', 'center');
  }

  const e = endDayRect();
  ctx.fillStyle = '#e8a100';
  roundRect(ctx, e.x, e.y, e.w, e.h, 12);
  ctx.fill();
  text(ctx, garden.over ? 'SEASON OVER' : 'END DAY  (SPACE)', e.x + e.w / 2, e.y + 24, 22, '#2b2118', 'bold', 'center');
}

function drawMessage(ctx, garden) {
  ctx.fillStyle = 'rgba(43,33,24,0.85)';
  roundRect(ctx, 24, MESSAGE_Y, 1232, 40, 10);
  ctx.fill();
  text(ctx, garden.message, 44, MESSAGE_Y + 20, 17, '#fff8e7', 'bold', 'left');
  if (garden.mouse) {
    drawCan(ctx, garden.mouse.x + 12, garden.mouse.y - 18, 0.45);
  }
}

function drawTitle(ctx, garden) {
  ctx.fillStyle = 'rgba(20,40,16,0.72)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  text(ctx, 'SUNPETAL ACRES', CANVAS_WIDTH / 2, 240, 72, '#ffd23f', 'bold', 'center');
  text(ctx, 'Plant it. Water it. Watch it grow. Sell the harvest.', CANVAS_WIDTH / 2, 300, 26, '#fff8e7', 'bold', 'center');
  text(ctx, 'Seven days, three crops, one watering can. Ripe crops glow gold.', CANVAS_WIDTH / 2, 340, 20, '#cdebb0', 'normal', 'center');
  text(ctx, 'Click a bed to plant, water or harvest. Buy seeds, mind your water.', CANVAS_WIDTH / 2, 372, 20, '#cdebb0', 'normal', 'center');
  ctx.fillStyle = '#e8a100';
  roundRect(ctx, CANVAS_WIDTH / 2 - 180, 420, 360, 64, 14);
  ctx.fill();
  text(ctx, 'CLICK TO START', CANVAS_WIDTH / 2, 453, 28, '#2b2118', 'bold', 'center');
  text(ctx, '1 / 2 / 3 pick seeds  ·  SPACE ends the day  ·  R restarts', CANVAS_WIDTH / 2, 520, 17, '#fff8e7', 'normal', 'center');
}

function drawOver(ctx, garden) {
  ctx.fillStyle = 'rgba(20,40,16,0.78)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  text(ctx, 'SEASON OVER', CANVAS_WIDTH / 2, 210, 64, '#ffd23f', 'bold', 'center');
  text(ctx, `FINAL SCORE  ${garden.score} coins`, CANVAS_WIDTH / 2, 290, 40, '#fff8e7', 'bold', 'center');
  text(ctx, `GRADE ${garden.grade}    ·    Best day: Day ${garden.bestDay} (${garden.bestDayCoins} coins)`, CANVAS_WIDTH / 2, 344, 24, '#cdebb0', 'bold', 'center');
  const parts = CROP_ORDER.map((id) => `${CROPS[id].name} ${garden.harvested[id]}`);
  text(ctx, `Harvested: ${parts.join('  ·  ')}`, CANVAS_WIDTH / 2, 392, 22, '#fff8e7', 'normal', 'center');
  ctx.fillStyle = '#e8a100';
  roundRect(ctx, CANVAS_WIDTH / 2 - 200, 440, 400, 64, 14);
  ctx.fill();
  text(ctx, 'CLICK TO PLANT AGAIN', CANVAS_WIDTH / 2, 473, 26, '#2b2118', 'bold', 'center');
}

export function drawGame(ctx, garden) {
  ctx.fillStyle = SKY;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = GRASS;
  ctx.fillRect(0, 102, CANVAS_WIDTH, 646);
  drawHud(ctx, garden);
  drawBeds(ctx, garden);
  drawSidebar(ctx, garden);
  drawMessage(ctx, garden);
  if (garden.screen === SCREEN_TITLE) drawTitle(ctx, garden);
  if (garden.screen === SCREEN_OVER) drawOver(ctx, garden);
}
