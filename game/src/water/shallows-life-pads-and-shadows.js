// SHALLOWS LIFE: the near water between the pier and the spots is alive but quiet: small fish shadows drifting,
// slow rings where something rises, lily pads on the river and lake, and on the coast sea foam, kelp tips, coral and shells.
// Pure decoration: nothing here is a bite, so it never competes with the bite-rhythm ripples.
import { SPECIES } from '../fish/species-33-plus-3-legendaries.js';
import { drawFish } from '../fish/draw-fish-by-species.js';
import { WATERS } from '../fish/species-33-plus-3-legendaries.js';

// fish swimming below the surface near the spot flags (clear of the cue banner slot), shaded so they read as fish
const SHADOWS = [{ x: 520, y: 592, len: 62, sp: 0.5 }, { x: 500, y: 506, len: 48, sp: -0.4 }, { x: 790, y: 478, len: 46, sp: 0.3 }, { x: 640, y: 612, len: 40, sp: -0.3 }];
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

/** One kelp frond: a tapering olive-brown ribbon that waves along its length and leans with the current. */
function kelpFrond(ctx, bx, by, h, ph, k) {
  const N = 12, left = [], right = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, lean = u * u * 26 + k * u * 6;
    const x = bx + lean + Math.sin(u * 7 + ph * 1.6) * 6 * u, y = by - u * h;
    const w = 7.5 * (1 - u * 0.75) * (0.8 + 0.2 * Math.sin(u * 13 + ph));
    left.push([x - w, y]); right.push([x + w, y]);
  }
  ctx.beginPath(); ctx.moveTo(...left[0]);
  for (const p of left) ctx.lineTo(...p);
  for (const p of right.reverse()) ctx.lineTo(...p);
  ctx.closePath();
  ctx.fillStyle = k === 0 ? '#8a7a2a' : '#6f7a26'; ctx.fill();
  ctx.strokeStyle = '#3e4614'; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke();
  // a lighter midrib
  ctx.strokeStyle = 'rgba(214,200,110,0.7)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); left.forEach((p, i) => { const r = right[N - i]; const mx = (p[0] + r[0]) / 2, my = p[1]; i ? ctx.lineTo(mx, my) : ctx.moveTo(mx, my); }); ctx.stroke();
}

/** Coast shallows: kelp fronds, foam lines, pink coral by the pier rocks and shells on the sandbar. */
function coastShallows(ctx, t) {
  ctx.save(); ctx.lineCap = 'round';
  // coral heads under the surface by the pier rocks
  for (const [x, y, c] of [[338, 646, '#ff6f86'], [446, 650, '#ff9a4a'], [560, 648, '#e85aa8']]) {
    ctx.strokeStyle = '#7a2a4a'; ctx.lineWidth = 9;
    const branch = () => { for (const a of [-1.1, -0.5, 0.1, 0.7, 1.2]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + a * 12, y - 20, x + a * 20, y - 34 + Math.abs(a) * 6); ctx.stroke(); } };
    branch(); ctx.strokeStyle = c; ctx.lineWidth = 6; branch();
    ctx.fillStyle = c; for (const a of [-1.1, -0.5, 0.1, 0.7, 1.2]) { ctx.beginPath(); ctx.arc(x + a * 20, y - 34 + Math.abs(a) * 6, 5, 0, 7); ctx.fill(); }
  }
  // kelp: wavy ribbon fronds rising from below and leaning with the current toward the open water
  for (const [x, y] of [[352, 500], [392, 514], [566, 556]]) {
    for (let k = -1; k <= 1; k++) kelpFrond(ctx, x + k * 9, y + 34, 58 + k * 8, t + k * 1.3 + x * 0.01, k);
  }
  // sea foam lines
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3;
  for (const [x, y, w] of [[300, 628, 120], [600, 640, 150], [1010, 488, 110], [1190, 486, 70]]) {
    ctx.beginPath(); for (let u = 0; u <= w; u += 10) ctx.lineTo(x + u, y + Math.sin(u * 0.2 + t * 2) * 3); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; for (let u = 6; u < w; u += 22) { ctx.beginPath(); ctx.arc(x + u, y - 3, 3, 0, 7); ctx.fill(); }
  }
  // shells on the sandbar
  for (const [x, y, c] of [[1080, 468, '#ffd0dc'], [1130, 474, '#ffffff'], [1200, 466, '#ffc89a']]) {
    ctx.fillStyle = c; ctx.strokeStyle = '#a0704a'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(x, y, 7, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    for (const a of [-0.6, 0, 0.6]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(a) * 7, y - Math.cos(a) * 7); ctx.stroke(); }
  }
  ctx.restore();
}

export function drawShallowsLife(G, ctx, waterIdx) {
  const water = WATERS[waterIdx], sea = water.id === 'coast', t = G.time;
  const locals = SPECIES.filter((s) => s.water === water.id && s.rarity === 'common' && !['flounder', 'puffer'].includes(s.look.body));
  SHADOWS.forEach((s, i) => {
    const sp = locals[i % locals.length] || SPECIES[0];
    const dx = Math.sin(t * 0.3 + i * 2) * 30;
    // a soft shadow below, then the fish itself half-faded into the water
    ctx.fillStyle = 'rgba(8,40,70,0.22)'; ctx.beginPath(); ctx.ellipse(s.x + dx, s.y + s.len * 0.22, s.len * 0.45, s.len * 0.08, 0, 0, 7); ctx.fill();
    drawFish(ctx, sp, s.x + dx, s.y, s.len, { flip: Math.cos(t * 0.3 + i * 2) * s.sp < 0, alpha: 0.6, wiggle: t * 6 });
  });
  for (const r of RINGS) {
    const k = ((t * 0.35 + r.ph) % 1);
    ctx.strokeStyle = `rgba(255,255,255,${0.6 * (1 - k)})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, 8 + k * 46, (8 + k * 46) * 0.3, 0, 0, 7); ctx.stroke();
  }
  if (sea) coastShallows(ctx, t);
  else for (const p of PADS) lilyPad(ctx, p.x, p.y, p.r, false);
}
