/**
 * Sons e música, sintetizados no próprio jogo (sem arquivos), iguais aos do protótipo aprovado.
 * Efeitos curtos para cada ação e três peças de alaúde (modelo de corda dedilhada) com seções
 * que se recompõem a cada volta. Nada toca antes do primeiro toque na tela (regra dos navegadores).
 */
export type Song = 'serena' | 'lume' | 'festa' | 'nenhum';
export const SONG_NAMES: Record<Song, string> = { serena: 'Noite serena', lume: 'Ao pé do lume', festa: 'Festa na taverna', nenhum: 'Silêncio' };

export const SND: { on: boolean; bg: Song } = { on: true, bg: 'lume' };
try {
  const v = JSON.parse(localStorage.getItem('nov_snd') || 'null');
  if (v) Object.assign(SND, v);
} catch { /* sem armazenamento */ }
if (!(SND.bg in SONG_NAMES)) SND.bg = 'lume';
export const saveSnd = () => { try { localStorage.setItem('nov_snd', JSON.stringify(SND)); } catch { /* ok */ } };

let AC: AudioContext | null = null, MASTER: GainNode;
type Amb = { g: GainNode; stop: () => void; kind: Song };
let AMB: Amb | null = null;

function ac(): AudioContext | null {
  if (!AC) {
    try {
      const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      AC = new C(); MASTER = AC.createGain(); MASTER.gain.value = 0.55; MASTER.connect(AC.destination);
    } catch { return null; }
  }
  if (AC.state === 'suspended') AC.resume();
  return AC;
}

const noiseBuf = (sec: number) => {
  const a = AC!, b = a.createBuffer(1, Math.max(1, Math.floor(a.sampleRate * sec)), a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
};
function tone(f: number, t0: number, dur: number, type: OscillatorType = 'sine', vol = 0.25, f2?: number) {
  const a = AC!, o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0;
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(MASTER); o.start(t); o.stop(t + dur + 0.05);
}
function noise(t0: number, dur: number, freq: number, q: number, vol: number, type: BiquadFilterType = 'bandpass') {
  const a = AC!, src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + t0;
  src.buffer = noiseBuf(dur + 0.05); f.type = type; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(f); f.connect(g); g.connect(MASTER); src.start(t);
}

const SOUNDS = {
  draw: () => noise(0, 0.18, 2400, 0.8, 0.35),
  flip: () => { noise(0, 0.06, 3200, 1.2, 0.4); noise(0.05, 0.05, 1800, 1, 0.25); },
  slam: () => { noise(0, 0.12, 900, 0.7, 0.5); tone(110, 0, 0.18, 'sine', 0.35, 60); },
  cut: () => { tone(880, 0, 0.12, 'triangle', 0.22); tone(1320, 0.08, 0.22, 'triangle', 0.2); noise(0, 0.08, 1200, 0.8, 0.3); },
  wrong: () => { tone(180, 0, 0.32, 'sawtooth', 0.12, 120); tone(150, 0.12, 0.3, 'sawtooth', 0.1, 100); },
  power: () => [660, 880, 1100, 1320].forEach((f, i) => tone(f, i * 0.06, 0.35, 'sine', 0.12)),
  whoosh: () => noise(0, 0.7, 700, 0.6, 0.25),
  knock: () => [0, 0.16].forEach(t => { tone(180, t, 0.12, 'sine', 0.5, 90); noise(t, 0.05, 600, 1, 0.35); }),
  turn: () => { tone(988, 0, 0.5, 'sine', 0.12); tone(1318, 0.06, 0.6, 'sine', 0.08); },
  reveal: () => { for (let i = 0; i < 10; i++) noise(i * 0.06, 0.05, 2800 + Math.random() * 800, 1.2, 0.28); },
  fanfare: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.12, 0.5, 'triangle', 0.18)),
  out: () => { tone(220, 0, 0.5, 'sawtooth', 0.1, 140); tone(165, 0.25, 0.7, 'sawtooth', 0.1, 90); },
  tick: () => tone(1500, 0, 0.04, 'square', 0.04),
  glass: () => { tone(2640, 0, 0.5, 'sine', 0.07); tone(3960, 0.03, 0.35, 'sine', 0.035); },
  shatter: () => { for (let i = 0; i < 14; i++) noise(i * 0.035, 0.09, 3500 + Math.random() * 3000, 2, 0.22); tone(1800, 0, 0.25, 'triangle', 0.05, 900); },
};
export type Sfx = keyof typeof SOUNDS;

