/* Simulador sem tela: partidas entre adversários para estudar o equilíbrio (rodar: npx vite-node src/sim.ts). */
import * as G from './engine/game';
import { chooseSwap, wantsKnock, chooseLook, choosePowerSwap, chooseCut, chooseGive, forgetAfterSwap, type Level } from './ai/bots';
import { rankOf } from './engine/cards';

function seeded(seed: number) { let a = seed >>> 0 || 1; return () => ((a = (a * 16807) % 2147483647) / 2147483647); }

type Stats = { matches: number; rounds: number; turns: number; knocks: number; knockLowest: number; knockSelfOut: number; knockTooHigh: number; autoKnock: number;
  cutsOk: number; cutsBad: number; wins: number[]; seats: number[]; roundPts: number[]; maxRounds: number; longRounds: number; powers: number };

export function play(levels: Level[], limit: number, seed: number, st: Stats) {
  const r = seeded(seed), n = levels.length;
  const s = G.newGame({ players: n, limit, rng: r, dealer: Math.floor(r() * n) });
  G.startRound(s, r, true);
  const lv = (p: number) => levels[p];
  let guard = 0, rTurns = 0;
  while (s.phase !== 'matchEnd' && guard++ < 20000) {
    if (s.phase === 'roundEnd') {
      st.rounds++; st.turns += rTurns; if (rTurns > 60) st.longRounds++; rTurns = 0;
      const lr = s.lastResult!;
      lr.points.forEach((pt, p) => { if (!s.out[p] || lr.eliminated.includes(p)) st.roundPts.push(pt); });
      if (lr.knocker !== null) {
        st.knocks++;
        const kp = lr.points[lr.knocker], others = lr.points.filter((_, q) => q !== lr.knocker && (!s.out[q] || lr.eliminated.includes(q)));
        if (others.every(x => kp < x)) st.knockLowest++;
        if (lr.eliminated.includes(lr.knocker)) st.knockSelfOut++;
        if (kp >= 8) st.knockTooHigh++;
      }
      G.nextRound(s, r); continue;
    }
    const p = s.turn, L = lv(p);
    if (s.phase === 'turn') {
      if (G.canKnockNow(s) && wantsKnock(s, p, L)) { G.knock(s, p); continue; }
      G.draw(s, p, r); rTurns++;
      if ((s.phase as G.Phase) !== 'holding') continue;
      const slot = chooseSwap(s, p, L, r);
      if (slot !== null) G.swapHeld(s, p, slot); else G.discardHeld(s, p);
      if ((s.phase as G.Phase) === 'power') {
        st.powers++;
        while ((s.phase as G.Phase) === 'power' && s.power!.step === 'look') {
          const t = chooseLook(s, p, L, r);
          if (!t || !G.powerLook(s, p, t[0], t[1]).ok) { G.powerSkip(s, p); break; }
        }
        if ((s.phase as G.Phase) === 'power') {
          const sw = choosePowerSwap(s, p, L, r);
          if (sw && G.powerSwap(s, p, sw.a, sw.b).ok) forgetAfterSwap(s, [sw.a, sw.b], q => lv(q), r); else G.powerSkip(s, p);
        }
      }
      // janela de corte: cada adversário tenta uma vez, em ordem aleatória
      const order = G.alive(s).sort(() => r() - .5);
      for (const q of order) {
        if ((s.phase as G.Phase) !== 'cut') break;
        const t = chooseCut(s, q, lv(q), r);
        if (!t) continue;
        const top = G.top(s); if (!top || !s.hands[t[0]][t[1]]) continue;
        const res = G.cut(s, q, t[0], t[1], r);
        if (!res.ok) continue;
        if (res.hit) { st.cutsOk++; if ((s.phase as G.Phase) === 'give') G.giveCard(s, q, chooseGive(s, q)); }
        else st.cutsBad++;
        void rankOf;
      }
      if (s.knocker !== null && s.lastTurns.length === G.alive(s).length - 1 && s.knocker !== p) st.autoKnock++;
      G.closeCutWindow(s);
    }
  }
  st.matches++;
  st.maxRounds = Math.max(st.maxRounds, s.round);
  levels.forEach((_, p) => st.seats[p]++);
  (s.winners || []).forEach(p => st.wins[p] += 1 / s.winners!.length);
}

const fresh = (n: number): Stats => ({ matches: 0, rounds: 0, turns: 0, knocks: 0, knockLowest: 0, knockSelfOut: 0, knockTooHigh: 0, autoKnock: 0, cutsOk: 0, cutsBad: 0, wins: Array(n).fill(0), seats: Array(n).fill(0), roundPts: [], maxRounds: 0, longRounds: 0, powers: 0 });
const pct = (a: number, b: number) => (b ? (100 * a / b).toFixed(0) + '%' : '-');

for (const [name, levels, limit] of [
  ['1x1 Taverneiro x Trapaceiro', [1, 2], 50], ['Tv Tv Tr, até 50', [1, 1, 2], 50], ['Tv Tv Tv Tr, até 30', [1, 1, 1, 2], 30],
  ['3 Trapaceiros, até 50', [2, 2, 2], 50], ['4 Trapaceiros, até 50', [2, 2, 2, 2], 50], ['6 Trapaceiros, até 50', [2, 2, 2, 2, 2, 2], 50],
  ['4 Taverneiros, até 30', [1, 1, 1, 1], 30], ['Aprendiz x Taverneiro x Trapaceiro', [0, 1, 2], 50], ['2 de cada nível', [0, 0, 1, 1, 2, 2], 50],
] as [string, Level[], number][]) {
  const st = fresh(levels.length);
  for (let i = 0; i < 600; i++) play(levels, limit, 1000 + i * 7, st);
  const pts = st.roundPts.slice().sort((a, b) => a - b);
  console.log(`\n${name}`);
  console.log(`  rodadas por partida ${(st.rounds / st.matches).toFixed(1)} (máx ${st.maxRounds}) · compras por rodada ${(st.turns / st.rounds).toFixed(1)} · rodadas longas (>60 compras) ${pct(st.longRounds, st.rounds)}`);
  console.log(`  batidas ${pct(st.knocks, st.rounds)} das rodadas · quem bateu tinha a menor soma ${pct(st.knockLowest, st.knocks)} · bateu com 8+ ${pct(st.knockTooHigh, st.knocks)} · bateu e saiu ${pct(st.knockSelfOut, st.knocks)}`);
  console.log(`  cortes certos ${(st.cutsOk / st.rounds).toFixed(2)}/rodada · errados ${(st.cutsBad / st.rounds).toFixed(2)}/rodada · poderes ${(st.powers / st.rounds).toFixed(2)}/rodada`);
  console.log(`  pontos por rodada: mediana ${pts[pts.length >> 1]}, 90% até ${pts[Math.floor(pts.length * .9)]}`);
  console.log(`  vitórias por lugar (nível): ${levels.map((l, p) => `${['A', 'Tv', 'Tr'][l]} ${pct(st.wins[p], st.matches)}`).join(' · ')}`);
}
