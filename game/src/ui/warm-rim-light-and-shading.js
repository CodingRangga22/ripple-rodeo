// WARM RIM LIGHT AND SHADING: draws a figure (the angler, the leaping fish) offscreen, washes it warm on the side facing
// the sun and cool on the far side, then adds a real rim light: the figure's own silhouette minus itself shifted toward
// the sun leaves a thin glowing edge on exactly the sides the low sun catches. Falls back to a plain draw off-browser.
let A = null, B = null;

function ensure(w, h) {
  if (!A) { A = document.createElement('canvas'); B = document.createElement('canvas'); }
  for (const c of [A, B]) { if (c.width < w) c.width = w; if (c.height < h) c.height = h; }
}

/** '#rrggbb' + alpha -> 'rgba(...)' */
function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

/**
 * drawLit(ctx, box, light, draw): `draw(c)` paints the figure in screen coordinates onto context `c`; `box` bounds it
 * ({ x, y, w, h }); `light` is { x, y, rim, strength } from sceneLight (sun position, warm colour, 0.5 noon .. 1 dawn/dusk).
 */
export function drawLit(ctx, box, light, draw) {
  if (typeof document === 'undefined') { draw(ctx); return; }
  const w = Math.ceil(box.w), h = Math.ceil(box.h), s = light.strength;
  ensure(w, h);
  const a = A.getContext('2d'), b = B.getContext('2d');
  a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'source-over'; a.clearRect(0, 0, A.width, A.height);
  a.setTransform(1, 0, 0, 1, -box.x, -box.y); draw(a); a.setTransform(1, 0, 0, 1, 0, 0);
  // direction toward the sun from the figure's centre
  let ux = light.x - (box.x + w / 2), uy = light.y - (box.y + h / 2);
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  // rim: silhouette tinted warm, minus the silhouette shifted toward the sun
  b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'source-over'; b.clearRect(0, 0, B.width, B.height);
  b.drawImage(A, 0, 0);
  b.globalCompositeOperation = 'source-in'; b.fillStyle = light.rim; b.fillRect(0, 0, B.width, B.height);
  b.globalCompositeOperation = 'destination-out'; b.drawImage(A, -ux * 4.5, -uy * 4.5);
  b.globalCompositeOperation = 'source-over';
  // shading: cool shade away from the sun, warm wash toward it, only where the figure is
  a.globalCompositeOperation = 'source-atop';
  const g = a.createLinearGradient(w / 2 - ux * w / 2, h / 2 - uy * h / 2, w / 2 + ux * w / 2, h / 2 + uy * h / 2);
  g.addColorStop(0, `rgba(30,24,80,${0.26 * s})`); g.addColorStop(0.5, 'rgba(0,0,0,0)'); g.addColorStop(1, rgba(light.rim, 0.32 * s));
  a.fillStyle = g; a.fillRect(0, 0, w, h);
  a.globalCompositeOperation = 'source-over';
  ctx.drawImage(A, 0, 0, w, h, box.x, box.y, w, h);
  ctx.save(); ctx.globalAlpha = Math.min(1, 0.55 + 0.45 * s); ctx.drawImage(B, 0, 0, w, h, box.x, box.y, w, h); ctx.restore();
}
