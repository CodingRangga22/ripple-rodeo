// The angler on the pier, the rod (bending with line tension), the line (sag when slack, glowing red near SNAP)
// and the hooked fish at the end of it: under the surface, or leaping clear with a splash.
import { drawFish, fishMouthPoint } from '../fish/draw-fish-by-species.js';
import { waterPoint, sceneLight, WATERLINE } from '../water/scene-sky-water-shore.js';
import { drawBobber } from '../water/ripple-rhythm-on-water.js';
import { drawLit } from './warm-rim-light-and-shading.js';

// The angler is drawn in its own small frame (feet at 172,588), lifted onto the pier deck at the waterline and scaled
// up from the feet so it reads at thumbnail size; the rod starts at the scaled hands.
const LIFT = (WATERLINE - 22) - 588;
const FEET = { x: 172, y: 588 + LIFT }, ANGLER_SCALE = 1.4;
const HANDS_LOCAL = { x: 214, y: 500 };
const HANDS = { x: FEET.x + (HANDS_LOCAL.x - FEET.x) * ANGLER_SCALE, y: FEET.y + (HANDS_LOCAL.y - 588) * ANGLER_SCALE };
const ROD_LEN = 248;

// drawn size only (the fight never reads it): hooked fish are drawn large so the catch reads at thumbnail size
const HOOKED_DRAW_SCALE = 1.5;

/** The hooked fish's pose as drawn: position, length, facing and tilt (airborne fish pitch through the leap). */
function hookedPose(f) {
  const p = hookedFishPos(f), flip = f.style.dir < 0, air = f.leapH > 0.05;
  const angle = air ? (f.style.phaseT / (f.style.dur || 1) - 0.5) * 1.1 * (flip ? 1 : -1) : 0;
  return { ...p, y: air ? p.y : p.y + 6, flip, air, angle };
}

/** The exact point the line ties on: the hooked fish's mouth. */
export function hookedMouth(f) {
  const q = hookedPose(f);
  return fishMouthPoint(f.sp, q.x, q.y, q.len, q.angle, q.flip);
}

export function hookedFishPos(f) {
  const p = waterPoint(f.dist, f.lateral);
  const len = Math.min(375, (54 + Math.sqrt(f.kg) * 32) * HOOKED_DRAW_SCALE) * (1 - f.dist * 0.3);
  return { x: p.x, y: p.y - f.leapH * 74, len: f.leapH > 0.05 ? len * 0.9 : len }; // airborne: a touch smaller, clear of the HUD
}

function rodAngle(G) {
  switch (G.phase) {
    case 'charge': return -1.05 - G.power * 0.95;
    case 'flight': return -2.0 + Math.min(1, G.phaseT * 3.5) * 1.4;
    case 'wait': return -0.62;
    case 'fight': return -0.62; // low and forward, so the tip stays well clear of the top bar
    case 'landed': return -1.35;
    default: return -1.05;
  }
}

/** Where the line ends: bobber in flight / on the water, or the fish's mouth. */
function lineEnd(G, target) {
  if (G.phase === 'flight') {
    const k = Math.min(1, G.phaseT / 0.8), tip = target.tip;
    return { x: tip.x + (target.x - tip.x) * k, y: tip.y + (target.y - tip.y) * k - Math.sin(k * Math.PI) * 160 };
  }
  return target;
}

/** The angler, shaded and rim-lit by the sun of the hour. */
export function drawAngler(G, ctx, opts = {}) {
  drawLit(ctx, { x: FEET.x - 110, y: FEET.y - 280, w: 250, h: 296 }, sceneLight(G.clock), (c) => drawAnglerFigure(G, c, opts));
}

