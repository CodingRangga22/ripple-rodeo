// How each species fights on the line. stepFightStyle advances the fish's behaviour and returns
// mult (pull multiplier), leaping (fish in the air: line goes slack) and run (fish takes line).
//   dash   calm, then sudden sprints          thrash  fast head-shakes
//   sulk   heavy steady pull                  circle  slow swells of pull, swims side to side
//   leap   jumps clear of the water, then crashes back hard
//   legend all of the above in a cycle, with lots of stamina

export function initFightStyle(sp, rng) {
  return { kind: sp.fight, t: 0, phase: 'calm', phaseT: 1 + rng() * 1.5, dur: 1, cycle: 0, dir: rng() < 0.5 ? -1 : 1, mult: 1, leaping: false, run: false };
}

const LEGEND_CYCLE = [['calm', 1.1], ['run', 1.3], ['sulk', 1.8], ['leap', 0.9], ['crash', 0.5]];

function next(s, phase, dur) { s.phase = phase; s.phaseT = dur; s.dur = dur; }

export function stepFightStyle(f, dt, rng) {
  const s = f.style;
  s.t += dt; s.phaseT -= dt;
  let mult = 1, leaping = false, run = false;
  switch (s.kind) {
    case 'dash':
      if (s.phase === 'calm') { mult = 0.75; if (s.phaseT <= 0) { next(s, 'run', 0.9 + rng() * 0.6); s.dir *= -1; } }
      else { mult = 2.4; run = true; if (s.phaseT <= 0) next(s, 'calm', 2 + rng() * 2); }
      break;
    case 'thrash':
      mult = 1.1 + 0.7 * Math.sin(s.t * 8.5);
      if (s.phaseT <= 0) { s.dir *= -1; s.phaseT = 1 + rng(); }
      break;
    case 'sulk':
      mult = 1.4; run = s.phase === 'calm' && s.t % 6 < 1.5;
      break;
    case 'circle':
      mult = 1 + 0.65 * Math.sin(s.t * 1.5);
      if (s.phaseT <= 0) { s.dir *= -1; s.phaseT = 2.2; }
      break;
    case 'leap':
      if (s.phase === 'calm') { mult = 0.9; if (s.phaseT <= 0) next(s, 'leap', 0.85); }
      else if (s.phase === 'leap') { mult = 0; leaping = true; if (s.phaseT <= 0) next(s, 'crash', 0.5); }
      else { mult = 2.2; run = true; if (s.phaseT <= 0) next(s, 'calm', 2.4 + rng() * 1.6); }
      break;
    case 'legend': {
      const [ph] = LEGEND_CYCLE[s.cycle % LEGEND_CYCLE.length];
      s.phase = ph;
      if (ph === 'calm') mult = 1;
      else if (ph === 'run') { mult = 2.2; run = true; }
      else if (ph === 'sulk') mult = 1.6;
      else if (ph === 'leap') { mult = 0; leaping = true; }
      else { mult = 2.1; run = true; }
      if (s.phaseT <= 0) {
        s.cycle++;
        const [np, nd] = LEGEND_CYCLE[s.cycle % LEGEND_CYCLE.length];
        next(s, np, nd * (0.8 + rng() * 0.4));
        if (np === 'run') s.dir *= -1;
      }
      break;
    }
  }
  s.mult = mult; s.leaping = leaping; s.run = run;
  // side-to-side swimming, bounded inside the water
  f.lateral += s.dir * (run ? 0.22 : 0.06) * dt;
  if (f.lateral > 0.28) { f.lateral = 0.28; s.dir = -1; }
  if (f.lateral < -0.28) { f.lateral = -0.28; s.dir = 1; }
  f.leapH = leaping ? Math.sin(Math.PI * (1 - Math.max(0, s.phaseT) / (s.dur || 1))) : 0;
  return s;
}

/** The fish's raw pulling power: grows with weight, fades as stamina drains. */
export function fishPower(f) {
  return (0.55 + Math.pow(f.kg, 0.62) * 0.42) * (0.35 + 0.65 * f.stam);
}
