// SHOT DIRECTOR: ?shot=cover|plan|dock|dex|won&seed=N drives the REAL game with the autoplay steward on a fixed
// clock to a posed moment, then freezes it. It draws nothing itself: the screenshot is the game's own frame.
import { createSteward, stewardAct } from './autoplay-steward.js';
import { update, actions } from '../core/update-loop-and-actions.js';
import { targetMet } from '../season/tournament-9-days-3-waters.js';

const DT = 1 / 60;

function runUntil(G, st, done, maxSeconds = 60 * 120) {
  for (let t = 0; t < maxSeconds; t += DT) {
    if (done(G)) return true;
    if (G.screen === 'won' || G.screen === 'lost') return done(G);
    stewardAct(G, st, DT);
    update(G, DT);
  }
  return false;
}

const POSES = {
  // the Legend Final: the Sunreef Sailfin leaping on a tight line, goal still open, a counted bag and the day's earnings
  cover: (G, st) => runUntil(G, st, (g) => g.screen === 'fish' && g.day === 8 && g.bag.length >= 4 && !targetMet(g)
      && g.phase === 'fight' && g.fish.sp.rarity === 'legend' && g.fish.style.leaping && g.fish.leapH > 0.8
      && g.fish.dist > 0.3 && g.fish.dist < 0.75 && Math.abs(g.fish.lateral) < 0.22 && g.tension > 30),
  plan: (G, st) => runUntil(G, st, (g) => g.screen === 'plan' && g.day >= 3),
  dock: (G, st) => runUntil(G, st, (g) => g.screen === 'dock' && g.day >= 4 && g.dayLog[g.dayLog.length - 1].count >= 6),
  dex: (G, st) => { runUntil(G, st, (g) => g.screen === 'won' || g.screen === 'lost'); actions.openDex(G); return true; },
  won: (G, st) => runUntil(G, st, (g) => g.screen === 'won'),
};

export function runShot(G, name) {
  const st = createSteward(G.seed, 0.95);
  const ok = (POSES[name] || POSES.cover)(G, st);
  G.msg = null;
  if (name !== 'cover') { G.ripples = []; G.splashes = []; }
  G.frozen = true;
  window.__shotOk = ok;
}
