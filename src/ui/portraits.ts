/**
 * Retratos na mesa: cada retrato é pintado uma vez como imagem (PNG) e guardado,
 * para redesenhar a mesa sem custo. Também os efeitos do vitral: rachaduras,
 * janela vazia de quem saiu e os cacos caindo na eliminação.
 */
import { portrait, NOISE } from './vitral';

const W = 240, H = 300, SCALE = 1.5;
const cache = new Map<string, string>();
const pending = new Set<string>();
let notify: () => void = () => { /* nada */ };
/** Avisa quando um retrato terminou de pintar (para redesenhar a mesa). */
export const onPortraitReady = (fn: () => void) => { notify = fn; };

/** Imagem pronta do retrato, ou null enquanto pinta (aí chama onPortraitReady quando terminar). */
export function portraitImage(c: object, ex = 'neutro'): string | null {
  const key = JSON.stringify(c) + '|' + ex;
  const hit = cache.get(key);
  if (hit) return hit;
  if (!pending.has(key)) { pending.add(key); queue.push(() => paint(key, c, ex)); pump(); }
  return null;
}

/* um retrato de cada vez, para não disputar com as animações da mesa */
const queue: (() => Promise<void>)[] = [];
let running = false;
/** Pinta a textura do vidro uma vez só (a parte mais cara de cada retrato) e guarda como imagem. */
async function makeNoise() {
  if (NOISE.url) return;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="300"><filter id="n" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="3" seed="3"/><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -1.3 .85"/></filter><rect width="240" height="300" fill="#fff" filter="url(#n)" opacity=".3"/></svg>`;
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  try {
    await img.decode();
    const cv = document.createElement('canvas'); cv.width = 240; cv.height = 300;
    cv.getContext('2d')!.drawImage(img, 0, 0);
    NOISE.url = cv.toDataURL('image/png');
  } catch { /* fica a textura gerada em cada retrato */ }
}

async function pump() {
  if (running) return;
  running = true;
  await makeNoise();
  // entre um retrato e outro, espera o navegador ficar livre (não atrapalha animações)
  const idle = () => new Promise<void>(r => ('requestIdleCallback' in window ? requestIdleCallback(() => r(), { timeout: 400 }) : setTimeout(r, 30)));
  while (queue.length) { await idle(); await queue.shift()!(); }
  running = false;
}

async function paint(key: string, c: object, ex: string) {
  const svg = portrait({ ...c, name: '' }, { ex, plate: false, w: W * SCALE, h: H * SCALE });
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  try { await img.decode(); } catch { pending.delete(key); return; }
  let url = img.src;
  try {
    const cv = document.createElement('canvas');
    cv.width = W * SCALE; cv.height = H * SCALE;
    cv.getContext('2d')!.drawImage(img, 0, 0);
    const blob = await new Promise<Blob | null>(r => cv.toBlob(r, 'image/png'));
    if (blob) url = URL.createObjectURL(blob);
  } catch { /* fica a imagem do próprio desenho */ }
  cache.set(key, url);
  pending.delete(key);
  notify();
}

const ARCH = 'M14 300 V132 C14 74 58 34 120 8 C182 34 226 74 226 132 V300 Z';

/** Janela vazia e escura de quem foi eliminado. */
export const EMPTY_WINDOW = `<svg viewBox="0 0 240 300" aria-hidden="true"><path d="${ARCH}" fill="#120d0a"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${14 + i * 30} 300 L${14 + i * 30} 120" stroke="#2a211b" stroke-width="3"/>`).join('')}<path d="M14 200 H226 M14 140 H226" stroke="#2a211b" stroke-width="3"/><path d="${ARCH}" fill="none" stroke="#141210" stroke-width="12"/><path d="${ARCH}" fill="none" stroke="#5a4a32" stroke-width="5"/></svg>`;

/** Rachaduras finas sobre o vidro: cada erro de corte acrescenta uma (até 10). */
export function cracks(n: number, seed: number): string {
  if (n <= 0) return '';
  let a = (seed * 9301 + 49297) % 233280 || 1;
  const r = () => (a = (a * 16807) % 2147483647) / 2147483647;
  let d = '';
  for (let i = 0; i < Math.min(10, n); i++) {
    let x = 40 + r() * 160, y = 60 + r() * 200;
    d += `M${x.toFixed(1)} ${y.toFixed(1)}`;
    const ang = r() * Math.PI * 2;
    for (let k = 0; k < 4; k++) {
      const t = ang + (r() - .5) * 1.2, len = 14 + r() * 22;
      x += Math.cos(t) * len; y += Math.sin(t) * len;
      d += ` L${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    d += ` M${(x - 8).toFixed(1)} ${(y - 4).toFixed(1)} l${(r() * 16 - 8).toFixed(1)} ${(r() * 16 - 8).toFixed(1)}`;
  }
  return `<svg class="crk" viewBox="0 0 240 300" aria-hidden="true"><clipPath id="ck${seed}"><path d="${ARCH}"/></clipPath><g clip-path="url(#ck${seed})" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="#000" stroke-opacity=".45" stroke-width="3.2"/><path d="${d}" stroke="#f4f0e6" stroke-opacity=".75" stroke-width="1.3"/></g></svg>`;
}

/** O vitral se quebra: pedaços da imagem caem girando sobre a mesa. */
export function shatter(root: HTMLElement, b: DOMRect, url: string) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const R = root.getBoundingClientRect();
  const cols = 4, rows = 5, pts: number[][][] = [];
  for (let y = 0; y <= rows; y++) { pts.push([]); for (let x = 0; x <= cols; x++) pts[y].push([x / cols * 100 + (x % cols ? (Math.random() - .5) * 14 : 0), y / rows * 100 + (y % rows ? (Math.random() - .5) * 12 : 0)]); }
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const q = [pts[y][x], pts[y][x + 1], pts[y + 1][x + 1], pts[y + 1][x]];
    [[q[0], q[1], q[2]], [q[0], q[2], q[3]]].forEach(tri => {
      const d = document.createElement('div');
      d.className = 'shard';
      d.style.cssText = `left:${b.left - R.left}px;top:${b.top - R.top}px;width:${b.width}px;height:${b.height}px;background-image:url("${url}");clip-path:polygon(${tri.map(p => `${p[0]}% ${p[1]}%`).join(',')})`;
      root.appendChild(d);
      const cx = tri.reduce((s, p) => s + p[0], 0) / 3 - 50;
      d.animate([
        { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
        { transform: `translate(${cx * .9 + (Math.random() - .5) * 30}px,${b.height * (1.2 + Math.random())}px) rotate(${(Math.random() - .5) * 140}deg)`, opacity: 0 },
      ], { duration: 900 + Math.random() * 600, delay: Math.random() * 180, easing: 'cubic-bezier(.4,0,.8,.6)', fill: 'forwards' })
        .finished.then(() => d.remove());
    });
  }
}
