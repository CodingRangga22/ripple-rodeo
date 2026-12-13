// FEATS: 24 badges (perfect hooks, orders, storms, legends, full Fishdex waters) checked after every catch and day.
// Badges are earned by how you fish, not just how much. Each test reads the game state; checkFeats runs after
// every landed fish and at the end of every day, and stamps the day a feat was first earned in G.feats.
import { SPECIES } from '../fish/species-33-plus-3-legendaries.js';

/** True once every non-legend species of a water is in the Fishdex. */
const waterFishdexFull = (G, water) => SPECIES.filter((s) => s.water === water && s.rarity !== 'legend').every((s) => G.dex[s.id]);
const landedLegend = (G, id) => G.stats.legends.some((e) => e.id === id);
const bestDayEarnings = (G) => Math.max(0, ...G.dayLog.map((l) => l.earned));

export const FEATS = [
  { id: 'first', label: 'FIRST FISH', desc: 'land your first fish', test: (G) => G.stats.landed >= 1 },
  { id: 'ten', label: '10 IN A DAY', desc: 'land 10 fish in one day', test: (G) => G.bag.length >= 10 },
  { id: 'fifteen', label: '15 IN A DAY', desc: 'land 15 fish in one day', test: (G) => G.bag.length >= 15 },
  { id: 'perfect5', label: '5 PERFECT', desc: '5 perfect hooks in one day', test: (G) => G.dayStats.perfect >= 5 },
  { id: 'perfect10', label: '10 PERFECT', desc: '10 perfect hooks in one day', test: (G) => G.dayStats.perfect >= 10 },
  { id: 'perfect50', label: '50 PERFECT', desc: '50 perfect hooks in the season', test: (G) => G.stats.perfect >= 50 },
  { id: 'clean', label: 'CLEAN DAY', desc: '8 fish in a day without a snapped line', test: (G) => G.bag.length >= 8 && G.dayStats.snaps === 0 },
  { id: 'order1', label: 'ORDER UP', desc: 'fill a dock order', test: (G) => G.stats.ordersFilled >= 1 },
  { id: 'board', label: 'FULL BOARD', desc: 'fill all 3 dock orders in one day', test: (G) => (G.orders || []).every((o) => o.done) },
  { id: 'order10', label: '10 ORDERS', desc: 'fill 10 dock orders in the season', test: (G) => G.stats.ordersFilled >= 10 },
  { id: 'rush', label: 'RUSH HOUR', desc: 'sell 4 market-rush fish in one day', test: (G) => G.bag.filter((e) => e.rush).length >= 4 },
  { id: 'storm', label: 'STORM CHASER', desc: 'land 4 fish in a storm run after 12:00', test: (G) => G.bag.filter((e) => e.storm).length >= 4 },
  { id: 'copperjaw', label: 'RIVER LEGEND', desc: 'land the Copperjaw Sturgeon', test: (G) => landedLegend(G, 'copperjaw') },
  { id: 'ghostcarp', label: 'LAKE LEGEND', desc: 'land the Glassmere Ghost Carp', test: (G) => landedLegend(G, 'ghostcarp') },
  { id: 'sailfin', label: 'SEA LEGEND', desc: 'land the Sunreef Sailfin', test: (G) => landedLegend(G, 'sailfin') },
  { id: 'rainlegend', label: 'LEGEND IN RAIN', desc: 'land a Legendary in drizzle', test: (G) => G.stats.legends.some((e) => e.wx === 'drizzle') },
  { id: 'riverdex', label: 'RIVER DEX', desc: 'catch all 11 Willow River species', test: (G) => waterFishdexFull(G, 'river') },
  { id: 'lakedex', label: 'LAKE DEX', desc: 'catch all 11 Glassmere Lake species', test: (G) => waterFishdexFull(G, 'lake') },
  { id: 'coastdex', label: 'COAST DEX', desc: 'catch all 11 Sunreef Coast species', test: (G) => waterFishdexFull(G, 'coast') },
  { id: 'halfdex', label: '18 SPECIES', desc: 'catch 18 different species', test: (G) => Object.keys(G.dex).length >= 18 },
  { id: 'heavy20', label: '20 KG FISH', desc: 'land a fish of 20 kg or more', test: (G) => !!G.stats.biggest && G.stats.biggest.kg >= 20 },
  { id: 'heavy40', label: '40 KG FISH', desc: 'land a fish of 40 kg or more', test: (G) => !!G.stats.biggest && G.stats.biggest.kg >= 40 },
  { id: 'bigday', label: '$500 DAY', desc: 'earn $500 or more in one day', test: (G) => bestDayEarnings(G) >= 500 },
  { id: 'season3k', label: '$3,000 SEASON', desc: 'earn $3,000 over the season', test: (G) => G.seasonEarned >= 3000 },
];

/** Stamp every feat newly earned; returns the new ones (for the catch pop). */
export function checkFeats(G) {
  const fresh = [];
  for (const f of FEATS) {
    if (G.feats[f.id] !== undefined || !f.test(G)) continue;
    G.feats[f.id] = G.day;
    fresh.push(f);
  }
  return fresh;
}

export const featCount = (G) => Object.keys(G.feats).length;
