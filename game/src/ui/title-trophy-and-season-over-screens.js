// Title screen, the SEASON WON trophy screen and the SEASON OVER summary.
import { FEATS, featCount } from '../season/feats-24-badges.js';
import { SPECIES_BY_ID, SPECIES, RARITY_COLOR } from '../fish/species-33-plus-3-legendaries.js';
import { drawScene } from '../water/scene-sky-water-shore.js';
import { drawFish } from '../fish/draw-fish-by-species.js';
import { drawAngler } from './angler-rod-line-and-hooked-fish.js';
import { drawTrophy, drawSeasonRoad } from './morning-plan-spots-lures-orders-screen.js';
import { CONTENT_COUNTS } from './hud-dock-bag-tension-log.js';
import { panel, text, button, money, kgText, roundRect, INK } from './draw-kit-panels-text-buttons.js';
import { actions } from '../core/update-loop-and-actions.js';

export function drawTitleScreen(G, ctx, restart) {
  drawScene(G, ctx, 0, { weather: 'sunny', clock: 8 * 60, showBuoys: false });
  drawAngler(G, ctx, { pose: 'cheer' });
  text(ctx, 'RIPPLE RODEO', 690, 190, { size: 104, heavy: true, align: 'center', color: '#ffd23a', stroke: INK, lw: 14 });
  text(ctx, 'a sunny fishing season', 690, 240, { size: 30, heavy: true, align: 'center', color: '#ffffff', stroke: INK, lw: 6 });
  panel(ctx, 360, 290, 660, 196);
  const lines = [
    '1  CAST  · hold, then release to reach a spot',
    '2  READ  · every fish has its own BITE RHYTHM in the ripples',
    '3  HOOK  · strike on the big bite, not the nibbles',
    '4  FIGHT · hold to reel, release to ease — never SNAP the line',
    '5  SELL at the dock, upgrade, land the Sunreef Sailfin on day 9',
  ];
  lines.forEach((l, i) => text(ctx, l, 384, 328 + i * 34, { size: 20, max: 620 }));
  button(G, ctx, 'START SEASON ▶', 450, 510, 480, 90, () => actions.startSeason(G), { color: '#ff7a2f', size: 38, sub: '[SPACE] / click' });
  text(ctx, CONTENT_COUNTS, 640, 780, { size: 16, align: 'center', color: '#ffffff', stroke: INK, lw: 4, max: 1240 });
}

function stats(G) {
  return [
    ['DAYS FISHED', `${G.dayLog.length} / 9`],
    ['SEASON EARNINGS', money(G.seasonEarned)],
    ['SPECIES FOUND', `${Object.keys(G.dex).length} / ${SPECIES.length}`],
    ['FEATS EARNED', `${featCount(G)} / ${FEATS.length}`],
    ['ORDERS FILLED', String(G.stats.ordersFilled)],
    ['BIGGEST FISH', G.stats.biggest ? kgText(G.stats.biggest.kg) : '—'],
  ];
}

function confetti(ctx, t) {
  const colors = ['#ff3b30', '#ffd23a', '#3ac45a', '#2f86d8', '#ff7ab8'];
  for (let i = 0; i < 70; i++) {
    ctx.fillStyle = colors[i % 5];
    const x = (i * 173 + Math.sin(t + i) * 30) % 1280, y = (i * 97 + t * 60) % 300;
    ctx.save(); ctx.translate(x, y); ctx.rotate(i + t * 2); ctx.fillRect(-5, -3, 10, 6); ctx.restore();
  }
}

