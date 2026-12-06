import { describe, it, expect, beforeEach } from 'vitest';
import { portrait, READY, FACES, HAIR, HATS, CLOTHES, ITEMS, BASE } from './ui/vitral';
import { prof, isUnlocked, buy, grant, PRICES, SHOP } from './profile';

describe('Retratos em vitral', () => {
  it('desenha os 15 personagens prontos sem valores quebrados', () => {
    expect(READY.length).toBe(15);
    for (const c of READY) {
      const svg = portrait(c, {});
      expect(svg.startsWith('<svg')).toBe(true);
      expect(svg).not.toMatch(/undefined|NaN/);
    }
  });

  it('qualquer combinação de rosto, cabelo, chapéu, roupa e objeto desenha sem erro', () => {
    let seed = 11;
    const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const pick = (o: object) => { const k = Object.keys(o); return k[Math.floor(r() * k.length)]; };
    for (let i = 0; i < 200; i++) {
      const c = { ...BASE, face: pick(FACES), hair: pick(HAIR), hat: pick(HATS), clothes: pick(CLOTHES), item: pick(ITEMS), beard: ['nenhuma', 'cheia', 'longa', 'cavanhaque', 'porfazer'][i % 5], stache: ['nenhum', 'fino', 'cheio', 'bigodao'][i % 4], extras: i % 3 ? [] : ['tapaolho', 'mascara', 'oculos'] };
      for (const ex of ['neutro', 'feliz', 'surpreso', 'confiante']) expect(portrait(c, { ex })).not.toMatch(/undefined|NaN/);
    }
  });
});

describe('Peças liberadas, cacos e Oficina', () => {
  beforeEach(() => { prof.cacos = 0; prof.owned = []; prof.ach = []; });

  it('peças dos adversários são livres; as da Oficina, só com a compra', () => {
    expect(isUnlocked('Ana', 'hat', 'lenco')).toBe(true);
    expect(isUnlocked(undefined, 'hat', 'nada')).toBe(true);
    expect(isUnlocked('O Rei', 'hat', 'coroa')).toBe(false);
    prof.cacos = 900;
    expect(buy('O Rei')).toBe(true);
    expect(prof.cacos).toBe(0);
    expect(isUnlocked('O Rei', 'hat', 'coroa')).toBe(true);
  });

  it('não compra sem cacos suficientes nem duas vezes', () => {
    prof.cacos = PRICES['O Bardo'] - 1;
    expect(buy('O Bardo')).toBe(false);
    prof.cacos = 2000;
    expect(buy('O Bardo')).toBe(true);
    expect(buy('O Bardo')).toBe(false);
  });

  it('peças de conquista vêm com o medalhão certo', () => {
    expect(isUnlocked('conquista', 'bg', 'raios')).toBe(false);
    expect(grant('cadeia')).toBe(true);
    expect(grant('cadeia')).toBe(false);
    expect(isUnlocked('conquista', 'bg', 'raios')).toBe(true);
    expect(isUnlocked('conquista', 'chumbo', 'ouro')).toBe(false);
  });

  it('a Oficina tem as dez janelas com preço', () => {
    expect(SHOP.map(c => c.name).sort()).toEqual(Object.keys(PRICES).sort());
  });
});
