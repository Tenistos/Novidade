/**
 * Etapas 3 a 5: turno jogável contra 3 adversários provisórios.
 * Espiar a fileira de baixo, comprar do monte, trocar ou descartar, os poderes
 * da Dama, do Valete e do Rei, e a janela de corte com entrega e penalidade.
 * Etapa 6: bater, revelação, pontos, eliminação, vencedor, partida normal (50) e rápida (30).
 * Etapa 7: adversários em três níveis (Aprendiz, Taverneiro, Trapaceiro), de 1 a 5, e reações.
 */
import './ui/game.css';
import * as G from './engine/game';
import { label, points, rankOf, SUITS, RANKS } from './engine/cards';
import { renderTable, type TableView } from './ui/table';
import { BACK, face } from './ui/cards';
import { fly, preload, swapFly } from './ui/fly';
import { LEVEL_NAMES, type Level, chooseSwap, wantsKnock, chooseLook, choosePowerSwap, chooseCut, chooseGive, forgetAfterSwap } from './ai/bots';

const app = document.getElementById('app')!;
app.className = 'game';
app.innerHTML = '<div id="table" style="position:absolute;inset:0"></div>';
const table = document.getElementById('table')!;

const ME = 0;
const NAMES = ['Você', 'Ana', 'Bruno', 'Caio', 'Duda', 'Edu'];
const PHRASES = ['Duvido!', 'Eita!', 'Boa!', 'Hmm...', 'Tô tranquilo', 'Pode vir'];
const FIG: Record<string, string> = { Q: 'da Dama', J: 'do Valete', K: 'do Rei' };
const FIGN: Record<string, string> = { Q: 'a Dama', J: 'o Valete', K: 'o Rei' };
const CUT_MS = 4000; // janela de corte (padrão aprovado; ajustável na Etapa 8)
const pick1 = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

/** Escolhas da nova partida, guardadas no aparelho. */
let LIMIT = 50, PLAYERS = 4, LV: Level = 1;
try {
  LIMIT = localStorage.getItem('nov_lim') === '30' ? 30 : 50;
  PLAYERS = Math.max(2, Math.min(6, +(localStorage.getItem('nov_n') || 4)));
  LV = Math.max(0, Math.min(2, +(localStorage.getItem('nov_lvl') ?? 1))) as Level;
} catch { /* sem armazenamento */ }
const store = (k: string, v: number) => { try { localStorage.setItem(k, String(v)); } catch { /* ok */ } };
const levelOf = (p: number): Level | null => (p === ME ? null : LV);
let s = G.newGame({ players: PLAYERS, limit: LIMIT });
/** Estado só da tela: o que está aceso, aberto ou animando. */
let ui: {
  step: 'peek' | 'peeking' | 'play'; toast: string; busy: boolean; arriving?: boolean; anim: TableView['anim'];
  sel: string | null; view: TableView['view']; marks: Record<string, number>; looked: Record<string, number>;
  cutUntil: number; cutOk: number; wrong: Record<string, number>;
  revealAt: Record<string, number> | null; sums: TableView['sums']; roundWin: number[] | null; modal: string;
} = {
  step: 'peek', toast: '', busy: false, anim: {}, sel: null, view: null, marks: {}, looked: {}, cutUntil: 0, cutOk: 0, wrong: {},
  revealAt: null, sums: null, roundWin: null, modal: '',
};
/** Balões de reação sobre os nomes. */
let bubbles: Record<number, { t: string; until: number }> = {}, reactOpen = false;
let cutTimer = 0, botTimers: number[] = [];
/** Poder em uso por você: resolve quando termina (usado ou recusado). */
let pwDone: (() => void) | null = null, viewDone: (() => void) | null = null, viewTimer = 0;
const active = (m: Record<string, number>) => Object.keys(m).filter(k => m[k] > Date.now());
let toastTimer = 0;

