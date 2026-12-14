// Dock orders on screen: the ORDERS BOARD on the morning plan screen (who wants what, the bonus, which spot or
// hour it points to) and the live ORDERS chip on the fishing screen that ticks off as fish land.
import { CUSTOMERS, orderStatus } from '../season/dock-orders-three-customers.js';
import { SPECIES_BY_ID } from '../fish/species-33-plus-3-legendaries.js';
import { drawFish } from '../fish/draw-fish-by-species.js';
import { panel, text, money, INK } from './draw-kit-panels-text-buttons.js';

function badge(ctx, o, x, y, r) {
  ctx.fillStyle = o.done ? '#3ac45a' : CUSTOMERS[o.who].color; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke();
  text(ctx, o.done ? '✓' : CUSTOMERS[o.who].name.split(' ').pop()[0], x, y + 1, { size: r * 1.1, heavy: true, align: 'center', base: 'middle', color: '#fff' });
}

/** The board on the plan screen: three customers, each order with its bonus and status. */
export function drawOrdersBoard(G, ctx, x, y, w, h) {
  panel(ctx, x, y, w, h, { fill: '#fffaec' });
  const done = (G.orders || []).filter((o) => o.done).length;
  text(ctx, "TODAY'S DOCK ORDERS", x + 16, y + 28, { size: 20, heavy: true, color: '#d0561a' });
  text(ctx, `bonus paid with today's sales · ${done}/3 filled`, x + w - 16, y + 27, { size: 15, align: 'right', color: '#5a6a7a' });
  const rowH = (h - 44) / 3;
  (G.orders || []).forEach((o, i) => {
    const ry = y + 44 + i * rowH + rowH / 2;
    if (i % 2 === 0) { ctx.fillStyle = 'rgba(208,86,26,0.07)'; ctx.fillRect(x + 8, ry - rowH / 2, w - 16, rowH); }
    badge(ctx, o, x + 30, ry, 15);
    text(ctx, CUSTOMERS[o.who].name.toUpperCase(), x + 54, ry - 5, { size: 13, heavy: true, color: CUSTOMERS[o.who].color });
    if (o.kind === 'species') drawFish(ctx, SPECIES_BY_ID[o.sp], x + w - 196, ry + 4, 56);
    text(ctx, o.text, x + 54, ry + 15, { size: 19, heavy: true, max: w - 330 });
    text(ctx, `+${money(o.bonus)}`, x + w - 92, ry + 8, { size: 24, heavy: true, align: 'right', color: '#1f9a4a' });
    text(ctx, orderStatus(o), x + w - 20, ry + 7, { size: 18, heavy: true, align: 'right', color: o.done ? '#1f9a4a' : '#5a6a7a' });
  });
}

/** The live chip on the fishing screen: one compact line under the money panel: three badges ticking off as fish
 *  land, n/3 filled, and the next open order with its bonus. */
export function drawOrdersChip(G, ctx) {
  if (!G.orders || !G.orders.length) return;
  const w = 428, x = 1268 - w, y = 84, h = 32, done = G.orders.filter((o) => o.done).length;
  const open = G.orders.find((o) => !o.done);
  panel(ctx, x, y, w, h, { fill: 'rgba(255,250,236,0.95)', r: 12, lw: 3 });
  text(ctx, 'ORDERS', x + 12, y + 22, { size: 15, heavy: true, color: '#d0561a', max: 74 });
  G.orders.forEach((o, i) => badge(ctx, o, x + 100 + i * 21, y + h / 2, 9));
  text(ctx, `${done}/3`, x + 160, y + 22, { size: 16, heavy: true, color: done === 3 ? '#1f9a4a' : INK });
  if (open) {
    text(ctx, `OPEN: ${open.text}`, x + 198, y + 22, { size: 15, heavy: true, max: 162 });
    text(ctx, `+${money(open.bonus)}`, x + w - 12, y + 22, { size: 16, heavy: true, align: 'right', color: '#1f9a4a' });
  } else text(ctx, 'ALL FILLED ✓', x + 190, y + 22, { size: 15, heavy: true, color: '#1f9a4a' });
}
