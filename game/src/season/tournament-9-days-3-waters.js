// The season: 9 tournament days over 3 waters. Each day has an earnings TARGET; miss it and the season ends.
// Days 3 and 6 are Legend days (a Legendary may bite out in deeper water). Day 9 is the Legend Final:
// land the Sunreef Sailfin to win the trophy.
import { SPECIES_BY_ID } from '../fish/species-33-plus-3-legendaries.js';
import { eventLogLine } from './daily-events-storm-and-market.js';
import { orderLogLines } from './dock-orders-three-customers.js';
import { checkFeats } from './feats-24-badges.js';

export const SEASON_DAYS = [
  { water: 0, target: 100, legend: false },
  { water: 0, target: 115, legend: false },
  { water: 0, target: 135, legend: true },
  { water: 1, target: 265, legend: false },
  { water: 1, target: 295, legend: false },
  { water: 1, target: 270, legend: true },
  { water: 2, target: 505, legend: false },
  { water: 2, target: 565, legend: false },
  { water: 2, target: 0, legend: true, final: 'sailfin' },
];

/** Today's sales plus the bonuses of the dock orders already filled. */
export function todayEarnings(G) {
  return G.bag.reduce((a, f) => a + f.value, 0) + (G.orders || []).reduce((a, o) => a + (o.done ? o.bonus : 0), 0);
}
export function todayKg(G) {
  return G.bag.reduce((a, f) => a + f.kg, 0);
}

/** Has today's goal been met? On the final day the goal is landing the Legendary. */
export function targetMet(G) {
  const d = SEASON_DAYS[G.day];
  if (d.final) return G.bag.some((f) => f.id === d.final);
  return todayEarnings(G) >= d.target;
}

export function goalText(G) {
  const d = SEASON_DAYS[G.day];
  if (d.final) return `LAND THE ${SPECIES_BY_ID[d.final].name.toUpperCase()}`;
  return `TARGET $${d.target}`;
}

/** Close the day: sell the bag, write the log, decide next screen (dock, won or lost). */
export function closeDay(G) {
  const earned = todayEarnings(G);
  const met = targetMet(G);
  const d = SEASON_DAYS[G.day];
  G.money += earned;
  G.seasonEarned += earned;
  G.dayLog.push({ day: G.day, earned, kg: todayKg(G), count: G.bag.length, met, target: d.target, catches: G.bag.slice(), event: eventLogLine(G),
    orders: orderLogLines(G), sales: G.bag.reduce((a, f) => a + f.value, 0) });
  G.dayLog[G.dayLog.length - 1].feats = checkFeats(G).map((f) => f.label); // day-end feats ($500 day, season total)
  G.sfx(met ? 'fanfare' : 'fail');
  if (!met) {
    G.result = { won: false, reason: d.final ? `The ${SPECIES_BY_ID[d.final].name} got away` : `Day ${G.day + 1} target missed by $${d.target - earned}` };
    G.screen = 'lost';
  } else if (G.day === SEASON_DAYS.length - 1) {
    G.result = { won: true };
    G.screen = 'won';
  } else {
    G.screen = 'dock';
  }
}
