/**
 * O jogo: liga o motor de regras (engine), os adversários (ai) e o desenho da mesa (ui).
 * Etapas 3 a 5: turno, poderes, corte e penalidades.
 * Espiar a fileira de baixo, comprar do monte, trocar ou descartar, os poderes
 * da Dama, do Valete e do Rei, e a janela de corte com entrega e penalidade.
 * Etapa 6: bater, revelação, pontos, eliminação, vencedor, partida normal (50) e rápida (30).
 * Etapa 7: adversários em três níveis (Aprendiz, Taverneiro, Trapaceiro), de 1 a 5, e reações.
 * Etapa 8: capa, sons e música, tutorial, Regras, configurações e histórico.
 * Personagens: retratos em vitral na mesa, cacos, conquistas, Perfil, Montador e Oficina do Vidraceiro.
 */
import './ui/game.css';
import * as G from './engine/game';
import { label, points, rankOf, SUITS, RANKS } from './engine/cards';
import { renderTable, type TableView } from './ui/table';
import { BACK, face } from './ui/cards';
import { fly, preload, swapFly } from './ui/fly';
import { sfx, SND, saveSnd, ambient, unlockOnFirstTouch, SONG_NAMES, type Song } from './ui/sound';
import { portraitImage, onPortraitReady, shatter } from './ui/portraits';
import { prof, saveProfile, addCacos, grant, preset, buy, isUnlocked, ACHIEVEMENTS } from './profile';
import { CLOTHES as V_CLOTHES, portrait as portraitSvgRaw } from './ui/vitral';
const portraitSvg = (c: object, ex: string) => portraitSvgRaw(c, { ex });
import { M, O, perfilHtml, montadorHtml, oficinaHtml, randomUnlocked, whereFrom } from './ui/screens';
import { LEVEL_NAMES, type Level, chooseSwap, wantsKnock, chooseLook, choosePowerSwap, chooseCut, chooseGive, forgetAfterSwap } from './ai/bots';

const app = document.getElementById('app')!;
app.className = 'game';
app.innerHTML = '<div id="table" style="position:absolute;inset:0"></div>';
const table = document.getElementById('table')!;

const ME = 0;
const NAMES = ['Você', 'Ana', 'Bruno', 'Caio', 'Duda', 'Edu'];
const FIG: Record<string, string> = { Q: 'da Dama', J: 'do Valete', K: 'do Rei' };
const FIGN: Record<string, string> = { Q: 'a Dama', J: 'o Valete', K: 'o Rei' };
const pick1 = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

/** Trocar de partida (menu, tutorial, jogar de novo) encerra tudo o que estava em andamento:
 *  esperas e animações da partida anterior viram "partida encerrada" e param ali. */
const STALE = Symbol('partida encerrada');
let gen = 0;
const guard = <T,>(p: Promise<T>): Promise<T> => { const g = gen; return p.then(v => { if (g !== gen) throw STALE; return v; }); };
/** Relógio do jogo: para quando o jogo pausa (Regras, ⚙ ou ☰ abertos, ou o app em segundo plano). */
let paused = false, clock = 0, lastTick = performance.now(), timerId = 0;
const timers = new Map<number, { due: number; fn: () => void }>();
const later = (fn: () => void, ms: number) => { const id = ++timerId; timers.set(id, { due: clock + ms, fn }); return id; };
const cancel = (id: number) => { timers.delete(id); };
setInterval(() => {
  const now = performance.now();
  if (!paused) {
    clock += now - lastTick;
    for (const [id, t] of [...timers]) if (t.due <= clock && timers.delete(id)) t.fn();
  }
  lastTick = now;
}, 50);
const wait = (ms: number) => guard(new Promise<void>(r => later(r, ms)));
/** Esperas dos adversários: mais curtas no ritmo rápido. */
const botWait = (ms: number) => wait(ms * (FAST ? 0.5 : 1));
window.addEventListener('unhandledrejection', e => { if (e.reason === STALE) e.preventDefault(); });

/** Escolhas da nova partida, guardadas no aparelho. */
let LIMIT = 50, PLAYERS = 4, LV: Level = 1, CUT_MS = 4000, FAST = false, VIB = true;
try {
  FAST = localStorage.getItem('nov_fast') === '1';
  VIB = localStorage.getItem('nov_vib') !== '0';
  CUT_MS = [2, 3, 4, 5].includes(+(localStorage.getItem('nov_cut') || 4)) ? +(localStorage.getItem('nov_cut') || 4) * 1000 : 4000;
  LIMIT = localStorage.getItem('nov_lim') === '30' ? 30 : 50;
  PLAYERS = Math.max(2, Math.min(6, +(localStorage.getItem('nov_n') || 4)));
  LV = Math.max(0, Math.min(2, +(localStorage.getItem('nov_lvl') ?? 1))) as Level;
} catch { /* sem armazenamento */ }
const store = (k: string, v: number) => { try { localStorage.setItem(k, String(v)); } catch { /* ok */ } };
const levelOf = (p: number): Level | null => (p === ME ? null : LV);
const savedLV = (): Level => { try { return Math.max(0, Math.min(2, +(localStorage.getItem('nov_lvl') ?? 1))) as Level; } catch { return 1; } };

/* ---------- desafio do dia: mesmas cartas para todos, uma rodada, uma tentativa ---------- */
/** Desligado por enquanto (decisão de 03/12/2026): o código fica pronto para voltar. */
const DAILY_ON = false;
/** Sorteio repetível a partir de um número (mesmo dia = mesmos sorteios). */
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const hash = (t: string) => { let h = 2166136261; for (const ch of t) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
/** Número do desafio: #1 em 03/12/2026. */
const dayNumber = (iso: string) => { const [y, m, d] = iso.split('-').map(Number); return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(2026, 11, 3)) / 86400000) + 1; };
type DailyRec = { date: string; n: number; done: boolean; pts?: number; place?: number; of?: number; knock?: 'certo' | 'errado' | null; cuts?: number; cards?: string };
const loadDaily = (): DailyRec | null => { try { const d = JSON.parse(localStorage.getItem('nov_daily') || 'null'); return d && d.date === today() ? d : null; } catch { return null; } };
const storeDaily = (d: DailyRec) => { try { localStorage.setItem('nov_daily', JSON.stringify(d)); } catch { /* ok */ } };
let daily: null | { date: string; n: number } = null;
let deckRng: (() => number) | undefined, botRng: () => number = Math.random;
/** Sorteios dos adversários: repetíveis no desafio do dia. */
const rnd = () => botRng();
let s = G.newGame({ players: PLAYERS, limit: LIMIT });
/** Estado só da tela: o que está aceso, aberto ou animando. */
const freshUi = () => ({
  step: 'peek' as 'peek' | 'peeking' | 'play', toast: '', busy: false, arriving: false, anim: {} as TableView['anim'],
  sel: null as string | null, view: null as TableView['view'], marks: {} as Record<string, number>, looked: {} as Record<string, number>,
  cutUntil: 0, cutOk: 0, wrong: {} as Record<string, number>,
  revealAt: null as Record<string, number> | null, sums: null as TableView['sums'], roundWin: null as number[] | null,
  modal: '', back: '' as string, cover: false, pausing: false, recorded: false,
  sheen: {} as Record<number, number>, face: {} as Record<number, { ex: string; until: number }>,
  winFx: [] as number[], broken: [] as number[], fxDone: false, earned: '',
  screen: '' as '' | 'perfil' | 'montador' | 'oficina',
});
let ui = freshUi();
/** Rachaduras do vitral de cada jogador (erros de corte), até 10; zeram na partida seguinte. */
let CRACKS: number[] = [];
/* ---------- retratos ---------- */
const charCache: Record<string, ReturnType<typeof preset>> = {};
const charOf = (p: number) => (p === ME ? prof.me : (charCache[NAMES[p]] ||= preset(NAMES[p])));
/** Expressão do momento: feliz na vitória, confiante quem bateu, e as reações curtas do jogo. */
function exprOf(p: number) {
  if (ui.winFx.includes(p) || ui.roundWin?.includes(p)) return 'feliz';
  const f = ui.face[p];
  if (f && f.until > Date.now()) return f.ex;
  if (s.knocker === p && s.phase !== 'roundEnd' && s.phase !== 'matchEnd') return 'confiante';
  return 'neutro';
}
const setFace = (p: number, ex: string, ms = 1800) => { ui.face[p] = { ex, until: Date.now() + ms }; setTimeout(() => { if (!ui.busy) draw(); }, ms + 50); };
/** Imagem do retrato; enquanto a expressão nova pinta, mostra a neutra. */
const portraitOf = (p: number) => portraitImage(charOf(p), exprOf(p)) ?? portraitImage(charOf(p), 'neutro');
// Retrato pronto: redesenha só a mesa (a capa e as telas não usam essas imagens; redesenhá-las reiniciaria as animações).
onPortraitReady(() => { if (!ui.busy && !ui.cover && !ui.screen) draw(); });
/** Histórico (☰): o que aconteceu, mais recente primeiro. */
let LOG: string[] = [], logOpen = false;
/** Pausa: Regras, ⚙ ou ☰ abertos, ou o app em segundo plano. */
/** Celular em pé: o jogo fica pausado até girar (é jogado de lado). */
const portraitPhone = matchMedia('(orientation: portrait) and (max-width: 600px) and (hover: none) and (pointer: coarse)');
function setPause() {
  const p = document.hidden || ui.pausing || logOpen || portraitPhone.matches;
  if (p !== paused) { paused = p; if (!ui.busy) draw(); }
}
document.addEventListener('visibilitychange', setPause);
portraitPhone.addEventListener('change', setPause);
/* No Android, no primeiro toque o jogo entra em tela cheia e trava deitado (no iPhone o navegador não permite: fica o aviso). */
const isPhone = matchMedia('(hover: none) and (pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600;
if (isPhone) document.addEventListener('pointerdown', async () => {
  try {
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    const so = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> };
    await so.lock?.('landscape');
  } catch { /* navegador não deixa: o aviso de girar cuida disso */ }
}, { once: true });

