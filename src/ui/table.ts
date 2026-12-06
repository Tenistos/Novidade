/**
 * Desenho da mesa: cenário Lareira, adversários em arco (computador)
 * ou em fileiras (celular), monte e descarte no centro, sua mão embaixo.
 * Só desenha: não altera o estado do jogo.
 */
import type { GameState } from '../engine/game';
import type { CardId } from '../engine/cards';
import { label } from '../engine/cards';
import { top } from '../engine/game';
import { BACK, cardHtml } from './cards';
import { EMPTY_WINDOW, cracks } from './portraits';

export interface TableView {
  names: string[];      // nome de cada jogador; 0 é você
  levels?: string[];    // nível dos adversários (opcional)
  me: number;           // quem está embaixo
  showFaces?: boolean;  // revelar todas as cartas (só para conferir o baralho)
  peek?: boolean;       // sua fileira de baixo aberta (espiada do começo da rodada)
  held?: CardId | null; // carta que você comprou e está segurando
  heldArriving?: boolean; // a carta ainda está voando: botões escondidos
  deckReady?: boolean;  // monte aceso: toque para comprar
  pickMine?: boolean;   // suas cartas tocáveis (para trocar)
  turn?: number | null; // de quem é a vez (destaque); null = ninguém
  toast?: string;       // mensagem (HTML confiável, montado pelo jogo)
  anim?: { disc?: boolean; flip?: string[] }; // efeitos do próximo desenho ('p,j')
  pickAll?: boolean;    // poderes: qualquer carta na mesa pode ser tocada
  sel?: string | null;  // carta escolhida para a troca ('p,j')
  marks?: string[];     // cartas recém-trocadas (sinal ⇄)
  looked?: string[];    // cartas que alguém acabou de olhar
  view?: { id: CardId; title: string } | null; // carta olhada, em destaque
  pickWho?: number;     // com pickAll: só as cartas deste jogador
  reveal?: string[];    // cartas mostradas por um corte errado (borda vermelha)
  cut?: { left: number; total: number; ok?: boolean; hint?: string; paused?: boolean } | null; // janela de corte aberta
  revealAt?: Record<string, number> | null; // revelação: quando cada carta vira (relógio, ms)
  sums?: Record<number, { to: number; at: number }> | null; // revelação: soma de cada um e quando aparece
  roundWin?: number[] | null; // menor soma da rodada (brilho dourado)
  bater?: boolean;      // botão Bater aceso (pode bater agora)
  modal?: string;       // janela por cima da mesa (HTML montado pelo jogo)
  raw?: string;         // tela inteira por cima de tudo (a capa)
  roundLabel?: string;  // texto no lugar de "Rodada N" (ex.: desafio do dia)
  bubbles?: Record<number, string>; // reações em balão sobre o nome
  reactOpen?: boolean;  // paleta de reações aberta
  phrases?: string[];   // frases da paleta
  log?: string[] | null; // histórico aberto (mais recente primeiro)
  tut?: { text: string; next?: boolean; done?: boolean } | null; // caixa do tutorial
  portraits?: (string | null)[]; // retrato pintado de cada jogador (null enquanto pinta)
  cracks?: number[];    // rachaduras no vitral de cada jogador (erros de corte)
  sheen?: number[];     // quem acabou de acertar um corte (reflexo correndo no vidro)
  winFx?: number[];     // vencedor(es): janela dourada com raios
  broken?: number[];    // vitral já quebrado (eliminado nesta rodada)
}

/** Mensagem e caixa do tutorial só "saltam" quando o texto muda, não a cada redesenho. */
let lastToast = '', lastTut = '';
const esc = (t: string) => t.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

/** Mãos que crescem com penalidades viram mais colunas, com cartas menores. */
const fit = (n: number, w: number) => {
  const cols = n <= 4 ? 2 : Math.min(6, Math.ceil(n / 2)), rows = Math.ceil(n / cols);
  return { cols, w: w * Math.min(1, 2 / rows, 3 / cols) };
};

