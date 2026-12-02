/**
 * Motor de regras do Novidade, sem nenhuma parte visual.
 * Fonte da verdade: REGRAS.md. Cada ação valida as regras e devolve um erro
 * em português quando não é permitida. O tempo da janela de corte é controlado
 * por quem usa o motor (a tela), que chama closeCutWindow() quando o tempo acaba.
 */
import { CardId, makeDeck, points, powerOf, Power, rankOf } from './cards';

export type Rng = () => number;
export function shuffle<T>(a: T[], rng: Rng): T[] {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

/** Uma posição fixa na frente do jogador (REGRAS.md §2): uma carta ou vazia. */
export type Slot = { id: CardId; knownBy: number[] } | null;

export type Phase =
  | 'turn'        // jogador da vez: pode bater (se permitido) ou comprar
  | 'holding'     // comprou: troca ou descarta
  | 'power'       // usando o poder da figura descartada
  | 'cut'         // janela de corte aberta
  | 'give'        // acertou corte de carta alheia: escolhe carta para entregar
  | 'roundEnd'    // rodada encerrada (cartas reveladas, pontos somados)
  | 'matchEnd';   // partida encerrada

export interface PowerState {
  power: Power;
  player: number;
  looksLeft: number;
  canSwap: boolean;
  step: 'look' | 'swap';
}

export interface RoundResult {
  points: number[];          // pontos da rodada por jogador (null para quem já estava fora → 0)
  totals: number[];
  eliminated: number[];
  knocker: number | null;
}

export interface GameState {
  players: number;
  limit: number;              // 50 (normal) ou 30 (rápida)
  totals: number[];
  out: boolean[];
  round: number;
  dealer: number;
  deck: CardId[];
  discard: CardId[];
  hands: Slot[][];
  turn: number;
  phase: Phase;
  held: CardId | null;
  power: PowerState | null;
  knocker: number | null;
  lastTurns: number[];         // quem ainda joga a última volta depois que alguém bateu
  turnsTaken: number;          // turnos completos na rodada (para a regra da primeira volta)
  blocked: number[];           // quem errou um corte nesta janela
  give: { cutter: number; target: number; slot: number } | null;
  lastResult: RoundResult | null;
  winners: number[] | null;
  log: string[];
}

export type Result = { ok: true } | { ok: false; error: string };
const ok: Result = { ok: true };
const fail = (error: string): Result => ({ ok: false, error });

export interface NewGameOptions { players: number; limit?: number; rng?: Rng; dealer?: number }

export function newGame(o: NewGameOptions): GameState {
  if (o.players < 2 || o.players > 10) throw new Error('De 2 a 10 jogadores.');
  const s: GameState = {
    players: o.players, limit: o.limit ?? 50, totals: Array(o.players).fill(0), out: Array(o.players).fill(false),
    round: 0, dealer: o.dealer ?? Math.floor((o.rng ?? Math.random)() * o.players),
    deck: [], discard: [], hands: [], turn: 0, phase: 'turn', held: null, power: null, knocker: null, lastTurns: [],
    turnsTaken: 0, blocked: [], give: null, lastResult: null, winners: null, log: [],
  };
  startRound(s, o.rng ?? Math.random, true);
  return s;
}

export const alive = (s: GameState) => s.totals.map((_, i) => i).filter(i => !s.out[i]);
const nextAlive = (s: GameState, p: number) => { let n = p; do { n = (n + 1) % s.players; } while (s.out[n]); return n; };
export const cardCount = (s: GameState, p: number) => s.hands[p].filter(Boolean).length;
export const handPoints = (s: GameState, p: number) => s.hands[p].reduce((a, c) => a + (c ? points(c.id) : 0), 0);
export const top = (s: GameState) => s.discard[s.discard.length - 1];

/** Começa uma rodada: 4 cartas viradas para cada um; quem dá passa para a esquerda (§2). */
export function startRound(s: GameState, rng: Rng = Math.random, first = false) {
  if (!first) s.dealer = nextAlive(s, s.dealer);
  else if (s.out[s.dealer]) s.dealer = nextAlive(s, s.dealer);
  s.round++;
  s.deck = shuffle(makeDeck(s.players), rng);
  s.discard = [];
  s.hands = s.totals.map((_, p) => s.out[p] ? [] : [0, 1, 2, 3].map(() => ({ id: s.deck.pop()!, knownBy: [] as number[] })));
  // Todos espiam a fileira de baixo (posições 2 e 3), uma única vez.
  alive(s).forEach(p => { [2, 3].forEach(i => s.hands[p][i]!.knownBy.push(p)); });
  s.turn = nextAlive(s, s.dealer);
  s.phase = 'turn'; s.held = null; s.power = null; s.knocker = null; s.lastTurns = []; s.turnsTaken = 0;
  s.blocked = []; s.give = null; s.lastResult = null;
  s.log.push(`Rodada ${s.round}`);
}

/** Monte acabou: embaralha o descarte, menos a carta do topo (§3). */
function drawOne(s: GameState, rng: Rng = Math.random): CardId | null {
  if (!s.deck.length) {
    const t = s.discard.pop();
    s.deck = shuffle(s.discard, rng);
    s.discard = t ? [t] : [];
  }
  return s.deck.pop() ?? null;
}

/** Ninguém bate na primeira volta (§6). */
export const canKnockNow = (s: GameState) => s.knocker === null && s.turnsTaken >= alive(s).length;

export function knock(s: GameState, p: number): Result {
  if (p !== s.turn) return fail('Só dá para bater na sua vez.');
  if (s.knocker !== null) return fail('Alguém já bateu nesta rodada.');
  if (!(s.phase === 'turn' || (s.phase === 'cut' && s.turn === p))) return fail('Bata antes de comprar ou ao terminar a jogada.');
  if (!canKnockNow(s)) return fail('Ninguém pode bater na primeira volta.');
  setKnocker(s, p);
  s.log.push(`${p} bateu`);
  if (s.phase === 'turn') endTurn(s);
  return ok;
}

export function draw(s: GameState, p: number, rng?: Rng): Result {
  if (p !== s.turn || s.phase !== 'turn') return fail('Não é hora de comprar.');
  const c = drawOne(s, rng);
  // Caso extremo (não previsto no REGRAS.md): monte e descarte esgotados. A rodada termina e todos revelam.
  if (!c) { s.log.push('Sem cartas para comprar: a rodada termina'); endRound(s); return ok; }
  s.held = c;
  s.phase = 'holding';
  return ok;
}

/** Descarta a carta comprada (§3). */
export function discardHeld(s: GameState, p: number): Result {
  if (p !== s.turn || s.phase !== 'holding' || !s.held) return fail('Não há carta para descartar.');
  const c = s.held; s.held = null;
  afterDiscard(s, p, c);
  return ok;
}

/** Troca a carta comprada por uma da mesa; a que sai vai para o descarte (§3). */
export function swapHeld(s: GameState, p: number, slot: number): Result {
  if (p !== s.turn || s.phase !== 'holding' || !s.held) return fail('Não há carta para trocar.');
  const old = s.hands[p][slot];
  if (!old) return fail('Essa posição está vazia.');
  s.hands[p][slot] = { id: s.held, knownBy: [p] };
  s.held = null;
  afterDiscard(s, p, old.id);
  return ok;
}

/** Figura descartada no próprio turno dá poder; depois abre a janela de corte (§3, §4). */
function afterDiscard(s: GameState, p: number, c: CardId) {
  s.discard.push(c);
  const pw = powerOf(c);
  if (pw) {
    s.power = { power: pw, player: p, looksLeft: pw === 'K' ? 2 : 1, canSwap: pw !== 'Q', step: 'look' };
    s.phase = 'power';
  } else openCutWindow(s);
}

const isLocked = (s: GameState, p: number) => s.knocker === p;

/** Poder: olhar uma carta qualquer (sua ou de outro). Devolve a carta vista. */
export function powerLook(s: GameState, p: number, target: number, slot: number): Result & { card?: CardId } {
  const pw = s.power;
  if (s.phase !== 'power' || !pw || pw.player !== p || pw.step !== 'look') return fail('Não é hora de olhar.');
  if (isLocked(s, target)) return fail('As cartas de quem bateu estão travadas.');
  const c = s.hands[target]?.[slot];
  if (!c) return fail('Essa posição está vazia.');
  if (!c.knownBy.includes(p)) c.knownBy.push(p);
  pw.looksLeft--;
  if (pw.looksLeft <= 0) {
    if (pw.canSwap) pw.step = 'swap'; else finishPower(s);
  }
  return { ok: true, card: c.id };
}

/** Poder: trocar duas cartas de jogadores diferentes; ninguém olha (§4). */
export function powerSwap(s: GameState, p: number, a: [number, number], b: [number, number]): Result {
  const pw = s.power;
  if (s.phase !== 'power' || !pw || pw.player !== p || pw.step !== 'swap') return fail('Não é hora de trocar.');
  if (a[0] === b[0]) return fail('A troca é entre cartas de jogadores diferentes.');
  if (isLocked(s, a[0]) || isLocked(s, b[0])) return fail('As cartas de quem bateu estão travadas.');
  const A = s.hands[a[0]][a[1]], B = s.hands[b[0]][b[1]];
  if (!A || !B) return fail('A troca é sempre entre duas cartas que existem.');
  s.hands[a[0]][a[1]] = { id: B.id, knownBy: [...B.knownBy] };
  s.hands[b[0]][b[1]] = { id: A.id, knownBy: [...A.knownBy] };
  finishPower(s);
  return ok;
}

/** Recusar o restante do poder (olhar ou trocar). */
export function powerSkip(s: GameState, p: number): Result {
  if (s.phase !== 'power' || !s.power || s.power.player !== p) return fail('Não há poder em uso.');
  finishPower(s);
  return ok;
}

function finishPower(s: GameState) { s.power = null; openCutWindow(s); }

export function openCutWindow(s: GameState) { s.phase = 'cut'; s.blocked = []; }

/**
 * Corte (§5): `cutter` descarta a carta `target/slot` sobre o topo.
 * Acerto com carta própria: posição fica vazia. Acerto com carta alheia: cutter entrega uma carta (fase 'give').
 * Erro: carta volta (todos passam a conhecê-la), cutter leva 1 de penalidade numa posição nova e fica fora desta janela.
 */
export function cut(s: GameState, cutter: number, target: number, slot: number, rng?: Rng): Result & { hit?: boolean; card?: CardId } {
  if (s.phase !== 'cut') return fail('A janela de corte está fechada.');
  if (s.out[cutter]) return fail('Jogador fora da partida.');
  if (isLocked(s, cutter)) return fail('Quem bateu não corta.');
  if (s.blocked.includes(cutter)) return fail('Você errou um corte nesta janela; espere a próxima.');
  if (isLocked(s, target)) return fail('As cartas de quem bateu estão travadas.');
  const c = s.hands[target]?.[slot];
  if (!c) return fail('Essa posição está vazia.');
  if (target !== cutter && cardCount(s, cutter) === 0) return fail('É preciso ter uma carta para entregar.');
  const t = top(s);
  if (t && rankOf(c.id) === rankOf(t)) {
    s.hands[target][slot] = null;
    s.discard.push(c.id);
    if (target !== cutter) { s.phase = 'give'; s.give = { cutter, target, slot }; }
    else autoKnockIfEmpty(s, cutter);
    return { ok: true, hit: true, card: c.id };
  }
  alive(s).forEach(p => { if (!c.knownBy.includes(p)) c.knownBy.push(p); });
  const pen = drawOne(s, rng);
  if (pen) s.hands[cutter].push({ id: pen, knownBy: [] }); // sem cartas no monte, não há penalidade a comprar
  s.blocked.push(cutter);
  return { ok: true, hit: false, card: c.id };
}

/** Entrega obrigatória após cortar carta alheia; ninguém olha a carta entregue (§5). */
export function giveCard(s: GameState, cutter: number, mySlot: number): Result {
  if (s.phase !== 'give' || !s.give || s.give.cutter !== cutter) return fail('Não é hora de entregar carta.');
  const c = s.hands[cutter][mySlot];
  if (!c) return fail('Essa posição está vazia.');
  s.hands[cutter][mySlot] = null;
  s.hands[s.give.target][s.give.slot] = { id: c.id, knownBy: [] };
  s.give = null;
  s.phase = 'cut';
  autoKnockIfEmpty(s, cutter);
  return ok;
}

/** Quem fica sem cartas bate automaticamente, mesmo na primeira volta (decisões do Passo 0). */
function autoKnockIfEmpty(s: GameState, p: number) {
  if (cardCount(s, p) === 0 && s.knocker === null) { setKnocker(s, p); s.log.push(`${p} ficou sem cartas e bateu`); }
}

/** Depois de bater, cada um dos outros joga uma última vez, a partir do turno seguinte (§6). */
function setKnocker(s: GameState, p: number) { s.knocker = p; s.lastTurns = alive(s).filter(q => q !== p); }

/** A janela fecha quando o próximo jogador começa a vez (decisões do Passo 0). */
export function closeCutWindow(s: GameState) {
  if (s.phase !== 'cut') return;
  s.blocked = [];
  endTurn(s);
}

function endTurn(s: GameState) {
  s.turnsTaken++;
  let n = nextAlive(s, s.turn);
  if (s.knocker !== null) {
    if (!s.lastTurns.length) { endRound(s); return; }
    while (n === s.knocker || !s.lastTurns.includes(n)) n = nextAlive(s, n);
    s.lastTurns = s.lastTurns.filter(q => q !== n);
  }
  s.turn = n;
  s.phase = 'turn';
}

/** Revelação, pontuação, eliminação acima do limite e vencedor (§6). */
export function endRound(s: GameState) {
  const al = alive(s);
  const pts = s.totals.map((_, p) => (s.out[p] ? 0 : handPoints(s, p)));
  al.forEach(p => { s.totals[p] += pts[p]; });
  const eliminated = al.filter(p => s.totals[p] > s.limit);
  const remaining = al.filter(p => !eliminated.includes(p));
  eliminated.forEach(p => { s.out[p] = true; });
  s.lastResult = { points: pts, totals: s.totals.slice(), eliminated, knocker: s.knocker };
  if (remaining.length === 1) s.winners = remaining;
  else if (remaining.length === 0) {
    const min = Math.min(...al.map(p => s.totals[p]));
    let tied = al.filter(p => s.totals[p] === min);
    const minR = Math.min(...tied.map(p => pts[p]));
    tied = tied.filter(p => pts[p] === minR);
    s.winners = tied; // empate persistente: vitória dividida
  }
  s.phase = s.winners ? 'matchEnd' : 'roundEnd';
}

export function nextRound(s: GameState, rng?: Rng): Result {
  if (s.phase !== 'roundEnd') return fail('A rodada ainda não terminou.');
  startRound(s, rng);
  return ok;
}
