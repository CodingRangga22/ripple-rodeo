// The fishing screen, layered: world (sky, water, shore) → ripples → the hooked fish → angler, rod and line
// → HUD in the sky band and on the dock band → catch pop and messages on top.
import { SEASON_DAYS, targetMet } from '../season/tournament-9-days-3-waters.js';
import { weatherNow } from '../water/weather-time-bite-forecast.js';
import { drawScene, waterPoint } from '../water/scene-sky-water-shore.js';
import { drawRipples, drawSplashes } from '../water/ripple-rhythm-on-water.js';
import { drawShallowsLife } from '../water/shallows-life-pads-and-shadows.js';
import { drawCueBanner } from './cue-banner-on-the-water.js';
import { castTarget } from '../play/cast-aim-power.js';
import { drawAngler, drawRodAndLine, drawHookedFish } from './angler-rod-line-and-hooked-fish.js';
import { drawTopHud } from './hud-top-day-rhythm-money.js';
import { drawBottomHud, drawMessage, drawCatchPop } from './hud-dock-bag-tension-log.js';
import { button, text, INK } from './draw-kit-panels-text-buttons.js';
import { drawOrdersChip } from './orders-board-and-live-chip.js';
import { actions } from '../core/update-loop-and-actions.js';

export function drawFishingScreen(G, ctx) {
  const leap = G.phase === 'fight' && G.fish && G.fish.leapH > 0.05 ? waterPoint(G.fish.dist, G.fish.lateral) : null;
  drawScene(G, ctx, SEASON_DAYS[G.day].water, { weather: weatherNow(G), clock: G.clock, spot: G.spot, clearOf: leap && { x: leap.x, y: leap.y, r: 190 } });
  drawShallowsLife(G, ctx, SEASON_DAYS[G.day].water);
  drawRipples(G, ctx);
  drawSplashes(G, ctx);
  // under water the fish sits below the line; in the air it is drawn over it, so the line runs behind the leap
  const airborne = G.phase === 'fight' && G.fish && G.fish.leapH > 0.05;
  if (!airborne) drawHookedFish(G, ctx);
  drawAngler(G, ctx);
  const line = drawRodAndLine(G, ctx, G.phase === 'wait' || G.phase === 'flight' ? castTarget(G) : null);
  if (airborne) drawHookedFish(G, ctx);
  drawCueBanner(G, ctx, line);
  drawTopHud(G, ctx);
  drawOrdersChip(G, ctx);
  drawBottomHud(G, ctx);
  if (G.phase === 'ready' && targetMet(G)) {
    button(G, ctx, 'GOAL MET · END DAY [E]', 1000, 154, 268, 44, () => actions.endDayEarly(G), { color: '#1f9a4a', size: 17 });
  }
  if (G.phase === 'dayend') text(ctx, '18:00 · THE HORN SOUNDS · BACK TO THE DOCK', 640, 240, { size: 36, heavy: true, align: 'center', color: '#ffd23a', stroke: INK, lw: 7 });
  drawCatchPop(G, ctx);
  drawMessage(G, ctx);
}
