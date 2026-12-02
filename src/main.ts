/**
 * Etapa 2: a mesa e as cartas, paradas. Uma barra de conferência embaixo
 * troca o número de jogadores, vira todas as cartas e põe uma carta no descarte.
 * Essa barra some quando o turno ficar jogável (Etapa 3).
 */
import './ui/game.css';
import * as G from './engine/game';
import { renderTable } from './ui/table';

const app = document.getElementById('app')!;
app.className = 'game';
app.innerHTML = '<div id="table" style="position:absolute;inset:0"></div><div class="devbar" id="dev"></div>';
const table = document.getElementById('table')!;
const dev = document.getElementById('dev')!;

const NAMES = ['Você', 'Ana', 'Bruno', 'Caio', 'Duda', 'Edu'];
const LEVELS = ['', 'Taverneiro', 'Taverneiro', 'Taverneiro', 'Taverneiro', 'Taverneiro'];
let players = 4, faces = false, state = deal();

function deal() {
  const s = G.newGame({ players, dealer: players - 1 });
  s.discard.push(s.deck.pop()!); // uma carta no descarte para ver o desenho
  return s;
}

function draw() {
  renderTable(table, state, { names: NAMES, levels: LEVELS, me: 0, showFaces: faces, bottom: app.clientWidth < 600 ? 0 : 52 });
  dev.innerHTML = `<b>Etapa 2</b><span class="lg">Jogadores:</span> ${[2, 3, 4, 5, 6].map(n => `<button data-n="${n}" aria-pressed="${n === players}">${n}</button>`).join('')}
    <button data-f aria-pressed="${faces}">${faces ? 'Esconder' : 'Mostrar'}<span class="lg"> cartas</span></button><button data-new>Dar<span class="lg"> de novo</span></button>`;
}

dev.addEventListener('click', e => {
  const b = (e.target as HTMLElement).closest('button');
  if (!b) return;
  if (b.dataset.n) { players = +b.dataset.n; state = deal(); }
  else if ('f' in b.dataset) faces = !faces;
  else if ('new' in b.dataset) state = deal();
  draw();
});
new ResizeObserver(draw).observe(app);
draw();
