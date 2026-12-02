/** Cartas do baralho comum. O naipe não importa em nenhuma regra (REGRAS.md §1). */
export type Suit = 'H' | 'D' | 'S' | 'C';
export type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';
export type CardId = `${Suit}${Rank}`;

export const SUITS: Suit[] = ['H', 'D', 'S', 'C'];
export const RANKS: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

export const rankOf = (id: CardId): Rank => id.slice(1) as Rank;

/** Valor em pontos (REGRAS.md §1): Ás 1, 2-7 valor, 8 vale 0, 9 e 10, J 11, Q 12, K 13. */
export function points(id: CardId): number {
  const r = rankOf(id);
  if (r === 'A') return 1;
  if (r === '8') return 0;
  if (r === 'J') return 11;
  if (r === 'Q') return 12;
  if (r === 'K') return 13;
  return Number(r);
}

export type Power = 'Q' | 'J' | 'K';
export const powerOf = (id: CardId): Power | null => {
  const r = rankOf(id);
  return r === 'Q' || r === 'J' || r === 'K' ? r : null;
};

/** Baralho de 52; de 7 a 10 jogadores, dois baralhos misturados (REGRAS.md §1). */
export function makeDeck(players: number): CardId[] {
  const one = SUITS.flatMap(s => RANKS.map(r => `${s}${r}` as CardId));
  return players >= 7 ? [...one, ...one] : one;
}

export const NAMES: Record<Suit, string> = { H: 'copas', D: 'ouros', S: 'espadas', C: 'paus' };
const RN: Partial<Record<Rank, string>> = { A: 'Ás', J: 'Valete', Q: 'Dama', K: 'Rei' };
export const label = (id: CardId) => `${RN[rankOf(id)] ?? rankOf(id)} de ${NAMES[id[0] as Suit]}`;
