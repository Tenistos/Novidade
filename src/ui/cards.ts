/** Imagens das cartas: faces clássicas de domínio público (assets/LICENCA-CARTAS.md) e o verso em treliça. */
import CARTAS from './cartas.json';
import type { CardId } from '../engine/cards';
import { label } from '../engine/cards';

/** Os arquivos usam o valor antes do naipe (ex.: 'HA' = Ás de copas), igual ao motor. */
const SVG = CARTAS as Record<string, string>;

const uri = (s: string) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);

const BACK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 140"><defs><pattern id="p" width="8" height="8" patternUnits="userSpaceOnUse" x="7" y="7"><rect width="8" height="8" fill="#6e1e1a"/>${[[4, 4], [0, 0], [8, 0], [0, 8], [8, 8]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="none" stroke="#d9a640" stroke-width=".5" opacity=".85"/>`).join('')}<circle cx="4" cy="4" r=".9" fill="#d9a640"/></pattern></defs><rect width="100" height="140" fill="#6e1e1a"/><rect x="7" y="7" width="86" height="126" rx="3" fill="url(#p)"/><rect x="7" y="7" width="86" height="126" rx="3" fill="none" stroke="#d9a640" stroke-width="1.4"/><rect x="34" y="56" width="32" height="28" rx="2" fill="#6e1e1a" stroke="#d9a640" stroke-width="1"/><path d="M50 60l8 10-8 10-8-10z" fill="#d9a640"/><path d="M50 64l4.6 6-4.6 6-4.6-6z" fill="#6e1e1a"/></svg>`;
export const BACK = uri(BACK_SVG);

const cache = new Map<string, string>();
/** Face da carta; o 8 tem fundo dourado porque vale zero. */
export function face(id: CardId): string {
  let u = cache.get(id);
  if (!u) {
    const svg = SVG[id];
    if (!svg) throw new Error('Carta desconhecida: ' + id);
    u = uri(svg.replace('fill="#fff"', `fill="${id.slice(1) === '8' ? '#f3dc9a' : '#fbf7ee'}"`));
    cache.set(id, u);
  }
  return u;
}

/** HTML de uma carta (virada ou não) com largura em pixels. */
export function cardHtml(id: CardId | null, w: number, opts: { faceUp?: boolean; cls?: string; attrs?: string; inner?: string } = {}): string {
  if (!id) return `<div class="c empty" style="--w:${w}px" ${opts.attrs ?? ''}></div>`;
  const up = !!opts.faceUp;
  return `<div class="c ${up ? 'face' : ''} ${opts.cls ?? ''}" style="--w:${w}px" ${opts.attrs ?? ''}><img alt="${up ? label(id) : 'Carta virada'}" src="${up ? face(id) : BACK}">${opts.inner ?? ''}</div>`;
}
