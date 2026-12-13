// Small drawing kit shared by every screen: rounded panels, outlined text, buttons that register click areas.
export const FONT = "'Trebuchet MS', 'Segoe UI', Verdana, sans-serif";
export const HEAVY = "'Arial Black', 'Segoe UI Black', 'Trebuchet MS', sans-serif";
export const INK = '#16324a';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Dims the world behind a menu screen so its opaque panels sit on a calm backdrop (no scenery peeking through). */
export function dimBackdrop(ctx, alpha = 0.5) {
  ctx.fillStyle = `rgba(10,36,60,${alpha})`; ctx.fillRect(0, 0, 1280, 800);
}

export function panel(ctx, x, y, w, h, { fill = '#fbfdff', stroke = INK, r = 14, lw = 3, shadow = true } = {}) {
  ctx.save();
  if (shadow) { ctx.shadowColor = 'rgba(10,40,70,0.28)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4; }
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill; ctx.fill();
  ctx.restore();
  if (stroke) { roundRect(ctx, x, y, w, h, r); ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); }
}

export function text(ctx, str, x, y, { size = 18, color = INK, align = 'left', base = 'alphabetic', heavy = false, bold = true, stroke = null, lw = 4, max = 0 } = {}) {
  const font = (s) => `${bold ? (heavy ? '900' : '700') : '400'} ${s}px ${heavy ? HEAVY : FONT}`;
  ctx.font = font(size);
  ctx.textAlign = align; ctx.textBaseline = base;
  if (max) {
    let s = size;
    while (ctx.measureText(str).width > max && s > 9) { s -= 1; ctx.font = font(s); }
  }
  if (stroke) { ctx.lineJoin = 'round'; ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.strokeText(str, x, y); }
  ctx.fillStyle = color; ctx.fillText(str, x, y);
  return ctx.measureText(str).width;
}

/** Draws a button and registers its click area on G.buttons (cleared each frame). */
export function button(G, ctx, label, x, y, w, h, onClick, { color = '#ff7a2f', ink = '#ffffff', size = 22, sub = '', disabled = false, selected = false } = {}) {
  panel(ctx, x, y, w, h, { fill: disabled ? '#b9c4cc' : color, stroke: selected ? '#ffe14a' : INK, lw: selected ? 5 : 3, r: 12 });
  ctx.save(); roundRect(ctx, x + 4, y + 4, w - 8, h * 0.42, 9); ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fill(); ctx.restore();
  text(ctx, label, x + w / 2, y + (sub ? h * 0.42 : h / 2 + 1), { size, color: ink, align: 'center', base: 'middle', heavy: true, stroke: 'rgba(0,0,0,0.25)', lw: 3, max: w - 14 });
  if (sub) text(ctx, sub, x + w / 2, y + h * 0.77, { size: Math.round(size * 0.62), color: ink, align: 'center', base: 'middle', max: w - 12 });
  if (!disabled && onClick) G.buttons.push({ x, y, w, h, onClick });
}

export function bar(ctx, x, y, w, h, frac, color, { back = 'rgba(22,50,74,0.18)', r = 6 } = {}) {
  roundRect(ctx, x, y, w, h, r); ctx.fillStyle = back; ctx.fill();
  if (frac > 0) { roundRect(ctx, x, y, Math.max(r * 2, w * Math.min(1, frac)), h, r); ctx.fillStyle = color; ctx.fill(); }
  roundRect(ctx, x, y, w, h, r); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
}

export function chip(ctx, label, x, y, color, { size = 14, ink = '#fff' } = {}) {
  ctx.font = `700 ${size}px ${FONT}`;
  const w = ctx.measureText(label).width + size;
  roundRect(ctx, x, y, w, size + 10, (size + 10) / 2); ctx.fillStyle = color; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
  text(ctx, label, x + w / 2, y + (size + 10) / 2 + 1, { size, color: ink, align: 'center', base: 'middle' });
  return w;
}

export const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
export const kgText = (kg) => `${kg.toFixed(kg >= 10 ? 1 : 2)} KG`;
