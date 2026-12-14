// render-hud.js — top bar, turn-order strip and the side panel:
// objective, water gauge, unit card, ability buttons, damage preview
// and the battle log. Everything the judge must read is on screen.

import { activeUnit, tileAt, unitAt, isFlooded } from './state.js';
import { previewDamage, adjacentGate, defenseOf } from './rules.js';
import { ABILITY_BY_ID } from './data-abilities.js';
import { DISTRICTS } from './data-maps.js';
import { drawSilhouette } from './render-board.js';

export const PANEL = { x: 900, y: 118, w: 364, h: 586 };

function box(ctx, x, y, w, h, fill, stroke) {
  ctx.fillStyle = fill; ctx.strokeStyle = stroke; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill(); ctx.stroke();
}
function text(ctx, s, x, y, size, color, bold = false, align = 'left') {
  ctx.fillStyle = color;
  ctx.font = (bold ? 'bold ' : '') + size + 'px sans-serif';
  ctx.textAlign = align;
  ctx.fillText(s, x, y);
}
function wrap(ctx, s, x, y, maxW, size, color, lh = 16) {
  ctx.font = size + 'px sans-serif'; ctx.fillStyle = color; ctx.textAlign = 'left';
  const words = s.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + w).width > maxW && line) {
      ctx.fillText(line, x, yy); yy += lh; line = '';
    }
    line += w + ' ';
  }
  if (line) ctx.fillText(line, x, yy);
  return yy + lh;
}

export function drawTopBar(ctx, state) {
  ctx.fillStyle = '#1d4e6e'; ctx.fillRect(0, 0, 1280, 64);
  text(ctx, 'SLUICEWARD', 18, 40, 30, '#ffffff', true);
  text(ctx, 'open the floodgates, drown the low ground', 224, 40, 14, '#bfe0f2');
  const foes = state.units.filter((u) => u.alive && u.side === 'enemy').length;
  const mine = state.units.filter((u) => u.alive && u.side === 'player').length;
  text(ctx, 'Map ' + (state.map.id + 1) + '/120 · ' + state.map.name, 772, 26, 14, '#ffffff', true, 'right');
  text(ctx, DISTRICTS[state.map.district].name + ' · Round ' + state.round +
    ' · You ' + mine + ' vs Foes ' + foes, 772, 48, 13, '#bfe0f2', false, 'right');
  // Water gauge: three steps, filled to the current level.
  text(ctx, 'WATER', 790, 26, 13, '#bfe0f2', true);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < state.water ? '#2e9be6' : 'rgba(255,255,255,0.22)';
    ctx.beginPath(); ctx.roundRect(790 + i * 52, 32, 46, 20, 5); ctx.fill();
    text(ctx, 'L' + (i + 1), 813 + i * 52, 47, 13, '#ffffff', true, 'center');
  }
  text(ctx, 'gates open ' + state.gatesOpen, 1030, 47, 14, '#bfe0f2');
  box(ctx, 1146, 10, 118, 44, '#f2c94c', '#8c6a1a');
  text(ctx, 'MAPS  [M]', 1205, 38, 16, '#4a3608', true, 'center');
}

// Turn order strip: active unit first, then the queue, fastest first.
export function drawTurnOrder(ctx, state) {
  ctx.fillStyle = '#e9f2dc'; ctx.fillRect(0, 64, 1280, 46);
  text(ctx, 'TURN ORDER', 18, 93, 14, '#3a5a2e', true);
  const ids = [state.activeId, ...state.queue].filter((id) => id != null);
  ids.slice(0, 14).forEach((id, i) => {
    const u = state.units.find((v) => v.id === id);
    if (!u || !u.alive) return;
    const x = 128 + i * 56, y = 87;
    ctx.fillStyle = u.side === 'player' ? '#ffffff' : '#f6e3e3';
    ctx.strokeStyle = i === 0 ? '#f2a81a' : u.side === 'player' ? '#2e7fc2' : '#c23a3a';
    ctx.lineWidth = i === 0 ? 4 : 2;
    ctx.beginPath(); ctx.arc(x, y, i === 0 ? 19 : 15, 0, 7); ctx.fill(); ctx.stroke();
    drawSilhouette(ctx, u.shape, x, y, 9, u.color);
  });
  const unit = activeUnit(state);
  if (unit) {
    text(ctx, (unit.side === 'player' ? 'YOUR TURN: ' : 'ENEMY TURN: ') + unit.name,
      1264, 93, 16, unit.side === 'player' ? '#1d6e2e' : '#a02a2a', true, 'right');
  }
}

