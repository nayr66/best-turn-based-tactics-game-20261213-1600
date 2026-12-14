// render-screens.js — the campaign map (120 maps in 12 districts),
// the unit-class roster, and the victory / defeat ending screens.

import { MAPS, DISTRICTS } from './data-maps.js';
import { CLASSES } from './data-classes.js';
import { ABILITIES } from './data-abilities.js';
import { drawSilhouette } from './render-board.js';

function text(ctx, s, x, y, size, color, bold = false, align = 'left') {
  ctx.fillStyle = color;
  ctx.font = (bold ? 'bold ' : '') + size + 'px sans-serif';
  ctx.textAlign = align;
  ctx.fillText(s, x, y);
}

export const MAP_GRID = { x: 196, y: 150, cw: 62, ch: 40, gap: 4 };
export function mapCellAt(px, py) {
  const { x, y, cw, ch, gap } = MAP_GRID;
  const col = Math.floor((px - x) / (cw + gap));
  const row = Math.floor((py - y) / (ch + gap));
  if (col < 0 || col > 9 || row < 0 || row > 11) return null;
  return row * 10 + col;
}

export function drawMapSelect(ctx, state) {
  ctx.fillStyle = '#e9f2dc'; ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#1d4e6e'; ctx.fillRect(0, 0, 1280, 64);
  text(ctx, 'SLUICEWARD — CAMPAIGN', 18, 40, 28, '#ffffff', true);
  text(ctx, '120 maps · 12 districts · 24 unit classes · 36 abilities', 470, 40, 17, '#bfe0f2');
  text(ctx, 'unlocked ' + state.unlocked + '/120', 1264, 40, 16, '#f2c94c', true, 'right');
  text(ctx, 'Pick a map. Every district floods differently: open its floodgates before the water takes your own bank.',
    18, 92, 15, '#3a5a2e');
  const { x, y, cw, ch, gap } = MAP_GRID;
  DISTRICTS.forEach((d, row) => {
    text(ctx, d.name.replace(' District', ''), 18, y + row * (ch + gap) + 25, 14, '#20303c', true);
    for (let col = 0; col < 10; col++) {
      const map = MAPS[row * 10 + col];
      const cx = x + col * (cw + gap), cy = y + row * (ch + gap);
      const locked = map.id >= state.unlocked;
      const current = map.id === state.mapCursor;
      ctx.fillStyle = locked ? '#c9d1c2' : d.palette[1 + (col % 3)];
      ctx.strokeStyle = current ? '#f2a81a' : '#5a7a44';
      ctx.lineWidth = current ? 4 : 1.5;
      ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 6); ctx.fill(); ctx.stroke();
      text(ctx, String(map.id + 1), cx + cw / 2, cy + 18, 15, locked ? '#7a8574' : '#20303c', true, 'center');
      text(ctx, locked ? '🔒' : map.objective.toUpperCase(), cx + cw / 2, cy + 33, 9,
        locked ? '#7a8574' : '#3a5a2e', true, 'center');
    }
  });
  // Right rail: selected map + roster summary.
  const map = MAPS[state.mapCursor];
  const rx = 890;
  ctx.fillStyle = '#fdfdf4'; ctx.strokeStyle = '#5a7a44'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(rx, 118, 374, 250, 10); ctx.fill(); ctx.stroke();
  text(ctx, 'MAP ' + (map.id + 1) + ' — ' + map.name, rx + 16, 148, 18, '#20303c', true);
  text(ctx, DISTRICTS[map.district].name, rx + 16, 172, 14, '#2e7fc2', true);
  text(ctx, DISTRICTS[map.district].theme, rx + 16, 192, 13, '#5a6a7a');
  text(ctx, 'Objective: ' + map.objective.toUpperCase(), rx + 16, 220, 14, '#8c6a1a', true);
  const words = map.objectiveText.split(' '); let line = '', ly = 242;
  ctx.font = '13px sans-serif'; ctx.fillStyle = '#40505c';
  for (const w of words) {
    if (ctx.measureText(line + w).width > 340 && line) { ctx.fillText(line, rx + 16, ly); ly += 18; line = ''; }
    line += w + ' ';
  }
  if (line) ctx.fillText(line, rx + 16, ly);
  text(ctx, 'board ' + map.cols + 'x' + map.rows + ' · ' + map.gates + ' floodgates · ' +
    map.foes + ' foes · par ' + map.par + ' rounds', rx + 16, 292, 14, '#20303c', true);
  text(ctx, 'your squad: 8 wardens · water rises every 2 rounds', rx + 16, 312, 12, '#5a6a7a');
  ctx.fillStyle = map.id < state.unlocked ? '#2e8c4a' : '#c9d1d6';
  ctx.beginPath(); ctx.roundRect(rx + 16, 324, 342, 34, 8); ctx.fill();
  text(ctx, map.id < state.unlocked ? '▶  FIGHT THIS MAP  [Enter]' : 'LOCKED — clear the map before it',
    rx + 187, 346, 15, '#ffffff', true, 'center');
  // 24 class silhouettes in two rows of twelve.
  text(ctx, '24 UNIT CLASSES', rx + 16, 398, 14, '#3a5a2e', true);
  CLASSES.forEach((c, i) => {
    const cx = rx + 24 + (i % 12) * 30, cy = 428 + Math.floor(i / 12) * 44;
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#2e7fc2'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, 13, 0, 7); ctx.fill(); ctx.stroke();
    drawSilhouette(ctx, c.shape, cx, cy, 8, c.color);
  });
  text(ctx, '36 ABILITIES', rx + 16, 532, 14, '#3a5a2e', true);
  ABILITIES.slice(0, 12).forEach((a, i) => {
    text(ctx, '· ' + a.name, rx + 16 + (i % 2) * 180, 554 + Math.floor(i / 2) * 19, 12, '#40505c');
  });
  text(ctx, '…and 24 more, two on every class.', rx + 16, 674, 12, '#5a6a7a');
  text(ctx, 'Arrows choose · Enter fights · M returns to battle', 18, 706, 13, '#5a6a7a');
}