export function renderTable(root: HTMLElement, s: GameState, v: TableView) {
  const W = root.clientWidth, H = root.clientHeight, mob = W < 600;
  // Celular deitado (tela larga e baixa): adversários numa fileira em cima; embaixo, monte, sua mão e a carta comprada lado a lado.
  const land = !mob && H < 520;
  const others: number[] = [];
  for (let k = 1; k < s.players; k++) others.push((v.me + k) % s.players);
  const many = others.length > 3;
  // Computador: tudo em 2×2. Os tamanhos saem da altura da tela, dividida entre
  // adversários em cima, centro e sua mão embaixo (sua mão um pouco maior).
  const cw = mob ? Math.min(60, H * 0.075) : Math.max(64, Math.min(130, W * 0.08, H * 0.14));
  const centerH = cw * 1.4 + 22, budget = Math.max(200, H - 28 - 40 - 48 - 52 - centerH) / 2.8;
  const ow = mob ? (many ? 26 : 30) : Math.max(36, Math.min(many ? 72 : 92, W * (many ? 0.041 : 0.056), budget / 2.15));
  const mw = mob ? Math.min(70, H * 0.085) : Math.max(50, Math.min(120, W * 0.075, budget - ow));
  let myH = mob ? 0 : mw * 2.8 + 52;
  let sh = ow * 2.8 + 48; // altura de um lugar de adversário
  // Celular deitado: tamanhos e posições próprios.
  const L = { ow: 0, mw: 0, cw: 0, bandTop: 0, rowY: 0, x0: 0, x1: W, cx: 0, myY: 0, handW: 0 };
  if (land) {
    const k = others.length, topbarW = 300;
    L.ow = Math.max(24, Math.min(36, (H * 0.34 - 44) / 2.8));
    const slot = Math.max(L.ow * 2.1 + 10 + L.ow + 8, 84) + 12, fitsBeside = W - topbarW - 16 >= k * slot;
    sh = L.ow * 2.8 + 44;
    L.x0 = fitsBeside ? topbarW + 8 : 8; L.x1 = W - 8;
    L.rowY = (fitsBeside ? 10 : 66) + sh / 2;
    L.bandTop = L.rowY + sh / 2 + 8;
    L.mw = Math.max(36, Math.min(80, (H - L.bandTop - 16 - 52) / 2.8));
    myH = L.mw * 2.8 + 52;
    L.myY = H - 8 - myH / 2;
    const F = fit(s.hands[v.me].length, L.mw);
    L.handW = F.w * F.cols * 1.1 + 10 + L.mw * .95 + 8;
    L.cw = Math.max(36, Math.min(L.mw * 1.05, (myH - 70) / 1.4));
    L.cx = W / 2 - L.handW / 2 - 26 - L.cw * 1.2;
  }
  const OW = land ? L.ow : ow, MW = land ? L.mw : mw, CW = land ? L.cw : cw;
  // Retratos: ao lado das cartas de cada um.
  const PO = mob ? OW * 1.15 : land ? OW : many ? OW * 1.05 : OW * 1.3, PM = MW * (mob ? .9 : .95), GAP = 8;

  const hand = (p: number, w: number) => {
    const F = fit(s.hands[p].length, w);
    const cards = s.hands[p].map((c, j) => {
      const k = p + ',' + j, wrong = !!c && !!v.reveal?.includes(k);
      const rt = v.revealAt?.[k], shown = rt !== undefined && now >= rt;
      const open = v.showFaces || (v.peek && p === v.me && j >= 2) || wrong || shown;
      const tap = v.pickMine && p === v.me && c, any = v.pickAll && c && !s.out[p] && s.knocker !== p && (v.pickWho === undefined || v.pickWho === p);
      const who = p === v.me ? 'sua' : 'de ' + v.names[p];
      return cardHtml(c?.id ?? null, F.w, {
        faceUp: open,
        cls: [c && c.knownBy.includes(v.me) && !open ? 'known' : '', v.anim?.flip?.includes(k) ? 'flip' : '', open && v.peek ? 'flip' : '',
          v.sel === k ? 'sel' : '', wrong ? 'wrong' : '', v.marks?.includes(k) ? 'marked' : '', v.looked?.includes(k) ? 'looked' : ''].join(' '),
        attrs: `data-pos="${k}"${tap ? ` data-a="swap" data-v="${j}" role="button" tabindex="0" aria-label="Trocar pela carta ${j + 1}"` : ''}${any ? ` data-a="pick" data-v="${k}" role="button" tabindex="0" aria-label="Carta ${j + 1} ${esc(who)}"` : ''}`,
        inner: v.marks?.includes(k) ? '<span class="sbadge" aria-hidden="true">⇄</span>' : '',
      });
    }).join('');
    return `<div class="g2" style="--w:${F.w}px;--cols:${F.cols}">${cards}</div>`;
  };
  const now = Date.now();
  const name = (p: number) => {
    const sum = v.sums?.[p], win = !!v.roundWin?.includes(p);
    return `<span class="name ${sum ? 'sum' : ''}">${esc(p === v.me ? 'Você' : v.names[p])}${v.levels?.[p] && p !== v.me && !mob && !land && !sum ? ` <em class="tag lvl">${esc(v.levels[p])}</em>` : ''}${s.out[p] && !sum ? ' <em class="tag out">fora</em>' : ''}${s.knocker === p && !(mob && sum) ? ' <em class="tag knock">bateu</em>' : ''}${sum ? ` <b><span class="cnt" data-to="${sum.to}" data-at="${sum.at}">${now > sum.at + 700 ? sum.to : 0}</span> pts</b>` : ''}${win && !mob ? ' <em class="tag win">menor soma</em>' : ''}</span>${v.bubbles?.[p] ? `<span class="bubble ${below.has(p) ? 'below' : ''}">${esc(v.bubbles[p])}</span>` : ''}`;
  };
  const turn = v.turn === undefined ? s.turn : v.turn;
  const por = (p: number, w: number) => {
    const outNow = (s.out[p] && !v.sums?.[p]) || !!v.broken?.includes(p), url = v.portraits?.[p];
    const inner = outNow ? EMPTY_WINDOW : url ? `<img alt="" src="${url}">` : '<span class="ph"></span>';
    const light = turn === null ? '' : turn === p ? 'lit' : 'dim';
    return `<div class="por ${light} ${v.sheen?.includes(p) ? 'sheen' : ''} ${v.winFx?.includes(p) ? 'won' : ''}" data-p="${p}" style="--pw:${w}px">${inner}${outNow ? '' : cracks(v.cracks?.[p] || 0, p + 1)}</div>`;
  };
  const below = new Set<number>(); // lugares colados no topo: balão abaixo do nome
  const seatCls = (p: number) => `${s.knocker === p ? 'lockedseat' : ''} ${v.roundWin?.includes(p) ? 'roundwin' : ''} ${s.out[p] && !v.sums?.[p] ? 'outseat' : ''}`;

  let h = `<div class="felt"></div><div class="fire"></div>`;
  if (!mob && !land) h += `<div class="mug" style="left:7%;top:58%"></div>` + (s.players > 4 ? '' : `<div class="mug" style="left:88%;top:24%"></div>`);

  others.forEach((p, i) => {
    const k = others.length;
    let x: number, y: number;
    if (mob) {
      const per = k > 3 ? 3 : k, row = Math.floor(i / per), col = i % per, cnt = Math.min(per, k - row * per);
      x = (col + 1) / (cnt + 1) * 100; y = 15 + row * 15.5;
    } else if (land) {
      x = (L.x0 + (L.x1 - L.x0) * (i + 0.5) / k) / W * 100; y = L.rowY / H * 100;
    } else {
      const a = (160 + 220 * (i + 1) / (k + 1)) * Math.PI / 180;
      x = 50 + Math.cos(a) * (k > 3 ? 40 : 38); y = (k > 3 ? 50 : 44) + Math.sin(a) * (k > 3 ? 33 : 30);
      // Não encostar na barra do logo (canto de cima à esquerda); o lado direito acompanha.
      const sw = ow * 2.1 + 10 + ow * (many ? 1.05 : 1.3) + 8, nearSide = (50 - Math.abs(x - 50)) / 100 * W - sw / 2 < 400;
      y = Math.max(y, (nearSide ? 86 + sh / 2 : 14 + sh / 2) / H * 100);
    }
    if (mob ? y < 25 : y / 100 * H - sh / 2 < 70) below.add(p);
    h += `<div class="seat ${turn === p ? 'turn' : ''} ${v.pickAll && s.knocker !== p && (v.pickWho === undefined || v.pickWho === p) ? 'pick' : ''} ${s.blocked.includes(p) ? 'blocked' : ''} ${seatCls(p)}" style="left:${x}%;top:${y}%"><div class="srow">${por(p, PO)}${hand(p, OW)}</div>${name(p)}</div>`;
  });

  const myY = mob ? H * 0.79 : land ? L.myY : H - 14 - myH / 2, t = top(s);
  const cy = mob ? (many ? 50 : 42) : land ? L.myY / H * 100 : ((14 + sh) + (H - 14 - myH)) / 2 / H * 100;
  const cxs = land ? `${L.cx}px` : '50%';
  const deckStack = [0, -3, -6].map(o => `<div class="c" style="--w:${CW}px;transform:translate(${o}px,${o}px)"><img alt="" src="${BACK}"></div>`).join('');
  h += `<div class="center" style="--cw:${CW}px;top:${cy}%;left:${cxs}">
    <div class="pile"><div class="stack deck ${v.deckReady ? 'ready' : ''}" ${v.deckReady ? 'data-a="draw" role="button" tabindex="0" aria-label="Comprar do monte"' : ''}>${deckStack}</div>Monte · ${s.deck.length}</div>
    <div class="pile"><div class="stack disc">${t ? cardHtml(t, CW, { faceUp: true, cls: v.anim?.disc ? 'slam' : '' }) : `<div class="c empty" style="--w:${CW}px"></div>`}</div>Descarte</div></div>`;

  // Janela de corte: à direita do descarte (computador) ou logo abaixo do centro (celular).
  if (v.cut) {
    const pos = mob ? `left:50%;top:calc(${cy}% + ${cw * 0.7 + 26}px)`
      : land ? `left:${L.cx}px;top:${L.myY - L.cw * 0.7 - 30}px;transform:translate(-50%,-100%)`
      : `left:calc(50% + ${cw * 1.2 + 28}px);top:${cy}%;transform:translateY(-50%)`;
    h += `<div class="cut ${v.cut.ok ? 'pop' : ''}" role="status" style="${pos}"><strong>${v.cut.ok ? 'Corte!' : 'Corte aberto'}</strong><span class="bar"><i style="animation-duration:${v.cut.total}ms;animation-delay:-${v.cut.total - v.cut.left}ms;animation-play-state:${v.cut.paused ? 'paused' : 'running'}"></i></span>${v.cut.hint ? `<span class="cuthint">${v.cut.hint}</span>` : ''}</div>`;
  }
  const MF = fit(s.hands[v.me].length, MW), handW = MF.w * MF.cols * 1.1 + 10 + PM + GAP;
  h += `<div class="seat me ${seatCls(v.me)} ${turn === v.me ? 'turn' : ''} ${v.pickMine || (v.pickAll && (v.pickWho === undefined || v.pickWho === v.me)) ? 'pick' : ''} ${s.blocked.includes(v.me) ? 'blocked' : ''}" style="left:50%;top:${myY}px"><div class="srow">${por(v.me, PM)}${hand(v.me, MW)}</div>${name(v.me)}</div>`;

  // Carta comprada: à direita da sua mão (computador) ou acima, à direita (celular).
  if (v.held) {
    const pos = mob ? `right:3%;top:${myY - mw * 2.2}px` : `left:calc(50% + ${handW / 2 + (land ? 24 : 34)}px);top:${myY - MW * (land ? 1.1 : 0.95)}px`;
    h += `<div class="held ${v.heldArriving ? 'arriving' : ''}" style="${pos}">${cardHtml(v.held, mob ? mw * 0.8 : MW, { faceUp: true })}<button class="btn" data-a="discard">Descartar</button>${mob || land ? '' : '<span class="hint">ou toque numa carta sua para trocar</span>'}</div>`;
  }
  // Mensagens: à esquerda da sua mão (computador) ou acima do centro (celular).
  if (v.toast) {
    const pos = mob ? `left:10px;right:10px;transform:none;white-space:normal;text-align:center;top:auto;bottom:calc(${100 - cy}% + ${cw * 0.7 + 26}px)`
      : land ? `left:auto;right:10px;transform:none;top:${L.bandTop}px;white-space:normal;max-width:${Math.max(180, W / 2 - handW / 2 - (v.held ? 110 : 36))}px`
      : `left:auto;right:calc(50% + ${handW / 2 + 30}px);transform:translateY(-50%);top:${myY}px;white-space:normal;max-width:${Math.max(200, W / 2 - handW / 2 - 60)}px`;
    h += `<div class="toast ${v.toast !== lastToast ? 'fresh' : ''}" role="status" style="${pos}">${v.toast}</div>`;
  }

  if (v.view) {
    const bw = Math.min(H * 0.5 / 1.4, W * 0.34, 260);
    h += `<div class="viewov"><div class="viewbox" role="dialog" aria-label="${esc(v.view.title)}"><div class="viewtitle">${esc(v.view.title)}</div>${cardHtml(v.view.id, bw, { faceUp: true, cls: 'pop' })}<div class="viewname">${label(v.view.id)}</div><button class="btn" data-a="viewok">Pronto</button><span class="viewbar"><i></i></span></div></div>`;
  }
  h += `<div class="topbar" style="${mob ? 'left:8px;right:8px;top:8px' : land ? 'left:8px;top:8px' : 'left:2%;top:3%'}"><span class="logo"><b>N</b>ovidade</span><span class="rd">${v.roundLabel ? esc(v.roundLabel) : mob || land ? 'R' + s.round : 'Rodada ' + s.round}${s.limit !== 50 && !mob && !land ? ' · até ' + s.limit : ''}</span><span style="flex:1"></span><button class="ico" data-a="rules">Regras</button><button class="ico" data-a="cfg" aria-label="Configurações">⚙</button><button class="ico" data-a="log" aria-pressed="${!!v.log}" aria-label="Histórico">☰</button></div>`;
  if (v.log) h += `<div class="log" role="log" style="${mob ? 'left:10px;right:10px;top:62px' : 'left:2%;top:calc(3% + 54px)'}">${v.log.map(t => `<p>${t}</p>`).join('') || '<p>Nada ainda.</p>'}</div>`;
  h += `<button class="bater ${v.bater ? 'on' : ''}" data-a="knock" aria-disabled="${!v.bater}" style="${mob ? 'left:10px;bottom:14px' : 'right:2%;bottom:4%'}">Bater</button>`;
  if (v.phrases) {
    h += `<button class="reactbtn" data-a="reactmenu" aria-pressed="${!!v.reactOpen}" aria-expanded="${!!v.reactOpen}" style="${mob ? 'left:10px;bottom:66px' : 'right:2%;bottom:calc(4% + 58px)'}">Reagir</button>`;
    if (v.reactOpen) h += `<div class="reactpal" style="${mob ? 'left:10px;bottom:112px' : 'right:2%;bottom:calc(4% + 106px)'}">${v.phrases.map((t, i) => `<button data-a="react" data-v="${i}">${esc(t)}</button>`).join('')}</div>`;
  }
  if (s.knocker !== null && (s.phase !== 'roundEnd' && s.phase !== 'matchEnd'))
    h += `<div class="lastround" role="status" style="${mob ? 'right:10px;bottom:18px' : 'left:2%;bottom:4%'}">Última volta · ${esc(s.knocker === v.me ? 'você' : v.names[s.knocker])} bateu</div>`;
  if (v.tut) h += `<div class="tutbox ${v.tut.text !== lastTut ? 'fresh' : ''}" role="status" style="${mob ? 'left:8px;right:8px;bottom:8px' : land ? 'right:8px;bottom:8px;width:min(300px,38%)' : 'right:2%;bottom:calc(4% + 116px);width:min(340px,27%)'}"><div class="tuthead">Tutorial</div><div class="tuttext">${v.tut.text}</div><div class="row">${v.tut.next ? '<button class="btn" data-a="tutnext">Próximo</button>' : ''}${v.tut.done ? '<button class="btn" data-a="setup">Jogar uma partida</button>' : ''}<button class="tutskip" data-a="tutskip">Sair do tutorial</button></div></div>`;
  if (v.modal) h += `<div class="modal">${v.modal}</div>`;
  if (v.raw) h += v.raw;
  lastToast = v.toast ?? ''; lastTut = v.tut?.text ?? '';
  root.innerHTML = h;
}