// Action buttons for the active player unit; input.js hit-tests these.
export function panelButtons(state) {
  const unit = activeUnit(state);
  const buttons = [];
  if (!unit || unit.side !== 'player' || state.result) return buttons;
  let y = PANEL.y + 252;
  const gate = adjacentGate(state, unit, 1);
  if (gate && !unit.acted) {
    buttons.push({ id: 'gate', label: '🌊 OPEN FLOODGATE', sub: 'water rises now — soak the low ground',
      x: PANEL.x + 12, y, w: PANEL.w - 24, h: 38, color: '#2e7fc2' });
    y += 44;
  }
  for (const abId of unit.abilities) {
    const ab = ABILITY_BY_ID[abId];
    const cd = unit.cooldowns[abId] || 0;
    buttons.push({
      id: 'ability:' + abId, label: ab.name + (cd ? '  (cd ' + cd + ')' : ''),
      sub: ab.desc, disabled: cd > 0 || unit.acted,
      x: PANEL.x + 12, y, w: PANEL.w - 24, h: 38,
      color: state.mode === 'ability:' + abId ? '#f2a81a' : '#3a9e6e',
    });
    y += 44;
  }
  buttons.push({ id: 'wait', label: 'WAIT — end this unit\'s turn  [Space]',
    sub: 'attack: click a red-ringed foe · move: click a yellow tile',
    x: PANEL.x + 12, y, w: PANEL.w - 24, h: 38, color: '#5a6a7a' });
  return buttons;
}

