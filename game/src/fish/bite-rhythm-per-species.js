// BITE RHYTHM per species: turns each fish's own nibble / rest / bite pattern into timed bobber beats you hook on.
// Each species plays its own pattern on the bobber before the real bite.
// The nibble part repeats 1-3 times (so counting is not enough), then comes the big 'B' dip: hook on it.

/** Turn a species rhythm into timed events: [{ at: ms, kind: 'n' | 'B' }] and the hook time. */
export function buildBiteEvents(sp, rng) {
  const body = sp.rhythm.slice(0, sp.rhythm.indexOf('B'));
  const loops = 1 + Math.floor(rng() * 3);
  let steps = '';
  for (let i = 0; i < loops; i++) steps += body + (i < loops - 1 ? '..' : '');
  steps += 'B';
  const events = [];
  for (let i = 0; i < steps.length; i++) {
    if (steps[i] !== '.') events.push({ at: i * sp.tempo, kind: steps[i] });
  }
  return { steps, events, hookAt: (steps.length - 1) * sp.tempo };
}

/** The hook window in ms: wider with a better rod, a little tighter for fast-rhythm fish. */
export function hookWindowMs(sp, rod) {
  return 150 + rod.hookMs + Math.min(60, sp.tempo * 0.15);
}

/** Pattern shown on the rhythm strip and in the Fishdex: dots for nibbles, a gap for rests, a star for the bite. */
export function rhythmGlyphs(sp) {
  return sp.rhythm.split('').map((c) => (c === 'n' ? 'nib' : c === 'B' ? 'bite' : 'rest'));
}
