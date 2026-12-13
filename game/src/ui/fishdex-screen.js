// FISHDEX: every species as a card — the fish (or its silhouette until caught), its water, best weight,
// rarity and its bite rhythm, so you learn to read each fish before it bites.
import { SPECIES, WATERS, RARITY_COLOR } from '../fish/species-18-plus-3-legendaries.js';
import { rhythmGlyphs } from '../fish/bite-rhythm-per-species.js';
import { drawFish } from '../fish/draw-fish-by-species.js';
import { panel, text, button, chip, INK } from './draw-kit-panels-text-buttons.js';
import { actions } from '../core/update-loop-and-actions.js';

const WATER_TINT = { river: '#3fb6a0', lake: '#2f86d8', coast: '#14b0c8' };

export function drawFishdexScreen(G, ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 800);
  g.addColorStop(0, '#5ccaff'); g.addColorStop(1, '#2a9ad8');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 800);
  const caught = SPECIES.filter((s) => G.dex[s.id]).length;
  panel(ctx, 20, 14, 1240, 86, { fill: '#ffffff' });
  text(ctx, `FISHDEX · ${caught}/${SPECIES.length} CAUGHT`, 40, 74, { size: 50, heavy: true, max: 760 });
  text(ctx, '18 SPECIES + 3 LEGENDS', 1240, 52, { size: 24, heavy: true, align: 'right', color: '#d0561a' });
  text(ctx, 'each card shows its BITE RHYTHM: ● nibble  ★ strike', 1240, 86, { size: 17, align: 'right', color: '#5a6a7a' });
  const cols = 7, cw = 172, ch = 202;
  SPECIES.forEach((sp, i) => {
    const x = 20 + (i % cols) * (cw + 6), y = 112 + Math.floor(i / cols) * (ch + 6);
    const rec = G.dex[sp.id];
    panel(ctx, x, y, cw, ch, { fill: rec ? '#ffffff' : '#dfe8ee', stroke: sp.rarity === 'legend' ? '#ff9a1a' : INK, lw: sp.rarity === 'legend' ? 5 : 3, shadow: false });
    // the fish, sized by its body depth and kept inside its card
    ctx.save(); ctx.beginPath(); ctx.rect(x + 3, y + 26, cw - 6, 104); ctx.clip();
    const len = Math.min(sp.look.dorsal === 'sail' ? 112 : 126, 58 / sp.look.h);
    drawFish(ctx, sp, x + cw / 2 + (sp.look.body === 'sailfish' ? -6 : 8), y + (sp.look.dorsal === 'sail' ? 96 : 80), len, { silhouette: !rec });
    ctx.restore();
    ctx.fillStyle = WATER_TINT[sp.water]; ctx.fillRect(x + 3, y + 3, cw - 6, 22);
    text(ctx, WATERS.find((w) => w.id === sp.water).name, x + cw / 2, y + 19, { size: 12, align: 'center', color: '#fff' });
    text(ctx, rec ? sp.name : '???', x + cw / 2, y + 144, { size: 17, heavy: true, align: 'center', max: cw - 12 });
    text(ctx, rec ? `best ${rec.best.toFixed(2)} kg · x${rec.count}` : `${sp.kg[0]}-${sp.kg[1]} kg`, x + cw / 2, y + 163, { size: 13, align: 'center', color: '#5a6a7a', max: cw - 10 });
    // rhythm glyphs
    const gl = rhythmGlyphs(sp), step = Math.min(12, (cw - 20) / gl.length), gx = x + cw / 2 - (gl.length * step) / 2;
    gl.forEach((k, j) => {
      const cx = gx + j * step + step / 2, cy = y + 178;
      if (k === 'nib') { ctx.fillStyle = '#2f9ae0'; ctx.beginPath(); ctx.arc(cx, cy, 4, 0, 7); ctx.fill(); }
      else if (k === 'bite') { ctx.fillStyle = '#ff3b30'; ctx.beginPath(); ctx.arc(cx, cy, 6, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke(); }
      else { ctx.fillStyle = 'rgba(22,50,74,0.25)'; ctx.fillRect(cx - 1, cy - 1, 2, 2); }
    });
    chip(ctx, sp.rarity.toUpperCase(), x + 8, y + ch - 2 - 18, RARITY_COLOR[sp.rarity], { size: 10 });
  });
  button(G, ctx, 'BACK [F]', 1060, 742, 200, 46, () => actions.closeDex(G), { color: '#ff7a2f', size: 20 });
}
