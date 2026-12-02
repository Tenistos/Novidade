import { describe, it, expect } from 'vitest';
import { points, makeDeck, CardId } from './cards';
import * as G from './game';

/** Monta uma mesa com cartas escolhidas (cada mão em ordem de posição). */
function table(hands: CardId[][], opts: Partial<{ turn: number; limit: number; deck: CardId[]; discard: CardId[]; totals: number[] }> = {}) {
  const s = G.newGame({ players: hands.length, limit: opts.limit ?? 50, rng: () => 0.42, dealer: hands.length - 1 });
  s.hands = hands.map((h, p) => h.map((id, i) => ({ id, knownBy: i >= 2 ? [p] : [] })));
  s.deck = opts.deck ?? ['C5', 'C6', 'C7', 'C9', 'D3', 'D4'];
  s.discard = opts.discard ?? [];
  s.turn = opts.turn ?? 0;
  if (opts.totals) s.totals = opts.totals;
  return s;
}
/** Joga um turno simples: compra e descarta, e fecha a janela de corte. */
function pass(s: G.GameState) { const p = s.turn; G.draw(s, p); G.discardHeld(s, p); if (s.phase === 'power') G.powerSkip(s, p); G.closeCutWindow(s); }

describe('valores das cartas (§1)', () => {
  it('Ás 1, números pelo valor, 8 vale zero, J 11, Q 12, K 13', () => {
    expect([points('HA'), points('S7'), points('D8'), points('C9'), points('H10'), points('SJ'), points('DQ'), points('CK')]).toEqual([1, 7, 0, 9, 10, 11, 12, 13]);
  });
  it('Ás, 6, 8 e 10 somam 17', () => {
    expect(['HA', 'S6', 'D8', 'C10'].map(c => points(c as CardId)).reduce((a, b) => a + b)).toBe(17);
  });
  it('um baralho até 6 jogadores, dois de 7 a 10', () => {
    expect(makeDeck(6)).toHaveLength(52);
    expect(makeDeck(7)).toHaveLength(104);
  });
});

describe('preparação (§2)', () => {
  it('cada um recebe 4 cartas e conhece só a fileira de baixo', () => {
    const s = G.newGame({ players: 4, rng: () => 0.3, dealer: 0 });
    s.hands.forEach((h, p) => {
      expect(h).toHaveLength(4);
      expect(h.map(c => c!.knownBy.includes(p))).toEqual([false, false, true, true]);
    });
    expect(s.deck).toHaveLength(52 - 16);
    expect(s.turn).toBe(1); // começa à esquerda de quem deu
  });
});

describe('turno (§3)', () => {
  it('comprar e descartar põe a carta no topo e abre a janela de corte', () => {
    const s = table([['H2', 'H3', 'H4', 'H5'], ['S2', 'S3', 'S4', 'S5']], { deck: ['C9'] });
    expect(G.draw(s, 0).ok).toBe(true);
    expect(G.discardHeld(s, 0).ok).toBe(true);
    expect(G.top(s)).toBe('C9');
    expect(s.phase).toBe('cut');
  });
  it('trocar põe a nova carta na posição (você a conhece) e descarta a antiga', () => {
    const s = table([['H2', 'H3', 'H4', 'H5'], ['S2', 'S3', 'S4', 'S5']], { deck: ['C9'] });
    G.draw(s, 0); G.swapHeld(s, 0, 1);
    expect(s.hands[0][1]).toEqual({ id: 'C9', knownBy: [0] });
    expect(G.top(s)).toBe('H3');
  });
  it('não pode comprar fora da sua vez', () => {
    const s = table([['H2', 'H3', 'H4', 'H5'], ['S2', 'S3', 'S4', 'S5']]);
    expect(G.draw(s, 1).ok).toBe(false);
  });
  it('monte vazio: embaralha o descarte menos o topo', () => {
    const s = table([['H2', 'H3', 'H4', 'H5'], ['S2', 'S3', 'S4', 'S5']], { deck: [], discard: ['C2', 'C3', 'C4'] });
    G.draw(s, 0);
    expect(['C2', 'C3']).toContain(s.held);
    expect(s.discard).toEqual(['C4']);
  });
});

