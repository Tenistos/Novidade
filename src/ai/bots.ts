/**
 * Adversários automáticos (Etapa 7): três níveis, iguais aos do protótipo aprovado.
 * Cada carta guarda quem já a viu (knownBy); a "lembrança" depende do nível.
 * As decisões não mexem no estado: o jogo aplica e anima.
 */
import type { GameState, Slot } from '../engine/game';
import { alive } from '../engine/game';
import { points, rankOf } from '../engine/cards';

export type Level = 0 | 1 | 2;
export const LEVEL_NAMES = ['Aprendiz', 'Taverneiro', 'Trapaceiro'] as const;

/** recall: chance de lembrar uma carta vista · hit: cortar a própria que lembra · guess: chutar
 *  other: cortar a de outro que lembra · keep: lembrar depois de uma troca · knock: soma para bater
 *  smart: jogar a compra com critério · pw: usar a troca do Valete/Rei */
const AI = [
  { recall: 0.55, hit: 0.45, guess: 0.12, other: 0, keep: 0, knock: 4, smart: 0.4, pw: 0.3 },
  { recall: 0.85, hit: 0.8, guess: 0.05, other: 0.2, keep: 0.5, knock: 7, smart: 0.8, pw: 0.85 },
  { recall: 1, hit: 0.95, guess: 0.02, other: 0.65, keep: 1, knock: 7, smart: 1, pw: 1 },
];

type Rng = () => number;
const pick = <T>(a: T[], r: Rng) => a[Math.floor(r() * a.length)];
const saw = (c: Slot, p: number) => !!c && c.knownBy.includes(p);
/** Lembra agora? (viu a carta e a memória do nível ajudou) */
const rem = (c: Slot, p: number, lv: Level, r: Rng) => saw(c, p) && r() < AI[lv].recall;
const slots = (s: GameState, p: number) => s.hands[p].map((c, i) => (c ? i : -1)).filter(i => i >= 0);
const val = (c: Slot) => (c ? points(c.id) : 0);

/** Com a carta comprada: posição para trocar, ou null para descartar. */
export function chooseSwap(s: GameState, p: number, lv: Level, r: Rng = Math.random): number | null {
  if (!s.held) return null;
  const v = points(s.held), sl = slots(s, p), h = s.hands[p];
  if (!sl.length) return null;
  if (r() < AI[lv].smart) {
    const known = sl.filter(i => rem(h[i], p, lv, r)).sort((a, b) => val(h[b]) - val(h[a]));
    if (known.length && val(h[known[0]]) > v + 1) return known[0];
    if (v <= 4) { const unk = sl.filter(i => !saw(h[i], p)); if (unk.length) return pick(unk, r); }
    return null;
  }
  return r() < 0.5 ? pick(sl, r) : null;
}

/** Bater no começo da vez? */
export function wantsKnock(s: GameState, p: number, lv: Level): boolean {
  const cs = s.hands[p].filter(Boolean);
  if (!cs.length) return true;
  const all = cs.every(c => saw(c, p)), est = cs.reduce((a, c) => a + (saw(c, p) ? val(c) : 6), 0), k = AI[lv].knock;
  // Perto do limite: quem pensa (Taverneiro e Trapaceiro) não bate se a soma o tiraria da partida;
  // segura a batida e continua reduzindo. O Trapaceiro conta as cartas que não viu como 6.
  const room = s.limit - s.totals[p];
  if (lv === 2 && est > room) return false;
  if (lv === 1 && all && est > room) return false;
  if (lv === 2) {
    // Trapaceiro: só bate se acha que tem a menor soma da mesa (cartas dos outros que ele viu + 5 para as que não viu).
    const best = Math.min(...alive(s).filter(q => q !== p).map(q => s.hands[q].reduce((a, c) => a + (!c ? 0 : saw(c, p) ? val(c) : 5), 0)));
    const late = s.turnsTaken > alive(s).length * 5;
    return est <= 3 || (est <= k && est < best) || (late && est <= k + 2 && est <= best);
  }
  return (all && (est <= k || (cs.length <= 2 && est <= k + 5))) || (s.turnsTaken > alive(s).length * 5 && all && est <= k + 7);
}

