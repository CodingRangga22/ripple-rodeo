// The world behind the play: sky, sun and clouds by time of day, far shore per water, bright water body,
// weather on top (breeze, drizzle, fog), spot buoys, the pier and fish shadows cruising below.
import { SPOT_REACH, timeOfDay } from './weather-time-bite-forecast.js';

export const HORIZON = 300;
export const WATER_BOTTOM = 660;

const PALETTES = [
  { sky: ['#4cc3ff', '#d6f4ff'], hills: ['#8fd46a', '#5cb04a'], water: ['#56c9d6', '#1f9db8', '#14819e'], tree: '#4f9a3c' },
  { sky: ['#47b4ff', '#e0f5ff'], hills: ['#8fb8e8', '#4f9e5e'], water: ['#5ab6f0', '#2a86d8', '#1a64b4'], tree: '#2f7a4a' },
  { sky: ['#36c4ff', '#ecfcff'], hills: ['#ffe6a8', '#7fd08a'], water: ['#3adbd6', '#14b0c8', '#0d86b8'], tree: '#3f9a4a' },
];
// Time-of-day light. Noon keeps each water's own bright palette; dawn and dusk repaint the sky, drop the sun to the
// horizon (dawn east/left, dusk west/right), warm the clouds and hills, and tint the water's surface layer.
const LIGHT = {
  dawn: { sky: ['#f7a6b4', '#ffc8a8', '#ffe8c4'], sun: [200, 58], core: '#ffe2a8', glow: 'rgba(255,190,170,0.45)', cloud: 'rgba(255,232,236,0.95)',
    water: [[0, '#ffd6c8'], [0.1, '#f6b8c4'], [0.24, '#8fd3d2'], [0.5, '#5aa6c6'], [0.8, '#3f6fa8'], [1, '#4a4f8e']], path: '#ffb8c8', pathHi: '#fff0f4',
    hills: 'rgba(255,170,170,0.22)', surface: ['rgba(255,190,190,0.24)', 'rgba(255,190,190,0)'], glitter: 'rgba(255,226,214,0.6)' },
  noon: null,
  dusk: { sky: ['#f0805a', '#ffad5c', '#ffd98a'], sun: [1100, 62], core: '#ffb43a', glow: 'rgba(255,150,60,0.5)', cloud: 'rgba(255,214,170,0.95)',
    water: [[0, '#ffc27a'], [0.11, '#ff9e78'], [0.24, '#5cb8c4'], [0.5, '#3a86b2'], [0.8, '#2e5596'], [1, '#3b3678']], path: '#ffb21e', pathHi: '#fff3a8',
    hills: 'rgba(255,130,40,0.22)', surface: ['rgba(255,170,120,0.1)', 'rgba(255,170,120,0)'], glitter: 'rgba(255,214,120,0.6)' },
};

function cloud(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  for (const [dx, dy, r] of [[0, 0, 26], [28, -12, 30], [58, 0, 24], [30, 8, 26]]) { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, 7); ctx.fill(); }
}

function farShore(ctx, waterIdx, pal, t) {
  ctx.fillStyle = pal.hills[0];
  ctx.beginPath(); ctx.moveTo(0, HORIZON);
  for (let x = 0; x <= 1280; x += 40) ctx.lineTo(x, HORIZON - 40 - Math.sin(x * 0.006 + waterIdx) * 26 - Math.sin(x * 0.017) * 10);
  ctx.lineTo(1280, HORIZON); ctx.fill();
  ctx.fillStyle = pal.hills[1];
  ctx.beginPath(); ctx.moveTo(0, HORIZON);
  for (let x = 0; x <= 1280; x += 30) ctx.lineTo(x, HORIZON - 14 - Math.sin(x * 0.011 + 2) * 8);
  ctx.lineTo(1280, HORIZON); ctx.fill();
  for (let i = 0; i < 9; i++) {
    const x = 60 + i * 140 + (i % 2) * 30, y = HORIZON - 18;
    if (waterIdx === 0) { // willows
      ctx.fillStyle = '#6a4a2a'; ctx.fillRect(x - 3, y - 26, 6, 26);
      ctx.fillStyle = pal.tree; ctx.beginPath(); ctx.ellipse(x, y - 34, 26, 20, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = pal.tree; ctx.lineWidth = 3; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(x + k * 9, y - 30); ctx.quadraticCurveTo(x + k * 13, y - 14, x + k * 12, y - 4); ctx.stroke(); }
    } else if (waterIdx === 1) { // pines
      ctx.fillStyle = pal.tree; ctx.beginPath(); ctx.moveTo(x, y - 54); ctx.lineTo(x + 16, y); ctx.lineTo(x - 16, y); ctx.fill();
    } else { // palms
      ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 8, y - 24, x + 4, y - 46); ctx.stroke();
      ctx.strokeStyle = '#3aa84a'; ctx.lineWidth = 5; for (const a of [-2.6, -2, -1.2, -0.5]) { ctx.beginPath(); ctx.moveTo(x + 4, y - 46); ctx.quadraticCurveTo(x + 4 + Math.cos(a) * 18, y - 46 + Math.sin(a) * 10 - 6, x + 4 + Math.cos(a) * 30, y - 40 + Math.sin(a) * 8); ctx.stroke(); }
    }
  }
}