/** Vibração curta no celular (se o aparelho tiver e estiver ligada nas ⚙). */
const CAN_VIB = 'vibrate' in navigator;
const buzz = (pat: number | number[]) => { if (VIB && CAN_VIB) try { navigator.vibrate(pat); } catch { /* ok */ } };

/** Partida guardada no aparelho para continuar depois de fechar o jogo. */
const SAVE = 'nov_save';
type Saved = { v: 1; s: G.GameState; LV: Level; step: 'peek' | 'play'; LOG: string[]; daily?: { date: string; n: number } | null; cracks?: number[] };
function save() {
  if (tut) return;
  try { localStorage.setItem(SAVE, JSON.stringify({ v: 1, s, LV, step: ui.step === 'play' ? 'play' : 'peek', LOG: LOG.slice(0, 20), daily, cracks: CRACKS } satisfies Saved)); } catch { /* ok */ }
}
function loadSave(): Saved | null {
  try { const d = JSON.parse(localStorage.getItem(SAVE) || 'null'); if (d?.v === 1 && d.s && d.s.phase !== 'matchEnd') return d; } catch { /* ok */ }
  return null;
}
const clearSave = () => { try { localStorage.removeItem(SAVE); } catch { /* ok */ } };

/** Contagem da rodada (para o resumo) e estatísticas guardadas para um perfil futuro. */
let RS = { cutsOk: [] as number[], cutsBad: [] as number[] };
type Stats = { matches: number; wins: number; byLevel: Record<string, { played: number; won: number }>; rounds: number; roundsWon: number; bestRound: number | null; cutsOk: number; cutsBad: number; knocks: number; knocksRight: number };
function loadStats(): Stats {
  const z: Stats = { matches: 0, wins: 0, byLevel: {}, rounds: 0, roundsWon: 0, bestRound: null, cutsOk: 0, cutsBad: 0, knocks: 0, knocksRight: 0 };
  try { return { ...z, ...JSON.parse(localStorage.getItem('nov_stats') || '{}') }; } catch { return z; }
}

/** Tutorial em andamento: texto, o que destacar e qual ação ele espera. */
let tut: null | { text: string; hl: string; expect: ((a: string, v?: string) => boolean) | null; next: boolean; done?: boolean; auto: boolean; waiter?: (() => void) | null } = null;
/** Balões de reação sobre os nomes. */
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
  // As telas de personagem guardam a rolagem: escolher uma peça não volta para o topo.
  const scrolled = table.querySelector('.screen')?.scrollTop ?? 0, scrWas = ui.screen;
  const holding = myTurn() && s.phase === 'holding';
  renderTable(table, s, {
    names: NAMES, levels: NAMES.map((_, p) => (p === ME ? '' : LEVEL_NAMES[LV])), me: ME,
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
    revealAt: ui.revealAt, sums: ui.sums, roundWin: ui.roundWin, modal: ui.modal, raw: ui.screen ? screenHtml() : ui.cover ? coverHtml() : '',
    portraits: s.hands.map((_, p) => portraitOf(p)), cracks: CRACKS, sheen: active(ui.sheen as Record<string, number>).map(Number), winFx: ui.winFx, broken: ui.broken,
    log: logOpen ? LOG : null, roundLabel: daily ? `Desafio #${daily.n}` : undefined, tut: tut ? { text: tut.text, next: tut.next, done: tut.done } : null,
    bater: canKnockMe(),
    cut: s.phase === 'cut' && ui.cutUntil ? {
      left: Math.max(0, ui.cutUntil - clock), total: CUT_MS, ok: ui.cutOk > Date.now(), paused,
      hint: s.blocked.includes(ME) ? 'Você errou: espere a próxima' : s.knocker === ME ? '' : 'Toque numa carta igual para cortar',
    } : null,
  });
  ui.anim = {};
  if (scrolled && scrWas === ui.screen) { const sc = table.querySelector('.screen'); if (sc) sc.scrollTop = scrolled; }
  if (tut?.hl) {
    const e = table.querySelector(tut.hl), box = table.querySelector<HTMLElement>('.tutbox');
    if (e) {
      e.classList.add('tuthl');
      // No celular a caixa do tutorial sobe quando o que tocar está na metade de baixo.
      const r = e.getBoundingClientRect();
      if (box && mob() && r.top + r.height / 2 > app.clientHeight * 0.5) { box.style.bottom = 'auto'; box.style.top = '56px'; }
    }
  }
}

/** Mensagens que entram no histórico: acontecimentos, não pedidos nem avisos. */
const NOT_LOG = /^(Vez de|Sua vez|Memorize|Espie|Poder |Se quiser|Agora toque|Trocando|Cartas na mesa|Siga a dica|Só dá|Ninguém pode|Alguém já|Descarte ou|A troca é)|<button|\.\.\.$/;
/** Acontecimento: vai só para o histórico (☰), sem mensagem na tela. */
function note(t: string) { if (LOG[0] !== t) { LOG.unshift(t); if (LOG.length > 40) LOG.pop(); } }
function say(t: string, ms = 0) {
  if (!NOT_LOG.test(t) && LOG[0] !== t) { LOG.unshift(t); if (LOG.length > 40) LOG.pop(); }
  clearTimeout(toastTimer);
  ui.toast = t; draw();
  if (ms) toastTimer = window.setTimeout(() => { if (ui.toast === t) { ui.toast = ''; if (!ui.busy) draw(); } }, ms);
}

const el = (q: string) => table.querySelector(q);
const deckEl = () => el('.deck .c:last-child')!;
const discEl = () => el('.stack.disc .c')!;
const slotEl = (p: number, j: number) => el(`[data-pos="${p},${j}"]`)!;

/* ---------- começo da rodada: espiar ---------- */
/** Retratos da mesa: os neutros primeiro, depois as expressões (só quando há partida, nunca na capa). */
const paintTable = () => ['neutro', 'feliz', 'surpreso', 'confiante'].forEach(ex => s.hands.forEach((_, p) => portraitImage(charOf(p), ex)));
function startRound() {
  paintTable();
  ui.step = 'peek';
  RS = { cutsOk: [], cutsBad: [] };
  save();
  if (LOG[0] !== `— Rodada ${s.round} —`) LOG.unshift(`— Rodada ${s.round} —`);
  say('Espie a sua fileira de baixo. <button class="btn" data-a="peek" style="margin-left:8px">Espiar</button>');
}

