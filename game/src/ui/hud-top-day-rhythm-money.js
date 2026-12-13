// Top HUD, all in the sky band (the water stays clear): day + water + spot + clock + weather (left),
// the BITE RHYTHM strip (centre), today's money against the target (right), and the live PLAN ribbon.
import { WATERS } from '../fish/species-33-plus-3-legendaries.js';
import { SEASON_DAYS, todayEarnings, targetMet, goalText } from '../season/tournament-9-days-3-waters.js';
import { clockText, timeOfDay, weatherNow, WEATHERS } from '../water/weather-time-bite-forecast.js';
import { hookWindowMs } from '../fish/bite-rhythm-per-species.js';
import { equipped } from '../tackle/rods-lines-lures.js';
import { forecastOdds } from '../water/weather-time-bite-forecast.js';
import { planLine, spotName, actionPreview } from '../play/plan-line-preview.js';
import { biteClock } from '../play/hook-on-the-beat.js';
import { panel, text, bar, money, INK } from './draw-kit-panels-text-buttons.js';
import { BUOY_COLORS } from '../water/scene-sky-water-shore.js';

export function weatherIcon(ctx, id, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 2.5; ctx.strokeStyle = INK;
  if (id === 'sunny') { ctx.fillStyle = '#ffd23a'; ctx.beginPath(); ctx.arc(0, 0, 9, 0, 7); ctx.fill(); ctx.stroke(); for (let i = 0; i < 8; i++) { const a = i * 0.785; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 12, Math.sin(a) * 12); ctx.lineTo(Math.cos(a) * 16, Math.sin(a) * 16); ctx.stroke(); } }
  else if (id === 'breeze') { for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-14, -8 + i * 8); ctx.quadraticCurveTo(4, -12 + i * 8, 14, -6 + i * 8); ctx.stroke(); } }
  else { ctx.fillStyle = id === 'fog' ? '#e8eef4' : '#b8c8d8'; ctx.beginPath(); ctx.arc(-6, 0, 8, 0, 7); ctx.arc(4, -4, 10, 0, 7); ctx.arc(12, 2, 7, 0, 7); ctx.fill(); ctx.stroke();
    if (id === 'drizzle') { ctx.strokeStyle = '#2f7fe0'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-6 + i * 8, 10); ctx.lineTo(-9 + i * 8, 17); ctx.stroke(); } }
    else { ctx.strokeStyle = '#8aa0b4'; ctx.beginPath(); ctx.moveTo(-14, 13); ctx.lineTo(16, 13); ctx.stroke(); } }
  ctx.restore();
}

function dayPanel(G, ctx) {
  const d = SEASON_DAYS[G.day], w = WATERS[d.water];
  panel(ctx, 12, 10, 428, 96);
  text(ctx, `DAY ${G.day + 1}/9 · ${w.name}`, 26, 44, { size: 27, heavy: true, max: 400 });
  ctx.fillStyle = BUOY_COLORS[G.spot]; ctx.beginPath(); ctx.arc(34, 74, 9, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, String(G.spot + 1), 34, 75, { size: 12, align: 'center', base: 'middle' });
  text(ctx, spotName(G), 50, 81, { size: 19, max: 150 });
  text(ctx, `${clockText(G.clock)} ${timeOfDay(G.clock).toUpperCase()}`, 212, 81, { size: 19, color: '#d0561a' });
  const f = G.forecast[G.day];
  weatherIcon(ctx, weatherNow(G), 348, 74, 0.85);
  text(ctx, WEATHERS[weatherNow(G)].name, 370, 81, { size: 15, max: 64 });
  if (f.am !== f.pm && G.clock < 720) text(ctx, `12:00 → ${WEATHERS[f.pm].name}`, 426, 100, { size: 12, align: 'right', color: '#5a6a7a' });
}

