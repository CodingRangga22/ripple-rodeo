// MORNING PLAN screen: pick today's spot + lure from live bite odds, read the weather, event and 3 dock orders, then GO.
// Morning PLAN screen: the season road (9 days, 3 waters, trophy at the end), the 3 spots of today's water with
// what bites there now, the lure box and the weather forecast. Spots, times and gear all change the odds shown.
import { WATERS, RARITY_COLOR } from '../fish/species-33-plus-3-legendaries.js';
import { LURES, equipped } from '../tackle/rods-lines-lures.js';
import { SEASON_DAYS, goalText } from '../season/tournament-9-days-3-waters.js';
import { eventLabel } from '../season/daily-events-storm-and-market.js';
import { forecastOdds, SPOT_REACH, WEATHERS } from '../water/weather-time-bite-forecast.js';
import { drawScene, BUOY_COLORS } from '../water/scene-sky-water-shore.js';
import { drawFish } from '../fish/draw-fish-by-species.js';
import { weatherIcon } from './hud-top-day-rhythm-money.js';
import { panel, text, button, chip, money, INK, dimBackdrop } from './draw-kit-panels-text-buttons.js';
import { drawOrdersBoard } from './orders-board-and-live-chip.js';
import { actions } from '../core/update-loop-and-actions.js';

/** Season road colours, one per water (river, lake, coast). */
const WATER_COLORS = ['#3fb6a0', '#2f86d8', '#14b0c8'];

export function drawSeasonRoad(G, ctx, y) {
  panel(ctx, 20, y, 1240, 104);
  const x0 = 90, step = 128;
  WATERS.forEach((w, i) => text(ctx, w.name, x0 + i * 3 * step + step, y + 26, { size: 16, align: 'center', heavy: true, color: WATER_COLORS[i] }));
  ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0, y + 62); ctx.lineTo(x0 + 9 * step, y + 62); ctx.stroke();
  SEASON_DAYS.forEach((d, i) => {
    const done = i < G.dayLog.length, x = x0 + i * step, now = !done && i === G.day;
    const log = G.dayLog[i];
    ctx.fillStyle = done ? (log && log.met ? '#3ac45a' : '#ff6a5a') : now ? '#ffd23a' : '#ffffff';
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y + 62, now ? 22 : 17, 0, 7); ctx.fill(); ctx.stroke();
    text(ctx, d.legend ? '★' : String(i + 1), x, y + 63, { size: d.legend ? 20 : 16, align: 'center', base: 'middle', heavy: true, color: d.legend ? '#d0561a' : INK });
    text(ctx, done && log ? `+${money(log.earned)}` : d.final ? 'LEGEND' : `$${d.target}`, x, y + 98, { size: 13, align: 'center', color: '#3a4a5a' });
  });
  // the trophy at the end of the road
  const tx = x0 + 9 * step - 18;
  drawTrophy(ctx, tx, y + 58, 0.55);
}

export function drawTrophy(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#ffcf2a'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-40, -50); ctx.lineTo(40, -50); ctx.quadraticCurveTo(38, 10, 0, 18); ctx.quadraticCurveTo(-38, 10, -40, -50); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(-44, -30, 16, 1.2, 4.6); ctx.stroke(); ctx.beginPath(); ctx.arc(44, -30, 16, -1.6, 1.9); ctx.stroke();
  ctx.fillRect(-8, 16, 16, 20); ctx.strokeRect(-8, 16, 16, 20);
  ctx.fillStyle = '#e2443a'; ctx.fillRect(-30, 36, 60, 16); ctx.strokeRect(-30, 36, 60, 16);
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(-16, -26, 7, 16, 0.2, 0, 7); ctx.fill();
  ctx.restore();
}

