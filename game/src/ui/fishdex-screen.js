// FISHDEX: every species as a card — the fish (or its silhouette until caught), its water, best weight,
// rarity (card border) and its bite rhythm, so you learn to read each fish before it bites. Under the cards,
// the season's FEATS strip: 24 badges, lit once earned. The header carries the season progress.
import { SPECIES, WATERS, RARITY_COLOR, LEGENDS } from '../fish/species-33-plus-3-legendaries.js';
import { rhythmGlyphs } from '../fish/bite-rhythm-per-species.js';
import { drawFish } from '../fish/draw-fish-by-species.js';
import { FEATS, featCount } from '../season/feats-24-badges.js';
import { SEASON_DAYS } from '../season/tournament-9-days-3-waters.js';
import { panel, text, button, INK } from './draw-kit-panels-text-buttons.js';
import { actions } from '../core/update-loop-and-actions.js';

const WATER_TINT = { river: '#3fb6a0', lake: '#2f86d8', coast: '#14b0c8' };

function speciesCard(G, ctx, sp, x, y, cw, ch) {
  const rec = G.dex[sp.id], legend = sp.rarity === 'legend';
  panel(ctx, x, y, cw, ch, { fill: rec ? '#ffffff' : '#dfe8ee', stroke: rec ? RARITY_COLOR[sp.rarity] : INK, lw: legend || rec ? 4 : 2.5, shadow: false, r: 10 });
  ctx.fillStyle = WATER_TINT[sp.water]; ctx.fillRect(x + 3, y + 3, cw - 6, 16);
  text(ctx, WATERS.find((w) => w.id === sp.water).name, x + cw / 2, y + 15, { size: 10, align: 'center', color: '#fff', max: cw - 8 });
  // the fish, sized by its body depth and kept inside its card
  ctx.save(); ctx.beginPath(); ctx.rect(x + 3, y + 20, cw - 6, 58); ctx.clip();
  const sail = sp.look.dorsal === 'sail';
  const len = Math.min(sail ? 84 : 100, 40 / sp.look.h) * (sp.look.bill ? 0.8 : 1);
  drawFish(ctx, sp, x + cw / 2 + (sp.look.body === 'sailfish' || sp.look.bill ? -12 : 8), y + (sail ? 66 : 50), len, { silhouette: !rec });
  ctx.restore();
  text(ctx, rec ? sp.name : '???', x + cw / 2, y + 93, { size: 14, heavy: true, align: 'center', max: cw - 8 });
  text(ctx, rec ? `best ${rec.best.toFixed(1)} kg · x${rec.count}` : `${sp.kg[0]}-${sp.kg[1]} kg`, x + cw / 2, y + 107, { size: 11, align: 'center', color: '#5a6a7a', max: cw - 8 });
  // the bite rhythm: blue nibbles, rests, the red strike
  const gl = rhythmGlyphs(sp), step = Math.min(9, (cw - 14) / gl.length), gx = x + cw / 2 - (gl.length * step) / 2;
  gl.forEach((k, j) => {
    const cx = gx + j * step + step / 2, cy = y + ch - 10;
    if (k === 'nib') { ctx.fillStyle = '#2f9ae0'; ctx.beginPath(); ctx.arc(cx, cy, 3, 0, 7); ctx.fill(); }
    else if (k === 'bite') { ctx.fillStyle = '#ff3b30'; ctx.beginPath(); ctx.arc(cx, cy, 4.5, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke(); }
    else { ctx.fillStyle = 'rgba(22,50,74,0.3)'; ctx.fillRect(cx - 1, cy - 1, 2, 2); }
  });
}

/** The FEATS strip: 24 badges in two rows on a dark board, bright gold once earned. */
export function drawFeatsStrip(G, ctx, x, y, w, h = 174) {
  const n = featCount(G);
  panel(ctx, x, y, w, h, { fill: '#16324a', stroke: '#ffcf2a', lw: 3 });
  text(ctx, `★ FEATS ${n}/${FEATS.length} EARNED`, x + 16, y + 36, { size: 32, heavy: true, color: '#ffcf2a' });
  text(ctx, 'every fish bites to its own rhythm · badges for hooks, orders, storms, legends', x + w - 16, y + 33, { size: 15, align: 'right', color: '#cfe2f0', max: w - 420 });
  const per = 12, bw = (w - 24 - (per - 1) * 4) / per, bh = (h - 66) / 2;
  FEATS.forEach((f, i) => {
    const bx = x + 12 + (i % per) * (bw + 4), by = y + 52 + Math.floor(i / per) * (bh + 4), got = G.feats[f.id] !== undefined;
    panel(ctx, bx, by, bw, bh, { fill: got ? '#ffcf2a' : '#2c4c66', stroke: got ? '#ffffff' : '#4f6f88', lw: got ? 2.5 : 1.5, r: 10, shadow: false });
    text(ctx, f.label, bx + bw / 2, by + bh / 2 + 5, { size: 13, heavy: true, align: 'center', color: got ? INK : '#8fa8bc', max: bw - 8 });
  });
}

export function drawFishdexScreen(G, ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 800);
  g.addColorStop(0, '#5ccaff'); g.addColorStop(1, '#2a9ad8');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 800);
  const caught = SPECIES.filter((s) => G.dex[s.id]).length;
  const legends = LEGENDS.filter((s) => G.dex[s.id]).length;
  panel(ctx, 20, 10, 1240, 88, { fill: '#ffffff' });
  text(ctx, `FISHDEX ${caught}/${SPECIES.length}`, 38, 74, { size: 56, heavy: true, max: 600 });
  // season progress in a dark pill so it still reads when the shot is a thumbnail
  panel(ctx, 652, 18, 600, 72, { fill: '#16324a', stroke: null, r: 14, shadow: false });
  text(ctx, `★ LEGENDS ${legends}/${LEGENDS.length} · DAY ${Math.min(G.day + 1, SEASON_DAYS.length)}/${SEASON_DAYS.length}`, 952, 68, { size: 40, heavy: true, align: 'center', color: '#ffcf2a', max: 576 });
  const cols = 9, cw = 132, ch = 124, gap = 4;
  const WATER_ORDER = ['river', 'lake', 'coast'], rank = (s) => (s.rarity === 'legend' ? 3 : WATER_ORDER.indexOf(s.water));
  const grid = SPECIES.slice().sort((a, b) => rank(a) - rank(b) || WATER_ORDER.indexOf(a.water) - WATER_ORDER.indexOf(b.water));
  grid.forEach((sp, i) => speciesCard(G, ctx, sp, 20 + (i % cols) * (cw + gap) + 10, 104 + Math.floor(i / cols) * (ch + gap), cw, ch));
  drawFeatsStrip(G, ctx, 20, 618, 1040, 174);
  button(G, ctx, 'BACK [F]', 1072, 700, 188, 76, () => actions.closeDex(G), { color: '#ff7a2f', size: 22 });
}
