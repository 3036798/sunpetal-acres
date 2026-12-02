// The screenshot scenes behind ?shot=start|play|harvest|end. Each one
// plays the real rules forward from a fresh garden with a fixed script,
// so the frame is what a real game looks like and the same seed always
// gives the same frame.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, actOnPlot, createGarden, endDay, harvestPlot, isRipe, waterPlot } from './garden.js';
import { CROP_ORDER, STAMINA_MAX, WATER_MAX } from './config.js';

function plant(garden, col, row, kind) {
  garden.selected = kind;
  actOnPlot(garden, col, row);
}

function water(garden, col, row) {
  const plot = garden.plots[row * 5 + col];
  if (plot.crop && !isRipe(plot) && plot.moisture < 2) waterPlot(garden, col, row);
}

function harvestIfRipe(garden, col, row) {
  const plot = garden.plots[row * 5 + col];
  if (plot.crop && isRipe(plot)) harvestPlot(garden, col, row);
}

// Day one: a few beds planted and watered, the rest empty and waiting.
function stageStart(garden) {
  plant(garden, 0, 0, 'snappea');
  plant(garden, 1, 0, 'sunmelon');
  plant(garden, 2, 0, 'moonberry');
  plant(garden, 0, 1, 'snappea');
  plant(garden, 3, 1, 'sunmelon');
  water(garden, 0, 0);
  water(garden, 1, 0);
  water(garden, 2, 0);
  garden.water = WATER_MAX;
  garden.stamina = STAMINA_MAX;
  garden.message = 'Day 1: Spring Sprout. Plant your first seeds!';
  return { screen: SCREEN_TITLE };
}

// Mid-season, day 4: crops at every stage, some ripe, the can in hand.
function stagePlay(garden) {
  garden.screen = SCREEN_PLAY;
  plant(garden, 0, 0, 'snappea');
  plant(garden, 1, 0, 'snappea');
  plant(garden, 2, 0, 'sunmelon');
  plant(garden, 3, 0, 'moonberry');
  plant(garden, 4, 0, 'sunmelon');
  plant(garden, 0, 1, 'moonberry');
  plant(garden, 1, 1, 'snappea');
  plant(garden, 2, 1, 'sunmelon');
  plant(garden, 0, 2, 'snappea');
  plant(garden, 1, 2, 'moonberry');
  for (let col = 0; col < 5; col += 1) water(garden, col, 0);
  water(garden, 0, 1);
  water(garden, 1, 1);
  endDay(garden);
  plant(garden, 2, 2, 'snappea');
  plant(garden, 3, 2, 'sunmelon');
  water(garden, 2, 1);
  water(garden, 0, 2);
  water(garden, 1, 2);
  endDay(garden);
  plant(garden, 4, 1, 'moonberry');
  plant(garden, 3, 3, 'snappea');
  water(garden, 2, 0);
  water(garden, 3, 0);
  water(garden, 4, 0);
  water(garden, 2, 2);
  water(garden, 3, 2);
  endDay(garden);
  harvestIfRipe(garden, 0, 0);
  harvestIfRipe(garden, 1, 0);
  garden.message = 'Day 4: Summer Sun. Sunmelons pay a season bonus today!';
  return { screen: SCREEN_PLAY };
}

// Late season, day 6: beds heavy with ripe crops ready to harvest.
function stageHarvest(garden) {
  stagePlay(garden);
  plant(garden, 0, 3, 'snappea');
  plant(garden, 1, 3, 'snappea');
  water(garden, 0, 1);
  water(garden, 1, 1);
  water(garden, 4, 1);
  water(garden, 0, 3);
  water(garden, 1, 3);
  endDay(garden);
  plant(garden, 2, 3, 'sunmelon');
  water(garden, 2, 3);
  endDay(garden);
  harvestIfRipe(garden, 0, 0);
  harvestIfRipe(garden, 1, 0);
  harvestIfRipe(garden, 0, 1);
  garden.message = 'Day 6: Autumn Gold. Moonberries pay a season bonus today!';
  return { screen: SCREEN_PLAY };
}

// The season ends: one last watering push ripens the sunmelons, then
// the final score, grade and harvest go on screen.
function stageEnd(garden) {
  stageHarvest(garden);
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 5; col += 1) water(garden, col, row);
  }
  endDay(garden);
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 5; col += 1) harvestIfRipe(garden, col, row);
  }
  endDay(garden);
  return { screen: SCREEN_OVER };
}

export function stageShot(name, seed) {
  const garden = createGarden(seed);
  if (name === 'play') return { garden, ...stagePlay(garden) };
  if (name === 'harvest') return { garden, ...stageHarvest(garden) };
  if (name === 'end') return { garden, ...stageEnd(garden) };
  const staged = stageStart(garden);
  return { garden, ...staged };
}

export { CROP_ORDER };
