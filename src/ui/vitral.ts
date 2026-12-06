// @ts-nocheck
/**
 * Retratos em vitral (personagens). Porte do protótipo aprovado (prototipos/fase9-montador.html):
 * peças que se ajustam às medidas de cada rosto. Gera o desenho como texto SVG; quem usa
 * na mesa pinta uma vez como imagem (ver portraitImage em src/ui/portraits.ts).
 * O arquivo dispensa a checagem de tipos: são dados de desenho e montagem de texto.
 */
/* textura do vidro já pintada (imagem), gerada uma vez em portraits.ts; sem ela, cada retrato gera a sua */
export const NOISE = { url: '' };

/* =================== cores =================== */
const mix = (a, b, f) => { const p = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * f).toString(16).padStart(2, '0')).join(''); };
const shade = (h, f) => mix(h, '#000000', f), light = (h, f) => mix(h, '#ffffff', f);
const SKINS = [['Clara', '#f6d2b0'], ['Pêssego', '#f0c49c'], ['Areia', '#e6b088'], ['Mel', '#d9a07a'], ['Canela', '#b07650'], ['Café', '#7e5034']];
const HAIRS = [['Ruivo', '#a6431f'], ['Castanho', '#5a3620'], ['Preto', '#2a1a12'], ['Loiro', '#d8a640'], ['Acaju', '#7a2a24'], ['Grisalho', '#9a9a96'], ['Branco', '#efece2'], ['Azul-noite', '#2a3260', 'A Feiticeira']];
const GLASS = [['Vermelho', '#b0232b'], ['Azul', '#2c58aa'], ['Verde', '#2f7a42'], ['Roxo', '#6a3a8c'], ['Âmbar', '#b8741c'], ['Turquesa', '#1f7a7a'], ['Marrom', '#7a4422'], ['Cinza', '#4c5f78'], ['Creme', '#e6d8b8'], ['Noite', '#26304c'],
  ['Rubi', '#c8102e', 'A Rainha'], ['Cobalto', '#1a3ec8', 'O Cavaleiro'], ['Ouro', '#e0a81a', 'O Rei'], ['Verde-garrafa', '#0f5a3a', 'A Caçadora']];
const LEADS = { preto: '#141210', prata: '#6f747e', ouro: '#8a6418' };
const METALS = { ouro: ['#b78a3a', '#f0cf80'], prata: ['#a8b0bc', '#eef2f8'], ferro: ['#4e525a', '#8a8e96'], 'ouro real': ['#e8b84a', '#fff1b8'] };

/* =================== geometria =================== */
const circ = (x, y, r) => `M${x} ${y} m-${r} 0 a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 -${2 * r} 0`;
const ell = (x, y, rx, ry) => `M${x} ${y} m-${rx} 0 a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 -${2 * rx} 0`;
/* estica um caminho só na horizontal, em torno do centro (x = 120); aceita M L C Q H V Z */
function scaleX(d, k) {
  if (k === 1) return d;
  let cmd = '', i = 0;
  return d.match(/[MLCQHVZ]|-?[\d.]+/g).map(t => {
    if (/[A-Z]/.test(t)) { cmd = t; i = 0; return t; }
    let v = +t; const isX = cmd === 'H' || (cmd !== 'V' && i % 2 === 0); i++;
    if (isX) v = 120 + (v - 120) * k;
    return +v.toFixed(2);
  }).join(' ');
}
const BODY = 'M22 300 C26 252 66 228 120 226 C174 228 214 252 218 300 Z';
const NECK = 'M104 196 L136 196 L140 236 L100 236 Z';
/* rostos: contorno e medidas (largura da testa tw, largura nos olhos ew, olhos, boca, queixo, orelhas) */
const FACES = {
  oval: { name: 'Oval', p: ell(120, 154, 46, 56), tw: 30, ew: 45, eyeY: 146, dx: 18, s: .95, my: 188, chin: 210, jaw: 36, ears: [[75, 150], [165, 150]] },
  coracao: { name: 'Coração', p: 'M120 98 C152 98 170 120 170 144 C170 174 148 200 120 212 C92 200 70 174 70 144 C70 120 88 98 120 98 Z', tw: 40, ew: 48, eyeY: 148, dx: 19, s: 1, my: 186, chin: 212, jaw: 26, ears: [[71, 150], [169, 150]] },
  quadrado: { name: 'Quadrado', p: 'M76 98 H164 Q176 98 176 112 V178 Q176 206 150 210 H90 Q64 206 64 178 V112 Q64 98 76 98 Z', tw: 56, ew: 56, eyeY: 142, dx: 20, s: .85, my: 194, chin: 210, jaw: 54, ears: [[64, 150], [176, 150]] },
  triangulo: { name: 'Triângulo', p: 'M72 108 C72 98 168 98 168 108 C168 156 142 200 120 214 C98 200 72 156 72 108 Z', tw: 48, ew: 44, eyeY: 140, dx: 19, s: 1, my: 186, chin: 214, jaw: 22, ears: [[74, 132], [166, 132]] },
  redondo: { name: 'Redondo', p: 'M120 98 C152 98 172 120 172 150 C172 182 150 206 120 206 C90 206 68 182 68 150 C68 120 88 98 120 98 Z', tw: 42, ew: 52, eyeY: 148, dx: 18, s: 1, my: 184, chin: 206, jaw: 42, ears: [[68, 152], [172, 152]] },
  comprido: { name: 'Comprido', p: 'M94 104 C94 96 146 96 146 104 L150 178 C150 204 136 218 120 218 C104 218 90 204 90 178 Z', tw: 26, ew: 27, eyeY: 140, dx: 13, s: .72, my: 192, chin: 218, jaw: 28, ears: [[90, 146], [150, 146]] },
  pera: { name: 'Pera', p: 'M100 98 C106 92 134 92 140 98 C154 114 180 142 180 172 C180 200 154 214 120 214 C86 214 60 200 60 172 C60 142 86 114 100 98 Z', tw: 24, ew: 38, eyeY: 140, dx: 16, s: .85, my: 196, chin: 214, jaw: 58, ears: [[62, 170], [178, 170]] },
  losango: { name: 'Losango', p: 'M120 96 C132 96 158 128 162 142 L150 194 L120 216 L90 194 L78 142 C82 128 108 96 120 96 Z', tw: 22, ew: 40, eyeY: 146, dx: 17, s: .9, my: 188, chin: 216, jaw: 30, ears: [[80, 150], [160, 150]] },
  largo: { name: 'Largo', p: ell(120, 152, 52, 54), tw: 38, ew: 52, eyeY: 142, dx: 18, s: .85, my: 186, chin: 206, jaw: 46, ears: [[68, 152], [172, 152]] },
  anguloso: { name: 'Anguloso', p: 'M84 110 L120 100 L156 110 L160 160 L138 206 L102 206 L80 160 Z', tw: 36, ew: 40, eyeY: 148, dx: 17, s: .9, my: 188, chin: 206, jaw: 28, ears: [[82, 146], [158, 146]] },
};