function drawAnglerFigure(G, ctx, { pose = 'fish' } = {}) {
  const x = 172, feet = 588, t = G.time;
  const tension = G.phase === 'fight' ? G.tension : 0;
  const lean = pose === 'cheer' ? 0 : tension / 100 * 0.12;
  ctx.save();
  ctx.translate(0, LIFT);
  ctx.translate(x, feet); ctx.rotate(-lean); ctx.scale(ANGLER_SCALE, ANGLER_SCALE); ctx.translate(-x, -feet);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = '#14283a'; ctx.lineWidth = 3;
  // legs and boots
  ctx.fillStyle = '#2f5fa8';
  ctx.beginPath(); ctx.moveTo(156, 540); ctx.lineTo(150, feet - 6); ctx.lineTo(166, feet - 6); ctx.lineTo(172, 548); ctx.lineTo(178, feet - 6); ctx.lineTo(194, feet - 6); ctx.lineTo(190, 540); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3a2a1a'; ctx.fillRect(146, feet - 10, 22, 10); ctx.fillRect(176, feet - 10, 22, 10);
  // body: shirt + vest
  ctx.fillStyle = '#ff5a3c'; ctx.beginPath(); ctx.moveTo(150, 545); ctx.lineTo(154, 478); ctx.quadraticCurveTo(172, 466, 192, 478); ctx.lineTo(194, 545); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd23a'; ctx.beginPath(); ctx.moveTo(156, 540); ctx.lineTo(158, 486); ctx.lineTo(168, 482); ctx.lineTo(166, 540); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(180, 540); ctx.lineTo(180, 482); ctx.lineTo(190, 486); ctx.lineTo(190, 540); ctx.closePath(); ctx.fill(); ctx.stroke();
  // head and big sun hat
  ctx.fillStyle = '#f2c094'; ctx.beginPath(); ctx.arc(174, 452, 17, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#14283a'; ctx.beginPath(); ctx.arc(181, 450, 2.6, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(180, 459, 5, 0.2, 2.2); ctx.stroke();
  ctx.fillStyle = '#ffd75a'; ctx.beginPath(); ctx.ellipse(174, 440, 36, 8, -0.08, 0, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(158, 440); ctx.quadraticCurveTo(160, 414, 175, 413); ctx.quadraticCurveTo(190, 414, 191, 438); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e2443a'; ctx.fillRect(159, 430, 32, 6); ctx.strokeRect(159, 430, 32, 6);
  // arms
  ctx.strokeStyle = '#ff5a3c'; ctx.lineWidth = 11;
  const hx = pose === 'cheer' ? 205 : HANDS_LOCAL.x, hy = pose === 'cheer' ? 420 + Math.sin(t * 6) * 4 : HANDS_LOCAL.y;
  ctx.beginPath(); ctx.moveTo(186, 488); ctx.lineTo(hx, hy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(160, 488); ctx.lineTo(pose === 'cheer' ? 140 : hx - 10, pose === 'cheer' ? 420 + Math.cos(t * 6) * 4 : hy + 8); ctx.stroke();
  ctx.restore();
}

/** Rod, line and whatever is on the end of it. */
export function drawRodAndLine(G, ctx, target) {
  const ang = rodAngle(G);
  const bx = HANDS.x, by = HANDS.y;
  let tx = bx + Math.cos(ang) * ROD_LEN, ty = by + Math.sin(ang) * ROD_LEN;
  let end = null, tension = 0;
  if (G.phase === 'fight' && G.fish) {
    end = hookedMouth(G.fish);
    tension = G.tension;
    // bend the tip toward the fish
    const dx = end.x - tx, dy = end.y - ty, d = Math.hypot(dx, dy) || 1, bend = (tension / 100) * 85;
    tx += (dx / d) * bend; ty += (dy / d) * bend;
  } else if (target) {
    end = lineEnd(G, { ...target, tip: { x: tx, y: ty } });
  }
  // rod: thick butt to thin tip, curved by tension
  const cx = bx + Math.cos(ang) * ROD_LEN * 0.6, cy = by + Math.sin(ang) * ROD_LEN * 0.6;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#14283a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(cx, cy, tx, ty); ctx.stroke();
  ctx.strokeStyle = '#ffb02e'; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(cx, cy, tx, ty); ctx.stroke();
  // warm rim light along the rod's sun side
  const lt = sceneLight(G.clock), off = lt.x > bx ? 1.6 : -1.6;
  ctx.strokeStyle = lt.rim; ctx.globalAlpha = 0.6 + 0.4 * lt.strength; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(bx + off, by - 1.5); ctx.quadraticCurveTo(cx + off, cy - 1.5, tx + off * 0.5, ty - 1); ctx.stroke(); ctx.globalAlpha = 1;
  ctx.fillStyle = '#c0c8d0'; ctx.strokeStyle = '#14283a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(bx + Math.cos(ang) * 22, by + Math.sin(ang) * 22, 8, 0, 7); ctx.fill(); ctx.stroke();
  if (!end) return;
  // line: sags when slack, straight and hot when tight
  const sag = G.phase === 'fight' ? Math.max(0, 1 - tension / 45) * 60 : G.phase === 'flight' ? 10 : 28;
  const mx = (tx + end.x) / 2, my = (ty + end.y) / 2 + sag;
  const color = tension > 90 ? '#ff3b30' : tension > 78 ? '#ffa020' : '#ffffff';
  ctx.save();
  if (tension > 78) { ctx.shadowColor = color; ctx.shadowBlur = 16; }
  // a 4 px bright line inside a dark navy outline (1.75 px either side), so it reads over the peach sky, sand and water
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#0c1e36'; ctx.lineWidth = 7.5; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(mx, my, end.x, end.y); ctx.stroke();
  ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(mx, my, end.x, end.y); ctx.stroke();
  ctx.restore();
  if (G.phase === 'wait' || G.phase === 'flight') drawBobber(ctx, end.x, end.y, G.phase === 'wait' ? G.bobDip : 0, G.time);
  return { tip: { x: tx, y: ty }, end }; // where the line runs, so overlays can keep clear of it
}

export function drawHookedFish(G, ctx) {
  const f = G.fish;
  if (!f) return;
  const q = hookedPose(f), p = q, flip = q.flip;
  const surfaceY = waterPoint(f.dist, f.lateral).y;
  if (q.air) {
    drawLeapShadowBelow(ctx, f.sp, p, q, G.time);
    drawLeapReflection(ctx, f.sp, p, q, surfaceY, G.time);
    drawLeapSplash(G, ctx, p, surfaceY, flip, f.leapH, fishMouthPoint(f.sp, p.x, p.y, p.len * 1.05, q.angle, !flip));
    // the leaping fish, shaded and rim-lit by the low sun
    drawLit(ctx, { x: p.x - p.len * 0.95, y: p.y - p.len * 0.75, w: p.len * 1.9, h: p.len * 1.4 }, sceneLight(G.clock),
      (c) => drawFish(c, f.sp, p.x, p.y, p.len, { flip, angle: q.angle, wiggle: G.time * 18 }));
  } else {
    drawFish(ctx, f.sp, p.x, p.y, p.len, { flip, alpha: 0.82, wiggle: G.time * (f.style.run ? 20 : 8) });
    // surface over the fish's back, thrash spray
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(p.x, surfaceY - 6, p.len * 0.6, 9, 0, 0, 7); ctx.stroke();
    const thr = f.style.run || f.style.kind === 'thrash' ? 1 : 0.4;
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(p.x + Math.sin(G.time * 11 + i * 1.7) * p.len * 0.4, surfaceY - 8 - Math.abs(Math.sin(G.time * 13 + i)) * 18 * thr, 3.5, 0, 7); ctx.fill(); }
  }
  drawHookAtMouth(ctx, hookedMouth(f), flip);
}

/** Seen through the cut-away: the leaping fish's dark shadow falling into the water column under the splash, and a
 *  stream of bubbles it dragged down with it. */
function drawLeapShadowBelow(ctx, sp, p, q, t) {
  ctx.save();
  ctx.beginPath(); ctx.rect(0, WATERLINE + 4, 1280, 250); ctx.clip();
  const g = ctx.createLinearGradient(0, WATERLINE, 0, WATERLINE + 200);
  g.addColorStop(0, 'rgba(8,24,60,0.32)'); g.addColorStop(1, 'rgba(8,24,60,0)');
  ctx.fillStyle = g; // a soft column of shade below the splash
  ctx.beginPath(); ctx.moveTo(p.x - p.len * 0.42, WATERLINE); ctx.lineTo(p.x + p.len * 0.42, WATERLINE);
  ctx.lineTo(p.x + p.len * 0.3, WATERLINE + 200); ctx.lineTo(p.x - p.len * 0.3, WATERLINE + 200); ctx.closePath(); ctx.fill();
  ctx.translate(p.x, WATERLINE + 34); ctx.scale(1, 0.5);
  drawFish(ctx, sp, 0, 0, p.len * 0.9, { flip: q.flip, angle: q.angle * 0.5, alpha: 0.34, silhouette: true });
  ctx.restore();
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2;
  for (let i = 0; i < 18; i++) {
    const k = (i * 0.137 + t * 0.4) % 1, x = p.x + Math.sin(i * 2.3) * p.len * 0.22 + Math.sin(k * 8 + i) * 5;
    const y = WATERLINE + 10 + k * 150, r = 2 + (i % 4) * 1.3 * (1 - k * 0.5);
    ctx.globalAlpha = 1 - k * 0.6; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
  }
  ctx.restore();
}

/** The leaping fish mirrored faintly in the surface under it (squashed, broken by the waves, never below the waterline). */
function drawLeapReflection(ctx, sp, p, q, surfaceY, t) {
  ctx.save();
  ctx.beginPath(); ctx.rect(0, surfaceY - 4, 1280, WATERLINE - surfaceY + 2); ctx.clip();
  ctx.translate(0, surfaceY); ctx.scale(1, -0.38); ctx.translate(0, -surfaceY);
  drawFish(ctx, sp, p.x, p.y, p.len, { flip: q.flip, angle: q.angle, alpha: 0.26, silhouette: true });
  ctx.restore();
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; // wave breaks across the reflection
  for (let i = 0; i < 4; i++) { const y = surfaceY + 6 + i * 8, x = p.x - p.len * 0.4 + Math.sin(t * 2 + i) * 10; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + p.len * 0.5, y); ctx.stroke(); }
  ctx.restore();
}

/** A short steel leader and a small hook at the fish's mouth, drawn over the fish so the tie-on point is plain. */
function drawHookAtMouth(ctx, m, flip) {
  const s = flip ? -1 : 1;
  ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = '#14283a'; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x - 7 * s, m.y + 6); ctx.arc(m.x - 7 * s, m.y + 11, 5, -Math.PI / 2, Math.PI, flip); ctx.stroke();
  ctx.strokeStyle = '#d8e2ea'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x - 7 * s, m.y + 6); ctx.arc(m.x - 7 * s, m.y + 11, 5, -Math.PI / 2, Math.PI, flip); ctx.stroke();
  ctx.fillStyle = '#14283a'; ctx.beginPath(); ctx.arc(m.x, m.y, 3.2, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffd23a'; ctx.beginPath(); ctx.arc(m.x, m.y, 1.8, 0, 7); ctx.fill();
  ctx.restore();
}

