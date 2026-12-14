// shots.js — staged moments for the entry screenshots.
// ?shot=cover|flood|maps|victory freezes a real battle mid-play:
// units advanced, a gate about to open, water already in the low
// ground. These are the game's own states, nothing composited.

import { newBattle, tileAt, applyFlood } from './state.js';

function place(state, side, spots) {
  const units = state.units.filter((u) => u.side === side);
  spots.forEach(([x, y], i) => {
    if (units[i]) { units[i].x = x; units[i].y = y; }
  });
  return units;
}

function setTurnOrder(state, firstId) {
  const rest = state.units.filter((u) => u.alive && u.id !== firstId)
    .sort((a, b) => b.spd - a.spd).map((u) => u.id);
  state.activeId = firstId;
  state.queue = rest;
  state.selected = firstId;
  state.mode = 'move';
}

export function stageShot(shot) {
  const state = newBattle(94); // Map 95, Weirtop District, 12 foes
  const cols = state.map.cols, rows = state.map.rows;
  const mid = Math.floor(rows / 2);
  const players = place(state, 'player', [
    [3, mid - 2], [4, mid], [2, mid + 2], [3, mid + 3],
    [2, mid - 3], [5, mid - 1], [5, mid + 2], [3, mid + 1],
  ]);
  const foes = place(state, 'enemy', [
    [cols - 4, mid - 2], [cols - 3, mid], [cols - 5, mid + 1],
    [cols - 4, mid + 3], [cols - 6, mid - 1], [cols - 3, mid - 3],
    [cols - 6, mid + 3], [cols - 5, mid - 3], [cols - 4, mid + 1],
    [cols - 7, mid], [cols - 3, mid + 2],
  ]);
  state.round = 3;
  state.water = 1;
  // Some wounds already dealt, so HP bars tell a story.
  players[1].hp -= 7; players[5].hp -= 5;
  foes[0].hp -= 9; foes[2].hp -= 12; foes[4].hp -= 4;
  applyFlood(state);

  if (shot === 'cover') {
    // Mid-flood cover: one gate already open, water L2, foes soaked,
    // Sluice Runner beside the next gate with a forecast showing.
    state.water = 2;
    state.gatesOpen = 1;
    const gates = state.tiles.filter((t) => t.gate);
    if (gates[0]) { gates[0].gate = false; gates[0].terrain = 'channel'; }
    const gate = gates[1] || gates[0];
    if (gate) { players[1].x = gate.x - 1; players[1].y = gate.y; }
    foes[4].x = players[1].x; foes[4].y = players[1].y - 1;
    foes[0].boss = true; foes[0].name += ' Captain'; foes[0].level = 12;
    applyFlood(state);
    foes.forEach((f, i) => {
      if (i < 5) state.fx.push({ x: f.x, y: f.y, text: 'SOAKED', color: '#2e7fc2', until: performance.now() + 60000 });
    });
    setTurnOrder(state, players[1].id);
    state.hover = { x: foes[4].x, y: foes[4].y };
    state.log = [
      'Floodgate open — water level 2, low ground drowned!',
      'Soaked foes take -2 defense. Strike now!',
      'Danger zone shows every enemy reach.',
      'Sluice Runner at the next gate — open it too!',
    ];
  } else if (shot === 'flood') {
    state.water = 2;
    state.gatesOpen = 1;
    const gate = state.tiles.filter((t) => t.gate)[1];
    if (gate) { gate.gate = false; gate.terrain = 'channel'; }
    // Foes caught on the newly flooded low ground, pushed and soaked.
    foes.forEach((f, i) => {
      const t = tileAt(state, f.x, f.y);
      if (t && t.elev <= 1 && i < 6) {
        f.soaked = true;
        state.fx.push({ x: f.x, y: f.y, text: 'SOAKED', color: '#2e7fc2', until: performance.now() + 60000 });
      }
    });
    setTurnOrder(state, players[0].id);
    state.banner = 'FLOODGATE OPEN — WATER LEVEL 2';
    state.bannerUntil = performance.now() + 60000;
    state.log = [
      'Sluice Runner opens the floodgate! Water 1 → 2.',
      'The surge pushes Pikeman to higher ground!',
      'Ebb Witch is caught in the flood and soaked!',
      'Soaked foes take -2 defense. Strike now!',
    ];
  } else if (shot === 'maps') {
    state.screen = 'maps';
    state.unlocked = 97;
    state.mapCursor = 94;
  } else if (shot === 'victory') {
    state.water = 2;
    state.gatesOpen = 2;
    state.kills = foes.length;
    state.losses = 1;
    foes.forEach((f) => { f.alive = false; f.hp = 0; });
    players[7].alive = false; players[7].hp = 0;
    state.result = 'victory';
    state.unlocked = 96;
    applyFlood(state);
    setTurnOrder(state, players[0].id);
  }
  return state;
}
