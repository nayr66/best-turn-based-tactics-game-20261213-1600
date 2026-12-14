// render-board.js — the grid: elevation, floodwater, gates, ranges
// and unit silhouettes. Bright bank colours, blue water you can read
// at a glance, and a range overlay that never hides the board.

import { tileAt, isFlooded, activeUnit } from './state.js';
import { moveRange, attackTargets, dangerTiles, telegraphs } from './rules.js';
import { DISTRICTS } from './data-maps.js';

export const BOARD = { x: 16, y: 118, w: 868, h: 586 };

export function tileSize(state) {
  return Math.min(BOARD.w / state.map.cols, BOARD.h / state.map.rows);
}
export function boardOrigin(state) {
  const ts = tileSize(state);
  return {
    x: BOARD.x + (BOARD.w - ts * state.map.cols) / 2,
    y: BOARD.y + (BOARD.h - ts * state.map.rows) / 2,
    ts,
  };
}
export function tileCenter(state, x, y) {
  const o = boardOrigin(state);
  return { x: o.x + (x + 0.5) * o.ts, y: o.y + (y + 0.5) * o.ts, ts: o.ts };
}
export function pixelToTile(state, px, py) {
  const o = boardOrigin(state);
  const x = Math.floor((px - o.x) / o.ts), y = Math.floor((py - o.y) / o.ts);
  return tileAt(state, x, y) ? { x, y } : null;
}

function drawTerrain(ctx, state, t, px, py, ts, now) {
  const palette = DISTRICTS[state.map.district].palette;
  ctx.fillStyle = palette[t.elev];
  ctx.fillRect(px, py, ts, ts);
  // Elevation steps: a lighter top edge on higher ground.
  ctx.fillStyle = 'rgba(255,255,255,0.20)';
  ctx.fillRect(px, py, ts, Math.max(2, ts * 0.08) * (t.elev + 1) / 2);
  ctx.strokeStyle = 'rgba(60,90,40,0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(px + 0.5, py + 0.5, ts - 1, ts - 1);
  if (t.terrain === 'reeds') {
    ctx.strokeStyle = '#4a7a2e'; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const rx = px + ts * (0.22 + i * 0.18);
      ctx.beginPath(); ctx.moveTo(rx, py + ts * 0.85);
      ctx.quadraticCurveTo(rx + 3, py + ts * 0.5, rx - 2, py + ts * 0.22); ctx.stroke();
    }
  }
  if (t.terrain === 'stones') {
    ctx.fillStyle = '#9aa5a0';
    for (const [ox, oy, r] of [[0.3, 0.65, 0.16], [0.62, 0.45, 0.2], [0.45, 0.78, 0.12]]) {
      ctx.beginPath(); ctx.arc(px + ts * ox, py + ts * oy, ts * r, 0, 7); ctx.fill();
    }
  }
  if (isFlooded(state, t)) {
    const depth = state.water - t.elev;
    ctx.fillStyle = depth > 1 ? 'rgba(24,92,180,0.78)' : 'rgba(46,140,220,0.62)';
    ctx.fillRect(px, py, ts, ts);
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2;
    const wob = Math.sin(now / 500 + t.x * 1.3 + t.y) * 2;
    ctx.beginPath();
    ctx.moveTo(px + 4, py + ts * 0.35 + wob);
    ctx.quadraticCurveTo(px + ts / 2, py + ts * 0.22 + wob, px + ts - 4, py + ts * 0.35 + wob);
    ctx.stroke();
  }
  if (t.gate) drawGate(ctx, px, py, ts);
  if (t.shrine) {
    ctx.fillStyle = '#f2c94c';
    ctx.strokeStyle = '#8c6a1a'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px + ts / 2, py + ts * 0.12);
    ctx.lineTo(px + ts * 0.85, py + ts * 0.8);
    ctx.lineTo(px + ts * 0.15, py + ts * 0.8);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // Elevation pips in the corner: height is a number you can plan on.
  ctx.fillStyle = 'rgba(30,50,20,0.55)';
  for (let i = 0; i < t.elev; i++) ctx.fillRect(px + 3 + i * 5, py + ts - 7, 3, 4);
}

