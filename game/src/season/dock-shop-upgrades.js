// DOCK SHOP: the day's catch is sold at the dock; spend the money on rods, lines and lures.
// Each item is a trade-off you can read: reach for far spots, line strength for heavy fish, lures for species.
import { RODS, LINES, LURES } from '../tackle/rods-lines-lures.js';

export const SHOP_SHELVES = [
  { kind: 'rods', slot: 'rod', title: 'RODS', items: RODS, stat: (r) => `reach ${Math.round(r.cast * 100)}% · reel x${r.reel}` },
  { kind: 'lines', slot: 'line', title: 'LINES', items: LINES, stat: (l) => `snap strength x${l.str}` },
  { kind: 'lures', slot: 'lure', title: 'LURES', items: LURES, stat: (l) => `draws ${l.tags.join(' + ')}` },
];

export const owns = (G, kind, id) => G.owned[kind].includes(id);

/** Buy (or, if owned, equip) an item. Returns true if anything changed. */
export function buyOrEquip(G, kind, id) {
  const shelf = SHOP_SHELVES.find((s) => s.kind === kind);
  const item = shelf.items.find((i) => i.id === id);
  if (!owns(G, kind, id)) {
    if (G.money < item.price) { G.sfx('fail'); return false; }
    G.money -= item.price;
    G.owned[kind].push(id);
    G.sfx('buy');
  }
  G.gear[shelf.slot] = id;
  return true;
}

/** The next not-yet-owned item on a shelf (the shop shows the next step up). */
export function nextUpgrade(G, kind) {
  const shelf = SHOP_SHELVES.find((s) => s.kind === kind);
  return shelf.items.find((i) => !owns(G, kind, i.id)) || null;
}
