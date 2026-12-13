// AUTOPLAY STEWARD: a simple bot that plays whole seasons through the real game actions and inputs.
// Used to balance the season (20 seeded runs) and by the shot director to reach posed moments.
import { makeRng } from '../core/game-state-and-rng.js';
import { actions, update } from '../core/update-loop-and-actions.js';
import { equipped, LURES } from '../tackle/rods-lines-lures.js';
import { forecastOdds, SPOT_REACH } from '../water/weather-time-bite-forecast.js';
import { fishValue } from '../play/catch-pop-and-record.js';
import { eventPriceMult } from '../season/daily-events-storm-and-market.js';
import { orderValueAt } from '../season/dock-orders-three-customers.js';
import { biteClock } from '../play/hook-on-the-beat.js';
import { SHOP_SHELVES, nextUpgrade, buyOrEquip } from '../season/dock-shop-upgrades.js';

/** hunt: values a Legend not yet landed far above its price (shot director only).
 *  collect: prefers species missing from the Fishdex. Both only change the bot's choices, never the game's odds. */
export function createSteward(seed, skill = 0.8, { hunt = false, collect = false } = {}) {
  return { rng: makeRng(seed * 7 + 3), skill, hunt, collect, react: 0, wantPower: 0.5, reeling: false, waitFor: 0 };
}

function wantBonus(G, st, sp) {
  if (!st || G.dex[sp.id]) return 1;
  if (st.hunt && sp.rarity === 'legend') return 40;
  return st.collect ? 4 : 1;
}

/** Pick the spot and lure with the best expected value per cast right now. */
export function planBest(G, st = null) {
  const { rod } = equipped(G);
  let best = { ev: -1, spot: 0, lure: G.gear.lure };
  for (let spot = 0; spot < 3; spot++) {
    if (rod.cast < SPOT_REACH[spot] + 0.04) continue;
    for (const lure of LURES.filter((l) => G.owned.lures.includes(l.id))) {
      const keep = G.gear.lure; G.gear.lure = lure.id;
      const top = forecastOdds(G, spot).top;
      const ev = top.reduce((a, o) => a + (o.pct / 100) * fishValue(o.sp, (o.sp.kg[0] + o.sp.kg[1]) / 2.6) * eventPriceMult(G, o.sp) * wantBonus(G, st, o.sp), 0)
        + orderValueAt(G, spot, top); // open dock orders this spot and lure could fill
      G.gear.lure = keep;
      if (ev > best.ev) best = { ev, spot, lure: lure.id };
    }
  }
  return best;
}

function shopRound(G) {
  let bought = true;
  while (bought) {
    bought = false;
    for (const kind of ['lines', 'rods', 'lures']) {
      const up = nextUpgrade(G, kind);
      const reserve = kind === 'lures' ? 40 : 0;
      if (up && G.money - reserve >= up.price) { buyOrEquip(G, kind, up.id); bought = true; }
    }
  }
}

/** Decide inputs for this tick. Called before update(). */
export function stewardAct(G, st, dt) {
  const inp = G.input;
  if (G.screen === 'title') return actions.startSeason(G);
  if (G.screen === 'plan') {
    const b = planBest(G, st);
    actions.chooseSpot(G, b.spot); actions.chooseLure(G, b.lure);
    return actions.goFishing(G);
  }
  if (G.screen === 'dock') { shopRound(G); return actions.nextDay(G); }
  if (G.screen !== 'fish') return;
  const press = () => { inp.down = true; inp.pressed = true; };
  const release = () => { inp.down = false; inp.released = true; };
  // re-plan every few casts as time and weather change
  if (G.phase === 'ready') {
    if (st.waitFor > 0) { st.waitFor -= dt; return; }
    const b = planBest(G, st); G.spot = b.spot; G.gear.lure = b.lure;
    const { rod } = equipped(G);
    st.wantPower = Math.min(1, (SPOT_REACH[G.spot] + 0.05 + st.rng() * 0.1) / rod.cast);
    st.waitFor = 0.3;
    return press();
  }
  if (G.phase === 'charge') {
    if (Math.abs(G.power - st.wantPower) < 0.03 || (G.powerDir < 0 && G.power < st.wantPower)) release();
    return;
  }
  if (G.phase === 'wait') {
    const b = G.bite;
    if (!b.seq) return;
    const last = b.fired[b.fired.length - 1];
    if (last && last.kind === 'B') {
      if (!st.react) st.react = 0.02 + st.rng() * (0.32 - 0.25 * st.skill);
      st.react -= dt;
      if (st.react <= 0) { st.react = 0; press(); inp.down = false; }
    } else if (last && st.rng() < (1 - st.skill) * 0.004) { press(); inp.down = false; }
    return;
  }
  if (G.phase === 'fight') {
    // a human-like decision lag: re-think the reel only every ~0.15 s
    st.think = (st.think || 0) - dt;
    if (st.think > 0) { inp.down = st.reeling; return; }
    st.think = 0.12 + st.rng() * 0.08 * (2 - st.skill);
    const hi = 56 + 10 * st.skill, lo = hi - 14;
    if (G.tension > hi) st.reeling = false;
    else if (G.tension < lo || G.fish.style.leaping) st.reeling = true;
    inp.down = st.reeling;
    return;
  }
  inp.down = false;
}

/** Play a whole season headlessly; returns the final state. */
export function simulateSeason(createGame, seed, skill = 0.8, maxSeconds = 60 * 90, opts = {}) {
  const G = createGame(seed);
  const st = createSteward(seed, skill, opts);
  const dt = 1 / 30;
  for (let t = 0; t < maxSeconds && G.screen !== 'won' && G.screen !== 'lost'; t += dt) {
    stewardAct(G, st, dt);
    update(G, dt);
  }
  return G;
}
