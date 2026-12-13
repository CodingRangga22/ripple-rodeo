// Draws each species from its look recipe so it reads as that fish: body depth, snout, tail, fins, pattern.
// drawFish(ctx, sp, x, y, len, opts): centred at x,y, facing right, `len` px long.
const OUTLINE = '#14283a';

function bodyPath(ctx, lk, L, H) {
  const b = lk.body;
  ctx.beginPath();
  if (b === 'flounder') { ctx.ellipse(L * 0.04, 0, L * 0.38, H * 0.5, 0, 0, Math.PI * 2); return; }
  const nx = L * 0.5;
  const slim = b === 'tuna' || b === 'mackerel' || b === 'sailfish' || b === 'eel' || b === 'gar';
  const tb = H * (slim ? 0.09 : 0.16);
  const tx = -L * 0.32;
  const blunt = b === 'mahi' ? 0.95 : ['catfish', 'chub', 'carp', 'sunfish', 'snapper', 'puffer', 'grouper'].includes(b) ? 0.6 : ['pike', 'sturgeon', 'sailfish', 'gar'].includes(b) ? 0.16 : b === 'eel' ? 0.3 : 0.36;
  const ny = b === 'sturgeon' ? H * 0.1 : b === 'pike' ? H * 0.05 : 0;
  ctx.moveTo(nx, ny);
  ctx.bezierCurveTo(nx - L * 0.02, -H * blunt, L * 0.18, -H * 0.56, -L * 0.02, -H * 0.5);
  ctx.bezierCurveTo(-L * 0.2, -H * 0.42, tx + L * 0.05, -tb * 1.4, tx, -tb);
  ctx.lineTo(tx, tb);
  ctx.bezierCurveTo(tx + L * 0.05, tb * 1.4, -L * 0.2, H * 0.44, -L * 0.02, H * 0.5);
  ctx.bezierCurveTo(L * 0.18, H * 0.54, nx - L * 0.02, H * blunt * 0.9, nx, ny);
  ctx.closePath();
}

function tailPath(ctx, lk, L, H) {
  const x = -L * 0.3, s = Math.max(H * 0.6, L * 0.14), t = lk.tail;
  ctx.beginPath();
  if (lk.body === 'flounder') { ctx.ellipse(-L * 0.4, 0, L * 0.09, H * 0.3, 0, 0, Math.PI * 2); return; }
  if (t === 'fork') { ctx.moveTo(x, -H * 0.08); ctx.lineTo(x - L * 0.17, -s); ctx.lineTo(x - L * 0.1, 0); ctx.lineTo(x - L * 0.17, s); ctx.lineTo(x, H * 0.08); }
  else if (t === 'lunate') { ctx.moveTo(x, -H * 0.06); ctx.quadraticCurveTo(x - L * 0.08, -s * 0.5, x - L * 0.16, -s * 1.15); ctx.quadraticCurveTo(x - L * 0.1, 0, x - L * 0.16, s * 1.15); ctx.quadraticCurveTo(x - L * 0.08, s * 0.5, x, H * 0.06); }
  else if (t === 'shark') { ctx.moveTo(x, -H * 0.1); ctx.lineTo(x - L * 0.2, -s * 1.1); ctx.lineTo(x - L * 0.12, 0); ctx.lineTo(x - L * 0.13, s * 0.6); ctx.lineTo(x, H * 0.1); }
  else if (t === 'round') { ctx.moveTo(x, -H * 0.12); ctx.quadraticCurveTo(x - L * 0.22, -s, x - L * 0.2, 0); ctx.quadraticCurveTo(x - L * 0.22, s, x, H * 0.12); }
  else { ctx.moveTo(x, -H * 0.1); ctx.lineTo(x - L * 0.15, -s * 0.85); ctx.lineTo(x - L * 0.16, s * 0.85); ctx.lineTo(x, H * 0.1); }
  ctx.closePath();
}

