// Sunpetal Acres: the garden itself. Every rule lives here and nothing
// here touches the canvas, so the screenshot scenes can drive the same
// rules a player drives with the mouse.
import {
  COLS,
  ROWS,
  CROPS,
  CROP_ORDER,
  SEASON_DAYS,
  WATER_MAX,
  STAMINA_MAX,
  START_COINS,
  seasonOf,
  seasonBonus,
  gradeFor,
} from './config.js';
import { makeRandom, pickIndex } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

export function emptyPlot() {
  return { crop: null, weed: false, moisture: 0 };
}

export function createGarden(seed) {
  const garden = {
    screen: SCREEN_TITLE,
    day: 1,
    coins: START_COINS,
    score: 0,
    water: WATER_MAX,
    stamina: STAMINA_MAX,
    selected: 'snappea',
    seeds: { snappea: 5, sunmelon: 3, moonberry: 2 },
    harvested: { snappea: 0, sunmelon: 0, moonberry: 0 },
    earnedToday: 0,
    plots: [],
    message: 'Welcome to Sunpetal Acres! Plant a seed, water it, harvest it.',
    random: makeRandom(seed),
    seed,
    over: false,
    grade: '',
    bestDay: 0,
    bestDayCoins: 0,
  };
  for (let index = 0; index < COLS * ROWS; index += 1) garden.plots.push(emptyPlot());
  return garden;
}

export function plotAt(garden, col, row) {
  if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return null;
  return garden.plots[row * COLS + col];
}

export function isRipe(plot) {
  if (!plot.crop) return false;
  return plot.crop.growth >= CROPS[plot.crop.kind].days;
}

export function stageOf(plot) {
  if (!plot.crop) return 0;
  const crop = CROPS[plot.crop.kind];
  if (isRipe(plot)) return 3;
  if (plot.crop.growth >= crop.days - 1) return 2;
  if (plot.crop.growth >= 1) return 1;
  return 0;
}

// Plant the selected seed in an empty, weed-free plot.
export function plantPlot(garden, col, row) {
  const plot = plotAt(garden, col, row);
  if (!plot || plot.crop || plot.weed) return false;
  if (garden.stamina < 1) {
    garden.message = 'Out of stamina! End the day to rest.';
    return false;
  }
  if (garden.seeds[garden.selected] < 1) {
    garden.message = `No ${CROPS[garden.selected].name} seeds left. Buy more below.`;
    return false;
  }
  garden.seeds[garden.selected] -= 1;
  garden.stamina -= 1;
  plot.crop = { kind: garden.selected, growth: 0 };
  plot.moisture = 0;
  garden.message = `Planted ${CROPS[garden.selected].name}. Water it so it grows!`;
  return true;
}

// Water a planted plot. The soil stays moist into the next day, so one
// watering pays for two days of growth.
export function waterPlot(garden, col, row) {
  const plot = plotAt(garden, col, row);
  if (!plot || !plot.crop || isRipe(plot)) return false;
  if (plot.moisture >= 2) {
    garden.message = 'That soil is already soaked.';
    return false;
  }
  if (garden.water < 1) {
    garden.message = 'The watering can is empty! End the day to refill it.';
    return false;
  }
  if (garden.stamina < 1) {
    garden.message = 'Out of stamina! End the day to rest.';
    return false;
  }
  garden.water -= 1;
  garden.stamina -= 1;
  plot.moisture = 2;
  garden.message = `Watered the ${CROPS[plot.crop.kind].name}. The soil will stay moist tomorrow too.`;
  return true;
}

// Harvest a ripe crop. The season bonus rewards planting what the
// season favours.
export function harvestPlot(garden, col, row) {
  const plot = plotAt(garden, col, row);
  if (!plot || !isRipe(plot)) return false;
  const crop = CROPS[plot.crop.kind];
  const bonus = seasonBonus(garden.day, plot.crop.kind);
  const value = crop.sell + bonus;
  garden.coins += value;
  garden.score += value;
  garden.earnedToday += value;
  garden.harvested[plot.crop.kind] += 1;
  if (garden.earnedToday > garden.bestDayCoins) {
    garden.bestDayCoins = garden.earnedToday;
    garden.bestDay = garden.day;
  }
  garden.message = bonus > 0
    ? `Harvested ${crop.name} for ${value} coins, season bonus ${bonus} included!`
    : `Harvested ${crop.name} for ${value} coins!`;
  garden.plots[row * COLS + col] = emptyPlot();
  return true;
}

export function clearWeed(garden, col, row) {
  const plot = plotAt(garden, col, row);
  if (!plot || !plot.weed) return false;
  if (garden.stamina < 1) {
    garden.message = 'Out of stamina! End the day to rest.';
    return false;
  }
  garden.stamina -= 1;
  plot.weed = false;
  garden.message = 'Pulled a weed. The bed is clear to plant.';
  return true;
}

// One smart click: harvest when ripe, clear a weed, water when thirsty,
// plant when empty. The watering can is always in hand.
export function actOnPlot(garden, col, row) {
  const plot = plotAt(garden, col, row);
  if (!plot) return false;
  if (isRipe(plot)) return harvestPlot(garden, col, row);
  if (plot.weed) return clearWeed(garden, col, row);
  if (plot.crop) return waterPlot(garden, col, row);
  return plantPlot(garden, col, row);
}

export function buySeed(garden, cropId) {
  const crop = CROPS[cropId];
  if (garden.coins < crop.seedCost) {
    garden.message = `Not enough coins for ${crop.name} seeds. Harvest something first!`;
    return false;
  }
  garden.coins -= crop.seedCost;
  garden.seeds[cropId] += 1;
  garden.message = `Bought 1 ${crop.name} seed for ${crop.seedCost} coins.`;
  return true;
}

function sproutWeeds(garden) {
  const empty = [];
  for (let index = 0; index < garden.plots.length; index += 1) {
    if (!garden.plots[index].crop && !garden.plots[index].weed) empty.push(index);
  }
  const count = garden.day >= 6 ? 2 : 1;
  for (let n = 0; n < count && empty.length > 0; n += 1) {
    const slot = pickIndex(garden.random, empty.length);
    garden.plots[empty.splice(slot, 1)[0]].weed = true;
  }
}

// End the day: moist soil grows crops, the can refills, stamina returns,
// weeds sprout, and the season moves on. After day 7 the season ends.
export function endDay(garden) {
  if (garden.over) return false;
  for (const plot of garden.plots) {
    if (plot.crop && plot.moisture > 0) {
      plot.crop.growth += 1;
      plot.moisture -= 1;
    }
  }
  garden.earnedToday = 0;
  garden.day += 1;
  if (garden.day > SEASON_DAYS) {
    garden.over = true;
    garden.screen = SCREEN_OVER;
    garden.grade = gradeFor(garden.score);
    const total = CROP_ORDER.reduce((sum, id) => sum + garden.harvested[id], 0);
    garden.message = `Season over! You harvested ${total} crops for ${garden.score} coins.`;
    return true;
  }
  garden.water = WATER_MAX;
  garden.stamina = STAMINA_MAX;
  sproutWeeds(garden);
  const season = seasonOf(garden.day);
  garden.message = `Day ${garden.day}: ${season.name}. The can is full and you feel rested.`;
  return true;
}

export function startSeason(garden) {
  garden.screen = SCREEN_PLAY;
  garden.message = 'Day 1: Spring Sprout. Plant your first seeds!';
}

export function restartSeason(garden) {
  const fresh = createGarden(garden.seed);
  fresh.screen = SCREEN_PLAY;
  fresh.message = 'A fresh season! Plant your first seeds.';
  return fresh;
}