function drawGate(ctx, px, py, ts) {
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(px + ts * 0.08, py + ts * 0.1, ts * 0.14, ts * 0.8);
  ctx.fillRect(px + ts * 0.78, py + ts * 0.1, ts * 0.14, ts * 0.8);
  ctx.fillStyle = '#a06a3a';
  for (let i = 0; i < 4; i++) ctx.fillRect(px + ts * 0.22, py + ts * (0.16 + i * 0.19), ts * 0.56, ts * 0.13);
  ctx.strokeStyle = '#c23a3a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(px + ts / 2, py + ts * 0.42, ts * 0.17, 0, 7); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(px + ts / 2 - ts * 0.17, py + ts * 0.42); ctx.lineTo(px + ts / 2 + ts * 0.17, py + ts * 0.42);
  ctx.moveTo(px + ts / 2, py + ts * 0.25); ctx.lineTo(px + ts / 2, py + ts * 0.59);
  ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = 'bold ' + Math.round(ts * 0.2) + 'px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GATE', px + ts / 2, py + ts * 0.95);
}

// One silhouette per class family, drawn inside the unit disc.
export function drawSilhouette(ctx, shape, cx, cy, s, color) {
  ctx.fillStyle = color; ctx.strokeStyle = color; ctx.lineWidth = Math.max(2, s * 0.12);
  ctx.beginPath();
  switch (shape) {
    case 'shield':
      ctx.moveTo(cx, cy - s); ctx.lineTo(cx + s * 0.8, cy - s * 0.6);
      ctx.lineTo(cx + s * 0.8, cy + s * 0.2); ctx.quadraticCurveTo(cx, cy + s, cx - s * 0.8, cy + s * 0.2);
      ctx.lineTo(cx - s * 0.8, cy - s * 0.6); ctx.closePath(); ctx.fill(); break;
    case 'spear': case 'blade': case 'arrow':
      ctx.moveTo(cx, cy - s); ctx.lineTo(cx + s * 0.35, cy + s * 0.2);
      ctx.lineTo(cx + s * 0.12, cy + s * 0.2); ctx.lineTo(cx + s * 0.12, cy + s);
      ctx.lineTo(cx - s * 0.12, cy + s); ctx.lineTo(cx - s * 0.12, cy + s * 0.2);
      ctx.lineTo(cx - s * 0.35, cy + s * 0.2); ctx.closePath(); ctx.fill(); break;
    case 'bow':
      ctx.arc(cx, cy, s * 0.85, -1.2, 1.2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(-1.2) * s * 0.85, cy + Math.sin(-1.2) * s * 0.85);
      ctx.lineTo(cx + Math.cos(1.2) * s * 0.85, cy + Math.sin(1.2) * s * 0.85); ctx.stroke(); break;
    case 'star':
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * 0.45 : s;
        ctx[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      }
      ctx.closePath(); ctx.fill(); break;
    case 'cross':
      ctx.fillRect(cx - s * 0.28, cy - s, s * 0.56, s * 2);
      ctx.fillRect(cx - s, cy - s * 0.28, s * 2, s * 0.56); break;
    case 'hook': case 'wave': case 'drop':
      ctx.arc(cx, cy + s * 0.2, s * 0.7, Math.PI * 0.9, Math.PI * 2.1); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, cy - s); ctx.lineTo(cx, cy - s * 0.2); ctx.stroke(); break;
    case 'hammer': case 'brick': case 'raft': case 'weave':
      ctx.fillRect(cx - s * 0.9, cy - s * 0.55, s * 1.8, s * 0.7);
      ctx.fillRect(cx - s * 0.15, cy + s * 0.15, s * 0.3, s * 0.85); break;
    case 'bell':
      ctx.moveTo(cx, cy - s); ctx.quadraticCurveTo(cx + s * 0.9, cy - s * 0.2, cx + s * 0.8, cy + s * 0.6);
      ctx.lineTo(cx - s * 0.8, cy + s * 0.6); ctx.quadraticCurveTo(cx - s * 0.9, cy - s * 0.2, cx, cy - s);
      ctx.fill(); break;
    case 'coin': case 'wheel': case 'moon':
      ctx.arc(cx, cy, s * 0.85, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, s * 0.3, 0, 7); ctx.fill(); break;
    case 'key':
      ctx.arc(cx - s * 0.35, cy - s * 0.35, s * 0.5, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + s * 0.85, cy + s * 0.85); ctx.stroke(); break;
    case 'fork':
      ctx.moveTo(cx - s * 0.6, cy - s); ctx.lineTo(cx - s * 0.6, cy);
      ctx.quadraticCurveTo(cx, cy + s * 0.5, cx + s * 0.6, cy);
      ctx.lineTo(cx + s * 0.6, cy - s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, cy + s * 0.3); ctx.lineTo(cx, cy + s); ctx.stroke(); break;
    case 'horse':
      ctx.moveTo(cx - s * 0.8, cy + s); ctx.lineTo(cx - s * 0.4, cy - s * 0.2);
      ctx.lineTo(cx + s * 0.2, cy - s); ctx.lineTo(cx + s * 0.9, cy - s * 0.5);
      ctx.lineTo(cx + s * 0.4, cy + s * 0.1); ctx.lineTo(cx + s * 0.7, cy + s);
      ctx.closePath(); ctx.fill(); break;
    default:
      ctx.arc(cx, cy, s * 0.8, 0, 7); ctx.fill();
  }
}