const canCut = () => s.phase === 'cut' && ui.cutUntil > 0 && !s.blocked.includes(ME) && s.knocker !== ME && !s.out[ME];
const canKnockMe = () => myTurn() && !ui.busy && s.knocker === null && G.canKnockNow(s) && (s.phase === 'turn' || s.phase === 'cut');
const myTurn = () => ui.step === 'play' && s.turn === ME;
const mob = () => app.clientWidth < 600;

function draw() {
  const holding = myTurn() && s.phase === 'holding';
  renderTable(table, s, {
    names: NAMES, levels: NAMES.map((_, p) => (p === ME ? '' : LEVEL_NAMES[LV])), me: ME,
    bubbles: Object.fromEntries(Object.entries(bubbles).filter(([, b]) => b.until > Date.now()).map(([p, b]) => [p, b.t])),
    reactOpen, phrases: PHRASES,
    peek: ui.step === 'peeking',
    held: holding ? s.held : null,
    heldArriving: ui.arriving,
    deckReady: myTurn() && s.phase === 'turn' && !ui.busy,
    pickMine: holding && !ui.busy,
    turn: ui.step === 'play' && s.phase !== 'roundEnd' && s.phase !== 'matchEnd' ? s.turn : null,
    toast: ui.toast || (holding && mob() ? 'Descarte ou toque numa carta sua para trocar.' : ''),
    anim: ui.anim,
    pickAll: (!!pwDone && !ui.busy && !ui.view) || (canCut() && !ui.busy) || (s.phase === 'give' && s.give?.cutter === ME && !ui.busy),
    pickWho: s.phase === 'give' ? ME : undefined,
    sel: ui.sel, view: ui.view,
    marks: active(ui.marks), looked: active(ui.looked), reveal: active(ui.wrong),
    revealAt: ui.revealAt, sums: ui.sums, roundWin: ui.roundWin, modal: ui.modal,
    bater: canKnockMe(),
    cut: s.phase === 'cut' && ui.cutUntil ? {
      left: Math.max(0, ui.cutUntil - Date.now()), total: CUT_MS, ok: ui.cutOk > Date.now(),
      hint: s.blocked.includes(ME) ? 'Você errou: espere a próxima' : s.knocker === ME ? '' : 'Toque numa carta igual para cortar',
    } : null,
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
  if (s.phase === 'roundEnd' || s.phase === 'matchEnd') return reveal();
  if (s.turn === ME) say('Sua vez: toque no <b>monte</b> para comprar.');
  else { say(`Vez de <b>${NAMES[s.turn]}</b>.`); botTurn(s.turn); }
}

async function botTurn(p: number) {
  await wait(900);
  if (G.canKnockNow(s) && wantsKnock(s, p, LV)) {
    G.knock(s, p);
    say(`<b>${NAMES[p]}</b> bateu! Última volta.`);
    setTimeout(() => botSay(otherBot(p), pick1(['Duvido!', 'Será?', 'Tá blefando...'])), 900);
    await wait(1600);
    return startTurn();
  }
  G.draw(s, p);
  if (s.phase !== 'holding') return startTurn(); // monte e descarte esgotados
  const held = s.held!, slot = chooseSwap(s, p, LV);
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

/** Depois do descarte: poder da figura (se houver) e, então, a janela de corte. */
async function afterDiscard(p: number) {
  const t = G.top(s)!;
  if (p !== ME) say(`<b>${NAMES[p]}</b> descartou ${label(t)}.`);
  else { ui.toast = ''; draw(); }
  if (s.phase === 'power') {
    if (p === ME) await myPower();
    else { await wait(700); await botPower(p); }
  }
  openWindow();
}

/* ---------- janela de corte ---------- */
function stopCut() { clearTimeout(cutTimer); botTimers.forEach(clearTimeout); botTimers = []; }

/** Abre (ou reabre, depois de um corte certo) com o tempo cheio. */
function openWindow() {
  stopCut();
  ui.cutUntil = Date.now() + CUT_MS;
  cutTimer = window.setTimeout(closeWindow, CUT_MS);
  scheduleBots();
  draw();
}

function closeWindow() {
  if (ui.busy || s.phase === 'give') { cutTimer = window.setTimeout(closeWindow, 250); return; }
  stopCut();
  ui.cutUntil = 0;
  G.closeCutWindow(s);
  startTurn();
}

async function doCut(who: number, p: number, j: number) {
  if (s.phase !== 'cut' || ui.busy || !s.hands[p][j]) return;
  const el0 = slotEl(p, j) as HTMLElement, before = s.hands[who].length, k = `${p},${j}`;
  const r = G.cut(s, who, p, j);
  if (!r.ok) { if (who === ME) say(r.error, 2200); return; }
  const card = label(r.card!), whose = p === who ? '' : ` a carta ${p === ME ? '<b>sua</b>' : 'de ' + NAMES[p]}:`;
  if (r.hit) {
    stopCut(); ui.busy = true;
    el0.style.visibility = 'hidden';
    await fly(app, { from: el0, to: discEl(), src: BACK, flipTo: face(r.card!) });
    ui.busy = false; ui.cutOk = Date.now() + 1400;
    if ((s.phase as G.Phase) === 'give') {
      if (who === ME) { say(`Acertou! Escolha uma carta sua para entregar a <b>${NAMES[p]}</b>.`); return; }
      say(`<b>${NAMES[who]}</b> cortou${whose} ${card}.`);
      await wait(500);
      await botGive(who);
      botSay(who, 'Toma!');
      say(`<b>${NAMES[who]}</b> cortou${whose} ${card} e entregou uma carta no lugar.`);
    } else {
      say(who === ME ? `Corte! Você descartou ${card}.` : `<b>${NAMES[who]}</b> cortou com ${card}.`);
      if (who !== ME && Math.random() < 0.5) botSay(who, pick1(['Boa!', 'Essa eu sabia.', 'Corte!']));
    }
    return openWindow();
  }
  // Errou: a carta aparece para todos, volta virada, e quem errou leva uma de penalidade.
  ui.wrong[k] = Date.now() + 1600;
  setTimeout(() => { if (!ui.busy) draw(); }, 1650);
  say(who === ME ? `Errou! Era ${card}. Você leva uma carta de penalidade.` : `<b>${NAMES[who]}</b> errou o corte com ${card} e levou uma de lembrança.`);
  setTimeout(() => botSay(otherBot(who), pick1(['Eita!', 'Errou feio!', 'Hahaha', 'Que pena...'])), 500);
  const pen = s.hands[who].length > before ? s.hands[who].length - 1 : -1;
  if (pen >= 0) {
    const pe = slotEl(who, pen) as HTMLElement;
    ui.busy = true; pe.style.visibility = 'hidden';
    await fly(app, { from: deckEl(), to: pe, src: BACK });
    ui.busy = false; draw();
  }
}

/** Entrega obrigatória depois de cortar a carta de outro jogador. */
async function give(who: number, j: number) {
  const g = s.give!;
  const from = slotEl(who, j) as HTMLElement, to = slotEl(g.target, g.slot) as HTMLElement;
  ui.busy = true; from.style.visibility = 'hidden';
  await fly(app, { from, to, src: BACK });
  G.giveCard(s, who, j);
  ui.busy = false;
}

async function myGive(j: number) {
  if (s.phase !== 'give' || s.give?.cutter !== ME || ui.busy || !s.hands[ME][j]) return;
  const t = s.give.target;
  await give(ME, j);
  say(`Você entregou uma carta a <b>${NAMES[t]}</b>.`, 2200);
  openWindow();
}

/** Adversário entrega a pior carta que conhece (desconhecida conta como média). */
async function botGive(p: number) {
  draw();
  await give(p, chooseGive(s, p));
}

/** Cada adversário decide, conforme o nível, se e quando corta nesta janela. */
function scheduleBots() {
  const t = G.top(s);
  if (!t) return;
  const r = rankOf(t);
  G.alive(s).forEach(p => {
    if (p === ME) return;
    const tgt = chooseCut(s, p, LV);
    if (tgt) botTimers.push(window.setTimeout(() => tryBotCut(p, tgt, r), 900 + Math.random() * CUT_MS * 0.6));
  });
}

function tryBotCut(p: number, [q, j]: [number, number], r: string) {
  if (s.phase !== 'cut' || !G.top(s) || rankOf(G.top(s)!) !== r || !s.hands[q][j] || s.blocked.includes(p)) return;
  if (ui.busy) { botTimers.push(window.setTimeout(() => tryBotCut(p, [q, j], r), 300)); return; }
  doCut(p, q, j);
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
  forgetAfterSwap(s, [[a, i], [p, j]], levelOf);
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
  while (s.phase === 'power' && s.power!.step === 'look') {
    const t = chooseLook(s, p, LV);
    if (!t) { G.powerSkip(s, p); break; }
    G.powerLook(s, p, t[0], t[1]);
    seen.push(t);
    ui.looked[t.join(',')] = Date.now() + 900; draw();
    await wait(900);
  }
  const n = seen.length, ownOnly = seen.every(([q]) => q === p);
  let msg = `<b>${NAMES[p]}</b> usou ${fig}: ${n ? `olhou ${n > 1 ? 'duas cartas' : 'uma carta'}${ownOnly ? (n > 1 ? ' próprias' : ' própria') : ''}` : 'não olhou nada'}`;
  if (s.phase === 'power' && s.power!.step === 'swap') {
    const sw = choosePowerSwap(s, p, LV);
    if (sw) {
      const { a: [, hi], b: [q, j] } = sw, other = q === ME ? '<b>sua</b>' : 'de ' + NAMES[q];
      say(`${msg} e vai trocar uma carta própria com uma ${other}!`);
      ui.busy = true;
      await swapFly(app, slotEl(p, hi) as HTMLElement, slotEl(q, j) as HTMLElement);
      G.powerSwap(s, p, [p, hi], [q, j]);
      forgetAfterSwap(s, [[p, hi], [q, j]], levelOf);
      markSwap(`${p},${hi}`, `${q},${j}`);
      ui.busy = false;
      msg += ` e trocou uma carta própria com uma ${other}`;
      if (q === ME) setTimeout(() => botSay(p, 'Hehe'), 400);
    } else G.powerSkip(s, p);
  }
  say(msg + '.');
  await wait(1500);
}

/* ---------- reações ---------- */
function bubble(p: number, t: string) {
  bubbles[p] = { t, until: Date.now() + 2600 };
  if (!ui.busy) draw();
  setTimeout(() => { if (!ui.busy) draw(); }, 2700);
}
const botSay = (p: number | null, t: string) => { if (p !== null && p !== ME && !s.out[p]) bubble(p, t); };
const otherBot = (x: number) => { const o = G.alive(s).filter(p => p !== ME && p !== x); return o.length ? pick1(o) : null; };

function react(i: number) {
  reactOpen = false;
  const t = PHRASES[i];
  bubble(ME, t);
  if (t === 'Duvido!' || Math.random() < 0.35) setTimeout(() => botSay(otherBot(-1), pick1(['Pode duvidar!', 'Vai ver só.', 'Hmm...', 'Calma lá'])), 1300);
}

/* ---------- bater ---------- */
async function knock() {
  if (!canKnockMe()) {
    const why = s.knocker !== null ? 'Alguém já bateu nesta rodada.'
      : !myTurn() || !(s.phase === 'turn' || s.phase === 'cut') ? 'Só dá para bater na sua vez: antes de comprar ou logo depois de jogar.'
      : !G.canKnockNow(s) ? 'Ninguém pode bater na primeira volta.' : '';
    if (why) say(why, 2400);
    return;
  }
  const before = s.phase;
  G.knock(s, ME);
  say('Você bateu! Os outros jogam uma última vez.', before === 'turn' ? 0 : 2400);
  if (before === 'turn') { await wait(1400); startTurn(); } // antes de comprar: a vez passa na hora
}

/* ---------- fim da rodada: revelação e pontos ---------- */
const nm = (p: number) => (p === ME ? 'Você' : NAMES[p]);
let revealTimers: number[] = [];

function reveal() {
  stopCut(); ui.cutUntil = 0; ui.toast = '';
  const R = s.lastResult!, played = R.points.map((_, p) => p).filter(p => s.hands[p].length);
  // Quem bateu revela por último.
  const order = [...played.filter(p => p !== R.knocker), ...played.filter(p => p === R.knocker)];
  const t0 = Date.now() + 300, at: Record<string, number> = {}, sums: NonNullable<TableView['sums']> = {};
  let t = 0;
  order.forEach(p => {
    s.hands[p].forEach((c, j) => { if (c) { at[`${p},${j}`] = t0 + t; revealTimers.push(window.setTimeout(() => flipOne(p, j), t + 300)); t += 170; } });
    sums[p] = { to: R.points[p], at: t0 + t + 80 };
    t += 260;
  });
  ui.revealAt = at; ui.sums = sums;
  const best = Math.min(...played.map(p => R.points[p]));
  revealTimers.push(window.setTimeout(() => {
    ui.roundWin = played.filter(p => R.points[p] === best);
    ui.toast = 'Cartas na mesa! Confira as somas. <button class="btn" data-a="score" style="margin-left:8px">Ver pontos</button>';
    draw();
  }, t + 750));
  revealTimers.push(window.setTimeout(showScore, t + 6000));
  draw();
  requestAnimationFrame(countUp);
}

/** Vira uma carta no lugar, sem redesenhar a mesa (senão as outras recomeçariam a animação). */
function flipOne(p: number, j: number) {
  const c = s.hands[p][j], e = slotEl(p, j) as HTMLElement | null;
  if (!c || !e) return;
  const img = e.querySelector('img')!;
  img.src = face(c.id); img.alt = label(c.id);
  e.classList.remove('known');
  e.classList.add('face', 'flipd');
}

/** As somas sobem contando ao lado de cada nome. */
function countUp() {
  if (!ui.sums) return;
  const now = Date.now();
  table.querySelectorAll<HTMLElement>('.cnt').forEach(e => {
    const to = +e.dataset.to!, a = +e.dataset.at!;
    e.textContent = String(Math.round(to * Math.max(0, Math.min(1, (now - a) / 700))));
  });
  requestAnimationFrame(countUp);
}

function showScore() {
  if (ui.modal || !ui.sums) return;
  revealTimers.forEach(clearTimeout); revealTimers = [];
  const R = s.lastResult!, played = R.points.map((_, p) => p).filter(p => s.hands[p].length);
  const W = s.winners, meOut = R.eliminated.includes(ME) && !W?.includes(ME);
  const title = W ? (W.length > 1 ? 'Empate! Vitória dividida' : W[0] === ME ? 'Você venceu!' : `${NAMES[W[0]]} venceu!`)
    : meOut ? 'Você foi eliminado' : `Fim da rodada ${s.round}`;
  const rows = played.slice().sort((a, b) => R.totals[a] - R.totals[b]).map(p => {
    const won = !!W?.includes(p), out = R.eliminated.includes(p) && !won;
    return `<tr class="${out ? 'out' : ''}"><td>${nm(p)}${p === R.knocker ? ' <em class="tag knock">bateu</em>' : ''}${won ? ' <em class="tag win">vencedor</em>' : ''}${out ? ' <em class="tag out">eliminado</em>' : ''}</td><td>+${R.points[p]}</td><td><b>${R.totals[p]}</b><span class="m"><i style="width:${Math.min(100, R.totals[p] / s.limit * 100)}%"></i></span></td></tr>`;
  }).join('');
  const over = !!W || meOut;
  ui.toast = '';
  ui.modal = `<div class="box endbox" role="dialog" aria-label="${title}"><h2>${title}</h2>${W && W.length > 1 ? `<p>${W.map(nm).join(' e ')} dividem a vitória.</p>` : ''}
    <table><thead><tr><th>Jogador</th><th>Rodada</th><th>Total</th></tr></thead><tbody>${rows}</tbody></table>
    <p class="small">Acima de ${s.limit} pontos acumulados, o jogador sai. Com ${s.limit} exatos, continua.</p>
    <div class="row">${over ? '<button class="btn ghost" data-a="setup">Mudar partida</button><button class="btn" data-a="again">Jogar de novo</button>' : '<button class="btn" data-a="next">Próxima rodada</button>'}</div></div>`;
  draw();
}

function clearRound() { revealTimers.forEach(clearTimeout); revealTimers = []; ui.revealAt = null; ui.sums = null; ui.roundWin = null; ui.modal = ''; ui.marks = {}; ui.wrong = {}; }

function nextRound() {
  clearRound();
  G.nextRound(s);
  startRound();
}

function again() {
  clearRound();
  s = G.newGame({ players: PLAYERS, limit: LIMIT });
  startRound();
}

/** Nova partida: jogadores à mesa, nível dos adversários e Normal ou Rápida. */
function setup() {
  const opt = (k: string, v: number, cur: number, t: string, sub = '') => `<button class="opt ${cur === v ? 'on' : ''}" data-a="set" data-v="${k}:${v}" aria-pressed="${cur === v}"><b>${t}</b>${sub ? `<small>${sub}</small>` : ''}</button>`;
  ui.modal = `<div class="box setup" role="dialog" aria-label="Nova partida"><h2>Nova partida</h2>
    <p class="lbl">Jogadores à mesa (você + adversários)</p><div class="opts nums">${[2, 3, 4, 5, 6].map(n => opt('n', n, PLAYERS, String(n))).join('')}</div>
    <p class="lbl">Adversários</p><div class="opts three">${opt('lvl', 0, LV, 'Aprendiz', 'esquece cartas e arrisca pouco')}${opt('lvl', 1, LV, 'Taverneiro', 'lembra e corta com segurança')}${opt('lvl', 2, LV, 'Trapaceiro', 'lembra de tudo e joga contra o líder')}</div>
    <p class="lbl">Partida</p><div class="opts two">${opt('lim', 50, LIMIT, 'Normal', 'até 50 pontos')}${opt('lim', 30, LIMIT, 'Rápida', 'até 30 pontos')}</div>
    <div class="row" style="margin-top:14px"><button class="btn" data-a="again" style="flex:1">Começar</button></div></div>`;
  draw();
}

function setOpt(v: string) {
  const [k, x] = v.split(':'), n = +x;
  if (k === 'n') { PLAYERS = n; store('nov_n', n); }
  else if (k === 'lvl') { LV = n as Level; store('nov_lvl', n); }
  else if (k === 'lim') { LIMIT = n; store('nov_lim', n); }
  setup();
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
  else if (a === 'knock') knock();
  else if (a === 'score') showScore();
  else if (a === 'next') nextRound();
  else if (a === 'setup') setup();
  else if (a === 'set') setOpt(b.dataset.v!);
  else if (a === 'reactmenu') { reactOpen = !reactOpen; draw(); }
  else if (a === 'react') react(+b.dataset.v!);
  else if (a === 'pick') {
    const [p, j] = b.dataset.v!.split(',').map(Number);
    if (pwDone) pick(b.dataset.v!);
    else if (s.phase === 'give') myGive(j);
    else if (canCut()) doCut(ME, p, j);
  }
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
setup();
// Só para os testes automáticos (endereço com ?teste): deixa consultar o estado.
if (new URLSearchParams(location.search).has('teste')) (window as unknown as { __nov: unknown }).__nov = { get s() { return s; } };
