// The live PLAN line and the action preview: what you can expect from this spot, lure, time and weather,
// and what the button you are about to press will do.
import { WATERS, SPECIES_BY_ID } from '../fish/species-18-plus-3-legendaries.js';
import { equipped } from '../tackle/rods-lines-lures.js';
import { forecastOdds, timeOfDay, weatherNow, WEATHERS, SPOT_REACH } from '../water/weather-time-bite-forecast.js';
import { SEASON_DAYS } from '../season/tournament-9-days-3-waters.js';
import { GREEN, secondsToTire, tensionRate } from './line-tension-fight.js';

export function spotName(G, spot = G.spot) {
  return WATERS[SEASON_DAYS[G.day].water].spots[spot];
}

export function planLine(G) {
  const { lure, rod } = equipped(G);
  const odds = forecastOdds(G, G.spot);
  const top = odds.top.slice(0, 2).map((o) => `${o.sp.name} ${o.pct}%`).join(' · ') || 'nothing biting';
  const reach = rod.cast < SPOT_REACH[G.spot] ? ' · ROD CANNOT REACH THIS SPOT' : '';
  const ev = G.event ? (G.event.id === 'market' ? ` · RUSH: ${SPECIES_BY_ID[G.event.sp].name} ×2` : ' · STORM RUN') : '';
  return `PLAN: ${lure.name} at ${spotName(G)} · ${timeOfDay(G.clock).toUpperCase()} · ${WEATHERS[weatherNow(G)].name} → ${top}${reach}${ev}`;
}

export function actionPreview(G) {
  switch (G.phase) {
    case 'ready': return 'HOLD [SPACE] / MOUSE to charge the cast · release to throw';
    case 'charge': {
      const need = Math.min(1, SPOT_REACH[G.spot] / equipped(G).rod.cast);
      return `RELEASE at ${Math.round(need * 100)}%+ power to reach ${spotName(G)}`;
    }
    case 'flight': return 'CASTING…';
    case 'wait': return 'READ THE RIPPLES · nibbles first · strike on the BIG BITE [SPACE]';
    case 'fight': {
      const up = tensionRate(G, true);
      const room = Math.max(0, 100 - G.tension);
      const holds = up > 0 ? (room / up).toFixed(1) : '∞';
      if (G.fish.stam < 0.05) return `FISH IS SPENT · REEL IT IN! · line holds ${holds}s · ${Math.round(G.fish.dist * 60)} m to the pier`;
      if (G.tension > 55) return `TENSION ${Math.round(G.tension)} · EASE OFF BEFORE ${GREEN[1]} · line holds ${holds}s if you keep reeling · fish tires in ~${secondsToTire(G)}s`;
      return `REEL [HOLD] · line holds ${holds}s at this pull · fish tires in ~${secondsToTire(G)}s · keep ${GREEN[0]}-${GREEN[1]}`;
    }
    case 'landed': return 'INTO THE BAG! [SPACE] to cast again';
    case 'dayend': return '18:00 · HORN! Heading back to the dock…';
    default: return '';
  }
}
