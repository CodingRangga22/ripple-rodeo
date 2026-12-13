// CATCH: the fish lands with its weight on the scale, a price, and a record flag. It goes in today's bag and the Fishdex.
import { clockText, weatherNow } from '../water/weather-time-bite-forecast.js';
import { STORM_FROM } from '../season/daily-events-storm-and-market.js';
import { checkFeats } from '../season/feats-24-badges.js';
import { castTarget, endCast } from './cast-aim-power.js';
import { eventPriceMult } from '../season/daily-events-storm-and-market.js';
import { fillOrders, CUSTOMERS } from '../season/dock-orders-three-customers.js';

export function fishValue(sp, kg) {
  return Math.round(sp.price * kg + (sp.rarity === 'rare' ? 15 : sp.rarity === 'legend' ? 120 : 2));
}

export function landFish(G) {
  const f = G.fish, sp = f.sp;
  const prev = G.dex[sp.id];
  const record = !!prev && f.kg > prev.best;
  const first = !prev;
  G.dex[sp.id] = { count: (prev ? prev.count : 0) + 1, best: Math.max(prev ? prev.best : 0, f.kg) };
  const mult = eventPriceMult(G, sp); // MARKET RUSH pays double for one species today
  const entry = { id: sp.id, name: sp.name, kg: f.kg, value: fishValue(sp, f.kg) * mult, time: clockText(G.clock), record, first, rarity: sp.rarity, rush: mult > 1 };
  // dock orders this fish fills (their bonus is paid with the day's sales)
  entry.wx = weatherNow(G);
  entry.storm = !!G.event && G.event.id === 'storm' && G.clock >= STORM_FROM;
  const filled = fillOrders(G, sp, f.kg);
  G.stats.ordersFilled += filled.length;
  if (filled.length) { entry.orders = filled.map((o) => ({ who: CUSTOMERS[o.who].name, bonus: o.bonus })); }
  G.bag.push(entry);
  G.stats.landed++;
  if (!G.stats.biggest || f.kg > G.stats.biggest.kg) G.stats.biggest = entry;
  if (sp.rarity === 'legend') G.stats.legends.push(entry);
  const feats = checkFeats(G);
  if (feats.length) entry.feats = feats.map((x) => x.label);
  G.pops.push({ entry, sp, t: 0, dur: 2.6 });
  const p = castTarget(G);
  G.splashes.push({ x: 300, y: 640, t: 0, size: 1.2 });
  G.ripples.push({ x: p.x, y: p.y, t: 0, size: 1, kind: 'land' });
  G.sfx(sp.rarity === 'legend' || record ? 'record' : 'catch');
  G.phase = 'landed'; G.phaseT = 0;
}

export function updateLanded(G, dt) {
  G.phaseT += dt;
  if (G.phaseT > 2.4 || (G.phaseT > 0.7 && G.input.pressed)) endCast(G, 40);
}

export function catchBanner(entry) {
  if (entry.rarity === 'legend') return 'LEGENDARY!';
  if (entry.record) return 'NEW RECORD!';
  if (entry.first) return 'NEW SPECIES!';
  return 'LANDED!';
}
