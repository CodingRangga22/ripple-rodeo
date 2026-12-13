// DOCK ORDERS: 3 customers (chef, fishmonger, collector) post a bonus order every morning; fill it by 18:00 to get paid.
// Every morning three customers at the dock post one order each for today's water. Fill it before
// 18:00 and its bonus is paid with the day's sales (it counts toward the day's target). Each order asks for a
// different decision: the CHEF wants one species over a weight (pick its spot, lure and hours), the FISHMONGER
// wants several fish from one spot (commit to it), the COLLECTOR wants fish from a weather or a time of day (fish
// at the right moment). On Legend days the chef orders the Legendary.
import { SPECIES, WATERS } from '../fish/species-33-plus-3-legendaries.js';
import { weatherNow, timeOfDay, WEATHERS } from '../water/weather-time-bite-forecast.js';
import { STORM_FROM } from './daily-events-storm-and-market.js';

export const CUSTOMERS = {
  chef: { name: 'Chef Rosa', color: '#e2443a' },
  monger: { name: 'Fishmonger Bo', color: '#2f86d8' },
  collector: { name: 'Collector Juno', color: '#7a4ad0' },
};
const RARITY_PICK = { common: 3, uncommon: 2, rare: 1, legend: 0 };
const r5 = (v) => Math.max(5, Math.round(v / 5) * 5);

function weighOrder(sp) {
  // a Legend order is for landing it at all; other species must beat 40% of their size range
  const [lo, hi] = sp.kg, k = sp.rarity === 'legend' ? lo : lo + (hi - lo) * 0.4;
  return k >= 3 ? Math.round(k) : Math.round(k * 10) / 10;
}

/** Roll today's three orders. `d` is the season day, `reach` the farthest spot the rod reaches today. */
export function rollOrders(G, d, reach) {
  const water = WATERS[d.water], base = d.final ? 380 : d.target;
  const local = SPECIES.filter((s) => s.water === water.id);
  // CHEF: one fish of a species over a weight (the Legendary on Legend days)
  let sp = d.legend ? local.find((s) => s.rarity === 'legend') : null;
  if (!sp) {
    const pool = local.filter((s) => RARITY_PICK[s.rarity] > 0 && s.spots.some((i) => i <= reach));
    let x = G.rng() * pool.reduce((a, s) => a + RARITY_PICK[s.rarity], 0);
    sp = pool.find((s) => (x -= RARITY_PICK[s.rarity]) <= 0) || pool[0];
  }
  const minKg = weighOrder(sp);
  const chefBonus = Math.min(200, r5(sp.price * minKg * 0.6 + base * 0.08));
  // FISHMONGER: several fish from one spot the rod reaches
  const spot = Math.floor(G.rng() * (reach + 1)), many = 3 + Math.floor(G.rng() * 2);
  // COLLECTOR: fish caught in the storm, in a weather of today's forecast, or at a time of day
  const f = G.forecast[G.day];
  let col;
  if (G.event && G.event.id === 'storm') col = { kind: 'storm', need: 2, text: '2 fish in the STORM (after 12:00)' };
  else if (G.rng() < 0.5) {
    const wx = G.rng() < 0.5 ? f.am : f.pm;
    col = { kind: 'weather', wx, need: 2, text: `2 fish in ${WEATHERS[wx].name}` };
  } else {
    const tod = ['dawn', 'noon', 'dusk'][Math.floor(G.rng() * 3)];
    col = { kind: 'time', tod, need: 2, text: `2 fish at ${tod.toUpperCase()}` };
  }
  G.orders = [
    { who: 'chef', kind: 'species', sp: sp.id, minKg, need: 1, text: `${sp.name} ${minKg}+ kg`, bonus: chefBonus },
    { who: 'monger', kind: 'spot', spot, need: many, text: `${many} fish from ${water.spots[spot]}`, bonus: r5(base * 0.18 + 10) },
    { who: 'collector', ...col, bonus: r5(base * 0.15 + 10) },
  ].map((o) => ({ ...o, got: 0, done: false }));
}

/** Does a fish of species `sp`, `kg` kilos, caught now at the cast spot, count for order `o`? */
export function orderMatches(G, o, sp, kg, spot = G.castSpot) {
  switch (o.kind) {
    case 'species': return sp.id === o.sp && kg >= o.minKg;
    case 'spot': return spot === o.spot;
    case 'storm': return G.clock >= STORM_FROM && weatherNow(G) === 'drizzle';
    case 'weather': return weatherNow(G) === o.wx;
    case 'time': return timeOfDay(G.clock) === o.tod;
    default: return false;
  }
}

/** Called when a fish is landed: tick every open order it counts for. Returns the orders it just filled. */
export function fillOrders(G, sp, kg) {
  const filled = [];
  for (const o of G.orders || []) {
    if (o.done || !orderMatches(G, o, sp, kg)) continue;
    o.got++;
    if (o.got >= o.need) { o.done = true; filled.push(o); }
  }
  return filled;
}

export function ordersBonus(G) {
  return (G.orders || []).reduce((a, o) => a + (o.done ? o.bonus : 0), 0);
}

/** Short progress text for an order: ✓ when filled, else got/need. */
export function orderStatus(o) {
  return o.done ? '✓' : o.need > 1 ? `${o.got}/${o.need}` : 'open';
}

/** What open orders are worth per cast at `spot` given the bite odds (the autoplay steward weighs this). */
export function orderValueAt(G, spot, top) {
  let v = 0;
  for (const o of G.orders || []) {
    if (o.done) continue;
    const per = o.bonus / Math.max(1, o.need - o.got);
    for (const t of top) if (orderMatches(G, o, t.sp, (t.sp.kg[0] + t.sp.kg[1]) / 2, spot)) v += (t.pct / 100) * per * (o.kind === 'species' ? 0.5 : 1);
  }
  return v;
}

/** One line per order for the day log. */
export function orderLogLines(G) {
  return (G.orders || []).map((o) => ({ who: CUSTOMERS[o.who].name, text: o.text, done: o.done, bonus: o.bonus, got: o.got, need: o.need }));
}