/** Toca um efeito (se o som estiver ligado). */
export function sfx(k: Sfx) {
  if (!SND.on || !AC) return;
  try { if (ac()) SOUNDS[k](); } catch { /* sem som */ }
}

/* ---------- música: alaúde por modelo físico de corda dedilhada (Karplus-Strong) ---------- */
const KS = new Map<string, AudioBuffer>();
function string(f: number, dur: number, bright: number): AudioBuffer {
  const key = f.toFixed(2) + '|' + bright;
  const hit = KS.get(key);
  if (hit) return hit;
  const a = AC!, sr = a.sampleRate, len = Math.floor(sr * dur), b = a.createBuffer(1, len, sr), d = b.getChannelData(0);
  const N = Math.max(2, Math.round(sr / f)), buf = new Float32Array(N);
  let prev = 0;
  for (let k = 0; k < N; k++) { const w = Math.random() * 2 - 1; prev = prev + (w - prev) * bright; buf[k] = prev; }
  const pos = Math.floor(N * 0.13);
  for (let k = N - 1; k >= pos; k--) buf[k] -= buf[k - pos] * 0.9;
  let idx = 0;
  const loss = 0.4985 + 0.0012 * Math.min(1, 220 / f);
  for (let k = 0; k < len; k++) { const nx = (idx + 1) % N, y = buf[idx]; d[k] = y; buf[idx] = loss * (y + buf[nx]); idx = nx; }
  let mx = 0;
  for (let k = 0; k < len; k++) mx = Math.max(mx, Math.abs(d[k]));
  if (mx > 0) for (let k = 0; k < len; k++) d[k] /= mx;
  KS.set(key, b);
  return b;
}
function room() {
  const a = AC!, sr = a.sampleRate, len = Math.floor(sr * 1.6), b = a.createBuffer(2, len, sr);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    for (let k = 0; k < len; k++) d[k] = (Math.random() * 2 - 1) * Math.pow(1 - k / len, 3.2) * (k < sr * 0.012 ? 0 : 1);
  }
  const cv = a.createConvolver(); cv.buffer = b;
  return cv;
}