async function peek() {
  if (ui.step !== 'peek') return;
  ui.step = 'peeking';
  sfx('flip');
  say('Memorize! As cartas viram em 3 segundos.');
  await wait(3000);
  ui.step = 'play';
  ui.toast = '';
  startTurn();
}

/* ---------- vez de cada um ---------- */
function startTurn() {
  if (s.phase === 'roundEnd' || s.phase === 'matchEnd') return reveal();
  save();
  if (s.turn === ME) { sfx('turn'); buzz(25); say('Sua vez: toque no <b>monte</b> para comprar.'); }
  else { ui.toast = ''; draw(); botTurn(s.turn); }
}

async function botTurn(p: number) {
  await botWait(900);
  if (!tut && G.canKnockNow(s) && wantsKnock(s, p, LV)) {
    G.knock(s, p); sfx('knock');
    note(`<b>${NAMES[p]}</b> bateu! Última volta.`); draw();
    buzz(80);
    await botWait(1600);
    return startTurn();
  }
  G.draw(s, p, deckRng);
  if (s.phase !== 'holding') return startTurn(); // monte e descarte esgotados
  sfx('draw');
  const held = s.held!, slot = tut ? null : chooseSwap(s, p, LV, rnd);
  ui.busy = true;
  if (slot !== null) {
    const old = s.hands[p][slot]!.id;
    await guard(fly(app, { from: deckEl(), to: slotEl(p, slot), src: BACK }));
    await guard(fly(app, { from: slotEl(p, slot), to: discEl(), src: BACK, flipTo: face(old) }));
    G.swapHeld(s, p, slot);
    sfx('slam');
  } else {
    await guard(fly(app, { from: deckEl(), to: discEl(), src: BACK, flipTo: face(held) }));
    G.discardHeld(s, p);
    sfx('slam');
  }
  ui.busy = false;
  await afterDiscard(p);
}

async function myDraw() {
  if (!myTurn() || s.phase !== 'turn' || ui.busy) return;
  G.draw(s, ME, deckRng);
  if ((s.phase as G.Phase) !== 'holding') return startTurn();
  ui.busy = true; ui.toast = ''; ui.arriving = true; sfx('draw');
  draw();
  const h = el('.held .c') as HTMLElement | null;
  if (h) { h.style.visibility = 'hidden'; await guard(fly(app, { from: deckEl(), to: h, src: BACK, flipTo: face(s.held!), rotEnd: -6, reveal: true, ms: 720 })); }
  ui.arriving = false;
  ui.busy = false;
  draw();
}

async function myDiscard() {
  if (!myTurn() || s.phase !== 'holding' || ui.busy) return;
  const h = el('.held .c') as HTMLElement;
  ui.busy = true; h.style.visibility = 'hidden';
  await guard(fly(app, { from: h, to: discEl(), src: face(s.held!) }));
  G.discardHeld(s, ME);
  sfx('slam');
  ui.busy = false;
  await afterDiscard(ME);
}

async function mySwap(j: number) {
  if (!myTurn() || s.phase !== 'holding' || ui.busy || !s.hands[ME][j]) return;
  const h = el('.held .c') as HTMLElement, slot = slotEl(ME, j) as HTMLElement, old = s.hands[ME][j]!.id;
  ui.busy = true; h.style.visibility = 'hidden'; slot.style.visibility = 'hidden';
  await guard(Promise.all([
    fly(app, { from: h, to: slot, src: face(s.held!), flipTo: BACK }),
    fly(app, { from: slot, to: discEl(), src: BACK, flipTo: face(old) }),
  ]));
  G.swapHeld(s, ME, j);
  sfx('slam');
  ui.busy = false;
  await afterDiscard(ME);
}

/** Depois do descarte: poder da figura (se houver) e, então, a janela de corte. */
async function afterDiscard(p: number) {
  const t = G.top(s)!;
  if (p !== ME) { note(`<b>${NAMES[p]}</b> descartou ${label(t)}.`); draw(); }
  else { ui.toast = ''; draw(); }
  if (s.phase === 'power') {
    setTimeout(() => sfx('power'), 250);
    if (p === ME) await myPower();
    else { await botWait(700); await botPower(p); }
  }
  openWindow();
}

/* ---------- janela de corte ---------- */
function stopCut() { cancel(cutTimer); botTimers.forEach(cancel); botTimers = []; }

/** Abre (ou reabre, depois de um corte certo) com o tempo cheio. */
function openWindow() {
  stopCut();
  ui.cutUntil = clock + CUT_MS;
  // No tutorial a janela espera você (ou fecha sozinha depressa quando não há nada a ensinar).
  if (tut) { if (tut.auto) cutTimer = later(closeWindow, 1500); }
  else { cutTimer = later(closeWindow, CUT_MS); scheduleBots(); }
  draw();
}

function closeWindow() {
  if (ui.busy || s.phase === 'give') { cutTimer = later(closeWindow, 250); return; }
  stopCut();
  ui.cutUntil = 0;
  G.closeCutWindow(s);
  startTurn();
}

async function doCut(who: number, p: number, j: number) {
  if (s.phase !== 'cut' || ui.busy || !s.hands[p][j]) return;
  const el0 = slotEl(p, j) as HTMLElement, before = s.hands[who].length, k = `${p},${j}`;
  const r = G.cut(s, who, p, j, deckRng);
  if (!r.ok) { if (who === ME) say(r.error, 2200); return; }
  const card = label(r.card!), whose = p === who ? '' : ` a carta ${p === ME ? '<b>sua</b>' : 'de ' + NAMES[p]}:`;
  if (r.hit) {
    stopCut(); ui.busy = true;
    el0.style.visibility = 'hidden';
    await guard(fly(app, { from: el0, to: discEl(), src: BACK, flipTo: face(r.card!) }));
    ui.busy = false; ui.cutOk = Date.now() + 1400; sfx('cut'); setTimeout(() => sfx('glass'), 120);
    ui.sheen[who] = Date.now() + 1000; setFace(who, 'feliz');
    RS.cutsOk[who] = (RS.cutsOk[who] || 0) + 1;
    if (who === ME || p === ME) buzz(40);
    if ((s.phase as G.Phase) === 'give') {
      if (who === ME) { say(`Acertou! Escolha uma carta sua para entregar a <b>${NAMES[p]}</b>.`); return; }
      note(`<b>${NAMES[who]}</b> cortou${whose} ${card}.`); draw();
      await botWait(500);
      await botGive(who);
      note(`<b>${NAMES[who]}</b> cortou${whose} ${card} e entregou uma carta no lugar.`); draw();
    } else {
      note(who === ME ? `Corte! Você descartou ${card}.` : `<b>${NAMES[who]}</b> cortou com ${card}.`); draw();
    }
    return openWindow();
  }
  // Errou: a carta aparece para todos, volta virada, e quem errou leva uma de penalidade.
  ui.wrong[k] = Date.now() + 1600; sfx('wrong');
  CRACKS[who] = Math.min(10, (CRACKS[who] || 0) + 1); setFace(who, 'surpreso');
  RS.cutsBad[who] = (RS.cutsBad[who] || 0) + 1;
  if (who === ME) buzz([70, 50, 70]);
  setTimeout(() => { if (!ui.busy) draw(); }, 1650);
  note(who === ME ? `Errou! Era ${card}. Você leva uma carta de penalidade.` : `<b>${NAMES[who]}</b> errou o corte com ${card} e levou uma de lembrança.`); draw();
  const pen = s.hands[who].length > before ? s.hands[who].length - 1 : -1;
  if (pen >= 0) {
    const pe = slotEl(who, pen) as HTMLElement;
    ui.busy = true; pe.style.visibility = 'hidden';
    await guard(fly(app, { from: deckEl(), to: pe, src: BACK }));
    ui.busy = false; draw();
  }
}

/** Entrega obrigatória depois de cortar a carta de outro jogador. */
async function give(who: number, j: number) {
  const g = s.give!;
  const from = slotEl(who, j) as HTMLElement, to = slotEl(g.target, g.slot) as HTMLElement;
  ui.busy = true; from.style.visibility = 'hidden';
  await guard(fly(app, { from, to, src: BACK }));
  G.giveCard(s, who, j);
  ui.busy = false;
}

