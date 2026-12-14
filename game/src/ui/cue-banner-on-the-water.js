// CUE BANNER: one big call-out over the open water that tells the player what the moment asks for,
// read straight from the live state: the bite rhythm while waiting, the line tension during the fight.
// It sits in the first free slot the fishing line does not cross, so it never hides the line.
import { GREEN } from '../play/line-tension-fight.js';
import { text, roundRect, INK, HEAVY } from './draw-kit-panels-text-buttons.js';

/** The cue for this moment: a big call and a short reason, or null when there is nothing to call. */
export function cueFor(G) {
  if (G.phase === 'wait' && G.bite) {
    const last = G.bite.fired[G.bite.fired.length - 1];
    if (!last) return { big: 'READ THE RHYTHM', small: 'WATCH THE RIPPLES', color: '#ffffff' };
    if (last.kind === 'B') return G.bite.t - last.t < 0.6 ? { big: 'HOOK ON THE BEAT!', small: 'STRIKE NOW', color: '#ffd23a' } : null;
    return { big: 'NIBBLE…', small: 'WAIT FOR THE ★ STRIKE', color: '#ffffff' };
  }
  if (G.phase === 'fight' && G.fish) {
    const name = G.fish.sp.name.split(' ').pop().toUpperCase();
    if (G.tension > GREEN[1]) return { big: 'EASE OFF!', small: 'THE LINE IS HOT', color: '#ff8a6a' };
    if (G.tension < GREEN[0]) return { big: 'REEL IN!', small: 'TAKE UP THE SLACK', color: '#8fd8ff' };
    if (G.fish.leapH > 0.05) return { big: `${name} LEAPS!`, small: 'HOLD THE REEL ZONE', color: '#ffd23a' };
    return { big: 'IN THE ZONE!', small: `${name} IS TIRING`, color: '#7dff9a' };
  }
  return null;
}

// first choice: the open sky between the angler and the water, under the line; then over the cut-away, clear of the waterline
const SLOTS = [{ x: 505, y: 262 }, { x: 572, y: 262 }, { x: 640, y: 470 }];
const W = 360, H = 78;

/** Does the straight run of the line from rod tip to its end pass through this banner box? */
function lineCrosses(line, s) {
  if (!line) return false;
  for (let i = 0; i <= 30; i++) {
    const k = i / 30, x = line.tip.x + (line.end.x - line.tip.x) * k, y = line.tip.y + (line.end.y - line.tip.y) * k;
    if (Math.abs(x - s.x) < W / 2 + 8 && Math.abs(y - s.y) < H / 2 + 8) return true;
  }
  return false;
}

export function drawCueBanner(G, ctx, line) {
  const cue = cueFor(G);
  if (!cue) return;
  const s = SLOTS.find((slot) => !lineCrosses(line, slot)) || SLOTS[SLOTS.length - 1];
  ctx.save();
  roundRect(ctx, s.x - W / 2, s.y - H / 2, W, H, 22);
  ctx.fillStyle = 'rgba(22,50,74,0.8)'; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = cue.color; ctx.stroke();
  ctx.restore();
  ctx.font = `900 36px ${HEAVY}`;
  text(ctx, cue.big, s.x, s.y - 11, { size: 32, heavy: true, align: 'center', base: 'middle', color: cue.color, stroke: INK, lw: 6, max: W - 28 });
  text(ctx, cue.small, s.x, s.y + 23, { size: 24, heavy: true, align: 'center', base: 'middle', color: '#ffffff', stroke: INK, lw: 5, max: W - 28 });
}
