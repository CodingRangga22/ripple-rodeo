// Boot: canvas, keyboard + mouse input, fixed-step loop, screen rendering. ?shot=… hands control to the shot director.
import { createGame } from './core/game-state-and-rng.js';
import { update, actions } from './core/update-loop-and-actions.js';
import { createAudio } from './audio/synth-sfx-and-music.js';
import { drawFishingScreen } from './ui/fishing-screen-compose.js';
import { drawPlanScreen } from './ui/morning-plan-spots-lures-orders-screen.js';
import { drawDockScreen } from './ui/dock-day-log-and-shop-screen.js';
import { drawFishdexScreen } from './ui/fishdex-screen.js';
import { drawTitleScreen, drawWonScreen, drawLostScreen } from './ui/title-trophy-and-season-over-screens.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed')) || 1 + (Date.now() % 99991);
const G = createGame(seed);
window.__G = G;
const audio = createAudio();
if (!shot) G.sfx = audio.play;

const SCREENS = { title: drawTitleScreen, plan: drawPlanScreen, fish: drawFishingScreen, dock: drawDockScreen, dex: drawFishdexScreen, won: drawWonScreen, lost: drawLostScreen };

function render() {
  G.buttons = [];
  ctx.save();
  // deep-water base under every screen, so no part of the frame is ever left transparent
  ctx.fillStyle = '#1c6fa8'; ctx.fillRect(0, 0, 1280, 800);
  SCREENS[G.screen](G, ctx);
  ctx.restore();
}

function toCanvas(e) {
  const r = canvas.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * 1280, y: ((e.clientY - r.top) / r.height) * 800 };
}

function press() { if (!G.input.down) G.input.pressed = true; G.input.down = true; }
function release() { if (G.input.down) G.input.released = true; G.input.down = false; }

function primaryAction() {
  if (G.screen === 'title') actions.startSeason(G);
  else if (G.screen === 'plan') actions.goFishing(G);
  else if (G.screen === 'dock') actions.nextDay(G);
  else if (G.screen === 'fish') press();
}

canvas.addEventListener('mousedown', (e) => {
  audio.unlock();
  const p = toCanvas(e);
  const hit = [...G.buttons].reverse().find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (hit) hit.onClick();
  else if (G.screen === 'fish') press();
});
window.addEventListener('mouseup', release);
window.addEventListener('keydown', (e) => {
  if (shot) return;
  audio.unlock();
  const k = e.key.toLowerCase();
  if (k === ' ' || k === 'enter') { e.preventDefault(); if (!e.repeat) primaryAction(); }
  else if (k === 'f') { G.screen === 'dex' ? actions.closeDex(G) : actions.openDex(G); }
  else if (k === 'm') audio.toggleMute();
  else if (G.screen === 'plan' && '123'.includes(k)) actions.chooseSpot(G, Number(k) - 1);
  else if (G.screen === 'plan' && (k === 'q' || k === 'e')) actions.cycleLure(G, k === 'q' ? -1 : 1);
  else if (G.screen === 'fish' && k === 'e') actions.endDayEarly(G);
});
window.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') release(); });

function fit() {
  const s = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  canvas.style.width = `${1280 * s}px`; canvas.style.height = `${800 * s}px`;
}
window.addEventListener('resize', fit); fit();

const STEP = 1 / 60;
let last = performance.now(), acc = 0;
function frame(now) {
  acc += Math.min(0.25, (now - last) / 1000); last = now;
  while (acc >= STEP) { update(G, STEP); acc -= STEP; }
  render();
  requestAnimationFrame(frame);
}

if (shot) {
  import('./dev/shot-director.js').then((m) => { m.runShot(G, shot); render(); window.__shotReady = true; });
} else {
  requestAnimationFrame(frame);
}
