/**
 * Desenho da mesa (Etapa 2): cenário Lareira, adversários em arco (computador)
 * ou em fileiras (celular), monte e descarte no centro, sua mão embaixo.
 * Só desenha: não altera o estado do jogo.
 */
import type { GameState } from '../engine/game';
import { top } from '../engine/game';
import { BACK, cardHtml } from './cards';

export interface TableView {
  names: string[];      // nome de cada jogador; 0 é você
  levels?: string[];    // nível dos adversários (opcional)
  me: number;           // quem está embaixo
  showFaces?: boolean;  // revelar todas as cartas (só para conferir o baralho)
}

const esc = (t: string) => t.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

/** Mãos que crescem com penalidades viram mais colunas, com cartas menores.
 *  Em fileira (sua mão no computador), até 6 cartas lado a lado. */
const fit = (n: number, w: number, row = false) => {
  if (row) { const rows = n <= 6 ? 1 : 2; return { cols: Math.ceil(n / rows), w: w * (rows > 1 ? 0.6 : 1) }; }
  const cols = n <= 4 ? 2 : Math.min(6, Math.ceil(n / 2)), rows = Math.ceil(n / cols);
  return { cols, w: w * Math.min(1, 2 / rows, 3 / cols) };
};

export function renderTable(root: HTMLElement, s: GameState, v: TableView) {
  const W = root.clientWidth, H = root.clientHeight, mob = W < 600;
  const others: number[] = [];
  for (let k = 1; k < s.players; k++) others.push((v.me + k) % s.players);
  const many = others.length > 3;
  // Computador: sua mão em fileira embaixo, o centro no meio e os adversários
  // com o que sobra de altura (a largura raramente é o limite).
  const mw = mob ? Math.min(70, H * 0.085) : Math.max(56, Math.min(120, W * 0.08, (H * 0.22 - 42) / 1.4));
  const cw = mob ? Math.min(60, H * 0.075) : Math.max(64, Math.min(130, W * 0.08, H * 0.16));
  const myH = mob ? 0 : mw * 1.4 + 42, centerH = cw * 1.4 + 22;
  const ow = mob ? (many ? 26 : 30) : Math.max(36, Math.min(many ? 82 : 92, W * (many ? 0.048 : 0.056), (H - 28 - myH - centerH - 40 - 48) / 2.8));
  const sh = ow * 2.8 + 48; // altura de um lugar de adversário

  const hand = (p: number, w: number) => {
    const F = fit(s.hands[p].length, w, !mob && p === v.me);
    const cards = s.hands[p].map((c, j) => cardHtml(c?.id ?? null, F.w, {
      faceUp: v.showFaces,
      cls: c && c.knownBy.includes(v.me) && !v.showFaces ? 'known' : '',
      attrs: `data-pos="${p},${j}"`,
    })).join('');
    return `<div class="g2" style="--w:${F.w}px;--cols:${F.cols}">${cards}</div>`;
  };
  const name = (p: number) => `<span class="name">${esc(p === v.me ? 'Você' : v.names[p])}${v.levels?.[p] && p !== v.me && !mob ? ` <em class="tag lvl">${esc(v.levels[p])}</em>` : ''}${s.out[p] ? ' <em class="tag out">fora</em>' : ''}</span>`;

  let h = `<div class="felt"></div><div class="fire"></div>`;
  if (!mob) h += `<div class="mug" style="left:7%;top:58%"></div>` + (s.players > 4 ? '' : `<div class="mug" style="left:88%;top:24%"></div>`);

  others.forEach((p, i) => {
    const k = others.length;
    let x: number, y: number;
    if (mob) {
      const per = k > 3 ? 3 : k, row = Math.floor(i / per), col = i % per, cnt = Math.min(per, k - row * per);
      x = (col + 1) / (cnt + 1) * 100; y = 15 + row * 15.5;
    } else {
      const a = (160 + 220 * (i + 1) / (k + 1)) * Math.PI / 180;
      x = 50 + Math.cos(a) * (k > 3 ? 40 : 38); y = (k > 3 ? 50 : 44) + Math.sin(a) * (k > 3 ? 33 : 30);
      // Não encostar na barra do logo (canto de cima à esquerda); o lado direito acompanha.
      const sw = ow * 2.1 + 10, nearSide = (50 - Math.abs(x - 50)) / 100 * W - sw / 2 < 400;
      y = Math.max(y, (nearSide ? 86 + sh / 2 : 14 + sh / 2) / H * 100);
    }
    h += `<div class="seat ${s.turn === p ? 'turn' : ''} ${s.out[p] ? 'outseat' : ''}" style="left:${x}%;top:${y}%">${hand(p, ow)}${name(p)}</div>`;
  });

  const myY = mob ? H * 0.79 : H - 14 - myH / 2, t = top(s);
  const cy = mob ? (many ? 50 : 42) : ((14 + sh) + (H - 14 - myH)) / 2 / H * 100;
  const deckStack = [0, -3, -6].map(o => `<div class="c" style="--w:${cw}px;transform:translate(${o}px,${o}px)"><img alt="" src="${BACK}"></div>`).join('');
  h += `<div class="center" style="--cw:${cw}px;top:${cy}%;left:50%">
    <div class="pile"><div class="stack deck">${deckStack}</div>Monte · ${s.deck.length}</div>
    <div class="pile"><div class="stack">${t ? cardHtml(t, cw, { faceUp: true }) : `<div class="c empty" style="--w:${cw}px"></div>`}</div>Descarte</div></div>`;

  h += `<div class="seat ${s.turn === v.me ? 'turn' : ''}" style="left:50%;top:${myY}px">${hand(v.me, mw)}${name(v.me)}</div>`;

  h += `<div class="topbar" style="${mob ? 'left:8px;right:8px;top:8px' : 'left:2%;top:3%'}"><span class="logo"><b>N</b>ovidade</span><span class="rd">${mob ? 'R' + s.round : 'Rodada ' + s.round}${s.limit !== 50 && !mob ? ' · até ' + s.limit : ''}</span><span style="flex:1"></span><button class="ico" disabled>Regras</button><button class="ico" disabled aria-label="Configurações">⚙</button><button class="ico" disabled aria-label="Histórico">☰</button></div>`;
  h += `<button class="bater" disabled style="${mob ? 'left:10px;bottom:62px' : 'right:2%;bottom:4%'}">Bater</button>`;
  root.innerHTML = h;
}
