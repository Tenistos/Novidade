/**
 * Telas do personagem: Perfil, Montador e Oficina do Vidraceiro.
 * Só montam o HTML; as ações (data-a) são tratadas em main.ts.
 */
import * as V from './vitral';
import { prof, isUnlocked, PRICES, SHOP, ACHIEVEMENTS, type Cfg } from '../profile';

const esc = (t: unknown) => String(t).replace(/[&<>"']/g, ch => '&#' + ch.charCodeAt(0) + ';');
type Opt = [string, string, string | undefined];
const opts = (obj: Record<string, string | { name: string; src?: string }>, src: Record<string, string> = {}): Opt[] =>
  Object.entries(obj).map(([k, v]) => [k, typeof v === 'string' ? v : v.name, typeof v === 'string' ? src[k] : v.src]);
const colors = (list: string[][]): Opt[] => list.map(([n, h, src]) => [h, n, src]);
const FACE_VB = '44 54 152 176', HEAD_VB = '20 10 200 230', FULL = '0 0 240 300';
type Cat = [key: string, title: string, list: Opt[], vb: string, multi?: boolean];
const GROUPS: [string, Cat[]][] = [
  ['Rosto', [['face', 'Formato', opts(V.FACES), FACE_VB], ['skin', 'Pele', colors(V.SKINS), 'sw'], ['eyes', 'Olhos', opts(V.EYES, V.EYE_SRC), FACE_VB],
    ['brows', 'Sobrancelhas', opts(V.BROWS), FACE_VB], ['nose', 'Nariz', opts(V.NOSES, V.NOSE_SRC), FACE_VB], ['mouth', 'Boca', opts(V.MOUTHS), FACE_VB]]],
  ['Cabelo', [['hair', 'Cabelo', opts(V.HAIR), HEAD_VB], ['hairC', 'Cor do cabelo', colors(V.HAIRS), 'sw'],
    ['beard', 'Barba', opts(V.BEARDS, V.BEARD_SRC), FACE_VB], ['stache', 'Bigode', opts(V.STACHES, V.STACHE_SRC), FACE_VB]]],
  ['Acessórios', [['hat', 'Na cabeça', opts(V.HATS), HEAD_VB], ['hatC', 'Cor do chapéu', colors(V.GLASS), 'sw'],
    ['extras', 'No rosto (pode marcar vários)', opts(V.EXTRAS, V.EXTRA_SRC), FACE_VB, true], ['earrings', 'Brincos', opts(V.EARRINGS, V.EARRING_SRC), FACE_VB], ['item', 'Objeto', opts(V.ITEMS), FULL]]],
  ['Roupa', [['clothes', 'Roupa', opts(V.CLOTHES), FULL], ['clothesC', 'Cor da roupa', colors(V.GLASS), 'sw']]],
  ['Janela', [['bg', 'Fundo', opts(V.BGS), FULL], ['bgC', 'Cor do fundo', colors(V.GLASS), 'sw'],
    ['frame', 'Moldura', [['ouro', 'Ouro', undefined], ['prata', 'Prata', 'conquista'], ['ferro', 'Ferro', 'O Ferreiro'], ['ouro real', 'Ouro real', 'O Rei']], FULL],
    ['arch', 'Arco', Object.entries(V.ARCHES as unknown as Record<string, [string, string, string?]>).map(([k, [n, , src]]) => [k, n, src]), FULL],
    ['chumbo', 'Chumbo', [['preto', 'Preto', undefined], ['prata', 'Prata', 'conquista'], ['ouro', 'Ouro', 'conquista']], FULL]]],
];
/** Onde uma peça trancada pode ser conseguida. */
export function whereFrom(key: string, val: string, src: string): string {
  if (src === 'conquista') { const a = ACHIEVEMENTS.find(x => x.unlock === `${key}:${val}`); return a ? `Medalhão “${a.name}”: ${a.desc.toLowerCase()}` : 'Vem com uma conquista.'; }
  return `Vem com ${src}: compre na Oficina do Vidraceiro (${PRICES[src]} cacos).`;
}
export function findOpt(key: string, val: string): Opt | undefined {
  for (const [, cats] of GROUPS) for (const [k, , list] of cats) if (k === key) return list.find(o => o[0] === val);
  return undefined;
}

/** Estado do montador enquanto está aberto. */
export const M = { draft: null as Cfg | null, hist: [] as string[], tab: 0, ex: 'neutro', msg: '' };
/** Estado da Oficina. */
export const O = { confirm: '', msg: '' };

const LOCK = '<svg class="lk" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 7V5a4 4 0 0 1 8 0v2" fill="none" stroke="currentColor" stroke-width="2"/><rect x="2.5" y="7" width="11" height="8" rx="1.5" fill="currentColor"/></svg>';
const head = (title: string, back = 'sback') => `<header class="shead"><button class="btn ghost" data-a="${back}">Voltar</button><h2>${title}</h2><span class="cacos" title="Cacos">${glassChip()} ${prof.cacos} cacos</span></header>`;
const glassChip = () => '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 8 L9 2 L17 6 L15 16 L6 18 Z" fill="#4aa3c8" stroke="#141210" stroke-width="2"/><path d="M9 2 L10 10 L3 8 M10 10 L17 6 M10 10 L15 16 M10 10 L6 18" stroke="#141210" stroke-width="1.4" fill="none"/></svg>';

/* ---------------- Perfil ---------------- */
const MEDAL_GLYPH: Record<string, string> = { ouro: '8', cadeia: '✂', batida: '✓', mestre: '♛', fregues: '∞' };
const MEDAL_COLOR: Record<string, string> = { ouro: '#e0a81a', cadeia: '#2c58aa', batida: '#2f7a42', mestre: '#a8b0bc', fregues: '#b0232b' };
const medal = (id: string, on: boolean) => `<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="26" fill="${on ? MEDAL_COLOR[id] : '#2a211b'}" stroke="#141210" stroke-width="5"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M30 30 L${30 + 26 * Math.cos(i * Math.PI / 4)} ${30 + 26 * Math.sin(i * Math.PI / 4)}" stroke="#141210" stroke-width="1.6" opacity="${on ? .5 : .8}"/>`).join('')}<circle cx="30" cy="30" r="14" fill="${on ? '#f4e6c8' : '#3a2e24'}" stroke="#141210" stroke-width="3"/><text x="30" y="36" text-anchor="middle" font-size="16" font-weight="700" fill="${on ? '#3a1608' : '#5a4a3a'}" font-family="Atkinson Hyperlegible, sans-serif">${MEDAL_GLYPH[id]}</text><circle cx="30" cy="30" r="26" fill="none" stroke="${on ? '#f0cf80' : '#5a4a32'}" stroke-width="1.6"/></svg>`;

export interface StatsView { matches: number; wins: number; rounds: number; roundsWon: number; bestRound: number | null; cutsOk: number; cutsBad: number; knocks: number; knocksRight: number }
export function perfilHtml(st: StatsView): string {
  const row = (t: string, v: string | number) => `<tr><td>${t}</td><td>${v}</td></tr>`;
  return `<div class="screen" role="dialog" aria-label="Perfil"><div class="scr">${head('Perfil')}
    <div class="pgrid">
      <div class="pbig">${V.portrait(prof.me, {})}
        <div class="row"><button class="btn" data-a="montar">Montar personagem</button><button class="btn ghost" data-a="oficina">Oficina do Vidraceiro</button></div></div>
      <div>
        <h3>Medalhões</h3>
        <div class="medals">${ACHIEVEMENTS.map(a => { const on = prof.ach.includes(a.id); return `<div class="medal ${on ? 'on' : ''}">${medal(a.id, on)}<div><b>${a.name}</b><small>${a.desc}</small><small class="prize">${on ? 'Liberou' : 'Libera'}: ${a.prize}</small></div></div>`; }).join('')}</div>
        <h3>Estatísticas</h3>
        <table class="stats">${row('Partidas', st.matches)}${row('Vitórias', st.wins)}${row('Rodadas com a menor soma', `${st.roundsWon} de ${st.rounds}`)}${row('Menor soma numa rodada', st.bestRound ?? '—')}${row('Cortes certos', st.cutsOk)}${row('Cortes errados', st.cutsBad)}${row('Batidas certas', `${st.knocksRight} de ${st.knocks}`)}${row('Janelas compradas', `${prof.owned.length} de ${SHOP.length}`)}</table>
      </div>
    </div></div></div>`;
}

/* ---------------- Montador ---------------- */
export function montadorHtml(): string {
  const cur = M.draft!;
  const tiles = GROUPS[M.tab][1].map(([key, title, list, vb, multi]) => `<div class="cat"><h3>${title}</h3><div class="mtiles">${list.map(([val, name, src]) => {
    const on = multi ? (cur[key as keyof Cfg] as unknown as string[] || []).includes(val) : cur[key as keyof Cfg] === val;
    const open = isUnlocked(src, key, val);
    const next = multi ? (on ? cur[key as keyof Cfg] : [...((cur[key as keyof Cfg] as unknown as string[]) || []), val]) : val;
    const pic = vb === 'sw' ? `<span class="sw" style="background:${val}"></span>` : V.portrait({ ...cur, [key]: next }, { vb, plate: false, fast: true });
    return `<button class="mtile ${open ? '' : 'locked'}" data-a="mset" data-k="${key}" data-v="${esc(val)}" ${multi ? 'data-m="1"' : ''} ${src ? `data-src="${esc(src)}"` : ''} aria-pressed="${on}" ${open ? '' : 'aria-disabled="true"'}>${pic}${open ? '' : LOCK}<b>${esc(name)}</b>${src && !['Ana', 'Bruno', 'Caio', 'Duda', 'Edu'].includes(src) ? `<small>★ ${esc(src === 'conquista' ? 'Medalhão' : src)}</small>` : ''}</button>`;
  }).join('')}</div></div>`).join('');
  return `<div class="screen" role="dialog" aria-label="Montar personagem"><div class="scr">${head('Montar personagem', 'mcancel')}
    <div class="bench">
      <div class="left">
        <div class="mbig">${V.portrait(cur, { ex: M.ex })}</div>
        <div class="row">${[['neutro', 'Neutro'], ['feliz', 'Feliz'], ['surpreso', 'Surpreso'], ['confiante', 'Confiante']].map(([k, t]) => `<button class="chip" data-a="mex" data-v="${k}" aria-pressed="${M.ex === k}">${t}</button>`).join('')}</div>
        <label class="mname">Nome na placa <input id="mnm" maxlength="14" value="${esc(cur.name)}" autocomplete="off"></label>
        <div class="row"><button class="btn ghost" data-a="mrnd">Sortear</button><button class="btn ghost" data-a="mundo" ${M.hist.length ? '' : 'disabled'}>Desfazer</button><button class="btn" data-a="mok">Pronto</button></div>
        ${M.msg ? `<p class="mmsg" role="status">${M.msg}</p>` : ''}
      </div>
      <div>
        <div class="mtabs" role="tablist">${GROUPS.map(([t], i) => `<button class="mtab" role="tab" data-a="mtab" data-v="${i}" aria-selected="${M.tab === i}">${t}</button>`).join('')}</div>
        ${tiles}
      </div>
    </div></div></div>`;
}
/** Sorteia só entre as peças liberadas. */
export function randomUnlocked(name: string): Cfg {
  const out: Record<string, unknown> = { ...V.BASE, name };
  for (const [, cats] of GROUPS) for (const [key, , list, , multi] of cats) {
    const ok = list.filter(([v, , src]) => isUnlocked(src, key, v));
    if (multi) out[key] = ok.filter(() => Math.random() < .14).map(o => o[0]);
    else {
      let pool = ok;
      if (key === 'beard' && Math.random() < .55) pool = ok.filter(o => o[0] === 'nenhuma');
      if (key === 'stache' && Math.random() < .6) pool = ok.filter(o => o[0] === 'nenhum');
      if (key === 'hat' && Math.random() < .35) pool = ok.filter(o => o[0] === 'nada');
      if (key === 'item' && Math.random() < .3) pool = ok.filter(o => o[0] === 'nenhum');
      if (key === 'chumbo') pool = ok.filter(o => o[0] === 'preto');
      out[key] = pool[Math.floor(Math.random() * pool.length)][0];
    }
  }
  return out as Cfg;
}

/* ---------------- Oficina do Vidraceiro ---------------- */
export function oficinaHtml(): string {
  return `<div class="screen" role="dialog" aria-label="Oficina do Vidraceiro"><div class="scr">${head('Oficina do Vidraceiro')}
    <p class="lead">Cada janela comprada libera todos os vidros dela para você montar o seu personagem. Os cacos vêm das partidas: rodadas, menor soma, cortes certos, batidas certas e vitórias.</p>
    ${O.msg ? `<p class="mmsg" role="status">${O.msg}</p>` : ''}
    <div class="shop">${SHOP.map(c => {
      const price = PRICES[c.name], own = prof.owned.includes(c.name), can = prof.cacos >= price, conf = O.confirm === c.name;
      const act = own ? `<button class="btn ghost" data-a="ouse" data-v="${esc(c.name)}">Usar este personagem</button>`
        : conf ? `<span class="ask">Comprar por ${price} cacos?</span><div class="row"><button class="btn" data-a="oyes" data-v="${esc(c.name)}">Comprar</button><button class="btn ghost" data-a="ono">Agora não</button></div>`
        : `<button class="btn" data-a="obuy" data-v="${esc(c.name)}" ${can ? '' : 'disabled'}>${can ? `Comprar · ${price}` : `Faltam ${price - prof.cacos} cacos`}</button>`;
      return `<div class="ware ${own ? 'own' : ''}">${V.portrait(c, {})}<b>${esc(c.name)}</b><small>${own ? 'Sua · vidros liberados' : `${price} cacos`}</small>${act}</div>`;
    }).join('')}</div></div></div>`;
}
