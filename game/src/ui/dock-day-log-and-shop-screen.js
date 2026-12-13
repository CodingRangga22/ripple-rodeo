// Evening DOCK screen: what the day was worth (catch log with weights and prices, total vs target)
// and the DOCK SHOP to spend it on rods, lines and lures before the next day.
import { SPECIES_BY_ID, WATERS } from '../fish/species-18-plus-3-legendaries.js';
import { SEASON_DAYS } from '../season/tournament-9-days-3-waters.js';
import { SHOP_SHELVES, owns, buyOrEquip } from '../season/dock-shop-upgrades.js';
import { drawScene } from '../water/scene-sky-water-shore.js';
import { drawFish } from '../fish/draw-fish-by-species.js';
import { panel, text, button, money, INK } from './draw-kit-panels-text-buttons.js';
import { actions } from '../core/update-loop-and-actions.js';

export function drawDockScreen(G, ctx) {
  const log = G.dayLog[G.dayLog.length - 1];
  const d = SEASON_DAYS[log.day];
  drawScene(G, ctx, d.water, { weather: G.forecast[log.day].pm, clock: 17 * 60 + 40, showBuoys: false });
  panel(ctx, 20, 14, 1240, 96, { fill: '#ffffff' });
  text(ctx, `DAY ${log.day + 1} · +${money(log.earned)} EARNED`, 40, 80, { size: 54, heavy: true, color: '#1f9a4a', max: 800 });
  text(ctx, `TARGET $${log.target} ✓ MET`, 1240, 52, { size: 26, heavy: true, align: 'right', color: '#1f9a4a' });
  text(ctx, `${WATERS[d.water].name} · BANK ${money(G.money)}`, 1240, 88, { size: 20, align: 'right', color: '#5a6a7a', max: 420 });
  // catch log
  panel(ctx, 20, 124, 560, 600);
  text(ctx, "TODAY'S CATCH LOG", 40, 160, { size: 26, heavy: true });
  text(ctx, `${log.count} fish · ${log.kg.toFixed(1)} kg`, 560, 160, { size: 20, align: 'right', color: '#5a6a7a' });
  const rows = log.catches.slice(-11);
  rows.forEach((e, i) => {
    const y = 200 + i * 42;
    if (i % 2 === 0) { ctx.fillStyle = 'rgba(47,134,216,0.08)'; ctx.fillRect(30, y - 22, 540, 42); }
    text(ctx, e.time, 40, y + 6, { size: 16, color: '#5a6a7a', bold: false });
    drawFish(ctx, SPECIES_BY_ID[e.id], 128, y, 58);
    text(ctx, e.name + (e.record ? ' ★' : '') + (e.rush ? ' ×2' : ''), 168, y + 7, { size: 19, max: 200, color: e.rush ? '#d0561a' : INK });
    text(ctx, `${e.kg.toFixed(2)} kg`, 460, y + 7, { size: 19, align: 'right' });
    text(ctx, `+${money(e.value)}`, 560, y + 7, { size: 21, heavy: true, align: 'right', color: '#1f9a4a' });
  });
  // the day's event gets the line under the log (it explains a doubled price or a busy afternoon)
  if (log.event) text(ctx, log.event, 40, 676, { size: 17, heavy: true, color: '#d0561a', max: 530 });
  else if (log.catches.length > rows.length) text(ctx, `… and ${log.catches.length - rows.length} earlier catches`, 40, 676, { size: 15, color: '#5a6a7a' });
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(36, 686); ctx.lineTo(564, 686); ctx.stroke();
  text(ctx, 'SOLD AT THE DOCK', 40, 712, { size: 20, heavy: true });
  text(ctx, `+${money(log.earned)}`, 560, 714, { size: 30, heavy: true, align: 'right', color: '#1f9a4a' });
  // shop
  panel(ctx, 596, 124, 664, 600);
  text(ctx, 'DOCK SHOP', 616, 160, { size: 26, heavy: true });
  text(ctx, 'tap to buy · tap owned gear to equip', 1240, 160, { size: 16, align: 'right', color: '#5a6a7a' });
  let y = 180;
  for (const shelf of SHOP_SHELVES) {
    text(ctx, shelf.title, 616, y + 18, { size: 18, heavy: true, color: '#d0561a' });
    const perRow = shelf.kind === 'rods' ? 3 : 4;
    const tw = (624 - (perRow - 1) * 8) / perRow, th = 62;
    shelf.items.forEach((item, i) => {
      const x = 616 + (i % perRow) * (tw + 8), ty = y + 28 + Math.floor(i / perRow) * (th + 8);
      const own = owns(G, shelf.kind, item.id), eq = G.gear[shelf.slot] === item.id, afford = G.money >= item.price;
      button(G, ctx, item.name, x, ty, tw, th, () => buyOrEquip(G, shelf.kind, item.id),
        { color: eq ? '#1f9a4a' : own ? '#2f86d8' : afford ? '#ff7a2f' : '#b9c4cc', size: 15, selected: eq,
          sub: eq ? 'EQUIPPED' : own ? 'OWNED · equip' : `${money(item.price)} · ${shelf.stat(item)}`, disabled: !own && !afford });
    });
    y += 28 + Math.ceil(shelf.items.length / perRow) * (th + 8) + 10;
  }
  button(G, ctx, `START DAY ${log.day + 2} ▶`, 860, 732, 400, 60, () => actions.nextDay(G), { color: '#ff7a2f', size: 28 });
  button(G, ctx, 'FISHDEX [F]', 20, 732, 240, 60, () => actions.openDex(G), { color: '#7a4ad0', size: 20 });
}
