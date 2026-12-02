// Mouse and keyboard for Sunpetal Acres. Clicking does the smart thing
// for the plot under the cursor, and the number keys pick a seed.
import { CROP_ORDER } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, actOnPlot, buySeed, endDay, restartSeason, startSeason } from './garden.js';
import { buyRect, endDayRect, plotAtPoint, pointIn, seedCardRect } from './layout.js';

export function attachInput(canvas, garden, onChange) {
  let current = garden;

  function refresh(next) {
    current = next;
    onChange(current);
  }

  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    current.mouse = {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  });

  canvas.addEventListener('pointerleave', () => {
    current.mouse = null;
  });

  canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);
    if (current.screen === SCREEN_TITLE) {
      refresh(startSeason(current));
      return;
    }
    if (current.screen === SCREEN_OVER) {
      refresh(restartSeason(current));
      return;
    }
    if (pointIn(endDayRect(), x, y)) {
      endDay(current);
      return;
    }
    for (let index = 0; index < CROP_ORDER.length; index += 1) {
      if (pointIn(buyRect(index), x, y)) {
        buySeed(current, CROP_ORDER[index]);
        return;
      }
      if (pointIn(seedCardRect(index), x, y)) {
        current.selected = CROP_ORDER[index];
        current.message = `Selected ${CROP_ORDER[index]} seeds. Click an empty bed to plant.`;
        return;
      }
    }
    const plot = plotAtPoint(x, y);
    if (plot) actOnPlot(current, plot.col, plot.row);
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === '1' || event.key === '2' || event.key === '3') {
      current.selected = CROP_ORDER[Number(event.key) - 1];
      current.message = `Selected ${current.selected} seeds.`;
      return;
    }
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      if (current.screen === SCREEN_TITLE) refresh(startSeason(current));
      else if (current.screen === SCREEN_OVER) refresh(restartSeason(current));
      else endDay(current);
      return;
    }
    if (event.key === 'r' || event.key === 'R') {
      if (current.screen !== SCREEN_TITLE) refresh(restartSeason(current));
    }
  });

  return () => current;
}
