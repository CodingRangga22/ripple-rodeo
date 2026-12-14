// UNDERWATER CUT-AWAY: the lower part of the fishing view seen through the glass below the waterline: sun shafts,
// a sand / gravel / mud bottom with rocks, coral and kelp ribbons (reeds and waterweed on fresh water), schools and
// single fish of this water's species swimming at different depths, and rising bubbles. Pure decoration.
import { SPECIES, WATERS } from '../fish/species-33-plus-3-legendaries.js';
import { drawFish } from '../fish/draw-fish-by-species.js';

/** Per water: the cut-away's colours from just under the surface to the bottom, and the bottom itself. */
const DEEP = [
  { water: ['#3fb8c0', '#1f86a8', '#155a86'], bottom: '#b8a070', bottomHi: '#d8c290', weed: '#4f9a3c', weedEdge: '#2a5a20' },
  { water: ['#4aa6e0', '#2a72c0', '#1a4a90'], bottom: '#7a8a5a', bottomHi: '#9aaa72', weed: '#3f8a4a', weedEdge: '#1f4a28' },
  { water: ['#36c6cc', '#1a8cbc', '#1a5a9a'], bottom: '#e8c98a', bottomHi: '#fae2ae', weed: '#7a7a26', weedEdge: '#3e4614' },
];

/** One kelp / weed frond: a tapering ribbon that waves along its length and leans with the current. */
export function kelpFrond(ctx, bx, by, h, ph, k, fill, edge) {
  const N = 14, left = [], right = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, lean = u * u * 30 + k * u * 6;
    const x = bx + lean + Math.sin(u * 7 + ph * 1.6) * 7 * u, y = by - u * h;
    const w = 8 * (1 - u * 0.75) * (0.8 + 0.2 * Math.sin(u * 13 + ph));
    left.push([x - w, y]); right.push([x + w, y]);
  }
  ctx.beginPath(); ctx.moveTo(...left[0]);
  for (const p of left) ctx.lineTo(...p);
  for (let i = N; i >= 0; i--) ctx.lineTo(...right[i]);
  ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = edge; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.strokeStyle = 'rgba(230,220,140,0.55)'; ctx.lineWidth = 1.5; // light midrib
  ctx.beginPath(); for (let i = 0; i <= N; i++) { const mx = (left[i][0] + right[i][0]) / 2, my = left[i][1]; i ? ctx.lineTo(mx, my) : ctx.moveTo(mx, my); } ctx.stroke();
}

function coral(ctx, x, y, c, s = 1) {
  ctx.save(); ctx.lineCap = 'round';
  const tips = [-1.1, -0.5, 0.1, 0.7, 1.2];
  const branch = () => { for (const a of tips) { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + a * 12 * s, y - 20 * s, x + a * 20 * s, y - (34 - Math.abs(a) * 6) * s); ctx.stroke(); } };
  ctx.strokeStyle = '#7a2a4a'; ctx.lineWidth = 9 * s; branch();
  ctx.strokeStyle = c; ctx.lineWidth = 6 * s; branch();
  ctx.fillStyle = c; for (const a of tips) { ctx.beginPath(); ctx.arc(x + a * 20 * s, y - (34 - Math.abs(a) * 6) * s, 5 * s, 0, 7); ctx.fill(); }
  ctx.restore();
}

function rock(ctx, x, y, w, h) {
  const g = ctx.createLinearGradient(x - w, y - h, x + w, y);
  g.addColorStop(0, '#9fb0c0'); g.addColorStop(1, '#4a5a70');
  ctx.fillStyle = g; ctx.strokeStyle = '#2a3a50'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x, y, w, h, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
}

/** Fish that live here, in shapes that read as fish at a glance (no round flatfish or puffers). */
function residents(waterIdx) {
  const id = WATERS[waterIdx].id, ok = (s) => s.water === id && !['flounder', 'puffer'].includes(s.look.body);
  const common = SPECIES.filter((s) => ok(s) && s.rarity === 'common');
  const bigger = SPECIES.filter((s) => ok(s) && (s.rarity === 'uncommon' || s.rarity === 'rare'));
  return { common, bigger: bigger.length ? bigger : common };
}

