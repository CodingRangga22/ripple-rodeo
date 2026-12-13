// HOOK ON THE BEAT: while the bobber plays the species' rhythm, press on the big BITE dip.
// Pressing on a nibble spooks the fish; pressing late lets it spit the lure. Perfect timing tires it early.
import { biteTable, rollBiter } from '../water/weather-time-bite-forecast.js';
import { buildBiteEvents, hookWindowMs } from '../fish/bite-rhythm-per-species.js';
import { equipped } from '../tackle/rods-lines-lures.js';
import { castTarget, endCast } from './cast-aim-power.js';
import { startFight } from './line-tension-fight.js';
import { say } from '../core/game-state-and-rng.js';

export function setupWait(G) {
  const sp = rollBiter(biteTable(G, G.castSpot), G.rng);
  const seq = sp ? buildBiteEvents(sp, G.rng) : null;
  G.bite = { sp, seq, start: 0.9 + G.rng() * 2.0, t: 0, idx: 0, fired: [] };
}

/** ms since the rhythm began (negative while still waiting for the first nibble). */
export const biteClock = (b) => (b.t - b.start) * 1000;

export function updateWait(G, dt) {
  const b = G.bite;
  b.t += dt;
  const ms = biteClock(b);
  const p = castTarget(G);
  if (b.seq) {
    while (b.idx < b.seq.events.length && ms >= b.seq.events[b.idx].at) {
      const ev = b.seq.events[b.idx++];
      b.fired.push({ ...ev, t: b.t });
      G.bobDip = ev.kind === 'B' ? 1 : 0.45;
      G.ripples.push({ x: p.x, y: p.y, t: 0, size: ev.kind === 'B' ? 1.6 : 0.7, kind: ev.kind });
      G.sfx(ev.kind === 'B' ? 'bite' : 'nibble');
    }
  }
  if (G.input.pressed) return tryHook(G, ms);
  if (b.seq && ms > b.seq.hookAt + hookWindowMs(b.sp, equipped(G).rod)) {
    say(G, `MISSED THE BITE · the ${b.sp.name} spat the lure`, '#ffd0c0');
    G.sfx('miss');
    return endCast(G, 35);
  }
  if (!b.seq && b.t > 3.6) {
    say(G, 'NO BITES HERE RIGHT NOW · try another lure, spot or time', '#e8f4ff');
    return endCast(G, 50);
  }
}

export function tryHook(G, ms) {
  const b = G.bite;
  if (!b.seq || b.idx === 0) {
    say(G, 'REELED IN · nothing had bitten yet', '#e8f4ff', 1.3);
    return endCast(G, 25);
  }
  const win = hookWindowMs(b.sp, equipped(G).rod);
  const err = ms - b.seq.hookAt;
  if (err < -win) {
    say(G, `TOO EARLY · struck on a nibble, the ${b.sp.name} spooked`, '#ffd0c0');
    G.sfx('miss');
    return endCast(G, 35);
  }
  const quality = Math.abs(err) <= win * 0.4 ? 'PERFECT' : 'GOOD';
  G.stats.hooks++;
  if (quality === 'PERFECT') { G.stats.perfect++; G.dayStats.perfect++; }
  startFight(G, b.sp, quality);
}
