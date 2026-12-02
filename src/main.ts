/**
 * Etapas 3 e 4: turno jogável contra 3 adversários provisórios.
 * Espiar a fileira de baixo, comprar do monte, trocar ou descartar, e os poderes
 * da Dama, do Valete e do Rei (olhar e trocar). Ainda não há corte (Etapa 5) nem bater (Etapa 6).
 */
import './ui/game.css';
import * as G from './engine/game';
import { label, points, SUITS, RANKS } from './engine/cards';
import { renderTable, type TableView } from './ui/table';
import { BACK, face } from './ui/cards';
import { fly, preload, swapFly } from './ui/fly';
import { chooseSwap } from './ai/simple';

const app = document.getElementById('app')!;
app.className = 'game';
app.innerHTML = '<div id="table" style="position:absolute;inset:0"></div>';
const table = document.getElementById('table')!;

const ME = 0, PLAYERS = 4;
const NAMES = ['Você', 'Ana', 'Bruno', 'Caio', 'Duda', 'Edu'];
const LEVELS = ['', 'Taverneiro', 'Taverneiro', 'Taverneiro', 'Taverneiro', 'Taverneiro'];
const FIG: Record<string, string> = { Q: 'da Dama', J: 'do Valete', K: 'do Rei' };
const FIGN: Record<string, string> = { Q: 'a Dama', J: 'o Valete', K: 'o Rei' };
const pick1 = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

let s = G.newGame({ players: PLAYERS });
/** Estado só da tela: o que está aceso, aberto ou animando. */
let ui: {
  step: 'peek' | 'peeking' | 'play'; toast: string; busy: boolean; arriving?: boolean; anim: TableView['anim'];
  sel: string | null; view: TableView['view']; marks: Record<string, number>; looked: Record<string, number>;
} = { step: 'peek', toast: '', busy: false, anim: {}, sel: null, view: null, marks: {}, looked: {} };
/** Poder em uso por você: resolve quando termina (usado ou recusado). */
let pwDone: (() => void) | null = null, viewDone: (() => void) | null = null, viewTimer = 0;
const active = (m: Record<string, number>) => Object.keys(m).filter(k => m[k] > Date.now());
let toastTimer = 0;

const myTurn = () => ui.step === 'play' && s.turn === ME;
const mob = () => app.clientWidth < 600;

