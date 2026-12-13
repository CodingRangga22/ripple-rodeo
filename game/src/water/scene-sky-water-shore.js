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
const TINT = { dawn: ['rgba(255,150,130,0.42)', 'rgba(255,214,150,0.5)'], noon: null, dusk: ['rgba(255,120,80,0.45)', 'rgba(255,196,90,0.55)'] };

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

export function drawScene(G, ctx, waterIdx, { weather = 'sunny', clock = 600, spot = 0, showBuoys = true } = {}) {
  const pal = PALETTES[waterIdx], tod = timeOfDay(clock), t = G.time;
  // sky
  let g = ctx.createLinearGradient(0, 0, 0, HORIZON);
  g.addColorStop(0, pal.sky[0]); g.addColorStop(1, pal.sky[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, HORIZON);
  if (TINT[tod]) { g = ctx.createLinearGradient(0, 0, 0, HORIZON); g.addColorStop(0, TINT[tod][0]); g.addColorStop(1, TINT[tod][1]); ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, HORIZON); }
  // sun travels 06:00 -> 18:00
  const k = Math.min(1, Math.max(0, (clock - 360) / 720));
  const sx = 120 + k * 1040, sy = HORIZON - 30 - Math.sin(k * Math.PI) * 220;
  ctx.fillStyle = 'rgba(255,240,170,0.35)'; ctx.beginPath(); ctx.arc(sx, sy, 70, 0, 7); ctx.fill();
  ctx.fillStyle = tod === 'noon' ? '#fff6b0' : '#ffd26a'; ctx.beginPath(); ctx.arc(sx, sy, 40, 0, 7); ctx.fill();
  const cloudColor = weather === 'drizzle' ? 'rgba(170,186,204,0.95)' : 'rgba(255,255,255,0.92)';
  const speed = weather === 'breeze' ? 22 : 6;
  for (let i = 0; i < 6; i++) cloud(ctx, ((i * 260 + t * speed) % 1500) - 160, 70 + (i % 3) * 55, 0.8 + (i % 2) * 0.4, cloudColor);
  farShore(ctx, waterIdx, pal, t);
  // water body
  g = ctx.createLinearGradient(0, HORIZON, 0, WATER_BOTTOM);
  g.addColorStop(0, pal.water[0]); g.addColorStop(0.45, pal.water[1]); g.addColorStop(1, pal.water[2]);
  ctx.fillStyle = g; ctx.fillRect(0, HORIZON, 1280, WATER_BOTTOM - HORIZON);
  // sun glitter column and wave strokes
  ctx.fillStyle = 'rgba(255,255,230,0.55)';
  for (let i = 0; i < 26; i++) { const y = HORIZON + 6 + i * 13, w = 10 + i * 2.5; ctx.fillRect(sx - w / 2 + Math.sin(t * 2 + i) * 8, y, w * (0.4 + 0.6 * ((i * 7) % 3) / 2), 2.5); }
  ctx.strokeStyle = 'rgba(255,255,255,0.32)'; ctx.lineWidth = 2;
  const chop = weather === 'breeze' ? 1.8 : 1;
  for (let i = 0; i < 40; i++) {
    const y = HORIZON + 12 + ((i * 37) % (WATER_BOTTOM - HORIZON - 20)), w = 12 + (y - HORIZON) * 0.09 * chop;
    const x = ((i * 211 + t * 12 * chop) % 1360) - 40;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + w / 2, y - 4 * chop, x + w, y); ctx.stroke();
  }
  // fish shadows cruising (what lives here)
  ctx.fillStyle = 'rgba(10,40,70,0.16)';
  for (let i = 0; i < 5; i++) { const x = ((i * 300 + t * (18 + i * 5)) % 1500) - 100, y = 420 + (i * 47) % 200; ctx.beginPath(); ctx.ellipse(x, y, 30 + i * 6, 9, 0, 0, 7); ctx.fill(); }
  if (showBuoys) drawBuoys(ctx, spot, t);
  drawShoreDecor(ctx, waterIdx, t);
  drawPier(ctx);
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

export const BUOY_COLORS = ['#ffcf2a', '#ff7a2f', '#ff3f6a'];

function drawBuoys(ctx, spot, t) {
  for (let i = 0; i < 3; i++) {
    const d = i === 0 ? 0.3 : i === 1 ? 0.58 : 0.86;
    const p = waterPoint(d, -0.42 + i * 0.02);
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
