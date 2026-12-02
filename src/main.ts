/**
 * Etapa 3: turno básico jogável contra 3 adversários provisórios.
 * Espiar a fileira de baixo, comprar do monte, trocar ou descartar, com as cartas voando.
 * Ainda não há poderes (Etapa 4), corte (Etapa 5) nem bater (Etapa 6).
 */
import './ui/game.css';
import * as G from './engine/game';
import { label, powerOf, SUITS, RANKS } from './engine/cards';
import { renderTable, type TableView } from './ui/table';
import { BACK, face } from './ui/cards';
import { fly, preload } from './ui/fly';
import { chooseSwap } from './ai/simple';

const app = document.getElementById('app')!;
app.className = 'game';
app.innerHTML = '<div id="table" style="position:absolute;inset:0"></div>';
const table = document.getElementById('table')!;

const ME = 0, PLAYERS = 4;
const NAMES = ['Você', 'Ana', 'Bruno', 'Caio', 'Duda', 'Edu'];
const LEVELS = ['', 'Taverneiro', 'Taverneiro', 'Taverneiro', 'Taverneiro', 'Taverneiro'];
const FIG: Record<string, string> = { Q: 'da Dama', J: 'do Valete', K: 'do Rei' };
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

let s = G.newGame({ players: PLAYERS });
/** Estado só da tela: o que está aceso, aberto ou animando. */
let ui: { step: 'peek' | 'peeking' | 'play'; toast: string; busy: boolean; anim: TableView['anim'] } =
  { step: 'peek', toast: '', busy: false, anim: {} };
let toastTimer = 0;

const myTurn = () => ui.step === 'play' && s.turn === ME;
const mob = () => app.clientWidth < 600;

function draw() {
  const holding = myTurn() && s.phase === 'holding';
  renderTable(table, s, {
    names: NAMES, levels: LEVELS, me: ME,
    peek: ui.step === 'peeking',
    held: holding ? s.held : null,
    deckReady: myTurn() && s.phase === 'turn' && !ui.busy,
    pickMine: holding && !ui.busy,
    turn: ui.step === 'play' && s.phase !== 'roundEnd' ? s.turn : null,
    toast: ui.toast || (holding && mob() ? 'Descarte ou toque numa carta sua para trocar.' : ''),
    anim: ui.anim,
  });
  ui.anim = {};
}

function say(t: string, ms = 0) {
  clearTimeout(toastTimer);
  ui.toast = t; draw();
  if (ms) toastTimer = window.setTimeout(() => { if (ui.toast === t) { ui.toast = ''; if (!ui.busy) draw(); } }, ms);
}

const el = (q: string) => table.querySelector(q);
const deckEl = () => el('.deck .c:last-child')!;
const discEl = () => el('.stack.disc .c')!;
const slotEl = (p: number, j: number) => el(`[data-pos="${p},${j}"]`)!;

/* ---------- começo da rodada: espiar ---------- */
function startRound() {
  ui.step = 'peek';
  say('Espie a sua fileira de baixo. <button class="btn" data-a="peek" style="margin-left:8px">Espiar</button>');
}

async function peek() {
  if (ui.step !== 'peek') return;
  ui.step = 'peeking';
  say('Memorize! As cartas viram em 3 segundos.');
  await wait(3000);
  ui.step = 'play';
  ui.toast = '';
  startTurn();
}

/* ---------- vez de cada um ---------- */
function startTurn() {
  if (s.phase === 'roundEnd' || s.phase === 'matchEnd') return roundOver();
  if (s.turn === ME) say('Sua vez: toque no <b>monte</b> para comprar.');
  else { say(`Vez de <b>${NAMES[s.turn]}</b>.`); botTurn(s.turn); }
}