async function myGive(j: number) {
  if (s.phase !== 'give' || s.give?.cutter !== ME || ui.busy || !s.hands[ME][j]) return;
  const t = s.give.target;
  await give(ME, j);
  note(`Você entregou uma carta a <b>${NAMES[t]}</b>.`); ui.toast = ''; draw();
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
    const tgt = chooseCut(s, p, LV, rnd);
    if (tgt) botTimers.push(later(() => tryBotCut(p, tgt, r), (900 + Math.random() * CUT_MS * 0.6) * (FAST ? 0.7 : 1)));
  });
}

function tryBotCut(p: number, [q, j]: [number, number], r: string) {
  if (s.phase !== 'cut' || !G.top(s) || rankOf(G.top(s)!) !== r || !s.hands[q][j] || s.blocked.includes(p)) return;
  if (ui.busy) { botTimers.push(later(() => tryBotCut(p, [q, j], r), 300)); return; }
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
  cancel(viewTimer);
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
    ui.view = { id: r.card!, title: p === ME ? 'Sua carta' : `Carta de ${NAMES[p]}` }; sfx('flip');
    ui.toast = ''; draw();
    await guard(new Promise<void>(res => { viewDone = res; viewTimer = later(closeView, 4000); }));
    if (s.phase !== 'power') return endMyPower(); // Dama: só olhar
    return say(powerPrompt());
  }
  // Troca (Valete e Rei): duas cartas de jogadores diferentes.
  if (!ui.sel) { ui.sel = k; return say(powerPrompt()); }
  if (ui.sel === k) { ui.sel = null; return say(powerPrompt()); }
  const [a, i] = ui.sel.split(',').map(Number);
  if (a === p) return say(powerPrompt('A troca é entre cartas de jogadores diferentes. '));
  ui.sel = null; ui.busy = true; say('Trocando as cartas...');
  await guard(swapFly(app, slotEl(a, i) as HTMLElement, slotEl(p, j) as HTMLElement));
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
  ui.toast = ''; draw();
  while (s.phase === 'power' && s.power!.step === 'look') {
    const t = chooseLook(s, p, LV, rnd);
    if (!t) { G.powerSkip(s, p); break; }
    G.powerLook(s, p, t[0], t[1]);
    seen.push(t);
    ui.looked[t.join(',')] = Date.now() + 900; draw();
    await botWait(900);
  }
  const n = seen.length, ownOnly = seen.every(([q]) => q === p);
  let msg = `<b>${NAMES[p]}</b> usou ${fig}: ${n ? `olhou ${n > 1 ? 'duas cartas' : 'uma carta'}${ownOnly ? (n > 1 ? ' próprias' : ' própria') : ''}` : 'não olhou nada'}`;
  if (s.phase === 'power' && s.power!.step === 'swap') {
    const sw = choosePowerSwap(s, p, LV, rnd);
    if (sw) {
      const { a: [, hi], b: [q, j] } = sw, other = q === ME ? '<b>sua</b>' : 'de ' + NAMES[q];
      ui.busy = true;
      await guard(swapFly(app, slotEl(p, hi) as HTMLElement, slotEl(q, j) as HTMLElement));
      G.powerSwap(s, p, [p, hi], [q, j]);
      forgetAfterSwap(s, [[p, hi], [q, j]], levelOf);
      markSwap(`${p},${hi}`, `${q},${j}`);
      ui.busy = false;
      msg += ` e trocou uma carta própria com uma ${other}`;
      if (q === ME) { buzz(50); setFace(ME, 'surpreso'); }
    } else G.powerSkip(s, p);
  }
  note(msg + '.'); draw();
  await botWait(1500);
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
  G.knock(s, ME); sfx('knock');
  note('Você bateu! Os outros jogam uma última vez.'); ui.toast = ''; draw();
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
  ui.revealAt = at; ui.sums = sums; sfx('reveal');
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
  sfx('flip');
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
  if (daily) return finishDaily();
  revealTimers.forEach(clearTimeout); revealTimers = [];
  const R = s.lastResult!, played = R.points.map((_, p) => p).filter(p => s.hands[p].length);
  if (!ui.fxDone && (R.eliminated.length || s.winners)) { glassFx(R.eliminated, s.winners || []); return; }
  const W = s.winners, meOut = R.eliminated.includes(ME) && !W?.includes(ME);
  const title = W ? (W.length > 1 ? 'Empate! Vitória dividida' : W[0] === ME ? 'Você venceu!' : `${NAMES[W[0]]} venceu!`)
    : meOut ? 'Você foi eliminado' : `Fim da rodada ${s.round}`;
  const rows = played.slice().sort((a, b) => R.totals[a] - R.totals[b]).map(p => {
    const won = !!W?.includes(p), out = R.eliminated.includes(p) && !won;
    return `<tr class="${out ? 'out' : ''}"><td>${nm(p)}${p === R.knocker ? ' <em class="tag knock">bateu</em>' : ''}${won ? ' <em class="tag win">vencedor</em>' : ''}${out ? ' <em class="tag out">eliminado</em>' : ''}</td><td>+${R.points[p]}</td><td><b>${R.totals[p]}</b><span class="m"><i style="width:${Math.min(100, R.totals[p] / s.limit * 100)}%"></i></span></td></tr>`;
  }).join('');
  const over = !!W || meOut;
  if (!ui.recorded) { ui.recorded = true; ui.earned = record(R, played, over); }
  if (over) clearSave(); else save();
  if (meOut) buzz([100, 60, 100]);
  const recap = summary(R, played).map(t => `<p class="recap">${t}</p>`).join('');
  sfx(W ? (W.includes(ME) ? 'fanfare' : 'out') : meOut || R.eliminated.length ? 'out' : 'fanfare');
  ui.toast = '';
  ui.modal = `<div class="box endbox" role="dialog" aria-label="${title}"><h2>${title}</h2>${W && W.length > 1 ? `<p>${W.map(nm).join(' e ')} dividem a vitória.</p>` : ''}${recap}${ui.earned}
    <table><thead><tr><th>Jogador</th><th>Rodada</th><th>Total</th></tr></thead><tbody>${rows}</tbody></table>
    <p class="small">Acima de ${s.limit} pontos acumulados, o jogador sai. Com ${s.limit} exatos, continua.</p>
    <div class="row">${tut ? '' : over ? '<button class="btn ghost" data-a="menu">Menu inicial</button><button class="btn ghost" data-a="setup">Mudar partida</button><button class="btn" data-a="again">Jogar de novo</button>' : '<button class="btn" data-a="next">Próxima rodada</button>'}</div></div>`;
  draw();
}

const nmIn = (p: number) => (p === ME ? 'você' : NAMES[p]);
const pl = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

/** Resumo curto da rodada: no máximo duas frases (a batida e um destaque de corte). */
function summary(R: NonNullable<G.GameState['lastResult']>, played: number[]): string[] {
  const out: string[] = [], pts = R.points, min = Math.min(...played.map(p => pts[p]));
  const k = R.knocker;
  if (k !== null) {
    const best = played.filter(p => pts[p] === min);
    if (s.hands[k].every(c => !c)) out.push(`${nm(k)} ficou sem cartas e bateu.`);
    else if (best.includes(k)) out.push(`${nm(k)} bateu com ${pl(pts[k], 'ponto', 'pontos')} e acertou: era a menor soma.`);
    else out.push(`${nm(k)} bateu com ${pl(pts[k], 'ponto', 'pontos')}, mas ${nmIn(best[0])} tinha ${min}.`);
  }
  const top = (a: number[]) => played.reduce((b, p) => ((a[p] || 0) > (a[b] || 0) ? p : b), played[0]);
  const c = top(RS.cutsOk), b = top(RS.cutsBad);
  if ((RS.cutsOk[c] || 0) >= 2) out.push(`Corte da rodada: ${nmIn(c)}, ${pl(RS.cutsOk[c], 'corte certo', 'cortes certos')}.`);
  else if ((RS.cutsBad[b] || 0) >= 1) out.push(`Tropeço: ${nmIn(b)} errou ${pl(RS.cutsBad[b], 'corte', 'cortes')}.`);
  return out;
}