function drawUnit(ctx, state, u, now) {
  const { x: cx, y: cy, ts } = tileCenter(state, u.x, u.y);
  const r = ts * 0.38;
  const active = state.activeId === u.id;
  if (active) {
    ctx.strokeStyle = '#f2c94c'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, r + 5 + Math.sin(now / 220) * 2, 0, 7); ctx.stroke();
  }
  ctx.fillStyle = u.side === 'player' ? '#ffffff' : '#f6e3e3';
  ctx.strokeStyle = u.side === 'player' ? '#2e7fc2' : '#c23a3a';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); ctx.stroke();
  drawSilhouette(ctx, u.shape, cx, cy - ts * 0.04, r * 0.62, u.color);
  if (u.boss) {
    ctx.fillStyle = '#f2c94c'; ctx.font = 'bold ' + Math.round(ts * 0.34) + 'px sans-serif';
    ctx.textAlign = 'center'; ctx.fillText('♛', cx - r - 4, cy - r + 6);
  }
  // HP bar with numbers, soaked droplet, done-greying.
  const bw = ts * 0.86;
  ctx.fillStyle = 'rgba(20,30,20,0.75)';
  ctx.fillRect(cx - bw / 2, cy + r + 1, bw, 9);
  ctx.fillStyle = u.hp / u.maxHp > 0.35 ? '#4ac25e' : '#e84a3a';
  ctx.fillRect(cx - bw / 2 + 1, cy + r + 2, (bw - 2) * Math.max(0, u.hp / u.maxHp), 7);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(u.hp + '/' + u.maxHp, cx, cy + r + 9);
  // Name + level plate so every class reads at a glance.
  const label = u.name.split(' ').map((w) => w[0]).join('') + ' Lv' + u.level;
  ctx.font = 'bold 9px sans-serif';
  const lw = ctx.measureText(label).width + 8;
  ctx.fillStyle = u.side === 'player' ? 'rgba(29,78,110,0.88)' : 'rgba(122,31,31,0.88)';
  ctx.beginPath(); ctx.roundRect(cx - lw / 2, cy - r - 14, lw, 12, 4); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillText(label, cx, cy - r - 4);
  if (u.soaked) {
    ctx.fillStyle = '#2e9be6'; ctx.font = 'bold ' + Math.round(ts * 0.3) + 'px sans-serif';
    ctx.fillText('💧', cx + r, cy - r + 4);
  }
  if (u.side === 'player' && state.queue.indexOf(u.id) === -1 && !active && state.screen === 'battle') {
    ctx.fillStyle = 'rgba(120,130,140,0.35)';
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
  }
}

