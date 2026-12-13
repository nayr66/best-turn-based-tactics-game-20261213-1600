// input.js — mouse and keyboard: click yellow tiles to move, red-ringed
// foes to attack, panel buttons for abilities and floodgates; arrows
// and Enter drive the campaign map, Space waits, M opens the map.

import { activeUnit, unitAt, tileAt, pushLog } from './state.js';
import { moveRange, attackTargets, dealDamage, openGate, adjacentGate,
  useAbility, endActiveTurn, manhattan } from './rules.js';
import { ABILITY_BY_ID } from './data-abilities.js';
import { pixelToTile } from './render-board.js';
import { panelButtons } from './render-hud.js';
import { mapCellAt } from './render-screens.js';

export function handleClick(state, px, py, api) {
  if (state.screen === 'maps') {
    const id = mapCellAt(px, py);
    if (id != null) {
      state.mapCursor = id;
      if (id < state.unlocked) api.startMap(id);
    }
    if (px > 906 && px < 1248 && py > 324 && py < 358 && state.mapCursor < state.unlocked) {
      api.startMap(state.mapCursor);
    }
    return;
  }
  if (px > 1146 && px < 1264 && py > 10 && py < 54) { api.toMaps(); return; }
  if (state.result) return;
  const unit = activeUnit(state);
  if (!unit || unit.side !== 'player') return;
  for (const b of panelButtons(state)) {
    if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) {
      if (b.disabled) return;
      pressButton(state, unit, b.id);
      return;
    }
  }
  const tile = pixelToTile(state, px, py);
  if (!tile) return;
  const target = unitAt(state, tile.x, tile.y);
  if (state.mode.startsWith('ability:')) {
    const ab = ABILITY_BY_ID[state.mode.slice(8)];
    const wantFoe = ['dmg', 'aoe', 'push', 'drain'].includes(ab.kind);
    if (target && manhattan(unit, target) <= ab.range &&
        (wantFoe ? target.side === 'enemy' : target.side === 'player')) {
      useAbility(state, unit, ab.id, target);
      unit.acted = true;
      state.mode = 'move';
      endActiveTurn(state);
    } else if (ab.kind === 'aoe' && manhattan(unit, tile) <= ab.range) {
      useAbility(state, unit, ab.id, { x: tile.x, y: tile.y, side: 'enemy' });
      unit.acted = true;
      state.mode = 'move';
      endActiveTurn(state);
    }
    return;
  }
  // Attack a foe in range.
  if (target && target.side === 'enemy' && !unit.acted &&
      attackTargets(state, unit, unit.range).includes(target)) {
    dealDamage(state, unit, target, 0, 'hits');
    unit.acted = true;
    endActiveTurn(state);
    return;
  }
  // Open a gate by clicking it while adjacent.
  const t = tileAt(state, tile.x, tile.y);
  if (t && t.gate && !unit.acted && manhattan(unit, t) <= 1) {
    openGate(state, unit, t);
    unit.acted = true;
    endActiveTurn(state);
    return;
  }
  // Move along the blue range.
  if (!unit.moved && moveRange(state, unit).has(tile.x + ',' + tile.y)) {
    unit.x = tile.x; unit.y = tile.y;
    unit.moved = true;
    unit.soaked = t.elev < state.water;
    pushLog(state, unit.name + ' moves to elevation ' + t.elev + (unit.soaked ? ' — in the flood!' : '.'));
  }
}

function pressButton(state, unit, id) {
  if (id === 'wait') { endActiveTurn(state); return; }
  if (id === 'gate') {
    const gate = adjacentGate(state, unit, 1);
    if (gate) { openGate(state, unit, gate); unit.acted = true; endActiveTurn(state); }
    return;
  }
  if (id.startsWith('ability:')) {
    const ab = ABILITY_BY_ID[id.slice(8)];
    if (ab.kind === 'gate' || ab.range === 0) {
      useAbility(state, unit, ab.id, unit);
      unit.acted = true;
      endActiveTurn(state);
    } else {
      state.mode = state.mode === id ? 'move' : id;
      pushLog(state, unit.name + ' readies ' + ab.name + ' — click a target in range ' + ab.range + '.');
    }
  }
}

export function handleKey(state, key, api) {
  if (key === 'm' || key === 'M') {
    if (state.screen === 'battle') api.toMaps();
    else state.screen = 'battle';
    return;
  }
  if (state.screen === 'maps') {
    const c = state.mapCursor;
    if (key === 'ArrowRight') state.mapCursor = Math.min(119, c + 1);
    if (key === 'ArrowLeft') state.mapCursor = Math.max(0, c - 1);
    if (key === 'ArrowDown') state.mapCursor = Math.min(119, c + 10);
    if (key === 'ArrowUp') state.mapCursor = Math.max(0, c - 10);
    if (key === 'Enter' && state.mapCursor < state.unlocked) api.startMap(state.mapCursor);
    return;
  }
  if (state.result) {
    if (key === 'Enter') {
      api.startMap(state.result === 'victory'
        ? Math.min(119, state.map.id + 1) : state.map.id);
    }
    return;
  }
  const unit = activeUnit(state);
  if (!unit || unit.side !== 'player') return;
  if (key === ' ') { endActiveTurn(state); return; }
  if (key === 'g' || key === 'G') { pressButton(state, unit, 'gate'); return; }
  if (key === '1' || key === '2') {
    pressButton(state, unit, 'ability:' + unit.abilities[Number(key) - 1]);
    return;
  }
  // Arrow keys step the active unit one tile (counts as its move).
  const dirs = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  if (dirs[key] && !unit.moved) {
    const nx = unit.x + dirs[key][0], ny = unit.y + dirs[key][1];
    if (moveRange(state, unit).has(nx + ',' + ny)) {
      unit.x = nx; unit.y = ny; unit.moved = true;
      unit.soaked = tileAt(state, nx, ny).elev < state.water;
    }
  }
}
