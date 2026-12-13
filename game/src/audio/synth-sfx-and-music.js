// All sound is synthesized with WebAudio: cast whoosh, plop, nibble ticks, the bite, reel clicks that speed up
// with tension, line twang near snap, the snap, catch jingle, record fanfare, and a light pentatonic music loop.
export function createAudio() {
  let ac = null, master = null, muted = false, musicTimer = null;

  function ensure() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return true; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ac = new AC();
    master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination);
    startMusic();
    return true;
  }

  function tone(freq, dur, { type = 'sine', vol = 0.3, at = 0, slide = 0, attack = 0.005 } = {}) {
    const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
  }

  function noise(dur, { vol = 0.3, at = 0, from = 2000, to = 400, q = 1 } = {}) {
    const t = ac.currentTime + at, len = Math.ceil(ac.sampleRate * dur), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = buf; f.type = 'bandpass'; f.Q.value = q;
    f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f); f.connect(g); g.connect(master); src.start(t);
  }

  const SFX = {
    click: () => tone(660, 0.06, { type: 'square', vol: 0.08 }),
    charge: () => tone(220, 0.25, { type: 'triangle', vol: 0.08, slide: 200 }),
    cast: () => noise(0.45, { vol: 0.35, from: 3000, to: 500, q: 0.8 }),
    plop: () => { tone(420, 0.12, { slide: -260, vol: 0.25 }); noise(0.25, { vol: 0.18, from: 1200, to: 300 }); },
    nibble: () => tone(880, 0.05, { type: 'triangle', vol: 0.12 }),
    bite: () => { tone(300, 0.18, { slide: -180, vol: 0.4 }); noise(0.3, { vol: 0.25, from: 900, to: 200 }); },
    hook: () => { tone(523, 0.1, { type: 'square', vol: 0.12 }); tone(784, 0.14, { type: 'square', vol: 0.12, at: 0.08 }); },
    reel: (tension = 50) => tone(1400 + tension * 6, 0.025, { type: 'square', vol: 0.05 }),
    twang: () => tone(180, 0.18, { type: 'sawtooth', vol: 0.06, slide: 60 }),
    snap: () => { noise(0.2, { vol: 0.5, from: 5000, to: 1500, q: 3 }); tone(90, 0.3, { type: 'sawtooth', vol: 0.15, slide: -40 }); },
    miss: () => tone(330, 0.3, { type: 'triangle', vol: 0.15, slide: -150 }),
    catch: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, { type: 'triangle', vol: 0.18, at: i * 0.08 })),
    record: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, 0.22, { type: 'square', vol: 0.1, at: i * 0.09 })),
    buy: () => [880, 1175].forEach((f, i) => tone(f, 0.1, { type: 'triangle', vol: 0.15, at: i * 0.07 })),
    fanfare: () => [392, 523, 659, 784, 659, 784].forEach((f, i) => tone(f, 0.28, { type: 'square', vol: 0.09, at: i * 0.14 })),
    fail: () => [392, 330, 262].forEach((f, i) => tone(f, 0.3, { type: 'triangle', vol: 0.15, at: i * 0.18 })),
  };

  // light, happy music: a pentatonic pluck melody over a soft bass, plus water lapping
  function startMusic() {
    const scale = [392, 440, 523, 587, 659, 784, 880];
    let step = 0;
    musicTimer = setInterval(() => {
      if (muted || !ac) return;
      const bar = Math.floor(step / 8) % 4;
      if (step % 8 === 0) tone([131, 147, 175, 131][bar], 1.2, { type: 'sine', vol: 0.07, attack: 0.05 });
      if (step % 2 === 0 || (step * 7) % 5 === 0) tone(scale[(step * 3 + bar * 2) % scale.length], 0.35, { type: 'triangle', vol: 0.045 });
      if (step % 16 === 5) noise(1.2, { vol: 0.03, from: 600, to: 250, q: 0.5 });
      step++;
    }, 260);
  }

  return {
    play(name, arg) {
      if (muted || !SFX[name] || !ensure()) return;
      SFX[name](arg);
    },
    unlock() { ensure(); },
    toggleMute() { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.5; return muted; },
  };
}
