// state.js — battle state: board, units, turn order, water level.
// The board carries an elevation 0..3 per tile; water floods every
// tile below the water level, and the level rises as rounds pass and
// whenever a floodgate is opened.

import { CLASS_BY_ID } from './data-classes.js';
import { MAPS, PLAYER_SQUAD } from './data-maps.js';

export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

let nextUnitId = 1;
export function makeUnit(classId, side, x, y, boss = false) {
  const c = CLASS_BY_ID[classId];
  return {
    id: nextUnitId++, classId, side, x, y, boss,
    name: boss ? c.name + ' Captain' : c.name,
    hp: boss ? c.hp + 22 : c.hp, maxHp: boss ? c.hp + 22 : c.hp,
    atk: c.atk + (boss ? 3 : 0), def: c.def, move: c.move,
    range: c.range, spd: c.spd, shape: c.shape, color: c.color,
    abilities: c.abilities, cooldowns: {}, buffDef: 0, buffAtk: 0,
    level: boss ? 12 : 5 + (c.spd % 5),
    gear: [c.name.split(' ')[0] + ' arm +2', 'Waxed coat +1 def', 'Gate key x1'],
    moved: false, acted: false, soaked: false, alive: true,
  };
}

export function newBattle(mapId) {
  const map = MAPS[mapId];
  const rand = rng(map.seed);
  const tiles = [];
  for (let y = 0; y < map.rows; y++) {
    for (let x = 0; x < map.cols; x++) {
      // Low channel snaking through the middle, high banks at edges.
      const channel = Math.abs(y - (map.rows / 2 + Math.sin(x * 0.7 + map.seed) * 1.6));
      let elev = channel < 1.2 ? 0 : channel < 2.4 ? 1 : channel < 3.6 ? 2 : 3;
      if (rand() < 0.16) elev = Math.max(0, Math.min(3, elev + (rand() < 0.5 ? -1 : 1)));
      const terrain = elev === 0 ? 'channel' : rand() < 0.12 ? 'reeds' : rand() < 0.08 ? 'stones' : 'bank';
      tiles.push({ x, y, elev, terrain, gate: false, shrine: false });
    }
  }
  const at = (x, y) => tiles[y * map.cols + x];
  // Floodgates sit on the channel, spread across the map.
  for (let g = 0; g < map.gates; g++) {
    const gx = Math.floor((g + 1) * map.cols / (map.gates + 1));
    let best = null;
    for (let y = 0; y < map.rows; y++) {
      const t = at(gx, y);
      if (!best || t.elev < best.elev) best = t;
    }
    best.gate = true; best.terrain = 'gate'; best.elev = 0;
  }
  if (map.objective === 'seize') {
    const t = at(map.cols - 2, Math.floor(map.rows / 2));
    t.shrine = true; t.terrain = 'shrine'; t.elev = 2;
  }
  const units = [];
  PLAYER_SQUAD.forEach((classId, i) => {
    const x = i % 2, y = Math.min(map.rows - 1, 1 + Math.floor(i / 2) * 2);
    units.push(makeUnit(classId, 'player', x, y));
  });
  for (let i = 0; i < map.foes; i++) {
    const classId = map.pool[i % map.pool.length];
    const x = map.cols - 1 - (i % 3);
    const y = Math.min(map.rows - 1, Math.floor(i / 3) * 2 + (i % 2));
    units.push(makeUnit(classId, 'enemy', x, y, map.boss && i === 0));
  }
  const state = {
    screen: 'battle', map, tiles, units,
    round: 1, water: 1, gatesOpen: 0,
    queue: [], activeId: null, selected: null, mode: 'move',
    log: ['Round 1 — the water is at the low channel. Open a floodgate to drown the low ground.'],
    banner: '', bannerUntil: 0, result: null, kills: 0, losses: 0,
    cursor: { x: 0, y: 0 }, hover: null, fx: [], shake: 0,
    unlocked: Number(localStorage.getItem('sluiceward-unlocked') || 1),
    mapCursor: mapId,
    inventory: [['Gate key', 3], ['Sandbag', 5], ['Mend tonic', 4], ['Reed rope', 2]],
  };
  startRound(state);
  return state;
}

export function tileAt(state, x, y) {
  if (x < 0 || y < 0 || x >= state.map.cols || y >= state.map.rows) return null;
  return state.tiles[y * state.map.cols + x];
}

export function unitAt(state, x, y) {
  return state.units.find((u) => u.alive && u.x === x && u.y === y) || null;
}

export function isFlooded(state, tile) {
  return tile && tile.elev < state.water;
}

export function activeUnit(state) {
  return state.units.find((u) => u.id === state.activeId) || null;
}

// Turn order: every living unit, fastest first, ties to the player.
export function startRound(state) {
  state.queue = state.units.filter((u) => u.alive)
    .sort((a, b) => b.spd - a.spd || (a.side === 'player' ? -1 : 1))
    .map((u) => u.id);
  advanceTurn(state);
}

export function advanceTurn(state) {
  while (state.queue.length) {
    const id = state.queue.shift();
    const u = state.units.find((v) => v.id === id);
    if (u && u.alive) {
      state.activeId = id;
      u.moved = false; u.acted = false;
      u.buffDef = 0; u.buffAtk = 0;
      for (const k of Object.keys(u.cooldowns)) {
        if (u.cooldowns[k] > 0) u.cooldowns[k]--;
      }
      state.mode = 'move';
      state.selected = u.side === 'player' ? u.id : null;
      return u;
    }
  }
  // Round over: the water takes the next-lowest ground.
  state.round++;
  if (state.round % 2 === 0 && state.water < 3) {
    state.water++;
    pushLog(state, 'Round ' + state.round + ' — the water rises to level ' + state.water + '. Low ground floods!');
    state.banner = 'WATER RISES — LEVEL ' + state.water;
  } else {
    pushLog(state, 'Round ' + state.round + ' begins.');
    state.banner = 'ROUND ' + state.round;
  }
  state.bannerUntil = performance.now() + 1600;
  applyFlood(state);
  startRound(state);
  return activeUnit(state);
}

export function pushLog(state, text) {
  state.log.unshift(text);
  state.log = state.log.slice(0, 6);
}

// Units standing in floodwater are soaked: -2 defense until dry.
export function applyFlood(state) {
  for (const u of state.units) {
    if (!u.alive) continue;
    u.soaked = isFlooded(state, tileAt(state, u.x, u.y));
  }
}
