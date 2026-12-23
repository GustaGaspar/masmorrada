// Reforços de monstro (o mesmo mascote em 9 versões) e cartas de subir nível
(function () {
'use strict';
const VERDE = '#3fb89a', CHIFRE = '#f4e4b4', BR = '#f6f1e0', OURO = '#f2c23a', PELE = '#f0c4a0', PI = Math.PI;

// ----- mascote: bolota de chifrinhos. o: x, y (centro do corpo), s (escala), cor, chifre (tamanho), olhos, ro, boca [tipo, w, h, opções, dy], bochecha, pes -----
const FORMA = [[-46, 4], [-40, -28], [0, -46], [40, -28], [46, 4], [38, 36], [0, 46], [-38, 36]];
const pos = o => ({ cx: o.x == null ? 100 : o.x, cy: o.y == null ? 106 : o.y, s: o.s || 1.5 });
const forma = o => { const { cx, cy, s } = pos(o); return FORMA.map(q => [cx + q[0] * s, cy + q[1] * s]); };
const lwDe = s => Math.max(3, Math.min(4.5, 3 * s));
function chifres(k, o) {
  const { cx, cy, s } = pos(o), h = o.chifre == null ? 1 : o.chifre;
  if (h) for (const d of [-1, 1]) {
    k.blob([[cx + d * 13 * s, cy - 36 * s], [cx + d * (24 + 8 * h) * s, cy - (38 + 24 * h) * s, 1], [cx + d * 38 * s, cy - 26 * s]], CHIFRE, { lw: lwDe(s) });
    k.risco([[cx + d * (21 + 4 * h) * s, cy - (38 + 8 * h) * s], [cx + d * (30 + 4 * h) * s, cy - (36 + 6 * h) * s]], '#c8b47a', 1.6 * s);
  }
}
function corpo(k, o) {
  const { cx, cy, s } = pos(o), cor = o.cor || VERDE, lw = lwDe(s);
  if (o.pes !== false) for (const d of [-1, 1]) k.oval(cx + d * 20 * s, cy + 46 * s, 15 * s, 7.5 * s, k.mix(cor, '#000000', .3), { lw });
  chifres(k, o);
  for (const d of [-1, 1]) k.oval(cx + d * 45 * s, cy - 4 * s, 7 * s, 9 * s, cor, { lw });
  k.blob(forma(o), cor, { lw });
  k.oval(cx, cy + 29 * s, 25 * s, 13 * s, k.mix(cor, '#ffffff', .5), { lw: 0 });
}
function cara(k, o) {
  const { cx, cy, s } = pos(o), cor = o.cor || VERDE;
  if (o.olhos !== false) k.olhos(cx, cy - 12 * s, 17 * s, (o.ro || 12) * s, Object.assign({ pele: cor, olhar: [0, .2] }, o.olhos));
  const b = o.boca === undefined ? ['sorriso', 22, 5] : o.boca;
  if (b) k.boca(cx, cy + (b[4] || 9) * s, b[1] * s, b[2] * s, b[0], b[3]);
  if (o.bochecha !== false) for (const d of [-1, 1]) k.oval(cx + d * 32 * s, cy + 5 * s, 6 * s, 3.5 * s, '#ff8a9a', { lw: 0, a: .6 });
}
const bicho = (k, o) => { corpo(k, o); cara(k, o); };

// ----- ajudantes -----
const seta = (k, x, y, s, cor) => k.poli([[x, y - 17 * s], [x + 13 * s, y - 2 * s], [x + 5 * s, y - 2 * s], [x + 5 * s, y + 15 * s], [x - 5 * s, y + 15 * s], [x - 5 * s, y - 2 * s], [x - 13 * s, y - 2 * s]], cor || '#ffe14a', { lw: 3 });
const torre = (k, x, y, s) => k.grupo({ x, y, s }, () => {
  k.caixa(-9, -32, 18, 32, 1, '#b8b0a8', { lw: 2.8 });
  for (const d of [-9, -2, 5]) k.caixa(d - 1, -39, 6, 8, 1, '#b8b0a8', { lw: 2.4 });
  k.caixa(-3, -24, 6, 8, 3, '#2a1a14', { lw: 0 }).caixa(-4, -10, 8, 10, 3, '#6a4222', { lw: 2 });
});
// mão fechada com o polegar para cima
const joinha = (k, x, y, s, pele, o) => k.grupo({ x, y, s }, () => {
  o = o || {}; const esc = k.mix(pele, '#000000', .3);
  if (o.manga) { k.caixa(-15, 20, 34, 38, 5, o.manga); k.caixa(-18, 18, 40, 10, 4, o.punho || BR, { lw: 3 }); }
  k.traco([[-6, 0], [-9, -22]], pele, 19, { reto: true });
  if (o.unha) k.oval(-9.5, -27, 5, 4, o.unha, { lw: 1.6 });
  k.caixa(-18, -10, 38, 36, 11, pele);
  for (let i = 1; i < 4; i++) k.risco([[0, -10 + i * 9], [19, -10 + i * 9]], esc, 2.2, { reto: true });
  k.risco([[-12, -4], [-4, 2], [-2, 10]], esc, 2.2);
});
const tampinha = (k, x, y, r, cor) => { const p = []; for (let i = 0; i < 32; i++) { const a = i * PI / 16, d = i % 2 ? r * .86 : r; p.push([x + Math.cos(a) * d, y + Math.sin(a) * d]); } return k.poli(p, cor, { lw: 2.6 }); };
const vapor = (k, x, y, s) => k.traco([[x, y], [x + 6 * s, y - 9 * s], [x - 6 * s, y - 19 * s], [x, y - 28 * s]], '#fffbe8', 4, { lw: 2.2 });

Arte.desenhos({
  // ===================== REFORÇOS =====================

  // o mascote enorme, mal cabe na carta, derrubando uma torrezinha com o pé
  'Monstro Gigante': k => {
    const o = { x: 100, y: 90, s: 1.95, olhos: { olhar: [0, .9] }, boca: ['aberta', 28, 9, { dentes: 5 }] };
    k.luz(100, 96, 100, '#ffd23a', .35);
    k.grupo({ x: 176, y: 180, rot: .7 }, () => torre(k, 0, 8, 1.1));
    bicho(k, o);
    k.estrela(162, 170, 13, '#ffe14a', 7);
    for (const [x, y, r] of [[176, 150, .4], [190, 164, -.3], [148, 158, .8]]) k.caixa(x - 4, y - 3, 8, 6, 1, '#b8b0a8', { lw: 2, rot: r });
    // torre inteira na frente, para dar a escala
    torre(k, 22, 187, 1.05);
    k.poli([[22, 146], [22, 136], [33, 140]], '#d8343a', { lw: 2 });
    k.nuvem(22, 112, 19).nuvem(180, 100, 17);
    seta(k, 19, 44, .95);
    seta(k, 181, 40, .95);
  },

  // o mascote vermelho de raiva: fumaça nas orelhas, veia saltada e punhos fechados
  'Monstro Bravo': k => {
    const cor = '#e8452e', o = { x: 100, y: 118, s: 1.3, cor, bochecha: false, olhos: { brava: .9, olhar: [0, .4] }, boca: ['dentes', 30, 8, { dentes: 6 }, 11] };
    k.luz(100, 108, 105, '#ff8a1a', .6);
    for (const d of [-1, 1]) { k.fumaca(100 + d * 76, 92, 15, '#ece4dc'); k.circ(100 + d * 84, 62, 8, '#ece4dc', { lw: 2.5 }).circ(100 + d * 74, 42, 5.5, '#ece4dc', { lw: 2.5 }); }
    bicho(k, o);
    k.sobr(78, 84, 30, .42, k.TINTA, 6.5).sobr(122, 84, 30, -.42, k.TINTA, 6.5);
    // veia
    for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; k.arco(134 + Math.cos(a) * 11, 72 + Math.sin(a) * 11, 7.5, a + PI - .9, a + PI + .9, '#6a0a12', 3.4); }
    // punhos tremendo
    for (const d of [-1, 1]) {
      k.braco(100 + d * 54, 138, 100 + d * 78, 158, cor, 13, d * 6, false);
      k.circ(100 + d * 79, 160, 13, cor, { lw: 3.5 });
      for (const t of [-5, 0, 5]) k.risco([[100 + d * 79 + t, 152], [100 + d * 79 + t, 158]], '#8a1a14', 2, { reto: true });
      k.risco([[100 + d * 92, 140], [100 + d * 96, 146]], '#ffd9a0', 2.5).risco([[100 + d * 94, 174], [100 + d * 90, 180]], '#ffd9a0', 2.5);
    }
  },

  // o mascote velhinho: barba até o chão, óculos e bengala, com uma aura de poder em volta
  'Monstro Ancião': k => {
    const cor = '#86b0a0', o = { x: 100, y: 120, s: 1.3, cor, bochecha: false, boca: false, olhos: { palp: .42, olhar: [0, .4] } };
    const aura = [[24, 186, 1], [10, 132], [22, 88], [8, 52, 1], [36, 64], [46, 22, 1], [64, 42], [100, 5, 1], [136, 42], [154, 22, 1], [164, 64], [192, 52, 1], [178, 88], [190, 132], [176, 186, 1]];
    k.blob(aura, '#3aa8f0', { lw: 3, a: .9 });
    k.blob(aura.map(q => [100 + (q[0] - 100) * .76, 186 + (q[1] - 186) * .8, q[2]]), '#a8ecff', { lw: 0, a: .85 });
    k.traco([[172, 186], [172, 106], [168, 94], [156, 92], [152, 102]], '#8a5a30', 7);
    bicho(k, o);
    k.risco([[86, 76], [100, 73], [114, 76]], k.mix(cor, '#000000', .35), 2.2).risco([[90, 69], [100, 67], [110, 69]], k.mix(cor, '#000000', .35), 2.2);
    // óculos de aro dourado e sobrancelhas peludas
    for (const d of [-1, 1]) k.arco(100 + d * 22, 104.4, 18.5, 0, 7, '#d8a82a', 3.2);
    k.risco([[96, 104], [104, 104]], '#d8a82a', 3.2, { reto: true });
    k.oval(77, 84, 15, 5.5, BR, { rot: -.28, lw: 2.5 }).oval(123, 84, 15, 5.5, BR, { rot: .28, lw: 2.5 });
    // barba e bigode
    k.blob([[64, 130], [82, 124], [100, 128], [118, 124], [136, 130], [140, 152], [124, 172], [102, 190, 1], [84, 170], [62, 152]], BR);
    k.risco([[82, 138], [86, 158], [96, 174]], '#c8c0ac', 2.2).risco([[118, 138], [114, 158], [106, 174]], '#c8c0ac', 2.2).risco([[100, 142], [100, 168]], '#c8c0ac', 2.2);
    k.oval(87, 127, 15, 7, BR, { rot: .3, lw: 3 }).oval(113, 127, 15, 7, BR, { rot: -.3, lw: 3 });
    k.braco(154, 136, 171, 124, cor, 12, -5);
    k.brilho(30, 44, 10, '#f0fcff').brilho(172, 34, 8, '#f0fcff').brilho(22, 150, 6, '#f0fcff').estrela(100, 30, 7, '#fff3b0');
  },

  // o mascote de óculos com nariz e bigode falsos, lâmpada acesa em cima e livro debaixo do braço
  'Monstro Espertinho': k => {
    const o = { x: 100, y: 124, s: 1.25, bochecha: false, olhos: { olhar: [.5, -.3] }, boca: ['sorriso', 14, 3, null, 25] };
    // lâmpada da ideia
    k.luz(100, 26, 46, '#ffe14a', .9);
    for (let i = 0; i < 7; i++) { const a = PI + i * PI / 6; k.risco([[100 + Math.cos(a) * 22, 26 + Math.sin(a) * 22], [100 + Math.cos(a) * 30, 26 + Math.sin(a) * 30]], '#ffe14a', 3, { reto: true }); }
    k.caixa(93, 38, 14, 11, 3, '#9aa4b0', { lw: 2.6 }).circ(100, 25, 15, '#ffe45a', { lw: 3 });
    k.risco([[95, 30], [98, 22], [100, 28], [102, 22], [105, 30]], '#e8902a', 2);
    bicho(k, o);
    // disfarce: armação grossa, sobrancelhas, narigão e bigode
    for (const d of [-1, 1]) { k.arco(100 + d * 21.25, 109, 17.5, 0, 7, '#1a1210', 5); k.oval(100 + d * 21, 88, 14, 5, '#1a1210', { lw: 0, rot: d * .18 }); }
    k.risco([[96, 106], [104, 106]], '#1a1210', 5, { reto: true });
    k.blob([[100, 134], [80, 134], [70, 146], [88, 146], [100, 141], [112, 146], [130, 146], [120, 134]], '#1a1210', { lw: 2 });
    k.oval(100, 124, 10, 14, '#f0a48c', { lw: 3 }).arco(96, 120, 4, PI, 1.6 * PI, '#fff0e4', 2);
    // livro debaixo do braço
    k.grupo({ x: 36, y: 146, rot: -.18 }, () => { k.caixa(-15, -22, 32, 44, 3, BR, { lw: 3 }); k.caixa(-18, -24, 32, 44, 3, '#3a6ac8'); k.caixa(-12, -16, 20, 10, 2, '#ffe27a', { lw: 2 }); k.risco([[-12, 4], [8, 4]], '#9ab8f0', 2, { reto: true }); });
    k.braco(50, 132, 38, 160, VERDE, 12, -10);
    // dedo de "tive uma ideia"
    k.braco(150, 136, 172, 112, VERDE, 12, 6).traco([[173, 110], [176, 92]], VERDE, 6, { lw: 3, reto: true });
  },

  // o mascote bebê: fralda, chupeta, mamadeira e olhos gigantes
  'Filhote': k => {
    const o = { x: 100, y: 122, s: 1.3, chifre: .35, ro: 15, boca: false, olhos: { iris: '#4a8ae0', olhar: [0, -.2] } };
    k.luz(100, 120, 96, '#ffc8e0', .4);
    k.grupo({ x: -10, y: -19, s: 1.1 }, () => {
    corpo(k, o);
    k.dentro(forma(o), () => k.blob([[30, 152], [70, 160], [100, 162], [130, 160], [170, 152], [170, 200], [30, 200]], '#fffbe8', { lw: 3 }));
    k.oval(60, 163, 7, 3.5, '#ffd23a', { lw: 2, rot: .15 }).oval(140, 163, 7, 3.5, '#ffd23a', { lw: 2, rot: -.15 });
    cara(k, o);
    for (const d of [-1, 1]) k.circ(100 + d * 22.1 - 7, 113, 3, '#ffffff', { lw: 0 });
    k.risco([[100, 63], [95, 52], [103, 45], [109, 52], [104, 56]], k.TINTA, 3);
    // chupeta
    k.arco(100, 146, 8, .2, PI - .2, k.TINTA, 6.5).arco(100, 146, 8, .2, PI - .2, '#ffd23a', 3);
    k.oval(100, 138, 14, 9, '#ff7ab0', { lw: 3 }).circ(100, 138, 5, '#ffe27a', { lw: 2.2 });
    // mamadeira
    k.grupo({ x: 170, y: 136, rot: .35 }, () => {
      k.blob([[-5, -22], [-4, -32], [0, -35], [4, -32], [5, -22]], '#f0b088', { lw: 2.6 });
      k.caixa(-10, -14, 20, 38, 6, '#eaf6fa', { lw: 3 });
      k.dentro({ caixa: [-10, -14, 20, 38, 6] }, () => { k.x.fillStyle = '#fffdf2'; k.x.fillRect(-12, -2, 24, 30); for (let i = 0; i < 3; i++) k.risco([[-10, 2 + i * 7], [-4, 2 + i * 7]], '#8ab8d0', 1.8, { reto: true }); }, { lw: 3 });
      k.caixa(-11, -24, 22, 11, 3, '#4a8ae0', { lw: 2.8 });
    });
    k.braco(150, 140, 166, 148, VERDE, 12, 6).braco(50, 140, 28, 124, VERDE, 12, 6);
    });
  },

  // o mascote bombado de regata e faixa na testa, levantando um haltere com o braço enorme
  'Monstro Marombeiro': k => {
    const o = { x: 82, y: 122, s: 1.25, bochecha: false, olhos: { brava: .45, olhar: [.5, 0] }, boca: ['dentes', 24, 7, { dentes: 5 }, 6] }, verm = '#d8343a';
    k.caixa(8, 168, 9, 20, 3, '#3a3e4a', { lw: 2.6 }).caixa(28, 168, 9, 20, 3, '#3a3e4a', { lw: 2.6 }).caixa(16, 175, 13, 6, 1, '#9aa4b0', { lw: 2.2 });
    corpo(k, o);
    k.dentro(forma(o), () => {
      k.blob([[16, 150], [50, 146], [82, 152], [114, 146], [148, 150], [148, 200], [16, 200]], verm, { lw: 3 });
      k.poli([[30, 150], [40, 148], [37, 84], [28, 88]], verm, { lw: 2.6 }).poli([[134, 150], [124, 148], [127, 84], [136, 88]], verm, { lw: 2.6 });
      k.risco([[30, 164], [82, 170], [134, 164]], '#ffd9d0', 3);
      k.caixa(16, 74, 132, 12, 0, BR, { lw: 3 }).caixa(16, 78, 132, 4, 0, verm, { lw: 0 });
    });
    k.blob([[40, 76], [22, 68], [12, 78], [30, 84]], BR, { lw: 2.8 }).blob([[40, 84], [24, 90], [18, 102], [36, 94]], BR, { lw: 2.8 });
    cara(k, o);
    k.braco(30, 134, 22, 156, VERDE, 13, -8);
    // bração com o haltere
    k.traco([[168, 140], [163, 90]], VERDE, 15, { reto: true }).traco([[132, 130], [168, 141]], VERDE, 20, { reto: true });
    k.oval(150, 122, 18, 14, VERDE).arco(150, 123, 11, 1.15 * PI, 1.8 * PI, '#b8f0dc', 3);
    k.caixa(136, 79, 52, 7, 2, '#b4bcc8', { lw: 2.6 });
    for (const x of [129, 176]) k.caixa(x, 62, 13, 40, 3, '#3a3e4a');
    k.caixa(123, 69, 7, 26, 2, '#555a68', { lw: 2.6 }).caixa(188, 69, 7, 26, 2, '#555a68', { lw: 2.6 });
    k.circ(163, 83, 11, VERDE, { lw: 3 });
    k.gota(112, 62, 6).gota(14, 122, 5).risco([[146, 48], [142, 40]], '#ffe9a0', 2.5).risco([[176, 48], [180, 40]], '#ffe9a0', 2.5).risco([[161, 46], [161, 36]], '#ffe9a0', 2.5);
  },

  // o mascote de coroa e capa, largado num trono de pedra com o cetro na mão
  'Monstro Chefão': k => {
    const o = { x: 100, y: 116, s: 1.1, bochecha: false, olhos: { brava: .4, palp: .2, olhar: [0, .5] }, boca: ['triste', 20, 3, null, 12] }, pedra = '#8c909c', p2 = '#6c707c';
    // trono
    k.blob([[40, 170, 1], [40, 30], [58, 8], [100, 16], [142, 8], [160, 30], [160, 170, 1]], pedra);
    k.caixa(54, 30, 92, 120, 8, p2, { lw: 2.5 });
    k.circ(58, 14, 7, '#d8343a', { lw: 2.6 }).circ(142, 14, 7, '#d8343a', { lw: 2.6 });
    k.caixa(26, 154, 148, 32, 4, p2);
    k.risco([[60, 166], [72, 172], [70, 180]], '#4a4e58', 2).risco([[130, 160], [124, 170]], '#4a4e58', 2);
    k.caixa(20, 112, 28, 74, 6, pedra).caixa(152, 112, 28, 74, 6, pedra);
    // capa
    k.blob([[54, 92], [100, 80], [146, 92], [158, 168], [100, 174], [42, 168]], '#b8303a');
    bicho(k, o);
    k.sobr(82, 87, 22, .3, k.TINTA, 5).sobr(118, 85, 22, -.1, k.TINTA, 5);
    // coroa
    k.poli([[76, 74], [72, 46], [87, 58], [100, 38], [113, 58], [128, 46], [124, 74]], OURO);
    k.circ(100, 64, 4.5, '#d8343a', { lw: 2 }).circ(84, 66, 3, '#4a8ae0', { lw: 1.6 }).circ(116, 66, 3, '#4a8ae0', { lw: 1.6 });
    // cetro e mãos
    k.traco([[166, 178], [166, 52]], OURO, 5, { reto: true }).circ(166, 44, 11, '#d8343a').arco(166, 44, 6, 1.1 * PI, 1.7 * PI, '#ffc0c0', 2.5);
    k.caixa(158, 52, 16, 7, 3, OURO, { lw: 2.6 });
    k.braco(146, 126, 166, 112, VERDE, 11, -4).braco(54, 126, 34, 110, VERDE, 11, 4);
  },

  // o mascote de touca, bocejando de olhos quase fechados, abraçado no travesseiro
  'Monstro com Sono': k => {
    const o = { x: 108, y: 122, s: 1.3, olhos: { palp: .7, olhar: [0, .7] }, boca: ['grito', 17, 21, null, 17] }, azul = '#4a62c8';
    k.luz(100, 110, 100, '#6a7ae8', .4);
    bicho(k, o);
    k.gota(138, 128, 4.5);
    // touca (os chifres furam o pano)
    const touca = [[70, 78], [82, 54], [108, 40], [138, 38], [166, 54], [182, 86, 1], [160, 72], [144, 68], [146, 78], [108, 64]];
    k.blob(touca, azul);
    k.dentro(touca, () => { for (const [x, y] of [[96, 56], [126, 50], [150, 58], [170, 72], [112, 44]]) k.estrela(x, y, 4.5, '#ffe27a', 5, { lw: 0 }); }, { lw: 0 });
    k.traco([[70, 80], [88, 69], [108, 65], [128, 69], [146, 80]], BR, 8, { lw: 3 });
    k.circ(183, 92, 10, BR, { lw: 3 });
    chifres(k, o);
    // travesseiro
    k.caixa(8, 94, 50, 88, 16, '#fffbe8', { rot: -.1 });
    k.risco([[22, 112], [18, 136], [24, 162]], '#c8d4f0', 3).risco([[40, 108], [38, 134], [44, 166]], '#c8d4f0', 3);
    k.braco(62, 138, 32, 132, VERDE, 12, -8).braco(160, 142, 140, 156, VERDE, 12, 8);
    k.zzz(14, 72, 22);
  },

  // dois mascotes de mãos dadas, ela de laço e ele de gravata, coração em cima
  'Casal de Monstros': k => {
    const a = { x: 54, y: 136, s: .9, olhos: { olhar: [.8, 0] } }, b = { x: 146, y: 136, s: .9, olhos: { olhar: [-.8, 0] } };
    k.luz(100, 70, 80, '#ff6a8a', .55);
    k.braco(90, 144, 100, 154, VERDE, 9, 3, false).braco(110, 144, 100, 154, VERDE, 9, -3, false);
    bicho(k, a); bicho(k, b);
    k.circ(100, 155, 7.5, VERDE, { lw: 3 });
    // laço e cílios
    k.blob([[54, 93], [32, 79], [30, 105]], '#ff6a9a', { lw: 3 }).blob([[54, 93], [76, 79], [78, 105]], '#ff6a9a', { lw: 3 }).circ(54, 93, 6, '#ff9abc', { lw: 2.6 });
    for (const [x, d] of [[38.7, -1], [69.3, 1]]) k.risco([[x + d * 9, 119], [x + d * 14, 114]], k.TINTA, 2.4).risco([[x + d * 10.5, 124], [x + d * 16, 122]], k.TINTA, 2.4);
    // gravata
    k.gravata(146, 152, 24, '#3a6ac8');
    k.coracao(100, 54, 27, '#ff4a6e', { lw: 3.5 }).arco(90, 46, 9, 1.05 * PI, 1.6 * PI, '#ffc0d0', 3);
    k.coracao(40, 44, 9).coracao(160, 40, 8).coracao(138, 18, 6).brilho(66, 20, 7);
  },

  // ===================== NÍVEIS =====================

  // pizza fumegante na tábua, uma fatia saindo com o queijo esticando e a bandeirinha fincada
  'Pizza da Vitória': k => {
    const cx = 100, cy = 118, a0 = -1.36, a1 = -.42, am = (a0 + a1) / 2, dx = Math.cos(am) * 40, dy = Math.sin(am) * 40, queijo = '#ffd86a';
    const cunha = (r, ox, oy) => { const p = [[cx + ox, cy + oy]]; for (let i = 0; i <= 7; i++) { const a = a0 + (a1 - a0) * i / 7; p.push([cx + ox + Math.cos(a) * r, cy + oy + Math.sin(a) * r]); } return p; };
    k.circ(cx, cy, 76, '#8a5a30');
    k.circ(cx, cy, 68, '#d8963c').circ(cx, cy, 58, '#d8482a', { lw: 2 }).circ(cx, cy, 54, queijo, { lw: 0 });
    for (const [x, y] of [[-32, -24], [-36, 16], [-8, 36], [28, 30], [36, 2], [-4, -4]]) k.circ(cx + x, cy + y, 9, '#c8322a', { lw: 2.5 }).circ(cx + x - 2, cy + y - 2, 2, '#e86a5a', { lw: 0 });
    for (const [x, y, r] of [[-14, 14, .5], [10, 14, -.6], [-44, -4, 1], [14, 44, .2], [-22, -40, -.4]]) k.oval(cx + x, cy + y, 7, 3.5, '#3aa85a', { lw: 2, rot: r });
    k.poli(cunha(72, 0, 0), '#5e3a1c', { lw: 3, chapado: true });
    // fios de queijo
    for (const a of [a0, a1]) { const x = cx + Math.cos(a) * 34, y = cy + Math.sin(a) * 34; k.traco([[x, y], [x + dx * .5, y + dy * .5 + 9], [x + dx, y + dy]], queijo, 5, { lw: 2.2 }); }
    k.traco([[cx + 4, cy - 4], [cx + dx * .5 - 3, cy + dy * .5 + 9], [cx + dx, cy + dy]], queijo, 6, { lw: 2.2 });
    // a fatia
    k.poli(cunha(68, dx, dy), '#d8963c').poli(cunha(58, dx, dy), '#d8482a', { lw: 0 }).poli(cunha(54, dx, dy), queijo, { lw: 0 }).poli(cunha(68, dx, dy), null);
    k.circ(cx + dx + Math.cos(am) * 36, cy + dy + Math.sin(am) * 36, 8, '#c8322a', { lw: 2.5 }).oval(cx + dx + Math.cos(am - .25) * 20, cy + dy + Math.sin(am - .25) * 20, 6, 3, '#3aa85a', { lw: 2, rot: .6 });
    // bandeirinha
    k.traco([[72, 126], [58, 38]], '#f0e0b8', 3, { reto: true, lw: 2.2 });
    k.poli([[58.5, 41], [18, 50], [62, 64]], '#d8343a', { lw: 3 }).estrela(46, 52, 6.5, '#ffe27a', 5, { lw: 2 });
    vapor(k, 92, 36, 1); vapor(k, 30, 104, .8); vapor(k, 184, 118, .8);
  },

  // diploma feito a lápis de cor, letras tortas, selo de tampinha com fita
  'Diploma Duvidoso': k => {
    k.grupo({ x: 100, y: 92, rot: -.05 }, () => {
      k.caixa(-86, -66, 172, 132, 4, '#fffbe8');
      const giz = (x1, y1, x2, y2, cor) => { const p = []; for (let i = 0; i <= 6; i++) p.push([x1 + (x2 - x1) * i / 6 + (k.R() - .5) * 5, y1 + (y2 - y1) * i / 6 + (k.R() - .5) * 5]); k.risco(p, cor, 4.5, { a: .9 }); };
      giz(-78, -58, 78, -58, '#e8483a'); giz(78, -58, 78, 58, '#3a7ad8'); giz(78, 58, -78, 58, '#3aa85a'); giz(-78, 58, -78, -58, '#f08a2a');
      const cores = ['#e8483a', '#3a7ad8', '#3aa85a', '#f08a2a', '#9a4ac8'];
      'DIPLOMA'.split('').forEach((c, i) => k.txt(c, -57 + i * 19, -34 + (k.R() - .5) * 7, 22, cores[i % 5], { fonte: 'sans', lw: 0, rot: (k.R() - .5) * .45 }));
      k.txt('100% REAL', -2, -4, 19, '#d8343a', { fonte: 'sans', lw: 0, rot: -.04 });
      k.risco([[-56, 10], [-30, 7], [-4, 11], [22, 7], [50, 9]], '#d8343a', 3);
      k.risco([[-66, 36], [-58, 24], [-52, 38], [-44, 22], [-36, 38], [-28, 28], [-14, 36]], '#3a4ac8', 2.6).risco([[-68, 44], [-8, 44]], '#9a9080', 1.8, { reto: true });
      // selo de tampinha
      k.poli([[32, 40], [24, 80], [36, 72], [44, 82], [48, 40]], '#d8343a', { lw: 2.8 }).poli([[50, 40], [56, 82], [64, 72], [76, 78], [66, 40]], '#3a7ad8', { lw: 2.8 });
      tampinha(k, 50, 32, 22, '#c8ccd4'); k.circ(50, 32, 14, '#e8483a', { lw: 2.5 }).estrela(50, 32, 8, '#ffe27a', 5, { lw: 1.8 });
    });
    // o lápis de cor que escreveu
    k.grupo({ x: 46, y: 180, rot: -.1 }, () => { k.poli([[20, -7], [36, 0], [20, 7]], '#f0d0a0', { lw: 2.6 }).poli([[30, -3], [36, 0], [30, 3]], '#3aa85a', { lw: 0 }); k.caixa(-30, -7, 50, 14, 2, '#3aa85a', { lw: 3 }).caixa(-30, -7, 9, 14, 2, '#2a7a40', { lw: 2.4 }); });
  },

  // heroizinho dormindo sorrindo debaixo da coberta, com lua e estrelas na janela
  'Boa Noite de Sono': k => {
    const mad = '#8a5a30';
    k.circ(100, 76, 72, '#27367a');
    k.blob([[150, 22, 1], [130, 28], [122, 46], [130, 64], [150, 70, 1], [140, 58], [136, 46], [140, 32]], '#fff3b0', { lw: 3 });
    k.estrela(64, 36, 7, '#ffe27a').estrela(96, 22, 5, '#ffe27a').estrela(44, 70, 5, '#ffe27a').brilho(108, 56, 7).brilho(160, 92, 5).brilho(78, 62, 4);
    // cama
    k.caixa(8, 88, 20, 100, 7, mad).caixa(172, 118, 18, 70, 7, mad).circ(18, 88, 9, '#a87040', { lw: 3 }).circ(181, 118, 8, '#a87040', { lw: 3 });
    k.caixa(24, 150, 152, 20, 4, '#a87040').caixa(26, 134, 148, 22, 8, BR);
    k.caixa(28, 106, 56, 34, 13, '#fffbe8', { rot: -.08 });
    // herói
    k.grupo({ x: 60, y: 116, rot: -.22 }, () => {
      k.blob([[-22, 2], [-22, -18], [-4, -27], [16, -22], [24, -4], [14, -12], [-6, -14]], '#7a4a22', { lw: 3 });
      k.circ(0, 0, 21, PELE);
      k.blob([[-20, -6], [-14, -20], [2, -23], [18, -14], [20, -6], [6, -14], [-8, -12]], '#7a4a22', { lw: 2.6 });
      k.olho(-8, 0, 7, { fechado: 'feliz' }).olho(9, 0, 7, { fechado: 'feliz' }).boca(1, 8, 12, 3.5, 'sorriso');
      k.oval(-13, 8, 4, 2.5, '#ff8a9a', { lw: 0, a: .7 }).oval(14, 8, 4, 2.5, '#ff8a9a', { lw: 0, a: .7 });
    });
    // coberta de retalhos
    const cob = [[72, 130], [96, 110], [136, 112], [168, 126], [174, 162, 1], [68, 162, 1]];
    k.blob(cob, '#d8503a');
    k.dentro(cob, () => { k.caixa(100, 122, 22, 20, 2, '#4a8ae0', { lw: 2, rot: .1 }).caixa(136, 134, 22, 20, 2, '#3aa85a', { lw: 2, rot: -.15 }).caixa(84, 142, 18, 16, 2, '#9a4ac8', { lw: 2, rot: .2 }); });
    k.traco([[72, 134], [82, 122], [96, 114]], BR, 8, { lw: 3 });
    k.caixa(30, 170, 10, 18, 2, mad, { lw: 3 }).caixa(160, 170, 10, 18, 2, mad, { lw: 3 });
    k.zzz(90, 92, 20, '#ffffff');
  },

  // cupom "+1 NÍVEL" com a tesoura cortando na linha pontilhada
  'Cupom de Nível': k => {
    k.grupo({ x: 102, y: 82, rot: -.07 }, () => {
      k.caixa(-90, -52, 180, 104, 9, '#e8483a');
      k.x.save(); k.x.setLineDash([7, 6]); k.x.strokeStyle = '#ffd9c8'; k.x.lineWidth = 2.5; k.x.strokeRect(-83, -45, 166, 90);
      k.x.setLineDash([6, 7]); k.x.strokeStyle = '#fffbe8'; k.x.lineWidth = 3.5; k.x.beginPath(); k.x.moveTo(-42, -50); k.x.lineTo(-42, 20); k.x.stroke(); k.x.restore();
      k.risco([[-42, 22], [-42, 52]], k.TINTA, 3, { reto: true });
      k.estrela(-63, -8, 15, '#ffe14a').circ(-63, 28, 5, '#fffbe8', { lw: 2 });
      k.txt('+1', 22, -14, 54, '#ffe14a').txt('NÍVEL', 22, 28, 22, '#fffbe8', { fonte: 'sans', lw: 4 });
      // tesoura
      k.traco([[-42, 68], [-56, 86]], '#b4bcc8', 5, { reto: true, lw: 2.6 }).traco([[-42, 68], [-28, 86]], '#b4bcc8', 5, { reto: true, lw: 2.6 });
      for (const x of [-59, -25]) k.arco(x, 95, 9, 0, 7, k.TINTA, 10).arco(x, 95, 9, 0, 7, '#3a6ac8', 5);
      k.poli([[-49, 22], [-36, 66], [-46, 72]], '#dfe6ee', { lw: 2.8 }).poli([[-35, 22], [-38, 72], [-48, 66]], '#c4ccd6', { lw: 2.8 }).circ(-42, 66, 3, '#55606a', { lw: 1.6 });
    });
    k.brilho(176, 20, 9, '#ffffff').brilho(22, 22, 6, '#ffffff').brilho(170, 150, 7, '#ffffff');
    k.caixa(112, 160, 12, 6, 1, '#e8483a', { lw: 2, rot: .5 }).caixa(140, 172, 9, 5, 1, '#e8483a', { lw: 2, rot: -.4 });
  },

  // carta aberta com coração e "ORGULHO", e a mão da mãe fazendo joinha
  'Elogio da Mãe': k => {
    const env = '#f0cfa0';
    k.poli([[8, 114], [64, 66], [120, 114]], '#d8b080');
    k.grupo({ x: 64, y: 82, rot: -.06 }, () => {
      k.caixa(-46, -56, 92, 104, 3, '#fffbe8');
      k.coracao(0, -26, 17, '#ff4a6e', { lw: 3 });
      k.txt('ORGULHO', 0, 8, 14.5, '#d8343a', { fonte: 'sans', lw: 0 });
      k.risco([[-32, 20], [32, 20]], '#9a9080', 1.8, { reto: true });
    });
    k.caixa(8, 114, 112, 72, 5, env);
    k.risco([[10, 117], [64, 154], [118, 117]], '#b88a58', 2.6).risco([[10, 184], [46, 146]], '#b88a58', 2.2, { reto: true }).risco([[118, 184], [82, 146]], '#b88a58', 2.2, { reto: true });
    k.coracao(64, 158, 8, '#d8343a', { lw: 2 });
    // a mão da mãe
    joinha(k, 156, 108, 1.4, '#eab48e', { manga: '#d85a9a', punho: '#fffbe8', unha: '#e8344a' });
    k.arco(168, 141, 4, 0, 7, OURO, 2.4);
    k.coracao(138, 40, 8).coracao(182, 60, 6).coracao(164, 24, 5).brilho(128, 70, 6, '#ffffff');
  },

  // xícara de café com cara de valente; o vapor sobe em forma de dois braços musculosos
  'Café Bem Forte': k => {
    const vap = '#eef4fa', cz = '#a8b8c8', caneca = '#3a5aa8';
    // braços de vapor
    for (const d of [-1, 1]) {
      const X = v => 97 + d * v;
      k.traco([[X(57), 78], [X(60), 56], [X(52), 38]], vap, 17);
      k.traco([[X(8), 92], [X(34), 88], [X(57), 78]], vap, 23);
      k.oval(X(33), 74, 20, 15, vap).arco(X(33), 76, 12, 1.15 * PI, 1.85 * PI, cz, 2.6);
      k.circ(X(48), 30, 14, vap, { lw: 3.5 }).circ(X(74), 100, 5, vap, { lw: 2.4, a: .9 }).circ(X(82), 88, 3.5, vap, { lw: 2.2, a: .85 });
      for (const t of [-4, 1, 6]) k.risco([[X(48) + t, 21], [X(48) + t, 28]], cz, 2, { reto: true });
    }
    k.blob([[82, 120], [78, 100], [86, 84], [97, 78], [108, 84], [116, 100], [112, 120]], vap);
    k.circ(97, 62, 9, vap, { lw: 3, a: .95 }).circ(100, 46, 6, vap, { lw: 2.6, a: .9 }).circ(96, 34, 4, vap, { lw: 2.2, a: .85 });
    k.risco([[92, 112], [96, 102], [92, 92]], cz, 2.4).risco([[104, 112], [100, 102], [104, 94]], cz, 2.4);
    // xícara
    k.oval(97, 184, 60, 8, '#e8e4d8');
    k.traco([[136, 134], [164, 138], [162, 164], [134, 168]], caneca, 9);
    k.blob([[54, 122, 1], [56, 160], [70, 182], [124, 182], [138, 160], [140, 122, 1]], caneca);
    k.oval(97, 122, 43, 11, '#5a7ac8').oval(97, 123, 36, 7.5, '#4a2a14', { lw: 2.5 });
    k.olhos(97, 148, 14, 9, { brava: .6, pele: caneca, olhar: [0, 0] }).boca(97, 164, 22, 6, 'dentes', { dentes: 5 });
    k.sobr(83, 136, 16, .35, k.TINTA, 4).sobr(111, 136, 16, -.35, k.TINTA, 4);
    k.raio(22, 132, 13).raio(176, 108, 11);
  },

  // por baixo da mesa passa o saco de moedas; em cima, a mão do narrador segura a pena
  'Subornar o Narrador': k => {
    const roxo = '#6a3aa8', verde = '#3a8a4a', mesa = '#a06a3a';
    k.caixa(22, 96, 156, 90, 0, '#2a1810', { lw: 0, a: .45 });
    k.caixa(12, 96, 13, 90, 2, '#7a4a22').caixa(175, 96, 13, 90, 2, '#7a4a22');
    // em cima da mesa: a ficha, o tinteiro e a mão com a pena
    k.caixa(30, 34, 86, 50, 3, '#fffbe8', { rot: -.04 });
    for (let i = 0; i < 4; i++) k.risco([[40, 44 + i * 9], [i === 3 ? 76 : 104, 43 + i * 9]], '#9a9080', 2, { reto: true });
    k.caixa(8, 60, 20, 22, 4, '#27367a').caixa(11, 56, 14, 7, 2, '#4a5ab8', { lw: 2.6 });
    k.blob([[140, 50], [146, 22], [170, 6], [178, 28], [162, 52]], BR, { lw: 3 });
    k.risco([[172, 10], [152, 46], [124, 80]], k.TINTA, 3).risco([[158, 22], [166, 26]], '#b8b0a0', 2).risco([[152, 32], [162, 38]], '#b8b0a0', 2);
    k.traco([[194, 58], [162, 62]], roxo, 22, { reto: true }).caixa(152, 48, 10, 28, 3, OURO, { lw: 2.8 });
    k.circ(144, 62, 12, PELE, { lw: 3 }).risco([[138, 56], [146, 60]], '#c8906a', 2.2).risco([[137, 63], [145, 67]], '#c8906a', 2.2);
    k.caixa(5, 82, 190, 16, 4, mesa).risco([[20, 90], [80, 89]], '#7a4a22', 2, { reto: true }).risco([[120, 91], [176, 90]], '#7a4a22', 2, { reto: true });
    // embaixo: o saco passando de mão
    k.traco([[194, 150], [158, 146]], roxo, 22, { reto: true }).caixa(148, 132, 10, 28, 3, OURO, { lw: 2.8 });
    for (const y of [136, 144, 152]) k.traco([[142, y], [126, y + 1]], PELE, 6, { lw: 2.6, reto: true });
    k.circ(142, 146, 12, PELE, { lw: 3 });
    k.traco([[6, 152], [40, 146]], verde, 22, { reto: true }).caixa(40, 132, 10, 28, 3, '#2a6a38', { lw: 2.8 });
    k.blob([[66, 152], [72, 128], [88, 120], [104, 128], [110, 152], [102, 168], [76, 168]], '#c89a52');
    k.blob([[78, 118], [72, 104], [88, 110], [104, 104], [98, 118]], '#c89a52', { lw: 3 }).caixa(77, 115, 22, 7, 3, '#7a4a22', { lw: 2.4 });
    k.txt('$', 88, 146, 24, '#5a3a10', { lw: 0 });
    k.circ(58, 146, 12, PELE, { lw: 3 }).traco([[60, 138], [72, 136]], PELE, 6, { lw: 2.6, reto: true }).traco([[60, 156], [72, 158]], PELE, 6, { lw: 2.6, reto: true });
    k.moeda(92, 180, 7).moeda(112, 176, 6, { deitada: true });
    k.veloz(112, 132, 10, 3, 'rgba(255,255,255,.8)');
  },

  // dois bonequinhos num abraço bem apertado, bochecha com bochecha, coração em cima
  'Matar a Saudade': k => {
    const pA = PELE, pB = '#c88a5a', rA = '#3a7ad8', rB = '#f08a2a';
    for (const x of [58, 80]) k.caixa(x - 8, 154, 16, 26, 4, '#34446a').oval(x - 2, 184, 13, 6, '#5a3418', { lw: 3 });
    for (const x of [120, 142]) k.caixa(x - 8, 154, 16, 26, 4, '#6a3a5a').oval(x + 2, 184, 13, 6, '#5a3418', { lw: 3 });
    k.blob([[46, 114], [74, 100], [100, 108], [104, 160], [48, 164]], rA);
    k.blob([[100, 108], [126, 100], [154, 114], [152, 164], [96, 160]], rB);
    // cabeças coladas
    k.circ(75, 66, 29, '#7a4a22').circ(78, 72, 26, pA);
    k.blob([[52, 70], [58, 48], [80, 42], [100, 52], [84, 54], [66, 60]], '#7a4a22', { lw: 2.6 });
    k.circ(142, 34, 11, '#2a1a14').circ(125, 66, 29, '#2a1a14').circ(122, 72, 26, pB);
    k.blob([[148, 70], [142, 48], [120, 42], [100, 52], [116, 54], [134, 60]], '#2a1a14', { lw: 2.6 });
    k.olho(66, 72, 8, { fechado: 'feliz' }).olho(86, 72, 8, { fechado: 'feliz' }).olho(114, 72, 8, { fechado: 'feliz' }).olho(134, 72, 8, { fechado: 'feliz' });
    k.boca(76, 82, 16, 7, 'aberta').boca(124, 82, 16, 7, 'aberta');
    k.oval(62, 82, 5, 3, '#ff8a9a', { lw: 0, a: .7 }).oval(138, 82, 5, 3, '#ff7a8a', { lw: 0, a: .7 });
    k.gota(54, 84, 4.5).gota(146, 84, 4.5);
    // braços apertando
    k.braco(56, 120, 148, 126, rA, 13, -9, pA).braco(146, 142, 54, 146, rB, 13, -7, pB);
    k.coracao(100, 24, 17, '#ff4a6e', { lw: 3 }).coracao(60, 22, 6).coracao(168, 56, 6);
    for (const d of [-1, 1]) k.risco([[100 + d * 68, 104], [100 + d * 76, 98]], k.TINTA, 2.6).risco([[100 + d * 70, 120], [100 + d * 80, 120]], k.TINTA, 2.6).risco([[100 + d * 68, 136], [100 + d * 76, 142]], k.TINTA, 2.6);
  },

  // bolo de dois andares com velas acesas, balões e chuva de confete
  'Aniversário Surpresa': k => {
    const rosa = '#f07aa8', choc = '#8a4a2a', cores = ['#e8483a', '#3a7ad8', '#3aa85a', '#9a4ac8', '#fffbe8', '#ff7ab0'];
    // balões
    for (const [x, y, c, fx] of [[34, 50, '#e8483a', 60], [166, 46, '#3a7ad8', 140], [72, 28, '#9a4ac8', 86]]) {
      k.risco([[x, y + 28], [x + (fx - x) * .3, y + 60], [fx, 130]], k.TINTA, 2);
      k.poli([[x - 5, y + 32], [x, y + 25], [x + 5, y + 32]], c, { lw: 2.4 }).oval(x, y, 22, 27, c).arco(x - 4, y - 5, 12, 1.1 * PI, 1.55 * PI, '#ffffff', 3.5);
    }
    // bolo
    k.oval(100, 180, 76, 10, BR);
    k.caixa(34, 126, 132, 54, 10, rosa);
    k.blob([[34, 136], [36, 126, 1], [164, 126, 1], [166, 136], [158, 146], [148, 136], [136, 150], [122, 136], [108, 148], [94, 136], [80, 150], [66, 136], [52, 148], [42, 138]], '#fffbe8', { lw: 3 });
    k.caixa(58, 86, 84, 44, 10, choc);
    k.blob([[58, 96], [60, 86, 1], [140, 86, 1], [142, 96], [134, 106], [124, 96], [112, 108], [100, 96], [88, 108], [76, 96], [66, 106]], '#fffbe8', { lw: 3 });
    for (let i = 0; i < 12; i++) k.caixa(42 + i * 10.4, 158 + (i % 3) * 5, 6, 3, 1, cores[i % 4], { lw: 0, rot: i });
    for (const x of [72, 100, 128]) k.circ(x, 120, 5, '#d8343a', { lw: 2.4 });
    for (const [x, c] of [[78, '#3a7ad8'], [100, '#e8483a'], [122, '#3aa85a']]) { k.caixa(x - 3.5, 64, 7, 24, 2, c, { lw: 2.6 }); k.risco([[x - 3, 72], [x + 3, 69]], '#fffbe8', 2).risco([[x - 3, 80], [x + 3, 77]], '#fffbe8', 2); k.fogo(x, 56, 13); }
    // confete
    for (let i = 0; i < 30; i++) { const x = 8 + k.R() * 184, y = 6 + k.R() * 150; if (x > 52 && x < 148 && y > 40) continue; k.caixa(x - 3.5, y - 2, 7, 4, 1, cores[i % 6], { lw: 1.6, rot: k.R() * 3 }); }
    k.txt('!', 176, 112, 30, '#e8483a').txt('!', 24, 116, 24, '#3a7ad8', { rot: -.2 });
  },

  // medalha de latão meio amassada, com fita, joinha e a faixa "PARTICIPOU"
  'Medalha de Participação': k => {
    const lat = '#b08238', cl = '#d2a650';
    // fita
    for (const d of [-1, 1]) { k.traco([[100 + d * 34, 2], [100 + d * 2, 70]], d < 0 ? '#3a6ac8' : '#2f58b0', 28, { reto: true, ponta: 'butt' }); k.risco([[100 + d * 34, 2], [100 + d * 2, 70]], '#fffbe8', 8, { reto: true }); k.risco([[100 + d * 34, 2], [100 + d * 2, 70]], '#d8343a', 3, { reto: true }); }
    k.arco(100, 76, 9, 0, 7, k.TINTA, 9).arco(100, 76, 9, 0, 7, cl, 4.5);
    // medalha
    k.circ(100, 130, 54, lat).circ(100, 130, 45, cl, { lw: 2.6 });
    k.oval(130, 104, 12, 7, '#6a9a6a', { lw: 0, a: .35, rot: .7 }).risco([[66, 112], [72, 124], [68, 132]], '#8a6226', 2.2).risco([[128, 150], [136, 140]], '#8a6226', 2.2);
    joinha(k, 100, 120, .95, '#f0cc7a');
    // faixa
    k.poli([[40, 150], [28, 156], [36, 163], [28, 172], [44, 174]], '#c8c0a8', { lw: 3 }).poli([[160, 150], [172, 156], [164, 163], [172, 172], [156, 174]], '#c8c0a8', { lw: 3 });
    k.caixa(40, 146, 120, 24, 4, '#fffbe8');
    k.txt('PARTICIPOU', 100, 158.5, 14, '#b02a30', { fonte: 'sans', lw: 0 });
    k.brilho(152, 92, 9, '#ffffff').brilho(46, 104, 6, '#ffffff');
  },
});
})();
