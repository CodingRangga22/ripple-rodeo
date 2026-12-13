// SHOT DIRECTOR: ?shot=cover|plan|dock|dex|won&seed=N drives the REAL game with the autoplay steward on a fixed
// clock to a posed moment, then freezes it. It draws nothing itself: the screenshot is the game's own frame.
import { createSteward, stewardAct, planBest } from './autoplay-steward.js';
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
  // the Legend Final: the Sunreef Sailfin mid-leap, half spent (stamina 40-60%), tension high in the reel zone
  // (so the cue says HOLD THE REEL ZONE and the top line warns before it runs hot), goal open, a counted bag
  cover: (G, st) => runUntil(G, st, (g) => g.screen === 'fish' && g.day === 8 && g.bag.length >= 4 && !targetMet(g)
      && g.phase === 'fight' && g.fish.sp.rarity === 'legend' && g.fish.style.leaping && g.fish.leapH > 0.8
      && g.fish.stam >= 0.4 && g.fish.stam <= 0.6 && g.tension > 56 && g.tension < 77
      && g.fish.dist > 0.3 && g.fish.lateral < 0.05 && g.fish.lateral > -0.26),
  // a coast morning with all three spots in reach, after the steward has made its choice of spot and lure
  plan: (G, st) => {
    const ok = runUntil(G, st, (g) => g.screen === 'plan' && g.day >= 5 && g.money >= 180);
    const b = planBest(G, st); actions.chooseSpot(G, b.spot); actions.chooseLure(G, b.lure);
    return ok;
  },
  // a day-end log where the dock orders paid out
  dock: (G, st) => runUntil(G, st, (g) => g.screen === 'dock' && g.day >= 4 && g.dayLog[g.dayLog.length - 1].count >= 6
      && g.dayLog[g.dayLog.length - 1].orders.filter((o) => o.done).length >= 2),
  dex: (G, st) => { runUntil(G, st, (g) => g.screen === 'won' || g.screen === 'lost'); actions.openDex(G); return true; },
  won: (G, st) => runUntil(G, st, (g) => g.screen === 'won'),
};

export function runShot(G, name) {
  // the season-end shots follow a steward that goes after every Legend and new species (its choices only)
  const ender = name === 'won' || name === 'dex';
  const st = createSteward(G.seed, 0.95, { hunt: ender, collect: ender });
  const ok = (POSES[name] || POSES.cover)(G, st);
  G.msg = null;
  if (name !== 'cover') { G.ripples = []; G.splashes = []; }
  G.frozen = true;
  window.__shotOk = ok;
}