/** Guarda as estatísticas (para um perfil futuro); o tutorial não conta. */
/** Antes do quadro: o vitral de quem saiu se quebra e a janela de quem venceu fica dourada. */
function glassFx(out: number[], win: number[]) {
  ui.fxDone = true;
  const rects = out.map(p => [p, table.querySelector(`.por[data-p="${p}"]`)?.getBoundingClientRect()] as const);
  ui.winFx = win; ui.broken = out.filter(p => !win.includes(p));
  draw();
  rects.forEach(([p, r]) => { const url = portraitImage(charOf(p), 'surpreso') ?? portraitImage(charOf(p), 'neutro'); if (r && url && ui.broken.includes(p)) shatter(app, r, url); });
  if (ui.broken.length) sfx('shatter');
  revealTimers.push(window.setTimeout(showScore, ui.broken.length ? 1900 : 1500));
}

/** Guarda as estatísticas e paga os cacos da rodada (e da partida). Devolve a linha de cacos para o quadro. */
function record(R: NonNullable<G.GameState['lastResult']>, played: number[], over: boolean): string {
  if (tut || !played.includes(ME)) return '';
  const st = loadStats(), pts = R.points, min = Math.min(...played.map(p => pts[p]));
  st.rounds++;
  if (pts[ME] === min) st.roundsWon++;
  st.bestRound = st.bestRound === null ? pts[ME] : Math.min(st.bestRound, pts[ME]);
  st.cutsOk += RS.cutsOk[ME] || 0; st.cutsBad += RS.cutsBad[ME] || 0;
  if (R.knocker === ME) { st.knocks++; if (pts[ME] === min) st.knocksRight++; }
  if (over) {
    const lv = (st.byLevel[LV] ||= { played: 0, won: 0 });
    st.matches++; lv.played++;
    if (s.winners?.includes(ME)) { st.wins++; lv.won++; }
  }
  try { localStorage.setItem('nov_stats', JSON.stringify(st)); } catch { /* ok */ }
  /* cacos (PERSONAGENS.md §4): rodada, menor soma, cortes certos, batida certa, vitória */
  let c = 1;
  if (pts[ME] === min) c += 3;
  c += Math.min(3, RS.cutsOk[ME] || 0);
  if (R.knocker === ME && pts[ME] === min) c += 4;
  if (over && s.winners?.includes(ME)) {
    let w = [12, 20, 30][LV];
    if (s.limit === 30) w = Math.floor(w / 2);
    c += w;
    if (prof.winDay !== today()) { prof.winDay = today(); c += 10; }
  }
  addCacos(c);
  /* conquistas */
  const got: string[] = [];
  const check = (id: string, ok: boolean) => { if (ok && grant(id)) got.push(ACHIEVEMENTS.find(a => a.id === id)!.name); };
  check('ouro', pts[ME] === 0);
  check('cadeia', (RS.cutsOk[ME] || 0) >= 3);
  check('batida', st.knocksRight >= 10);
  check('mestre', (st.byLevel[2]?.won || 0) >= 5);
  check('fregues', st.matches >= 50);
  if (got.length) sfx('fanfare');
  return `<p class="earn"><b>+${c} cacos</b> · você tem ${prof.cacos}${got.length ? `<br>Novo medalhão: <b>${got.join(', ')}</b> (peça liberada no montador)` : ''}</p>`;
}

function clearRound() { revealTimers.forEach(clearTimeout); revealTimers = []; ui.revealAt = null; ui.sums = null; ui.roundWin = null; ui.modal = ''; ui.marks = {}; ui.wrong = {}; ui.winFx = []; ui.broken = []; ui.fxDone = false; ui.earned = ''; }

function nextRound() {
  clearRound(); ui.recorded = false;
  G.nextRound(s);
  startRound();
}

/** Encerra tudo o que estava em andamento e limpa a tela. */
function reset() {
  gen++;
  stopCut(); clearTimeout(toastTimer); cancel(viewTimer); timers.clear();
  revealTimers.forEach(clearTimeout); revealTimers = [];
  pwDone = null; viewDone = null; logOpen = false;
  ui = freshUi(); setPause();
  daily = null; deckRng = undefined; botRng = Math.random; LV = savedLV();
}

function again() {
  const keepTut = false;
  reset(); tut = keepTut ? tut : null; LOG = []; CRACKS = [];
  s = G.newGame({ players: PLAYERS, limit: LIMIT });
  startRound();
}

/** Nova partida: jogadores à mesa, nível dos adversários e Normal ou Rápida. */
function setup() {
  ui.cover = false;
  if (tut) { reset(); tut = null; }
  const opt = (k: string, v: number, cur: number, t: string, sub = '') => `<button class="opt ${cur === v ? 'on' : ''}" data-a="set" data-v="${k}:${v}" aria-pressed="${cur === v}"><b>${t}</b>${sub ? `<small>${sub}</small>` : ''}</button>`;
  ui.modal = `<div class="box setup" role="dialog" aria-label="Nova partida"><h2>Nova partida</h2>
    <p class="lbl">Jogadores à mesa (você + adversários)</p><div class="opts nums">${[2, 3, 4, 5, 6].map(n => opt('n', n, PLAYERS, String(n))).join('')}</div>
    <p class="lbl">Adversários</p><div class="opts three">${opt('lvl', 0, LV, 'Aprendiz', 'esquece cartas e arrisca pouco')}${opt('lvl', 1, LV, 'Taverneiro', 'lembra e corta com segurança')}${opt('lvl', 2, LV, 'Trapaceiro', 'lembra de tudo e joga contra o líder')}</div>
    <p class="lbl">Partida</p><div class="opts two">${opt('lim', 50, LIMIT, 'Normal', 'até 50 pontos')}${opt('lim', 30, LIMIT, 'Rápida', 'até 30 pontos')}</div>
    <div class="row" style="margin-top:14px"><button class="btn ghost" data-a="menu">Voltar</button><button class="btn" data-a="again" style="flex:1">Começar</button></div></div>`;
  draw();
}

function setOpt(v: string) {
  const [k, x] = v.split(':'), n = +x;
  if (k === 'n') { PLAYERS = n; store('nov_n', n); }
  else if (k === 'lvl') { LV = n as Level; store('nov_lvl', n); }
  else if (k === 'lim') { LIMIT = n; store('nov_lim', n); }
  setup();
}

/* ---------- capa ---------- */
const SND_ICON = (on: boolean) => on
  ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
  : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

