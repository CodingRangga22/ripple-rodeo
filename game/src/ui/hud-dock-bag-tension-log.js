// Bottom HUD on the wooden dock band (out of the water): the BAG with the counted catch, the LINE TENSION gauge
// (or the cast power meter), the DAY LOG with today's earnings, a content-count strip, messages, the catch pop
// and the TODAY'S BEST card it docks into. Type is sized to stay readable when the frame is shrunk to a thumbnail.
import { SPECIES, RARITY_COLOR, WATERS } from '../fish/species-33-plus-3-legendaries.js';
import { RODS, LINES, LURES, equipped } from '../tackle/rods-lines-lures.js';
import { WEATHER_IDS, SPOT_REACH } from '../water/weather-time-bite-forecast.js';
import { todayKg, todayEarnings, SEASON_DAYS } from '../season/tournament-9-days-3-waters.js';
import { GREEN, SNAP_AT } from '../play/line-tension-fight.js';
import { actionPreview } from '../play/plan-line-preview.js';
import { FEATS } from '../season/feats-24-badges.js';
import { catchBanner } from '../play/catch-pop-and-record.js';
import { drawFish } from '../fish/draw-fish-by-species.js';
import { SPECIES_BY_ID } from '../fish/species-33-plus-3-legendaries.js';
import { panel, text, bar, chip, money, kgText, roundRect, INK } from './draw-kit-panels-text-buttons.js';

const LEGEND_COUNT = SPECIES.filter((s) => s.rarity === 'legend').length;
export const CONTENT_COUNTS = `${SPECIES.length} FISH · ${LEGEND_COUNT} LEGENDS · ${WATERS.length * 3} SPOTS · ${RODS.length} RODS · ${LINES.length} LINES · ${LURES.length} LURES · ${WEATHER_IDS.length} WEATHERS · ${FEATS.length} FEATS · 3 ORDERS A DAY · ${SEASON_DAYS.length} DAYS`;

const PANEL_Y = 666, PANEL_H = 98;

function woodBand(ctx) {
  const g = ctx.createLinearGradient(0, 660, 0, 800);
  g.addColorStop(0, '#d89a58'); g.addColorStop(1, '#b0743a');
  ctx.fillStyle = g; ctx.fillRect(0, 660, 1280, 140);
  ctx.strokeStyle = 'rgba(80,45,20,0.45)'; ctx.lineWidth = 2;
  for (let y = 688; y < 770; y += 28) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke(); }
  ctx.fillStyle = '#4a2f18'; ctx.fillRect(0, 660, 1280, 5);
}

function countsStrip(ctx) {
  ctx.fillStyle = INK; ctx.fillRect(0, 769, 1280, 31);
  text(ctx, CONTENT_COUNTS, 640, 793, { size: 21, heavy: true, align: 'center', color: '#ffffff', max: 1256 });
}

const bestOfBag = (G) => G.bag.reduce((b, e) => (!b || e.kg > b.kg ? e : b), null);

function bagPanel(G, ctx) {
  panel(ctx, 10, PANEL_Y, 336, PANEL_H);
  text(ctx, `CAUGHT ${G.bag.length} · ${todayKg(G).toFixed(1)} KG`, 24, 701, { size: 30, heavy: true, max: 310 });
  // the day's best fish always leads the strip (gold weight), then the latest catches
  const best = bestOfBag(G);
  const strip = best ? [best, ...G.bag.filter((e) => e !== best).slice(-4)] : [];
  strip.forEach((e, i) => {
    const x = 52 + i * 62;
    drawFish(ctx, SPECIES_BY_ID[e.id], x, 729, 48);
    text(ctx, e.kg.toFixed(1), x, 758, { size: 14, align: 'center', heavy: i === 0, color: i === 0 ? '#c27a00' : INK });
  });
  if (!G.bag.length) text(ctx, 'empty · land your first fish!', 24, 740, { size: 17, color: '#5a6a7a' });
}

