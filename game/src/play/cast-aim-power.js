// CAST: hold to charge a ping-pong power meter, release to throw. Distance = power x rod reach,
// and the distance decides which spot (near / mid / far) you actually fish.
import { equipped } from '../tackle/rods-lines-lures.js';
import { spotReached, DAY_END } from '../water/weather-time-bite-forecast.js';
import { setupWait } from './hook-on-the-beat.js';
import { closeDay } from '../season/tournament-9-days-3-waters.js';
import { say } from '../core/game-state-and-rng.js';
import { waterPoint } from '../water/scene-sky-water-shore.js';

export const castTarget = (G) => waterPoint(G.castDist, 0); // where the cast lands on the water surface (drawing only)

export function updateCast(G, dt) {
  if (G.phase === 'ready' && G.input.pressed) {
    G.phase = 'charge'; G.power = 0; G.powerDir = 1;
    G.sfx('charge');
  } else if (G.phase === 'charge') {
    G.power += G.powerDir * dt * 0.85;
    if (G.power >= 1) { G.power = 1; G.powerDir = -1; }
    if (G.power <= 0) { G.power = 0; G.powerDir = 1; }
    if (!G.input.down) releaseCast(G);
  } else if (G.phase === 'flight') {
    G.phaseT += dt;
    if (G.phaseT >= 0.8) {
      const p = castTarget(G);
      G.splashes.push({ x: p.x, y: p.y, t: 0, size: 0.7 });
      G.ripples.push({ x: p.x, y: p.y, t: 0, size: 1, kind: 'land' });
      G.sfx('plop');
      G.phase = 'wait'; G.phaseT = 0;
      setupWait(G);
    }
  }
}

export function releaseCast(G) {
  const { rod } = equipped(G);
  G.castDist = Math.max(0.12, G.power * rod.cast);
  G.castSpot = spotReached(G.spot, G.castDist);
  G.phase = 'flight'; G.phaseT = 0;
  G.stats.casts++;
  G.sfx('cast');
  if (G.castSpot < G.spot) say(G, 'SHORT CAST · fishing a nearer spot', '#ffe07a', 1.4);
}

/** A cast is over (caught, lost or empty): the clock moves on; past 18:00 the day ends. */
export const MINUTES_PER_CAST_SCALE = 1.6; // tuned with the steward: ~11 casts per fishing day

export function endCast(G, minutes) {
  G.clock += minutes * MINUTES_PER_CAST_SCALE;
  G.bite = null; G.fish = null; G.tension = 0;
  G.phase = G.clock >= DAY_END ? 'dayend' : 'ready';
  G.phaseT = 0;
}

export function updateDayEnd(G, dt) {
  G.phaseT += dt;
  if (G.phaseT > 1.6) closeDay(G);
}
