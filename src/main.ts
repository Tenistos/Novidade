/**
 * Etapa 1: página de verificação do motor de regras.
 * Mostra o resultado dos testes automáticos (gerado na publicação) e permite
 * simular partidas inteiras no navegador, com jogadas aleatórias válidas.
 */
import './style.css';
import * as G from './engine/game';

const app = document.getElementById('app')!;
const esc = (t: string) => t.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

app.innerHTML = `
  <h1 class="logo"><b>N</b>ovidade</h1>
  <p class="sub">Construção do jogo de verdade.</p>
  <span class="stage">Etapa 1 de 9 · motor de regras</span>
  <h2>Testes das regras</h2>
  <p>Cada item abaixo é uma regra do REGRAS.md conferida por um teste automático, rodado a cada nova versão publicada.</p>
  <div id="tests">Carregando…</div>
  <h2>Simulação</h2>
  <p>Joga partidas inteiras no seu aparelho, com jogadas aleatórias (inclusive poderes, cortes e batidas), e confere que nada quebra.</p>
  <button id="run">Simular 300 partidas</button>
  <div class="sim" id="sim"></div>
  <p class="note">Ainda não há mesa nem cartas na tela: elas chegam na Etapa 2.</p>`;

type TR = { assertionResults: { ancestorTitles: string[]; title: string; status: string }[] };
fetch(`${import.meta.env.BASE_URL}testes.json`).then(r => r.json()).then((j: { numPassedTests: number; numFailedTests: number; testResults: TR[] }) => {
  const groups = new Map<string, { title: string; status: string }[]>();
  j.testResults.forEach(f => f.assertionResults.forEach(a => {
    const g = a.ancestorTitles[0] ?? 'Outros';
    groups.set(g, [...(groups.get(g) ?? []), a]);
  }));
  document.getElementById('tests')!.innerHTML = `
    <div class="summary"><div class="pill ok"><b>${j.numPassedTests}</b>passaram</div><div class="pill ${j.numFailedTests ? 'bad' : ''}"><b>${j.numFailedTests}</b>falharam</div></div>
    ${[...groups].map(([g, items]) => `<div class="group"><h3>${esc(g[0].toUpperCase() + g.slice(1))}</h3><ul>${items.map(t => `<li><span class="${t.status === 'passed' ? 'ok' : 'bad'}">${t.status === 'passed' ? '✔' : '✘'}</span><span>${esc(t.title)}</span></li>`).join('')}</ul></div>`).join('')}`;
}).catch(() => { document.getElementById('tests')!.textContent = 'O relatório dos testes aparece depois da publicação.'; });

const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

/** Joga uma partida inteira só com jogadas válidas escolhidas ao acaso. */
function simulate(players: number, limit: number) {
  const s = G.newGame({ players, limit });
  let steps = 0, rounds = 1, cuts = 0, powers = 0, knocks = 0;
  while (s.phase !== 'matchEnd') {
    if (++steps > 200000) throw new Error('Partida não terminou');
    if (s.phase === 'roundEnd') { G.nextRound(s); rounds++; continue; }
    const p = s.turn;
    if (s.phase === 'turn') {
      if (G.canKnockNow(s) && Math.random() < 0.08) { G.knock(s, p); knocks++; continue; }
      G.draw(s, p); continue;
    }
    if (s.phase === 'holding') {
      const slots = s.hands[p].map((c, i) => (c ? i : -1)).filter(i => i >= 0);
      if (slots.length && Math.random() < 0.5) G.swapHeld(s, p, pick(slots)); else G.discardHeld(s, p);
      continue;
    }
    if (s.phase === 'power') {
      powers++;
      const pw = s.power!;
      const targets: [number, number][] = [];
      G.alive(s).forEach(q => { if (q !== s.knocker) s.hands[q].forEach((c, i) => c && targets.push([q, i])); });
      if (pw.step === 'look' && targets.length && Math.random() < 0.8) { G.powerLook(s, p, ...pick(targets)); continue; }
      if (pw.step === 'swap' && Math.random() < 0.6) {
        const a = pick(targets), others = targets.filter(t => t[0] !== a?.[0]);
        if (a && others.length && G.powerSwap(s, p, a, pick(others)).ok) continue;
      }
      G.powerSkip(s, p); continue;
    }
    if (s.phase === 'cut') {
      if (Math.random() < 0.3) {
        const cutter = pick(G.alive(s)), targets: [number, number][] = [];
        G.alive(s).forEach(q => s.hands[q].forEach((c, i) => c && targets.push([q, i])));
        if (targets.length && G.cut(s, cutter, ...pick(targets)).ok) { cuts++; continue; }
      }
      G.closeCutWindow(s); continue;
    }
    if (s.phase === 'give') {
      const g = s.give!, mine = s.hands[g.cutter].map((c, i) => (c ? i : -1)).filter(i => i >= 0);
      G.giveCard(s, g.cutter, pick(mine)); continue;
    }
  }
  return { rounds, cuts, powers, knocks, winners: s.winners!.length };
}

document.getElementById('run')!.addEventListener('click', () => {
  const out = document.getElementById('sim')!;
  const t0 = performance.now();
  let games = 0, rounds = 0, cuts = 0, powers = 0, knocks = 0, shared = 0, errors = 0, first = '';
  for (let i = 0; i < 300; i++) {
    try {
      const r = simulate(2 + (i % 5), i % 2 ? 30 : 50);
      games++; rounds += r.rounds; cuts += r.cuts; powers += r.powers; knocks += r.knocks; if (r.winners > 1) shared++;
    } catch (e) { errors++; first ||= String(e); }
  }
  const ms = Math.round(performance.now() - t0);
  out.innerHTML = `<table>
    <tr><td>Partidas completas (2 a 6 jogadores)</td><td>${games}</td></tr>
    <tr><td>Rodadas jogadas</td><td>${rounds}</td></tr>
    <tr><td>Cortes tentados</td><td>${cuts}</td></tr>
    <tr><td>Poderes usados</td><td>${powers}</td></tr>
    <tr><td>Batidas</td><td>${knocks}</td></tr>
    <tr><td>Vitórias divididas</td><td>${shared}</td></tr>
    <tr><td>Erros</td><td class="${errors ? 'bad' : 'ok'}">${errors}</td></tr>
    <tr><td>Tempo</td><td>${ms} ms</td></tr></table>${first ? `<p class="bad">${esc(first)}</p>` : ''}`;
});