describe('poderes (§4)', () => {
  it('figura comprada e descartada dá poder; Dama olha 1 e não troca', () => {
    const s = table([['H2', 'H3', 'H4', 'H5'], ['S2', 'S3', 'S4', 'S5']], { deck: ['DQ'] });
    G.draw(s, 0); G.discardHeld(s, 0);
    expect(s.phase).toBe('power');
    const r = G.powerLook(s, 0, 1, 0);
    expect(r.ok && r.card).toBe('S2');
    expect(s.hands[1][0]!.knownBy).toContain(0);
    expect(s.phase).toBe('cut');
  });
  it('figura que sai da mesa numa troca também dá poder', () => {
    const s = table([['HK', 'H3', 'H4', 'H5'], ['S2', 'S3', 'S4', 'S5']], { deck: ['C2'] });
    G.draw(s, 0); G.swapHeld(s, 0, 0);
    expect(s.power?.power).toBe('K');
  });
  it('Rei olha 2 e troca 2 cartas de jogadores diferentes, ocupando a posição uma da outra', () => {
    const s = table([['H2', 'H3', 'H4', 'H5'], ['S2', 'S3', 'S4', 'S5']], { deck: ['DK'] });
    G.draw(s, 0); G.discardHeld(s, 0);
    G.powerLook(s, 0, 1, 0); G.powerLook(s, 0, 1, 1);
    expect(s.power?.step).toBe('swap');
    expect(G.powerSwap(s, 0, [0, 0], [0, 1]).ok).toBe(false); // mesmo jogador
    expect(G.powerSwap(s, 0, [0, 0], [1, 2]).ok).toBe(true);
    expect(s.hands[0][0]!.id).toBe('S4');
    expect(s.hands[1][2]!.id).toBe('H2');
  });
  it('Valete não troca com posição vazia', () => {
    const s = table([['H2', 'H3', 'H4', 'H5'], ['S2', 'S3', 'S4', 'S5']], { deck: ['DJ'] });
    s.hands[1][0] = null;
    G.draw(s, 0); G.discardHeld(s, 0); G.powerLook(s, 0, 0, 0);
    expect(G.powerSwap(s, 0, [0, 0], [1, 0]).ok).toBe(false);
  });
  it('figura descartada num corte não dá poder', () => {
    const s = table([['H2', 'HQ', 'H4', 'H5'], ['S2', 'S3', 'S4', 'S5']], { deck: ['DQ'], turn: 1 });
    G.draw(s, 1); G.discardHeld(s, 1); G.powerSkip(s, 1);
    const r = G.cut(s, 0, 0, 1);
    expect(r.hit).toBe(true);
    expect(s.phase).toBe('cut');
    expect(s.power).toBeNull();
  });
});

describe('corte (§5)', () => {
  const setup = () => { const s = table([['H7', 'H3', 'H4', 'H5'], ['S7', 'S3', 'S4', 'S5'], ['D2', 'D3', 'D4', 'D5']], { deck: ['C6', 'C7'] }); G.draw(s, 0); G.discardHeld(s, 0); return s; };
  it('acertou com carta sua: posição fica vazia e a carta vai ao topo', () => {
    const s = setup();
    expect(G.cut(s, 0, 0, 0).hit).toBe(true);
    expect(s.hands[0][0]).toBeNull();
    expect(G.top(s)).toBe('H7');
  });
  it('cortes encadeiam: o topo continua com o mesmo valor', () => {
    const s = setup();
    G.cut(s, 0, 0, 0);
    expect(G.cut(s, 1, 1, 0).hit).toBe(true);
  });
  it('acertou com carta de outro: entrega obrigatória de uma carta sua, que ninguém conhece', () => {
    const s = setup();
    expect(G.cut(s, 2, 1, 0).hit).toBe(true);
    expect(s.phase).toBe('give');
    expect(G.giveCard(s, 2, 3).ok).toBe(true);
    expect(s.hands[1][0]).toEqual({ id: 'D5', knownBy: [] });
    expect(s.hands[2][3]).toBeNull();
    expect(s.phase).toBe('cut');
  });
  it('errou: carta volta, todos a conhecem, penalidade numa posição nova e fica fora da janela', () => {
    const s = setup();
    const r = G.cut(s, 1, 1, 1);
    expect(r.hit).toBe(false);
    expect(s.hands[1][1]!.knownBy).toEqual(expect.arrayContaining([0, 1, 2]));
    expect(s.hands[1]).toHaveLength(5);
    expect(G.cut(s, 1, 1, 0).ok).toBe(false); // bloqueado até a próxima janela
  });
  it('errou com carta de outro: só quem tentou é penalizado', () => {
    const s = setup();
    G.cut(s, 2, 1, 1);
    expect(s.hands[2]).toHaveLength(5);
    expect(s.hands[1]).toHaveLength(4);
  });
  it('sem cartas não pode cortar carta de outro', () => {
    const s = setup();
    s.hands[2] = [null, null, null, null];
    expect(G.cut(s, 2, 1, 0).ok).toBe(false);
  });
});