/** Distance (0..1 of the water) to screen point. */
export const waterPoint = (d, lateral = 0) => ({ x: 330 + d * 800 + lateral * 300, y: 625 - d * 235 });

export function drawScene(G, ctx, waterIdx, { weather = 'sunny', clock = 600, spot = 0, showBuoys = true, menu = false, clearOf = null } = {}) {
  const pal = PALETTES[waterIdx], tod = timeOfDay(clock), t = G.time, L = LIGHT[tod];
  // sky
  let g = ctx.createLinearGradient(0, 0, 0, HORIZON);
  if (L) { g.addColorStop(0, L.sky[0]); g.addColorStop(0.55, L.sky[1]); g.addColorStop(1, L.sky[2]); }
  else { g.addColorStop(0, pal.sky[0]); g.addColorStop(1, pal.sky[1]); }
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, HORIZON);
  // the sun: high and pale at noon (travelling with the clock), big and low near the horizon at dawn and dusk
  const k = Math.min(1, Math.max(0, (clock - 360) / 720));
  const sx = L ? L.sun[0] : 120 + k * 1040, sy = L ? HORIZON - L.sun[1] : HORIZON - 30 - Math.sin(k * Math.PI) * 220;
  if (L) {
    g = ctx.createRadialGradient(sx, sy, 20, sx, sy, 260); g.addColorStop(0, L.glow); g.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = g; ctx.fillRect(sx - 260, sy - 260, 520, 520);
  }
  ctx.fillStyle = L ? L.glow : 'rgba(255,240,170,0.35)'; ctx.beginPath(); ctx.arc(sx, sy, L ? 78 : 70, 0, 7); ctx.fill();
  ctx.fillStyle = L ? L.core : '#fff6b0'; ctx.beginPath(); ctx.arc(sx, sy, L ? 50 : 40, 0, 7); ctx.fill();
  const cloudColor = weather === 'drizzle' ? 'rgba(170,186,204,0.95)' : L ? L.cloud : 'rgba(255,255,255,0.92)';
  const speed = weather === 'breeze' ? 22 : 6;
  for (let i = 0; i < 6; i++) cloud(ctx, ((i * 260 + t * speed) % 1500) - 160, 70 + (i % 3) * 55, 0.8 + (i % 2) * 0.4, cloudColor);
  farShore(ctx, waterIdx, pal, t);
  if (L) { ctx.fillStyle = L.hills; ctx.fillRect(0, HORIZON - 110, 1280, 110); }
  // water body: light at the surface, deeper blue toward the pier
  g = ctx.createLinearGradient(0, HORIZON, 0, WATER_BOTTOM);
  // noon: each water's own blues; dawn and dusk: warm teal at the horizon sinking into deep blue-violet by the pier
  // dawn and dusk open with the sky's warm reflection in a thin band under the shore, then teal, then blue-violet
  const wc = L ? L.water : [[0, pal.water[0]], [0.4, pal.water[1]], [0.8, pal.water[2]], [1, '#0b5a8a']];
  for (const [o, c] of wc) g.addColorStop(o, c);
  ctx.fillStyle = g; ctx.fillRect(0, HORIZON, 1280, WATER_BOTTOM - HORIZON);
  if (L) { g = ctx.createLinearGradient(0, HORIZON, 0, HORIZON + 200); g.addColorStop(0, L.surface[0]); g.addColorStop(1, L.surface[1]); ctx.fillStyle = g; ctx.fillRect(0, HORIZON, 1280, 200); }
  drawLightShafts(ctx, sx, t, L);
  // sun glitter column (golden at dawn and dusk) and wave strokes
  ctx.fillStyle = L ? L.glitter : 'rgba(255,255,230,0.55)';
  if (L) drawSunPath(ctx, sx, t, L);
  else for (let i = 0; i < 26; i++) { const y = HORIZON + 6 + i * 13, w = 10 + i * 2.5; ctx.fillRect(sx - w / 2 + Math.sin(t * 2 + i) * 8, y, w * (0.4 + 0.6 * ((i * 7) % 3) / 2), 2.5); }
  ctx.strokeStyle = 'rgba(255,255,255,0.32)'; ctx.lineWidth = 2;
  const chop = weather === 'breeze' ? 1.8 : 1;
  for (let i = 0; i < 40; i++) {
    const y = HORIZON + 12 + ((i * 37) % (WATER_BOTTOM - HORIZON - 20)), w = 12 + (y - HORIZON) * 0.09 * chop;
    const x = ((i * 211 + t * 12 * chop) % 1360) - 40;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + w / 2, y - 4 * chop, x + w, y); ctx.stroke();
  }
  // long gentle wave highlights rolling toward the pier
  ctx.strokeStyle = L ? 'rgba(255,236,200,0.5)' : 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2.5;
  for (let i = 0; i < 7; i++) {
    const y = HORIZON + 30 + i * 46, x0 = ((i * 173 + t * 9) % 1400) - 200, w = 160 + i * 30;
    ctx.beginPath(); ctx.moveTo(x0, y);
    for (let x = 0; x <= w; x += 20) ctx.lineTo(x0 + x, y + Math.sin(x * 0.05 + t + i) * 2.5);
    ctx.stroke();
  }
  // fish shadows cruising (what lives here)
  ctx.fillStyle = 'rgba(10,40,70,0.16)';
  for (let i = 0; i < 5; i++) { const x = ((i * 300 + t * (18 + i * 5)) % 1500) - 100, y = 420 + (i * 47) % 200; ctx.beginPath(); ctx.ellipse(x, y, 30 + i * 6, 9, 0, 0, 7); ctx.fill(); }
  if (showBuoys) drawBuoys(ctx, spot, t, clearOf);
  if (!menu) drawShoreDecor(ctx, waterIdx, t); // menu screens keep only sky and water behind their panels
  if (!menu) drawPier(ctx);
  // weather overlays
  if (weather === 'drizzle') {
    ctx.strokeStyle = 'rgba(230,240,255,0.55)'; ctx.lineWidth = 1.5;
    for (let i = 0; i < 90; i++) { const x = (i * 97 + t * 260) % 1300, y = (i * 53 + t * 520) % WATER_BOTTOM; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 16); ctx.stroke(); }
  } else if (weather === 'fog') {
    g = ctx.createLinearGradient(0, HORIZON - 120, 0, HORIZON + 160);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(250,252,255,0.62)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, HORIZON - 120, 1280, 280);
  }
}

