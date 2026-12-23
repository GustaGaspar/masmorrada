// Monstros (lote 3): meia, barata, ganso, caranguejo, corvo, gelatina, sogra, javali, aranha, urso, banshee, tubarão, esfinge e ciclope
(function () {
'use strict';
const PI = Math.PI;
// bota pequena desenhada em volta do ponto (0,0)
const bota = (k, cor) => { k.blob([[-9, -16, 1], [7, -16, 1], [7, 0], [20, 4], [21, 13, 1], [-9, 13, 1]], cor, { lw: 2.8 }); k.caixa(-10, 11, 32, 5, 2, '#3a2a20', { lw: 2 }); };
const osso = (k, cor) => { for (const sx of [-12, 12]) for (const sy of [-3.5, 3.5]) k.circ(sx, sy, 4.6, cor, { lw: 2.5 }); k.caixa(-12, -3.2, 24, 6.4, 2, cor, { lw: 2.5 }); k.caixa(-14, -2, 28, 4, 0, cor, { lw: 0, chapado: true }); };
// aro colorido com contorno de tinta
const aro = (k, p, cor) => { k.poli(p, null, { lw: 6.5 }); k.poli(p, null, { lw: 3.2, tinta: cor }); };

Arte.desenhos({
  // uma meia listrada sozinha, viva: olhos no peito do pé e o furo do dedão virou boca
  'Meia Perdida Viva': k => {
    const br = '#f6f1e0', verm = '#d8483a', azul = '#4a86d0';
    const corpo = [[60, 36], [112, 32], [114, 88], [130, 108], [166, 114], [188, 138], [174, 162], [116, 168], [66, 162], [52, 126], [56, 76]];
    k.x.translate(-9, 0);
    k.sombra(110, 186, 60, 5);
    for (const lx of [88, 132]) { k.risco([[lx, 164], [lx - 2, 181]], k.TINTA, 4.5); k.oval(lx + 3, 182, 11, 5, verm, { lw: 3 }); }
    k.risco([[58, 112], [40, 100], [30, 80]], k.TINTA, 4.5).circ(29, 76, 7, br, { lw: 3 });
    k.blob(corpo, br);
    k.dentro(corpo, () => {
      k.listras(40, 44, 160, 130, azul, 21, 10, 0);
      k.circ(186, 140, 30, verm, { lw: 3 }).circ(58, 160, 25, verm, { lw: 3 });
    });
    // punho com pregador de roupa
    k.caixa(54, 24, 64, 20, 7, verm);
    for (let i = 1; i < 6; i++) k.risco([[54 + i * 10.6, 28], [54 + i * 10.6, 40]], '#8a2a22', 2, { reto: true });
    k.caixa(78, 4, 10, 30, 2, '#d8a05a', { lw: 2.8, rot: .12 }).risco([[80, 18], [87, 19]], '#8a5a30', 2.5, { reto: true });
    // remendo
    k.caixa(68, 122, 22, 19, 2, '#f2c23a', { lw: 2.5, rot: .2 });
    for (let i = 0; i < 3; i++) k.risco([[66, 126 + i * 6], [71, 127 + i * 6]], k.TINTA, 1.8, { reto: true });
    // furo do dedão = boca
    k.boca(170, 140, 27, 30, 'grito', { dentes: 3, baixo: 3 });
    for (const a of [-2.2, -1.2, .9, 2.0, 2.9]) k.risco([[170 + Math.cos(a) * 15, 140 + Math.sin(a) * 17], [170 + Math.cos(a) * 21, 140 + Math.sin(a) * 23]], k.TINTA, 2, { reto: true });
    k.risco([[176, 156], [186, 164], [178, 172], [188, 180]], verm, 2.6).risco([[60, 26], [50, 16], [56, 8]], verm, 2.6);
    k.olho(118, 100, 15, { olhar: [.7, .5] }).olho(148, 108, 13, { olhar: [.7, .5] });
    k.sobr(116, 81, 18, .35).sobr(151, 91, 15, .6);
    k.txt('?', 164, 62, 30, '#ffe27a').txt('?', 142, 44, 18, '#fff3b0');
  },

  // barata fugindo de mala e chapéu, olhando para trás apavorada
  'Barata Fujona': k => {
    const casca = '#a05e2c', esc = '#6a3a18', cl = '#d8a262', mala = '#c8483a', chap = '#3f5a8a';
    k.veloz(4, 84, 40, 3).veloz(6, 138, 30, 2);
    k.fumaca(30, 174, 11, '#d8cfc0').sombra(108, 186, 46, 5);
    k.risco([[112, 40], [84, 14], [50, 22]], k.TINTA, 3).risco([[126, 34], [108, 8], [72, 6]], k.TINTA, 3);
    // pernas correndo e bracinhos de trás
    k.traco([[90, 150], [66, 164], [48, 152]], esc, 6).traco([[106, 156], [126, 170], [142, 183]], esc, 6);
    k.traco([[78, 118], [52, 122], [40, 108]], esc, 5).traco([[76, 96], [54, 88], [46, 70]], esc, 5);
    k.oval(98, 112, 37, 52, casca, { rot: .3 });
    k.oval(105, 116, 25, 38, cl, { rot: .3, lw: 3 });
    k.grupo({ x: 105, y: 116, rot: .3 }, () => { [[-20, 19], [-6, 23], [8, 23], [22, 17]].forEach(v => k.risco([[-v[1], v[0]], [0, v[0] + 3], [v[1], v[0]]], '#a8743a', 2.2)); });
    // cabeça virada para trás
    k.circ(122, 56, 25, casca);
    k.olhos(117, 54, 11, 11, { olhar: [-1, .15] });
    k.sobr(106, 39, 12, -.5, k.TINTA, 3.5).sobr(128, 39, 12, .3, k.TINTA, 3.5);
    k.boca(120, 73, 13, 9, 'grito', { lingua: false });
    k.gota(90, 40, 6).gota(84, 60, 4.5);
    k.grupo({ x: 132, y: 33, rot: .3 }, () => { k.caixa(-11, -17, 22, 18, 6, chap, { lw: 3 }); k.caixa(-11, -7, 22, 5, 0, '#f2c23a', { lw: 0, chapado: true }); k.oval(0, 0, 21, 5, chap, { lw: 3 }); });
    // mala cheia
    k.grupo({ x: 164, y: 142, rot: -.12 }, () => {
      k.arco(0, -19, 8, PI, 2 * PI, k.TINTA, 4.5);
      k.blob([[-14, -18], [-8, -28], [0, -19]], '#f6f1e0', { lw: 2.5 });
      k.caixa(-25, -18, 50, 36, 5, mala);
      for (const dx of [-15, 9]) k.caixa(dx, -18, 6, 36, 0, '#8a2a22', { lw: 0, chapado: true });
      k.caixa(-25, -18, 50, 36, 5, null, { lw: 4 }).circ(0, 2, 6, '#f2c23a', { lw: 2.2 }).caixa(-4, -18, 8, 7, 1, '#f2c23a', { lw: 2 });
    });
    k.traco([[124, 100], [146, 104], [162, 120]], esc, 5).circ(163, 122, 5, esc, { lw: 2.5 });
  },

  // ganso bravo de quepe e distintivo, gritando e mandando parar com a asa
  'Ganso de Guarda': k => {
    const br = '#f6f1e0', cz = '#d6ceba', lar = '#f08a1e', az = '#2f4a8a', ouro = '#f2c23a';
    k.x.translate(-5, 0);
    k.sombra(100, 186, 54, 5);
    for (const fx of [84, 120]) { k.traco([[fx, 168], [fx, 180]], lar, 6); k.blob([[fx - 13, 186, 1], [fx - 2, 177], [fx + 15, 186, 1]], lar, { lw: 3 }); }
    k.poli([[58, 136], [28, 118], [40, 140], [24, 150], [56, 160]], br);
    // asa esticada: "pare!"
    [[-15, -.5], [-5, -.15], [6, .18], [16, .5]].forEach(v => k.oval(176 + v[0], 84 + Math.abs(v[0]) * .35, 6.5, 17, br, { rot: v[1], lw: 3 }));
    k.blob([[116, 132], [146, 112], [162, 94], [190, 98], [186, 118], [152, 140], [126, 152]], br);
    k.blob([[84, 24], [104, 34], [104, 58], [98, 94], [124, 110], [152, 134], [150, 160], [126, 178], [88, 180], [56, 164], [50, 136], [64, 112], [70, 84], [64, 52], [66, 32]], br);
    k.blob([[66, 138], [98, 130], [110, 150], [90, 168], [62, 156]], cz, { lw: 3 }).risco([[74, 146], [96, 142]], '#a8a08c', 2).risco([[72, 154], [94, 152]], '#a8a08c', 2);
    // bico aberto gritando
    k.poli([[100, 40], [134, 47], [100, 60]], '#a82a2a', { lw: 3 }).oval(113, 52, 8, 3.2, '#e8607a', { lw: 1.8 });
    k.poli([[98, 32], [142, 37], [104, 47]], lar, { lw: 3.5 }).poli([[98, 54], [130, 66], [100, 65]], lar, { lw: 3.5 });
    k.risco([[148, 26], [160, 18]], '#ffffff', 3.2, { reto: true }).risco([[150, 46], [164, 48]], '#ffffff', 3.2, { reto: true }).risco([[140, 68], [150, 76]], '#ffffff', 3.2, { reto: true });
    // quepe
    k.blob([[60, 28, 1], [62, 10], [86, 2], [110, 12], [110, 28, 1]], az);
    k.caixa(58, 21, 54, 10, 3, '#1c2c56', { lw: 3 }).poli([[98, 30], [128, 33], [102, 39]], '#1a1a24', { lw: 3 }).estrela(86, 13, 6, ouro);
    k.olho(89, 43, 8.5, { brava: .8, pele: br, lado: -1, olhar: [.8, .2] });
    // apito no cordão e distintivo
    k.risco([[68, 92], [82, 112], [99, 98]], '#d8343a', 3.2);
    k.caixa(82, 109, 15, 7, 2, '#c8d0d8', { lw: 2.5 }).circ(82, 116, 7, '#c8d0d8', { lw: 2.5 }).circ(82, 116, 2.4, k.TINTA, { lw: 0 });
    k.poli([[118, 128], [140, 128], [140, 144], [129, 155], [118, 144]], ouro, { lw: 3 }).estrela(129, 139, 6, '#fffbe8', 5, { lw: 2 });
  },

  // caranguejo de quepe de cobrador: uma pinça com a conta comprida, a outra pedindo moeda
  'Caranguejo Cobrador': k => {
    const cor = '#e25a3a', esc = '#b23a24', az = '#34508c', papel = '#fffdf2';
    const pinca = (px, py, rot, s) => k.grupo({ x: px, y: py, rot, s }, () => {
      k.blob([[-15, -14], [-19, -38], [-6, -57], [2, -40], [-2, -22]], cor, { lw: 3.5 });
      k.blob([[4, -22], [8, -40], [21, -49], [21, -30], [15, -14]], cor, { lw: 3.5 });
      k.circ(0, -12, 17, cor, { lw: 3.5 });
    });
    k.sombra(100, 186, 70, 5);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) k.traco([[100 + s * 40, 150 - i * 4], [100 + s * (60 + i * 12), 160 - i * 9], [100 + s * (52 + i * 14), 183]], esc, 6);
    // a conta
    k.caixa(11, 6, 30, 172, 2, papel, { lw: 2.8, rot: .04 });
    for (let i = 0; i < 13; i++) k.risco([[17, 16 + i * 11.5], [35 - (i % 3) * 5, 16 + i * 11.5]], '#9a9080', 1.8, { reto: true });
    k.txt('$', 25, 166, 15, '#2a7a3a', { lw: 0, fonte: 'sans' });
    k.traco([[52, 126], [40, 116], [32, 104]], cor, 9).traco([[148, 126], [160, 120], [168, 114]], cor, 9);
    pinca(30, 100, -.08, .82);
    k.blob([[42, 130], [58, 106], [100, 98], [142, 106], [158, 130], [146, 156], [100, 166], [54, 156]], cor);
    k.circ(66, 132, 4, '#f08a6a', { lw: 0 }).circ(134, 132, 4, '#f08a6a', { lw: 0 }).circ(76, 150, 3, '#f08a6a', { lw: 0 }).circ(124, 150, 3, '#f08a6a', { lw: 0 });
    k.boca(100, 138, 34, 7, 'sorriso');
    // olhos no talo e quepe
    for (const s of [-1, 1]) { k.traco([[100 + s * 27, 106], [100 + s * 31, 82]], cor, 7); k.olho(100 + s * 31, 72, 12.5, { palp: .28, pele: cor, olhar: [.8, -.4] }); }
    k.caixa(78, 78, 44, 20, 6, az).estrela(100, 87, 5.5, '#f2c23a');
    k.blob([[74, 97], [100, 93], [126, 97], [132, 105], [100, 100], [68, 105]], '#1c2c56', { lw: 3 });
    // pinça aberta pedindo a moeda
    pinca(168, 112, .22, .9);
    k.moeda(178, 34, 11).risco([[170, 14], [170, 20]], '#fff3b0', 2.5, { reto: true }).risco([[186, 12], [186, 19]], '#fff3b0', 2.5, { reto: true }).brilho(158, 44, 6);
  },

  // corvo de olho aceso pousado numa lápide, com a nuvem de azar por cima
  'Corvo Agourento': k => {
    const pena = '#4a4472', cl = '#6c66a4', pedra = '#9298a0', pe2 = '#5a5e68';
    k.luz(100, 92, 84, '#8a7ad8', .35);
    k.raio(162, 68, 20).raio(36, 62, 13);
    k.blob([[40, 36], [48, 18], [70, 8], [96, 13], [118, 6], [142, 14], [158, 30], [150, 46], [100, 50], [54, 48]], '#5a566e');
    k.risco([[60, 26], [72, 18], [86, 22]], '#7e7a94', 3).risco([[112, 20], [124, 15], [136, 20]], '#7e7a94', 3);
    // lápide
    k.blob([[54, 186, 1], [54, 152], [66, 138], [100, 132], [134, 138], [146, 152], [146, 186, 1]], pedra);
    k.txt('-1', 100, 162, 30, pe2, { lw: 0 }).risco([[128, 140], [122, 152], [130, 160], [126, 170]], pe2, 2.2);
    for (const gx of [50, 150]) k.poli([[gx - 10, 186], [gx - 6, 172], [gx - 2, 182], [gx + 2, 168], [gx + 6, 182], [gx + 10, 174], [gx + 12, 186]], '#5a9a3a', { lw: 2.5 });
    // corvo
    k.poli([[126, 110], [176, 146], [150, 152], [126, 134]], pena);
    for (const fx of [94, 118]) k.traco([[fx, 126], [fx, 135]], '#d8a83a', 4.5, { reto: true, lw: 2.5 });
    k.oval(110, 104, 38, 29, pena, { rot: .3 });
    k.blob([[96, 92], [130, 88], [156, 122], [126, 132], [100, 120]], cl, { lw: 3 }).risco([[108, 104], [134, 106]], pena, 2.4).risco([[112, 115], [140, 117]], pena, 2.4);
    k.poli([[80, 56], [84, 38], [92, 52], [100, 36], [106, 52], [114, 42], [116, 60]], pena);
    k.circ(96, 74, 28, pena);
    k.poli([[76, 64], [28, 92], [50, 94], [80, 96]], '#8c88a2', { lw: 3.5 }).risco([[74, 82], [46, 90]], k.TINTA, 2.2, { reto: true }).circ(70, 74, 1.8, k.TINTA, { lw: 0 });
    k.luz(86, 68, 17, '#ffe14a', .75).luz(110, 68, 17, '#ffe14a', .75);
    k.olhos(98, 68, 12, 9.5, { cor: '#ffe14a', pupila: 'ponto', brava: .9, pele: pena });
  },

  // gelatina verde transparente, de boca aberta e talheres, com restos de aventureiro boiando
  'Gelatina Faminta': k => {
    const v = '#74d84c', aco = '#cdd6de';
    const corpo = [[30, 176], [30, 130], [42, 86], [70, 56], [100, 46], [130, 56], [158, 86], [170, 130], [170, 176], [140, 186], [100, 181], [60, 186]];
    k.sombra(100, 186, 76, 5);
    // garfo e faca
    k.traco([[17, 126], [17, 80]], aco, 5, { reto: true }).caixa(9, 62, 16, 18, 4, aco, { lw: 3 });
    for (const dx of [0, 6, 12]) k.caixa(9 + dx, 42, 4, 24, 2, aco, { lw: 2.5 });
    k.blob([[178, 98, 1], [178, 50], [185, 42], [191, 60], [190, 98, 1]], aco, { lw: 3 }).caixa(179, 96, 10, 30, 3, '#8a5a30', { lw: 3 });
    k.blob(corpo, v, { a: .86 });
    k.dentro(corpo, () => {
      k.grupo({ x: 62, y: 156, rot: -.5, a: .9 }, () => osso(k, '#fffbe8'));
      k.grupo({ x: 100, y: 158, rot: .15, a: .9 }, () => bota(k, '#a8643a'));
      k.grupo({ x: 140, y: 154, rot: .25, a: .9 }, () => { k.blob([[-14, 12, 1], [-14, -4], [0, -15], [14, -4], [14, 12, 1]], '#aab6c4', { lw: 2.8 }); k.caixa(-9, -3, 18, 5, 2, '#2a2430', { lw: 0, chapado: true }); });
      k.x.fillStyle = k.al(v, .2); k.x.fillRect(20, 120, 160, 70);
      k.circ(50, 112, 4, '#c8f8a8', { lw: 0, a: .7 }).circ(152, 124, 5, '#c8f8a8', { lw: 0, a: .7 }).circ(128, 176, 3, '#c8f8a8', { lw: 0, a: .7 });
    });
    k.risco([[48, 96], [56, 76], [72, 64]], '#ffffff', 6, { a: .75 });
    k.olhos(100, 76, 22, 13, { olhar: [0, .7] });
    k.sobr(78, 58, 18, -.3).sobr(122, 58, 18, .3);
    k.boca(100, 96, 78, 32, 'aberta', { dentes: 6, baixo: 5 });
    k.gota(66, 122, 7, '#d8fff0').gota(134, 126, 5.5, '#d8fff0').risco([[66, 106], [66, 116]], '#d8fff0', 3, { reto: true });
    k.braco(36, 128, 18, 112, v, 12, 6).braco(164, 128, 184, 112, v, 12, -6);
  },

  // fantasma de senhora de bobes, óculos de gatinho e pérolas, dando bronca com o rolo de massa
  'Fantasma da Sogra': k => {
    const fa = '#dde9f4', cab = '#b6a4cc', bobe = '#f07a9a', oc = '#d8343a', mad = '#d8a05a';
    const corpo = [[58, 98], [100, 86], [142, 98], [150, 140], [146, 178], [132, 166], [118, 184], [102, 168], [86, 186], [70, 168], [56, 180], [50, 140]];
    k.luz(100, 104, 96, '#bfe0ff', .34);
    k.blob(corpo, fa, { a: .94 });
    k.dentro(corpo, () => k.bolinhas(46, 112, 110, 76, '#f0a8c0', 17, 3.2), { lw: 0 });
    // cabelo com bobes
    k.circ(100, 52, 39, cab);
    [[-40, 40, -1.1], [-26, 20, -.6], [0, 11, 0], [26, 20, .6], [40, 40, 1.1]].forEach(v => { k.caixa(100 + v[0] - 11, v[1] - 7, 22, 14, 5, bobe, { lw: 3, rot: v[2] }); k.circ(100 + v[0], v[1], 2.6, '#a83a5a', { lw: 0 }); });
    k.circ(100, 64, 31, fa);
    k.blob([[70, 56], [78, 40], [100, 34], [122, 40], [130, 56], [116, 46], [100, 50], [84, 46]], cab, { lw: 3 });
    k.olhos(100, 64, 14, 8.5, { brava: .85, pele: fa, olhar: [.5, .2] });
    for (const s of [-1, 1]) aro(k, [[100 + s * 3, 55], [100 + s * 34, 47], [100 + s * 27, 75], [100 + s * 4, 75]], oc);
    k.boca(100, 82, 20, 10, 'aberta', { dentes: 4, lingua: false, cor: '#7a1a2a' });
    k.circ(118, 84, 2, '#6a5a70', { lw: 0 });
    // pérolas
    for (let i = 0; i < 9; i++) k.circ(70 + i * 7.5, 99 + Math.sin(i / 8 * PI) * 9, 4.4, '#fffbe8', { lw: 2 });
    // dedo em riste
    k.caixa(163, 38, 9, 28, 4.5, fa, { lw: 3 });
    k.braco(140, 112, 168, 70, fa, 13, -9);
    k.arco(168, 44, 17, -1.0, -.3, '#ffffff', 2.8).arco(168, 44, 17, PI + .3, PI + 1.0, '#ffffff', 2.8);
    // rolo de massa
    k.braco(60, 112, 40, 132, fa, 13, 9, false);
    k.grupo({ x: 40, y: 132, rot: -.5 }, () => { k.caixa(-38, -4, 14, 8, 3, '#a86a30', { lw: 3 }); k.caixa(24, -4, 14, 8, 3, '#a86a30', { lw: 3 }); k.caixa(-26, -9, 52, 18, 7, mad); k.risco([[-18, -4], [16, -4]], '#f4d8a8', 2.5, { reto: true }); });
    k.circ(40, 132, 9, fa, { lw: 3 });
  },

  // javali em disparada, de capacete e óculos de corrida, levantando poeira
  'Javali Atropelador': k => {
    const pelo = '#96623c', esc = '#65401f', foc = '#f0a8a0', verm = '#d8343a', br = '#fffbe8';
    k.veloz(4, 66, 42, 3).veloz(4, 118, 28, 2);
    k.fumaca(26, 168, 14, '#dccdb0').fumaca(58, 178, 9, '#dccdb0').sombra(110, 187, 66, 4);
    k.grupo({ x: 44, y: 34, rot: -.7, s: .95 }, () => bota(k, '#a8643a'));
    k.estrela(74, 30, 6, '#ffe27a').estrela(22, 52, 4.5, '#fff3b0');
    // pernas de longe e rabo
    k.traco([[64, 148], [44, 160], [26, 148]], esc, 10).traco([[126, 150], [150, 168], [170, 164]], esc, 10);
    k.risco([[40, 106], [26, 98], [30, 86], [20, 80]], esc, 4.5);
    k.blob([[38, 112], [60, 80], [104, 70], [140, 84], [150, 120], [140, 152], [100, 164], [56, 158], [36, 138]], pelo);
    for (let i = 0; i < 5; i++) k.poli([[52 + i * 13, 86 - i * 2.5], [50 + i * 13, 66 - i * 2], [64 + i * 13, 80 - i * 2.5]], esc, { lw: 3 });
    k.traco([[74, 154], [60, 174], [40, 174]], pelo, 11).circ(38, 174, 6.5, '#2a2018', { lw: 2.5 });
    k.traco([[118, 156], [136, 176], [158, 178]], pelo, 11).circ(160, 178, 6.5, '#2a2018', { lw: 2.5 });
    // cabeça
    k.poli([[112, 86], [98, 60], [124, 72]], pelo);
    k.blob([[110, 98], [128, 76], [158, 76], [180, 102], [193, 126], [186, 148], [160, 154], [130, 146], [112, 124]], pelo);
    k.oval(182, 128, 10, 15, foc, { lw: 3, rot: -.15 }).circ(181, 123, 2.2, k.TINTA, { lw: 0 }).circ(183, 133, 2.2, k.TINTA, { lw: 0 });
    k.risco([[132, 138], [150, 144], [170, 140]], k.TINTA, 3);
    k.blob([[160, 146], [163, 124], [172, 108], [173, 126], [171, 148]], br, { lw: 3 });
    k.blob([[140, 146], [141, 128], [148, 114], [151, 130], [150, 148]], br, { lw: 3 });
    // capacete e óculos
    k.blob([[106, 96, 1], [110, 68], [136, 52], [162, 64], [170, 88, 1]], verm);
    k.risco([[118, 68], [138, 58], [158, 66]], br, 6).risco([[106, 96], [170, 88]], '#8a1c22', 4, { reto: true });
    k.risco([[108, 90], [136, 98]], '#2a2430', 6, { reto: true });
    k.circ(150, 104, 15, '#2a2430', { lw: 3 }).circ(150, 104, 11.5, '#bfe8ff', { lw: 0 });
    k.olho(150, 104, 10, { brava: .85, pele: '#bfe8ff', lado: -1, olhar: [.8, .3] });
    k.risco([[142, 96], [148, 93]], '#ffffff', 2.5, { reto: true });
  },

  // aranha vovó de óculos pendurada no fio, tricotando um cachecol comprido
  'Aranha Tricoteira': k => {
    const cor = '#7a58b0', esc = '#4e3478', la = '#e8607a', la2 = '#fffbe8', ag = '#f2d27a';
    const cach = [[87, 140], [113, 140], [116, 160], [136, 168], [178, 164], [182, 184], [130, 187], [100, 182], [86, 164]];
    k.risco([[100, 2], [100, 30]], '#e8e8f0', 2.6, { reto: true });
    for (const s of [-1, 1]) {
      k.traco([[100 + s * 22, 46], [100 + s * 56, 20], [100 + s * 82, 44]], esc, 6);
      k.traco([[100 + s * 28, 62], [100 + s * 68, 54], [100 + s * 90, 84]], esc, 6);
      k.traco([[100 + s * 24, 78], [100 + s * 62, 90], [100 + s * 76, 120]], esc, 6);
    }
    // novelo
    k.risco([[46, 152], [62, 136], [84, 148]], la, 3);
    k.circ(36, 166, 19, la).arco(36, 166, 12, .3, 2.4, '#a83a52', 2.2).arco(30, 160, 13, -1.2, .6, '#a83a52', 2.2).arco(42, 172, 12, 2.6, 4.6, '#a83a52', 2.2);
    k.circ(100, 56, 32, cor);
    k.coracao(100, 52, 11, la, { lw: 2.5 });
    // cachecol listrado
    k.blob(cach, la);
    k.dentro(cach, () => k.listras(80, 136, 110, 54, la2, 13, 6, .5), { lw: 3.5 });
    for (let i = 0; i < 3; i++) k.risco([[181, 168 + i * 6], [190, 169 + i * 6]], la, 3, { reto: true });
    // cabeça de vovó
    k.circ(100, 102, 27, cor);
    for (const s of [-1, 1]) k.circ(100 + s * 9, 82, 2.6, '#f6f1e0', { lw: 0 }).circ(100 + s * 22, 88, 2.2, '#f6f1e0', { lw: 0 });
    k.olhos(100, 102, 12, 9, { olhar: [0, .8], palp: .2, pele: cor });
    for (const s of [-1, 1]) k.arco(100 + s * 12, 102, 11.5, 0, 7, k.TINTA, 4.4).arco(100 + s * 12, 102, 11.5, 0, 7, ag, 2);
    k.risco([[99, 101], [101, 101]], ag, 2.4, { reto: true });
    k.boca(100, 118, 14, 3.5, 'sorriso', { presas: true });
    // agulhas nas patas da frente
    k.traco([[86, 152], [136, 116]], ag, 3.2, { reto: true, lw: 2.2 }).circ(137, 115, 4, la, { lw: 2.2 });
    k.traco([[114, 152], [64, 116]], ag, 3.2, { reto: true, lw: 2.2 }).circ(63, 115, 4, la, { lw: 2.2 });
    for (const s of [-1, 1]) k.traco([[100 + s * 22, 114], [100 + s * 40, 134], [100 + s * 17, 146]], esc, 6).circ(100 + s * 16, 147, 5, esc, { lw: 2.5 });
  },

  // ursinho remendado flutuando numa aura roxa, com um olho de botão e o outro aceso
  'Urso de Pelúcia Possuído': k => {
    const pelo = '#bd854c', cl = '#e8c494', esc = '#8a5a2e', rx = '#9a4ae8', ench = '#fffbe8';
    k.luz(100, 98, 100, rx, .7);
    k.blob([[100, 4], [134, 22], [172, 48], [182, 100], [166, 150], [134, 178], [100, 170], [66, 178], [34, 150], [18, 100], [28, 48], [66, 22]], '#b06af0', { a: .3, lw: 0 });
    k.sombra(100, 188, 34, 4);
    k.grupo({ x: 100, y: 98, rot: -.1, s: .93 }, () => {
      for (const s of [-1, 1]) k.oval(s * 23, 62, 15, 20, pelo, { rot: s * -.3 }).oval(s * 25, 70, 8, 9, cl, { lw: 2.5 });
      // braço rasgado, preso por um fio
      k.nuvem(40, 8, 11, ench, { lw: 2.5 }).risco([[34, 6], [50, 16]], k.TINTA, 2);
      k.oval(54, 32, 11, 20, pelo, { rot: -.25 });
      k.oval(-46, 0, 11, 22, pelo, { rot: -.95 });
      k.oval(0, 30, 32, 34, pelo).oval(0, 34, 20, 23, cl, { lw: 0 });
      k.caixa(-20, 30, 19, 17, 2, '#6f94d8', { lw: 2.5, rot: .2 });
      for (let i = 0; i < 3; i++) k.risco([[-22, 34 + i * 5], [-17, 35 + i * 5]], k.TINTA, 1.6, { reto: true });
      k.risco([[8, 14], [10, 56]], esc, 2.2);
      for (let i = 0; i < 4; i++) k.risco([[5, 20 + i * 10], [13, 22 + i * 10]], k.TINTA, 1.8, { reto: true });
      // cabeça
      for (const s of [-1, 1]) k.circ(s * 34, -66, 15, pelo).circ(s * 34, -65, 8, cl, { lw: 0 });
      k.nuvem(-22, -76, 9, ench, { lw: 2.5 });
      k.circ(0, -36, 40, pelo);
      k.risco([[-20, -72], [-14, -56], [-20, -44]], esc, 2.2);
      for (let i = 0; i < 3; i++) k.risco([[-22, -66 + i * 9], [-13, -64 + i * 9]], k.TINTA, 1.8, { reto: true });
      k.oval(0, -20, 19, 14, cl, { lw: 2.5 }).oval(0, -27, 6.5, 4.5, '#2a2018', { lw: 0 });
      // sorriso costurado torto
      k.risco([[-13, -17], [-4, -11], [6, -14], [15, -22]], k.TINTA, 2.6);
      [[-9, -14], [-1, -12], [6, -14], [12, -19]].forEach(v => k.risco([[v[0] - 1, v[1] - 4], [v[0] + 1, v[1] + 4]], k.TINTA, 1.8, { reto: true }));
      // olho de botão e olho aceso
      k.circ(-17, -46, 9.5, '#2a2230', { lw: 2.5 }).circ(-17, -46, 6, '#4a4458', { lw: 0 });
      k.risco([[-20, -49], [-14, -43]], '#e8d8b0', 2, { reto: true }).risco([[-14, -49], [-20, -43]], '#e8d8b0', 2, { reto: true });
      k.luz(18, -46, 30, '#ff2a2a', .85);
      k.olho(18, -46, 10.5, { cor: '#ff5a3a', iris: '#ffd23a', pupila: 'fenda', brava: .7, pele: pelo, lado: 1, olhar: [0, .2] });
    });
    k.brilho(28, 44, 8, '#e8c0ff').brilho(172, 64, 6, '#e8c0ff').brilho(164, 160, 7, '#e8c0ff').brilho(34, 150, 5, '#e8c0ff');
  },

  // fantasma de mulher berrando no microfone: notas quebradas e uma taça trincando
  'Banshee Desafinada': k => {
    const pele = '#d4f0e8', vest = '#8fd4c4', cab = '#f2f8f6', sc = '#5aa898';
    k.luz(92, 100, 96, '#8fe0d0', .34);
    // cabelo esvoaçante
    k.blob([[110, 40], [134, 18], [164, 12], [148, 28], [170, 38], [140, 48], [124, 62]], cab);
    k.blob([[124, 50], [100, 26], [70, 24], [44, 8], [10, 12], [30, 28], [5, 42], [32, 54], [4, 80], [38, 80], [16, 112], [50, 102], [70, 114], [84, 86]], cab);
    k.risco([[80, 36], [50, 24], [22, 20]], '#b4d0c8', 2.6).risco([[72, 52], [44, 48], [20, 46]], '#b4d0c8', 2.6).risco([[70, 70], [46, 74], [20, 82]], '#b4d0c8', 2.6).risco([[72, 88], [52, 96], [32, 104]], '#b4d0c8', 2.6);
    // vestido em farrapos
    k.blob([[66, 100], [94, 90], [122, 100], [134, 140], [140, 182], [124, 168], [110, 186], [94, 170], [78, 184], [64, 166], [50, 178], [58, 136]], vest, { a: .94 });
    k.risco([[80, 124], [76, 150], [80, 166]], sc, 2.4).risco([[110, 122], [116, 148], [112, 166]], sc, 2.4);
    k.braco(72, 108, 38, 132, vest, 12, 8, pele);
    k.circ(96, 66, 28, pele);
    k.blob([[68, 62], [74, 42], [96, 34], [118, 42], [124, 62], [110, 48], [96, 54], [82, 48]], cab, { lw: 3 });
    k.risco([[76, 56], [87, 62], [76, 68]], k.TINTA, 3.4, { reto: true }).risco([[116, 56], [105, 62], [116, 68]], k.TINTA, 3.4, { reto: true });
    k.boca(96, 80, 22, 24, 'grito', { dentes: 3 });
    // microfone
    k.traco([[140, 122], [126, 96]], '#3a3440', 6, { reto: true }).circ(122, 88, 9.5, '#b8c2cc', { lw: 3 });
    k.risco([[116, 86], [128, 86]], '#7a8490', 1.6, { reto: true }).risco([[117, 91], [127, 91]], '#7a8490', 1.6, { reto: true });
    k.braco(118, 110, 136, 112, vest, 12, 6, pele);
    // notas tortas e quebradas
    k.grupo({ x: 152, y: 58, rot: .5 }, () => k.nota(0, 0, 27, '#ffd45a'));
    k.grupo({ x: 178, y: 92, rot: -.4 }, () => k.nota(0, 0, 21, '#ff8a5a'));
    k.grupo({ x: 122, y: 26, rot: -.3 }, () => k.nota(0, 0, 17, '#ffd45a'));
    k.risco([[158, 30], [166, 37], [160, 42], [168, 49]], k.TINTA, 2.4, { reto: true });
    k.risco([[138, 70], [150, 74], [144, 82], [158, 84]], '#ffffff', 3, { reto: true });
    // taça trincando
    k.oval(168, 182, 13, 4, '#d8f0f8', { lw: 2.8 }).traco([[168, 180], [168, 156]], '#d8f0f8', 3, { reto: true, lw: 2.5 });
    k.blob([[150, 124, 1], [186, 124, 1], [183, 146], [168, 158], [153, 146]], '#d8f0f8', { a: .8, lw: 3 });
    k.risco([[160, 124], [166, 134], [160, 140], [168, 150]], k.TINTA, 2, { reto: true }).risco([[166, 134], [176, 138], [174, 146]], k.TINTA, 2, { reto: true });
    k.poli([[190, 112], [196, 118], [189, 120]], '#d8f0f8', { lw: 2 }).poli([[146, 110], [152, 114], [144, 118]], '#d8f0f8', { lw: 2 }).brilho(188, 140, 6);
  },

  // tubarão de óculos de natação e boia de patinho, espremido numa piscininha inflável
  'Tubarão de Piscina': k => {
    const az = '#6f9fcc', esc = '#4a76a4', br = '#f6f1e0', am = '#ffd23a', lar = '#f08a1e';
    const corpo = [[62, 176], [56, 112], [64, 60], [84, 26], [102, 8], [122, 30], [138, 62], [144, 112], [138, 176]];
    k.sombra(100, 187, 74, 4);
    // rabo sobrando para fora e barbatana das costas
    k.blob([[146, 156], [170, 126], [194, 98], [186, 130], [195, 154], [172, 148], [158, 164]], az);
    k.poli([[62, 64], [28, 82], [60, 106]], az);
    k.oval(100, 150, 68, 13, '#e8503a').oval(100, 152, 57, 8, '#8adcff', { lw: 3 });
    k.blob(corpo, az);
    k.dentro(corpo, () => k.oval(100, 150, 31, 76, br, { lw: 0 }));
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) k.risco([[100 + s * 36, 98 + i * 7], [100 + s * 28, 101 + i * 7]], esc, 2.4, { reto: true });
    // cara: óculos de natação e sorrisão
    k.risco([[62, 56], [138, 56]], '#2a2430', 5, { reto: true });
    for (const s of [-1, 1]) { k.caixa(100 + s * 18 - 14, 45, 28, 22, 9, '#e8503a', { lw: 3 }); k.oval(100 + s * 18, 56, 10, 8, '#bfe8ff', { lw: 2 }); k.olho(100 + s * 18, 56, 6.5, { lw: 0, cor: '#bfe8ff', olhar: [0, .2] }); }
    k.boca(101, 76, 54, 17, 'aberta', { dentes: 7, baixo: 6, lingua: false });
    // piscininha
    k.caixa(30, 150, 140, 20, 10, '#e8503a').caixa(26, 166, 148, 21, 10.5, '#3a8ae8');
    for (const px of [62, 100, 138]) k.risco([[px, 153], [px, 167]], '#a82a22', 2.2, { reto: true }).risco([[px - 19, 169], [px - 19, 184]], '#1e5aa8', 2.2, { reto: true });
    k.risco([[40, 155], [56, 154]], '#ffb0a0', 3, { reto: true }).risco([[36, 172], [54, 171]], '#9ac8ff', 3, { reto: true });
    k.circ(152, 177, 3.5, br, { lw: 2 });
    // boia de patinho e nadadeiras
    k.traco([[50, 114], [68, 130], [100, 136], [132, 130], [150, 114]], am, 18);
    k.circ(140, 104, 13, am).poli([[150, 100], [168, 106], [150, 112]], lar, { lw: 3 }).circ(143, 100, 2.6, k.TINTA, { lw: 0 });
    k.blob([[60, 90], [40, 102], [26, 124], [48, 120], [64, 108]], az).blob([[142, 84], [160, 76], [180, 60], [174, 84], [154, 98]], az);
    k.gota(24, 148, 6).gota(180, 142, 5).gota(14, 166, 4.5);
  },

  // esfinge deitada, de toucado, mostrando cartas com "?" igual apresentadora de programa
  'Esfinge Charadista': k => {
    const pelo = '#e2b25e', esc = '#b88438', pele = '#ecc48c', az = '#2f5aa8', ouro = '#f2c23a', br = '#fffbe8';
    const nem = [[50, 58], [60, 26], [88, 10], [116, 26], [126, 58], [136, 116], [106, 124], [70, 124], [40, 116]];
    k.sombra(108, 187, 82, 4);
    k.traco([[172, 164], [192, 144], [184, 116]], pelo, 7).circ(183, 112, 7, esc, { lw: 3 });
    k.blob([[70, 130], [110, 120], [150, 126], [180, 146], [188, 174], [172, 186], [80, 186], [62, 160]], pelo);
    k.oval(156, 162, 27, 22, pelo).oval(150, 181, 22, 6.5, pelo, { lw: 3 });
    // ampulheta
    k.poli([[13, 136], [39, 136], [26, 156]], '#cfeaf4', { lw: 3, a: .9 }).poli([[26, 156], [39, 176], [13, 176]], '#cfeaf4', { lw: 3, a: .9 });
    k.poli([[19, 140], [33, 140], [26, 151]], ouro, { lw: 0 }).poli([[26, 164], [36, 175], [16, 175]], ouro, { lw: 0 }).risco([[26, 152], [26, 166]], ouro, 2, { reto: true });
    k.caixa(10, 129, 32, 8, 3, '#8a5a30', { lw: 3 }).caixa(10, 175, 32, 8, 3, '#8a5a30', { lw: 3 });
    // peito e pata deitada
    k.blob([[62, 112], [104, 106], [114, 150], [102, 178], [66, 178], [54, 142]], pelo);
    k.caixa(46, 168, 54, 18, 9, pelo).risco([[54, 174], [54, 184]], esc, 2.2, { reto: true }).risco([[62, 174], [62, 184]], esc, 2.2, { reto: true });
    // toucado listrado
    k.blob(nem, ouro);
    k.dentro(nem, () => k.listras(36, 8, 104, 120, az, 14, 6.5, 0));
    k.blob([[66, 56], [72, 38], [88, 32], [104, 38], [110, 56], [106, 80], [88, 92], [70, 80]], pele);
    k.caixa(64, 28, 48, 10, 4, ouro, { lw: 3 }).circ(88, 26, 6, '#e8503a', { lw: 2.5 });
    // cara de esperta
    k.olhos(88, 56, 10, 7.5, { palp: .36, pele, olhar: [.8, 0], iris: '#3a8a5a' });
    for (const s of [-1, 1]) k.risco([[88 + s * 17, 57], [88 + s * 23, 53]], k.TINTA, 2.6, { reto: true });
    k.sobr(78, 45, 12, -.1, k.TINTA, 3).sobr(99, 42, 12, -.35, k.TINTA, 3);
    k.risco([[88, 62], [86, 69], [90, 70]], '#b8844a', 2).risco([[80, 77], [90, 81], [99, 74]], k.TINTA, 3);
    k.arco(88, 104, 20, .25, PI - .25, az, 5).arco(88, 104, 25, .3, PI - .3, ouro, 4);
    // cartas na pata levantada
    [-.42, 0, .42].forEach((r, i) => k.grupo({ x: 152, y: 84, rot: r }, () => { k.caixa(-13, -52, 26, 36, 3, br, { lw: 3 }); k.txt('?', 0, -33, 24, ['#e8503a', '#7a4ac8', '#2f8a5a'][i], { lw: 0 }); }));
    k.braco(108, 130, 150, 88, pelo, 14, -9);
  },

  // ciclope de óculos de uma lente só, apertando o olho para ler a tabela do oculista
  'Ciclope Míope': k => {
    const pele = '#8fb8c8', esc = '#5f8a9c', pano = '#a8643a', pap = '#fffbe8', arm = '#3a2a20';
    k.sombra(84, 187, 60, 4);
    // tabela de letras
    k.traco([[166, 142], [166, 182]], '#8a5a30', 6, { reto: true }).oval(166, 184, 18, 4, '#6a4222', { lw: 3 });
    k.caixa(138, 16, 54, 130, 4, pap);
    k.txt('E', 165, 40, 30, k.TINTA, { lw: 0, fonte: 'sans' }).txt('F P', 165, 70, 18, k.TINTA, { lw: 0, fonte: 'sans' }).txt('T O Z', 165, 91, 12, k.TINTA, { lw: 0, fonte: 'sans' }).txt('L P E D', 165, 106, 8, k.TINTA, { lw: 0, fonte: 'sans' });
    for (let i = 0; i < 3; i++) k.risco([[148 + i * 3, 117 + i * 8], [182 - i * 3, 117 + i * 8]], '#6a6058', 2.4 - i * .5, { reto: true, a: .7 });
    // corpo
    for (const lx of [56, 98]) { k.caixa(lx - 11, 148, 22, 34, 8, pele); k.oval(lx + 3, 182, 17, 6.5, pele, { lw: 3 }); }
    k.braco(32, 120, 36, 84, pele, 14, -15);
    k.blob([[28, 112], [76, 98], [122, 112], [128, 150], [104, 166], [50, 166], [24, 150]], pele);
    k.poli([[28, 138], [126, 138], [128, 162], [112, 174], [98, 160], [84, 176], [68, 160], [52, 174], [38, 160], [24, 166]], pano);
    k.circ(52, 150, 3.5, '#6a3a1e', { lw: 0 }).circ(92, 148, 3, '#6a3a1e', { lw: 0 }).circ(110, 156, 3.5, '#6a3a1e', { lw: 0 });
    // cabeça
    k.poli([[70, 26], [82, 2], [96, 24]], '#f6ecd0');
    for (const ex of [42, 128]) k.oval(ex, 64, 8, 12, pele);
    k.blob([[42, 60], [52, 30], [84, 18], [118, 30], [128, 60], [120, 90], [84, 102], [50, 90]], pele);
    // olho espremido atrás da lente grossa
    k.olho(90, 58, 18, { palp: .46, pele, olhar: [.9, .1], iris: '#c87a2a' });
    k.risco([[76, 66], [90, 70], [104, 66]], k.TINTA, 2.6);
    k.circ(90, 58, 23, '#d8f4ff', { a: .3, lw: 0 });
    k.risco([[66, 56], [42, 60]], arm, 4.5, { reto: true }).risco([[114, 56], [128, 60]], arm, 4.5, { reto: true });
    k.arco(90, 58, 24, 0, 7, arm, 7).arco(90, 58, 19.5, 0, 7, 'rgba(255,255,255,.55)', 2.2).arco(90, 58, 15, 3.6, 4.6, '#ffffff', 3);
    k.sobr(90, 27, 44, .1, arm, 6.5);
    k.risco([[72, 90], [82, 87], [92, 91], [102, 88]], k.TINTA, 3.2).poli([[78, 89], [82, 80], [87, 89]], pap, { lw: 2.2 });
    // dedo apontando a letra
    k.caixa(132, 98, 16, 8, 4, pele, { lw: 3, rot: -.3 });
    k.braco(116, 122, 132, 106, pele, 14, 7);
    k.txt('?', 26, 34, 30, '#ffe27a').gota(128, 34, 6);
  },
});
})();
