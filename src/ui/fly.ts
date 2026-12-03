/**
 * Cartas voando de um lugar a outro da mesa (cópias por cima, sem mexer no desenho).
 * A cópia tem frente e verso iguais aos da mesa (com o linho) e vira em 3D durante o voo.
 */
import { BACK } from './cards';
import { sfx } from './sound';

const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export interface FlyOpts {
  from: Element; to: Element;
  src: string;          // imagem no início do voo (BACK = verso)
  flipTo?: string;      // vira para esta imagem durante o voo
  ms?: number;
  lift?: number;        // arco para cima (px)
  rotEnd?: number;      // inclinação ao pousar (graus), ex.: a carta na mão inclinada
  reveal?: boolean;     // compra: sobe, vira para você já no começo, cresce e assenta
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
  const an = o.reveal
    ? d.animate([
      { transform: 'translate3d(0,0,0) scale(1) rotate(0deg)', easing: 'cubic-bezier(.2,.7,.3,1)' },
      { transform: `translate3d(${dx * 0.45}px,${dy * 0.35 - lift * 1.4}px,0) scale(${Math.max(sc, 1) * 1.28}) rotate(${r - 3}deg)`, offset: 0.55, easing: 'cubic-bezier(.3,0,.2,1)' },
      { transform: `translate3d(${dx}px,${dy}px,0) scale(${sc}) rotate(${r}deg)` },
    ], { duration: ms, fill: 'forwards' })
    : d.animate([
      { transform: 'translate3d(0,0,0) scale(1) rotate(0deg)' },
      { transform: `translate3d(${dx / 2}px,${dy / 2 - lift}px,0) scale(${(1 + sc) / 2 * 1.1}) rotate(${r / 2 - 4}deg)`, offset: 0.5 },
      { transform: `translate3d(${dx}px,${dy}px,0) scale(${sc}) rotate(${r}deg)` },
    ], opt);
  // Na compra a carta termina de virar logo no começo, enquanto sobe.
  if (o.flipTo) (d.firstElementChild as HTMLElement).animate(
    [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(180deg)' }],
    { duration: o.reveal ? ms * 0.5 : ms, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' });
  await an.finished;
  // Some só no próximo quadro, quando a mesa já foi redesenhada por baixo.
  requestAnimationFrame(() => requestAnimationFrame(() => d.remove()));
}

/**
 * Troca de lugar (poder do Valete e do Rei): as duas cartas viradas voam uma para o
 * lugar da outra, em arcos opostos, com uma linha dourada ligando os dois lugares.
 */
export async function swapFly(root: HTMLElement, ea: HTMLElement, eb: HTMLElement): Promise<void> {
  sfx('whoosh');
  if (reduce()) return;
  const G = root.getBoundingClientRect(), ra = ea.getBoundingClientRect(), rb = eb.getBoundingClientRect();
  const ca = [ra.left - G.left + ra.width / 2, ra.top - G.top + ra.height / 2], cb = [rb.left - G.left + rb.width / 2, rb.top - G.top + rb.height / 2];
  const NS = 'http://www.w3.org/2000/svg', line = document.createElementNS(NS, 'svg');
  line.setAttribute('class', 'swapline');
  line.innerHTML = `<line x1="${ca[0]}" y1="${ca[1]}" x2="${cb[0]}" y2="${cb[1]}"/><circle cx="${ca[0]}" cy="${ca[1]}" r="8"/><circle cx="${cb[0]}" cy="${cb[1]}" r="8"/>`;
  root.appendChild(line);
  ea.style.visibility = 'hidden'; eb.style.visibility = 'hidden';
  const lift = Math.min(110, Math.hypot(cb[0] - ca[0], cb[1] - ca[1]) * 0.22);
  await Promise.all([
    fly(root, { from: ea, to: eb, src: BACK, ms: 1000, lift }),
    fly(root, { from: eb, to: ea, src: BACK, ms: 1000, lift: -lift }),
  ]);
  line.classList.add('fade');
  setTimeout(() => line.remove(), 700);
}