describe('bater e fim da rodada (§6)', () => {
  it('ninguém bate na primeira volta', () => {
    const s = table([['H2', 'H3', 'H4', 'H5'], ['S2', 'S3', 'S4', 'S5']]);
    expect(G.knock(s, 0).ok).toBe(false);
  });
  it('quem bate fica travado e os outros jogam uma última vez', () => {
    const s = table([['H2', 'H3', 'H4', 'H5'], ['S2', 'S3', 'S4', 'S5'], ['D2', 'D3', 'D4', 'D5']], { deck: Array(20).fill('C9') });
    pass(s); pass(s); pass(s); // primeira volta
    expect(s.turn).toBe(0);
    expect(G.knock(s, 0).ok).toBe(true);
    expect(s.turn).toBe(1);
    pass(s);
    expect(s.turn).toBe(2);
    expect(G.powerLook(s, 2, 0, 0).ok).toBe(false);
    pass(s);
    expect(['roundEnd', 'matchEnd']).toContain(s.phase);
  });
  it('cartas de quem bateu não podem ser cortadas nem trocadas', () => {
    const s = table([['H9', 'H3', 'H4', 'H5'], ['S2', 'S3', 'S4', 'S5'], ['D2', 'D3', 'D4', 'D5']], { deck: Array(20).fill('C9') });
    pass(s); pass(s); pass(s);
    G.knock(s, 0);
    G.draw(s, 1); G.discardHeld(s, 1); // descarta um 9
    expect(G.cut(s, 1, 0, 0).ok).toBe(false);
  });
  it('pontos somam ao total; acima de 50 sai; com 50 exatos continua', () => {
    const s = table([['H8', 'H8', 'H8', 'H8'], ['SA', 'H8', 'H8', 'H8'], ['DK', 'H8', 'H8', 'H8']], { totals: [50, 49, 40] });
    G.endRound(s);
    expect(s.totals).toEqual([50, 50, 53]);
    expect(s.out).toEqual([false, false, true]);
    expect(s.phase).toBe('roundEnd');
  });
  it('vence o último que restar', () => {
    const s = table([['H8', 'H8', 'H8', 'H8'], ['SK', 'SK', 'H8', 'H8']], { totals: [10, 40] });
    G.endRound(s);
    expect(s.winners).toEqual([0]);
    expect(s.phase).toBe('matchEnd');
  });
  it('todos passam do limite: menor total vence; empate desempata pela rodada; empate persistente divide', () => {
    const s = table([['SK', 'H8', 'H8', 'H8'], ['S3', 'H8', 'H8', 'H8']], { totals: [45, 55] });
    G.endRound(s); // 58 e 58: rodada 13 x 3 → vence o 1
    expect(s.winners).toEqual([1]);
    const t = table([['S3', 'H8', 'H8', 'H8'], ['D3', 'H8', 'H8', 'H8']], { totals: [50, 50] });
    G.endRound(t);
    expect(t.winners).toEqual([0, 1]);
  });
  it('partida rápida elimina acima de 30', () => {
    const s = table([['SK', 'SK', 'SK', 'H8'], ['SA', 'H8', 'H8', 'H8']], { limit: 30 });
    G.endRound(s);
    expect(s.out[0]).toBe(true);
  });
  it('quem fica sem cartas bate automaticamente, mesmo na primeira volta', () => {
    const s = table([['H7', null as unknown as CardId, null as unknown as CardId, null as unknown as CardId], ['S2', 'S3', 'S4', 'S5'], ['D2', 'D3', 'D4', 'D5']], { deck: ['C9', 'C9', 'C9', 'C7'] });
    s.hands[0] = [{ id: 'H7', knownBy: [0] }, null, null, null];
    G.draw(s, 0); G.discardHeld(s, 0);
    G.cut(s, 0, 0, 0);
    expect(s.knocker).toBe(0);
    G.closeCutWindow(s);
    pass(s); pass(s);
    expect(['roundEnd', 'matchEnd']).toContain(s.phase);
  });
  it('quem dá as cartas passa para a esquerda, pulando eliminados', () => {
    const s = table([['H8', 'H8', 'H8', 'H8'], ['SK', 'SK', 'SK', 'SK'], ['D2', 'H8', 'H8', 'H8']], { totals: [0, 40, 0] });
    s.dealer = 0;
    G.endRound(s);
    G.nextRound(s, () => 0.5);
    expect(s.dealer).toBe(2);
    expect(s.turn).toBe(0);
  });
});

describe('casos-limite (§7)', () => {
  it('penalidade com monte vazio: forma novo monte com o descarte e depois compra', () => {
    const s = table([['H7', 'H3', 'H4', 'H5'], ['S2', 'S3', 'S4', 'S5']], { deck: ['C7'], discard: ['D9', 'DA'] });
    G.draw(s, 0); G.discardHeld(s, 0);
    G.cut(s, 1, 1, 0); // erra: 2 sobre 7
    expect(s.hands[1]).toHaveLength(5);
    expect(s.discard).toEqual(['C7']);
  });
  it('jogador sem cartas soma 0 na rodada', () => {
    const s = table([['H8', 'H8', 'H8', 'H8'], ['SK', 'H8', 'H8', 'H8']]);
    s.hands[0] = [null, null, null, null];
    G.endRound(s);
    expect(s.lastResult!.points[0]).toBe(0);
  });
});
