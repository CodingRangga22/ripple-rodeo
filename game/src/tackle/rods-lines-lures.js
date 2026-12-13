// Tackle: 6 rods, 4 lines, 8 lures. Gear changes the cast and the fight:
//   rod.cast  = farthest reach (0..1 of the water); the far spot needs 0.75+
//   rod.reel  = how fast line comes in;  rod.flex = how much a surge is softened;  rod.hookMs = wider hook window
//   line.str  = how much pull the line takes before it SNAPs
//   lure.tags = species tags it attracts (x3 bite weight), others bite at x0.4

export const RODS = [
  { id: 'willow', name: 'Willow Switch', cast: 0.62, reel: 1.0, flex: 1.0, hookMs: 0, price: 0 },
  { id: 'reed', name: 'Reed Runner', cast: 0.72, reel: 1.15, flex: 1.05, hookMs: 25, price: 70 },
  { id: 'glass', name: 'Glassfiber Pro', cast: 0.84, reel: 1.25, flex: 1.15, hookMs: 35, price: 160 },
  { id: 'long', name: 'Long Caster', cast: 1.0, reel: 1.2, flex: 1.15, hookMs: 30, price: 260 },
  { id: 'tide', name: 'Tidebreaker', cast: 0.95, reel: 1.5, flex: 1.35, hookMs: 40, price: 380 },
  { id: 'titan', name: 'Sunreef Titan', cast: 1.0, reel: 1.75, flex: 1.55, hookMs: 55, price: 600 },
];

export const LINES = [
  { id: 'mono6', name: '6 lb Mono', str: 1.0, price: 0 },
  { id: 'braid12', name: '12 lb Braid', str: 1.55, price: 80 },
  { id: 'fluoro25', name: '25 lb Fluoro', str: 2.3, price: 200 },
  { id: 'steel50', name: '50 lb Steelcore', str: 3.4, price: 420 },
];

export const LURES = [
  { id: 'worm', name: 'Garden Worm', tags: ['worm', 'bottom'], color: '#d8607a', price: 0 },
  { id: 'cricket', name: 'Cricket', tags: ['bug'], color: '#6a8a2a', price: 20 },
  { id: 'spinner', name: 'Silver Spinner', tags: ['shiny', 'minnow'], color: '#c8d4e0', price: 35 },
  { id: 'popper', name: 'Frog Popper', tags: ['surface'], color: '#4ac04a', price: 45 },
  { id: 'jig', name: 'Bottom Jig', tags: ['bottom'], color: '#7a4ad0', price: 40 },
  { id: 'squid', name: 'Squid Strip', tags: ['squid'], color: '#f0c0d0', price: 40 },
  { id: 'crank', name: 'Diving Crank', tags: ['minnow', 'surface'], color: '#ff8a1a', price: 70 },
  { id: 'spoon', name: 'Sunflash Spoon', tags: ['shiny', 'squid'], color: '#ffd23a', price: 90 },
];

export const byId = (list, id) => list.find((x) => x.id === id);

export function equipped(G) {
  return { rod: byId(RODS, G.gear.rod), line: byId(LINES, G.gear.line), lure: byId(LURES, G.gear.lure) };
}

export function lureMatches(lure, species) {
  return species.tags.some((t) => lure.tags.includes(t));
}