/** Leap splash: an expanding ring where the fish broke the surface, a splash crown with droplet arcs, and a spray trail off the tail. */
function drawLeapSplash(G, ctx, p, surfaceY, flip, leapH, tail) {
  const s = flip ? -1 : 1, w = p.len * 0.5, t = G.time;
  ctx.save();
  // expanding rings on the water under the fish
  for (let k = 0; k < 3; k++) {
    const g = ((t * 0.9 + k / 3) % 1);
    ctx.strokeStyle = `rgba(255,255,255,${0.85 * (1 - g)})`; ctx.lineWidth = 3.5 - g * 2;
    ctx.beginPath(); ctx.ellipse(p.x - s * w * 0.3, surfaceY + 4, w * (0.5 + g * 0.9), 10 + g * 12, 0, 0, 7); ctx.stroke();
  }
  // splash crown: a foam mound with curved jets of varied height and lean, each tipped with a droplet
  const cx = p.x - s * w * 0.3;
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.beginPath(); ctx.ellipse(cx, surfaceY + 2, w * 0.75, 11, 0, Math.PI, 0); ctx.fill();
  const JETS = [[-0.95, 0.55, -1.0], [-0.7, 0.8, -0.7], [-0.42, 1.0, -0.4], [-0.18, 0.75, -0.15], [0.05, 1.15, 0.05], [0.3, 0.85, 0.25], [0.55, 1.05, 0.5], [0.78, 0.7, 0.8], [0.98, 0.5, 1.05]];
  JETS.forEach(([fx, fh, lean], i) => {
    const bx0 = cx + fx * w * 0.7, h = (30 + 34 * fh) * (0.6 + 0.4 * leapH) * (0.85 + 0.15 * Math.sin(t * 6 + i * 1.3));
    const tipX = bx0 + lean * w * 0.35, tipY = surfaceY - h, ctrlX = bx0 + lean * w * 0.05, ctrlY = surfaceY - h * 0.9;
    ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = 3 + fh * 4;
    ctx.beginPath(); ctx.moveTo(bx0, surfaceY + 2); ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.97)';
    ctx.beginPath(); ctx.arc(tipX + lean * 6, tipY - 4, 2.5 + fh * 3, 0, 7); ctx.fill();
  });
  // droplet arcs thrown out of the crown, falling back in curves of varied size
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  for (let a = 0; a < 10; a++) {
    const dir = a % 2 ? 1 : -1, reach = 0.5 + ((a * 37) % 10) / 10, rise = 50 + ((a * 53) % 7) * 9;
    for (let j = 1; j <= 5; j++) {
      const u = j / 5.5, x = cx + dir * reach * w * 1.1 * u, y = surfaceY - 10 - rise * 4 * u * (1 - u) + u * 20;
      ctx.beginPath(); ctx.arc(x, y, (2 + ((a + j) % 3)) * (1.1 - u * 0.5), 0, 7); ctx.fill();
    }
  }
  // spray trail streaming off the tail back down the leap's arc to the break point
  for (let i = 1; i <= 10; i++) {
    const u = i / 11, x = tail.x + (cx - tail.x) * u, y = tail.y + (surfaceY - 20 - tail.y) * u * u - Math.sin(u * Math.PI) * 18;
    ctx.globalAlpha = 0.95 - u * 0.5;
    for (const o of [-7, 7]) { ctx.beginPath(); ctx.arc(x + o * (1 - u) + Math.sin(i * 2.3) * 3, y + o * 0.4, 4.6 - u * 2.4, 0, 7); ctx.fill(); }
  }
  ctx.restore();
}