/** Draws the cut-away between the waterline and the bottom. `light` carries the sun's x and the dawn/dusk tint. */
export function drawUnderwaterCutaway(G, ctx, waterIdx, top, bottom, light) {
  const D = DEEP[waterIdx], t = G.time, h = bottom - top;
  ctx.save();
  ctx.beginPath(); ctx.rect(0, top, 1280, h); ctx.clip();
  // water column, lit from above
  let g = ctx.createLinearGradient(0, top, 0, bottom);
  g.addColorStop(0, D.water[0]); g.addColorStop(0.45, D.water[1]); g.addColorStop(1, D.water[2]);
  ctx.fillStyle = g; ctx.fillRect(0, top, 1280, h);
  if (light.tint) { g = ctx.createLinearGradient(0, top, 0, top + h * 0.6); g.addColorStop(0, light.tint); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, top, 1280, h * 0.6); }
  // sun shafts slanting down and away from the sun
  const lean = light.sx > 640 ? -1 : 1;
  for (let i = 0; i < 7; i++) {
    const x = 90 + i * 190 + Math.sin(t * 0.35 + i * 1.7) * 18, w = 26 + (i % 3) * 16;
    g = ctx.createLinearGradient(0, top, 0, bottom);
    g.addColorStop(0, light.shaft); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x + w, top); ctx.lineTo(x + w * 2.4 + lean * 120, bottom); ctx.lineTo(x + w * 0.4 + lean * 120, bottom); ctx.closePath(); ctx.fill();
  }
  // caustic light just under the surface
  ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 2;
  for (let r = 0; r < 3; r++) {
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 16) ctx.lineTo(x, top + 12 + r * 14 + Math.sin(x * 0.035 + t * 1.6 + r * 2) * 4);
    ctx.stroke();
  }
  const { common, bigger } = residents(waterIdx);
  // far school high in the water, small and a little faded
  if (common.length) school(ctx, common[0], t, 560, top + 44, 30, 8, 0.85, false);
  // seabed
  const by = bottom - 34;
  ctx.fillStyle = D.bottom; ctx.beginPath(); ctx.moveTo(0, bottom);
  for (let x = 0; x <= 1280; x += 32) ctx.lineTo(x, by + Math.sin(x * 0.012 + waterIdx) * 9 + Math.sin(x * 0.05) * 3);
  ctx.lineTo(1280, bottom); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = D.bottomHi; ctx.lineWidth = 3; ctx.beginPath();
  for (let x = 0; x <= 1280; x += 32) ctx.lineTo(x, by + Math.sin(x * 0.012 + waterIdx) * 9 + Math.sin(x * 0.05) * 3);
  ctx.stroke();
  for (const [x, w, rh] of [[470, 34, 20], [520, 20, 12], [880, 40, 24], [1210, 30, 18]]) rock(ctx, x, by + 14, w, rh);
  // plants: kelp on the coast, reeds and waterweed on fresh water
  const weeds = (waterIdx === 2 ? [[330, 0.72], [372, 0.56], [1010, 0.66], [1052, 0.5], [1236, 0.74]] : [[320, 0.56], [360, 0.44], [990, 0.5], [1220, 0.6]]).map(([x, f]) => [x, f * h]);
  weeds.forEach(([x, wh], i) => kelpFrond(ctx, x, by + 22, wh, t * 0.8 + i * 1.3, (i % 3) - 1, i % 2 ? D.weed : shade(D.weed), D.weedEdge));
  if (waterIdx === 2) {
    coral(ctx, 420, by + 18, '#ff6f86'); coral(ctx, 600, by + 20, '#ff9a4a', 0.8); coral(ctx, 1130, by + 16, '#e85aa8', 1.1);
    for (const [x, c] of [[700, '#ffd0dc'], [760, '#ffffff'], [940, '#ffc89a']]) shell(ctx, x, by + 22, c);
  } else {
    ctx.fillStyle = waterIdx === 0 ? '#8a8a8a' : '#5a6a4a';
    for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.ellipse(380 + i * 47 + (i % 3) * 9, by + 22 + (i % 2) * 5, 7 + (i % 3) * 2, 4, 0, 0, 7); ctx.fill(); }
  }
  // single bigger fish at their own depths: behind the pier posts, mid-left, under the splash, centre-right, low right
  const pick = (i) => bigger[i % bigger.length];
  cruiser(ctx, pick(3), t, 190, top + h * 0.36, 78, false);
  cruiser(ctx, pick(0), t, 690, top + h * 0.34, 100, false);
  cruiser(ctx, pick(2), t, 880, top + h * 0.44, 88, true);
  cruiser(ctx, pick(4), t, 1120, top + h * 0.3, 108, true);
  cruiser(ctx, pick(1), t, 1140, top + h * 0.7, 84, true);
  // the near school, big and close to the glass
  if (common.length > 1) school(ctx, common[1], t, 560, top + h * 0.57, 52, 7, 1, true);
  // drifting particles catching the light
  ctx.fillStyle = 'rgba(255,245,220,0.55)';
  for (let i = 0; i < 46; i++) {
    const x = (i * 211 + t * (4 + (i % 5))) % 1300 - 10, y = top + 12 + ((i * 89 + Math.sin(t * 0.5 + i) * 6) % (h - 50));
    ctx.beginPath(); ctx.arc(x, y, 1.2 + (i % 3) * 0.7, 0, 7); ctx.fill();
  }
  // bubbles rising from the bed and the plants
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.8;
  for (let i = 0; i < 16; i++) {
    const ph = (t * (0.25 + (i % 4) * 0.05) + i * 0.37) % 1, x0 = [340, 380, 470, 610, 900, 1030, 1150, 1230][i % 8];
    const x = x0 + Math.sin(ph * 9 + i) * 6, y = by - ph * (h - 40);
    ctx.beginPath(); ctx.arc(x, y, 2 + (i % 3) * 1.4, 0, 7); ctx.stroke();
  }
  // depth haze toward the bottom
  g = ctx.createLinearGradient(0, top, 0, bottom); g.addColorStop(0, 'rgba(10,30,70,0)'); g.addColorStop(1, 'rgba(10,30,70,0.18)');
  ctx.fillStyle = g; ctx.fillRect(0, top, 1280, h);
  ctx.restore();
}

