/** Cartas voando de um lugar a outro da mesa (cópias por cima, sem mexer no desenho). */
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export interface FlyOpts {
  from: Element; to: Element;
  src: string;          // imagem no início do voo
  flipTo?: string;      // vira para esta imagem no meio do voo
  ms?: number;
  lift?: number;        // arco para cima (px)
}

export function fly(root: HTMLElement, o: FlyOpts): Promise<void> {
  if (reduce()) return Promise.resolve();
  const G = root.getBoundingClientRect(), a = o.from.getBoundingClientRect(), b = o.to.getBoundingClientRect();
  const d = document.createElement('div');
  d.className = 'flyc';
  d.style.cssText = `left:${a.left - G.left}px;top:${a.top - G.top}px;width:${a.width}px;height:${a.height}px`;
  const img = document.createElement('img'); img.alt = ''; img.src = o.src; d.appendChild(img);
  root.appendChild(d);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const sc = b.width / a.width, ms = o.ms ?? 460, lift = o.lift ?? Math.min(60, Math.hypot(dx, dy) * 0.15);
  const an = d.animate([
    { transform: 'none' },
    { transform: `translate(${dx / 2}px,${dy / 2 - lift}px) scale(${(1 + sc) / 2 * 1.12}) rotate(-6deg)`, offset: 0.5 },
    { transform: `translate(${dx}px,${dy}px) scale(${sc})` },
  ], { duration: ms, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' });
  if (o.flipTo) setTimeout(() => { img.src = o.flipTo!; }, ms / 2);
  return new Promise(r => { an.onfinish = () => { d.remove(); r(); }; });
}