export function drawPlanScreen(G, ctx) {
  const d = SEASON_DAYS[G.day];
  drawScene(G, ctx, d.water, { weather: G.forecast[G.day].am, clock: G.clock, spot: G.spot, showBuoys: false, menu: true });
  dimBackdrop(ctx, 0.5);
  // sunrise-orange header: the morning screen reads differently from the green dock and the navy Fishdex
  const hg = ctx.createLinearGradient(0, 14, 0, 98); hg.addColorStop(0, '#ff9a3c'); hg.addColorStop(1, '#f06a2a');
  panel(ctx, 20, 14, 1240, 84, { fill: hg });
  text(ctx, `DAY ${G.day + 1} OF 9 · ${WATERS[d.water].name}`, 40, 72, { size: 46, heavy: true, max: 820, color: '#ffffff', stroke: '#14283a', lw: 5 });
  text(ctx, goalText(G), 1240, 50, { size: 26, heavy: true, align: 'right', color: '#fff3c4', stroke: '#14283a', lw: 4, max: 380 });
  text(ctx, `${d.legend && !d.final ? 'LEGEND DAY · a Legendary lurks out deep' : 'MORNING PLAN · pick a spot + lure'} · BANK ${money(G.money)}`, 1240, 84, { size: 17, heavy: true, align: 'right', color: '#ffffff', max: 420 });
  drawSeasonRoad(G, ctx, 108);
  const { rod } = equipped(G);
  for (let i = 0; i < 3; i++) {
    const x = 20 + i * 418, y = 222, w = 404, h = 200, sel = i === G.spot;
    const locked = rod.cast < SPOT_REACH[i];
    panel(ctx, x, y, w, h, { fill: locked ? '#e6ecf0' : '#ffffff', stroke: sel ? '#ff7a2f' : INK, lw: sel ? 6 : 3 });
    ctx.fillStyle = BUOY_COLORS[i]; ctx.beginPath(); ctx.arc(x + 28, y + 28, 15, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, String(i + 1), x + 28, y + 29, { size: 17, align: 'center', base: 'middle', heavy: true });
    text(ctx, WATERS[d.water].spots[i].toUpperCase(), x + 52, y + 38, { size: 25, heavy: true, max: 210 });
    text(ctx, `${['NEAR', 'MID', 'FAR'][i]} · reach ${Math.round(SPOT_REACH[i] * 100)}%`, x + w - 14, y + 36, { size: 15, align: 'right', color: '#5a6a7a' });
    if (locked) {
      text(ctx, 'ROD TOO SHORT', x + w / 2, y + 104, { size: 30, heavy: true, align: 'center', color: '#b0301a' });
      text(ctx, 'buy a longer rod at the dock shop', x + w / 2, y + 136, { size: 17, align: 'center', color: '#5a6a7a' });
    } else {
      const odds = forecastOdds(G, i);
      odds.top.slice(0, 3).forEach((o, k) => {
        const ry = y + 72 + k * 38;
        drawFish(ctx, o.sp, x + 46, ry, 58);
        const ordered = (G.orders || []).some((od) => od.kind === 'species' && od.sp === o.sp.id && !od.done);
        text(ctx, o.sp.name, x + 86, ry + 7, { size: 18, max: ordered ? 166 : 190, color: RARITY_COLOR[o.sp.rarity] === '#3aa655' ? INK : RARITY_COLOR[o.sp.rarity] });
        // the chef's order species, where it bites
        if (ordered) chip(ctx, 'ORDER', x + 258, ry - 11, '#e2443a', { size: 12 });
        text(ctx, `${o.pct}%`, x + w - 16, ry + 8, { size: 23, heavy: true, align: 'right', color: '#1f9a4a' });
      });
      if (!odds.top.length) text(ctx, 'nothing bites this lure here', x + w / 2, y + 110, { size: 18, align: 'center', color: '#5a6a7a' });
      text(ctx, `bite chance ${Math.round(odds.chance * 100)}% a cast`, x + 16, y + h - 12, { size: 14, color: '#5a6a7a' });
      const shop = (G.orders || []).find((od) => od.kind === 'spot' && od.spot === i && !od.done);
      if (shop) text(ctx, `ORDER: ${shop.need} fish here +${money(shop.bonus)}`, x + w - 14, y + h - 12, { size: 14, heavy: true, align: 'right', color: '#2f86d8' });
    }
    G.buttons.push({ x, y, w, h, onClick: () => actions.chooseSpot(G, i) });
  }
  // lure box
  panel(ctx, 20, 432, 1240, 84);
  text(ctx, 'LURE · each fish takes its own kind', 36, 450, { size: 14, heavy: true, color: '#5a6a7a' });
  LURES.forEach((l, i) => {
    const owned = G.owned.lures.includes(l.id), x = 36 + i * 152, y = 456;
    button(G, ctx, l.name, x, y, 144, 52, owned ? () => actions.chooseLure(G, l.id) : null,
      { color: G.gear.lure === l.id ? '#1f9a4a' : owned ? '#2f86d8' : '#b9c4cc', size: 16, sub: owned ? l.tags.join(' + ') : `shop ${money(l.price)}`, selected: G.gear.lure === l.id, disabled: !owned });
  });
  // the three dock orders: what the customers want today
  drawOrdersBoard(G, ctx, 20, 526, 760, 196);
  // forecast + today's event, then go
  const f = G.forecast[G.day];
  panel(ctx, 794, 526, 466, 98);
  text(ctx, 'FORECAST', 810, 548, { size: 15, heavy: true, color: '#5a6a7a' });
  weatherIcon(ctx, f.am, 830, 576, 1.1); text(ctx, `AM ${WEATHERS[f.am].name}`, 858, 584, { size: 20, heavy: true });
  weatherIcon(ctx, f.pm, 1040, 576, 1.1); text(ctx, `PM ${WEATHERS[f.pm].name}`, 1068, 584, { size: 20, heavy: true });
  // today's event takes the hint line: it changes the plan most
  if (G.event) text(ctx, `TODAY: ${eventLabel(G)}`, 810, 613, { size: 15, heavy: true, color: '#d0561a', max: 436 });
  else text(ctx, 'DAWN 06-10 · NOON 10-15 · DUSK 15-18', 810, 613, { size: 15, color: '#3a4a5a', max: 436 });
  button(G, ctx, 'GO FISHING ▶', 794, 634, 466, 88, () => actions.goFishing(G), { color: '#ff7a2f', size: 38, sub: '[SPACE]' });
  button(G, ctx, 'FISHDEX [F]', 20, 732, 220, 52, () => actions.openDex(G), { color: '#7a4ad0', size: 20 });
  text(ctx, '[1][2][3] spot · [Q][E] lure · [M] mute', 1260, 766, { size: 16, align: 'right', color: '#ffffff', stroke: INK, lw: 4 });
}
