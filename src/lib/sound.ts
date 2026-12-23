// Dezente Soundeffekte und die Schüttel-Musik. Alles wird im Browser erzeugt (Web Audio),
// es werden keine Tondateien geladen.

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let volume = 0.7;

export function configureSound(v: number) {
  volume = v;
  if (master && ctx) master.gain.setTargetAtTime(v * 0.6, ctx.currentTime, 0.02);
}

function ac(): AudioContext | null {
  try {
    if (!ctx) {
      const C = (window as any).AudioContext ?? (window as any).webkitAudioContext;
      if (!C) return null;
      ctx = new C() as AudioContext;
      master = ctx.createGain();
      master.gain.value = volume * 0.6;
      master.connect(ctx.destination);
    }
    // iPhone und iPad melden nach Anrufen oder App-Wechseln auch „interrupted“
    if (ctx.state !== 'running' && ctx.state !== 'closed') ctx.resume().catch(() => {});
    return ctx;
  } catch {
    return null;
  }
}

/** Beim ersten Tippen aufrufen, damit der Ton auf iPhone und iPad freigeschaltet ist. */
export function unlockSound() {
  ac();
}

/** Der gemeinsame Audio-Kontext, auch für Mixis aufgenommene Stimme. */
export function audioContext(): AudioContext | null {
  return ac();
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', gain = 0.3, slideTo?: number) {
  const c = ac();
  if (!c || !master || volume <= 0) return;
  const t = c.currentTime + start;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function noise(start: number, dur: number, gain = 0.15, freq = 6000, q = 1) {
  const c = ac();
  if (!c || !master || volume <= 0) return;
  const t = c.currentTime + start;
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = freq;
  f.Q.value = q;
  const g = c.createGain();
  g.gain.value = gain;
  src.connect(f).connect(g).connect(master);
  src.start(t);
}

export const sfx = {
  tap: () => tone(520, 0, 0.07, 'triangle', 0.18, 700),
  pop: () => tone(380, 0, 0.11, 'sine', 0.3, 880),
  plop: () => {
    tone(300, 0, 0.16, 'sine', 0.32, 120);
    noise(0.02, 0.12, 0.06, 1800, 0.8);
  },
  remove: () => tone(520, 0, 0.14, 'triangle', 0.2, 220),
  no: () => {
    tone(260, 0, 0.14, 'triangle', 0.22);
    tone(210, 0.13, 0.2, 'triangle', 0.22);
  },
  tick: () => tone(880, 0, 0.05, 'square', 0.07),
  step: () => {
    tone(523, 0, 0.12, 'triangle', 0.24);
    tone(784, 0.1, 0.2, 'triangle', 0.24);
  },
  sparkle: () => {
    [1320, 1760, 2090, 2640].forEach((f, i) => tone(f, i * 0.06, 0.22, 'sine', 0.1));
  },
  whoosh: () => noise(0, 0.35, 0.16, 1200, 0.6),
  success: () => {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.3, 'triangle', 0.24));
  },
  fanfare: () => {
    const notes: [number, number, number][] = [
      [523, 0, 0.16], [523, 0.16, 0.16], [523, 0.32, 0.16], [659, 0.48, 0.3], [587, 0.8, 0.16], [659, 0.96, 0.16], [784, 1.12, 0.6],
    ];
    notes.forEach(([f, t, d]) => {
      tone(f, t, d, 'triangle', 0.26);
      tone(f / 2, t, d, 'sine', 0.14);
    });
    [1568, 2093, 2637].forEach((f, i) => tone(f, 1.2 + i * 0.08, 0.4, 'sine', 0.08));
  },
  open: () => {
    tone(200, 0, 0.12, 'sine', 0.3, 600);
    noise(0.05, 0.25, 0.1, 3000, 0.7);
  },
};

// ── Schüttel-Musik ────────────────────────────────────────────
// Fröhliche kleine Melodie mit Rassel, läuft so lange wie der Countdown.

let musicTimer: number | null = null;

export function startShakeMusic(seconds = 10): void {
  stopShakeMusic();
  const c = ac();
  if (!c) return;
  const beat = 0.2; // Achtel bei 150 Schlägen pro Minute
  const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
  const melody = [0, 2, 3, 2, 4, 3, 2, 0, 1, 2, 3, 5, 4, 3, 2, 3];
  const bass = [130.81, 130.81, 174.61, 196];
  let i = 0;
  const total = Math.floor(seconds / beat);
  const play = () => {
    if (i >= total) {
      stopShakeMusic();
      return;
    }
    // Rassel auf jedem Achtel, betont auf dem Off-Beat
    noise(0, 0.07, i % 2 ? 0.12 : 0.06, 7000, 1.2);
    if (i % 2 === 0) {
      const n = melody[(i / 2) % melody.length];
      tone(scale[n], 0, 0.22, 'triangle', 0.16);
    }
    if (i % 4 === 0) tone(bass[Math.floor(i / 8) % bass.length], 0, 0.3, 'sine', 0.22);
    if (i % 8 === 6) tone(scale[5] * 2, 0, 0.1, 'sine', 0.05);
    i++;
  };
  play();
  musicTimer = window.setInterval(play, beat * 1000);
}

export function stopShakeMusic(): void {
  if (musicTimer != null) {
    window.clearInterval(musicTimer);
    musicTimer = null;
  }
}
