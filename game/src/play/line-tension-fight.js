// LINE TENSION FIGHT: reel to raise tension, ease to drop it; hold the needle in the green REEL ZONE until the fish tires.
// Hold to reel (tension climbs), release to ease (tension falls).
// Keep the needle in the green: the fish tires fastest there. 100 = SNAP. Under 8 for 1.8 s = SLACK, it throws the hook.
import { equipped } from '../tackle/rods-lines-lures.js';
import { initFightStyle, stepFightStyle, fishPower } from '../fish/fight-styles-and-stamina.js';
import { endCast } from './cast-aim-power.js';
import { landFish } from './catch-pop-and-record.js';
import { say, clamp } from '../core/game-state-and-rng.js';

/** The green REEL ZONE of the tension gauge: the fish tires fastest while tension stays inside it. */
export const GREEN = [35, 78];
export const SNAP_AT = 100;

export function startFight(G, sp, quality) {
  const [lo, hi] = sp.kg;
  const far = G.castDist > 0.75 ? 1 : 0.9;
  const kg = Math.round((lo + (hi - lo) * Math.pow(G.rng(), 1.6) * far) * 100) / 100;
  G.fish = { sp, kg, stam: quality === 'PERFECT' ? 0.88 : 1, dist: G.castDist, lateral: 0, leapH: 0, quality, t: 0, style: initFightStyle(sp, G.rng) };
  G.tension = 32; G.slackT = 0;
  G.phase = 'fight'; G.phaseT = 0;
  say(G, quality === 'PERFECT' ? `PERFECT HOOK! ${sp.name.toUpperCase()}` : `HOOKED! ${sp.name.toUpperCase()}`, quality === 'PERFECT' ? '#ffe14a' : '#ffffff', 1.4);
  G.sfx('hook');
}

/** Current pull on the line, after line strength. */
export function linePull(G) {
  return (fishPower(G.fish) * G.fish.style.mult) / equipped(G).line.str;
}

export function tensionRate(G, reeling) {
  const { rod } = equipped(G);
  const pull = linePull(G);
  if (G.fish.style.leaping) return reeling ? 8 : -75;
  return reeling ? (24 + 40 * pull) / rod.flex : -46 + 20 * pull;
}

export function updateFight(G, dt) {
  const f = G.fish;
  const { rod } = equipped(G);
  f.t += dt;
  stepFightStyle(f, dt, G.rng);
  const reeling = G.input.down;
  G.tension = clamp(G.tension + tensionRate(G, reeling) * dt, 0, 105);
  const pull = linePull(G);
  // line in and out
  if (reeling && G.tension > 12) f.dist -= 0.075 * rod.reel * (1.05 - 0.35 * f.stam) * dt;
  f.dist += 0.022 * pull * (f.style.run ? 2.2 : 0.6) * dt;
  f.dist = clamp(f.dist, 0, 1.05);
  // stamina drains fastest in the green zone
  const inGreen = G.tension >= GREEN[0] && G.tension <= GREEN[1];
  f.stam = Math.max(0, f.stam - dt * (inGreen ? 0.085 : 0.03) / (0.6 + 0.12 * Math.sqrt(f.kg)));
  if (reeling) { G.reelTick = (G.reelTick || 0) + dt * (4 + G.tension / 8); if (G.reelTick > 1) { G.reelTick = 0; G.sfx('reel', G.tension); } }
  if (G.tension > 90 && Math.floor(f.t * 6) !== Math.floor((f.t - dt) * 6)) G.sfx('twang');

  if (G.tension >= SNAP_AT) {
    G.stats.snaps++; G.dayStats.snaps++;
    say(G, `LINE SNAPPED at tension ${SNAP_AT} · ease off on runs, or buy stronger line`, '#ff8a7a', 2.2);
    G.sfx('snap');
    return endCast(G, 40);
  }
  if (G.tension < 8 && !f.style.leaping) G.slackT += dt; else G.slackT = Math.max(0, G.slackT - dt * 2);
  if (G.slackT > 1.8) {
    G.stats.escapes++;
    say(G, `SLACK LINE · the ${f.sp.name} threw the hook`, '#ffb0a0', 2);
    G.sfx('miss');
    return endCast(G, 40);
  }
  if (f.dist <= 0.03) landFish(G);
}

/** Seconds until the fish is spent at the green-zone drain rate (for the action preview). */
export function secondsToTire(G) {
  const f = G.fish;
  return Math.ceil(f.stam / (0.085 / (0.6 + 0.12 * Math.sqrt(f.kg))));
}
