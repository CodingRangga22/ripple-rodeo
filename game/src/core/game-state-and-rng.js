// The whole game state in one object (G), its seeded random generator and day start.
// Pure data + logic: no DOM here, so the autoplay steward can run seasons headlessly.
import { makeForecast, DAY_START, SPOT_REACH } from '../water/weather-time-bite-forecast.js';
import { SEASON_DAYS } from '../season/tournament-9-days-3-waters.js';
import { rollDayEvent } from '../season/daily-events-storm-and-market.js';
import { rollOrders } from '../season/dock-orders-three-customers.js';
import { equipped } from '../tackle/rods-lines-lures.js';

export function makeRng(seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

export function createGame(seed = 1) {
  const rng = makeRng(seed);
  return {
    seed, rng, time: 0,
    screen: 'title', prevScreen: 'title',
    day: 0, clock: DAY_START, spot: 0,
    money: 25, seasonEarned: 0,
    gear: { rod: 'willow', line: 'mono6', lure: 'worm' },
    owned: { rods: ['willow'], lines: ['mono6'], lures: ['worm'] },
    forecast: makeForecast(rng),
    dex: {}, bag: [], dayLog: [], feats: {}, orders: [], dayStats: { perfect: 0, snaps: 0 },
    phase: 'ready', phaseT: 0, power: 0, powerDir: 1, castDist: 0, castSpot: 0,
    bite: null, fish: null, tension: 0, slackT: 0, bobDip: 0,
    msg: null, pops: [], ripples: [], splashes: [],
    input: { down: false, pressed: false, released: false },
    stats: { casts: 0, hooks: 0, perfect: 0, snaps: 0, escapes: 0, landed: 0, biggest: null, legends: [], ordersFilled: 0 },
    result: null, frozen: false, buttons: [],
    sfx: () => {},
  };
}

export function startDay(G) {
  G.clock = DAY_START;
  G.bag = [];
  G.phase = 'ready';
  G.bite = null; G.fish = null; G.tension = 0;
  G.pops = []; G.ripples = []; G.splashes = []; G.msg = null;
  rollDayEvent(G, SEASON_DAYS[G.day]);
  const cast = equipped(G).rod.cast;
  rollOrders(G, SEASON_DAYS[G.day], SPOT_REACH.filter((r) => cast >= r).length - 1);
  G.dayStats = { perfect: 0, snaps: 0 };
  G.screen = 'plan';
}

export function say(G, text, color = '#ffffff', dur = 1.8) {
  G.msg = { text, color, t: 0, dur };
}

export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