/* =================== peças =================== */
/* cada peça recebe o "kit" do retrato: medidas do rosto (F), cores e as funções de desenho */
const HAIR = {
  careca: { name: 'Careca', shine: true },
  curto: { name: 'Curto',
    back: k => k.g(k.X(`M62 152 C56 98 86 78 120 78 C154 78 184 98 178 152 C172 128 160 112 120 110 C80 112 68 128 62 152 Z`), k.hairC),
    fringe: () => 'M0 0 H240 V114 C210 112 180 112 160 122 C148 110 128 112 118 124 C104 110 84 112 72 124 C56 114 30 114 0 114 Z' },
  cachos: { name: 'Cachos do lado', src: 'O Bardo',
    back: k => k.g(k.X(`M68 140 C62 96 88 82 120 82 C152 82 178 96 172 140 C166 118 150 106 120 106 C90 106 74 118 68 140 Z`), k.hairC),
    around: k => { const [[lx, ly], [rx, ry]] = k.F.ears; return [-20, 0, 20, 38].map((d, i) => k.g(circ(lx - 2 + (i === 3 ? 6 : 0), ly + d, 12), k.hairC, [], 3.4) + k.g(circ(rx + 2 - (i === 3 ? 6 : 0), ry + d, 12), k.hairC, [], 3.4)).join(''); },
    fringe: () => 'M0 0 H240 V106 C180 104 150 112 120 108 C90 112 60 104 0 106 Z' },
  trancas: { name: 'Tranças', src: 'Ana',
    back: k => k.g(k.X(`M66 150 C60 100 88 80 120 80 C152 80 180 100 174 150 C168 128 156 114 120 112 C84 114 72 128 66 150 Z`), k.hairC),
    shoulder: k => { const [[lx, ly], [rx, ry]] = k.F.ears; return [0, 1, 2, 3, 4].map(i => k.g(ell(lx + 8 - i, ly + 26 + i * 16, 11, 10), k.hairC, [], 3.4) + k.g(ell(rx - 8 + i, ry + 26 + i * 16, 11, 10), k.hairC, [], 3.4)).join(''); },
    fringe: () => 'M0 0 H240 V132 C200 128 164 118 126 104 L114 104 C76 118 40 128 0 132 Z' },
  longo: { name: 'Longo', src: 'A Feiticeira',
    back: k => k.g(k.X(`M64 152 C58 98 86 76 120 76 C154 76 182 98 176 152 C170 126 156 112 120 110 C84 112 70 126 64 152 Z`), k.hairC),
    shoulder: k => k.g(k.X('M66 140 C56 190 60 238 76 262 L104 238 C94 206 92 172 96 140 Z'), k.hairC, [k.X('M80 170 L80 236')]) + k.g(k.X('M174 140 C184 190 180 238 164 262 L136 238 C146 206 148 172 144 140 Z'), k.hairC, [k.X('M160 170 L160 236')]),
    fringe: () => 'M0 0 H240 V150 C206 140 170 122 126 102 L114 102 C70 122 34 140 0 150 Z' },
  coque: { name: 'Coque', src: 'A Rainha',
    back: k => k.g(circ(120, 74, 19), k.hairC) + k.g(k.X(`M66 152 C60 102 88 82 120 82 C152 82 180 102 174 152 C168 128 154 114 120 114 C86 114 72 128 66 152 Z`), k.hairC),
    fringe: () => 'M0 0 H240 V118 C190 110 150 106 120 108 C90 106 50 110 0 118 Z' },
  cacheado: { name: 'Cacheado', src: 'Duda',
    back: k => [[72, 124, 22], [82, 96, 22], [108, 78, 22], [132, 78, 22], [158, 96, 22], [168, 124, 22], [64, 152, 18], [176, 152, 18], [68, 178, 16], [172, 178, 16]].map(([x, y, r]) => k.g(circ(+k.X(`M${x} 0`).split(' ')[1], y, r), k.hairC, [], 3.4)).join(''),
    fringe: () => { let d = 'M0 0 H240 V116'; for (let x = 240; x > 0; x -= 20) d += ` Q${x - 10} 132 ${x - 20} 116`; return d + ' Z'; } },
  espetado: { name: 'Espetado', src: 'O Alquimista',
    back: k => k.g(k.X('M66 150 L54 118 L76 122 L70 90 L94 106 L98 72 L116 96 L130 68 L140 98 L162 78 L158 108 L182 102 L170 128 L188 140 L172 152 Z'), k.hairC),
    fringe: () => { let d = 'M0 0 H240 V112'; for (let x = 240, up = 1; x > 0; x -= 16, up ^= 1) d += ` L${x - 8} ${up ? 102 : 116} L${x - 16} 112`; return d + ' Z'; } },
};
const EYES = { grandes: 'Grandes', pequenos: 'Pequenos', semicerrados: 'Misteriosos', serios: 'Sérios', felinos: 'Felinos', cilios: 'Com cílios' };
const EYE_SRC = { semicerrados: 'A Cartomante', felinos: 'A Feiticeira', serios: 'Caio' };
const BROWS = { finas: 'Finas', arqueadas: 'Arqueadas', grossas: 'Grossas', retas: 'Retas', bravas: 'Bravas' };
const NOSES = { risco: 'Traço', redondo: 'Redondo', vermelho: 'Vermelho', narigao: 'Narigão', pontudo: 'Pontudo' };
const NOSE_SRC = { vermelho: 'Edu', narigao: 'Bruno', pontudo: 'O Alquimista' };
const MOUTHS = { sorriso: 'Sorriso', sorrisao: 'Sorrisão', reta: 'Séria', canto: 'De canto', labios: 'Lábios' };
const BEARDS = { nenhuma: 'Nenhuma', porfazer: 'Por fazer', cavanhaque: 'Cavanhaque', cheia: 'Cheia', longa: 'Longa' };
const BEARD_SRC = { porfazer: 'Caio', cavanhaque: 'O Bardo', cheia: 'Bruno', longa: 'O Rei' };
const STACHES = { nenhum: 'Nenhum', fino: 'Fino', cheio: 'Cheio', bigodao: 'Bigodão' };
const STACHE_SRC = { fino: 'O Bardo', bigodao: 'Edu' };
const EXTRAS = { bochechas: 'Bochechas', sardas: 'Sardas', cicatriz: 'Cicatriz', tapaolho: 'Tapa-olho', oculos: 'Óculos', mascara: 'Lenço no rosto' };
const EXTRA_SRC = { sardas: 'Ana', cicatriz: 'Caio', tapaolho: 'A Ladra', oculos: 'O Alquimista', mascara: 'A Ladra' };
const EARRINGS = { nenhum: 'Nenhum', argolas: 'Argolas', luas: 'Luas', perolas: 'Pérolas' };
const EARRING_SRC = { argolas: 'Duda', luas: 'A Cartomante', perolas: 'A Rainha' };

