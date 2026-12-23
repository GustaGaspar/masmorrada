// Classes, raças e cartas especiais: bonecos no mesmo traço dos heróis da mesa
(function () {
'use strict';
const PELE = '#f0c4a0', OURO = '#f2c23a', BR = '#f6f1e0', PI = Math.PI;

// pernas e tronco; L = largura, baixo = encurta as pernas
function corpo(k, o) {
  const L = o.L || 1, b = o.baixo || 0;
  for (const s of [-1, 1]) {
    const lx = 100 + s * 15 * L;
    k.caixa(lx - 10, 138 + b, 20, 40 - b, 6, o.calca || '#4a3a2a');
    if (o.bota !== false) k.blob([[lx - 13, 186], [lx - 11, 173], [lx + 11, 173], [lx + (s > 0 ? 19 : 13), 186]], o.bota || '#5a3418');
  }
  k.blob([[100 - 31 * L, 100 + b], [100, 93 + b], [100 + 31 * L, 100 + b], [100 + 28 * L, 146 + b * .3], [100, 151 + b * .3], [100 - 28 * L, 146 + b * .3]], o.roupa);
}
// cabeça com rosto; devolve nada, só pinta
function cara(k, o) {
  const cy = o.cy == null ? 60 : o.cy, r = o.r || 34, pele = o.pele || PELE;
  if (o.orelha === 'elfo') for (const s of [-1, 1]) k.poli([[100 + s * (r - 6), cy - 4], [100 + s * (r + 24), cy - 24], [100 + s * (r - 3), cy + 14]], pele);
  else for (const s of [-1, 1]) k.oval(100 + s * (r + 1), cy + 4, 7, 9, pele);
  k.circ(100, cy, r, pele);
  if (o.olhos !== false) k.olhos(100, cy - 2, r * .4, r * .26, Object.assign({ pele }, o.olhos));
  if (o.nariz !== false) k.oval(101, cy + r * .34, o.narizG ? 8 : 4.5, o.narizG ? 6 : 3.6, k.mix(pele, '#d86a50', .3), { lw: 2.2 });
  if (o.boca !== false) k.boca(100, cy + r * .62, r * (o.bocaW || .55), o.bocaH || 4, o.boca || 'sorriso', o.bocaO);
}
const espada = (k, x, y, rot, s) => k.grupo({ x, y, rot, s: s || 1 }, () => {
  k.caixa(-6, -78, 12, 80, 3, '#dfe6ee').risco([[0, -70], [0, -4]], '#9aa6b4', 2, { reto: true });
  k.caixa(-17, 0, 34, 8, 3, OURO, { lw: 3 }).caixa(-4, 8, 8, 16, 2, '#6a3a1e', { lw: 2.5 }).circ(0, 26, 5, OURO, { lw: 2.5 });
});

Arte.desenhos({
  // guerreiro de faixa vermelha na testa, gritando com a espada no alto e o escudo no braço
  'Guerreiro': k => {
    const pele = '#e8b48c', cab = '#5a3418';
    k.blob([[58, 98], [100, 90], [142, 98], [150, 162], [100, 154], [50, 162]], '#7a4a26');
    espada(k, 158, 74, .3);
    corpo(k, { roupa: pele, calca: '#6a4426', L: 1.12 });
    k.risco([[100, 104], [100, 132]], '#b8845c', 2.5, { reto: true }).risco([[80, 116], [100, 122], [120, 116]], '#b8845c', 2.5);
    k.traco([[70, 100], [130, 146]], '#5a3418', 9, { reto: true, lw: 2.5 });
    k.caixa(68, 138, 64, 12, 3, '#3a2414', { lw: 3 }).caixa(92, 136, 16, 16, 3, OURO, { lw: 2.5 });
    for (const s of [-1, 1]) k.oval(100 + s * 34, 101, 13, 9, '#9aa6b4', { lw: 3 });
    k.braco(134, 104, 157, 82, pele, 16, -9);
    k.circ(44, 130, 28, '#9a6a3c').circ(44, 130, 19, '#b8844c', { lw: 2.5 }).circ(44, 130, 8, '#c8d0d8', { lw: 2.5 });
    for (let i = 0; i < 6; i++) k.circ(44 + Math.cos(i * PI / 3) * 23.5, 130 + Math.sin(i * PI / 3) * 23.5, 2.2, '#3a2414', { lw: 0 });
    k.braco(66, 104, 60, 126, pele, 16, 9);
    k.blob([[62, 64], [62, 30], [100, 18], [138, 30], [138, 64], [128, 44], [72, 44]], cab);
    cara(k, { pele, cy: 60, olhos: { brava: .75 }, boca: 'aberta', bocaW: .7, bocaH: 13, bocaO: { dentes: 4 } });
    k.blob([[66, 44], [100, 26], [134, 44], [124, 34], [100, 30], [76, 34]], cab, { lw: 3 });
    k.caixa(64, 40, 72, 11, 4, '#c8322a', { lw: 3 });
    k.blob([[134, 42], [156, 38], [162, 52], [146, 50]], '#c8322a', { lw: 3 }).blob([[134, 48], [152, 58], [144, 66], [136, 56]], '#a82a22', { lw: 3 });
  },

  // mago de barba branca e chapéu torto, soltando faíscas com uma mão e o cajado na outra
  'Mago': k => {
    const az = '#3a50b8', pele = PELE;
    k.traco([[154, 182], [154, 46]], '#7a4a26', 6, { reto: true });
    k.luz(154, 34, 32, '#8adcff', .75).circ(154, 34, 12, '#8adcff').brilho(150, 30, 5, '#ffffff');
    for (const s of [-1, 1]) k.poli([[100 + s * 12, 178], [100 + s * 40, 186], [100 + s * 12, 190]], '#2a3a90');
    k.blob([[70, 100], [100, 93], [130, 100], [148, 178], [100, 186], [52, 178]], az);
    for (const [a, b, r] of [[76, 150, 5], [124, 158, 6], [100, 170, 4], [92, 132, 4], [116, 128, 5], [136, 174, 3.5], [64, 172, 4]]) k.estrela(a, b, r, '#ffe27a', 5, { lw: 0 });
    k.braco(128, 104, 152, 112, az, 17, -7, pele);
    k.braco(72, 104, 44, 82, az, 17, 9, pele);
    k.brilho(30, 62, 11, '#fff3b0').brilho(22, 86, 6, '#8adcff').estrela(48, 54, 6, '#ffe27a').brilho(14, 48, 5, '#ffffff');
    cara(k, { pele, cy: 64, r: 32, boca: false, narizG: true, olhos: { olhar: [-.5, -.2] } });
    k.blob([[69, 68], [74, 100], [100, 134], [126, 100], [131, 68], [118, 80], [100, 78], [82, 80]], BR);
    k.blob([[82, 80], [100, 74], [118, 80], [112, 88], [100, 82], [88, 88]], '#fffdf2', { lw: 3 });
    k.sobr(86, 51, 16, -.2, BR, 6).sobr(114, 51, 16, .2, BR, 6);
    k.blob([[62, 40, 1], [80, 18], [98, 5], [126, 6], [114, 14], [138, 40, 1]], az);
    k.oval(100, 41, 48, 9, '#2a3a90').caixa(72, 30, 56, 8, 2, OURO, { lw: 2.5 }).estrela(96, 21, 6, '#ffe27a', 5, { lw: 2 });
  },

  // ladrão encapuzado na ponta dos pés, adaga na mão e saco de moedas nas costas
  'Ladrão': k => {
    const esc = '#3a3f4c', pele = '#e8b48c';
    k.blob([[62, 98], [100, 88], [138, 98], [156, 172], [100, 160], [44, 172]], '#23262f');
    k.blob([[136, 90], [168, 80], [182, 108], [174, 140], [142, 142], [128, 116]], '#b8905a');
    k.risco([[140, 96], [150, 86], [160, 92]], '#7a5a30', 3).txt('$', 156, 116, 22, '#7a5a30', { lw: 0 });
    k.moeda(178, 158, 7).moeda(166, 174, 6);
    corpo(k, { roupa: esc, calca: '#23262f', bota: '#15171e' });
    k.caixa(72, 136, 56, 9, 3, '#15171e', { lw: 2.5 }).caixa(94, 134, 12, 13, 2, '#b8c2cc', { lw: 2 });
    k.braco(130, 104, 146, 110, esc, 15, -5, pele);
    k.poli([[36, 60], [46, 62], [44, 104], [36, 104]], '#dfe6ee', { lw: 3 }).caixa(30, 102, 20, 6, 2, '#7a8aa8', { lw: 2.5 }).caixa(36.5, 108, 7, 12, 2, '#3a2414', { lw: 2 });
    k.braco(70, 104, 42, 112, esc, 15, 8, pele);
    k.blob([[56, 96], [54, 40], [100, 16], [146, 40], [144, 96], [128, 84], [100, 90], [72, 84]], esc);
    cara(k, { pele, cy: 62, r: 31, olhos: false, boca: 'sorriso', bocaW: .5 });
    k.blob([[69, 52], [100, 46], [131, 52], [131, 68], [100, 72], [69, 68]], '#15171e', { lw: 3 });
    k.olhos(100, 60, 13, 7.5, { olhar: [.9, 0], lw: 2 });
    k.blob([[66, 50], [100, 26], [134, 50], [120, 40], [100, 36], [80, 40]], esc, { lw: 3.5 });
  },

  // clérigo careca de túnica branca e dourada, abençoando com um sol na ponta do cajado
  'Clérigo': k => {
    const pele = '#f0c4a0';
    k.luz(100, 70, 96, '#ffe27a', .6);
    k.estrela(100, 70, 92, '#fff3b0', 14, { lw: 0, a: .35 });
    k.traco([[152, 182], [152, 60]], '#b8842a', 6, { reto: true });
    k.estrela(152, 44, 22, OURO, 10, { lw: 3 }).circ(152, 44, 10, '#fff3b0', { lw: 2.5 });
    for (const s of [-1, 1]) k.oval(100 + s * 16, 184, 14, 6, '#8a5a30');
    k.blob([[70, 100], [100, 93], [130, 100], [144, 180], [100, 186], [56, 180]], BR);
    k.caixa(81, 98, 10, 84, 2, OURO, { lw: 2.5 }).caixa(109, 98, 10, 84, 2, OURO, { lw: 2.5 });
    k.estrela(100, 124, 11, OURO, 8, { lw: 2.5 }).circ(100, 124, 4.5, '#fff3b0', { lw: 2 });
    k.braco(128, 104, 150, 110, BR, 17, -7, pele);
    k.braco(72, 104, 46, 78, BR, 17, 9, pele);
    k.poli([[40, 70], [44, 54], [48, 70]], pele, { lw: 2.5 }).poli([[46, 68], [52, 54], [54, 70]], pele, { lw: 2.5 });
    cara(k, { pele, cy: 62, r: 32, olhos: { fechado: 'feliz' } });
    for (const s of [-1, 1]) k.blob([[100 + s * 20, 44], [100 + s * 34, 50], [100 + s * 34, 72], [100 + s * 26, 60]], '#b8b0a0', { lw: 3 });
    k.oval(100, 22, 28, 7, null, { lw: 6, tinta: '#1e120a' }).oval(100, 22, 28, 7, null, { lw: 3.2, tinta: '#ffe27a' });
    k.brilho(30, 50, 7).brilho(24, 104, 5);
  },

  // elfo magro de cabelo comprido e orelhas pontudas, puxando o arco
  'Elfo': k => {
    const pele = '#f6d8b8', cab = '#e8c85a', verde = '#4a9a48';
    k.blob([[66, 56], [58, 120], [72, 142], [128, 142], [142, 120], [134, 56], [100, 30]], cab);
    k.caixa(122, 84, 14, 50, 4, '#7a4a26', { rot: .25 });
    for (const dx of [0, 6, 12]) k.poli([[128 + dx, 70], [133 + dx, 84], [124 + dx, 84]], '#c8322a', { lw: 2 });
    corpo(k, { roupa: verde, calca: '#6a5030', bota: '#5a3418', L: .88 });
    k.poli([[73, 146], [84, 160], [94, 148], [100, 162], [106, 148], [116, 160], [127, 146]], verde);
    k.caixa(74, 134, 52, 9, 3, '#5a3418', { lw: 2.5 }).circ(100, 138.5, 5, OURO, { lw: 2 });
    // arco e flecha
    k.traco([[38, 44], [22, 100], [38, 156]], '#8a5a30', 6);
    k.risco([[38, 44], [60, 100], [38, 156]], '#f6f1e0', 2);
    k.risco([[14, 100], [66, 100]], '#c8a070', 3.5, { reto: true }).poli([[4, 100], [16, 94], [16, 106]], '#c8d0d8', { lw: 2 });
    k.braco(74, 104, 26, 100, verde, 13, 6, pele);
    k.braco(126, 104, 62, 102, verde, 13, 16, pele);
    cara(k, { pele, cy: 62, r: 31, orelha: 'elfo', olhos: { olhar: [-.8, 0], brava: .25 }, boca: 'sorriso', bocaW: .4 });
    k.blob([[67, 64], [70, 34], [100, 26], [130, 34], [133, 64], [124, 46], [104, 40], [82, 50]], cab);
    k.caixa(68, 40, 64, 6, 3, '#3a7a38', { lw: 2.5 });
    k.blob([[100, 38], [106, 28], [100, 20], [94, 28]], '#6ac84a', { lw: 2.5 });
  },

  // anão largo de barba ruiva trançada, martelo no ombro e caneca na mão
  'Anão': k => {
    const pele = '#e8a888', barba = '#d0682a', ferro = '#9aa6b4';
    k.traco([[150, 150], [156, 62]], '#7a4a26', 7, { reto: true });
    k.caixa(132, 38, 52, 30, 5, ferro).caixa(132, 38, 12, 30, 3, '#7c8898', { lw: 2.5 });
    corpo(k, { roupa: '#7a4a26', calca: '#4a3a2a', bota: '#3a2414', L: 1.34, baixo: 18 });
    k.caixa(60, 150, 80, 12, 3, '#3a2414', { lw: 3 }).caixa(90, 148, 20, 16, 3, OURO, { lw: 2.5 });
    k.braco(140, 122, 152, 140, '#7a4a26', 18, -8, pele);
    // caneca com espuma
    k.caixa(22, 118, 30, 36, 5, '#b8844c').arco(20, 136, 10, PI * .5, PI * 1.5, k.TINTA, 8).arco(20, 136, 10, PI * .5, PI * 1.5, '#b8844c', 3.5);
    k.nuvem(37, 114, 17, '#fffbe8').risco([[30, 124], [30, 148]], '#8a5a30', 2.5, { reto: true }).risco([[44, 124], [44, 148]], '#8a5a30', 2.5, { reto: true });
    k.braco(60, 122, 50, 140, '#7a4a26', 18, 8, pele);
    cara(k, { pele, cy: 82, r: 36, narizG: true, boca: false, olhos: { brava: .3 } });
    k.blob([[64, 86], [60, 124], [80, 168], [100, 178], [120, 168], [140, 124], [136, 86], [120, 100], [100, 96], [80, 100]], barba);
    for (const s of [-1, 1]) { k.risco([[100 + s * 14, 108], [100 + s * 10, 150]], '#a04a18', 3); k.caixa(100 + s * 12 - 7, 150, 14, 8, 3, OURO, { lw: 2.5 }); }
    k.blob([[78, 100], [100, 90], [122, 100], [112, 108], [100, 100], [88, 108]], '#e0803a', { lw: 3 });
    k.blob([[62, 72], [66, 46], [100, 36], [134, 46], [138, 72], [100, 62]], ferro);
    k.caixa(60, 66, 80, 9, 3, '#7c8898', { lw: 3 }).caixa(95, 62, 10, 26, 3, '#7c8898', { lw: 3 });
    for (const s of [-1, 0, 1]) k.circ(100 + s * 28, 70.5, 2.2, '#3a3038', { lw: 0 });
  },

  // halfling pequeno e sorridente, de pés grandes e peludos, com o lanche e o saco de moedas
  'Halfling': k => {
    const pele = '#f0c4a0', cab = '#8a5a2a';
    k.grupo({ x: 12, y: 22, s: .88 }, () => {
      for (const s of [-1, 1]) k.caixa(100 + s * 15 - 10, 138, 20, 36, 6, '#6a5030');
      for (const s of [-1, 1]) {
        k.oval(100 + s * 24, 180, 25, 11, pele);
        for (let i = 0; i < 4; i++) k.arco(100 + s * (34 + i * 4) - s * 2, 178, 4, 0, PI * 2, k.TINTA, 1.6);
        for (let i = -2; i <= 2; i++) k.risco([[100 + s * 20 + i * 5, 172], [100 + s * 21 + i * 6, 164]], cab, 2.4, { reto: true });
      }
      k.blob([[70, 100], [100, 94], [130, 100], [130, 146], [100, 152], [70, 146]], '#f0d878');
      k.blob([[70, 100], [90, 96], [94, 150], [72, 146]], '#3a8a48', { lw: 3 }).blob([[130, 100], [110, 96], [106, 150], [128, 146]], '#3a8a48', { lw: 3 });
      for (let i = 0; i < 3; i++) k.circ(100, 110 + i * 12, 2.6, '#8a5a08', { lw: 0 });
      // lanche mordido
      k.blob([[26, 104], [50, 100], [58, 114], [34, 120]], '#e8c078', { lw: 3 }).blob([[28, 110], [56, 106], [58, 112], [32, 118]], '#6ac84a', { lw: 2 }).blob([[30, 114], [58, 110], [58, 122], [36, 128]], '#e8c078', { lw: 3 });
      k.circ(27, 108, 6, '#000000', { lw: 0, a: 0 });
      k.braco(72, 106, 52, 116, '#f0d878', 14, 6, pele);
      // saco de moedas
      k.blob([[140, 118], [154, 108], [170, 118], [174, 146], [156, 154], [138, 146]], '#b8905a').caixa(146, 106, 18, 7, 3, '#7a5a30', { lw: 2.5 }).txt('$', 156, 132, 22, '#7a5a30', { lw: 0 });
      k.braco(128, 106, 146, 122, '#f0d878', 14, -6, pele);
      cara(k, { pele, cy: 60, r: 36, boca: 'aberta', bocaW: .6, bocaH: 11, olhos: { olhar: [0, 0] } });
      for (let i = 0; i <= 8; i++) { const a = PI * (1.02 + i * .12); k.circ(100 + Math.cos(a) * 34, 52 + Math.sin(a) * 30, 12, cab, { lw: 3 }); }
      for (let i = 0; i <= 6; i++) { const a = PI * (1.1 + i * .133); k.circ(100 + Math.cos(a) * 24, 46 + Math.sin(a) * 22, 11, k.mix(cab, '#ffffff', .12), { lw: 0 }); }
      k.oval(74, 74, 6, 4, '#ff8a8a', { lw: 0, a: .5 }).oval(126, 74, 6, 4, '#ff8a8a', { lw: 0, a: .5 });
    });
    k.moeda(176, 176, 8).moeda(22, 178, 7).brilho(170, 96, 7);
  },

  // monstro peludo de chapéu de palha e trouxa no ombro, saindo pela porta assobiando
  'Monstro Errante': k => {
    const pelo = '#8a6ac8', esc = '#6a4aa8';
    k.caixa(8, 30, 70, 156, 4, '#2a1c14').caixa(14, 36, 58, 150, 3, '#120a08', { lw: 0 });
    k.poli([[72, 34], [104, 46], [104, 186], [72, 186]], '#8a5a30').circ(96, 116, 3.5, OURO, { lw: 2 });
    k.traco([[98, 116], [176, 44]], '#7a4a26', 5, { reto: true });
    k.blob([[158, 34], [176, 22], [194, 34], [190, 60], [170, 66], [154, 54]], '#e8503a');
    k.dentro([[158, 34], [176, 22], [194, 34], [190, 60], [170, 66], [154, 54]], () => k.bolinhas(154, 22, 44, 46, '#fff3e0', 11, 2.6));
    k.risco([[168, 30], [176, 22], [184, 30]], '#a82a22', 3);
    for (const [lx, a] of [[108, -8], [142, 8]]) { k.traco([[lx, 150], [lx + a, 176]], pelo, 15); k.oval(lx + a + 6, 182, 16, 7, esc); }
    k.blob([[86, 100], [100, 70], [128, 62], [156, 72], [166, 104], [160, 150], [128, 162], [94, 152]], pelo);
    for (let i = 0; i < 7; i++) k.risco([[96 + i * 10, 146 - (i % 2) * 6], [100 + i * 10, 156 - (i % 2) * 6]], esc, 3, { reto: true });
    for (const s of [-1, 1]) k.poli([[128 + s * 22, 68], [128 + s * 34, 48], [128 + s * 12, 62]], '#f6f1e0', { lw: 3 });
    k.olhos(136, 94, 14, 10, { olhar: [.7, 0], pele: pelo });
    k.oval(152, 120, 8, 7, '#b89ae8', { lw: 3 }).circ(153, 120, 3.2, '#3a1a2a', { lw: 0 }).nota(176, 96, 13, '#ffe27a').nota(188, 78, 9, '#ffe27a');
    k.oval(128, 70, 46, 9, '#e8c878').blob([[104, 68], [110, 46], [146, 46], [152, 68]], '#e8c878').caixa(107, 58, 42, 7, 2, '#c8322a', { lw: 2.5 });
    k.braco(98, 136, 102, 114, pelo, 14, -7, esc);
  },

  // herói de capa, máscara e cueca por cima da calça, com as duas classes cruzadas atrás
  'Super-Herói': k => {
    const az = '#2a6ac8', vm = '#d8343a', pele = PELE;
    k.luz(100, 100, 98, '#ffe27a', .5);
    espada(k, 58, 92, -.7, .9);
    k.grupo({ x: 146, y: 86, rot: .7 }, () => { k.caixa(-3, -60, 6, 92, 3, '#7a4a26', { lw: 3 }); k.estrela(0, -64, 13, '#ffe27a', 5, { lw: 2.5 }); });
    k.blob([[66, 98], [40, 116], [26, 160], [50, 172], [74, 150], [100, 158], [126, 150], [152, 176], [176, 160], [160, 116], [134, 98]], vm);
    corpo(k, { roupa: az, calca: az, bota: vm });
    k.blob([[72, 136], [128, 136], [118, 156], [100, 162], [82, 156]], vm, { lw: 3 });
    k.caixa(72, 132, 56, 8, 3, OURO, { lw: 2.5 });
    k.estrela(100, 114, 13, OURO, 5, { lw: 2.5 });
    k.braco(72, 104, 74, 134, az, 15, 22, vm).braco(128, 104, 126, 134, az, 15, -22, vm);
    cara(k, { pele, cy: 60, olhos: false, boca: 'dentes', bocaW: .62, bocaH: 9 });
    k.blob([[66, 52], [100, 47], [134, 52], [132, 68], [112, 66], [100, 62], [88, 66], [68, 68]], vm, { lw: 3 });
    k.olhos(100, 58, 14, 8, { brava: .35, pele: vm, lw: 2 });
    k.blob([[64, 58], [68, 30], [100, 20], [132, 30], [136, 58], [122, 40], [100, 46], [82, 36]], '#5a3418');
    k.blob([[92, 30], [104, 14], [116, 30], [106, 36]], '#5a3418', { lw: 3 });
  },

  // uma cabeça, duas raças: metade elfo de cabelo loiro, metade anão de barba ruiva
  'Mestiço': k => {
    const pe = '#f6d8b8', pa = '#e8a888';
    k.luz(100, 96, 96, '#6ae0c0', .4);
    // corpo metade verde, metade couro
    k.dentro({ caixa: [0, 0, 100, 200] }, () => k.blob([[52, 190], [56, 150], [100, 136], [144, 150], [148, 190]], '#4a9a48'), { lw: 0 });
    k.dentro({ caixa: [100, 0, 100, 200] }, () => k.blob([[52, 190], [56, 150], [100, 136], [144, 150], [148, 190]], '#7a4a26'), { lw: 0 });
    // metade elfo
    k.dentro({ caixa: [0, 0, 100, 200] }, () => {
      k.blob([[52, 70], [44, 150], [70, 170], [100, 170], [100, 20], [70, 28]], '#e8c85a');
      k.poli([[58, 80], [22, 52], [62, 106]], pe);
      k.circ(100, 88, 48, pe);
      k.olho(80, 84, 12, { lado: -1, pele: pe, iris: '#4a9a48' });
      k.blob([[50, 96], [52, 44], [100, 30], [100, 52], [72, 60]], '#e8c85a');
      k.blob([[84, 44], [92, 30], [86, 20], [78, 32]], '#6ac84a', { lw: 2.5 });
      k.boca(84, 116, 26, 5, 'sorriso');
    }, { lw: 0 });
    // metade anão
    k.dentro({ caixa: [100, 0, 100, 200] }, () => {
      k.oval(150, 92, 9, 12, pa);
      k.circ(100, 88, 48, pa);
      k.olho(120, 84, 12, { lado: 1, pele: pa, brava: .4 });
      k.blob([[100, 104], [124, 100], [150, 96], [152, 140], [130, 176], [100, 186]], '#d0682a');
      k.blob([[100, 100], [126, 106], [118, 114], [100, 110]], '#e0803a', { lw: 3 });
      k.blob([[100, 26], [136, 36], [152, 70], [100, 58]], '#9aa6b4');
      k.caixa(96, 58, 60, 10, 3, '#7c8898', { lw: 3 }).caixa(112, 150, 14, 9, 3, OURO, { lw: 2.5 });
    }, { lw: 0 });
    k.oval(100, 100, 10, 7, k.mix(pe, '#d86a50', .3), { lw: 2.5 });
    // costura no meio
    k.risco([[100, 14], [100, 192]], k.TINTA, 3.5, { reto: true });
    for (let y = 24; y < 190; y += 14) k.risco([[93, y], [107, y + 5]], '#f6f1e0', 2.6, { reto: true });
  },

  // mão vinda das nuvens num raio de luz, levantando um clérigo espantado que ganha +1
  'Milagre Divino': k => {
    const luzC = '#fff3b0';
    k.poli([[60, 40], [140, 40], [176, 190], [24, 190]], luzC, { lw: 0, a: .45 });
    k.poli([[84, 40], [116, 40], [132, 190], [68, 190]], '#ffffff', { lw: 0, a: .4 });
    // mão grande
    k.caixa(84, 6, 34, 40, 8, '#ffe9c0');
    for (let i = 0; i < 4; i++) k.caixa(72 + i * 14, 40, 13, i === 0 ? 40 : 22 + (i % 2) * 4, 6, '#ffe9c0', { lw: 3.5 });
    k.caixa(118, 30, 22, 13, 6, '#ffe9c0', { lw: 3.5, rot: .5 });
    k.nuvem(46, 28, 34, '#ffffff').nuvem(150, 26, 36, '#ffffff').nuvem(100, 8, 30, '#f6f1e0');
    // clérigo pequeno subindo
    k.grupo({ x: 40, y: 78, s: .6 }, () => {
      for (const s of [-1, 1]) k.oval(100 + s * 16, 184, 13, 6, '#8a5a30');
      k.blob([[70, 100], [100, 93], [130, 100], [144, 180], [100, 186], [56, 180]], BR);
      k.caixa(81, 98, 10, 84, 2, OURO, { lw: 2.5 }).caixa(109, 98, 10, 84, 2, OURO, { lw: 2.5 });
      k.braco(72, 104, 44, 70, BR, 17, 9, PELE).braco(128, 104, 156, 70, BR, 17, -9, PELE);
      cara(k, { cy: 62, r: 33, boca: 'grito', bocaW: .4, bocaH: 14, olhos: { olhar: [0, -.9] } });
      for (const s of [-1, 1]) k.blob([[100 + s * 20, 44], [100 + s * 35, 50], [100 + s * 35, 72], [100 + s * 26, 60]], '#b8b0a0', { lw: 3 });
    });
    k.sombra(100, 192, 30, 5);
    k.txt('+1', 162, 120, 34, '#ffe27a').estrela(40, 126, 9, '#ffe27a').brilho(168, 84, 9).brilho(30, 92, 6).brilho(150, 160, 6);
  },

  // gambiarra: chapéu de mago preso com fita no elmo do guerreiro, que pisca e faz joinha
  'Jeitinho': k => {
    const pele = '#e8b48c', fita = '#b8c2cc';
    corpo(k, { roupa: '#8a2a1e', calca: '#4a3a2a', L: 1.05 });
    k.caixa(70, 138, 60, 11, 3, '#3a2414', { lw: 3 }).caixa(92, 136, 16, 15, 3, OURO, { lw: 2.5 });
    // rolo de fita numa mão
    k.circ(42, 132, 19, fita).circ(42, 132, 9, '#3a3038', { lw: 2.5 }).poli([[58, 124], [74, 118], [76, 126], [60, 134]], fita, { lw: 2.5 });
    k.braco(70, 104, 50, 126, '#8a2a1e', 15, 8, pele);
    // joinha na outra
    k.braco(130, 104, 156, 100, '#8a2a1e', 15, -8, pele);
    k.caixa(145, 74, 14, 22, 7, pele, { lw: 3 }).caixa(146, 88, 28, 22, 8, pele, { lw: 3 });
    for (let i = 0; i < 3; i++) k.risco([[160, 94 + i * 5], [172, 94 + i * 5]], '#b8845c', 2, { reto: true });
    cara(k, { pele, cy: 64, olhos: false, boca: 'dentes', bocaW: .6, bocaH: 9 });
    k.olho(87, 66, 9, { lado: -1, pele }).olho(113, 66, 9, { fechado: 'feliz' });
    // elmo com chapéu de mago grudado
    k.blob([[62, 52], [66, 34], [100, 26], [134, 34], [138, 52], [100, 46]], '#9aa6b4');
    k.blob([[68, 38, 1], [80, 16], [100, 4], [124, 6], [112, 14], [132, 38, 1]], '#3a50b8');
    k.estrela(98, 22, 6, '#ffe27a', 5, { lw: 2 });
    k.caixa(60, 30, 80, 10, 2, fita, { lw: 2.5, rot: .28 }).caixa(60, 30, 80, 10, 2, fita, { lw: 2.5, rot: -.28 });
    k.caixa(58, 45, 84, 9, 3, '#7c8898', { lw: 3 });
    k.brilho(178, 60, 9).brilho(26, 96, 6);
  },
});
})();
