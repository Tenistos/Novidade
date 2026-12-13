import { describe, it, expect } from 'vitest';
import * as G from '../engine/game';
import type { CardId } from '../engine/cards';
import { chooseCut, chooseSwap, wantsKnock, choosePowerSwap, chooseGive, forgetAfterSwap } from './bots';

/** Mesa de 3 jogadores com mãos combinadas; `seen[p]` = posições que p conhece em cada mão. */
function mesa(hands: CardId[][], seen: Record<number, [number, number][]> = {}) {
  const s = G.newGame({ players: hands.length, rng: () => 0.3 });
  s.hands = hands.map(h => h.map(id => ({ id, knownBy: [] as number[] })));
  Object.entries(seen).forEach(([p, cells]) => cells.forEach(([q, j]) => s.hands[q][j]!.knownBy.push(+p)));
  return s;
}
const sempre = () => 0; // sorteio que sempre "acontece"

describe('Adversários', () => {
  it('Trapaceiro corta a própria carta igual que conhece', () => {
    const s = mesa([['H2', 'H3', 'H4', 'H5'], ['S7', 'D9', 'C9', 'HK'], ['C2', 'C3', 'C4', 'C5']], { 1: [[1, 0]] });
    s.discard = ['D7']; s.phase = 'cut';
    expect(chooseCut(s, 1, 2, sempre)).toEqual([1, 0]);
  });

  it('não corta quem errou nesta janela nem quem bateu', () => {
    const s = mesa([['H2', 'H3', 'H4', 'H5'], ['S7', 'D9', 'C9', 'HK'], ['C2', 'C3', 'C4', 'C5']], { 1: [[1, 0]] });
    s.discard = ['D7']; s.phase = 'cut'; s.blocked = [1];
    expect(chooseCut(s, 1, 2, sempre)).toBeNull();
    s.blocked = []; s.knocker = 1;
    expect(chooseCut(s, 1, 2, sempre)).toBeNull();
  });

  it('troca a pior carta conhecida por uma comprada bem melhor', () => {
    const s = mesa([['H2', 'H3', 'H4', 'H5'], ['SK', 'D9', 'C9', 'H8'], ['C2', 'C3', 'C4', 'C5']], { 1: [[1, 0], [1, 3]] });
    s.held = 'DA';
    expect(chooseSwap(s, 1, 2, sempre)).toBe(0);
  });

  it('bate com soma baixa e todas as cartas conhecidas', () => {
    const s = mesa([['H2', 'H3', 'H4', 'H5'], ['SA', 'D2', 'C8', 'H8'], ['C2', 'C3', 'C4', 'C5']], { 1: [[1, 0], [1, 1], [1, 2], [1, 3]] });
    expect(wantsKnock(s, 1, 1)).toBe(true);
    s.hands[1][0] = { id: 'SK', knownBy: [1] };
    expect(wantsKnock(s, 1, 1)).toBe(false);
  });

  it('não bate se a soma o tiraria da partida (segura e continua reduzindo)', () => {
    const s = mesa([['H2', 'H3', 'H4', 'H5'], ['SA', 'D2', 'C3', 'H8'], ['C2', 'C3', 'C4', 'C5']], { 1: [[1, 0], [1, 1], [1, 2], [1, 3]] });
    expect(wantsKnock(s, 1, 2)).toBe(true);   // soma 6, longe do limite
    s.totals[1] = s.limit - 5;                // só cabem mais 5 pontos
    expect(wantsKnock(s, 1, 2)).toBe(false);
    expect(wantsKnock(s, 1, 1)).toBe(false);
    s.totals[1] = s.limit - 6;                // soma 6 ainda cabe
    expect(wantsKnock(s, 1, 2)).toBe(true);
  });

  it('Trapaceiro usa a troca para pegar uma carta baixa conhecida de outro', () => {
    const s = mesa([['H8', 'H3', 'H4', 'H5'], ['SK', 'D9', 'C9', 'H6'], ['C2', 'C3', 'C4', 'C5']], { 1: [[1, 0], [0, 0]] });
    expect(choosePowerSwap(s, 1, 2, sempre)).toEqual({ a: [1, 0], b: [0, 0] });
  });

  it('entrega a pior carta que conhece', () => {
    const s = mesa([['H2', 'H3', 'H4', 'H5'], ['SA', 'DK', 'C8', 'H8'], ['C2', 'C3', 'C4', 'C5']], { 1: [[1, 0], [1, 1]] });
    expect(chooseGive(s, 1)).toBe(1);
  });

  it('depois de uma troca, o Aprendiz esquece e o Trapaceiro lembra', () => {
    const s = mesa([['H2', 'H3', 'H4', 'H5'], ['SA', 'DK', 'C8', 'H8'], ['C2', 'C3', 'C4', 'C5']], { 0: [[1, 0]], 1: [[1, 0]] });
    forgetAfterSwap(s, [[1, 0]], p => (p === 0 ? null : 0), () => 0.5);
    expect(s.hands[1][0]!.knownBy).toEqual([0]); // você nunca esquece; o Aprendiz esqueceu
    s.hands[1][0]!.knownBy.push(1);
    forgetAfterSwap(s, [[1, 0]], p => (p === 0 ? null : 2), () => 0.5);
    expect(s.hands[1][0]!.knownBy).toEqual([0, 1]);
  });
});