interface Sec { bars: number; prog: number[]; arp?: number; mel?: number; bass?: number; pad?: number; counter?: number; boom?: number; oct?: number; v?: number }
interface SongDef { base: number; beat: number; meter: number; vol: number; bright: number; dur: number; scale: number[]; drum: boolean; secs: Sec[] }
/** Cada música tem seções: introdução, tema, variação, contraste, clímax e final. */
const SONGS: Record<Exclude<Song, 'nenhum'>, SongDef> = {
  serena: { base: 146.8, beat: 0.66, meter: 4, vol: 0.62, bright: 0.35, dur: 4.5, scale: [0, 2, 3, 5, 7, 8, 10], drum: false,
    secs: [{ bars: 4, prog: [0, 5, 3, 4], arp: 1, v: 0.7 }, { bars: 8, prog: [0, 5, 3, 4], arp: 1, mel: 1, bass: 1 }, { bars: 8, prog: [2, 6, 5, 4], arp: 1, mel: 1, bass: 1, pad: 1 },
      { bars: 8, prog: [0, 3, 5, 4], arp: 1, mel: 1, bass: 1, counter: 1, pad: 1, boom: 1 }, { bars: 8, prog: [5, 6, 0, 4], arp: 1, mel: 1, oct: 1, bass: 1, pad: 1, boom: 2, v: 1.1 }, { bars: 4, prog: [0, 5, 3, 0], arp: 1, v: 0.6 }] },
  lume: { base: 196, beat: 0.44, meter: 4, vol: 0.58, bright: 0.5, dur: 2.8, scale: [0, 2, 3, 5, 7, 9, 10], drum: false,
    secs: [{ bars: 4, prog: [0, 0, 6, 0], arp: 1, v: 0.7 }, { bars: 8, prog: [0, 6, 3, 4], mel: 1, bass: 1, arp: 0.5 }, { bars: 8, prog: [0, 6, 3, 4], mel: 1, bass: 1, arp: 1, counter: 1 },
      { bars: 8, prog: [2, 3, 6, 4], mel: 1, bass: 1, pad: 1, boom: 1 }, { bars: 8, prog: [0, 3, 6, 4], mel: 1, oct: 1, bass: 1, arp: 1, pad: 1, boom: 2, v: 1.1 }, { bars: 4, prog: [0, 6, 4, 0], arp: 1, v: 0.6 }] },
  festa: { base: 220, beat: 0.22, meter: 3, vol: 0.55, bright: 0.7, dur: 1.5, scale: [0, 2, 3, 5, 7, 9, 10], drum: true,
    secs: [{ bars: 8, prog: [0, 6, 0, 4], arp: 1, v: 0.75 }, { bars: 16, prog: [0, 6, 0, 4], mel: 1, bass: 1, arp: 0.5 }, { bars: 16, prog: [2, 6, 0, 4], mel: 1, bass: 1, arp: 1, counter: 1 },
      { bars: 8, prog: [3, 0, 3, 4], mel: 1, bass: 1, pad: 1, boom: 1 }, { bars: 16, prog: [0, 6, 3, 4], mel: 1, oct: 1, bass: 1, arp: 1, boom: 2, v: 1.1 }, { bars: 8, prog: [0, 4, 0, 0], arp: 1, v: 0.6 }] },
};

