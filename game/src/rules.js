// rules.js — movement ranges, combat, floodgates and the enemy mind.
// Damage preview is honest: what the panel shows is what lands, with
// elevation, terrain, buffs and soaking all counted in the open.

import { tileAt, unitAt, isFlooded, pushLog, applyFlood, advanceTurn } from './state.js';
import { ABILITY_BY_ID } from './data-abilities.js';

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export const manhattan = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

// BFS move range; floodwater and reeds cost 2, gates and units block.
export function moveRange(state, unit) {
  const cost = new Map();
  const key = (x, y) => x + ',' + y;
  cost.set(key(unit.x, unit.y), 0);
  const frontier = [[unit.x, unit.y, 0]];
  while (frontier.length) {
    const [x, y, c] = frontier.shift();
    for (const [dx, dy] of DIRS) {
      const nx = x + dx, ny = y + dy;
      const t = tileAt(state, nx, ny);
      if (!t || t.gate) continue;
      const occ = unitAt(state, nx, ny);
      if (occ && occ.id !== unit.id) continue;
      const step = (isFlooded(state, t) || t.terrain === 'reeds') ? 2 : 1;
      const nc = c + step;
      if (nc > unit.move) continue;
      if (cost.has(key(nx, ny)) && cost.get(key(nx, ny)) <= nc) continue;
      cost.set(key(nx, ny), nc);
      frontier.push([nx, ny, nc]);
    }
  }
  cost.delete(key(unit.x, unit.y));
  return cost;
}

export function attackTargets(state, unit, range) {
  return state.units.filter((u) => u.alive && u.side !== unit.side &&
    manhattan(unit, u) >= 1 && manhattan(unit, u) <= range);
}

export function defenseOf(state, unit) {
  const t = tileAt(state, unit.x, unit.y);
  let def = unit.def + unit.buffDef;
  if (t && t.terrain === 'reeds') def += 1;
  if (t && t.terrain === 'stones') def += 2;
  if (unit.soaked) def -= 2;
  return def;
}

export function flankBonus(state, attacker, defender) {
  // A friendly unit on the far side of the defender pins it: +2 damage.
  const dx = Math.sign(defender.x - attacker.x), dy = Math.sign(defender.y - attacker.y);
  const behind = unitAt(state, defender.x + dx, defender.y + dy);
  return behind && behind.alive && behind.side === attacker.side ? 2 : 0;
}

export function previewDamage(state, attacker, defender, power = 0) {
  const at = tileAt(state, attacker.x, attacker.y);
  const dt = tileAt(state, defender.x, defender.y);
  const height = (at ? at.elev : 0) - (dt ? dt.elev : 0);
  const flank = flankBonus(state, attacker, defender);
  const dmg = Math.max(1, attacker.atk + attacker.buffAtk + power + height + flank - defenseOf(state, defender));
  const hit = Math.min(100, 85 + height * 5 + flank * 5 - (defender.soaked ? -10 : 0));
  const counter = defender.alive && manhattan(attacker, defender) <= defender.range
    ? Math.max(1, defender.atk + defender.buffAtk - height - defenseOf(state, attacker)) : 0;
  return { dmg, height, flank, hit, counter, kills: dmg >= defender.hp };
}

// Every tile some living enemy could strike next turn: the danger zone.
export function dangerTiles(state) {
  const danger = new Set();
  for (const foe of state.units) {
    if (!foe.alive || foe.side !== 'enemy') continue;
    for (const key of moveRange(state, foe).keys()) {
      const [x, y] = key.split(',').map(Number);
      for (let dx = -foe.range; dx <= foe.range; dx++) {
        for (let dy = -foe.range; dy <= foe.range; dy++) {
          if (Math.abs(dx) + Math.abs(dy) <= foe.range) danger.add((x + dx) + ',' + (y + dy));
        }
      }
    }
    for (let dx = -foe.range; dx <= foe.range; dx++) {
      for (let dy = -foe.range; dy <= foe.range; dy++) {
        if (Math.abs(dx) + Math.abs(dy) <= foe.range) danger.add((foe.x + dx) + ',' + (foe.y + dy));
      }
    }
  }
  return danger;
}