/** The low sun's reflection: shimmering broken golden strokes from under the sun on the horizon toward the viewer. */
function drawSunPath(ctx, sx, t, L) {
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < 22; i++) {
    const u = i / 21, y = HORIZON + 5 + u * u * 300, half = 26 + u * 120;
    const pieces = 2 + (i % 3);
    // the path widens toward the viewer and drifts toward the near water (sandbar and splash side)
    const cxp = sx - u * 170, wide = half + u * 60;
    for (let k = 0; k < pieces; k++) {
      const off = ((k + 0.5) / pieces - 0.5) * wide * 2 + Math.sin(t * 2.2 + i * 1.9 + k * 2.7) * 10;
      const len = wide * (0.45 + 0.4 * (((i * 7 + k * 3) % 5) / 4)) / pieces * 2;
      const x0 = cxp + off - len / 2, x1 = cxp + off + len / 2, lw = 3 + u * 4.5;
      ctx.globalAlpha = 1 - u * 0.2;
      ctx.strokeStyle = L.path; ctx.lineWidth = lw;
      ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
      ctx.strokeStyle = L.pathHi; ctx.lineWidth = lw * 0.4; // bright core so the strokes glint
      ctx.beginPath(); ctx.moveTo(x0 + len * 0.15, y - lw * 0.15); ctx.lineTo(x1 - len * 0.15, y - lw * 0.15); ctx.stroke();
    }
  }
  ctx.restore();
}