function moneyPanel(G, ctx) {
  const d = SEASON_DAYS[G.day];
  panel(ctx, 840, 10, 428, 96);
  const earned = todayEarnings(G), met = targetMet(G);
  text(ctx, 'TODAY', 856, 40, { size: 16, color: '#5a6a7a' });
  text(ctx, `+${money(earned)}`, 856, 80, { size: 40, heavy: true, color: '#1f9a4a', stroke: '#fff', lw: 3 });
  text(ctx, goalText(G), 1254, 38, { size: 18, align: 'right', color: met ? '#1f9a4a' : '#d0561a', heavy: true, max: 240 });
  const frac = d.final ? (met ? 1 : 0) : earned / d.target;
  bar(ctx, 1030, 50, 224, 20, frac, met ? '#3ac45a' : '#ffb02e');
  text(ctx, met ? 'GOAL MET ✓' : d.final ? 'FAR SPOT · CAST LONG' : `${money(Math.max(0, d.target - earned))} TO GO`, 1142, 65, { size: 13, align: 'center', base: 'middle', color: INK });
  text(ctx, `BANK ${money(G.money)}`, 1254, 96, { size: 16, align: 'right', color: '#5a6a7a' });
}

/** The rhythm strip: live nibbles and the bite as they land; or the expected rhythm while you prepare. */
function rhythmStrip(G, ctx) {
  panel(ctx, 452, 10, 376, 96, { fill: 'rgba(255,250,235,0.95)' });
  text(ctx, 'BITE RHYTHM', 640, 32, { size: 15, align: 'center', color: '#d0561a', heavy: true });
  const b = G.bite;
  let steps, label, live = false, nowStep = -1;
  if ((G.phase === 'wait') && b && b.seq) {
    steps = b.seq.steps; live = true; nowStep = Math.floor(biteClock(b) / b.sp.tempo);
    label = 'nibble · nibble… strike on the BIG dip';
  } else if (G.phase === 'fight' && G.fish) {
    steps = G.fish.sp.rhythm; label = `${G.fish.quality} HOOK ON THE BEAT`;
  } else {
    const top = forecastOdds(G, G.spot).top[0];
    steps = top ? top.sp.rhythm : '....'; label = top ? `expect ${top.sp.name}` : 'quiet water';
  }
  const n = Math.min(steps.length, 17), cw = Math.min(26, 340 / n), x0 = 640 - (n * cw) / 2;
  const off = Math.max(0, steps.length - n, live ? nowStep - n + 2 : 0);
  for (let i = 0; i < n; i++) {
    const si = i + off, c = steps[si], cx = x0 + i * cw + cw / 2, cy = 62;
    const reached = !live || si <= nowStep;
    ctx.strokeStyle = 'rgba(22,50,74,0.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy - 13); ctx.lineTo(cx, cy + 13); ctx.stroke();
    if (c === 'n' && reached) { ctx.fillStyle = '#2f9ae0'; ctx.beginPath(); ctx.arc(cx, cy, 6.5, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.stroke(); }
    if (c === 'B') {
      const hot = live && si <= nowStep;
      ctx.fillStyle = hot ? '#ff3b30' : reached ? '#ff6a3a' : 'rgba(255,90,60,0.25)';
      star(ctx, cx, cy, 13, hot ? 1.2 : 1); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    }
    if (live && si === nowStep) { ctx.strokeStyle = '#ffb02e'; ctx.lineWidth = 3; ctx.strokeRect(cx - cw / 2 + 1, cy - 16, cw - 2, 32); }
  }
  if (live && b.idx === b.seq.events.length) {
    const win = hookWindowMs(b.sp, equipped(G).rod);
    const left = (b.seq.hookAt + win - biteClock(b)) / (win * 2);
    bar(ctx, 500, 84, 280, 8, Math.max(0, left), '#ff3b30', { r: 4 });
  }
  text(ctx, label, 640, 100, { size: 13, align: 'center', color: '#3a4a5a', max: 360 });
}

function star(ctx, x, y, r, s) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = (i % 2 ? r * 0.45 : r) * s; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath();
}

export function drawTopHud(G, ctx) {
  dayPanel(G, ctx);
  rhythmStrip(G, ctx);
  moneyPanel(G, ctx);
  // PLAN ribbon; during a fight the same slot carries the tension hint instead (the orders chip already shows the plan)
  const fight = G.phase === 'fight';
  panel(ctx, 12, 114, 1256, 32, { fill: fight ? 'rgba(22,50,74,0.9)' : 'rgba(22,50,74,0.82)', stroke: null, r: 10 });
  text(ctx, fight ? actionPreview(G) : planLine(G), 640, 136, { size: fight ? 18 : 17, heavy: fight, color: fight ? '#ffe08a' : '#ffffff', align: 'center', max: 1230 });
}
