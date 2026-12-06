/**
 * Perfil guardado no aparelho: seu personagem, cacos, janelas compradas na Oficina e conquistas.
 * Regras de peças liberadas (PERSONAGENS.md): peças dos adversários são livres desde o começo;
 * as dos personagens da Oficina vêm com a compra; as marcadas "conquista" vêm com as medalhas.
 */
import { BASE, READY } from './ui/vitral';

export type Cfg = typeof BASE;
export const ADVERSARIES = ['Ana', 'Bruno', 'Caio', 'Duda', 'Edu'];

/** Janelas à venda na Oficina do Vidraceiro e o preço em cacos. */
export const PRICES: Record<string, number> = {
  'O Bardo': 400, 'A Cartomante': 450, 'O Ferreiro': 450, 'A Caçadora': 500, 'O Alquimista': 550,
  'A Ladra': 600, 'O Cavaleiro': 750, 'A Feiticeira': 800, 'O Rei': 900, 'A Rainha': 900,
};
export const SHOP: Cfg[] = READY.filter((c: Cfg) => c.name in PRICES);
export const preset = (name: string): Cfg => ({ ...READY.find((c: Cfg) => c.name === name) });

/** Medalhões: cada conquista libera uma peça que não se compra. */
export const ACHIEVEMENTS = [
  { id: 'ouro', name: 'Mão de ouro', desc: 'Terminar uma rodada com 0 pontos.', prize: 'Chumbo de ouro', unlock: 'chumbo:ouro' },
  { id: 'cadeia', name: 'Corte em cadeia', desc: 'Fazer 3 cortes certos na mesma rodada.', prize: 'Fundo de raios', unlock: 'bg:raios' },
  { id: 'batida', name: 'Batida perfeita', desc: 'Bater certo 10 vezes.', prize: 'Arco trilobado', unlock: 'arch:trilobado' },
  { id: 'mestre', name: 'Mestre da taverna', desc: 'Vencer o Trapaceiro 5 vezes.', prize: 'Moldura de prata', unlock: 'frame:prata' },
  { id: 'fregues', name: 'Freguês', desc: 'Jogar 50 partidas.', prize: 'Chumbo de prata', unlock: 'chumbo:prata' },
];

/** Personagem inicial: só peças livres. */
export const DEFAULT_ME: Cfg = { ...BASE, name: 'Você', clothes: 'colete', clothesC: '#2c58aa', bgC: '#b8741c' };

export interface Profile { me: Cfg; cacos: number; owned: string[]; ach: string[]; tut: boolean; winDay: string }
const KEY = 'nov_prof';
export const prof: Profile = { me: { ...DEFAULT_ME }, cacos: 0, owned: [], ach: [], tut: false, winDay: '' };
try {
  const v = JSON.parse(localStorage.getItem(KEY) || 'null');
  if (v) Object.assign(prof, v, { me: { ...DEFAULT_ME, ...v.me } });
} catch { /* sem armazenamento: começa do zero */ }
export const saveProfile = () => { try { localStorage.setItem(KEY, JSON.stringify(prof)); } catch { /* ok */ } };

/** A peça está liberada? `src` é de onde ela vem; `key:val` identifica peças de conquista. */
export function isUnlocked(src: string | undefined, key: string, val: string): boolean {
  if (!src || ADVERSARIES.includes(src)) return true;
  if (src === 'conquista') return ACHIEVEMENTS.some(a => a.unlock === `${key}:${val}` && prof.ach.includes(a.id));
  return prof.owned.includes(src);
}

export function addCacos(n: number) { if (n > 0) { prof.cacos += n; saveProfile(); } }

/** Compra uma janela: desconta os cacos e libera as peças dela. */
export function buy(name: string): boolean {
  const price = PRICES[name];
  if (!price || prof.owned.includes(name) || prof.cacos < price) return false;
  prof.cacos -= price; prof.owned.push(name); saveProfile();
  return true;
}

/** Marca uma conquista; devolve true se for nova. */
export function grant(id: string): boolean {
  if (prof.ach.includes(id)) return false;
  prof.ach.push(id); saveProfile();
  return true;
}
