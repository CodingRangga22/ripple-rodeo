// DAILY EVENTS: some days bring a twist that changes the plan. Rolled from the season seed when the day starts
// (never on day 1 or on the Legend Final), shown on the plan screen and the PLAN ribbon, and summed up in the log.
//   MARKET RUSH: the fish market pays double for one local species today.
//   STORM RUN:   the afternoon turns to drizzle and fish feed hard ahead of the storm: +35% bites from 12:00.
import { SPECIES, SPECIES_BY_ID, WATERS } from '../fish/species-18-plus-3-legendaries.js';

export const STORM_FROM = 12 * 60, STORM_BITE = 1.35, RUSH_MULT = 2;

/** Pick today's event (or none) for the season day `d`. Called once by startDay. */
export function rollDayEvent(G, d) {
  G.event = null;
  if (G.day === 0 || d.final) return;
  const r = G.rng();
  if (r < 0.4) {
    const water = WATERS[d.water].id;
    const pool = SPECIES.filter((s) => s.water === water && s.rarity !== 'legend');
    G.event = { id: 'market', sp: pool[Math.floor(G.rng() * pool.length)].id };
  } else if (r < 0.65) {
    G.event = { id: 'storm' };
    if (G.forecast[G.day]) G.forecast[G.day].pm = 'drizzle';
  }
}

/** Sale multiplier for a fish landed today. */
export function eventPriceMult(G, sp) {
  return G.event && G.event.id === 'market' && G.event.sp === sp.id ? RUSH_MULT : 1;
}

/** Bite-weight multiplier at this clock time. */
export function eventBiteMult(G, clock) {
  return G.event && G.event.id === 'storm' && clock >= STORM_FROM ? STORM_BITE : 1;
}

/** Short label for the plan ribbon and the plan screen, or ''. */
export function eventLabel(G) {
  if (!G.event) return '';
  if (G.event.id === 'market') return `MARKET RUSH · ${SPECIES_BY_ID[G.event.sp].name} sells ×${RUSH_MULT} today`;
  return `STORM RUN · drizzle from 12:00 · bites +${Math.round((STORM_BITE - 1) * 100)}% before the storm`;
}

/** One line for the day log, from what was actually caught. */
export function eventLogLine(G) {
  if (!G.event) return '';
  if (G.event.id === 'market') {
    const rush = G.bag.filter((e) => e.rush);
    const extra = rush.reduce((a, e) => a + e.value - e.value / RUSH_MULT, 0);
    return `MARKET RUSH: ${rush.length} ${SPECIES_BY_ID[G.event.sp].name} sold ×${RUSH_MULT} (+$${Math.round(extra)} extra)`;
  }
  const late = G.bag.filter((e) => e.time >= '12:00').length;
  return `STORM RUN: ${late} fish landed in the pre-storm feed after 12:00`;
}