function logPanel(G, ctx) {
  panel(ctx, 934, PANEL_Y, 336, PANEL_H);
  const earned = todayEarnings(G); // sales plus filled order bonuses
  text(ctx, 'DAY LOG', 948, 701, { size: 16, color: '#5a6a7a', heavy: true });
  text(ctx, `TODAY +${money(earned)}`, 1258, 702, { size: 30, heavy: true, align: 'right', color: '#1f9a4a', max: 220 });
  // row 1: the day's best fish (matches TODAY'S BEST), row 2: the latest catch
  const best = bestOfBag(G), last = G.bag[G.bag.length - 1];
  const rows = best ? (last && last !== best ? [best, last] : [best]) : [];
  rows.forEach((e, i) => {
    const y = 731 + i * 23;
    text(ctx, `${i === 0 ? '★ ' : ''}${e.name} ${e.kg.toFixed(1)} kg`, 948, y, { size: 16, max: 220, heavy: i === 0 });
    text(ctx, `+${money(e.value)}`, 1258, y, { size: 17, heavy: true, align: 'right', color: '#1f9a4a' });
  });
  if (!rows.length) text(ctx, 'sold at the dock at 18:00', 948, 742, { size: 16, color: '#5a6a7a' });
}

function tensionGauge(G, ctx) {
  const f = G.fish, x = 368, y = 710, w = 544, h = 30;
  text(ctx, f.sp.name.toUpperCase(), 368, 698, { size: 26, heavy: true, max: 270 });
  chip(ctx, f.sp.rarity.toUpperCase(), 664, 676, RARITY_COLOR[f.sp.rarity], { size: 14 });
  text(ctx, `~${kgText(f.kg)}`, 912, 699, { size: 28, heavy: true, align: 'right', color: '#d0561a' });
  const zx = (v) => x + (v / 100) * w;
  const zones = [[0, 8, '#9aa8b4'], [8, GREEN[0], '#7cc4f0'], [GREEN[0], GREEN[1], '#4cd06a'], [GREEN[1], 90, '#ffb02e'], [90, 100, '#ff3b30']];
  roundRect(ctx, x, y, w, h, 8); ctx.save(); ctx.clip();
  for (const [a, b, c] of zones) { ctx.fillStyle = c; ctx.fillRect(zx(a), y, zx(b) - zx(a), h); }
  ctx.restore();
  roundRect(ctx, x, y, w, h, 8); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  text(ctx, 'SLACK', x + 6, y + h / 2 + 1, { size: 13, heavy: true, base: 'middle', color: '#fff' });
  text(ctx, 'REEL ZONE', zx((GREEN[0] + GREEN[1]) / 2), y + h / 2 + 1, { size: 15, heavy: true, base: 'middle', align: 'center', color: '#0d3a1a' });
  text(ctx, 'SNAP', x + w - 6, y + h / 2 + 1, { size: 13, heavy: true, base: 'middle', align: 'right', color: '#fff' });
  const nx = zx(Math.min(SNAP_AT, G.tension));
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(nx, y - 3); ctx.lineTo(nx - 10, y - 14); ctx.lineTo(nx + 10, y - 14); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillRect(nx - 3, y - 2, 6, h + 4); ctx.strokeRect(nx - 3, y - 2, 6, h + 4);
  // readouts: big, heavy, full-contrast ink so they survive a thumbnail
  text(ctx, `TENSION ${Math.round(G.tension)}`, x, 761, { size: 20, heavy: true, max: 148 });
  text(ctx, `STAMINA ${Math.round(f.stam * 100)}%`, x + 158, 761, { size: 20, heavy: true, max: 150 });
  bar(ctx, x + 314, 745, 104, 17, f.stam, '#ff7a2f');
  text(ctx, `LINE ${Math.round(f.dist * 60)} m`, x + w, 761, { size: 20, heavy: true, align: 'right', max: 120 });
}

function powerMeter(G, ctx) {
  const { rod } = equipped(G);
  const x = 368, y = 710, w = 544, h = 28;
  text(ctx, `CAST POWER · ${rod.name} reaches ${Math.round(rod.cast * 100)}%`, 368, 698, { size: 22, heavy: true, max: 544 });
  bar(ctx, x, y, w, h, G.phase === 'charge' ? G.power : 0, '#ff7a2f');
  ['NEAR', 'MID', 'FAR'].forEach((lab, i) => {
    const need = SPOT_REACH[i] / rod.cast, px = x + Math.min(1, need) * w;
    if (need > 1) { text(ctx, `${lab}: rod too short`, x + w - 4, y + h / 2 + 1, { size: 13, align: 'right', base: 'middle', color: '#b0301a' }); return; }
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, y - 4); ctx.lineTo(px, y + h + 4); ctx.stroke();
    text(ctx, lab, px - 5, y + h / 2 + 1, { size: 13, heavy: true, base: 'middle', align: 'right' }); // left of its mark
  });
}

