/**
 * Adversário provisório (Etapa 3): só compra e decide trocar ou descartar,
 * para a vez circular. Os três níveis de verdade chegam na Etapa 7.
 */
import type { GameState } from '../engine/game';
import { points } from '../engine/cards';

/** Com a carta comprada na mão: devolve a posição para trocar, ou null para descartar. */
export function chooseSwap(s: GameState, p: number, rng: () => number = Math.random): number | null {
  const held = s.held;
  if (!held) return null;
  const v = points(held);
  const slots = s.hands[p].map((c, i) => (c ? i : -1)).filter(i => i >= 0);
  const known = slots.filter(i => s.hands[p][i]!.knownBy.includes(p))
    .sort((a, b) => points(s.hands[p][b]!.id) - points(s.hands[p][a]!.id));
  // Troca a pior carta conhecida se a comprada for bem melhor.
  if (known.length && points(s.hands[p][known[0]]!.id) > v + 1) return known[0];
  // Carta baixa: troca por uma desconhecida (provavelmente melhora).
  const unknown = slots.filter(i => !s.hands[p][i]!.knownBy.includes(p));
  if (v <= 4 && unknown.length) return unknown[Math.floor(rng() * unknown.length)];
  return null;
}