/** Soft light shafts slanting down from the surface (from the sun's side), faint enough to keep the HUD readable. */
function drawLightShafts(ctx, sx, t, L) {
  ctx.save();
  ctx.fillStyle = L ? 'rgba(255,230,180,0.08)' : 'rgba(255,255,255,0.09)';
  const lean = (sx - 640) / 640 * -90;
  for (let i = 0; i < 6; i++) {
    const x = 120 + i * 210 + Math.sin(t * 0.4 + i) * 20, w = 34 + (i % 3) * 18;
    ctx.beginPath(); ctx.moveTo(x, HORIZON + 4); ctx.lineTo(x + w, HORIZON + 4);
    ctx.lineTo(x + w * 2.2 + lean, WATER_BOTTOM); ctx.lineTo(x + w * 0.6 + lean, WATER_BOTTOM); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

export const BUOY_COLORS = ['#ffcf2a', '#ff7a2f', '#ff3f6a'];

function drawBuoys(ctx, spot, t, clearOf) {
  for (let i = 0; i < 3; i++) {
    const d = i === 0 ? 0.3 : i === 1 ? 0.58 : 0.86;
    const p = waterPoint(d, -0.42 + i * 0.02);
    // a buoy sinks out of view while a leaping fish's splash lands on it, so the splash reads cleanly
    if (clearOf && Math.abs(p.x - clearOf.x) < clearOf.r && Math.abs(p.y - clearOf.y) < 70) continue;
    const bob = Math.sin(t * 2 + i) * 2, s = 1 - d * 0.35;
    if (i === spot) { ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(p.x, p.y + 4, 26 * s, 7 * s, 0, 0, 7); ctx.stroke(); }
    ctx.fillStyle = BUOY_COLORS[i]; ctx.strokeStyle = '#14283a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(p.x, p.y + bob, 10 * s, 12 * s, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(p.x, p.y - 10 * s + bob); ctx.lineTo(p.x, p.y - 34 * s + bob); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(p.x, p.y - 34 * s + bob); ctx.lineTo(p.x + 18 * s, p.y - 28 * s + bob); ctx.lineTo(p.x, p.y - 22 * s + bob); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#14283a'; ctx.font = `900 ${Math.round(13 * s)}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(i + 1), p.x, p.y + bob + 1);
  }
}

function drawShoreDecor(ctx, waterIdx, t) {
  if (waterIdx === 0) { // reeds near the bank
    ctx.strokeStyle = '#3f8a2a'; ctx.lineWidth = 4;
    for (let i = 0; i < 16; i++) { const x = 300 + i * 9 + (i % 3) * 4, sway = Math.sin(t * 1.5 + i) * 4; ctx.beginPath(); ctx.moveTo(x, 662); ctx.quadraticCurveTo(x + sway, 630, x + sway * 1.5, 596 + (i % 4) * 8); ctx.stroke(); }
    ctx.fillStyle = '#8a5a2a'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(304 + i * 30 + Math.sin(t + i) * 3, 600 + (i % 2) * 10, 4, 11, 0, 0, 7); ctx.fill(); }
  } else if (waterIdx === 1) { // lily pads
    for (let i = 0; i < 7; i++) { const x = 340 + i * 70 + (i % 2) * 20, y = 560 + (i % 3) * 30; ctx.fillStyle = '#4fae4a'; ctx.beginPath(); ctx.ellipse(x, y, 26, 9, 0, 0.3, Math.PI * 2); ctx.lineTo(x, y); ctx.fill(); if (i % 3 === 0) { ctx.fillStyle = '#ff8ab8'; ctx.beginPath(); ctx.arc(x + 6, y - 5, 6, 0, 7); ctx.fill(); } }
  } else { // rocks and a sandbar
    ctx.fillStyle = '#ffe2a0'; ctx.beginPath(); ctx.ellipse(1150, 470, 140, 16, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#8a9aa8'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(360 + i * 46, 640 - (i % 2) * 14, 22, 13, 0, Math.PI, 0); ctx.fill(); }
  }
}

function drawPier(ctx) {
  ctx.fillStyle = '#7a4f2a';
  for (const x of [40, 140, 250]) ctx.fillRect(x, 600, 16, 70);
  ctx.fillStyle = '#c98a4a'; ctx.strokeStyle = '#4a2f18'; ctx.lineWidth = 3;
  ctx.fillRect(0, 588, 290, 22); ctx.strokeRect(-2, 588, 292, 22);
  for (let x = 30; x < 290; x += 36) { ctx.beginPath(); ctx.moveTo(x, 590); ctx.lineTo(x, 608); ctx.stroke(); }
}
