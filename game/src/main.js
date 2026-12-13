// main.js — SLUICEWARD entry point: canvas, game loop, enemy turns.
// Turn-based tactics on a flooding grid: open the floodgates and
// drown the low ground before the water takes your own bank.

import { newBattle, activeUnit } from './state.js';
import { enemyAct, endActiveTurn, checkResult } from './rules.js';
import { drawBoard, pixelToTile } from './render-board.js';
import { drawTopBar, drawTurnOrder, drawPanel } from './render-hud.js';
import { drawMapSelect, drawResult } from './render-screens.js';
import { handleClick, handleKey } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

let state = shot ? stageShot(shot) : newBattle(0);
let enemyTimer = 0;

const api = {
  startMap(id) {
    const unlocked = state.unlocked;
    state = newBattle(id);
    state.unlocked = Math.max(unlocked, state.unlocked);
    state.mapCursor = id;
  },
  toMaps() {
    state.screen = 'maps';
    state.mapCursor = state.map.id;
  },
};

function toCanvas(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * canvas.width / rect.width,
    y: (event.clientY - rect.top) * canvas.height / rect.height,
  };
}

canvas.addEventListener('click', (event) => {
  if (shot) return;
  const p = toCanvas(event);
  handleClick(state, p.x, p.y, api);
});
canvas.addEventListener('mousemove', (event) => {
  if (shot) return;
  const p = toCanvas(event);
  state.hover = state.screen === 'battle' ? pixelToTile(state, p.x, p.y) : null;
});
window.addEventListener('keydown', (event) => {
  if (shot) return;
  if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
    event.preventDefault();
  }
  handleKey(state, event.key, api);
});

function frame(now) {
  // Enemy turns resolve one at a time so the player can follow.
  if (!shot && state.screen === 'battle' && !state.result) {
    const unit = activeUnit(state);
    if (unit && unit.side === 'enemy' && now > enemyTimer) {
      enemyAct(state, unit);
      checkResult(state);
      if (!state.result) endActiveTurn(state);
      enemyTimer = now + 750;
    }
  }
  ctx.save();
  if (state.shake > 0) {
    ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    state.shake *= 0.85;
    if (state.shake < 0.3) state.shake = 0;
  }
  if (state.screen === 'maps') {
    drawMapSelect(ctx, state);
  } else {
    ctx.fillStyle = '#dcebc8';
    ctx.fillRect(0, 0, 1280, 720);
    drawTopBar(ctx, state);
    drawTurnOrder(ctx, state);
    drawBoard(ctx, state, now);
    drawPanel(ctx, state);
    if (state.result) drawResult(ctx, state);
  }
  ctx.restore();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
