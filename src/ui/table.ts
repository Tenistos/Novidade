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
  peekBtn?: boolean;    // mostrar o botão Espiar (começo da rodada)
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
  /* Computador: cada lugar é um bloco do mesmo formato (cartas 2×2, retrato à direita, nome embaixo).
     Até 3 adversários: uma fileira em cima. Com 4 ou 5: em arco, como numa mesa redonda (dos lados, nas
     diagonais e em cima), ocupando os espaços vazios em volta do monte, sem ir para os cantos.
     Monte e sua mão têm o mesmo tamanho (sua mão alinhada embaixo das pilhas). No 1×1 tudo tem o mesmo
     tamanho; com mais gente os adversários ficam um pouco menores.
     Procura o maior tamanho em que nada encosta em nada (barra, monte, corte, sua mão, Bater, avisos). */
  const k0 = others.length, sides = !mob && !land && k0 >= 4;
  const MX = 24, PR = 1.2, GV = 22, BARW = 540;
  const blockW = (o: number) => o * 2.1 + 8 + o * PR, blockH = (o: number) => o * 2.9 + 34;
  const rD = k0 <= 1 ? 1 : k0 <= 3 ? .85 : .8;
  type Box = [number, number, number, number];
  const hit = (a: Box, b: Box) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 2 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 2;
  const barR = W * .02 + BARW - 10, barB = H * .03 + 58; // onde a barra de cima termina
  const layoutD = (o: number) => {
    const c = Math.max(48, Math.min(130, W * 0.075, k0 === 1 ? o : o / rD));
    if (k0 === 1) o = c;
    const bw = (k0 === 1 ? o * 2.4 + 8 + o * .95 : blockW(o)) + 16, sh0 = blockH(o), myH0 = c * 2.9 + 34, cH = c * 1.4 + 22;
    const myY0 = H - 14 - myH0 / 2, handTop = H - 14 - myH0;
    const gw0 = c * 2.4, hL = W / 2 - gw0 / 2, hR = W / 2 + gw0 / 2 + 8 + c * .95;
    const fixed: Box[] = [[0, 0, barR, barB], [hL - 180, handTop - 8, hR + 200, H]];
    const tries: { pos: [number, number][]; cy: number }[] = [];
    const cyMid = (top: number) => (top + handTop) / 2;
    if (k0 <= 3) {
      for (const [ty, x0] of [[18, MX], [18, barR + 10], [barB + 8, MX]] as [number, number][]) {
        const pos: [number, number][] = others.map((_, i) => k0 === 1 ? [W / 2 + (8 + o * .95) / 2, ty + sh0 / 2] : [x0 + (W - 2 * x0) * (i + .5) / k0, ty + sh0 / 2]);
        tries.push({ pos, cy: cyMid(ty + sh0) });
      }
    } else {
      for (const top of [18, barB + 8]) {
        const cyA = cyMid(top + sh0);
        for (const ce of [cyA, (cyA + H - 14 - sh0 / 2) / 2, H - 14 - sh0 / 2]) {
          const rx = W / 2 - MX - bw / 2, ry = ce - top - sh0 / 2;
          // variações do arco: lados um pouco abaixo do monte (e) e os de cima mais abertos (sp < 1)
          for (const [e, sp] of [[0, 1], [0, .7], [12, 1], [12, .7], [24, .7]]) {
            const pos: [number, number][] = others.map((_, i) => {
              const t = 2 * i / (k0 - 1) - 1, u = (Math.sign(t) * Math.abs(t) ** sp + 1) / 2;
              const a = (180 + e - (180 + 2 * e) * u) * Math.PI / 180;
              return [W / 2 + rx * Math.cos(a), ce - ry * Math.sin(a)];
            });
            tries.push({ pos, cy: cyA });
          }
        }
      }
    }
    for (const t of tries) {
      if (t.cy - cH / 2 < 18) continue;
      const boxes: Box[] = t.pos.map(([x, y]) => [x - bw / 2, y - sh0 / 2, x + bw / 2, y + sh0 / 2]);
      const ctr: Box = [W / 2 - c * 1.2 - 24, t.cy - cH / 2 - 6, W / 2 + c * 1.2 + 180, t.cy + cH / 2 + 6];
      if (hit(ctr, fixed[1]) || hit(ctr, fixed[0])) continue; // o monte não pode encostar na sua mão nem na barra
      const all = [...fixed, ctr];
      const out = boxes.some(b => b[0] < 4 || b[2] > W - 4 || b[1] < 6 || b[3] > H - 4);
      const bad = out || boxes.some((b, i) => all.some(f => hit(b, f)) || boxes.some((b2, j) => j > i && hit(b, b2)));
      if (!bad) return { o, c, pos: t.pos, cy: t.cy };
    }
    return null;
  };
  let DL = null as ReturnType<typeof layoutD>;
  if (!mob && !land) for (let o = 130; o >= 30 && !DL; o -= 2) DL = layoutD(o);
  if (!mob && !land && !DL) { const c = 52, o = 40; DL = { o, c, pos: others.map((_, i) => [MX + (W - 2 * MX) * (i + .5) / k0, 18 + blockH(o) / 2] as [number, number]), cy: H / 2 }; }
  const cwD = DL ? DL.c : 60;
  const ow = mob ? (many ? 26 : 30) : DL ? DL.o : 40;
  const cw = mob ? Math.min(60, H * 0.075) : cwD;
  const centerH = cw * 1.4 + 22;
  const mw = mob ? Math.min(70, H * 0.085) : cwD;
  let myH = mob ? 0 : mw * 2.9 + 34;
  let sh = blockH(ow); // altura de um lugar de adversário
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
  /* Celular em pé: faixas de cima para baixo — barra, adversários (até 3 por fileira; 4 = 2+2),
     aviso, monte e descarte, espaço do corte, sua mão — e, no tutorial, uma faixa só da explicação no rodapé.
     Tamanhos saem da tela; a sobra vira espaço igual entre as faixas. */
  const CUT_H0 = 48;
  const M = { ow: 0, mw: 0, cw: 0, rows: [] as number[], per: 3, toastY: 0, cy: 0, cutY: 0, myY: 0, tutH: 0 };
  if (mob) {
    const k = others.length;
    M.per = k <= 3 ? Math.max(1, k) : k === 4 ? 2 : 3;
    const R = Math.ceil(k / M.per);
    M.tutH = v.tut ? (H < 700 ? 128 : 150) : 0;
    const top0 = 60, bot = H - 8 - M.tutH, TOAST = 60, CUT = CUT_H0;
    const owMax = Math.min(46, ((W - 16) / M.per - 16) / 3.35);
    // sua mão do mesmo tamanho do monte, uma coluna embaixo de cada pilha (Bater cabe à esquerda)
    const mwMax = Math.max(40, Math.min(80, (W / 2 - 14) / 2.1)), cwMax = mwMax;
    const lin = R * 2.9 * owMax + 1.4 * cwMax + 2.9 * mwMax, con = R * 34 + 22 + 34 + TOAST + CUT;
    const A = bot - top0 - 16, sc = Math.min(1, Math.max(.55, (A - con) / lin));
    M.ow = owMax * sc; M.mw = mwMax * sc; M.cw = cwMax * sc;
    const shM = M.ow * 2.9 + 34, cH = M.cw * 1.4 + 22, myHM = M.mw * 2.9 + 34;
    // sobra dividida: entre fileiras 1, em volta do aviso .5 + .5, antes da mão 1, embaixo .5
    const g = Math.max(4, (A - (R * shM + cH + myHM + TOAST + CUT)) / (R - 1 + .5 + .5 + 1 + .5 + .5));
    let y = top0 + g * .5;
    for (let r = 0; r < R; r++) { M.rows.push(y + shM / 2); y += shM + (r === R - 1 ? g * .5 : g); }
    M.toastY = y + TOAST / 2; y += TOAST + g * .5;
    M.cy = y + cH / 2; y += cH;
    M.cutY = y + 4; y += CUT + g;
    M.myY = Math.min(bot - myHM / 2, y + myHM / 2);
  }
  const OW = land ? L.ow : mob ? M.ow : ow, MW = land ? L.mw : mob ? M.mw : mw, CW = land ? L.cw : mob ? M.cw : cw;
  // Retratos: ao lado das cartas de cada um.
  const solo = !mob && !land && k0 === 1; // 1×1: o adversário espelha você, alinhado ao monte
  const PO = mob ? OW * 1.15 : land ? OW : solo ? OW * .95 : OW * PR, PM = MW * (mob ? .9 : .95), GAP = 8;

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
    // Celular em pé: suas duas colunas ficam embaixo do monte e do descarte.
    const wide = !land && (p === v.me || solo) && F.cols === 2 ? `;column-gap:${F.w * .4}px` : '';
    return `<div class="g2" style="--w:${F.w}px;--cols:${F.cols}${wide}">${cards}</div>`;
  };
  const now = Date.now();
  const name = (p: number) => {
    const sum = v.sums?.[p], win = !!v.roundWin?.includes(p);
    return `<span class="name ${sum ? 'sum' : ''}">${esc(p === v.me ? 'Você' : v.names[p])}${v.levels?.[p] && p !== v.me && !mob && !land && !sum ? ` <em class="tag lvl">${esc(v.levels[p])}</em>` : ''}${s.out[p] && !sum ? ' <em class="tag out">fora</em>' : ''}${s.knocker === p && !(mob && sum) ? ' <em class="tag knock">bateu</em>' : ''}${sum ? ` <b><span class="cnt" data-to="${sum.to}" data-at="${sum.at}">${now > sum.at + 700 ? sum.to : 0}</span> pts</b>` : ''}${win && !mob ? ' <em class="tag win">menor soma</em>' : ''}</span>`;
  };
  const turn = v.turn === undefined ? s.turn : v.turn;
  const por = (p: number, w: number) => {
    const outNow = (s.out[p] && !v.sums?.[p]) || !!v.broken?.includes(p), url = v.portraits?.[p];
    const inner = outNow ? EMPTY_WINDOW : url ? `<img alt="" src="${url}">` : '<span class="ph"></span>';
    const light = turn === null ? '' : turn === p ? 'lit' : 'dim';
    return `<div class="por ${light} ${v.sheen?.includes(p) ? 'sheen' : ''} ${v.winFx?.includes(p) ? 'won' : ''}" data-p="${p}" style="--pw:${w}px">${inner}${outNow ? '' : cracks(v.cracks?.[p] || 0, p + 1)}</div>`;
  };
  const seatCls = (p: number) => `${s.knocker === p ? 'lockedseat' : ''} ${v.roundWin?.includes(p) ? 'roundwin' : ''} ${s.out[p] && !v.sums?.[p] ? 'outseat' : ''}`;

  let h = `<div class="felt"></div><div class="fire"></div>`;
  if (!mob && !land && !sides) h += `<div class="mug" style="left:7%;top:58%"></div>`;

  others.forEach((p, i) => {
    const k = others.length;
    let x: number, y: number;
    if (mob) {
      const per = M.per, row = Math.floor(i / per), col = i % per, cnt = Math.min(per, k - row * per);
      x = (col + 0.5) / cnt * 100; y = M.rows[row] / H * 100;
    } else if (land) {
      x = (L.x0 + (L.x1 - L.x0) * (i + 0.5) / k) / W * 100; y = L.rowY / H * 100;
    } else {
      // Sentido horário a partir da sua esquerda: lado esquerdo, fileira de cima, lado direito.
      const bw = blockW(ow);
      [x, y] = DL!.pos[i];
      x = x / W * 100; y = y / H * 100;
    }
    h += `<div class="seat ${turn === p ? 'turn' : ''} ${v.pickAll && s.knocker !== p && (v.pickWho === undefined || v.pickWho === p) ? 'pick' : ''} ${s.blocked.includes(p) ? 'blocked' : ''} ${seatCls(p)}" style="left:${x}%;top:${y}%"><div class="srow">${hand(p, OW)}${por(p, PO)}</div>${name(p)}</div>`;
  });

  const myY = mob ? M.myY : land ? L.myY : H - 14 - myH / 2, t = top(s);
  const cy = mob ? M.cy / H * 100 : land ? L.myY / H * 100 : DL!.cy / H * 100;
  const cxs = land ? `${L.cx}px` : '50%';
  const deckStack = [0, -3, -6].map(o => `<div class="c" style="--w:${CW}px;transform:translate(${o}px,${o}px)"><img alt="" src="${BACK}"></div>`).join('');
  h += `<div class="center" style="--cw:${CW}px;top:${cy}%;left:${cxs}">
    <div class="pile"><div class="stack deck ${v.deckReady ? 'ready' : ''}" ${v.deckReady ? 'data-a="draw" role="button" tabindex="0" aria-label="Comprar do monte"' : ''}>${deckStack}</div>Monte · ${s.deck.length}</div>
    <div class="pile"><div class="stack disc">${t ? cardHtml(t, CW, { faceUp: true, cls: v.anim?.disc ? 'slam' : '' }) : `<div class="c empty" style="--w:${CW}px"></div>`}</div>Descarte</div></div>`;

  // Janela de corte: à direita do descarte (computador) ou logo abaixo do centro (celular).
  if (v.cut) {
    const pos = mob ? `left:50%;top:${M.cutY}px`
      : land ? `left:${L.cx}px;top:${L.myY - L.cw * 0.7 - 30}px;transform:translate(-50%,-100%)`
      : `left:calc(50% + ${cw * 1.2 + 28}px);top:${cy}%;transform:translateY(-50%)`;
    h += `<div class="cut ${v.cut.ok ? 'pop' : ''}" role="status" style="${pos}"><strong>${v.cut.ok ? 'Corte!' : 'Corte aberto'}</strong><span class="bar"><i style="animation-duration:${v.cut.total}ms;animation-delay:-${v.cut.total - v.cut.left}ms;animation-play-state:${v.cut.paused ? 'paused' : 'running'}"></i></span>${v.cut.hint && !mob ? `<span class="cuthint">${v.cut.hint}</span>` : ''}</div>`;
  }
  const MF = fit(s.hands[v.me].length, MW), handW = MF.w * MF.cols * 1.1 + 10 + PM + GAP;
  // No celular o Bater fica à esquerda, embaixo: sua mão desliza para a direita se for preciso.
  const gw = MF.cols * MF.w + (MF.cols - 1) * MF.w * (MF.cols === 2 ? .4 : .1);
  const myX = land ? W / 2 : Math.min(W - 6 - (gw + GAP + PM) / 2, W / 2 + (GAP + PM) / 2);
  const handL = myX - (gw + GAP + PM) / 2, handR = myX + (gw + GAP + PM) / 2; // bordas da sua mão (com retrato)
  h += `<div class="seat me ${seatCls(v.me)} ${turn === v.me ? 'turn' : ''} ${v.pickMine || (v.pickAll && (v.pickWho === undefined || v.pickWho === v.me)) ? 'pick' : ''} ${s.blocked.includes(v.me) ? 'blocked' : ''}" style="left:${myX}px;top:${myY}px"><div class="srow">${hand(v.me, MW)}${por(v.me, PM)}</div>${name(v.me)}</div>`;

  // Carta comprada: à direita da sua mão (computador) ou acima, à direita (celular).
  if (v.held) {
    const pos = mob ? `right:3%;top:${myY - mw * 2.2}px` : land ? `left:calc(50% + ${handW / 2 + 24}px);top:${myY - MW * 1.1}px` : `left:${handR + 30}px;top:${myY - MW * 0.95}px`;
    h += `<div class="held ${v.heldArriving ? 'arriving' : ''}" style="${pos}">${cardHtml(v.held, mob ? mw * 0.8 : MW, { faceUp: true })}<button class="btn" data-a="discard">Descartar</button>${mob || land ? '' : '<span class="hint">ou toque numa carta sua para trocar</span>'}</div>`;
  }
  // Espiar (começo da rodada): só um botão curto ao lado da sua mão (no celular em pé, entre o monte e a mão).
  if (v.peekBtn) {
    const pos = mob ? `left:50%;top:${M.cutY + CUT_H0 / 2}px;transform:translate(-50%,-50%)` : land ? `left:calc(50% + ${handW / 2 + 24}px);top:${myY}px;transform:translateY(-50%)` : `left:${handR + 30}px;top:${myY + MW * .75}px;transform:translateY(-50%)`;
    h += `<div class="peekbox" style="${pos}"><button class="btn" data-a="peek">Espiar</button><span>${mob ? 'cartas de baixo' : 'suas 2 cartas de baixo'}</span></div>`;
  }
  // Mensagens: à esquerda da sua mão (computador) ou acima do centro (celular).
  if (v.toast) {
    const pos = mob ? `left:10px;right:10px;transform:none;white-space:normal;text-align:center;top:auto;bottom:${H - M.toastY - 16}px`
      : land ? `left:auto;right:10px;transform:none;top:${L.bandTop}px;white-space:normal;max-width:${Math.max(180, W / 2 - handW / 2 - (v.held ? 110 : 36))}px`
      : `left:${handR + 30}px;transform:translateY(-50%);top:${myY - (v.held ? MW * 1.9 : 0)}px;white-space:normal;max-width:${Math.max(190, Math.min(340, W - handR - 30 - MX))}px`;
    h += `<div class="toast ${v.toast !== lastToast ? 'fresh' : ''}" role="status" style="${pos}">${v.toast}</div>`;
  }

  if (v.view) {
    const bw = Math.min(H * 0.5 / 1.4, W * 0.34, 260);
    h += `<div class="viewov"><div class="viewbox" role="dialog" aria-label="${esc(v.view.title)}"><div class="viewtitle">${esc(v.view.title)}</div>${cardHtml(v.view.id, bw, { faceUp: true, cls: 'pop' })}<div class="viewname">${label(v.view.id)}</div><button class="btn" data-a="viewok">Pronto</button><span class="viewbar"><i></i></span></div></div>`;
  }
  h += `<div class="topbar" style="${mob ? 'left:8px;right:8px;top:8px' : land ? 'left:8px;top:8px' : 'left:2%;top:3%'}"><span class="logo"><b>N</b>ovidade</span><span class="rd">${v.roundLabel ? esc(v.roundLabel) : mob || land ? 'R' + s.round : 'Rodada ' + s.round}${s.limit !== 50 && !mob && !land ? ' · até ' + s.limit : ''}</span><span style="flex:1"></span><button class="ico" data-a="rules">Regras</button><button class="ico" data-a="cfg" aria-label="Configurações">⚙</button><button class="ico" data-a="log" aria-pressed="${!!v.log}" aria-label="Histórico">☰</button></div>`;
  if (v.log) h += `<div class="log" role="log" style="${mob ? 'left:10px;right:10px;top:62px' : 'left:2%;top:calc(3% + 54px)'}">${v.log.map(t => `<p>${t}</p>`).join('') || '<p>Nada ainda.</p>'}</div>`;
  h += `<button class="bater ${v.bater ? 'on' : ''}" data-a="knock" aria-disabled="${!v.bater}" style="${mob ? `left:10px;top:${M.cutY + CUT_H0 / 2}px;transform:translateY(-50%)` : land ? 'left:2%;bottom:4%' : `right:${W - handL + 30}px;top:${myY}px;transform:translateY(-50%)`}">Bater</button>`;
  if (s.knocker !== null && (s.phase !== 'roundEnd' && s.phase !== 'matchEnd'))
    h += `<div class="lastround" role="status" style="${mob ? `right:8px;top:${M.cutY + CUT_H0 / 2}px;transform:translateY(-50%);max-width:${Math.max(96, W / 2 - 80)}px;white-space:normal;text-align:center;border-radius:12px` : land ? 'right:2%;bottom:4%' : `right:${W - handL + 30}px;top:${myY - 64}px;transform:translateY(-50%)`}">Última volta · ${esc(s.knocker === v.me ? 'você' : v.names[s.knocker])} bateu</div>`;
  if (v.tut) h += `<div class="tutbox ${v.tut.text !== lastTut ? 'fresh' : ''}" role="status" style="${mob ? `left:8px;right:8px;bottom:8px;max-height:${M.tutH}px;overflow:auto` : land ? 'right:8px;bottom:8px;width:min(300px,38%)' : `left:2%;bottom:4%;width:${Math.max(240, Math.min(360, handL - 210 - W * .02))}px`}"><div class="tuthead">Tutorial</div><div class="tuttext">${v.tut.text}</div><div class="row">${v.tut.next ? '<button class="btn" data-a="tutnext">Próximo</button>' : ''}${v.tut.done ? '<button class="btn" data-a="setup">Jogar uma partida</button>' : ''}<button class="tutskip" data-a="tutskip">Sair do tutorial</button></div></div>`;
  if (v.modal) h += `<div class="modal">${v.modal}</div>`;
  if (v.raw) h += v.raw;
  lastToast = v.toast ?? ''; lastTut = v.tut?.text ?? '';
  root.innerHTML = h;
}