export function drawPanel(ctx, state) {
  const { x, y, w, h } = PANEL;
  box(ctx, x, y, w, h, '#fdfdf4', '#5a7a44');
  let cy = y + 14;
  box(ctx, x + 10, cy, w - 20, 58, '#fff3cf', '#d6a83a');
  text(ctx, 'OBJECTIVE', x + 20, cy + 20, 13, '#8c6a1a', true);
  wrap(ctx, state.map.objectiveText, x + 20, cy + 40, w - 40, 14, '#4a3608');
  cy += 68;
  const unit = activeUnit(state);
  const shown = (state.hover && unitAt(state, state.hover.x, state.hover.y)) || unit;
  if (shown) {
    box(ctx, x + 10, cy, w - 20, 150, shown.side === 'player' ? '#e6f2fb' : '#fbe6e6',
      shown.side === 'player' ? '#2e7fc2' : '#c23a3a');
    ctx.fillStyle = shown.side === 'player' ? '#fff' : '#f6e3e3';
    ctx.strokeStyle = shown.side === 'player' ? '#2e7fc2' : '#c23a3a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x + 52, cy + 48, 32, 0, 7); ctx.fill(); ctx.stroke();
    drawSilhouette(ctx, shown.shape, x + 52, cy + 48, 20, shown.color);
    text(ctx, shown.name + '  Lv' + shown.level + (shown.boss ? '  ♛ BOSS' : ''), x + 96, cy + 32, 19, '#20303c', true);
    text(ctx, (shown.side === 'player' ? 'YOUR UNIT' : 'ENEMY') +
      (shown.soaked ? ' · SOAKED -2 def' : ' · dry'), x + 96, cy + 52, 12,
      shown.soaked ? '#2e7fc2' : '#5a6a7a', true);
    // HP bar
    ctx.fillStyle = '#d8dee2'; ctx.fillRect(x + 96, cy + 60, w - 116, 14);
    ctx.fillStyle = shown.hp / shown.maxHp > 0.35 ? '#4ac25e' : '#e84a3a';
    ctx.fillRect(x + 96, cy + 60, (w - 116) * Math.max(0, shown.hp / shown.maxHp), 14);
    text(ctx, 'HP ' + shown.hp + '/' + shown.maxHp, x + 96, cy + 72, 11, '#20303c', true);
    const t = tileAt(state, shown.x, shown.y);
    text(ctx, 'ATK ' + (shown.atk + shown.buffAtk) + '   DEF ' + defenseOf(state, shown) +
      '   MOVE ' + shown.move + '   RANGE ' + shown.range + '   SPD ' + shown.spd,
      x + 20, cy + 96, 14, '#20303c', true);
    text(ctx, 'standing: elevation ' + t.elev + ' · ' + t.terrain +
      (isFlooded(state, t) ? ' · FLOODED' : ' · dry'), x + 20, cy + 116, 13,
      isFlooded(state, t) ? '#2e7fc2' : '#5a6a7a');
    text(ctx, 'abilities: ' + shown.abilities.map((id) => ABILITY_BY_ID[id].name).join(' · '),
      x + 20, cy + 132, 12, '#5a6a7a');
    text(ctx, 'gear: ' + shown.gear.join(' · '), x + 20, cy + 147, 11, '#8c6a1a', true);
    cy += 160;
  }
  // Damage preview when hovering a foe the active unit can hit.
  if (unit && unit.side === 'player' && shown && shown.side === 'enemy' && !unit.acted) {
    const p = previewDamage(state, unit, shown);
    const inRange = Math.abs(unit.x - shown.x) + Math.abs(unit.y - shown.y) <= unit.range;
    box(ctx, x + 10, y + h - 152, w - 20, 58, inRange ? '#fde8e8' : '#eef1f3', '#c23a3a');
    text(ctx, '⚔ FORECAST — ' + unit.name + ' → ' + shown.name, x + 20, y + h - 132, 13, '#7a1f1f', true);
    text(ctx, inRange
      ? p.dmg + ' dmg · ' + p.hit + '% hit · counter ' + p.counter +
        (p.kills ? ' · KILLS!' : ' · click foe to strike')
      : shown.name + ' is out of range (' + unit.range + ') — move closer',
      x + 20, y + h - 112, 15, '#7a1f1f', true);
    text(ctx, 'height ' + (p.height > 0 ? '+' : '') + p.height +
      ' · flank ' + (p.flank ? '+' + p.flank : 'none') +
      ' · soaked ' + (shown.soaked ? '-2 def' : 'no') +
      ' · foe HP ' + shown.hp + ' → ' + Math.max(0, shown.hp - p.dmg),
      x + 20, y + h - 97, 12, '#7a1f1f');
    cy += 44;
  }
  for (const b of panelButtons(state)) {
    box(ctx, b.x, b.y, b.w, b.h, b.disabled ? '#c9d1d6' : b.color, '#20303c');
    text(ctx, b.label, b.x + 14, b.y + 20, 15, '#ffffff', true);
    text(ctx, b.sub, b.x + 14, b.y + 38, 11, 'rgba(255,255,255,0.9)');
  }
  // Battle log under the buttons, controls pinned to the panel foot.
  const btns = panelButtons(state);
  const previewShown = unit && unit.side === 'player' && shown && shown.side === 'enemy' && !unit.acted;
  const logY = previewShown ? y + h - 82
    : btns.length ? btns[btns.length - 1].y + btns[btns.length - 1].h + 22 : y + 290;
  text(ctx, '🎒 ' + state.inventory.map(([n, c]) => n + ' x' + c).join(' · '),
    x + 14, y + h - 48, 12, '#8c6a1a', true);
  text(ctx, 'click yellow tile = move · red foe = attack · G = gate', x + 14, y + h - 30, 11, '#7a8a94');
  text(ctx, '1/2 = ability · Space = wait · M = campaign map', x + 14, y + h - 13, 11, '#7a8a94');
  text(ctx, 'BATTLE LOG', x + 14, logY, 12, '#5a7a44', true);
  state.log.slice(0, previewShown ? 1 : 4).forEach((line, i) => {
    wrap(ctx, '· ' + line, x + 14, logY + 18 + i * 19, w - 28, 12, '#40505c');
  });
  if (state.banner && performance.now() < state.bannerUntil) {
    ctx.fillStyle = 'rgba(29,78,110,0.88)';
    ctx.beginPath(); ctx.roundRect(270, 630, 620, 50, 12); ctx.fill();
    text(ctx, state.banner, 580, 664, 26, '#ffffff', true, 'center');
  }
}