export function drawBoard(ctx, state, now) {
  const o = boardOrigin(state);
  ctx.fillStyle = '#e9f2dc';
  ctx.fillRect(BOARD.x - 6, BOARD.y - 6, BOARD.w + 12, BOARD.h + 12);
  ctx.strokeStyle = '#5a7a44'; ctx.lineWidth = 3;
  ctx.strokeRect(BOARD.x - 6, BOARD.y - 6, BOARD.w + 12, BOARD.h + 12);
  for (const t of state.tiles) {
    drawTerrain(ctx, state, t, o.x + t.x * o.ts, o.y + t.y * o.ts, o.ts, now);
  }
  // Danger zone: thin red outline on tiles an enemy can strike next
  // turn. Outline only — a wash muddies the terrain and hides the grid.
  if (state.screen === 'battle' && !state.result) {
    ctx.strokeStyle = 'rgba(200,40,40,0.55)'; ctx.lineWidth = 2;
    for (const key of dangerTiles(state)) {
      const [x, y] = key.split(',').map(Number);
      if (!tileAt(state, x, y)) continue;
      ctx.strokeRect(o.x + x * o.ts + 2, o.y + y * o.ts + 2, o.ts - 4, o.ts - 4);
    }
    ctx.fillStyle = 'rgba(160,30,30,0.9)';
    ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'left';
    ctx.fillStyle='rgba(255,240,240,0.92)'; ctx.fillRect(BOARD.x+2, BOARD.y+2, 252, 16); ctx.fillStyle='rgba(160,30,30,0.95)'; ctx.fillText('▨ DANGER ZONE — enemy reach next turn', BOARD.x + 6, BOARD.y + 14);
  }
  const unit = activeUnit(state);
  if (unit && unit.side === 'player' && state.screen === 'battle' && !state.result) {
    if (state.mode === 'move' && !unit.moved) {
      for (const key of moveRange(state, unit).keys()) {
        const [x, y] = key.split(',').map(Number);
        ctx.fillStyle = 'rgba(255,224,64,0.50)';
        ctx.fillRect(o.x + x * o.ts + 2, o.y + y * o.ts + 2, o.ts - 4, o.ts - 4);
        ctx.strokeStyle = '#e8a81a'; ctx.lineWidth = 2;
        ctx.strokeRect(o.x + x * o.ts + 3, o.y + y * o.ts + 3, o.ts - 6, o.ts - 6);
        ctx.fillStyle = '#8c6a1a';
        ctx.beginPath(); ctx.arc(o.x + (x + 0.5) * o.ts, o.y + (y + 0.5) * o.ts, 4, 0, 7); ctx.fill();
      }
    }
    // Attack range ring around every foe the active unit can reach.
    ctx.strokeStyle = '#e84a3a'; ctx.lineWidth = 3;
    for (const foe of attackTargets(state, unit, unit.range)) {
      ctx.strokeRect(o.x + foe.x * o.ts + 3, o.y + foe.y * o.ts + 3, o.ts - 6, o.ts - 6);
    }
    // Floodgates the active unit can open glow gold.
    for (const t of state.tiles) {
      if (t.gate && Math.abs(t.x - unit.x) + Math.abs(t.y - unit.y) <= 1) {
        ctx.strokeStyle = '#f2c94c'; ctx.lineWidth = 4;
        ctx.strokeRect(o.x + t.x * o.ts + 2, o.y + t.y * o.ts + 2, o.ts - 4, o.ts - 4);
      }
    }
  }
  if (state.hover) {
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
    ctx.strokeRect(o.x + state.hover.x * o.ts + 1, o.y + state.hover.y * o.ts + 1, o.ts - 2, o.ts - 2);
  }
  for (const u of state.units) if (u.alive) drawUnit(ctx, state, u, now);
  // Telegraphs: dashed red intent lines from foe to its next target.
  if (state.screen === 'battle' && !state.result) {
    for (const t of telegraphs(state).slice(0, 3)) {
      const a = tileCenter(state, t.foe.x, t.foe.y);
      const b = tileCenter(state, t.target.x, t.target.y);
      ctx.strokeStyle = 'rgba(200,40,40,0.5)'; ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#c23a3a'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('⚠' + t.dmg, (a.x + b.x) / 2, (a.y + b.y) / 2 - 4);
    }
  }
  // Floating combat text.
  ctx.textAlign = 'center';
  for (const f of state.fx) {
    if (f.until < now) continue;
    const c = tileCenter(state, f.x, f.y);
    ctx.font = 'bold 20px sans-serif';
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 4;
    const rise = Math.max(0, Math.min(38, (1100 - (f.until - now)) / 28));
    ctx.strokeText(f.text, c.x, c.y - c.ts * 0.5 - rise);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, c.x, c.y - c.ts * 0.5 - rise);
  }
}