function finPaths(ctx, lk, L, H) {
  const d = lk.dorsal, top = -H * 0.47;
  ctx.beginPath();
  if (d === 'spiny') { ctx.moveTo(L * 0.16, top); for (let i = 0; i <= 6; i++) ctx.lineTo(L * (0.14 - i * 0.05), top - H * (i % 2 ? 0.18 : 0.34)); ctx.lineTo(-L * 0.2, top + H * 0.06); }
  else if (d === 'twin') { ctx.moveTo(L * 0.12, top); ctx.lineTo(L * 0.04, top - H * 0.36); ctx.lineTo(-L * 0.04, top + 2); ctx.moveTo(-L * 0.08, top + 2); ctx.lineTo(-L * 0.14, top - H * 0.26); ctx.lineTo(-L * 0.2, top + H * 0.08); }
  else if (d === 'long') { ctx.moveTo(L * 0.1, top); ctx.lineTo(L * 0.04, top - H * 0.28); ctx.lineTo(-L * 0.2, top - H * 0.08); ctx.lineTo(-L * 0.22, top + H * 0.12); }
  else if (d === 'rear') { ctx.moveTo(-L * 0.12, top + H * 0.12); ctx.lineTo(-L * 0.2, top - H * 0.3); ctx.lineTo(-L * 0.27, top + H * 0.26); }
  else if (d === 'sail') { ctx.moveTo(L * 0.3, top + H * 0.1); ctx.quadraticCurveTo(L * 0.2, top - H * 2.2, -L * 0.05, top - H * 1.8); ctx.lineTo(-L * 0.16, top + H * 0.1); }
  else if (d === 'fringe') { ctx.ellipse(L * 0.04, 0, L * 0.44, H * 0.6, 0, 0, Math.PI * 2); }
  else if (d === 'ribbon') { ctx.moveTo(L * 0.18, top + 2); ctx.quadraticCurveTo(-L * 0.08, top - H * 0.5, -L * 0.34, top + H * 0.36); ctx.lineTo(-L * 0.3, top + H * 0.44); ctx.quadraticCurveTo(-L * 0.06, top - H * 0.1, L * 0.16, top + H * 0.12); }
  else { ctx.moveTo(L * 0.08, top); ctx.quadraticCurveTo(-L * 0.02, top - H * 0.34, -L * 0.1, top + 2); }
  // belly fins
  if (d !== 'fringe' && d !== 'ribbon') {
    ctx.moveTo(L * 0.1, H * 0.46); ctx.lineTo(L * 0.02, H * 0.72); ctx.lineTo(-L * 0.02, H * 0.46);
    ctx.moveTo(-L * 0.12, H * 0.4); ctx.lineTo(-L * 0.2, H * 0.62); ctx.lineTo(-L * 0.23, H * 0.3);
  }
}

function pattern(ctx, lk, L, H, rnd) {
  const a = lk.accent || '#fff', p = lk.pattern;
  ctx.fillStyle = a; ctx.strokeStyle = a;
  if (p === 'spots' || p === 'specks' || p === 'beans') {
    const n = p === 'specks' ? 34 : 18, r = p === 'specks' ? L * 0.009 : L * 0.016;
    for (let i = 0; i < n; i++) {
      const x = L * (0.3 - rnd() * 0.6), y = H * (rnd() - 0.65) * 0.7;
      ctx.beginPath(); ctx.ellipse(x, y, p === 'beans' ? r * 1.8 : r, r, 0, 0, Math.PI * 2); ctx.fill();
      if (p === 'spots' && i % 3 === 0) { ctx.fillStyle = '#ff4a3a'; ctx.beginPath(); ctx.arc(x, y + H * 0.2, r * 0.6, 0, 7); ctx.fill(); ctx.fillStyle = a; }
    }
  } else if (p === 'bars') {
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(L * (0.25 - i * 0.09), -H * 0.08, L * 0.022, H * 0.42, 0, 0, 7); ctx.fill(); }
  } else if (p === 'stripe' || p === 'band') {
    ctx.globalAlpha = p === 'band' ? 0.85 : 0.7; ctx.lineWidth = H * (p === 'band' ? 0.16 : 0.12); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(L * 0.36, -H * 0.02); ctx.quadraticCurveTo(0, H * 0.04, -L * 0.3, 0); ctx.stroke();
  } else if (p === 'stripes' || p === 'diag') {
    ctx.globalAlpha = 0.7; ctx.lineWidth = H * 0.05;
    for (let i = 0; i < 5; i++) { const y = -H * 0.36 + i * H * 0.15; ctx.beginPath(); ctx.moveTo(L * 0.34, y + (p === 'diag' ? -H * 0.1 : 0)); ctx.lineTo(-L * 0.3, y + (p === 'diag' ? H * 0.12 : 0)); ctx.stroke(); }
  } else if (p === 'wavy') {
    ctx.lineWidth = H * 0.05;
    for (let i = 0; i < 9; i++) { const x = L * (0.26 - i * 0.065); ctx.beginPath(); ctx.moveTo(x, -H * 0.48); ctx.quadraticCurveTo(x + L * 0.04, -H * 0.3, x, -H * 0.08); ctx.stroke(); }
  } else if (p === 'scales' || p === 'scutes') {
    ctx.globalAlpha = 0.45; ctx.lineWidth = Math.max(1, L * 0.006);
    const st = p === 'scutes' ? L * 0.06 : L * 0.045;
    for (let x = L * 0.3; x > -L * 0.3; x -= st) for (let y = -H * 0.4; y < H * 0.4; y += st * 0.8) {
      if (p === 'scutes' && Math.abs(y + H * 0.1) > st * 0.5) continue;
      ctx.beginPath(); ctx.arc(x, y, st * 0.5, -1.2, 1.2); ctx.stroke();
    }
  } else if (p === 'mottle' || p === 'koi') {
    ctx.globalAlpha = p === 'koi' ? 0.95 : 0.4;
    for (let i = 0; i < (p === 'koi' ? 5 : 10); i++) { ctx.beginPath(); ctx.ellipse(L * (0.28 - rnd() * 0.55), -H * rnd() * 0.4, L * (0.04 + rnd() * 0.05), H * (0.1 + rnd() * 0.12), rnd() * 3, 0, 7); ctx.fill(); }
  } else if (p === 'finlets') {
    for (let i = 0; i < 6; i++) { const x = -L * (0.12 + i * 0.03); ctx.beginPath(); ctx.moveTo(x, -H * 0.3); ctx.lineTo(x - L * 0.02, -H * 0.42); ctx.lineTo(x - L * 0.025, -H * 0.28); ctx.fill(); ctx.beginPath(); ctx.moveTo(x, H * 0.3); ctx.lineTo(x - L * 0.02, H * 0.42); ctx.lineTo(x - L * 0.025, H * 0.28); ctx.fill(); }
  }
  ctx.globalAlpha = 1;
}