function centerPanel(G, ctx) {
  panel(ctx, 354, PANEL_Y, 572, PANEL_H);
  if (G.phase === 'fight' && G.fish) tensionGauge(G, ctx);
  else if (G.phase === 'ready' || G.phase === 'charge') powerMeter(G, ctx);
  else {
    const { rod, line, lure } = equipped(G);
    text(ctx, 'TACKLE', 368, 698, { size: 16, color: '#5a6a7a', heavy: true });
    text(ctx, `${rod.name} · ${line.name} · ${lure.name}`, 448, 699, { size: 20, max: 466 });
  }
  if (G.phase !== 'fight') text(ctx, actionPreview(G), 640, 758, { size: 17, align: 'center', color: '#d0561a', heavy: true, max: 548 });
}

export function drawBottomHud(G, ctx) {
  woodBand(ctx);
  bagPanel(G, ctx);
  centerPanel(G, ctx);
  logPanel(G, ctx);
  countsStrip(ctx);
}

export function drawMessage(G, ctx) {
  if (!G.msg) return;
  const a = Math.min(1, (G.msg.dur - G.msg.t) * 3, G.msg.t * 8);
  ctx.save(); ctx.globalAlpha = Math.max(0, a);
  text(ctx, G.msg.text, 640, 192, { size: 30, align: 'center', heavy: true, color: G.msg.color, stroke: INK, lw: 6, max: 1180 });
  ctx.restore();
}

/** TODAY'S BEST card: once the pop is over, the heaviest fish in today's bag (the one that sells for most) docks in
 *  the open water at the lower right, clear of the buoys, the line and the dock HUD, until a bigger one lands. */
function drawTodaysBest(G, ctx) {
  if (!G.bag.length) return;
  const e = G.bag.reduce((a, b) => (b.kg > a.kg ? b : a)), sp = SPECIES_BY_ID[e.id];
  const x = 730, y = 498, w = 532, h = 150;
  panel(ctx, x, y, w, h, { fill: 'rgba(255,252,240,0.95)', stroke: RARITY_COLOR[e.rarity], lw: 6, r: 20 });
  text(ctx, `TODAY'S BEST · ${e.time}`, x + 18, y + 34, { size: 24, heavy: true, color: '#ff7a2f', stroke: INK, lw: 4, max: 300 });
  drawFish(ctx, sp, x + 140, y + 94, Math.min(210, 62 / sp.look.h), { angle: 0.06 });
  text(ctx, e.name.toUpperCase(), x + w - 18, y + 36, { size: 22, heavy: true, align: 'right', max: 200 });
  text(ctx, kgText(e.kg), x + w - 18, y + 92, { size: 50, heavy: true, align: 'right' });
  text(ctx, `+${money(e.value)}`, x + w - 18, y + 134, { size: 32, heavy: true, align: 'right', color: '#1f9a4a' });
}

/** The catch pop: the fish held up big, its weight on the scale, the price and a banner; then the TODAY'S BEST card. */
export function drawCatchPop(G, ctx) {
  const p = G.pops[G.pops.length - 1];
  if (!p) { if (G.phase !== 'fight') drawTodaysBest(G, ctx); return; } // a fight keeps the scene clear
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
  // a dock order this fish filled hangs under the card
  const tags = [...(p.entry.orders || []).map((o) => [`✓ ORDER FILLED · ${o.who.toUpperCase()} +${money(o.bonus)}`, '#3ac45a']),
    ...(p.entry.feats || []).map((f) => [`★ NEW FEAT · ${f}`, '#ffb02e'])];
  tags.slice(0, 3).forEach(([label, fill], i) => {
    panel(ctx, -230, 100 + i * 46, 460, 40, { fill, r: 14, lw: 3 });
    text(ctx, label, 0, 127 + i * 46, { size: 21, heavy: true, align: 'center', color: '#fff', stroke: INK, lw: 3, max: 440 });
  });
  ctx.restore();
}