// What each enemy telegraphs it will do next: nearest warden in reach.
export function telegraphs(state) {
  const out = [];
  for (const foe of state.units) {
    if (!foe.alive || foe.side !== 'enemy') continue;
    const targets = state.units.filter((u) => u.alive && u.side === 'player')
      .sort((a, b) => manhattan(foe, a) - manhattan(foe, b));
    if (targets.length && manhattan(foe, targets[0]) <= foe.move + foe.range) {
      out.push({ foe, target: targets[0], dmg: previewDamage(state, foe, targets[0]).dmg });
    }
  }
  return out;
}

export function dealDamage(state, attacker, defender, power = 0, label = 'hits') {
  const { dmg } = previewDamage(state, attacker, defender, power);
  defender.hp -= dmg;
  state.fx.push({ x: defender.x, y: defender.y, text: '-' + dmg, color: '#c23a3a', until: performance.now() + 1100 });
  pushLog(state, attacker.name + ' ' + label + ' ' + defender.name + ' for ' + dmg + '.');
  if (defender.hp <= 0 && defender.alive) {
    defender.alive = false;
    if (defender.side === 'enemy') state.kills++; else state.losses++;
    pushLog(state, defender.name + ' is swept away!');
    state.fx.push({ x: defender.x, y: defender.y, text: 'DOWN', color: '#7a1f1f', until: performance.now() + 1400 });
  }
  return dmg;
}

export function healUnit(state, healer, target, amount) {
  const healed = Math.min(amount, target.maxHp - target.hp);
  target.hp += healed;
  state.fx.push({ x: target.x, y: target.y, text: '+' + healed, color: '#2e8c4a', until: performance.now() + 1100 });
  pushLog(state, healer.name + ' mends ' + target.name + ' for ' + healed + ' HP.');
}

// Opening a floodgate: water rises one level at once, and every unit
// caught on newly flooded ground is pushed one tile toward high
// ground and soaked (-2 defense). This is the heart of SLUICEWARD.
export function openGate(state, unit, gateTile) {
  gateTile.gate = false;
  gateTile.terrain = 'channel';
  state.gatesOpen++;
  const before = state.water;
  state.water = Math.min(3, state.water + 1);
  state.shake = 6;
  state.banner = 'FLOODGATE OPEN — WATER LEVEL ' + state.water;
  state.bannerUntil = performance.now() + 1800;
  pushLog(state, unit.name + ' opens the floodgate! Water ' + before + ' → ' + state.water + '.');
  for (const u of state.units) {
    if (!u.alive) continue;
    const t = tileAt(state, u.x, u.y);
    if (t && t.elev === before) { // newly flooded this moment
      const dirs = DIRS.map(([dx, dy]) => tileAt(state, u.x + dx, u.y + dy))
        .filter((n) => n && !n.gate && !unitAt(state, n.x, n.y))
        .sort((a, b) => b.elev - a.elev);
      if (dirs.length && dirs[0].elev > t.elev) {
        pushLog(state, 'The surge pushes ' + u.name + ' to higher ground!');
        u.x = dirs[0].x; u.y = dirs[0].y;
      } else {
        pushLog(state, u.name + ' is caught in the flood and soaked!');
      }
      state.fx.push({ x: u.x, y: u.y, text: 'SOAKED', color: '#2e7fc2', until: performance.now() + 1300 });
    }
  }
  applyFlood(state);
}

export function adjacentGate(state, unit, range = 1) {
  return state.tiles.find((t) => t.gate &&
    Math.abs(t.x - unit.x) + Math.abs(t.y - unit.y) <= range) || null;
}

