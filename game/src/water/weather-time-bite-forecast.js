// Weather, time of day and the bite table: what bites where, when, on which lure.
import { SPECIES, WATERS } from '../fish/species-33-plus-3-legendaries.js';
import { equipped, lureMatches } from '../tackle/rods-lines-lures.js';
import { SEASON_DAYS } from '../season/tournament-9-days-3-waters.js';
import { eventBiteMult } from '../season/daily-events-storm-and-market.js';

export const WEATHERS = {
  sunny: { name: 'SUNNY', icon: 'sun' },
  breeze: { name: 'BREEZE', icon: 'wind' },
  drizzle: { name: 'DRIZZLE', icon: 'rain' },
  fog: { name: 'FOG', icon: 'fog' },
};
export const WEATHER_IDS = Object.keys(WEATHERS);
export const DAY_START = 6 * 60;
export const DAY_END = 18 * 60;
export const SPOT_REACH = [0.18, 0.45, 0.72]; // cast distance needed to reach spot 0 / 1 / 2

export function timeOfDay(clock) {
  return clock < 10 * 60 ? 'dawn' : clock < 15 * 60 ? 'noon' : 'dusk';
}
export function clockText(clock) {
  const h = Math.floor(clock / 60), m = Math.floor(clock % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
export function weatherNow(G) {
  const f = G.forecast[G.day];
  return G.clock < 12 * 60 ? f.am : f.pm;
}

export function makeForecast(rng) {
  const days = [];
  const pick = () => WEATHER_IDS[Math.floor(rng() * WEATHER_IDS.length)];
  for (let i = 0; i < SEASON_DAYS.length; i++) {
    const am = i === 0 ? 'sunny' : pick();
    const pm = rng() < 0.55 ? am : pick();
    days.push({ am, pm });
  }
  return days;
}

/** The spot a cast of distance `dist` really fishes: the chosen one, or the nearest it fell short to. */
export function spotReached(chosen, dist) {
  let s = 0;
  for (let i = 0; i <= chosen; i++) if (dist >= SPOT_REACH[i]) s = i;
  return s;
}

const RARITY_W = { common: 1, uncommon: 0.62, rare: 0.32, legend: 0 };

/** Bite weights for every fish that could take the bait right now at `spot`, given time, weather and lure. */
export function biteTable(G, spot, clock = G.clock) {
  const water = WATERS[SEASON_DAYS[G.day].water].id;
  const tod = timeOfDay(clock);
  const wx = clock < 12 * 60 ? G.forecast[G.day].am : G.forecast[G.day].pm;
  const { lure } = equipped(G);
  const legendDay = SEASON_DAYS[G.day].legend;
  const rows = [];
  for (const sp of SPECIES) {
    if (sp.water !== water || !sp.spots.includes(spot)) continue;
    let w = sp.rarity === 'legend' ? (legendDay ? (G.day === 8 ? 0.2 : 0.04) : 0) : RARITY_W[sp.rarity];
    if (w === 0) continue;
    w *= sp.times.includes(tod) ? 1.7 : 0.5;
    w *= sp.weathers.includes(wx) ? 1.45 : 0.75;
    w *= lureMatches(lure, sp) ? 2.8 : 0.35;
    if (sp.spots[0] === spot) w *= 1.25;
    w *= eventBiteMult(G, clock);
    rows.push({ sp, w });
  }
  return rows;
}

export function biteChance(rows) {
  const W = rows.reduce((a, r) => a + r.w, 0);
  return Math.min(0.95, 1 - Math.exp(-0.75 * W));
}

/** Roll who bites (or null for no bite) — deterministic from rng. */
export function rollBiter(rows, rng) {
  if (rng() > biteChance(rows)) return null;
  const W = rows.reduce((a, r) => a + r.w, 0);
  let x = rng() * W;
  for (const r of rows) { x -= r.w; if (x <= 0) return r.sp; }
  return rows.length ? rows[rows.length - 1].sp : null;
}

/** Top expected biters with percentages, for the PLAN line and the spot cards. */
export function forecastOdds(G, spot, clock = G.clock) {
  const rows = biteTable(G, spot, clock);
  const W = rows.reduce((a, r) => a + r.w, 0) || 1;
  const chance = biteChance(rows);
  return {
    chance,
    top: rows.map((r) => ({ sp: r.sp, pct: Math.round((100 * chance * r.w) / W) })).sort((a, b) => b.pct - a.pct),
  };
}