export function drawWonScreen(G, ctx) {
  drawScene(G, ctx, 2, { weather: 'sunny', clock: 16 * 60 + 30, showBuoys: false });
  confetti(ctx, G.time);
  panel(ctx, 20, 14, 1240, 96, { fill: '#ffffff' });
  text(ctx, 'SEASON WON! RIPPLE RODEO CHAMPION', 640, 82, { size: 52, heavy: true, align: 'center', color: '#d0561a', max: 1200 });
  drawTrophy(ctx, 400, 300, 2.2);
  text(ctx, '9/9 DAYS', 400, 456, { size: 34, heavy: true, align: 'center', color: '#fff', stroke: INK, lw: 6 });
  // legendary catches
  panel(ctx, 620, 130, 640, 330);
  const legendTotal = SPECIES.filter((s) => s.rarity === 'legend').length;
  const legendCount = new Set(G.stats.legends.map((e) => e.id)).size;
  text(ctx, `${legendCount}/${legendTotal} LEGENDS LANDED`, 640, 168, { size: 28, heavy: true, color: '#ff9a1a' });
  // the biggest of each Legendary species, one card each
  const best = {};
  for (const e of G.stats.legends) if (!best[e.id] || e.kg > best[e.id].kg) best[e.id] = e;
  // one tile per Legend landed, side by side and centred in the panel; each fish is clipped to its own tile
  const landed = SPECIES.filter((s) => s.rarity === 'legend' && best[s.id]);
  const x0 = 620 + (640 - (landed.length * 208 - 12)) / 2;
  landed.forEach((sp, i) => {
    const e = best[sp.id], tx = x0 + i * 208, ty = 184, tw = 196, th = 262;
    panel(ctx, tx, ty, tw, th, { fill: '#fff8e8', stroke: '#ff9a1a', lw: 4, shadow: false });
    ctx.save(); roundRect(ctx, tx + 4, ty + 4, tw - 8, 150, 10); ctx.clip();
    const tall = sp.look.dorsal === 'sail';
    drawFish(ctx, sp, tx + tw / 2 + (tall ? -4 : 6), ty + (tall ? 98 : 80), Math.min(tall ? 150 : 172, 74 / sp.look.h));
    ctx.restore();
    text(ctx, sp.name, tx + tw / 2, ty + 180, { size: 18, heavy: true, align: 'center', max: tw - 14 });
    text(ctx, kgText(e.kg), tx + tw / 2, ty + 216, { size: 30, heavy: true, align: 'center' });
    text(ctx, `+${money(e.value)}`, tx + tw / 2, ty + 248, { size: 22, heavy: true, align: 'center', color: '#1f9a4a' });
  });
  // stats
  panel(ctx, 20, 480, 1240, 150);
  stats(G).forEach(([k, v], i) => {
    const x = 60 + i * 200;
    text(ctx, v, x + 80, 560, { size: 38, heavy: true, align: 'center', color: INK, max: 190 });
    text(ctx, k, x + 80, 596, { size: 14, align: 'center', color: '#5a6a7a', max: 190 });
  });
  drawSeasonRoad(G, ctx, 646);
  button(G, ctx, 'NEW SEASON', 1040, 754, 220, 40, () => location.reload(), { color: '#ff7a2f', size: 18 });
}

export function drawLostScreen(G, ctx) {
  drawScene(G, ctx, 0, { weather: 'drizzle', clock: 17 * 60 + 50, showBuoys: false });
  panel(ctx, 20, 14, 1240, 96, { fill: '#ffffff' });
  text(ctx, 'SEASON OVER', 640, 72, { size: 56, heavy: true, align: 'center', color: '#b0301a' });
  text(ctx, G.result ? G.result.reason : '', 640, 100, { size: 20, align: 'center', color: '#5a6a7a' });
  panel(ctx, 20, 130, 1240, 150);
  stats(G).forEach(([k, v], i) => {
    const x = 60 + i * 200;
    text(ctx, v, x + 80, 210, { size: 38, heavy: true, align: 'center', max: 190 });
    text(ctx, k, x + 80, 246, { size: 14, align: 'center', color: '#5a6a7a', max: 190 });
  });
  const big = G.stats.biggest;
  if (big) {
    panel(ctx, 340, 300, 600, 200);
    text(ctx, 'BIGGEST CATCH', 640, 336, { size: 22, heavy: true, align: 'center', color: RARITY_COLOR[big.rarity] });
    drawFish(ctx, SPECIES_BY_ID[big.id], 520, 420, 220);
    text(ctx, big.name, 780, 410, { size: 24, heavy: true, align: 'center', max: 300 });
    text(ctx, kgText(big.kg), 780, 450, { size: 34, heavy: true, align: 'center', color: '#d0561a' });
  }
  drawSeasonRoad(G, ctx, 520);
  button(G, ctx, 'TRY AGAIN ▶', 440, 660, 400, 90, () => location.reload(), { color: '#ff7a2f', size: 36 });
}
