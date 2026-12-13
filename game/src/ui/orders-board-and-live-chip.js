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

/** The live chip on the fishing screen: the three orders, ticking off as fish land. Sits in the sky at the top left. */
export function drawOrdersChip(G, ctx) {
  if (!G.orders || !G.orders.length) return;
  const x = 12, y = 186, w = 372, rowH = 25, done = G.orders.filter((o) => o.done).length;
  panel(ctx, x, y, w, 34 + rowH * 3, { fill: 'rgba(255,250,236,0.94)', r: 14, lw: 3 });
  text(ctx, `ORDERS · ${done}/3 FILLED`, x + 12, y + 23, { size: 16, heavy: true, color: '#d0561a' });
  text(ctx, 'bonus', x + w - 12, y + 22, { size: 13, align: 'right', color: '#5a6a7a' });
  G.orders.forEach((o, i) => {
    const ry = y + 44 + i * rowH;
    badge(ctx, o, x + 22, ry - 1, 10);
    text(ctx, o.text, x + 40, ry + 5, { size: 16, heavy: true, max: 228, color: o.done ? '#1f9a4a' : INK });
    text(ctx, `+${money(o.bonus)}`, x + w - 58, ry + 5, { size: 16, heavy: true, align: 'right', color: '#1f9a4a' });
    text(ctx, orderStatus(o), x + w - 12, ry + 5, { size: 14, heavy: true, align: 'right', color: o.done ? '#1f9a4a' : '#5a6a7a' });
  });
}