async function botTurn(p: number) {
  await wait(900);
  G.draw(s, p);
  if (s.phase !== 'holding') return startTurn(); // monte e descarte esgotados
  const held = s.held!, slot = chooseSwap(s, p);
  ui.busy = true;
  if (slot !== null) {
    const old = s.hands[p][slot]!.id;
    await fly(app, { from: deckEl(), to: slotEl(p, slot), src: BACK });
    await fly(app, { from: slotEl(p, slot), to: discEl(), src: BACK, flipTo: face(old) });
    G.swapHeld(s, p, slot);
  } else {
    await fly(app, { from: deckEl(), to: discEl(), src: BACK, flipTo: face(held) });
    G.discardHeld(s, p);
  }
  ui.busy = false;
  await afterDiscard(p);
}

async function myDraw() {
  if (!myTurn() || s.phase !== 'turn' || ui.busy) return;
  G.draw(s, ME);
  if ((s.phase as G.Phase) !== 'holding') return startTurn();
  ui.busy = true; ui.toast = '';
  draw();
  const h = el('.held .c') as HTMLElement | null;
  if (h) { h.style.visibility = 'hidden'; await fly(app, { from: deckEl(), to: h, src: BACK, flipTo: face(s.held!), rotEnd: -6 }); }
  ui.busy = false;
  draw();
}

async function myDiscard() {
  if (!myTurn() || s.phase !== 'holding' || ui.busy) return;
  const h = el('.held .c') as HTMLElement;
  ui.busy = true; h.style.visibility = 'hidden';
  await fly(app, { from: h, to: discEl(), src: face(s.held!) });
  G.discardHeld(s, ME);
  ui.busy = false;
  await afterDiscard(ME);
}

async function mySwap(j: number) {
  if (!myTurn() || s.phase !== 'holding' || ui.busy || !s.hands[ME][j]) return;
  const h = el('.held .c') as HTMLElement, slot = slotEl(ME, j) as HTMLElement, old = s.hands[ME][j]!.id;
  ui.busy = true; h.style.visibility = 'hidden'; slot.style.visibility = 'hidden';
  await Promise.all([
    fly(app, { from: h, to: slot, src: face(s.held!), flipTo: BACK }),
    fly(app, { from: slot, to: discEl(), src: BACK, flipTo: face(old) }),
  ]);
  G.swapHeld(s, ME, j);
  ui.busy = false;
  await afterDiscard(ME);
}

/** Depois do descarte: poder (Etapa 4) e janela de corte (Etapa 5) ainda passam direto. */
async function afterDiscard(p: number) {
  const t = G.top(s)!, pw = powerOf(t);
  if (s.phase === 'power') G.powerSkip(s, p);
  if (p === ME && pw) say(`O poder ${FIG[pw]} chega na próxima etapa.`, 2200);
  else if (p !== ME) say(`<b>${NAMES[p]}</b> descartou ${label(t)}.`);
  else { ui.toast = ''; draw(); }
  await wait(p === ME ? 700 : 1100);
  G.closeCutWindow(s);
  startTurn();
}

function roundOver() {
  say('O monte acabou e a rodada terminou. Pontos e vencedor chegam na Etapa 6. <button class="btn" data-a="again" style="margin-left:8px">Nova rodada</button>');
}

function again() {
  s = G.newGame({ players: PLAYERS });
  startRound();
}

/* ---------- toques e teclado ---------- */
table.addEventListener('click', e => {
  const b = (e.target as HTMLElement).closest('[data-a]') as HTMLElement | null;
  if (!b) return;
  const a = b.dataset.a;
  if (a === 'peek') peek();
  else if (a === 'draw') myDraw();
  else if (a === 'discard') myDiscard();
  else if (a === 'swap') mySwap(+b.dataset.v!);
  else if (a === 'again') again();
});
table.addEventListener('keydown', e => {
  const t = e.target as HTMLElement;
  if ((e.key === 'Enter' || e.key === ' ') && t.dataset.a && t.tagName !== 'BUTTON') { e.preventDefault(); t.click(); }
});
// Deixa todas as faces prontas logo no começo, para nenhum voo esperar imagem.
const warm = () => preload([BACK, ...SUITS.flatMap(su => RANKS.map(r => face(`${su}${r}`)))]);
('requestIdleCallback' in window ? requestIdleCallback(() => warm()) : setTimeout(warm, 300));
new ResizeObserver(() => { if (!ui.busy) draw(); }).observe(app);
startRound();