/* chapéus: partes atrás da cabeça (back), coladas na cabeça (hug) e por cima (top) */
const HATS = {
  nada: { name: 'Nada' },
  lenco: { name: 'Lenço', src: 'Ana', coversTop: true, hug: k => k.hug(124, k.hatC) + [[-.55, 110], [-.1, 104], [.35, 106], [.7, 116], [.15, 116]].map(([f, y]) => `<circle cx="${120 + f * k.F.tw}" cy="${y}" r="4.2" fill="#f5e6c8"/>`).join('') + k.knot(124) },
  moedas: { name: 'Lenço de moedas', src: 'A Cartomante', coversTop: true, hug: k => k.hug(124, k.hatC) + [-3, -2, -1, 0, 1, 2, 3].map(i => k.g(circ(120 + i * (k.F.tw + 4) / 3.2, 120 - Math.abs(i) * -1.2 - 2, 4.6), '#f6dc84', [], 2.4)).join('') },
  pena: { name: 'Chapéu com pena', src: 'O Bardo', coversTop: true, top: k => {
    const K = x => scaleX(x, k.kt);
    return k.g('M40 108 C76 86 168 82 202 100 C170 114 78 118 40 108 Z', shade(k.hatC, .12))
      + k.g(K('M76 104 C72 66 100 48 126 50 C152 52 168 70 164 100 Z'), k.hatC, [K('M112 52 L106 102'), K('M140 52 L136 100')])
      + k.g(K('M76 92 C104 86 136 84 164 88 L164 100 C136 96 104 98 76 104 Z'), '#e8b84a')
      + k.g('M150 74 C170 46 198 30 222 22 C210 48 186 70 158 88 Z', '#f2ecdc', ['M156 84 C178 60 198 44 218 28']); } },
  feltro: { name: 'Chapéu de feltro', src: 'Edu', coversTop: true, top: k => {
    const K = x => scaleX(x, k.kt);
    return k.g('M62 106 C74 96 166 96 178 106 C166 116 74 116 62 106 Z', shade(k.hatC, .15))
      + k.g(K('M86 104 C84 74 156 74 154 104 Z'), k.hatC, [K('M100 80 L100 104'), K('M140 80 L140 104')])
      + k.g(K('M86 94 C110 90 130 90 154 94 L154 102 C130 98 110 98 86 102 Z'), '#b0232b'); } },
  bruxa: { name: 'Chapéu de bruxa', src: 'A Feiticeira', coversTop: true, top: k => {
    const K = x => scaleX(x, k.kt);
    return k.g(K('M84 114 L124 16 L150 32 L140 58 L156 112 Z'), k.hatC, [K('M98 82 L148 78')])
      + k.g(K('M86 100 L154 98 L156 112 L84 114 Z'), '#e8b84a')
      + k.g('M46 120 C80 104 160 104 194 120 C160 130 80 130 46 120 Z', shade(k.hatC, .1)); } },
  capuz: { name: 'Capuz', src: 'Caio', hideHair: true, hideEars: true,
    back: k => k.g(k.XH('M58 238 C46 160 62 80 120 64 C178 80 194 160 182 238 Z'), k.hatC, [k.XH('M120 64 L120 92')]),
    hug: k => k.ring(k.hatC, k.F.chin - 16) + k.hug(112, k.hatC) },
  elmo: { name: 'Elmo', src: 'O Cavaleiro', hideHair: true, hideEars: true,
    back: k => k.g(k.XH('M62 204 C54 130 68 74 120 68 C172 74 186 130 178 204 Z'), '#b8bcc4', [k.XH('M70 164 L88 164'), k.XH('M170 164 L152 164')]),
    hug: k => k.ring('#b8bcc4', k.F.chin - 12) + k.hug(122, '#8a8e96') + [-.6, 0, .6].map(f => k.ink(`M${120 + f * k.F.tw} 106 L${120 + f * k.F.tw} 118`, 3)).join(''),
    top: k => k.g('M112 70 C102 38 132 20 154 28 C140 38 134 54 130 70 Z', k.hatC) },
  coroa: { name: 'Coroa', src: 'O Rei', top: k => {
    const K = x => scaleX(x, k.kc);
    return k.g(K('M70 112 L66 62 L88 84 L104 52 L120 80 L136 52 L152 84 L174 62 L170 112 C140 104 100 104 70 112 Z'), '#e8b84a', [K('M88 84 L90 106'), K('M120 80 L120 104'), K('M152 84 L150 106')])
      + k.g(K('M70 106 C100 98 140 98 170 106 L170 116 C140 108 100 108 70 116 Z'), '#c8962a')
      + k.g(circ(120, 96, 6), '#c8302c', [], 2.6) + k.g(circ(120 + (94 - 120) * k.kc, 99, 5), '#2a5ab8', [], 2.6) + k.g(circ(120 + (146 - 120) * k.kc, 99, 5), '#2a8a4a', [], 2.6); } },
  tiara: { name: 'Tiara', src: 'A Rainha', top: k => {
    const K = x => scaleX(x, k.ki);
    return k.g(K('M84 116 L96 98 L108 108 L120 86 L132 108 L144 98 L156 116 C140 110 100 110 84 116 Z'), '#e8e4ec', [K('M120 88 L120 112')]) + k.g(circ(120, 102, 5), '#c8102e', [], 2.4); } },
};

