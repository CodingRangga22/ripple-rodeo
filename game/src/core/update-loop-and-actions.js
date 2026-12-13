// One fixed-step update for the whole game, plus the actions buttons and keys call.
// Rendering never changes state; this file is the only place screens change.
import { startDay } from './game-state-and-rng.js';
import { updateCast, updateDayEnd } from '../play/cast-aim-power.js';
import { updateWait } from '../play/hook-on-the-beat.js';
import { updateFight } from '../play/line-tension-fight.js';
import { updateLanded } from '../play/catch-pop-and-record.js';
import { targetMet } from '../season/tournament-9-days-3-waters.js';
import { LURES } from '../tackle/rods-lines-lures.js';

export function update(G, dt) {
  if (G.frozen) return;
  G.time += dt;
  if (G.msg) { G.msg.t += dt; if (G.msg.t > G.msg.dur) G.msg = null; }
  for (const p of G.pops) p.t += dt;
  G.pops = G.pops.filter((p) => p.t < p.dur);
  for (const r of G.ripples) r.t += dt;
  G.ripples = G.ripples.filter((r) => r.t < 2.2);
  for (const s of G.splashes) s.t += dt;
  G.splashes = G.splashes.filter((s) => s.t < 0.9);
  G.bobDip = Math.max(0, G.bobDip - dt * 3);
  if (G.screen === 'fish') {
    switch (G.phase) {
      case 'ready': case 'charge': case 'flight': updateCast(G, dt); break;
      case 'wait': updateWait(G, dt); break;
      case 'fight': updateFight(G, dt); break;
      case 'landed': updateLanded(G, dt); break;
      case 'dayend': updateDayEnd(G, dt); break;
    }
  }
  G.input.pressed = false;
  G.input.released = false;
}

export const actions = {
  startSeason(G) { startDay(G); G.sfx('click'); },
  chooseSpot(G, i) { G.spot = i; G.sfx('click'); },
  chooseLure(G, id) { if (G.owned.lures.includes(id)) { G.gear.lure = id; G.sfx('click'); } },
  cycleLure(G, step) {
    const owned = LURES.filter((l) => G.owned.lures.includes(l.id));
    const i = owned.findIndex((l) => l.id === G.gear.lure);
    G.gear.lure = owned[(i + step + owned.length) % owned.length].id;
    G.sfx('click');
  },
  goFishing(G) { G.screen = 'fish'; G.phase = 'ready'; G.sfx('click'); },
  endDayEarly(G) {
    if (G.screen === 'fish' && G.phase === 'ready' && targetMet(G)) { G.phase = 'dayend'; G.phaseT = 0; }
  },
  nextDay(G) { G.day++; startDay(G); },
  openDex(G) { if (G.screen !== 'dex') { G.prevScreen = G.screen; G.screen = 'dex'; } },
  closeDex(G) { G.screen = G.prevScreen; },
};
