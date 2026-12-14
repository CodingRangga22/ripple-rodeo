// SHALLOWS LIFE on the surface band near the pier: slow rings where something rises, lily pads on the river and lake,
// and on the coast foam lines and shells on the sandbar. (What swims below is drawn by the underwater cut-away.)
// Pure decoration: nothing here is a bite, so it never competes with the bite-rhythm ripples.
import { WATERS } from '../fish/species-33-plus-3-legendaries.js';
import { WATERLINE } from './scene-sky-water-shore.js';

const RINGS = [{ x: 480, y: WATERLINE - 18, ph: 0 }, { x: 640, y: WATERLINE - 34, ph: 0.45 }];
const PADS = [{ x: 352, y: WATERLINE - 22, r: 22 }, { x: 392, y: WATERLINE - 12, r: 15 }, { x: 560, y: WATERLINE - 30, r: 18 }];

function lilyPad(ctx, x, y, r) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.36);
  ctx.fillStyle = '#4caf50'; ctx.strokeStyle = '#256b2c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, 0.35, Math.PI * 2 - 0.05);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

/** Coast surface: foam lines rolling in on the band, and shells on the sandbar. */
function coastSurface(ctx, t) {
  ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2.5;
  for (const [x, y, w] of [[310, WATERLINE - 14, 120], [620, WATERLINE - 24, 150], [1030, WATERLINE - 54, 100], [1200, WATERLINE - 56, 60]]) {
    ctx.beginPath(); for (let u = 0; u <= w; u += 10) ctx.lineTo(x + u, y + Math.sin(u * 0.2 + t * 2) * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; for (let u = 6; u < w; u += 22) { ctx.beginPath(); ctx.arc(x + u, y - 2, 2.4, 0, 7); ctx.fill(); }
  }
  for (const [x, c] of [[1090, '#ffd0dc'], [1140, '#ffffff'], [1200, '#ffc89a']]) {
    const y = WATERLINE - 66;
    ctx.fillStyle = c; ctx.strokeStyle = '#a0704a'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(x, y, 5, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

export function drawShallowsLife(G, ctx, waterIdx) {
  const sea = WATERS[waterIdx].id === 'coast', t = G.time;
  for (const r of RINGS) {
    const k = ((t * 0.35 + r.ph) % 1);
    ctx.strokeStyle = `rgba(255,255,255,${0.6 * (1 - k)})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, 8 + k * 40, (8 + k * 40) * 0.25, 0, 0, 7); ctx.stroke();
  }
  if (sea) coastSurface(ctx, t);
  else for (const p of PADS) lilyPad(ctx, p.x, p.y, p.r);
}