const shade = (hex) => '#' + hex.slice(1).match(/../g).map((c) => Math.max(0, parseInt(c, 16) - 30).toString(16).padStart(2, '0')).join('');

function shell(ctx, x, y, c) {
  ctx.fillStyle = c; ctx.strokeStyle = '#a0704a'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(x, y, 8, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  for (const a of [-0.6, 0, 0.6]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(a) * 8, y - Math.cos(a) * 8); ctx.stroke(); }
}

/** A school: `n` fish of one species in loose formation, milling around its home spot at its own depth. */
function school(ctx, sp, t, x, y, len, n, alpha, flip) {
  const x0 = x + Math.sin(t * 0.3 + x) * 40, dir = flip ? -1 : 1;
  for (let i = 0; i < n; i++) {
    const dx = (i % 4) * len * 1.1 + Math.floor(i / 4) * len * 0.5, dy = Math.floor(i / 4) * len * 0.45 + (i % 2) * len * 0.22 + Math.sin(t * 2 + i) * 2;
    drawFish(ctx, sp, x0 - dir * dx, y + dy, len * (0.9 + (i % 3) * 0.08), { flip, alpha, wiggle: t * 9 + i });
  }
}

/** One bigger fish cruising slowly back and forth around its home spot, with a soft shadow on the bed below. */
function cruiser(ctx, sp, t, x, y, len, flip) {
  const cx = x + Math.sin(t * 0.25 + x) * 50, cy = y + Math.sin(t * 0.8 + x) * 6;
  drawFish(ctx, sp, cx, cy, len, { flip, alpha: 0.96, wiggle: t * 5 });
}
