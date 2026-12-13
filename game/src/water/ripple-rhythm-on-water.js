// What the bite rhythm looks like on the water: rings for every nibble (small) and the bite (big, red flash),
// the bobber dipping on each beat, and white splashes when the lure lands or a fish crashes back.
export function drawRipples(G, ctx) {
  for (const r of G.ripples) {
    const k = r.t / 2.2;
    for (let i = 0; i < (r.kind === 'B' ? 3 : 2); i++) {
      const kk = Math.max(0, k - i * 0.12);
      if (kk <= 0) continue;
      const rad = 10 + kk * 90 * r.size;
      ctx.strokeStyle = r.kind === 'B' ? `rgba(255,90,70,${0.9 * (1 - kk)})` : `rgba(255,255,255,${0.85 * (1 - kk)})`;
      ctx.lineWidth = r.kind === 'B' ? 4 : 2.5;
      ctx.beginPath(); ctx.ellipse(r.x, r.y, rad, rad * 0.3, 0, 0, 7); ctx.stroke();
    }
  }
}

export function drawSplashes(G, ctx) {
  for (const s of G.splashes) {
    const k = s.t / 0.9;
    ctx.fillStyle = `rgba(255,255,255,${1 - k})`;
    for (let i = 0; i < 9; i++) {
      const a = Math.PI + (i / 8) * Math.PI, d = 10 + k * 46 * s.size;
      ctx.beginPath(); ctx.arc(s.x + Math.cos(a) * d, s.y + Math.sin(a) * d * 0.9 - Math.sin(k * Math.PI) * 20 * s.size, 5 * s.size * (1 - k * 0.5), 0, 7); ctx.fill();
    }
  }
}

/** Red-and-white bobber; dips under on each beat (bobDip 1 = the real bite pulls it under). */
export function drawBobber(ctx, x, y, dip, t) {
  const dy = dip * 14 + Math.sin(t * 3) * 1.5;
  ctx.save();
  ctx.beginPath(); ctx.rect(x - 20, y - 40, 40, 40 + 0); ctx.clip();
  ctx.translate(x, y + dy);
  ctx.strokeStyle = '#14283a'; ctx.lineWidth = 2.5;
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#ff3b30'; ctx.beginPath(); ctx.arc(0, -2, 10, Math.PI, 0); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, -22); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x, y + 1, 14, 4, 0, 0, 7); ctx.stroke();
}
