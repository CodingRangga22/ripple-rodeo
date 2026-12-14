// WARM RIM LIGHT AND SHADING: draws a figure (the angler, the leaping fish) offscreen and lights it by the sun of the
// hour, while its dark navy outline stays continuous all around so the figure never melts into a warm sky:
//  1. a soft dark halo and a 2 px navy ring hug the silhouette from outside;
//  2. the figure itself, washed cool away from the sun and gently warm toward it;
//  3. the rim light as a thin INNER highlight: a band a few px inside the sun-facing edge, so it sits within the outline
//     and never replaces it.
// Falls back to a plain draw off-browser.
let A = null, B = null, C = null;
const NAVY = '#0c1e36';

function ensure(w, h) {
  if (!A) { A = document.createElement('canvas'); B = document.createElement('canvas'); C = document.createElement('canvas'); }
  for (const c of [A, B, C]) { if (c.width < w) c.width = w; if (c.height < h) c.height = h; }
}

/** '#rrggbb' + alpha -> 'rgba(...)' */
function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

function reset(c) {
  const x = c.getContext('2d');
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, c.width, c.height);
  return x;
}

/**
 * drawLit(ctx, box, light, draw): `draw(c)` paints the figure in screen coordinates onto context `c`; `box` bounds it
 * ({ x, y, w, h }, leave a few px of margin); `light` is { x, y, rim, strength } from sceneLight.
 */
export function drawLit(ctx, box, light, draw) {
  if (typeof document === 'undefined') { draw(ctx); return; }
  const w = Math.ceil(box.w), h = Math.ceil(box.h), s = light.strength;
  ensure(w, h);
  const a = reset(A), b = reset(B), c = reset(C);
  a.setTransform(1, 0, 0, 1, -box.x, -box.y); draw(a); a.setTransform(1, 0, 0, 1, 0, 0);
  // direction toward the sun from the figure's centre
  let ux = light.x - (box.x + w / 2), uy = light.y - (box.y + h / 2);
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  // 1. outline ring: the silhouette grown by 2 px in eight directions, filled navy, laid down with a soft dark halo
  for (let i = 0; i < 8; i++) { const k = i * Math.PI / 4; c.drawImage(A, Math.cos(k) * 2, Math.sin(k) * 2); }
  c.globalCompositeOperation = 'source-in'; c.fillStyle = NAVY; c.fillRect(0, 0, C.width, C.height);
  ctx.save();
  ctx.shadowColor = 'rgba(6,14,40,0.45)'; ctx.shadowBlur = 14;
  ctx.drawImage(C, 0, 0, w, h, box.x, box.y, w, h);
  ctx.restore();
  // 3 (prepared first, from the clean figure). rim band: inside the figure, between 3.5 and 7 px in from the sun side:
  // where the figure still is 3.5 px toward the sun, but not 7 px toward it
  b.drawImage(A, -ux * 3.5, -uy * 3.5);
  b.globalCompositeOperation = 'destination-out'; b.drawImage(A, -ux * 7, -uy * 7);
  b.globalCompositeOperation = 'destination-in'; b.drawImage(A, 0, 0);
  b.globalCompositeOperation = 'source-in'; b.fillStyle = light.rim; b.fillRect(0, 0, B.width, B.height);
  // 2. shading: cool shade away from the sun, a light warm wash toward it (light enough that the outline stays dark)
  a.globalCompositeOperation = 'source-atop';
  const g = a.createLinearGradient(w / 2 - ux * w / 2, h / 2 - uy * h / 2, w / 2 + ux * w / 2, h / 2 + uy * h / 2);
  g.addColorStop(0, `rgba(30,24,80,${0.24 * s})`); g.addColorStop(0.5, 'rgba(0,0,0,0)'); g.addColorStop(1, rgba(light.rim, 0.16 * s));
  a.fillStyle = g; a.fillRect(0, 0, w, h);
  a.globalCompositeOperation = 'source-over';
  ctx.drawImage(A, 0, 0, w, h, box.x, box.y, w, h);
  ctx.save(); ctx.globalAlpha = Math.min(1, 0.5 + 0.4 * s); ctx.drawImage(B, 0, 0, w, h, box.x, box.y, w, h); ctx.restore();
}
