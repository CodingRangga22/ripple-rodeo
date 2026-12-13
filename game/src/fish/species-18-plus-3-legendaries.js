// Every fish in RIPPLE RODEO: 18 species + 3 Legendaries over three waters.
// rhythm: the bite rhythm the bobber plays ('n' nibble, '.' rest, 'B' the real bite you hook on).
// tempo: milliseconds per rhythm step. fight: the fight style (see fight-styles-and-stamina.js).
// spots: which of the water's 3 spots hold it (0 near, 1 mid, 2 far). times/weathers: when it bites best.
// tags: what lures it takes. look: the silhouette recipe draw-fish-by-species.js turns into the fish.

export const WATERS = [
  { id: 'river', name: 'WILLOW RIVER', spots: ['Reed Bank', 'Riffle Run', 'Deep Bend'] },
  { id: 'lake', name: 'GLASSMERE LAKE', spots: ['Lily Pads', 'Weed Edge', 'Drop-off'] },
  { id: 'coast', name: 'SUNREEF COAST', spots: ['Pier Pilings', 'Sand Flats', 'Blue Edge'] },
];

const L = (body, back, belly, fin, extra = {}) => ({ body, back, belly, fin, ...extra });

export const SPECIES = [
  // ---- Willow River ----
  { id: 'brook', name: 'Brook Trout', water: 'river', spots: [1], kg: [0.3, 1.4], price: 12, rhythm: 'n.n.B', tempo: 250, fight: 'dash',
    times: ['dawn', 'dusk'], weathers: ['drizzle', 'fog'], tags: ['bug', 'shiny'], rarity: 'common',
    look: L('trout', '#3f6a3a', '#f4a35a', '#e0603a', { h: 0.27, tail: 'square', dorsal: 'low', pattern: 'spots', accent: '#ffe066' }) },
  { id: 'perch', name: 'Yellow Perch', water: 'river', spots: [0], kg: [0.2, 0.9], price: 11, rhythm: 'nn..B', tempo: 230, fight: 'thrash',
    times: ['dawn', 'noon'], weathers: ['sunny', 'breeze'], tags: ['worm', 'bug'], rarity: 'common',
    look: L('perch', '#5d7f26', '#ffe56b', '#ff8a1f', { h: 0.33, tail: 'fork', dorsal: 'spiny', pattern: 'bars', accent: '#2f4a12' }) },
  { id: 'chub', name: 'River Chub', water: 'river', spots: [0, 1], kg: [0.4, 2.0], price: 7, rhythm: 'n..n..B', tempo: 230, fight: 'sulk',
    times: ['dawn', 'noon', 'dusk'], weathers: ['breeze', 'drizzle'], tags: ['worm', 'bug'], rarity: 'common',
    look: L('chub', '#69757c', '#efe9d8', '#e0703f', { h: 0.29, tail: 'fork', dorsal: 'low', pattern: 'scales', accent: '#aab3b8' }) },
  { id: 'rainbow', name: 'Rainbow Trout', water: 'river', spots: [1, 2], kg: [0.6, 3.2], price: 13, rhythm: 'n.n.n.B', tempo: 200, fight: 'leap',
    times: ['dawn', 'noon'], weathers: ['sunny', 'breeze'], tags: ['shiny', 'bug'], rarity: 'uncommon',
    look: L('trout', '#4f7d6b', '#f6f2ea', '#c9a0a0', { h: 0.27, tail: 'square', dorsal: 'low', pattern: 'band', accent: '#ff5f8f' }) },
  { id: 'pike', name: 'Northern Pike', water: 'river', spots: [2, 0], kg: [1.5, 7], price: 8, rhythm: '...n...B', tempo: 220, fight: 'dash',
    times: ['noon', 'dusk'], weathers: ['sunny', 'fog'], tags: ['minnow', 'shiny'], rarity: 'uncommon',
    look: L('pike', '#3b6a35', '#f3f0cf', '#7a8a3a', { h: 0.19, tail: 'fork', dorsal: 'rear', pattern: 'beans', accent: '#d9eaa0' }) },
  { id: 'catfish', name: 'Channel Catfish', water: 'river', spots: [2], kg: [1, 6], price: 8, rhythm: 'n.....nB', tempo: 190, fight: 'sulk',
    times: ['dusk'], weathers: ['drizzle', 'fog'], tags: ['bottom', 'worm'], rarity: 'uncommon',
    look: L('catfish', '#667788', '#eef0f2', '#55606c', { h: 0.24, tail: 'fork', dorsal: 'low', pattern: 'specks', whiskers: true, accent: '#2d3640' }) },
  // ---- Glassmere Lake ----
  { id: 'bluegill', name: 'Bluegill', water: 'lake', spots: [0], kg: [0.1, 0.6], price: 14, rhythm: 'nnn.B', tempo: 170, fight: 'thrash',
    times: ['noon'], weathers: ['sunny', 'breeze'], tags: ['bug', 'worm'], rarity: 'common',
    look: L('sunfish', '#3b6b8c', '#ffae3d', '#4a7a9a', { h: 0.56, tail: 'square', dorsal: 'spiny', pattern: 'bars', accent: '#16324f' }) },
  { id: 'bass', name: 'Largemouth Bass', water: 'lake', spots: [0, 1], kg: [0.8, 4.5], price: 11, rhythm: 'n...n.B', tempo: 220, fight: 'leap',
    times: ['dawn', 'dusk'], weathers: ['breeze', 'drizzle'], tags: ['surface', 'minnow'], rarity: 'common',
    look: L('bass', '#4c7a33', '#f0ebc4', '#6a8a3a', { h: 0.34, tail: 'square', dorsal: 'spiny', pattern: 'stripe', accent: '#24401a' }) },
  { id: 'carp', name: 'Common Carp', water: 'lake', spots: [1, 2], kg: [2, 9], price: 5, rhythm: 'n.n.n.n...B', tempo: 220, fight: 'sulk',
    times: ['noon', 'dusk'], weathers: ['sunny', 'breeze'], tags: ['bottom', 'worm'], rarity: 'common',
    look: L('carp', '#9a7834', '#f4da8a', '#c4683a', { h: 0.4, tail: 'fork', dorsal: 'long', pattern: 'scales', whiskers: true, accent: '#6a4f1c' }) },
  { id: 'walleye', name: 'Walleye', water: 'lake', spots: [2], kg: [0.8, 4], price: 13, rhythm: '..n..n..B', tempo: 200, fight: 'circle',
    times: ['dawn', 'dusk'], weathers: ['fog', 'drizzle'], tags: ['minnow', 'shiny'], rarity: 'uncommon',
    look: L('perch', '#8a7a36', '#f6f0d6', '#a08a4a', { h: 0.25, tail: 'fork', dorsal: 'twin', pattern: 'mottle', bigEye: true, accent: '#5a4a1a' }) },
  { id: 'laketrout', name: 'Lake Trout', water: 'lake', spots: [2], kg: [2, 10], price: 9, rhythm: 'n...n...n.B', tempo: 200, fight: 'sulk',
    times: ['dawn', 'noon'], weathers: ['fog', 'breeze'], tags: ['shiny', 'minnow'], rarity: 'uncommon',
    look: L('trout', '#4a5c4c', '#e8e4d2', '#e88a6a', { h: 0.25, tail: 'fork', dorsal: 'low', pattern: 'specks', accent: '#dfe8d8' }) },
  { id: 'musky', name: 'Muskellunge', water: 'lake', spots: [1], kg: [4, 14], price: 10, rhythm: '....n....B', tempo: 200, fight: 'leap',
    times: ['dusk'], weathers: ['breeze', 'sunny'], tags: ['surface', 'minnow'], rarity: 'rare',
    look: L('pike', '#7a8a56', '#f2eed2', '#9a6a3a', { h: 0.19, tail: 'fork', dorsal: 'rear', pattern: 'bars', accent: '#4a5a2a' }) },
  // ---- Sunreef Coast ----
  { id: 'mackerel', name: 'Mackerel', water: 'coast', spots: [0, 2], kg: [0.3, 1.2], price: 10, rhythm: 'nn.nn.B', tempo: 150, fight: 'dash',
    times: ['dawn', 'noon'], weathers: ['sunny', 'breeze'], tags: ['shiny', 'squid'], rarity: 'common',
    look: L('mackerel', '#1f7f8f', '#f4f8fa', '#6aa8b0', { h: 0.22, tail: 'fork', dorsal: 'twin', pattern: 'wavy', accent: '#0d3a48' }) },
  { id: 'flounder', name: 'Flounder', water: 'coast', spots: [1], kg: [0.5, 3], price: 13, rhythm: 'n.......B', tempo: 190, fight: 'sulk',
    times: ['noon', 'dusk'], weathers: ['fog', 'drizzle'], tags: ['bottom', 'squid'], rarity: 'common',
    look: L('flounder', '#a2896a', '#a2896a', '#8a7258', { h: 0.55, tail: 'round', dorsal: 'fringe', pattern: 'specks', accent: '#5a4632' }) },
  { id: 'snapper', name: 'Red Snapper', water: 'coast', spots: [0, 2], kg: [1, 7], price: 14, rhythm: 'n.n..n.B', tempo: 210, fight: 'thrash',
    times: ['dawn', 'dusk'], weathers: ['sunny'], tags: ['squid', 'bottom'], rarity: 'uncommon',
    look: L('snapper', '#e2443a', '#ffc4ae', '#f06a5a', { h: 0.4, tail: 'fork', dorsal: 'spiny', pattern: 'plain', accent: '#ffd8cc' }) },
  { id: 'seabass', name: 'Striped Sea Bass', water: 'coast', spots: [0, 1], kg: [1, 6], price: 12, rhythm: 'n..n..n..B', tempo: 190, fight: 'circle',
    times: ['dusk', 'noon'], weathers: ['breeze', 'drizzle'], tags: ['minnow', 'squid'], rarity: 'common',
    look: L('bass', '#4a5662', '#eceef0', '#6a7680', { h: 0.31, tail: 'square', dorsal: 'twin', pattern: 'stripes', accent: '#20262c' }) },
  { id: 'bonito', name: 'Bonito', water: 'coast', spots: [2], kg: [2, 8], price: 10, rhythm: 'nnnn...B', tempo: 140, fight: 'dash',
    times: ['noon', 'dawn'], weathers: ['sunny', 'breeze'], tags: ['shiny'], rarity: 'uncommon',
    look: L('tuna', '#2a4e8a', '#eef2f6', '#5a7ab0', { h: 0.28, tail: 'lunate', dorsal: 'twin', pattern: 'diag', accent: '#16284a' }) },
  { id: 'yellowfin', name: 'Yellowfin Tuna', water: 'coast', spots: [2], kg: [8, 30], price: 9, rhythm: 'n...n...nn..B', tempo: 170, fight: 'dash',
    times: ['dawn'], weathers: ['sunny'], tags: ['squid', 'shiny'], rarity: 'rare',
    look: L('tuna', '#1e3a7a', '#e8eef4', '#ffd020', { h: 0.31, tail: 'lunate', dorsal: 'twin', pattern: 'finlets', accent: '#ffd020' }) },
  // ---- The three Legendaries (one per water, far spot, legend days only) ----
  { id: 'copperjaw', name: 'Copperjaw Sturgeon', water: 'river', spots: [1, 2], kg: [9, 14], price: 16, rhythm: 'n.n...n.n...B', tempo: 180, fight: 'legend',
    times: ['dawn', 'dusk'], weathers: ['sunny', 'breeze', 'drizzle', 'fog'], tags: ['bottom', 'worm'], rarity: 'legend',
    look: L('sturgeon', '#b8662a', '#f6dcae', '#d88a4a', { h: 0.2, tail: 'shark', dorsal: 'rear', pattern: 'scutes', whiskers: true, accent: '#ffe2b0' }) },
  { id: 'ghostcarp', name: 'Glassmere Ghost Carp', water: 'lake', spots: [2], kg: [14, 22], price: 18, rhythm: 'n.n.n...n.n.n...B', tempo: 160, fight: 'legend',
    times: ['dawn', 'noon', 'dusk'], weathers: ['fog', 'drizzle', 'sunny', 'breeze'], tags: ['bottom', 'worm', 'bug'], rarity: 'legend',
    look: L('carp', '#fbfaf2', '#ffffff', '#ffd2b0', { h: 0.4, tail: 'fork', dorsal: 'long', pattern: 'koi', whiskers: true, accent: '#ff7a24' }) },
  { id: 'sailfin', name: 'Sunreef Sailfin', water: 'coast', spots: [2], kg: [32, 52], price: 14, rhythm: 'n.n.n...nn...B', tempo: 170, fight: 'legend',
    times: ['dawn', 'noon', 'dusk'], weathers: ['sunny', 'breeze', 'drizzle', 'fog'], tags: ['shiny', 'squid'], rarity: 'legend',
    look: L('sailfish', '#1a4fb4', '#f2f6ff', '#4aa8ff', { h: 0.2, tail: 'lunate', dorsal: 'sail', pattern: 'bars', accent: '#7fd0ff' }) },
];

export const SPECIES_BY_ID = Object.fromEntries(SPECIES.map((s) => [s.id, s]));
export const LEGENDS = SPECIES.filter((s) => s.rarity === 'legend');
export const RARITY_COLOR = { common: '#3aa655', uncommon: '#2f7fe0', rare: '#a24ee0', legend: '#ff9a1a' };