const CLOTHES = {
  gibao: { name: 'Gibão', src: 'O Bardo', c: '#b0232b', d: k => k.g(BODY, k.cc, ['M64 300 L84 244', 'M96 300 L104 236', 'M144 300 L136 236', 'M176 300 L156 244']) + k.g('M88 230 Q120 254 152 230 L148 244 Q120 266 92 244 Z', '#e8b84a') },
  corpete: { name: 'Vestido e corpete', src: 'Ana', c: '#2f7a42', d: k => k.g(BODY, k.cc, ['M70 300 L88 246', 'M170 300 L152 246']) + k.g('M84 236 L120 300 L156 236 Q120 250 84 236 Z', '#f1e4c6') + k.g('M98 252 L142 252 L134 300 L106 300 Z', shade(k.cc, .28), ['M106 262 L134 270', 'M134 262 L106 270', 'M108 280 L132 288', 'M132 280 L108 288']) },
  colete: { name: 'Camisa e colete', src: 'Bruno', c: '#7a4422', d: k => k.g(BODY, '#ebdfc2', ['M120 236 L120 300']) + k.g('M22 300 C26 256 56 234 96 228 L108 300 Z', k.cc, ['M42 268 L100 262']) + k.g('M218 300 C214 256 184 234 144 228 L132 300 Z', k.cc, ['M198 268 L140 262']) },
  manto: { name: 'Manto de viagem', src: 'Caio', c: '#4a5f46', d: k => k.g(BODY, k.cc, ['M120 232 L120 300']) + k.g('M22 300 C26 258 52 236 90 230 L100 300 Z', shade(k.cc, .22)) + k.g('M218 300 C214 258 188 236 150 230 L140 300 Z', shade(k.cc, .22)) + k.g(circ(120, 244, 10), '#e8b84a') },
  xale: { name: 'Xale', src: 'Duda', c: '#1f7a7a', d: k => k.g(BODY, '#c0392b') + k.g('M22 300 C28 258 60 236 100 232 L120 270 L140 232 C180 236 212 258 218 300 Z', k.cc, ['M52 254 L80 300', 'M188 254 L160 300', 'M100 232 L96 300', 'M140 232 L144 300']) + [[68, 272], [112, 286], [170, 272], [134, 292]].map(([x, y]) => k.g(`M${x} ${y - 8} L${x + 7} ${y} L${x} ${y + 8} L${x - 7} ${y} Z`, '#e8b84a', [], 2.6)).join('') },
  avental: { name: 'Avental', src: 'Edu', c: '#5a6ea8', d: k => k.g(BODY, k.cc, ['M120 236 L120 300']) + k.g('M84 238 L156 238 L162 300 L78 300 Z', '#f4efe2', ['M84 262 L156 262']) + k.ink('M84 238 L70 232 M156 238 L170 232', 4) },
  couro: { name: 'Couro e capa', src: 'A Caçadora', c: '#3a6a3a', d: k => k.g(BODY, '#5a3a22') + k.g('M22 300 C30 256 66 232 108 228 L120 250 L132 228 C174 232 210 256 218 300 Z', k.cc) },
  manchado: { name: 'Manto manchado', src: 'O Alquimista', c: '#4a3a7a', d: k => k.g(BODY, k.cc, ['M120 232 L120 300']) + k.g(ell(78, 272, 11, 7), '#7ac06a', [], 2.6) + k.g(ell(150, 284, 9, 6), '#e8b84a', [], 2.6) + k.g(ell(96, 250, 6, 4), '#c8302c', [], 2.4) },
  armadura: { name: 'Armadura', src: 'O Cavaleiro', c: '#b0232b', d: k => k.g('M22 300 C24 240 50 216 80 212 L160 212 C190 216 216 240 218 300 Z', k.cc) + k.g('M40 300 C44 258 76 234 120 232 C164 234 196 258 200 300 Z', '#a8acb4', ['M120 236 L120 300', 'M58 272 L182 272']) + k.g(ell(60, 248, 26, 18), '#c4c8d0', ['M42 248 L78 248']) + k.g(ell(180, 248, 26, 18), '#c4c8d0', ['M162 248 L198 248']) },
  estrelada: { name: 'Capa estrelada', src: 'A Feiticeira', c: '#2a2466', d: k => k.g(BODY, k.cc) + [[150, 262], [186, 276], [124, 290], [70, 268], [100, 252]].map(([x, y]) => k.g(`M${x} ${y - 7} L${x + 4} ${y} L${x} ${y + 7} L${x - 4} ${y} Z`, '#f4d27a', [], 2)).join('') },
  arminho: { name: 'Manto de arminho', src: 'O Rei', c: '#a8232b', d: k => k.g(BODY, k.cc) + k.g('M36 270 C44 238 80 222 120 222 C160 222 196 238 204 270 C180 252 150 246 120 246 C90 246 60 252 36 270 Z', '#f4f0e6') + [[60, 252], [90, 238], [150, 238], [180, 252]].map(([x, y]) => k.blk(`M${x} ${y} l-3 7 l6 0 Z`)).join('') },
  veludo: { name: 'Vestido de veludo', src: 'A Rainha', c: '#5a1a6a', d: k => k.g(BODY, k.cc, ['M76 300 L92 244', 'M164 300 L148 244']) },
};
/* objetos: atrás do ombro (back) ou na frente (front); o cachimbo segue a boca */
const ITEMS = {
  nenhum: { name: 'Nenhum' },
  caneca: { name: 'Caneca', src: 'Ana', front: k => k.g('M178 236 L210 236 L208 284 L180 284 Z', '#b2b2a8', ['M180 252 L208 252']) + k.g('M174 238 C176 222 192 220 196 226 C200 218 214 220 214 238 Z', '#f8f1e2') },
  cachimbo: { name: 'Cachimbo', src: 'Bruno', front: k => { const y = k.mouthY; return k.g(`M128 ${y} L166 ${y + 12} L164 ${y + 19} L126 ${y + 7} Z`, '#6a3a18') + k.g(`M158 ${y + 4} C154 ${y + 28} 182 ${y + 32} 188 ${y + 16} L188 ${y - 6} L160 ${y - 2} Z`, '#8a4e22', [`M160 ${y + 2} L188 ${y}`]) + `<path d="M178 ${y - 12} C170 ${y - 26} 184 ${y - 34} 176 ${y - 48} C170 ${y - 58} 178 ${y - 66} 174 ${y - 76}" fill="none" stroke="#e4ddd0" stroke-width="4" stroke-linecap="round" opacity=".8"/>`; } },
  alaude: { name: 'Alaúde', src: 'O Bardo', front: k => k.g('M150 300 L188 186 L198 190 L164 300 Z', '#7e4a1c') + k.g('M150 226 C176 216 206 230 208 262 C210 292 180 302 160 292 C138 280 132 236 150 226 Z', '#b5762e', ['M150 232 L178 300', 'M140 262 L206 262']) + k.blk(circ(172, 266, 8)) },
  bola: { name: 'Bola de cristal', src: 'A Cartomante', front: k => k.g(circ(194, 228, 18), '#9ad0e8', ['M184 220 Q190 212 198 214']) + k.g('M178 244 L210 244 L204 256 L184 256 Z', '#7a4a20') },
  martelo: { name: 'Martelo', src: 'O Ferreiro', back: k => k.g('M150 236 L200 120 L208 124 L160 240 Z', '#7a4a20') + k.g('M184 98 L222 114 L214 136 L176 120 Z', '#7a7a80', ['M198 106 L192 126']) },
  falcao: { name: 'Falcão', src: 'A Caçadora', front: k => k.g('M164 244 C154 218 164 194 182 190 C200 188 210 204 208 226 C206 240 194 248 180 248 Z', '#8a6a4a', ['M172 232 L202 230']) + k.g('M174 218 C180 210 196 210 200 220 C196 232 182 234 174 226 Z', '#eadcc0', [], 3) + k.g(circ(188, 186, 13), '#8a6a4a') + k.blk('M182 184 L198 180 L198 190 Z') + '<circle cx="192" cy="185" r="2.6" fill="#f4d27a"/>' + k.g('M200 186 L212 192 L200 196 Z', '#e8b84a', [], 2.6) },
  frasco: { name: 'Frasco', src: 'O Alquimista', front: k => k.g('M176 196 L188 196 L188 212 L176 212 Z', '#cfe6ee') + k.g('M168 212 L196 212 L208 250 Q182 260 156 250 Z', '#7ac06a', ['M162 232 L202 232']) + k.g(circ(181, 186, 5), '#c8f0a8', [], 2.4) + k.g(circ(188, 172, 4), '#c8f0a8', [], 2.4) },
  adaga: { name: 'Adaga', src: 'A Ladra', front: k => k.g('M175 240 L175 196 L180 178 L185 196 L185 240 Z', '#c8ccd4', ['M180 186 L180 236']) + k.g('M164 240 L196 240 L196 248 L164 248 Z', '#e8b84a') + k.g('M176 248 L184 248 L186 276 L174 276 Z', '#5a3a22') },
  corvo: { name: 'Corvo', src: 'A Feiticeira', front: k => k.g('M40 252 C38 224 54 206 74 208 C92 212 98 232 90 250 C80 264 52 266 40 252 Z', '#2a2a36', ['M50 232 L82 236']) + k.g(circ(66, 200, 13), '#2a2a36') + k.g('M54 200 L38 206 L54 208 Z', '#e8b84a', [], 2.4) + '<circle cx="62" cy="197" r="2.8" fill="#f4d27a"/>' },
};
const BGS = {
  losangos: { name: 'Losangos', d: (k, c) => `<defs><pattern id="lz${k.id}" width="34" height="34" patternUnits="userSpaceOnUse" x="0" y="0"><rect width="34" height="34" fill="${light(c, .12)}"/><path d="M17 0 L34 17 L17 34 L0 17 Z" fill="${c}"/><path d="M17 0 L34 17 L17 34 L0 17 Z" fill="none" stroke="${k.L}" stroke-width="2.6"/></pattern></defs><rect width="240" height="300" fill="url(#lz${k.id})"/>${k.fast ? '' : `<rect width="240" height="300" fill="url(#vm${k.id})" opacity=".5"/><rect width="240" height="300" fill="url(#vl${k.id})"/>`}` },
  raios: { name: 'Raios', src: 'conquista', d: (k, c) => { let s = ''; const cx = 120, cy = 110, R = 340, cols = [c, shade(c, .18), light(c, .12), shade(c, .08), light(c, .2)]; for (let i = 0; i < 20; i++) { const a0 = i / 20 * Math.PI * 2, a1 = (i + 1) / 20 * Math.PI * 2; s += k.g(`M${cx} ${cy} L${(cx + Math.cos(a0) * R).toFixed(1)} ${(cy + Math.sin(a0) * R).toFixed(1)} L${(cx + Math.cos(a1) * R).toFixed(1)} ${(cy + Math.sin(a1) * R).toFixed(1)} Z`, cols[i % 5], [], 2.6); } return s + k.g(circ(cx, cy, 70), '#e8b84a', [], 3.4) + k.g(circ(cx, cy, 56), '#f4d27a', [], 2.4); } },
  noite: { name: 'Céu da noite', d: (k, c) => { const sky = [shade(c, .2), shade(c, .35), shade(c, .45), shade(c, .28)]; const P = [[0, 0], [80, 0], [160, 0], [240, 0], [0, 70], [60, 60], [130, 40], [200, 70], [240, 60], [0, 150], [70, 130], [240, 150], [0, 230], [60, 220], [240, 230], [0, 300], [240, 300], [180, 160]]; const T = [[0, 1, 5], [0, 5, 4], [1, 2, 6], [1, 6, 5], [2, 3, 8], [2, 8, 7], [2, 7, 6], [4, 5, 10], [4, 10, 9], [5, 6, 10], [6, 7, 17], [6, 17, 10], [7, 8, 11], [7, 11, 17], [9, 10, 13], [9, 13, 12], [10, 17, 14], [10, 14, 13], [17, 11, 14], [12, 13, 15], [13, 14, 16], [13, 16, 15]]; return T.map((t, i) => k.g(`M${t.map(j => P[j].join(' ')).join(' L')} Z`, sky[i % 4], [], 2.4)).join('') + k.g(circ(196, 52, 22), '#f1e3a8') + k.g(circ(206, 46, 20), sky[1], [], 2.4) + [[36, 40], [96, 22], [28, 110], [222, 128], [214, 196]].map(([x, y]) => k.g(`M${x} ${y - 7} L${x + 4} ${y} L${x} ${y + 7} L${x - 4} ${y} Z`, '#f4d27a', [], 1.6)).join(''); } },
};
const ARCHES = { gotico: ['Gótico', 'M14 300 V132 C14 74 58 34 120 8 C182 34 226 74 226 132 V300 Z'], pleno: ['Pleno', 'M14 300 V122 C14 62 62 16 120 16 C178 16 226 62 226 122 V300 Z'], trilobado: ['Trilobado', 'M14 300 V124 C14 100 30 84 52 82 C54 46 84 20 120 18 C156 20 186 46 188 82 C210 84 226 100 226 124 V300 Z', 'conquista'] };