export function useAbility(state, unit, abilityId, target) {
  const ab = ABILITY_BY_ID[abilityId];
  unit.cooldowns[abilityId] = ab.cd;
  if (ab.kind === 'gate') {
    const gate = adjacentGate(state, unit, ab.range);
    if (gate) openGate(state, unit, gate);
    return;
  }
  if (ab.kind === 'buff') {
    const who = target || unit;
    if (abilityId === 'highground' || abilityId === 'dryfoot') {
      who.buffAtk += ab.power;
      if (abilityId === 'dryfoot') who.move += 2;
    } else who.buffDef += ab.power;
    pushLog(state, unit.name + ' uses ' + ab.name + ' on ' + who.name + '.');
    state.fx.push({ x: who.x, y: who.y, text: ab.name.toUpperCase(), color: '#2e8c4a', until: performance.now() + 1100 });
    return;
  }
  if (!target) return;
  if (ab.kind === 'heal') { healUnit(state, unit, target, ab.power); return; }
  if (ab.kind === 'aoe') {
    pushLog(state, unit.name + ' unleashes ' + ab.name + '!');
    for (const u of state.units) {
      if (u.alive && u.side !== unit.side &&
          Math.abs(u.x - target.x) <= 1 && Math.abs(u.y - target.y) <= 1) {
        dealDamage(state, unit, u, ab.power, 'splashes');
      }
    }
    return;
  }
  if (ab.kind === 'push') {
    dealDamage(state, unit, target, ab.power - 4, 'shoves');
    const dx = Math.sign(target.x - unit.x), dy = Math.sign(target.y - unit.y);
    for (let i = 0; i < 2; i++) {
      const nx = target.x + dx, ny = target.y + dy;
      const t = tileAt(state, nx, ny);
      if (!t || t.gate || unitAt(state, nx, ny)) break;
      target.x = nx; target.y = ny;
    }
    applyFlood(state);
    return;
  }
  if (ab.kind === 'drain') {
    const dmg = dealDamage(state, unit, target, ab.power - 4, 'drains');
    healUnit(state, unit, unit, Math.ceil(dmg / 2));
    return;
  }
  dealDamage(state, unit, target, ab.power, 'strikes with ' + ab.name + ' on');
}

export function checkResult(state) {
  if (state.result) return state.result;
  const foes = state.units.filter((u) => u.alive && u.side === 'enemy');
  const mine = state.units.filter((u) => u.alive && u.side === 'player');
  const obj = state.map.objective;
  if (!mine.length) state.result = 'defeat';
  else if (obj === 'rout' && !foes.length) state.result = 'victory';
  else if (obj === 'boss' && !foes.some((u) => u.boss)) state.result = 'victory';
  else if (obj === 'survive' && state.round > 6) state.result = 'victory';
  else if (obj === 'seize') {
    const shrine = state.tiles.find((t) => t.shrine);
    if (shrine && mine.some((u) => u.x === shrine.x && u.y === shrine.y)) state.result = 'victory';
  }
  if (state.result === 'victory') {
    const next = Math.min(120, state.map.id + 2);
    if (next > state.unlocked) {
      state.unlocked = next;
      localStorage.setItem('sluiceward-unlocked', String(next));
    }
  }
  return state.result;
}

export function endActiveTurn(state) {
  checkResult(state);
  if (!state.result) advanceTurn(state);
}

// Enemy mind: climb out of floodwater, close on the nearest foe,
// open a gate when it would soak more enemies than friends, else hit.
export function enemyAct(state, unit) {
  const gate = adjacentGate(state, unit, 1);
  if (gate && state.water < 3) {
    const soakedFoes = state.units.filter((u) => u.alive && u.side === 'player' &&
      tileAt(state, u.x, u.y).elev === state.water).length;
    const soakedFriends = state.units.filter((u) => u.alive && u.side === 'enemy' &&
      tileAt(state, u.x, u.y).elev === state.water).length;
    if (soakedFoes > soakedFriends) { openGate(state, unit, gate); return; }
  }
  const foes = state.units.filter((u) => u.alive && u.side === 'player');
  if (!foes.length) return;
  const nearest = foes.sort((a, b) => manhattan(unit, a) - manhattan(unit, b))[0];
  let targets = attackTargets(state, unit, unit.range);
  if (!targets.length) {
    const range = moveRange(state, unit);
    let best = null, bestScore = Infinity;
    for (const key of range.keys()) {
      const [x, y] = key.split(',').map(Number);
      const t = tileAt(state, x, y);
      let score = Math.abs(x - nearest.x) + Math.abs(y - nearest.y);
      if (isFlooded(state, t)) score += 6;
      score -= t.elev * 0.4;
      if (score < bestScore) { bestScore = score; best = { x, y }; }
    }
    if (best) { unit.x = best.x; unit.y = best.y; applyFlood(state); }
    targets = attackTargets(state, unit, unit.range);
  }
  if (targets.length) {
    const target = targets.sort((a, b) => a.hp - b.hp)[0];
    const abId = unit.abilities.find((id) => !(unit.cooldowns[id] > 0) &&
      ABILITY_BY_ID[id].kind === 'dmg' && manhattan(unit, target) <= ABILITY_BY_ID[id].range);
    if (abId && Math.random() < 0.5) useAbility(state, unit, abId, target);
    else dealDamage(state, unit, target, 0, 'hits');
  } else {
    pushLog(state, unit.name + ' advances toward the bank.');
  }
}