function draw() {
  const holding = myTurn() && s.phase === 'holding';
  renderTable(table, s, {
    names: NAMES, levels: LEVELS, me: ME,
    peek: ui.step === 'peeking',
    held: holding ? s.held : null,
    heldArriving: ui.arriving,
    deckReady: myTurn() && s.phase === 'turn' && !ui.busy,
    pickMine: holding && !ui.busy,
    turn: ui.step === 'play' && s.phase !== 'roundEnd' ? s.turn : null,
    toast: ui.toast || (holding && mob() ? 'Descarte ou toque numa carta sua para trocar.' : ''),
    anim: ui.anim,
    pickAll: !!pwDone && !ui.busy && !ui.view,
    sel: ui.sel, view: ui.view,
    marks: active(ui.marks), looked: active(ui.looked),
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
  ui.busy = true; ui.toast = ''; ui.arriving = true;
  draw();
  const h = el('.held .c') as HTMLElement | null;
  if (h) { h.style.visibility = 'hidden'; await fly(app, { from: deckEl(), to: h, src: BACK, flipTo: face(s.held!), rotEnd: -6, reveal: true, ms: 720 }); }
  ui.arriving = false;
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

/** Depois do descarte: poder da figura (se houver); a janela de corte (Etapa 5) ainda passa direto. */
async function afterDiscard(p: number) {
  const t = G.top(s)!;
  if (p !== ME) say(`<b>${NAMES[p]}</b> descartou ${label(t)}.`);
  else { ui.toast = ''; draw(); }
  if (s.phase === 'power') {
    if (p === ME) await myPower();
    else { await wait(700); await botPower(p); }
  }
  await wait(p === ME ? 600 : 1000);
  G.closeCutWindow(s);
  startTurn();
}

/* ---------- poderes: os seus ---------- */
function powerPrompt(note = '') {
  const pw = s.power!;
  if (pw.step === 'look') {
    const what = pw.power === 'K' && pw.looksLeft === 2 ? '<b>2 cartas</b>, uma de cada vez,' : pw.power === 'K' ? 'mais <b>1 carta</b>' : '<b>1 carta</b>';
    return `${note}Poder ${FIG[pw.power]}: toque em ${what} para olhar, sua ou de outro jogador. <button class="btn ghost" data-a="skip" style="margin-left:6px">Não usar</button>`;
  }
  const txt = ui.sel ? 'Agora toque numa carta de <b>outro jogador</b>.' : 'Se quiser, troque duas cartas de jogadores diferentes: toque na primeira.';
  return `${note}${txt} <button class="btn ghost" data-a="skip" style="margin-left:6px">Não trocar</button>`;
}

function myPower(): Promise<void> {
  return new Promise(res => { pwDone = res; say(powerPrompt()); });
}

function endMyPower() {
  ui.sel = null; ui.toast = '';
  const r = pwDone; pwDone = null;
  draw(); r?.();
}

function closeView() {
  clearTimeout(viewTimer);
  if (!ui.view) return;
  ui.view = null;
  const r = viewDone; viewDone = null;
  r?.();
}

const markSwap = (a: string, b: string) => {
  const until = Date.now() + 5000;
  ui.marks[a] = until; ui.marks[b] = until;
  setTimeout(() => { if (!ui.busy) draw(); }, 5100);
};

async function pick(k: string) {
  if (!pwDone || ui.busy || ui.view || !s.power) return;
  const [p, j] = k.split(',').map(Number);
  if (s.power.step === 'look') {
    const r = G.powerLook(s, ME, p, j);
    if (!r.ok) return say(powerPrompt(r.error + ' '));
    ui.view = { id: r.card!, title: p === ME ? 'Sua carta' : `Carta de ${NAMES[p]}` };
    ui.toast = ''; draw();
    await new Promise<void>(res => { viewDone = res; viewTimer = window.setTimeout(closeView, 4000); });
    if (s.phase !== 'power') return endMyPower(); // Dama: só olhar
    return say(powerPrompt());
  }
  // Troca (Valete e Rei): duas cartas de jogadores diferentes.
  if (!ui.sel) { ui.sel = k; return say(powerPrompt()); }
  if (ui.sel === k) { ui.sel = null; return say(powerPrompt()); }
  const [a, i] = ui.sel.split(',').map(Number);
  if (a === p) return say(powerPrompt('A troca é entre cartas de jogadores diferentes. '));
  ui.sel = null; ui.busy = true; say('Trocando as cartas...');
  await swapFly(app, slotEl(a, i) as HTMLElement, slotEl(p, j) as HTMLElement);
  G.powerSwap(s, ME, [a, i], [p, j]);
  markSwap(`${a},${i}`, k);
  ui.busy = false;
  endMyPower();
}

function skip() {
  if (!pwDone || ui.busy || ui.view) return;
  G.powerSkip(s, ME);
  endMyPower();
}

/* ---------- poderes: os dos adversários (provisório até a Etapa 7) ---------- */
const slots = (p: number) => s.hands[p].map((c, i) => (c ? i : -1)).filter(i => i >= 0);

async function botPower(p: number) {
  const fig = FIGN[s.power!.power], seen: [number, number][] = [];
  say(`<b>${NAMES[p]}</b> usa ${fig}...`);
  // Olhar: primeiro as próprias cartas que não conhece; depois, as dos outros.
  while (s.phase === 'power' && s.power!.step === 'look') {
    const own = slots(p).filter(i => !s.hands[p][i]!.knownBy.includes(p));
    let t: [number, number] | null = own.length ? [p, pick1(own)] : null;
    if (!t) {
      const opts: [number, number][] = [];
      G.alive(s).forEach(q => { if (q !== p) slots(q).forEach(j => { if (!s.hands[q][j]!.knownBy.includes(p)) opts.push([q, j]); }); });
      if (opts.length) t = pick1(opts);
    }
    if (!t) { G.powerSkip(s, p); break; }
    G.powerLook(s, p, t[0], t[1]);
    seen.push(t);
    ui.looked[t.join(',')] = Date.now() + 900; draw();
    await wait(900);
  }
  const n = seen.length, ownOnly = seen.every(([q]) => q === p);
  let msg = `<b>${NAMES[p]}</b> usou ${fig}: ${n ? `olhou ${n > 1 ? 'duas cartas' : 'uma carta'}${ownOnly ? (n > 1 ? ' próprias' : ' própria') : ''}` : 'não olhou nada'}`;
  // Trocar: manda a pior carta que conhece para outro jogador.
  if (s.phase === 'power' && s.power!.step === 'swap') {
    const known = slots(p).filter(i => s.hands[p][i]!.knownBy.includes(p)).sort((a, b) => points(s.hands[p][b]!.id) - points(s.hands[p][a]!.id));
    const others = G.alive(s).filter(q => q !== p && slots(q).length);
    if (known.length && points(s.hands[p][known[0]]!.id) >= 8 && others.length && Math.random() < 0.85) {
      const q = pick1(others), j = pick1(slots(q)), hi = known[0];
      say(`${msg} e vai trocar uma carta própria com uma ${q === ME ? '<b>sua</b>' : 'de ' + NAMES[q]}!`);
      ui.busy = true;
      await swapFly(app, slotEl(p, hi) as HTMLElement, slotEl(q, j) as HTMLElement);
      G.powerSwap(s, p, [p, hi], [q, j]);
      markSwap(`${p},${hi}`, `${q},${j}`);
      ui.busy = false;
      msg += ` e trocou uma carta própria com uma ${q === ME ? '<b>sua</b>' : 'de ' + NAMES[q]}`;
    } else G.powerSkip(s, p);
  }
  say(msg + '.');
  await wait(1500);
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
  else if (a === 'pick') pick(b.dataset.v!);
  else if (a === 'skip') skip();
  else if (a === 'viewok') closeView();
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