function seeded(n) { let s = n; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

/** Where the mouth of a fish drawn with drawFish(ctx, sp, x, y, len, { angle, flip }) is on screen (the line's hook point). */
export function fishMouthPoint(sp, x, y, len, angle = 0, flip = false) {
  const lx = len * 0.47 * (flip ? -1 : 1), ly = len * sp.look.h * 0.1;
  return { x: x + lx * Math.cos(angle) - ly * Math.sin(angle), y: y + lx * Math.sin(angle) + ly * Math.cos(angle) };
}

export function drawFish(ctx, sp, x, y, len, { angle = 0, flip = false, alpha = 1, silhouette = false, wiggle = 0 } = {}) {
  const lk = sp.look, L = len, H = len * lk.h;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(angle); if (flip) ctx.scale(-1, 1);
  ctx.globalAlpha = alpha;
  ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(1.5, L * 0.018); ctx.strokeStyle = OUTLINE;
  if (wiggle) ctx.transform(1, 0, Math.sin(wiggle) * 0.05, 1, 0, 0);
  const finFill = silhouette ? '#1e3448' : lk.fin;
  // fins and tail behind the body
  finPaths(ctx, lk, L, H); ctx.fillStyle = finFill; ctx.fill(); ctx.stroke();
  tailPath(ctx, lk, L, H); ctx.fillStyle = finFill; ctx.fill(); ctx.stroke();
  // body with back-to-belly gradient
  bodyPath(ctx, lk, L, H);
  if (silhouette) ctx.fillStyle = '#2a4258';
  else { const g = ctx.createLinearGradient(0, -H / 2, 0, H / 2); g.addColorStop(0, lk.back); g.addColorStop(0.55, lk.back); g.addColorStop(1, lk.belly); ctx.fillStyle = g; }
  ctx.fill();
  if (!silhouette) {
    ctx.save(); bodyPath(ctx, lk, L, H); ctx.clip();
    pattern(ctx, lk, L, H, seeded(sp.id.length * 977 + 13));
    // soft top highlight
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.ellipse(L * 0.05, -H * 0.28, L * 0.3, H * 0.12, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
  bodyPath(ctx, lk, L, H); ctx.stroke();
  // bill (sailfish), gill, eye, mouth, whiskers
  const ex = L * (lk.body === 'flounder' ? 0.28 : 0.36), ey = -H * (lk.body === 'flounder' ? 0.12 : 0.12);
  const bill = lk.bill || (lk.body === 'sailfish' ? 0.3 : 0); // sailfish bill, gar and needle snouts
  if (bill) { ctx.beginPath(); ctx.moveTo(L * 0.48, -H * 0.02); ctx.lineTo(L * (0.5 + bill), H * 0.02); ctx.lineTo(L * 0.48, H * 0.08); ctx.fillStyle = silhouette ? '#2a4258' : lk.back; ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(L * 0.26, 0, H * 0.34, -1.1, 1.1); ctx.lineWidth = Math.max(1, L * 0.01); ctx.stroke();
  if (!silhouette) {
    const er = Math.max(2.2, L * (lk.bigEye ? 0.05 : 0.036));
    ctx.fillStyle = lk.bigEye ? '#fff7c0' : '#ffffff'; ctx.beginPath(); ctx.arc(ex, ey, er, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0b1622'; ctx.beginPath(); ctx.arc(ex + er * 0.2, ey, er * 0.55, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + er * 0.35, ey - er * 0.3, er * 0.2, 0, 7); ctx.fill();
  }
  ctx.beginPath(); ctx.moveTo(L * 0.5, H * 0.06); ctx.lineTo(L * (lk.body === 'bass' ? 0.36 : 0.44), H * 0.12); ctx.stroke();
  if (lk.whiskers) { ctx.lineWidth = Math.max(1, L * 0.008); for (const d of [-1, 1, 2]) { ctx.beginPath(); ctx.moveTo(L * 0.47, H * 0.08); ctx.quadraticCurveTo(L * 0.56, H * (0.2 + d * 0.08), L * 0.52, H * (0.36 + d * 0.1)); ctx.stroke(); } }
  ctx.restore();
}
