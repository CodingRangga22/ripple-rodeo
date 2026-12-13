// Bottom HUD on the wooden dock band (out of the water): the BAG with the counted catch, the LINE TENSION gauge
// (or the cast power meter), the DAY LOG with today's earnings, a content-count strip, messages and the catch pop.
import { SPECIES, RARITY_COLOR, WATERS } from '../fish/species-18-plus-3-legendaries.js';
import { RODS, LINES, LURES, equipped } from '../tackle/rods-lines-lures.js';
import { WEATHER_IDS, SPOT_REACH } from '../water/weather-time-bite-forecast.js';
import { todayKg } from '../season/tournament-9-days-3-waters.js';
import { GREEN, SNAP_AT } from '../play/line-tension-fight.js';
import { actionPreview } from '../play/plan-line-preview.js';
import { catchBanner } from '../play/catch-pop-and-record.js';
import { drawFish } from '../fish/draw-fish-by-species.js';
import { SPECIES_BY_ID } from '../fish/species-18-plus-3-legendaries.js';
import { panel, text, bar, chip, money, kgText, roundRect, INK } from './draw-kit-panels-text-buttons.js';

export const CONTENT_COUNTS = `${SPECIES.length} FISH (3 LEGENDS) · ${WATERS.length * 3} SPOTS · ${RODS.length} RODS · ${LINES.length} LINES · ${LURES.length} LURES · ${WEATHER_IDS.length} WEATHERS · 3 TIMES OF DAY · 9-DAY SEASON`;

function woodBand(ctx) {
  const g = ctx.createLinearGradient(0, 660, 0, 800);
  g.addColorStop(0, '#d89a58'); g.addColorStop(1, '#b0743a');
  ctx.fillStyle = g; ctx.fillRect(0, 660, 1280, 140);
  ctx.strokeStyle = 'rgba(80,45,20,0.45)'; ctx.lineWidth = 2;
  for (let y = 688; y < 800; y += 28) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke(); }
  ctx.fillStyle = '#4a2f18'; ctx.fillRect(0, 660, 1280, 5);
}

function bagPanel(G, ctx) {
  panel(ctx, 12, 670, 330, 104);
  text(ctx, 'BAG', 26, 696, { size: 15, color: '#5a6a7a', heavy: true });
  text(ctx, `CAUGHT ${G.bag.length} · ${todayKg(G).toFixed(1)} KG`, 70, 698, { size: 22, heavy: true, max: 262 });
  const recent = G.bag.slice(-5);
  recent.forEach((e, i) => {
    const x = 50 + i * 62;
    drawFish(ctx, SPECIES_BY_ID[e.id], x, 728, 50);
    text(ctx, e.kg.toFixed(1), x, 764, { size: 13, align: 'center' });
  });
  if (!G.bag.length) text(ctx, 'empty · land your first fish!', 26, 740, { size: 16, color: '#5a6a7a' });
}

function logPanel(G, ctx) {
  panel(ctx, 938, 670, 330, 104);
  const earned = G.bag.reduce((a, f) => a + f.value, 0);
  text(ctx, 'DAY LOG', 952, 696, { size: 15, color: '#5a6a7a', heavy: true });
  text(ctx, `TODAY +${money(earned)}`, 1254, 698, { size: 22, heavy: true, align: 'right', color: '#1f9a4a' });
  const rows = G.bag.slice(-3).reverse();
  rows.forEach((e, i) => {
    const y = 722 + i * 19;
    text(ctx, e.time, 952, y, { size: 14, color: '#5a6a7a', bold: false });
    text(ctx, `${e.name} ${e.kg.toFixed(2)}kg`, 1000, y, { size: 14, max: 200 });
    text(ctx, `+${money(e.value)}`, 1254, y, { size: 14, align: 'right', color: '#1f9a4a' });
  });
  if (!rows.length) text(ctx, 'sold at the dock at 18:00', 952, 740, { size: 15, color: '#5a6a7a' });
}

function tensionGauge(G, ctx) {
  const f = G.fish, x = 372, y = 712, w = 536, h = 26;
  text(ctx, f.sp.name.toUpperCase(), 372, 694, { size: 21, heavy: true, max: 250 });
  const cw = chip(ctx, f.sp.rarity.toUpperCase(), 630, 678, RARITY_COLOR[f.sp.rarity], { size: 12 });
  text(ctx, `~${kgText(f.kg)}`, 908, 696, { size: 22, heavy: true, align: 'right', color: '#d0561a' });
  // zones
  const zx = (v) => x + (v / 100) * w;
  const zones = [[0, 8, '#9aa8b4'], [8, GREEN[0], '#7cc4f0'], [GREEN[0], GREEN[1], '#4cd06a'], [GREEN[1], 90, '#ffb02e'], [90, 100, '#ff3b30']];
  roundRect(ctx, x, y, w, h, 8); ctx.save(); ctx.clip();
  for (const [a, b, c] of zones) { ctx.fillStyle = c; ctx.fillRect(zx(a), y, zx(b) - zx(a), h); }
  ctx.restore();
  roundRect(ctx, x, y, w, h, 8); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  text(ctx, 'SLACK', x + 6, y + h / 2 + 1, { size: 11, base: 'middle', color: '#fff' });
  text(ctx, 'REEL ZONE · FISH TIRES', zx((GREEN[0] + GREEN[1]) / 2), y + h / 2 + 1, { size: 12, base: 'middle', align: 'center', color: '#0d3a1a' });
  text(ctx, 'SNAP', x + w - 6, y + h / 2 + 1, { size: 11, base: 'middle', align: 'right', color: '#fff' });
  const nx = zx(Math.min(SNAP_AT, G.tension));
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(nx, y - 4); ctx.lineTo(nx - 9, y - 14); ctx.lineTo(nx + 9, y - 14); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillRect(nx - 2.5, y - 2, 5, h + 4); ctx.strokeRect(nx - 2.5, y - 2, 5, h + 4);
  text(ctx, `TENSION ${Math.round(G.tension)}`, x, y + 46, { size: 15, heavy: true });
  text(ctx, 'STAMINA', x + 148, y + 46, { size: 13, color: '#5a6a7a' });
  bar(ctx, x + 214, y + 34, 150, 14, f.stam, '#ff7a2f');
  text(ctx, `LINE ${Math.round(f.dist * 60)} m`, x + w, y + 46, { size: 15, heavy: true, align: 'right' });
}

