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
  bottom?: number;      // espaço livre embaixo (px), por exemplo para uma barra
}

const esc = (t: string) => t.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

/** Mãos que crescem com penalidades viram mais colunas, com cartas menores. */
const fit = (n: number, w: number) => {
  const cols = n <= 4 ? 2 : Math.min(6, Math.ceil(n / 2)), rows = Math.ceil(n / cols);
  return { cols, w: w * Math.min(1, 2 / rows, 3 / cols) };
};

export function renderTable(root: HTMLElement, s: GameState, v: TableView) {
  const W = root.clientWidth, H = root.clientHeight, mob = W < 600;
  const others: number[] = [];
  for (let k = 1; k < s.players; k++) others.push((v.me + k) % s.players);
  const many = others.length > 3;
  const ow = mob ? (many ? 26 : 30) : Math.max(36, Math.min(many ? 64 : 74, W * (many ? 0.042 : 0.05), H * (many ? 0.085 : 0.1)));
  let mw = mob ? Math.min(70, H * 0.085) : Math.max(58, Math.min(84, W * 0.068, H * 0.11));
  const cw = mob ? Math.min(60, H * 0.075) : Math.max(70, Math.min(116, W * 0.08, H * 0.13));

  const hand = (p: number, w: number) => {
    const F = fit(s.hands[p].length, w);
    const cards = s.hands[p].map((c, j) => cardHtml(c?.id ?? null, F.w, {
      faceUp: v.showFaces,
      cls: c && c.knownBy.includes(v.me) && !v.showFaces ? 'known' : '',
      attrs: `data-pos="${p},${j}"`,
    })).join('');
    return `<div class="g2" style="--w:${F.w}px;--cols:${F.cols}">${cards}</div>`;
  };
  const name = (p: number) => `<span class="name">${esc(p === v.me ? 'Você' : v.names[p])}${v.levels?.[p] && p !== v.me && !mob ? ` <em class="tag lvl">${esc(v.levels[p])}</em>` : ''}${s.out[p] ? ' <em class="tag out">fora</em>' : ''}</span>`;

  let h = `<div class="felt"></div><div class="fire"></div>`;
  if (!mob) h += `<div class="mug" style="left:8%;top:66%"></div>` + (s.players > 4 ? '' : `<div class="mug" style="left:88%;top:24%"></div>`);

  others.forEach((p, i) => {
    const k = others.length;
    let x: number, y: number;
    if (mob) {
      const per = k > 3 ? 3 : k, row = Math.floor(i / per), col = i % per, cnt = Math.min(per, k - row * per);
      x = (col + 1) / (cnt + 1) * 100; y = 15 + row * 15.5;
    } else {
      const a = (160 + 220 * (i + 1) / (k + 1)) * Math.PI / 180;
      x = 50 + Math.cos(a) * (k > 3 ? 40 : 38); y = (k > 3 ? 50 : 44) + Math.sin(a) * (k > 3 ? 33 : 30);
    }
    h += `<div class="seat ${s.turn === p ? 'turn' : ''} ${s.out[p] ? 'outseat' : ''}" style="left:${x}%;top:${y}%">${hand(p, ow)}${name(p)}</div>`;
  });

  // O centro fica fixo; em telas baixas sua mão diminui para caber embaixo sem cortar.
  const cy = mob ? (many ? 50 : 42) : (many ? 49 : 46), floor = H - 14 - (v.bottom ?? 0);
  if (!mob) mw = Math.max(50, Math.min(mw, (floor - (cy / 100 * H + cw * 0.75 + 34) - 52) / 2.8));
  const myH = 2 * mw * 1.4 + 52, myY = mob ? H * 0.79 : Math.min(H * 0.8, floor - myH / 2), t = top(s);
  const deckStack = [0, -3, -6].map(o => `<div class="c" style="--w:${cw}px;transform:translate(${o}px,${o}px)"><img alt="" src="${BACK}"></div>`).join('');
  h += `<div class="center" style="--cw:${cw}px;top:${cy}%;left:50%">
    <div class="pile"><div class="stack deck">${deckStack}</div>Monte · ${s.deck.length}</div>
    <div class="pile"><div class="stack">${t ? cardHtml(t, cw, { faceUp: true }) : `<div class="c empty" style="--w:${cw}px"></div>`}</div>Descarte</div></div>`;

  h += `<div class="seat ${s.turn === v.me ? 'turn' : ''}" style="left:50%;top:${myY}px">${hand(v.me, mw)}${name(v.me)}</div>`;

  h += `<div class="topbar" style="${mob ? 'left:8px;right:8px;top:8px' : 'left:2%;top:3%'}"><span class="logo"><b>N</b>ovidade</span><span class="rd">${mob ? 'R' + s.round : 'Rodada ' + s.round}${s.limit !== 50 && !mob ? ' · até ' + s.limit : ''}</span><span style="flex:1"></span><button class="ico" disabled>Regras</button><button class="ico" disabled aria-label="Configurações">⚙</button><button class="ico" disabled aria-label="Histórico">☰</button></div>`;
  h += `<button class="bater" disabled style="${mob ? 'left:10px;bottom:62px' : 'right:2%;bottom:4%'}">Bater</button>`;
  root.innerHTML = h;
}