/* =================== retrato =================== */
let UID = 0;
function portrait(c, o = {}) {
  const fast = !!o.fast, id = ++UID, F = FACES[c.face], L = LEADS[c.chumbo] || LEADS.preto, ex = o.ex || 'neutro';
  const H = HATS[c.hat] || HATS.nada, hideHair = !!H.hideHair, hideEars = !!H.hideEars;
  const g = (d, col, cuts = [], w = 4) => `<path d="${d}" fill="${col}"/>${fast ? '' : `<path d="${d}" fill="url(#vm${id})" opacity=".5"/><path d="${d}" fill="url(#vl${id})"/>`}`
    + cuts.map(q => `<path d="${q}" fill="none" stroke="${L}" stroke-width="${w * .75}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')
    + `<path d="${d}" fill="none" stroke="${L}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const ink = (d, w = 4) => `<path d="${d}" fill="none" stroke="${L}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const blk = d => `<path d="${d}" fill="${L}"/>`;
  const kH = Math.max(.62, Math.min(1.1, (F.ew + 6) / 56));
  const k = { fast, F, g, ink, blk, L, skin: c.skin, hairC: c.hairC, hatC: c.hatC, cc: c.clothesC, id,
    mouthY: F.my + (c.stache === 'bigodao' ? 4 : 0),
    X: d => scaleX(d, kH),
    XH: d => scaleX(d, Math.max(kH, .9)),
    kt: Math.max(.6, Math.min(1.12, (F.tw + 22) / 70)), kc: Math.max(.55, Math.min(1.1, (F.tw + 18) / 56)), ki: Math.max(.6, Math.min(1.2, (F.tw + 6) / 42)),
    /* peça colada na cabeça: o contorno do rosto engrossado, cortado acima de y */
    hug: (y, col) => `<g clip-path="url(#up${id}_${y})"><path d="${F.p}" fill="${L}" stroke="${L}" stroke-width="22" stroke-linejoin="round"/><path d="${F.p}" fill="${col}" stroke="${col}" stroke-width="13" stroke-linejoin="round"/><path d="${F.p}" fill="url(#vm${id})" opacity=".5" stroke="url(#vm${id})" stroke-width="13"/><path d="${F.p}" fill="url(#vl${id})"/></g>`
      + `<g clip-path="url(#ln${id}_${y})"><path d="${F.p}" fill="${L}" stroke="${L}" stroke-width="22"/></g>`,
    /* aba em volta do rosto (capuz e elmo), até a altura y */
    ring: (col, y) => `<g clip-path="url(#up${id}_${y})"><path d="${F.p}" fill="none" stroke="${L}" stroke-width="19" stroke-linejoin="round"/><path d="${F.p}" fill="none" stroke="${col}" stroke-width="11" stroke-linejoin="round"/><path d="${F.p}" fill="none" stroke="url(#vm${id})" stroke-width="11" opacity=".5"/></g>`,
    knot: y => { const x = 120 + F.tw + 2 + (F.ew - F.tw) * .5; return g(`M${x} ${y - 10} C${x + 18} ${y - 20} ${x + 30} ${y - 6} ${x + 20} ${y + 6} C${x + 32} ${y + 12} ${x + 26} ${y + 30} ${x + 12} ${y + 24} C${x + 12} ${y + 16} ${x + 8} ${y + 8} ${x + 4} ${y + 4} Z`, shade(c.hatC, .15)); },
  };
  const clips = new Set();
  const up = y => { clips.add(y); return ''; };
  // os cortes usados pelos chapéus
  [124, 112, 122, F.chin - 16, F.chin - 12].forEach(up);
  const ey = F.eyeY, s = F.s, my = F.my, xs = [120 - F.dx, 120 + F.dx];
  const P = [];

  /* fundo */
  P.push(BGS[c.bg].d(k, c.bgC));
  if (H.back) P.push(H.back(k));
  /* debaixo de chapéu, coque e cabelo espetado ficam presos: aparece só a parte curta */
  const hair = H.coversTop && (c.hair === 'coque' || c.hair === 'espetado') ? { ...HAIR[c.hair], back: HAIR.curto.back } : HAIR[c.hair];
  if (!hideHair && hair.back) P.push(hair.back(k));
  const it = ITEMS[c.item];
  if (it.back) P.push(it.back(k));
  /* roupa e pescoço */
  P.push(CLOTHES[c.clothes].d(k));
  P.push(g(NECK, shade(c.skin, .12)));
  if (!hideHair && hair.shoulder) P.push(hair.shoulder(k));
  /* barba abaixo do queixo */
  if (c.beard === 'cheia' || c.beard === 'longa') {
    const len = c.beard === 'longa' ? 46 : 26, j = F.jaw;
    P.push(g(`M${120 - j} ${F.chin - 24} C${120 - j} ${F.chin + len * .6} ${120 - 16} ${F.chin + len} 120 ${F.chin + len} C${120 + 16} ${F.chin + len} ${120 + j} ${F.chin + len * .6} ${120 + j} ${F.chin - 24} Z`, c.hairC, [`M${120 - j * .45} ${F.chin - 6} L${120 - j * .3} ${F.chin + len * .7}`, `M${120 + j * .45} ${F.chin - 6} L${120 + j * .3} ${F.chin + len * .7}`]));
  }
  /* orelhas e brincos */
  if (!hideEars) {
    F.ears.forEach(([x, y]) => P.push(g(circ(x, y, 11), shade(c.skin, .06))));
    if (!hideHair && hair.around) P.push(hair.around(k));
    const er = c.earrings;
    F.ears.forEach(([x, y]) => {
      if (er === 'argolas') P.push(`<circle cx="${x}" cy="${y + 20}" r="9" fill="none" stroke="${L}" stroke-width="7"/><circle cx="${x}" cy="${y + 20}" r="9" fill="none" stroke="#e8b84a" stroke-width="4"/>`);
      if (er === 'luas') P.push(g(`M${x - 5} ${y + 10} A10 10 0 1 0 ${x + 6} ${y + 26} A8 8 0 1 1 ${x - 5} ${y + 10} Z`, '#dfe6ee', [], 2.6));
      if (er === 'perolas') P.push(g(circ(x, y + 14, 5), '#f4f0ea', [], 2.4));
    });
  } else if (!hideHair && hair.around) P.push('');
  /* rosto */
  P.push(g(F.p, c.skin));
  const ex2 = new Set(c.extras || []);
  if (ex2.has('bochechas') || ex2.has('sardas')) xs.forEach(x => P.push(g(ell(x + (x < 120 ? -6 : 6), ey + 22 * s, 8, 5.5), '#f08c86', [], 2.4)));
  if (ex2.has('sardas')) xs.forEach(x => [[-4, 18], [3, 21], [-1, 25]].forEach(([a, b]) => P.push(`<circle cx="${x + a + (x < 120 ? -4 : 4)}" cy="${ey + b * s}" r="1.8" fill="#8a3a1c"/>`)));
  /* barba sobre o rosto */
  const faceClip = inner => `<g clip-path="url(#fc${id})">${inner}</g>`;
  if (c.beard === 'cheia' || c.beard === 'longa') P.push(faceClip(g(`M0 ${my - 22} C40 ${my - 22} 70 ${my - 28} 92 ${my - 16} C104 ${my - 8} 112 ${my - 10} 120 ${my - 6} C128 ${my - 10} 136 ${my - 8} 148 ${my - 16} C170 ${my - 28} 200 ${my - 22} 240 ${my - 22} L240 300 L0 300 Z`, c.hairC, [`M${120 - F.jaw * .5} ${my + 6} L${120 - F.jaw * .4} ${F.chin}`, `M${120 + F.jaw * .5} ${my + 6} L${120 + F.jaw * .4} ${F.chin}`])));
  if (c.beard === 'porfazer') P.push(faceClip(`<path d="M0 ${my - 20} C60 ${my - 22} 90 ${my - 12} 120 ${my - 10} C150 ${my - 12} 180 ${my - 22} 240 ${my - 20} L240 300 L0 300 Z" fill="${c.hairC}" opacity=".38"/>` + [-30, -20, -10, 0, 10, 20, 30].map((d, i) => `<circle cx="${120 + d}" cy="${my + 12 + (i % 2) * 6}" r="1.6" fill="${shade(c.hairC, .3)}"/>`).join('')));
  if (c.beard === 'cavanhaque') P.push(g(`M111 ${my + 8} L129 ${my + 8} L126 ${F.chin - 2} L120 ${F.chin + 10} L114 ${F.chin - 2} Z`, c.hairC));
  /* franja */
  if (!hideHair && hair.fringe) P.push(faceClip(g(hair.fringe(k), c.hairC)));
  if (c.hair === 'careca') P.push(`<path d="M${120 - F.tw * .7} 114 Q${120 - F.tw * .3} 104 ${120 + F.tw * .05} 106" stroke="#fff" stroke-width="5" opacity=".55" fill="none" stroke-linecap="round"/>`);
  P.push(ink(F.p, 4));
  if (H.hug) P.push(H.hug(k));
  /* olhos */
  const eyeOf = (x, side) => {
    let sc = s * (ex === 'surpreso' ? 1.15 : 1), out = '';
    if (ex === 'feliz') return ink(`M${x - 10 * sc} ${ey + 2} Q${x} ${ey - 10 * sc} ${x + 10 * sc} ${ey + 2}`, 4);
    const st = c.eyes;
    const [rx, ry, pr, py, px] = st === 'pequenos' || st === 'serios' ? [8.5, 8.5, 4.6, 1, 0] : st === 'felinos' ? [11, 9, 5, 1, 2] : [11, 13, 6, 2, 0];
    out += g(ell(x, ey, rx * sc, ry * sc), '#f7f2e6', [], 3.4) + blk(circ(x + px * sc, ey + py * sc, pr * sc)) + `<circle cx="${x + px * sc - 2}" cy="${ey + py * sc - 2.4}" r="${2 * sc}" fill="#fff"/>`;
    if (st === 'semicerrados') out += g(`M${x - 12 * sc} ${ey} C${x - 8 * sc} ${ey - 13 * sc} ${x + 8 * sc} ${ey - 13 * sc} ${x + 12 * sc} ${ey} Z`, c.skin, [], 3);
    if (st === 'serios') out += blk(side < 0 ? `M${x - 11 * sc} ${ey - 10 * sc} L${x + 11 * sc} ${ey - 6 * sc} L${x + 11 * sc} ${ey - 2 * sc} L${x - 11 * sc} ${ey - 5 * sc} Z` : `M${x + 11 * sc} ${ey - 10 * sc} L${x - 11 * sc} ${ey - 6 * sc} L${x - 11 * sc} ${ey - 2 * sc} L${x + 11 * sc} ${ey - 5 * sc} Z`);
    if (st === 'felinos') out += ink(`M${x + side * 11 * sc} ${ey - 1} L${x + side * 17 * sc} ${ey - 7 * sc}`, 3);
    if (st === 'cilios') out += ink(`M${x + side * 9 * sc} ${ey - 9 * sc} L${x + side * 14 * sc} ${ey - 14 * sc} M${x + side * 4 * sc} ${ey - 12 * sc} L${x + side * 7 * sc} ${ey - 18 * sc}`, 2.6);
    if (ex === 'confiante') out += ink(`M${x - 11 * sc} ${ey - 3 * sc} L${x + 11 * sc} ${ey - 3 * sc}`, 3.4);
    return out;
  };
  P.push(eyeOf(xs[0], -1), eyeOf(xs[1], 1));
  /* sobrancelhas */
  const by = ey - 16 * s - (ex === 'surpreso' ? 5 : 0) + (ex === 'confiante' ? 2 : 0);
  xs.forEach((x, i) => {
    const sd = i ? 1 : -1, b = c.brows;
    if (b === 'finas') P.push(ink(`M${x - 12} ${by + 2} Q${x} ${by - 5} ${x + 12} ${by + 1}`, 3.6));
    if (b === 'arqueadas') P.push(ink(`M${x - 12} ${by + 3} Q${x} ${by - 9} ${x + 12} ${by + 2}`, 3.4));
    if (b === 'retas') P.push(ink(`M${x - 12} ${by} L${x + 12} ${by}`, 5));
    if (b === 'bravas') P.push(ink(`M${x - 12} ${by - 4 * sd} L${x + 12} ${by + 4 * sd}`, 5));
    if (b === 'grossas') P.push(g(sd < 0 ? `M${x - 14} ${by + 3} L${x + 12} ${by - 2} L${x + 12} ${by + 7} L${x - 12} ${by + 10} Z` : `M${x + 14} ${by + 3} L${x - 12} ${by - 2} L${x - 12} ${by + 7} L${x + 12} ${by + 10} Z`, c.hairC, [], 3));
  });
  /* nariz */
  const nt = ey + 10 * s, nb = my - 13;
  if (c.nose === 'risco') P.push(ink(`M121 ${nt} L116 ${nb} Q120 ${nb + 4} 125 ${nb + 1}`, 3.4));
  if (c.nose === 'redondo') P.push(g(ell(120, nb - 4, 10, 9), shade(c.skin, .1)));
  if (c.nose === 'vermelho') P.push(g(ell(120, nb - 4, 11, 10), '#e07a6a'));
  if (c.nose === 'narigao') P.push(g(`M112 ${nt} C100 ${nb - 8} 100 ${nb + 4} 113 ${nb + 6} C117 ${nb + 10} 123 ${nb + 10} 127 ${nb + 6} C140 ${nb + 4} 140 ${nb - 8} 128 ${nt} Z`, shade(c.skin, .06)));
  if (c.nose === 'pontudo') P.push(g(`M117 ${nt} L123 ${nt} L131 ${nb + 2} Q120 ${nb + 8} 109 ${nb + 2} Z`, shade(c.skin, .05)));
  /* bigode */
  const st = c.stache;
  if (st === 'fino') P.push(g(`M94 ${my - 5} C104 ${my - 13} 116 ${my - 13} 120 ${my - 9} C124 ${my - 13} 136 ${my - 13} 146 ${my - 5} C136 ${my - 8} 126 ${my - 6} 120 ${my - 6} C114 ${my - 6} 104 ${my - 8} 94 ${my - 5} Z`, c.hairC, [], 3));
  if (st === 'cheio') P.push(g(`M92 ${my - 3} C104 ${my - 14} 114 ${my - 14} 120 ${my - 8} C126 ${my - 14} 136 ${my - 14} 148 ${my - 3} C138 ${my + 4} 128 ${my + 2} 120 ${my - 2} C112 ${my + 2} 102 ${my + 4} 92 ${my - 3} Z`, c.hairC));
  const bm = my - 10;
  if (st === 'bigodao') P.push(g(`M80 ${bm} C90 ${bm - 16} 108 ${bm - 16} 120 ${bm - 8} C132 ${bm - 16} 150 ${bm - 16} 160 ${bm} C166 ${bm + 8} 174 ${bm + 2} 176 ${bm - 6} C178 ${bm + 10} 166 ${bm + 18} 154 ${bm + 12} C142 ${bm + 8} 130 ${bm + 2} 120 ${bm + 2} C110 ${bm + 2} 98 ${bm + 8} 86 ${bm + 12} C74 ${bm + 18} 62 ${bm + 10} 64 ${bm - 6} C66 ${bm + 2} 74 ${bm + 8} 80 ${bm} Z`, c.hairC));
  /* boca */
  const m = k.mouthY;
  const mouthKind = ex === 'feliz' ? 'feliz' : ex === 'surpreso' ? 'o' : ex === 'confiante' ? 'canto' : c.mouth;
  if (mouthKind === 'sorriso') P.push(g(`M104 ${m - 2} Q120 ${m + 15} 136 ${m - 2} Q120 ${m + 6} 104 ${m - 2} Z`, '#8a1f24', [], 3.4));
  if (mouthKind === 'feliz' || mouthKind === 'sorrisao') P.push(g(`M100 ${m - 6} Q120 ${m + 22} 140 ${m - 6} Z`, '#5a1414', [], 3.4) + g(`M104 ${m - 5} L136 ${m - 5} L134 ${m + 2} L106 ${m + 2} Z`, '#f7f2e6', [], 2.4));
  if (mouthKind === 'reta') P.push(ink(`M108 ${m} L132 ${m}`, 4));
  if (mouthKind === 'canto') P.push(ink(`M104 ${m - 2} Q122 ${m + 10} 138 ${m - 6}`, 4));
  if (mouthKind === 'labios') P.push(g(`M106 ${m - 2} Q113 ${m - 7} 120 ${m - 3} Q127 ${m - 7} 134 ${m - 2} Q120 ${m + 11} 106 ${m - 2} Z`, '#a8142e', [], 3));
  if (mouthKind === 'o') P.push(g(ell(120, m + 2, 7, 9), '#5a1414', [], 3.4));
  /* no rosto */
  if (ex2.has('cicatriz')) { const x = xs[0] - 4; P.push(g(`M${x - 6} ${ey + 4} L${x + 10} ${ey + 30} L${x + 6} ${ey + 33} L${x - 10} ${ey + 7} Z`, '#e8857a', [], 2.6) + ink(`M${x - 4} ${ey + 16} L${x + 4} ${ey + 12} M${x} ${ey + 23} L${x + 8} ${ey + 19}`, 2.4)); }
  if (ex2.has('mascara')) P.push(`<g clip-path="url(#dn${id})"><path d="${F.p}" fill="${L}" stroke="${L}" stroke-width="18"/><path d="${F.p}" fill="#7a1f2a" stroke="#7a1f2a" stroke-width="10"/><path d="${F.p}" fill="url(#vm${id})" opacity=".5"/></g>` + ink(`M${120 - F.ew * .7} ${my + 4} L${120 + F.ew * .7} ${my + 4}`, 3));
  if (ex2.has('tapaolho')) { const x = xs[0]; P.push(ink(`M${120 - F.ew - 2} ${ey - 18} L${x - 6} ${ey - 6} M${x + 8} ${ey - 8} L${120 + F.ew + 2} ${ey - 22}`, 4) + g(ell(x, ey + 1, 13 * s + 1, 11 * s + 1), L)); }
  if (ex2.has('oculos')) P.push(xs.map(x => `<circle cx="${x}" cy="${ey}" r="${15 * s}" fill="#cfe6ee" opacity=".35"/><circle cx="${x}" cy="${ey}" r="${15 * s}" fill="none" stroke="${L}" stroke-width="4"/>`).join('') + ink(`M${xs[0] + 15 * s} ${ey - 2} Q120 ${ey - 7} ${xs[1] - 15 * s} ${ey - 2} M${xs[0] - 15 * s} ${ey - 2} L${120 - F.ew - 4} ${ey - 6} M${xs[1] + 15 * s} ${ey - 2} L${120 + F.ew + 4} ${ey - 6}`, 3.4));
  /* chapéu por cima e objeto */
  if (H.top) P.push(H.top(k));
  if (it.front) P.push(it.front(k));
  /* placa */
  const nm = o.plate === false ? '' : (c.name || '');
  if (nm) P.push(g('M46 262 H194 L202 274 L194 286 H46 L38 274 Z', '#e8c46a', [], 3.4) + `<text x="120" y="281" text-anchor="middle" font-family="'Jacquard 24', serif" font-size="${Math.min(20, 280 / Math.max(nm.length, 1))}" fill="#3a1608">${nm.replace(/[&<>"']/g, ch => '&#' + ch.charCodeAt(0) + ';')}</text>`);
  const arch = ARCHES[c.arch][1], M = METALS[c.frame];
  const clipDefs = [...clips].map(y => `<clipPath id="up${id}_${y}"><rect x="-20" y="-20" width="280" height="${y + 20}"/></clipPath><clipPath id="ln${id}_${y}"><rect x="-20" y="${y - 1.8}" width="280" height="3.6"/></clipPath>`).join('')
    + `<clipPath id="dn${id}"><rect x="-20" y="${my - 14}" width="280" height="300"/></clipPath>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${o.vb || '0 0 240 300'}"${o.w ? ` width="${o.w}" height="${o.h}"` : ''} role="img" aria-label="${(c.name || 'Personagem').replace(/"/g, '')} em vitral">
    <defs>${fast ? '' : `${NOISE.url ? '' : `<filter id="vt${id}" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="3" seed="3"/><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -1.3 .85"/></filter>`}<pattern id="vm${id}" width="240" height="300" patternUnits="userSpaceOnUse">${NOISE.url ? `<image href="${NOISE.url}" width="240" height="300"/>` : `<rect width="240" height="300" fill="#fff" filter="url(#vt${id})" opacity=".3"/>`}</pattern><radialGradient id="vl${id}" gradientUnits="userSpaceOnUse" cx="110" cy="100" r="230"><stop offset="0" stop-color="#fff6d8" stop-opacity=".25"/><stop offset=".55" stop-color="#fff6d8" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></radialGradient>`}<clipPath id="ac${id}"><path d="${arch}"/></clipPath><clipPath id="fc${id}"><path d="${F.p}"/></clipPath>${clipDefs}</defs>
    <g clip-path="url(#ac${id})">${P.join('')}</g>
    <path d="${arch}" fill="none" stroke="${L}" stroke-width="12"/><path d="${arch}" fill="none" stroke="${M[0]}" stroke-width="5"/><path d="${arch}" fill="none" stroke="${M[1]}" stroke-width="1.2" opacity=".8"/>
  </svg>`;
}

/* =================== personagens prontos (só com peças) =================== */
const BASE = { name: 'Você', face: 'oval', skin: '#e6b088', hair: 'curto', hairC: '#5a3620', eyes: 'grandes', brows: 'finas', nose: 'risco', mouth: 'sorriso', beard: 'nenhuma', stache: 'nenhum', hat: 'nada', hatC: '#b0232b', extras: [], earrings: 'nenhum', clothes: 'gibao', clothesC: '#b0232b', item: 'nenhum', bg: 'losangos', bgC: '#2c58aa', frame: 'ouro', arch: 'gotico', chumbo: 'preto' };
const R = (name, o) => ({ ...BASE, name, ...o });
const READY = [
  R('Ana', { face: 'coracao', skin: '#f0c49c', hair: 'trancas', hairC: '#a6431f', hat: 'lenco', hatC: '#c8302c', extras: ['sardas'], clothes: 'corpete', clothesC: '#2f7a42', item: 'caneca', bgC: '#6a3a8c' }),
  R('Bruno', { face: 'quadrado', skin: '#d9a07a', hair: 'curto', hairC: '#5a3620', eyes: 'pequenos', brows: 'grossas', nose: 'narigao', mouth: 'reta', beard: 'cheia', stache: 'cheio', clothes: 'colete', clothesC: '#7a4422', item: 'cachimbo', bgC: '#2f7a42' }),
  R('Caio', { face: 'comprido', skin: '#d9a07a', hairC: '#4a2e1c', eyes: 'serios', brows: 'bravas', mouth: 'reta', beard: 'porfazer', hat: 'capuz', hatC: '#4a5f46', extras: ['cicatriz'], clothes: 'manto', clothesC: '#5a6e54', bgC: '#4c5f78' }),
  R('Duda', { face: 'redondo', skin: '#b07650', hair: 'cacheado', hairC: '#2a1a12', eyes: 'cilios', mouth: 'sorrisao', earrings: 'argolas', clothes: 'xale', clothesC: '#1f7a7a', bgC: '#b8741c' }),
  R('Edu', { face: 'pera', skin: '#f0c49c', hair: 'curto', hairC: '#9a9a96', eyes: 'pequenos', brows: 'retas', nose: 'vermelho', stache: 'bigodao', hat: 'feltro', hatC: '#5e4a34', clothes: 'avental', clothesC: '#5a6ea8', bgC: '#7a2a24' }),
  R('O Bardo', { face: 'triangulo', hair: 'cachos', hairC: '#2a1a12', brows: 'arqueadas', mouth: 'canto', beard: 'cavanhaque', stache: 'fino', hat: 'pena', hatC: '#2f8a50', clothes: 'gibao', item: 'alaude', bgC: '#2c58aa' }),
  R('A Cartomante', { face: 'oval', hair: 'longo', hairC: '#2a1a12', eyes: 'semicerrados', brows: 'arqueadas', mouth: 'labios', hat: 'moedas', hatC: '#d8a640', earrings: 'luas', clothes: 'xale', clothesC: '#b0232b', item: 'bola', bgC: '#1f7a7a', frame: 'prata' }),
  R('O Ferreiro', { face: 'quadrado', skin: '#d9a07a', hair: 'careca', hairC: '#c0541c', eyes: 'pequenos', brows: 'grossas', nose: 'redondo', mouth: 'reta', beard: 'cheia', stache: 'cheio', clothes: 'avental', clothesC: '#8a5a3a', item: 'martelo', bgC: '#b8741c', frame: 'ferro' }),
  R('A Caçadora', { face: 'anguloso', skin: '#d9a07a', hairC: '#6a3a1a', eyes: 'felinos', brows: 'bravas', mouth: 'canto', hat: 'capuz', hatC: '#2f6a34', clothes: 'couro', clothesC: '#3a6a3a', item: 'falcao', bgC: '#0f5a3a' }),
  R('O Alquimista', { face: 'comprido', skin: '#f6d2b0', hair: 'espetado', hairC: '#efece2', eyes: 'pequenos', brows: 'grossas', nose: 'pontudo', mouth: 'sorrisao', extras: ['oculos'], clothes: 'manchado', clothesC: '#4a3a7a', item: 'frasco', bgC: '#6a3a8c' }),
  R('A Ladra', { face: 'losango', skin: '#b07650', eyes: 'serios', brows: 'bravas', mouth: 'reta', hat: 'capuz', hatC: '#3a3a48', extras: ['tapaolho', 'mascara'], clothes: 'manto', clothesC: '#2a2a34', item: 'adaga', bgC: '#26304c' }),
  R('O Cavaleiro', { face: 'quadrado', brows: 'retas', hat: 'elmo', hatC: '#c8302c', clothes: 'armadura', clothesC: '#b0232b', bgC: '#7a2a24', frame: 'ferro' }),
  R('A Feiticeira', { face: 'oval', skin: '#f6d2b0', hair: 'longo', hairC: '#d8dce6', eyes: 'felinos', brows: 'arqueadas', mouth: 'labios', hat: 'bruxa', hatC: '#3a2a7a', clothes: 'estrelada', clothesC: '#2a2466', item: 'corvo', bg: 'noite', bgC: '#2a2466', frame: 'prata' }),
  R('O Rei', { face: 'largo', skin: '#f0c49c', hair: 'curto', hairC: '#efece2', eyes: 'pequenos', brows: 'grossas', nose: 'redondo', beard: 'longa', stache: 'cheio', hat: 'coroa', clothes: 'arminho', clothesC: '#a8232b', bgC: '#b8741c', frame: 'ouro real' }),
  R('A Rainha', { face: 'coracao', skin: '#f6d2b0', hair: 'coque', hairC: '#3a1e14', eyes: 'cilios', mouth: 'labios', hat: 'tiara', earrings: 'perolas', clothes: 'veludo', clothesC: '#5a1a6a', bgC: '#c8102e', frame: 'ouro real' }),
];


export { mix, shade, light, SKINS, HAIRS, GLASS, LEADS, METALS, FACES, HAIR, EYES, EYE_SRC, BROWS, NOSES, NOSE_SRC, MOUTHS, BEARDS, BEARD_SRC, STACHES, STACHE_SRC, EXTRAS, EXTRA_SRC, EARRINGS, EARRING_SRC, HATS, CLOTHES, ITEMS, BGS, ARCHES, portrait, BASE, READY };
