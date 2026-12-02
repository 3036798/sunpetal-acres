// One source of truth for where everything sits on the 1280 by 800
// canvas, so the renderer and the mouse handler always agree.
import {
  BEDS_X,
  BEDS_Y,
  PLOT_W,
  PLOT_H,
  PLOT_GAP_X,
  PLOT_GAP_Y,
  COLS,
} from './config.js';

export const SIDEBAR_X = 856;
export const SIDEBAR_W = 388;
export const MESSAGE_Y = 748;

export function plotRect(col, row) {
  return {
    x: BEDS_X + col * (PLOT_W + PLOT_GAP_X),
    y: BEDS_Y + row * (PLOT_H + PLOT_GAP_Y),
    w: PLOT_W,
    h: PLOT_H,
  };
}

export function plotAtPoint(x, y) {
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const r = plotRect(col, row);
      if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return { col, row };
    }
  }
  return null;
}

export function seedCardRect(index) {
  return { x: SIDEBAR_X, y: 306 + index * 72, w: SIDEBAR_W, h: 64 };
}

export function buyRect(index) {
  return { x: SIDEBAR_X + SIDEBAR_W - 92, y: 306 + index * 72 + 32, w: 84, h: 26 };
}

export function endDayRect() {
  return { x: SIDEBAR_X, y: 668, w: SIDEBAR_W, h: 48 };
}

export function pointIn(rect, x, y) {
  return x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
}
