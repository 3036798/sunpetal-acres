// Sunpetal Acres: the loop. It draws the garden sixty times a second,
// stages a screenshot scene when the page carries ?shot=, and otherwise
// hands the player a fresh garden on the title screen.
import { CANVAS_WIDTH, CANVAS_HEIGHT, STEP } from './config.js';
import { createGarden } from './garden.js';
import { attachInput } from './input.js';
import { drawGame } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const context = canvas.getContext('2d');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || '1') || 1;

let garden;
if (shotName) {
  const staged = stageShot(shotName, seed);
  garden = staged.garden;
  garden.screen = staged.screen;
} else {
  garden = createGarden(1);
}

const getGarden = attachInput(canvas, garden, (next) => {
  garden = next;
});

function frame() {
  garden = getGarden();
  drawGame(context, garden);
  const season = garden.day <= 7 ? `Day ${garden.day} of 7` : 'Season over';
  status.textContent = `${season}. Score ${garden.score} coins. Water ${garden.water}. ${garden.message}`;
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
export { STEP };