function powerMeter(G, ctx) {
  const { rod } = equipped(G);
  const x = 372, y = 712, w = 536, h = 26;
  text(ctx, `CAST POWER · ${rod.name} reaches ${Math.round(rod.cast * 100)}%`, 372, 696, { size: 18, heavy: true, max: 536 });
  bar(ctx, x, y, w, h, G.phase === 'charge' ? G.power : 0, '#ff7a2f');
  ['NEAR', 'MID', 'FAR'].forEach((lab, i) => {
    const need = SPOT_REACH[i] / rod.cast, px = x + Math.min(1, need) * w;
    if (need > 1) { text(ctx, `${lab}: rod too short`, x + w - 4, y + h / 2 + 1, { size: 12, align: 'right', base: 'middle', color: '#b0301a' }); return; }
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, y - 4); ctx.lineTo(px, y + h + 4); ctx.stroke();
    text(ctx, lab, px + 4, y + h / 2 + 1, { size: 12, base: 'middle' });
  });
}

function centerPanel(G, ctx) {
  panel(ctx, 356, 670, 568, 104);
  if (G.phase === 'fight' && G.fish) tensionGauge(G, ctx);
  else if (G.phase === 'ready' || G.phase === 'charge') powerMeter(G, ctx);
  else {
    const { rod, line, lure } = equipped(G);
    text(ctx, 'TACKLE', 372, 696, { size: 15, color: '#5a6a7a', heavy: true });
    text(ctx, `${rod.name} · ${line.name} · ${lure.name}`, 450, 697, { size: 18, max: 460 });
  }
  if (G.phase !== 'fight') text(ctx, actionPreview(G), 640, 765, { size: 15, align: 'center', color: '#d0561a', heavy: true, max: 540 });
}

export function drawBottomHud(G, ctx) {
  woodBand(ctx);
  bagPanel(G, ctx);
  centerPanel(G, ctx);
  logPanel(G, ctx);
  text(ctx, CONTENT_COUNTS, 640, 793, { size: 13, align: 'center', color: '#3a2008', max: 1250 });
  if (G.phase === 'fight') text(ctx, actionPreview(G), 640, 174, { size: 18, align: 'center', color: '#ffffff', heavy: true, stroke: INK, lw: 5, max: 1000 });
}

export function drawMessage(G, ctx) {
  if (!G.msg) return;
  const a = Math.min(1, (G.msg.dur - G.msg.t) * 3, G.msg.t * 8);
  ctx.save(); ctx.globalAlpha = Math.max(0, a);
  text(ctx, G.msg.text, 640, 192, { size: 30, align: 'center', heavy: true, color: G.msg.color, stroke: INK, lw: 6, max: 1180 });
  ctx.restore();
}

/** The catch pop: the fish held up big, its weight on the scale, the price and a banner. */
export function drawCatchPop(G, ctx) {
  const p = G.pops[G.pops.length - 1];
  if (!p) return;
  const k = Math.min(1, p.t * 4), s = 0.6 + 0.4 * k + Math.sin(Math.min(1, p.t * 3) * Math.PI) * 0.08;
  ctx.save(); ctx.translate(640, 300); ctx.scale(s, s);
  panel(ctx, -330, -140, 660, 230, { fill: 'rgba(255,252,240,0.96)', stroke: RARITY_COLOR[p.entry.rarity], lw: 6, r: 22 });
  text(ctx, catchBanner(p.entry), 0, -100, { size: 34, heavy: true, align: 'center', color: '#ff7a2f', stroke: INK, lw: 5 });
  // hanging scale
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-150, -82); ctx.lineTo(-150, -58); ctx.stroke();
  ctx.fillStyle = '#e0e6ea'; ctx.beginPath(); ctx.arc(-150, -62, 10, 0, 7); ctx.fill(); ctx.stroke();
  drawFish(ctx, p.sp, -150, -2, 240, { angle: 0.1 });
  text(ctx, p.entry.name.toUpperCase(), 120, -40, { size: 26, heavy: true, align: 'center', max: 300 });
  text(ctx, kgText(p.entry.kg), 120, 18, { size: 58, heavy: true, align: 'center', color: '#16324a' });
  text(ctx, `+${money(p.entry.value)}`, 120, 66, { size: 30, heavy: true, align: 'center', color: '#1f9a4a' });
  ctx.restore();
}
