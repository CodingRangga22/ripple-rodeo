// Morning PLAN screen: the season road (9 days, 3 waters, trophy at the end), the 3 spots of today's water with
// what bites there now, the lure box and the weather forecast. Spots, times and gear all change the odds shown.
import { WATERS, RARITY_COLOR } from '../fish/species-18-plus-3-legendaries.js';
import { LURES, equipped } from '../tackle/rods-lines-lures.js';
import { SEASON_DAYS, goalText } from '../season/tournament-9-days-3-waters.js';
import { eventLabel } from '../season/daily-events-storm-and-market.js';
import { forecastOdds, SPOT_REACH, WEATHERS } from '../water/weather-time-bite-forecast.js';
import { drawScene, BUOY_COLORS } from '../water/scene-sky-water-shore.js';
import { drawFish } from '../fish/draw-fish-by-species.js';
import { weatherIcon } from './hud-top-day-rhythm-money.js';
import { panel, text, button, money, INK } from './draw-kit-panels-text-buttons.js';
import { actions } from '../core/update-loop-and-actions.js';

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
  drawScene(G, ctx, d.water, { weather: G.forecast[G.day].am, clock: G.clock, spot: G.spot });
  panel(ctx, 20, 14, 1240, 84, { fill: '#ffffff' });
  text(ctx, `DAY ${G.day + 1} OF 9 · ${WATERS[d.water].name}`, 40, 72, { size: 46, heavy: true, max: 820 });
  text(ctx, goalText(G), 1240, 50, { size: 26, heavy: true, align: 'right', color: '#d0561a', max: 380 });
  text(ctx, d.legend && !d.final ? 'LEGEND DAY · a Legendary lurks out deep' : `BANK ${money(G.money)}`, 1240, 84, { size: 18, align: 'right', color: '#5a6a7a', max: 380 });
  drawSeasonRoad(G, ctx, 108);
  const { rod } = equipped(G);
  for (let i = 0; i < 3; i++) {
    const x = 20 + i * 418, y = 226, w = 404, h = 238, sel = i === G.spot;
    const locked = rod.cast < SPOT_REACH[i];
    panel(ctx, x, y, w, h, { fill: locked ? 'rgba(230,236,240,0.95)' : 'rgba(255,255,255,0.95)', stroke: sel ? '#ff7a2f' : INK, lw: sel ? 6 : 3 });
    ctx.fillStyle = BUOY_COLORS[i]; ctx.beginPath(); ctx.arc(x + 30, y + 32, 16, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, String(i + 1), x + 30, y + 33, { size: 18, align: 'center', base: 'middle', heavy: true });
    text(ctx, WATERS[d.water].spots[i].toUpperCase(), x + 56, y + 42, { size: 26, heavy: true, max: 220 });
    text(ctx, `${['NEAR', 'MID', 'FAR'][i]} · reach ${Math.round(SPOT_REACH[i] * 100)}%`, x + w - 14, y + 40, { size: 15, align: 'right', color: '#5a6a7a' });
    if (locked) {
      text(ctx, 'ROD TOO SHORT', x + w / 2, y + 120, { size: 30, heavy: true, align: 'center', color: '#b0301a' });
      text(ctx, 'buy a longer rod at the dock shop', x + w / 2, y + 152, { size: 17, align: 'center', color: '#5a6a7a' });
    } else {
      const odds = forecastOdds(G, i);
      odds.top.slice(0, 3).forEach((o, k) => {
        const ry = y + 86 + k * 50;
        drawFish(ctx, o.sp, x + 52, ry, 70);
        text(ctx, o.sp.name, x + 100, ry + 7, { size: 19, max: 200, color: RARITY_COLOR[o.sp.rarity] === '#3aa655' ? INK : RARITY_COLOR[o.sp.rarity] });
        text(ctx, `${o.pct}%`, x + w - 16, ry + 8, { size: 24, heavy: true, align: 'right', color: '#1f9a4a' });
      });
      if (!odds.top.length) text(ctx, 'nothing bites this lure here', x + w / 2, y + 130, { size: 18, align: 'center', color: '#5a6a7a' });
      text(ctx, `bite chance ${Math.round(odds.chance * 100)}% a cast`, x + 16, y + h - 14, { size: 15, color: '#5a6a7a' });
    }
    G.buttons.push({ x, y, w, h, onClick: () => actions.chooseSpot(G, i) });
  }
  // lure box
  panel(ctx, 20, 478, 1240, 100);
  text(ctx, 'LURE', 36, 504, { size: 16, heavy: true, color: '#5a6a7a' });
  LURES.forEach((l, i) => {
    const owned = G.owned.lures.includes(l.id), x = 36 + i * 152, y = 512;
    button(G, ctx, l.name, x, y, 144, 56, owned ? () => actions.chooseLure(G, l.id) : null,
      { color: owned ? '#2f86d8' : '#b9c4cc', size: 16, sub: owned ? l.tags.join(' + ') : `shop ${money(l.price)}`, selected: G.gear.lure === l.id, disabled: !owned });
  });
  // forecast + go
  const f = G.forecast[G.day];
  panel(ctx, 20, 592, 820, 120);
  text(ctx, 'FORECAST', 36, 620, { size: 16, heavy: true, color: '#5a6a7a' });
  weatherIcon(ctx, f.am, 64, 664, 1.4); text(ctx, `AM ${WEATHERS[f.am].name}`, 104, 672, { size: 22, heavy: true });
  weatherIcon(ctx, f.pm, 324, 664, 1.4); text(ctx, `PM ${WEATHERS[f.pm].name}`, 364, 672, { size: 22, heavy: true });
  // today's event takes the hint line: it is the one thing on this screen that changes the plan most
  if (G.event) text(ctx, `TODAY: ${eventLabel(G)}`, 36, 703, { size: 19, heavy: true, color: '#d0561a', max: 790 });
  else text(ctx, 'DAWN 06-10 · NOON 10-15 · DUSK 15-18 — each fish has its hours and weather', 36, 702, { size: 15, color: '#3a4a5a', max: 790 });
  button(G, ctx, 'GO FISHING ▶', 860, 592, 400, 120, () => actions.goFishing(G), { color: '#ff7a2f', size: 40, sub: '[SPACE]' });
  button(G, ctx, 'FISHDEX [F]', 20, 724, 240, 56, () => actions.openDex(G), { color: '#7a4ad0', size: 20 });
  text(ctx, '[1][2][3] spot · [Q][E] lure · [M] mute', 1260, 760, { size: 16, align: 'right', color: '#ffffff', stroke: INK, lw: 4 });
}
