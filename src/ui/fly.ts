/**
 * Cartas voando de um lugar a outro da mesa (cópias por cima, sem mexer no desenho).
 * A cópia tem frente e verso iguais aos da mesa (com o linho) e vira em 3D durante o voo.
 */
import { BACK } from './cards';

const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export interface FlyOpts {
  from: Element; to: Element;
  src: string;          // imagem no início do voo (BACK = verso)
  flipTo?: string;      // vira para esta imagem durante o voo
  ms?: number;
  lift?: number;        // arco para cima (px)
  rotEnd?: number;      // inclinação ao pousar (graus), ex.: a carta na mão inclinada
}

const decoded = new Set<string>();
/** Garante a imagem pronta antes do voo, para não piscar nem travar. */
async function ready(src: string) {
  if (decoded.has(src)) return;
  const i = new Image(); i.src = src;
  try { await Promise.race([i.decode(), new Promise(r => setTimeout(r, 120))]); } catch { /* segue */ }
  decoded.add(src);
}
export const preload = (srcs: string[]) => Promise.all(srcs.map(ready));

const side = (src: string, back: boolean) =>
  `<div class="c ${src === BACK ? '' : 'face'} side ${back ? 'flipside' : ''}" style="--w:100%"><img alt="" src="${src}"></div>`;

export async function fly(root: HTMLElement, o: FlyOpts): Promise<void> {
  if (reduce()) return;
  await preload(o.flipTo ? [o.src, o.flipTo] : [o.src]);
  const G = root.getBoundingClientRect(), a = o.from.getBoundingClientRect(), b = o.to.getBoundingClientRect();
  // Tamanho real (sem a inclinação) de origem e destino.
  const wa = (o.from as HTMLElement).offsetWidth || a.width, wb = (o.to as HTMLElement).offsetWidth || b.width;
  const d = document.createElement('div');
  d.className = 'flyc';
  d.style.cssText = `left:${a.left + a.width / 2 - G.left - wa / 2}px;top:${a.top + a.height / 2 - G.top - wa * 0.7}px;width:${wa}px;height:${wa * 1.4}px`;
  d.innerHTML = `<div class="flin">${side(o.src, false)}${o.flipTo ? side(o.flipTo, true) : ''}</div>`;
  root.appendChild(d);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const sc = wb / wa, ms = o.ms ?? 520, lift = o.lift ?? Math.min(70, Math.hypot(dx, dy) * 0.18), r = o.rotEnd ?? 0;
  const opt: KeyframeAnimationOptions = { duration: ms, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' };
  const an = d.animate([
    { transform: 'translate3d(0,0,0) scale(1) rotate(0deg)' },
    { transform: `translate3d(${dx / 2}px,${dy / 2 - lift}px,0) scale(${(1 + sc) / 2 * 1.1}) rotate(${r / 2 - 4}deg)`, offset: 0.5 },
    { transform: `translate3d(${dx}px,${dy}px,0) scale(${sc}) rotate(${r}deg)` },
  ], opt);
  if (o.flipTo) (d.firstElementChild as HTMLElement).animate(
    [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(180deg)' }],
    { ...opt, easing: 'cubic-bezier(.5,0,.3,1)' });
  await an.finished;
  // Some só no próximo quadro, quando a mesa já foi redesenhada por baixo.
  requestAnimationFrame(() => requestAnimationFrame(() => d.remove()));
}