export function drawResult(ctx, state) {
  const win = state.result === 'victory';
  ctx.fillStyle = 'rgba(20,40,30,0.62)'; ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#fdfdf4'; ctx.strokeStyle = win ? '#2e8c4a' : '#c23a3a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(340, 126, 600, 468, 16); ctx.fill(); ctx.stroke();
  text(ctx, win ? '🏆 VICTORY' : 'THE BANK FALLS', 640, 228, 46, win ? '#2e8c4a' : '#c23a3a', true, 'center');
  text(ctx, 'Map ' + (state.map.id + 1) + ' — ' + state.map.name, 640, 264, 19, '#20303c', true, 'center');
  text(ctx, state.map.objectiveText, 640, 292, 14, '#5a6a7a', false, 'center');
  const stars = win ? (state.round <= state.map.par ? 3 : state.round <= state.map.par + 3 ? 2 : 1) : 0;
  text(ctx, '★'.repeat(stars) + '☆'.repeat(3 - stars), 640, 340, 40, '#f2a81a', true, 'center');
  const rows = [
    ['Rounds taken', state.round + '  (par ' + state.map.par + ')'],
    ['Foes swept away', String(state.kills)],
    ['Units lost', String(state.losses)],
    ['Floodgates opened', String(state.gatesOpen)],
    ['Final water level', 'L' + state.water],
    ['Campaign unlocked', state.unlocked + '/120 maps'],
    ['Loot', 'Gate key x2 · Mend tonic x3 · 180 gold'],
    ['Squad', '8 wardens · levels 5-12 · 0 gear lost'],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, 450, 376 + i * 24, 15, '#5a6a7a');
    text(ctx, v, 830, 376 + i * 24, 15, '#20303c', true, 'right');
  });
  ctx.fillStyle = '#2e8c4a';
  ctx.beginPath(); ctx.roundRect(450, 556 - 40, 380, 0, 8); ctx.fill();
  text(ctx, win ? '[Enter] next map · [M] campaign map' : '[Enter] retry map · [M] campaign map',
    640, 572, 16, '#2e8c4a', true, 'center');
}
