// Evening DOCK screen: what the day was worth (catch log with weights and prices, total vs target)
// and the DOCK SHOP to spend it on rods, lines and lures before the next day.
import { SPECIES_BY_ID, WATERS } from '../fish/species-33-plus-3-legendaries.js';
import { SEASON_DAYS } from '../season/tournament-9-days-3-waters.js';
import { SHOP_SHELVES, owns, buyOrEquip } from '../season/dock-shop-upgrades.js';
import { drawScene } from '../water/scene-sky-water-shore.js';
import { drawFish } from '../fish/draw-fish-by-species.js';
import { panel, text, button, money, INK, dimBackdrop } from './draw-kit-panels-text-buttons.js';
import { actions } from '../core/update-loop-and-actions.js';

export function drawDockScreen(G, ctx) {
  const log = G.dayLog[G.dayLog.length - 1];
  const d = SEASON_DAYS[log.day];
  drawScene(G, ctx, d.water, { weather: G.forecast[log.day].pm, clock: 17 * 60 + 40, showBuoys: false, menu: true });
  dimBackdrop(ctx, 0.5);
  // green header: payday at the dock (orange = morning plan, navy = Fishdex)
  const hg = ctx.createLinearGradient(0, 14, 0, 110); hg.addColorStop(0, '#34c06a'); hg.addColorStop(1, '#1f9a4a');
  panel(ctx, 20, 14, 1240, 96, { fill: hg });
  text(ctx, `DAY ${log.day + 1} · +${money(log.earned)} EARNED`, 40, 80, { size: 54, heavy: true, color: '#ffffff', stroke: '#14283a', lw: 5, max: 800 });
  text(ctx, `TARGET $${log.target} ✓ MET`, 1240, 52, { size: 26, heavy: true, align: 'right', color: '#fff3c4', stroke: '#14283a', lw: 4 });
  text(ctx, `${WATERS[d.water].name} · BANK ${money(G.money)}`, 1240, 88, { size: 20, heavy: true, align: 'right', color: '#ffffff', max: 420 });
  // catch log
  panel(ctx, 20, 124, 560, 600);
  text(ctx, "TODAY'S CATCH LOG", 40, 160, { size: 26, heavy: true });
  text(ctx, `${log.count} fish · ${log.kg.toFixed(1)} kg`, 560, 160, { size: 20, align: 'right', color: '#5a6a7a' });
  const rows = log.catches.slice(-8);
  rows.forEach((e, i) => {
    const y = 194 + i * 34;
    if (i % 2 === 0) { ctx.fillStyle = 'rgba(47,134,216,0.08)'; ctx.fillRect(30, y - 17, 540, 34); }
    text(ctx, e.time, 40, y + 6, { size: 15, color: '#5a6a7a', bold: false });
    drawFish(ctx, SPECIES_BY_ID[e.id], 124, y, 50);
    const tag = (e.record ? ' ★' : '') + (e.rush ? ' ×2' : '') + (e.orders ? ' · ORDER ✓' : '');
    text(ctx, e.name + tag, 160, y + 7, { size: 18, max: 230, color: e.rush || e.orders ? '#d0561a' : INK });
    text(ctx, `${e.kg.toFixed(2)} kg`, 470, y + 7, { size: 18, align: 'right' });
    text(ctx, `+${money(e.value)}`, 560, y + 7, { size: 20, heavy: true, align: 'right', color: '#1f9a4a' });
  });
  if (log.catches.length > rows.length) text(ctx, `… and ${log.catches.length - rows.length} earlier catches`, 40, 466, { size: 14, color: '#5a6a7a' });
  // the three dock orders: filled ones paid their bonus, the others are marked missed
  const orders = log.orders || [];
  text(ctx, `DOCK ORDERS · ${orders.filter((o) => o.done).length}/3 FILLED`, 40, 498, { size: 20, heavy: true, color: '#d0561a' });
  orders.forEach((o, i) => {
    const y = 530 + i * 31;
    ctx.fillStyle = o.done ? '#3ac45a' : '#c8d0d6'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(52, y - 6, 11, 0, 7); ctx.fill(); ctx.stroke();
    text(ctx, o.done ? '✓' : '✗', 52, y - 5, { size: 14, heavy: true, align: 'center', base: 'middle', color: '#fff' });
    text(ctx, `${o.who}: ${o.text}`, 72, y, { size: 17, max: 380, color: o.done ? INK : '#7a8a96' });
    text(ctx, o.done ? `+${money(o.bonus)}` : o.need > 1 ? `${o.got}/${o.need} · missed` : 'missed', 560, y, { size: o.done ? 20 : 15, heavy: o.done, align: 'right', color: o.done ? '#1f9a4a' : '#7a8a96' });
  });
  // the day's event gets the line under the orders (it explains a doubled price or a busy afternoon)
  if (log.event) text(ctx, log.event, 40, 628, { size: 16, heavy: true, color: '#d0561a', max: 530 });
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(36, 642); ctx.lineTo(564, 642); ctx.stroke();
  const sales = log.sales ?? log.earned;
  text(ctx, `SALES +${money(sales)} · ORDER BONUSES +${money(log.earned - sales)}`, 40, 670, { size: 17, color: '#3a4a5a', max: 520 });
  text(ctx, 'PAID AT THE DOCK', 40, 708, { size: 20, heavy: true });
  text(ctx, `+${money(log.earned)}`, 560, 710, { size: 30, heavy: true, align: 'right', color: '#1f9a4a' });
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