/** A animação da capa espera o carregamento (fontes e primeiros quadros), para não engasgar no começo. */
let coverGo = false;
(document.fonts?.ready ?? Promise.resolve()).then(() => {
  // começa quando houver 8 quadros seguidos lisos (o carregamento acabou), ou no máximo em 2,5 s
  const t0 = performance.now(); let last = t0, calm = 0;
  const tick = (now: number) => {
    calm = now - last < 34 ? calm + 1 : 0; last = now;
    if (calm >= 8 || now - t0 > 2500) { coverGo = true; table.querySelector('.cover')?.classList.add('go'); return; }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
});
function coverHtml() {
  const W = app.clientWidth, H = app.clientHeight, m = W < 600, cw = Math.min(W * (m ? 0.2 : 0.11), H * 0.17);
  const emb = Array.from({ length: m ? 10 : 18 }, (_, k) => `<i style="left:${(k * 53) % 100}%;animation-delay:${-(k * 1.37) % 9}s;animation-duration:${7 + (k * 7) % 6}s;--dx:${((k * 29) % 40) - 20}px"></i>`).join('');
  const card = (k: number) => k === 0
    ? `<div class="c face" style="--w:${cw}px"><img alt="8 de copas" src="${face('H8')}"></div><span class="cvshine"></span>`
    : `<div class="c" style="--w:${cw}px"><img alt="" src="${BACK}"></div>`;
  return `<div class="cover ${coverGo ? 'go' : ''}"><div class="cvfire"></div><div class="cvlight"></div><div class="embers">${emb}</div>
    <button class="cvsound" data-a="snd" aria-label="${SND.on ? 'Desligar som' : 'Ligar som'}" aria-pressed="${SND.on}">${SND_ICON(SND.on)}</button>
    <h1 class="cvlogo"><span class="cvn">N</span><span class="cvrest">ovidade</span></h1>
    <div class="cvrule" aria-hidden="true"><i></i><span><b>♥</b><b class="blk">♠</b><b>♦</b></span><i></i></div>
    <div class="cvfan" style="--cw:${cw}px" aria-hidden="true">${[-2, -1, 0, 1, 2].map(k => `<div class="cvcard" style="--k:${k}">${card(k)}</div>`).join('')}</div>
    <div class="cvbtns">${loadSave() ? '<button class="cvb main" data-a="resume">Continuar</button><div class="cvrow"><button class="cvb" data-a="setup">Nova partida</button><button class="cvb" data-a="tutstart">Aprender</button><button class="cvb" data-a="cvopts">Opções</button></div>' : '<button class="cvb main" data-a="setup">Jogar</button><div class="cvrow"><button class="cvb" data-a="tutstart">Aprender</button><button class="cvb" data-a="cvopts">Opções</button></div>'}</div>
    <button class="cvb daily" data-a="perfil">Perfil · ${prof.cacos} cacos</button>
    ${DAILY_ON ? (() => { const r = loadDaily(), n = dayNumber(today()); return `<button class="cvb daily" data-a="daily">${r?.done ? `Desafio do dia #${n} ✓` : `Desafio do dia #${n}`}</button>`; })() : ''}
    <div class="cvfoot">2 a 6 jogadores</div></div>`;
}

function menu() {
  reset(); tut = null; LOG = []; CRACKS = [];
  s = G.newGame({ players: PLAYERS, limit: LIMIT });
  ui.cover = true; ui.toast = '';
  draw();
}

/** Começa o desafio de hoje (ou mostra o resultado, se já foi jogado). */
function startDaily() {
  const rec = loadDaily(), date = today(), n = dayNumber(date);
  if (rec?.done) return showDailyResult(rec);
  const sv = loadSave();
  if (rec && sv?.daily?.date === date) return resume();
  if (rec) { ui.modal = `<div class="box" role="dialog" aria-label="Desafio do dia"><h2>Desafio do dia #${n}</h2><p>Você começou o desafio de hoje e não terminou. Há uma tentativa por dia: volte amanhã para um novo desafio.</p><div class="row"><button class="btn" data-a="menu">Menu inicial</button></div></div>`; ui.cover = false; return draw(); }
  reset(); tut = null; LOG = [];
  daily = { date, n }; LV = 1;
  deckRng = seeded(hash('cartas' + date)); botRng = seeded(hash('rivais' + date));
  s = G.newGame({ players: 4, limit: 50, dealer: 3, rng: deckRng });
  storeDaily({ date, n, done: false });
  startRound();
  say(`<b>Desafio do dia #${n}</b>: uma rodada, as mesmas cartas para todos. Faça a menor soma! <button class="btn" data-a="peek" style="margin-left:8px">Espiar</button>`);
}

/** Cor de cada carta final, sem revelar qual é: 8 amarelo, baixa verde, média laranja, alta vermelha, vazio preto. */
const square = (c: G.Slot) => !c ? '⬛' : points(c.id) === 0 ? '🟨' : points(c.id) <= 4 ? '🟩' : points(c.id) <= 9 ? '🟧' : '🟥';

function finishDaily() {
  revealTimers.forEach(clearTimeout); revealTimers = [];
  const R = s.lastResult!, played = R.points.map((_, p) => p).filter(p => s.hands[p].length), pts = R.points;
  const place = 1 + played.filter(p => pts[p] < pts[ME]).length, min = Math.min(...played.map(p => pts[p]));
  const rec: DailyRec = {
    date: daily!.date, n: daily!.n, done: true, pts: pts[ME], place, of: played.length,
    knock: R.knocker === ME ? (pts[ME] === min ? 'certo' : 'errado') : null,
    cuts: RS.cutsOk[ME] || 0, cards: s.hands[ME].map(square).join(''),
  };
  storeDaily(rec); clearSave();
  sfx(place === 1 ? 'fanfare' : 'out');
  showDailyResult(rec);
}

const shareText = (r: DailyRec) => [
  `Novidade · Desafio #${r.n}`,
  `${['🥇', '🥈', '🥉'][r.place! - 1] ?? '🃏'} ${r.pts} ${r.pts === 1 ? 'ponto' : 'pontos'} · ${r.place}º de ${r.of}`,
  `${r.cards}${r.knock ? ` · ${r.knock === 'certo' ? '✅ bati certo' : '❌ bati errado'}` : ''}${r.cuts ? ` · ✂️ ${r.cuts}` : ''}`,
  'https://tenistos.github.io/Novidade/',
].join('\n');

function showDailyResult(r: DailyRec, copied = false) {
  ui.cover = false;
  ui.modal = `<div class="box endbox" role="dialog" aria-label="Desafio do dia"><h2>Desafio do dia #${r.n}</h2>
    <p class="dbig">${r.pts} ${r.pts === 1 ? 'ponto' : 'pontos'} · ${r.place}º lugar de ${r.of}</p>
    <p class="dsq" aria-label="Suas cartas finais, por cor">${r.cards}</p>
    <p>${r.knock === 'certo' ? 'Você bateu e acertou: era a menor soma.' : r.knock === 'errado' ? 'Você bateu, mas alguém tinha menos.' : 'Você não bateu nesta rodada.'}${r.cuts ? ` ${r.cuts === 1 ? 'Um corte certo.' : r.cuts + ' cortes certos.'}` : ''}</p>
    <p class="small">Uma tentativa por dia. Novo desafio amanhã.</p>
    <div class="row"><button class="btn ghost" data-a="menu">Menu inicial</button><button class="btn" data-a="share">${copied ? 'Copiado ✓' : 'Compartilhar'}</button></div></div>`;
  draw();
}

async function shareDaily() {
  const r = loadDaily();
  if (!r?.done) return;
  const text = shareText(r);
  try {
    if (navigator.share && mob()) { await navigator.share({ text }); return; }
    await navigator.clipboard.writeText(text);
    showDailyResult(r, true);
  } catch { /* cancelado */ }
}

/** Continua a partida guardada, do começo da vez em que parou. */
function resume() {
  const d = loadSave();
  if (!d) return menu();
  reset(); tut = null;
  s = d.s; LV = d.LV; LOG = d.LOG || []; CRACKS = d.cracks || [];
  daily = d.daily && d.daily.date === today() ? d.daily : null;
  if (daily) { deckRng = seeded(hash('cartas' + daily.date + s.round)); botRng = seeded(hash('rivais' + daily.date + s.turnsTaken)); }
  else { PLAYERS = s.players; LIMIT = s.limit; }
  if (s.phase === 'roundEnd') { G.nextRound(s); return startRound(); }
  if (d.step === 'peek') return startRound();
  ui.step = 'play';
  startTurn();
}

/* ---------- Perfil, Montador e Oficina ---------- */
function screenHtml() {
  if (ui.screen === 'perfil') return perfilHtml(loadStats());
  if (ui.screen === 'montador') return montadorHtml();
  return oficinaHtml();
}
function goScreen(sc: typeof ui.screen) { ui.screen = sc; ui.cover = !sc; ui.toast = ''; draw(); const el = table.querySelector('.screen'); if (el) el.scrollTop = 0; }
function screenAct(a: string, v: string | undefined, b: HTMLElement): boolean {
  if (a === 'perfil') goScreen('perfil');
  else if (a === 'sback') goScreen(ui.screen === 'perfil' ? '' : 'perfil');
  else if (a === 'montar') { M.draft = { ...prof.me }; M.hist = []; M.msg = ''; M.ex = 'neutro'; goScreen('montador'); }
  else if (a === 'mcancel') { M.draft = null; goScreen('perfil'); }
  else if (a === 'mtab') { M.tab = +v!; M.msg = ''; draw(); }
  else if (a === 'mex') { M.ex = v!; draw(); }
  else if (a === 'mset') {
    const key = b.dataset.k!, src = b.dataset.src;
    if (!isUnlocked(src, key, v!)) { M.msg = whereFrom(key, v!, src!); sfx('tick'); return draw(), true; }
    const d = M.draft!; M.hist.push(JSON.stringify(d)); M.msg = '';
    const rec = d as unknown as Record<string, unknown>;
    if (b.dataset.m) { const set = new Set(rec[key] as string[]); if (set.has(v!)) set.delete(v!); else set.add(v!); rec[key] = [...set]; }
    else rec[key] = v;
    if (key === 'clothes') rec.clothesC = clothesDefault(v!);
    draw();
  }
  else if (a === 'mundo') { if (M.hist.length) { M.draft = JSON.parse(M.hist.pop()!); draw(); } }
  else if (a === 'mrnd') { M.hist.push(JSON.stringify(M.draft)); M.draft = randomUnlocked(M.draft!.name); draw(); }
  else if (a === 'mok') { prof.me = { ...M.draft! }; saveProfile(); M.draft = null; sfx('glass'); goScreen('perfil'); }
  else if (a === 'oficina') { O.confirm = ''; O.msg = ''; goScreen('oficina'); }
  else if (a === 'obuy') { O.confirm = v!; O.msg = ''; draw(); }
  else if (a === 'ono') { O.confirm = ''; draw(); }
  else if (a === 'oyes') { if (buy(v!)) { O.msg = `A janela de ${v} é sua! Os vidros já estão liberados no montador.`; sfx('fanfare'); } O.confirm = ''; draw(); }
  else if (a === 'ouse') { prof.me = { ...preset(v!), name: prof.me.name }; saveProfile(); O.msg = `Pronto: na mesa, a sua janela agora é a de ${v}.`; sfx('glass'); draw(); }
  else return false;
  return true;
}
const clothesDefault = (k: string) => (V_CLOTHES as Record<string, { c: string }>)[k]?.c ?? '#b0232b';

/* ---------- Regras e configurações ---------- */
function openModal(kind: 'rules' | 'cfg') {
  ui.pausing = true; setPause();
  if (!ui.back && ui.modal) ui.back = ui.modal; // volta para o que estava aberto (ex.: o quadro de pontos)
  if (kind === 'rules') {
    ui.modal = `<div class="box" role="dialog" aria-label="Regras rápidas"><h2>Regras rápidas</h2><p>Termine a rodada com a <b>menor soma</b> nas suas cartas, que ficam viradas. Você espia só a fileira de baixo, no começo.</p>
      <table><tr><td>Ás</td><td>1</td></tr><tr><td>2 a 7</td><td>o valor</td></tr><tr><td>8</td><td>0</td></tr><tr><td>9 e 10</td><td>9 e 10</td></tr><tr><td>Valete · olha 1 e pode trocar 2</td><td>11</td></tr><tr><td>Dama · olha 1</td><td>12</td></tr><tr><td>Rei · olha 2 e pode trocar 2</td><td>13</td></tr></table>
      <p><b>Na sua vez:</b> compre do monte e descarte a carta, ou troque por uma das suas. Figura descartada na sua vez dá o poder.</p>
      <p><b>Corte:</b> com a janela aberta, toque numa carta (sua ou de outro) do mesmo valor do descarte. Acertou a sua: ela sai. Acertou a de outro: você entrega uma carta sua no lugar. Errou: a carta é mostrada, volta, e você leva uma de penalidade; só tenta de novo na próxima janela.</p>
      <p><b>Bater:</b> a partir da segunda volta, na sua vez. Os outros jogam uma última vez e todos revelam. Acima de ${s.limit} pontos acumulados, o jogador sai; vence o último que restar.</p>
      <button class="btn" data-a="close">Fechar</button></div>`;
  } else {
    const b = (a: string, v: string, on: boolean, t: string) => `<button class="ico" data-a="${a}" data-v="${v}" aria-pressed="${on}">${t}</button>`;
    ui.modal = `<div class="box" role="dialog" aria-label="Configurações"><h2>Configurações</h2>
      <p>Tempo da janela de corte</p><div class="row">${[2, 3, 4, 5].map(v => b('time', String(v), CUT_MS === v * 1000, v + ' s')).join('')}</div>
      <p style="margin-top:14px">Ritmo dos adversários</p><div class="row">${b('pace', '0', !FAST, 'Normal')}${b('pace', '1', FAST, 'Rápido')}</div>
      <p style="margin-top:14px">Som</p><div class="row">${b('fx', '', SND.on, SND.on ? 'Efeitos ligados' : 'Efeitos desligados')}${CAN_VIB ? b('vib', '', VIB, VIB ? 'Vibração ligada' : 'Vibração desligada') : ''}</div>
      <p style="margin-top:12px">Música</p><div class="row">${(Object.keys(SONG_NAMES) as Song[]).map(k => b('bg', k, SND.bg === k, SONG_NAMES[k])).join('')}</div>
      <div class="row" style="margin-top:16px"><button class="btn ghost" data-a="tutstart">Ver tutorial</button>${ui.cover || ui.back === 'cover' ? '' : '<button class="btn ghost" data-a="menu">Menu inicial</button>'}<button class="btn" data-a="close">Fechar</button></div></div>`;
  }
  draw();
}

function closeModal() {
  ui.pausing = false; setPause();
  if (ui.back === 'cover') { ui.modal = ''; ui.back = ''; ui.cover = true; return draw(); }
  ui.modal = ui.back; ui.back = '';
  draw();
}

/* ---------- tutorial: uma rodada guiada com cartas combinadas ---------- */
/** Ações que sempre funcionam no tutorial (as outras mostram "Siga a dica do tutorial"). */
const TUT_FREE = ['log', 'rules', 'close', 'cfg', 'fx', 'bg', 'time', 'snd', 'pace', 'vib', 'viewok', 'tutnext', 'tutskip', 'score', 'menu'];
const tutAllowed = (a: string, v?: string) => !tut || TUT_FREE.includes(a) || (tut.done && a === 'setup') || !!tut.expect?.(a, v);

/** Mostra um passo e espera: "Próximo", a ação pedida, ou nada. */
function tsay(text: string, o: { hl?: string; expect?: (a: string, v?: string) => boolean; next?: boolean } = {}): Promise<void> {
  if (!tut) return Promise.reject(STALE);
  tut.text = text; tut.hl = o.hl || ''; tut.expect = o.expect || null; tut.next = !!o.next;
  draw();
  if (!o.next && !o.expect) return Promise.resolve();
  if (o.next) tut.expect = a => a === 'tutnext';
  return guard(new Promise<void>(r => { tut!.waiter = r; }));
}
const until = (fn: () => boolean) => guard(new Promise<void>(r => { const t = setInterval(() => { if (fn()) { clearInterval(t); r(); } }, 100); }));

function startTutorial() {
  reset(); LOG = []; CRACKS = []; ui.cover = false;
  s = G.newGame({ players: 4, limit: 50, dealer: 3 });
  const H: string[][] = [['C9', 'H7', 'C8', 'D2'], ['S4', 'D10', 'C6', 'DK'], ['H9', 'CJ', 'S3', 'D5'], ['SQ', 'C2', 'CA', 'H6']];
  const draws = ['HA', 'S7', 'H4', 'S10', 'DQ', 'C5', 'H10', 'D3', 'S9', 'H2', 'C4'];
  const used = new Set([...H.flat(), ...draws]);
  const rest = SUITS.flatMap(x => RANKS.map(r => `${x}${r}`)).filter(id => !used.has(id)).sort(() => Math.random() - 0.5);
  s.deck = [...rest, ...draws.slice().reverse()] as G.GameState['deck'];
  s.hands = H.map((h, p) => h.map((id, i) => ({ id: id as G.GameState['deck'][number], knownBy: i >= 2 ? [p] : [] })));
  s.turn = 0;
  tut = { text: '', hl: '', expect: null, next: false, auto: true };
  startRound();
  runTutorial().catch(() => { /* tutorial encerrado */ });
}

async function runTutorial() {
  const T = tut!;
  await tsay('Bem-vindo ao <b>Novidade</b>! Vence a rodada quem terminar com a <b>menor soma</b> de pontos nas próprias cartas. O detalhe: você quase nunca vê as suas cartas. É um jogo de memória e blefe.', { next: true });
  await tsay('No começo de cada rodada, você espia só a <b>fileira de baixo</b>, uma única vez. Toque em <b>Espiar</b>.', { expect: a => a === 'peek', hl: '[data-a="peek"]' });
  await until(() => myTurn() && s.phase === 'turn');
  await tsay('Você viu um <b>8</b> e um <b>2</b>. O 8 vale <b>zero</b>: é a melhor carta! Ás vale 1, os números valem o próprio número, Valete 11, Dama 12 e Rei 13. A borda azul marca as cartas que você já viu.', { next: true });
  await tsay('Sua vez. Toque no <b>monte</b> para comprar uma carta.', { expect: a => a === 'draw', hl: '[data-a="draw"]' });
  T.auto = false;
  await until(() => s.phase === 'holding' && !ui.busy);
  await tsay('Saiu um <b>Ás</b>, que vale só 1. Vale a pena trocar por uma carta que você não conhece. Toque na sua carta de <b>cima à esquerda</b>.', { expect: (a, v) => a === 'swap' && v === '0', hl: '[data-pos="0,0"]' });
  await until(() => s.phase === 'cut' && !ui.busy);
  await tsay('A carta que saiu (um 9) foi para o descarte. Agora abre a <b>janela de corte</b>: quem tiver uma carta de mesmo valor pode jogá-la por cima, inclusive você.', { next: true });
  await doCut(2, 2, 0);
  await wait(400);
  await tsay('O <b>Bruno cortou</b> com outro 9 e ficou com uma carta a menos. Menos cartas, menos pontos!', { next: true });
  closeWindow();
  await until(() => s.phase === 'cut' && G.top(s) === 'S7' && !ui.busy);
  await tsay('A Ana descartou um <b>7</b>. Psiu: a sua carta de <b>cima à direita</b> é um 7 (no jogo de verdade, você teria que lembrar). Toque nela para <b>cortar</b>!', { expect: (a, v) => a === 'pick' && v === '0,1', hl: '[data-pos="0,1"]' });
  await until(() => !ui.busy);
  await tsay('<b>Corte certo!</b> A carta saiu e o lugar ficou vazio. Se você errar, a carta volta e você ainda leva uma carta de penalidade.', { next: true });
  T.auto = true; closeWindow();
  await until(() => myTurn() && s.phase === 'turn');
  await tsay('Sua vez de novo. Toque no <b>monte</b>.', { expect: a => a === 'draw', hl: '[data-a="draw"]' });
  T.auto = false;
  await until(() => s.phase === 'holding' && !ui.busy);
  await tsay('Uma <b>Dama</b>! As figuras dão um poder quando você as descarta na sua vez. Toque em <b>Descartar</b>.', { expect: a => a === 'discard', hl: '[data-a="discard"]' });
  await until(() => !!pwDone && !ui.busy);
  await tsay('Poder da Dama: olhe <b>1 carta qualquer</b>. Toque na carta de <b>baixo à direita do Caio</b>.', { expect: (a, v) => a === 'pick' && v === '3,3', hl: '[data-pos="3,3"]' });
  await until(() => !ui.view && s.phase === 'cut');
  await tsay('Agora você sabe uma carta do Caio. O <b>Valete</b> olha 1 e pode trocar 2 cartas de lugar; o <b>Rei</b> olha 2 e pode trocar 2. As trocas são sempre entre jogadores diferentes.', { next: true });
  T.auto = true; closeWindow();
  await until(() => myTurn() && s.phase === 'turn');
  await tsay('Sua mão agora: Ás (1), 8 (0) e 2 (2). Soma <b>3</b>! Quando achar que tem a menor soma da mesa, <b>bata</b>. Toque em <b>Bater</b>.', { expect: a => a === 'knock', hl: '.bater' });
  await tsay('Você bateu! Suas cartas ficam travadas e cada um dos outros joga <b>uma última vez</b>.');
  await until(() => !!ui.sums);
  await tsay('Hora da <b>revelação</b>: todos mostram as cartas e somam os pontos.');
  await until(() => !!ui.modal);
  T.done = true;
  const paid = !prof.tut;
  if (paid) { prof.tut = true; addCacos(30); }
  await tsay((paid ? '<b>+30 cacos</b> por completar o tutorial. ' : '') + 'Você venceu a rodada! Os pontos de cada rodada se acumulam; quem passar de <b>50</b> sai, e vence o último que restar. Agora é com você.');
}

/* ---------- toques e teclado ---------- */
table.addEventListener('click', e => {
  const b = (e.target as HTMLElement).closest('[data-a]') as HTMLElement | null;
  if (!b) return;
  const a = b.dataset.a!, v = b.dataset.v;
  if (tut && !tutAllowed(a, v)) { say('Siga a dica do tutorial.', 1600); return; }
  act(a, v, b);
  // O tutorial segue quando você faz o que ele pediu.
  if (tut?.waiter && tut.expect?.(a, v)) { const w = tut.waiter; tut.waiter = null; tut.expect = null; tut.hl = ''; w(); }
});

function act(a: string, v: string | undefined, b: HTMLElement) {
  if (screenAct(a, v, b)) return;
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
  else if (a === 'pick') {
    const [p, j] = b.dataset.v!.split(',').map(Number);
    if (pwDone) pick(b.dataset.v!);
    else if (s.phase === 'give') myGive(j);
    else if (canCut()) doCut(ME, p, j);
  }
  else if (a === 'skip') skip();
  else if (a === 'viewok') closeView();
  else if (a === 'rules' || a === 'cfg') openModal(a);
  else if (a === 'cvopts') { ui.cover = false; ui.back = 'cover'; openModal('cfg'); }
  else if (a === 'close') closeModal();
  else if (a === 'log') { logOpen = !logOpen; setPause(); draw(); }
  else if (a === 'menu') menu();
  else if (a === 'time') { CUT_MS = +v! * 1000; store('nov_cut', +v!); openModal('cfg'); }
  else if (a === 'fx') { SND.on = !SND.on; saveSnd(); ambient(); if (SND.on) sfx('turn'); openModal('cfg'); }
  else if (a === 'snd') { SND.on = !SND.on; saveSnd(); ambient(); if (SND.on) sfx('turn'); draw(); }
  else if (a === 'bg') { SND.bg = v as Song; SND.on = true; saveSnd(); ambient(); openModal('cfg'); }
  else if (a === 'tutstart') startTutorial();
  else if (a === 'pace') { FAST = v === '1'; store('nov_fast', FAST ? 1 : 0); openModal('cfg'); }
  else if (a === 'vib') { VIB = !VIB; store('nov_vib', VIB ? 1 : 0); buzz(40); openModal('cfg'); }
  else if (a === 'resume') resume();
  else if (a === 'daily' && DAILY_ON) startDaily();
  else if (a === 'share') shareDaily();
  else if (a === 'tutnext') { /* o passo do tutorial segue sozinho */ }
  else if (a === 'tutskip') menu();
}
table.addEventListener('keydown', e => {
  const t = e.target as HTMLElement;
  if ((e.key === 'Enter' || e.key === ' ') && t.dataset.a && t.tagName !== 'BUTTON') { e.preventDefault(); t.click(); }
});
// Deixa todas as faces prontas logo no começo, para nenhum voo esperar imagem.
/* Prepara as 52 cartas aos poucos (4 por vez, nos intervalos livres), depois da animação de abertura. */
const idleStep = (fn: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 500 }) : setTimeout(fn, 40));
const toWarm = [BACK as string, ...SUITS.flatMap(su => RANKS.map(r => `${su}${r}`))];
const warmStep = () => { const part = toWarm.splice(0, 4).map(id => (id === BACK ? BACK : face(id as Parameters<typeof face>[0]))); preload(part); if (toWarm.length) idleStep(warmStep); };
setTimeout(() => idleStep(warmStep), 2500);
let lastSize = '';
new ResizeObserver(() => { const sz = `${app.clientWidth}x${app.clientHeight}`; if (sz === lastSize) return; lastSize = sz; if (!ui.busy) draw(); }).observe(app);
unlockOnFirstTouch();
menu();
// O nome digitado no montador muda só a placa (sem redesenhar a tela, para não perder o foco).
table.addEventListener('input', e => {
  const t = e.target as HTMLInputElement;
  if (t.id === 'mnm' && M.draft) { M.draft.name = t.value; const big = table.querySelector('.mbig'); if (big) big.innerHTML = portraitSvg(M.draft, M.ex); }
});


// Instalação no celular (PWA): guarda o jogo no aparelho. Só na versão publicada.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => { navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => { /* segue sem */ }); });
}
// Só para os testes automáticos (endereço com ?teste): deixa consultar o estado.
if (new URLSearchParams(location.search).has('teste')) (window as unknown as { __nov: unknown }).__nov = { get s() { return s; } };