function lute(k: Exclude<Song, 'nenhum'>): Amb {
  const S0 = SONGS[k], a = AC!, out = a.createGain();
  out.gain.value = 0; out.gain.linearRampToValueAtTime(S0.vol, a.currentTime + 1.2);
  const body1 = a.createBiquadFilter(); body1.type = 'peaking'; body1.frequency.value = 230; body1.Q.value = 1.2; body1.gain.value = 5;
  const body2 = a.createBiquadFilter(); body2.type = 'peaking'; body2.frequency.value = 1250; body2.Q.value = 1.5; body2.gain.value = 3;
  const hs = a.createBiquadFilter(); hs.type = 'highshelf'; hs.frequency.value = 3500; hs.gain.value = -6;
  const dry = a.createGain(); dry.gain.value = 0.85;
  const wet = a.createGain(); wet.gain.value = 0.26;
  const rv = room();
  body1.connect(body2); body2.connect(hs); hs.connect(dry); hs.connect(rv); rv.connect(wet); dry.connect(out); wet.connect(out); out.connect(MASTER);
  const padBus = a.createGain(); padBus.connect(rv); padBus.connect(dry);
  const hum = (x: number) => x + (Math.random() - 0.5) * 0.018;
  const pluck = (semi: number, t: number, v: number, br?: number) => {
    const f = S0.base * Math.pow(2, semi / 12), buf = string(f, S0.dur, br || S0.bright);
    const src = a.createBufferSource(); src.buffer = buf; src.playbackRate.value = 1 + (Math.random() - 0.5) * 0.003;
    const e = a.createGain(); e.gain.value = v * (0.85 + Math.random() * 0.3); src.connect(e); e.connect(body1); src.start(Math.max(a.currentTime, hum(t)));
    // segunda corda do par, levemente desafinada (cursos duplos do alaúde)
    const p2 = a.createBufferSource(); p2.buffer = buf; p2.playbackRate.value = 1.0025;
    const e2 = a.createGain(); e2.gain.value = v * 0.35; p2.connect(e2); e2.connect(body1); p2.start(Math.max(a.currentTime, hum(t) + 0.004));
  };
  // cordas graves em crescendo, para dar corpo
  const pad = (semis: number[], t: number, dur: number, v: number) => semis.forEach(sm => {
    const f = S0.base * Math.pow(2, sm / 12);
    [-4, 4].forEach(dt => {
      const o = a.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = dt + (Math.random() - 0.5) * 3;
      const lp = a.createBiquadFilter(); lp.type = 'lowpass';
      lp.frequency.setValueAtTime(350, t); lp.frequency.linearRampToValueAtTime(900, t + dur * 0.6); lp.frequency.linearRampToValueAtTime(400, t + dur);
      const e = a.createGain(); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(v * 0.022, t + dur * 0.55); e.gain.linearRampToValueAtTime(0, t + dur + 0.4);
      o.connect(lp); lp.connect(e); e.connect(padBus); o.start(t); o.stop(t + dur + 0.5);
    });
  });
  const drum = (t: number, kind: 'boom' | 'low' | 'hi', v = 1) => {
    const src = a.createBufferSource(); src.buffer = noiseBuf(0.6);
    const f = a.createBiquadFilter(), e = a.createGain();
    if (kind !== 'hi') {
      const boom = kind === 'boom';
      f.type = 'lowpass'; f.frequency.value = boom ? 160 : 220;
      e.gain.setValueAtTime((boom ? 0.45 : 0.3) * v, t); e.gain.exponentialRampToValueAtTime(0.001, t + (boom ? 0.55 : 0.22));
      const o = a.createOscillator(), oe = a.createGain();
      o.frequency.setValueAtTime(boom ? 70 : 95, t); o.frequency.exponentialRampToValueAtTime(boom ? 38 : 55, t + (boom ? 0.5 : 0.18));
      oe.gain.setValueAtTime((boom ? 0.55 : 0.3) * v, t); oe.gain.exponentialRampToValueAtTime(0.001, t + (boom ? 0.6 : 0.25));
      o.connect(oe); oe.connect(dry); if (boom) oe.connect(rv); o.start(t); o.stop(t + (boom ? 0.7 : 0.3));
    } else {
      f.type = 'bandpass'; f.frequency.value = 7000; f.Q.value = 0.8;
      e.gain.setValueAtTime(0.06 * v, t); e.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    }
    src.connect(f); f.connect(e); e.connect(dry); src.start(t);
  };
  // teoria: graus da escala viram semitons
  const SC = S0.scale, deg = (d: number) => SC[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7), chord = (r: number) => [r, r + 2, r + 4];
  const RH = S0.meter === 4
    ? [[1, 1, 1, 1], [1.5, 0.5, 1, 1], [2, 1, 1], [1, 0.5, 0.5, 2], [0.5, 0.5, 1, 2], [1, 1, 2], [3, 1], [1, 1, 0.5, 0.5, 1]]
    : [[1, 1, 1], [2, 1], [1, 0.5, 0.5, 1], [0.5, 0.5, 0.5, 0.5, 1], [1, 2], [1.5, 0.5, 1]];
  const END = S0.meter === 4 ? [[4], [2, 2], [3, 1]] : [[3], [2, 1]];
  const pick = <T>(x: T[]) => x[Math.floor(Math.random() * x.length)];
  const near = (target: number, opts: number[]) => opts.reduce((b, o) => (Math.abs(o - target) < Math.abs(b - target) ? o : b), opts[0]);
  let cur = 7, secI = 0, bar = 0, motif: number[][] | null = null, next = a.currentTime + 0.4, alive = true;
  const playBar = (sec: Sec, root: number, b: number, t: number) => {
    const M = S0.meter, B = S0.beat, v = sec.v || 1, ch = chord(root), phrasePos = b % 4, last = phrasePos === 3;
    if (sec.arp) {
      const pat = M === 4 ? [0, 1, 2, 1, 3, 1, 2, 1] : [0, 1, 2, 1, 2, 1], tones = [...ch.map(deg), deg(root + 7)];
      pat.forEach((q, k) => { if (sec.arp! < 1 && k % 2 === 1) return; pluck(tones[q] - 12 + (sec.oct && k % 4 === 2 ? 12 : 0), t + k * B / 2, (k === 0 ? 0.42 : 0.26) * v); });
    }
    if (sec.bass) { pluck(deg(root) - 12, t, 0.36 * v, S0.bright * 0.6); if (M === 4 && (sec.counter || sec.oct)) pluck(deg(root + 4) - 12, t + 2 * B, 0.26 * v, S0.bright * 0.6); }
    if (sec.pad && b % 2 === 0) pad([deg(root) - 12, deg(root + 2), deg(root + 4)], t, B * M * 2, v);
    if (sec.boom === 1 && b % 2 === 0) drum(t, 'boom', 0.8 * v);
    if (sec.boom === 2) { drum(t, 'boom', v); if (M === 4) drum(t + 2 * B, 'boom', 0.6 * v); if (last) [3, 3.5].forEach(x => drum(t + x * B * (M / 4), 'low', 0.8)); }
    if (S0.drum) for (let k = 0; k < M; k++) drum(t + k * B, k === 0 ? 'low' : 'hi', v * (k === 0 ? 0.9 : 0.8));
    if (sec.counter && !last) { const c = deg(near(cur - 2, [root + 2, root + 4, root + 7])); pluck(c, t + B, 0.18 * v); pluck(c, t + (M - 1) * B, 0.16 * v); }
    if (sec.mel) {
      if (!motif || (phrasePos === 0 && Math.random() < 0.35)) motif = [pick(RH), pick(RH), pick(RH)];
      const rh = last ? pick(END) : motif[phrasePos % 3], dir = phrasePos < 2 ? 1 : -1;
      let x = 0;
      rh.forEach((d, k) => {
        const strong = Math.abs(x - Math.round(x)) < 0.01 && x % 2 === 0;
        let n: number;
        if (last && k === rh.length - 1) n = near(cur, [root, root + 7, root - 7]);
        else if (strong) n = near(cur + dir * (Math.random() < 0.5 ? 1 : 2), [...ch, ...ch.map(c => c + 7), ...ch.map(c => c - 7)]);
        else n = cur + (Math.random() < 0.75 ? dir : -dir) * (Math.random() < 0.8 ? 1 : 2);
        n = Math.max(2, Math.min(13, n)); cur = n;
        const semi = deg(n) + 12 + (sec.oct ? 12 : 0);
        pluck(semi, t + x * B, (strong ? 0.5 : 0.38) * v);
        if (sec.oct) pluck(semi - 12, t + x * B, 0.22 * v);
        if (d >= 2 && Math.random() < 0.4) pluck(semi, t + (x + d / 2) * B, 0.22 * v);
        if (d <= 0.5 && Math.random() < 0.15) pluck(deg(n + 1) + 12 + (sec.oct ? 12 : 0), t + (x + d * 0.5) * B, 0.18 * v);
        x += d;
      });
    }
  };
  const sched = () => {
    if (!alive) return;
    while (next < a.currentTime + 2.2) {
      const sec = S0.secs[secI];
      playBar(sec, sec.prog[bar % sec.prog.length], bar, next);
      next += S0.beat * S0.meter; bar++;
      if (bar >= sec.bars) { bar = 0; secI = (secI + 1) % S0.secs.length; motif = null; }
    }
    setTimeout(sched, 500);
  };
  sched();
  return { g: out, stop: () => { alive = false; }, kind: k };
}

function stopAmb() {
  if (!AMB || !AC) return;
  const g = AMB.g, t = AC.currentTime, st = AMB.stop;
  g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + 0.8);
  setTimeout(() => { try { st(); g.disconnect(); } catch { /* ok */ } }, 900);
  AMB = null;
}

/** Liga, troca ou desliga a música conforme as configurações. */
export function ambient() {
  if (!AC) return;
  const want: Song = SND.on ? SND.bg : 'nenhum';
  if (AMB && AMB.kind === want) return;
  stopAmb();
  if (want !== 'nenhum') AMB = lute(want);
}

/** O som só pode começar depois de um toque (regra dos navegadores). */
export function unlockOnFirstTouch() {
  document.addEventListener('pointerdown', () => { ac(); ambient(); }, { once: true });
}