/** Poder: qual carta olhar agora (primeiro as próprias que não conhece). */
export function chooseLook(s: GameState, p: number, lv: Level, r: Rng = Math.random): [number, number] | null {
  const unk = slots(s, p).filter(i => !saw(s.hands[p][i], p));
  if (unk.length) return [p, pick(unk, r)];
  if (lv === 0) return null;
  const opts: [number, number][] = [];
  alive(s).forEach(q => { if (q !== p && q !== s.knocker) slots(s, q).forEach(j => { if (!saw(s.hands[q][j], p)) opts.push([q, j]); }); });
  return opts.length ? pick(opts, r) : null;
}

/** Poder (Valete/Rei): quais duas cartas trocar, ou null para não trocar. */
export function choosePowerSwap(s: GameState, p: number, lv: Level, r: Rng = Math.random): { a: [number, number]; b: [number, number] } | null {
  if (r() >= AI[lv].pw) return null;
  const h = s.hands[p], sl = slots(s, p);
  const known = sl.filter(i => saw(h[i], p)).sort((a, b) => val(h[b]) - val(h[a]));
  const hi = known.length && val(h[known[0]]) >= (lv === 0 ? 5 : 8) ? known[0] : lv === 0 && sl.length ? pick(sl, r) : undefined;
  const others = alive(s).filter(q => q !== p && q !== s.knocker && slots(s, q).length > 0);
  if (hi === undefined || !others.length) return null;
  if (lv === 2) {
    // Pega uma carta baixa conhecida de alguém; senão, empurra a alta para quem lidera.
    let best: { q: number; j: number; v: number } | null = null;
    others.forEach(q => slots(s, q).forEach(j => { const c = s.hands[q][j]; if (saw(c, p) && val(c) <= 3 && (!best || val(c) < best.v)) best = { q, j, v: val(c) }; }));
    if (best) { const b = best as { q: number; j: number }; return { a: [p, hi], b: [b.q, b.j] }; }
    const lead = others.slice().sort((a, b) => s.totals[a] - s.totals[b] || slots(s, a).length - slots(s, b).length)[0];
    return { a: [p, hi], b: [lead, pick(slots(s, lead), r)] };
  }
  const q = pick(others, r);
  return { a: [p, hi], b: [q, pick(slots(s, q), r)] };
}

/** Corte: qual carta cortar com o topo atual, ou null. */
export function chooseCut(s: GameState, p: number, lv: Level, r: Rng = Math.random): [number, number] | null {
  const t = s.discard[s.discard.length - 1];
  if (!t || s.blocked.includes(p) || s.knocker === p || s.out[p]) return null;
  const rk = rankOf(t), h = s.hands[p], A = AI[lv];
  const own = slots(s, p).find(i => rankOf(h[i]!.id) === rk && rem(h[i], p, lv, r));
  if (own !== undefined && r() < A.hit) return [p, own];
  if (A.other && slots(s, p).length && r() < A.other) {
    const opts: [number, number][] = [];
    alive(s).forEach(q => { if (q !== p && q !== s.knocker) slots(s, q).forEach(j => { const c = s.hands[q][j]; if (rankOf(c!.id) === rk && rem(c, p, lv, r)) opts.push([q, j]); }); });
    if (opts.length) return pick(opts, r);
  }
  if (r() < A.guess) { const unk = slots(s, p).filter(i => !saw(h[i], p)); if (unk.length) return [p, pick(unk, r)]; }
  return null;
}

/** Entrega depois de cortar a carta de outro: a pior que conhece (desconhecida conta 6). */
export function chooseGive(s: GameState, p: number): number {
  const h = s.hands[p];
  return slots(s, p).sort((a, b) => (saw(h[b], p) ? val(h[b]) : 6) - (saw(h[a], p) ? val(h[a]) : 6))[0];
}

/** Depois de uma troca de lugar, cada adversário pode perder o rastro da carta (conforme o nível). */
export function forgetAfterSwap(s: GameState, cells: [number, number][], levelOf: (p: number) => Level | null, r: Rng = Math.random) {
  cells.forEach(([q, j]) => {
    const c = s.hands[q][j];
    if (c) c.knownBy = c.knownBy.filter(p => { const lv = levelOf(p); return lv === null || r() < AI[lv].keep; });
  });
}
