// SHALLOWS LIFE: the near water between the pier and the spots is alive but quiet: small fish shadows drifting,
// slow rings where something rises, and lily pads on fresh water (floating sea lettuce on the coast).
// Pure decoration: nothing here is a bite, so it never competes with the bite-rhythm ripples.
import { SPECIES } from '../fish/species-33-plus-3-legendaries.js';
import { drawFish } from '../fish/draw-fish-by-species.js';
import { WATERS } from '../fish/species-33-plus-3-legendaries.js';

// placed in the near water below the cue banner slot, clear of the three spot buoys
const SHADOWS = [{ x: 560, y: 612, len: 54, sp: 0.5 }, { x: 350, y: 548, len: 46, sp: -0.4 }, { x: 610, y: 520, len: 38, sp: 0.3 }];
const RINGS = [{ x: 480, y: 625, ph: 0 }, { x: 330, y: 615, ph: 0.45 }];
const PADS = [{ x: 352, y: 492, r: 26 }, { x: 390, y: 506, r: 17 }, { x: 560, y: 560, r: 22 }];

function lilyPad(ctx, x, y, r, sea) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.42);
  ctx.fillStyle = sea ? '#5fae5a' : '#4caf50'; ctx.strokeStyle = sea ? '#2f6e34' : '#256b2c'; ctx.lineWidth = 3;
  ctx.beginPath();
  if (sea) { for (let a = 0; a <= 7; a += 0.35) { const rr = r * (0.8 + 0.2 * Math.sin(a * 5)); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } }
  else { ctx.moveTo(0, 0); ctx.arc(0, 0, r, 0.35, Math.PI * 2 - 0.05); }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

export function drawShallowsLife(G, ctx, waterIdx) {
  const water = WATERS[waterIdx], sea = water.id === 'coast', t = G.time;
  const locals = SPECIES.filter((s) => s.water === water.id && s.rarity === 'common');
  SHADOWS.forEach((s, i) => {
    const sp = locals[i % locals.length] || SPECIES[0];
    const dx = Math.sin(t * 0.3 + i * 2) * 30;
    drawFish(ctx, sp, s.x + dx, s.y, s.len, { flip: Math.cos(t * 0.3 + i * 2) * s.sp < 0, alpha: 0.22, silhouette: true, wiggle: t * 6 });
  });
  for (const r of RINGS) {
    const k = ((t * 0.35 + r.ph) % 1);
    ctx.strokeStyle = `rgba(255,255,255,${0.6 * (1 - k)})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, 8 + k * 46, (8 + k * 46) * 0.3, 0, 0, 7); ctx.stroke();
  }
  for (const p of PADS) lilyPad(ctx, p.x, p.y, p.r, sea);
}
