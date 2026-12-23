// Maldições (parte 1): pequenas cenas de azar, da 'Chapéu Encantado' à 'Escorregão Épico'
(function () {
'use strict';
const PELE = '#f2c9a4', BR = '#f6f1e0', OURO = '#f2c23a', AZUL = '#5a8ac8', VERDE = '#5aa85a';

// cabeça redonda de heroizinho, com orelhas
const cabeca = (k, cx, cy, r, pele) => {
  pele = pele || PELE;
  for (const s of [-1, 1]) k.circ(cx + s * r * .98, cy + r * .12, r * .22, pele, { lw: 3.2 });
  return k.oval(cx, cy, r, r * .93, pele);
};
const bochechas = (k, cx, cy, d, r) => { for (const s of [-1, 1]) k.circ(cx + s * d, cy, r, '#f0806a', { lw: 0, a: .5 }); return k; };
// pontos de uma forma espetada (pelo arrepiado, juba, cabelo)
const espeto = (cx, cy, rx, ry, n, f, rot) => {
  const p = [];
  for (let i = 0; i < n * 2; i++) { const a = (rot || 0) + i * Math.PI / n, d = i % 2 ? f : 1; p.push([cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d]); }
  return p;
};
// nuvem de bolotas com fundo reto
const nuvem = (k, cx, cy, s, cor) => {
  const B = [[-.62, .12, .36], [-.3, -.2, .44], [.18, -.3, .5], [.62, .08, .38], [0, .12, .4]];
  for (const lw of [7, 0]) { for (const [a, b, r] of B) k.circ(cx + a * s, cy + b * s, r * s, cor, { lw, chapado: true }); k.caixa(cx - s * .62, cy + s * .1, s * 1.24, s * .38, s * .19, cor, { lw, chapado: true }); }
  return k.arco(cx + s * .18, cy - s * .3, s * .36, 3.6, 4.7, k.mix(cor, '#ffffff', .5), 3);
};
// carta de baralho pequena
const cartinha = (k, x, y, rot, naipe) => k.grupo({ x, y, rot }, () => {
  k.caixa(-14, -19, 28, 38, 4, BR, { lw: 2.8 });
  if (naipe === 'c') k.coracao(0, 0, 8, '#e83a4a', { lw: 0 }); else k.poli([[0, -11], [8, 0], [0, 11], [-8, 0]], naipe === 'o' ? '#e83a4a' : '#3a3048', { lw: 0 });
});
// anel de ouro com pedra
const anel = (k, cx, cy, r, pedra) => {
  k.arco(cx, cy, r, 0, 7, k.TINTA, r * .62 + 5).arco(cx, cy, r, 0, 7, OURO, r * .62).arco(cx, cy, r, 3.6, 5, '#fff3b0', r * .2);
  return k.poli([[cx - r * .55, cy - r * 1.15], [cx, cy - r * 1.95], [cx + r * .55, cy - r * 1.15], [cx, cy - r * .7]], pedra || '#e83a5a', { lw: 2.5 });
};
// seta curva grossa (gira de a0 até a1)
const setaArco = (k, cx, cy, r, a0, a1, cor, larg) => {
  const p = [];
  for (let i = 0; i <= 8; i++) { const a = a0 + (a1 - a0) * i / 8; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  const d = a1 > a0 ? 1 : -1, e = p[8], t = [-Math.sin(a1) * d, Math.cos(a1) * d], n = [Math.cos(a1), Math.sin(a1)];
  k.traco(p, cor, larg, { ponta: 'butt', chapado: true });
  return k.poli([[e[0] + t[0] * larg * 1.7, e[1] + t[1] * larg * 1.7], [e[0] + n[0] * larg * 1.4, e[1] + n[1] * larg * 1.4], [e[0] - n[0] * larg * 1.4, e[1] - n[1] * larg * 1.4]], cor, { lw: 3.5, chapado: true });
};
// cupim gordinho de guardanapo
const cupim = (k, x, y, s, flip, rot) => k.grupo({ x, y, s, flip, rot }, () => {
  for (let i = 0; i < 3; i++) k.risco([[-14 + i * 11, 10], [-17 + i * 11, 21]], k.TINTA, 3.2);
  k.oval(-16, 0, 21, 16, '#f6e6b8');
  for (const dx of [-24, -14, -4]) k.arco(dx - 14, 0, 16, -.7, .7, '#d0b070', 2.2);
  k.oval(6, -1, 11, 12, '#f0d494', { lw: 3 });
  k.risco([[20, -21], [18, -31], [24, -35]], k.TINTA, 2.6).risco([[27, -20], [32, -29], [39, -29]], k.TINTA, 2.6);
  k.circ(22, -8, 14, '#eaa04a');
  k.olhos(24, -11, 6, 5.5, { olhar: [.7, .5], lw: 2.4 });
  k.boca(27, -3, 12, 7, 'aberta', { dentes: 2, lw: 2.4 });
  k.poli([[8, -1], [20, 5], [13, 20], [3, 9]], BR, { lw: 2.5 });
});

Arte.desenhos({
  // chapéu sapeca de asinhas voando embora, e o dono careca olhando com gota de susto
  'Chapéu Encantado': k => {
    const ch = '#e8503a';
    k.blob([[40, 196], [46, 178], [100, 168], [154, 178], [160, 196]], AZUL);
    cabeca(k, 100, 142, 44);
    for (const s of [-1, 1]) { k.risco([[100 + s * 40, 126], [100 + s * 52, 116]], '#8a5a30', 3.5).risco([[100 + s * 42, 134], [100 + s * 56, 130]], '#8a5a30', 3.5); }
    k.risco([[70, 122], [78, 110], [92, 104]], '#ffffff', 5, { a: .85 });
    k.olhos(100, 144, 17, 10, { olhar: [.1, -1] }).sobr(82, 127, 14, -.35).sobr(118, 127, 14, .35);
    k.boca(100, 166, 15, 13, 'grito');
    k.gota(158, 110, 9);
    for (const dx of [-22, 0, 22]) k.risco([[100 + dx, 100], [100 + dx, 90 - Math.abs(dx) * .1]], 'rgba(255,255,255,.7)', 3, { reto: true });
    k.grupo({ x: 100, y: 56, rot: -.16 }, () => {
      for (const s of [-1, 1]) {
        k.blob([[s * 30, 8], [s * 50, -18], [s * 72, -14], [s * 66, -2], [s * 76, 4], [s * 62, 10], [s * 64, 18], [s * 44, 18]], '#fffbe8', { lw: 3 });
        k.risco([[s * 44, 6], [s * 58, -4]], '#c8c0a8', 2).risco([[s * 46, 12], [s * 62, 6]], '#c8c0a8', 2);
      }
      k.oval(0, 22, 46, 10, ch);
      k.blob([[-30, 20, 1], [-24, -6], [-10, -32], [16, -50, 1], [8, -28], [24, -4], [30, 20, 1]], ch);
      k.blob([[-30, 20, 1], [0, 27], [30, 20, 1], [27, 9, 1], [0, 16], [-27, 9, 1]], OURO, { lw: 3 });
      k.olhos(-1, -8, 9, 7.5, { brava: .45, pele: ch, olhar: [0, .9] });
      k.boca(-1, 2, 16, 5, 'sorriso', { lw: 3 });
      k.blob([[1, 5], [9, 4], [9, 12], [4, 13]], '#e8607a', { lw: 2 });
    });
    k.estrela(30, 30, 6, '#ffe27a').estrela(176, 84, 5, '#fff3b0');
  },

  // peitoral de armadura virando ferrugem, com um pedaço caindo
  'Ferrugem Repentina': k => {
    const aco = '#b4c0ca', fer = '#d8702a', fe2 = '#a04a1a';
    const forma = [[50, 38], [76, 28], [100, 42], [124, 28], [150, 38], [160, 84], [152, 112, 1], [138, 116, 1], [141, 130, 1], [128, 133, 1], [126, 148, 1], [100, 156], [72, 148], [54, 126], [40, 84]];
    k.caixa(93, 150, 14, 30, 3, '#8a5a30').oval(100, 182, 32, 7, '#6a4222');
    // boneco de treino por baixo, triste com a armadura
    k.caixa(14, 50, 172, 13, 5, '#8a5a30').circ(100, 22, 17, '#d8b078');
    k.olhos(100, 21, 7, 5, { triste: .8, pele: '#d8b078', olhar: [.3, 1], lw: 2.2 }).boca(100, 31, 9, 2.5, 'triste', { lw: 2.5 });
    k.blob(forma, aco);
    k.dentro(forma, () => {
      k.blob([[84, 20], [126, 50], [180, 30], [180, 170], [50, 170], [62, 124], [96, 96]], fer, { lw: 0 });
      k.blob([[30, 110], [56, 104], [70, 130], [60, 170], [30, 170]], fer, { lw: 0 });
      for (const [a, b, r] of [[124, 70, 10], [142, 100, 7], [104, 126, 9], [60, 134, 6], [146, 52, 5], [86, 112, 4]]) k.circ(a, b, r, fe2, { lw: 0, a: .85 });
      for (const [a, b, r] of [[112, 96, 4], [134, 124, 3], [128, 46, 3], [74, 146, 3], [98, 70, 3]]) k.circ(a, b, r, '#f4a84a', { lw: 0 });
      k.oval(118, 108, 6, 8, '#1e120a', { lw: 0, a: .8 });
    });
    k.risco([[100, 50], [100, 110]], '#7f8c98', 3, { reto: true }).risco([[62, 88], [82, 98], [100, 90], [118, 98], [138, 88]], '#8a4a20', 3).risco([[58, 62], [62, 50], [74, 42]], '#f4f8fc', 5);
    k.oval(100, 40, 15, 6, '#7f8c98', { lw: 3 });
    // pedaço caindo e farelo
    k.poli([[150, 136], [170, 130], [176, 148], [160, 158], [148, 150]], fer, { lw: 3 }).circ(162, 144, 3, fe2, { lw: 0 });
    k.veloz(152, 112, 12, 2, 'rgba(255,200,140,.7)');
    for (const [a, b, r] of [[138, 162, 3], [150, 172, 2.4], [130, 174, 2], [166, 170, 2.6], [120, 160, 2], [66, 162, 2.4], [58, 174, 2]]) k.circ(a, b, r, '#f0904a', { lw: 1.4 });
    k.blob([[124, 188], [136, 178], [152, 176], [170, 180], [180, 188]], fer, { lw: 3 });
    k.fumaca(34, 44, 9, '#e8a878');
  },

  // heroizinho de touca dormindo em pé, apoiado na espada, com bolha no nariz
  'Sono Profundo': k => {
    const touca = '#8ab4f0';
    k.sombra(100, 186, 62);
    k.caixa(143, 114, 10, 72, 2, '#dfe6ee', { lw: 3 }).risco([[148, 120], [148, 180]], '#9aa6b4', 2, { reto: true });
    k.caixa(130, 106, 36, 9, 3, OURO, { lw: 3 }).caixa(144, 90, 8, 18, 2, '#6a3a1e', { lw: 2.5 });
    for (const lx of [72, 98]) { k.caixa(lx - 9, 150, 18, 30, 5, '#6a4a2e'); k.blob([[lx - 11, 186], [lx - 10, 174], [lx + 10, 174], [lx + 15, 186]], '#4a3020'); }
    k.blob([[60, 118], [86, 106], [114, 116], [116, 158], [86, 164], [58, 158]], VERDE);
    k.caixa(60, 142, 56, 9, 3, '#5a3418', { lw: 3 }).caixa(82, 140, 13, 13, 3, OURO, { lw: 2.5 });
    k.grupo({ x: 96, y: 74, rot: .2 }, () => {
      cabeca(k, 0, 0, 38);
      k.blob([[8, -38], [34, -52], [58, -44], [66, -22], [52, -30], [30, -28]], touca);
      k.blob([[-38, -8], [-32, -30], [0, -42], [32, -30], [38, -8], [0, -14]], touca);
      k.dentro([[-38, -8], [-32, -30], [0, -42], [32, -30], [38, -8], [0, -14]], () => k.listras(-40, -44, 80, 40, '#fffbe8', 14, 5, .5));
      k.caixa(-40, -17, 80, 12, 6, BR).circ(68, -16, 8, BR, { lw: 3 });
      k.olhos(0, 6, 15, 9, { fechado: true });
      bochechas(k, 0, 16, 24, 6);
      k.circ(-2, 15, 3.5, '#e8a888', { lw: 2 });
      k.boca(6, 25, 11, 9, 'grito', { lingua: false });
      k.circ(-19, 22, 13, '#bfe8ff', { a: .8, lw: 2.5 }).arco(-19, 22, 8, 3.4, 4.6, '#ffffff', 2.5);
    });
    k.braco(66, 124, 140, 102, VERDE, 13, 10, PELE).braco(108, 122, 150, 96, VERDE, 13, -8, PELE);
    k.circ(148, 88, 6, OURO, { lw: 2.5 });
    k.zzz(146, 52, 24);
  },

  // folha de calendário SEG debaixo de chuva e despertador furioso tocando
  'Segunda-Feira': k => {
    const nuv = '#8a94a8';
    k.grupo({ x: 70, y: 130, rot: -.07 }, () => {
      k.caixa(-50, -52, 100, 106, 6, BR);
      k.dentro({ caixa: [-50, -52, 100, 106, 6] }, () => { k.x.fillStyle = '#d8343a'; k.x.fillRect(-52, -54, 104, 30); k.poli([[50, 54], [26, 54], [50, 30]], '#c8c0a8', { lw: 2.5 }); });
      for (const dx of [-26, 0, 26]) k.caixa(dx - 3.5, -60, 7, 17, 3, '#b4c0ca', { lw: 2.2 });
      k.txt('SEG', 0, -2, 38, '#3a3038', { lw: 0 });
      k.boca(0, 32, 26, 5, 'triste');
    });
    nuvem(k, 70, 50, 52, nuv);
    k.olhos(70, 48, 13, 7.5, { brava: .7, pele: nuv, olhar: [0, .8] });
    for (const [a, b] of [[34, 76], [58, 84], [84, 78], [106, 86], [46, 106], [98, 112], [22, 100]]) k.gota(a, b, 6.5);
    k.grupo({ x: 156, y: 142, rot: .12 }, () => {
      for (const s of [-1, 1]) { k.traco([[s * 16, 22], [s * 24, 38]], '#7a2a20', 5, { reto: true }); k.circ(s * 19, -28, 12, OURO); }
      k.caixa(-3.5, -44, 7, 14, 2, '#7a2a20', { lw: 2.5 });
      k.circ(0, 0, 31, '#e8503a').circ(0, 0, 23, BR, { lw: 2.5 });
      k.olhos(0, -5, 9.5, 7.5, { brava: .9, pele: BR });
      k.boca(0, 6, 20, 10, 'aberta', { dentes: 4 });
    });
    for (const s of [-1, 1]) { k.arco(156 + s * 4, 138, 44, s > 0 ? -1.1 : 3.6, s > 0 ? -.5 : 4.2, '#ffe27a', 3); k.arco(156 + s * 4, 138, 51, s > 0 ? -1 : 3.7, s > 0 ? -.6 : 4.1, '#ffe27a', 3); }
    k.raio(172, 62, 12);
  },

  // pato escuro de olhos vermelhos e sorriso malvado, com nuvem de raios em cima
  'Pato da Desgraça': k => {
    const pt = '#4c4664', pt2 = '#353048', bico = '#f2a02a';
    k.luz(100, 120, 96, '#ff4a5a', .55);
    nuvem(k, 100, 46, 46, '#9a96b0').raio(38, 78, 20).raio(164, 70, 18);
    for (const s of [-1, 1]) k.blob([[100 + s * 24 - 16, 187], [100 + s * 24 - 4, 172], [100 + s * 24 + 6, 172], [100 + s * 24 + 16, 187]], bico, { lw: 3 });
    k.blob([[56, 156], [66, 128], [100, 120], [134, 128], [144, 156], [130, 180], [100, 184], [70, 180]], pt);
    k.oval(100, 160, 22, 18, '#6a6484', { lw: 0 });
    for (const s of [-1, 1]) k.blob([[100 + s * 36, 132], [100 + s * 62, 144], [100 + s * 58, 170], [100 + s * 40, 162]], pt2, { lw: 3.5 });
    k.poli([[90, 66], [96, 48], [102, 60], [110, 46], [112, 66]], pt, { lw: 3.5 });
    k.circ(100, 96, 34, pt);
    k.olhos(100, 88, 15, 11, { cor: '#ff5a4a', pupila: 'fenda', brava: .85, pele: pt });
    k.blob([[68, 108], [100, 100], [132, 108], [126, 124], [100, 130], [74, 124]], bico);
    k.risco([[72, 108], [78, 116], [100, 120], [122, 116], [128, 108]], k.TINTA, 3).risco([[70, 104], [72, 108]], k.TINTA, 3).risco([[130, 104], [128, 108]], k.TINTA, 3);
    k.circ(94, 106, 1.8, k.TINTA, { lw: 0 }).circ(106, 106, 1.8, k.TINTA, { lw: 0 });
  },

  // cabeça perdida com interrogação e as lembranças (espada, chapéu de mago) fugindo pela orelha em bolhas
  'Esquecimento': k => {
    const bolha = (cx, cy, r) => k.circ(cx, cy, r, '#bfe8ff', { a: .5, lw: 3 });
    k.blob([[28, 196], [38, 174], [82, 164], [126, 174], [136, 196]], VERDE);
    cabeca(k, 82, 120, 48);
    k.blob([[34, 112], [40, 80], [82, 66], [124, 80], [130, 112], [112, 92], [82, 86], [54, 94]], '#8a5a30');
    k.olho(64, 122, 11, { olhar: [-.8, -.7], lado: -1 }).olho(100, 122, 11, { olhar: [.8, .6], lado: 1 });
    k.sobr(64, 105, 14, -.25).sobr(100, 103, 14, -.25);
    k.boca(82, 148, 12, 9, 'grito', { lingua: false });
    bochechas(k, 82, 138, 30, 6);
    k.txt('?', 80, 34, 46, '#ffe27a');
    for (const [a, b, r] of [[140, 118, 4], [148, 106, 6], [144, 136, 4.5], [152, 148, 5]]) bolha(a, b, r);
    bolha(156, 64, 32);
    k.grupo({ x: 156, y: 64, rot: .7 }, () => { k.caixa(-4, -24, 8, 32, 2, '#dfe6ee', { lw: 2.5 }).caixa(-11, 6, 22, 6, 2, OURO, { lw: 2.5 }).caixa(-3, 11, 6, 11, 2, '#6a3a1e', { lw: 2.2 }); });
    k.arco(156, 64, 25, 3.5, 4.5, '#ffffff', 3.5);
    bolha(166, 168, 24);
    k.oval(166, 180, 17, 4.5, '#4a7ae8', { lw: 2.5 }).poli([[155, 179], [168, 150], [177, 179]], '#4a7ae8', { lw: 2.5 }).estrela(166, 170, 4.5, '#ffe27a', 5, { lw: 1.5 });
    k.arco(166, 168, 18, 3.5, 4.5, '#ffffff', 3);
  },

  // heroizinho se olha no espelho de mão e vê outro rosto, de orelha pontuda e barba
  'Crise de Identidade': k => {
    const outro = '#b4d88a';
    k.blob([[22, 196], [30, 164], [62, 154], [94, 164], [102, 196]], AZUL);
    cabeca(k, 62, 108, 42);
    k.blob([[20, 100], [26, 70], [62, 58], [98, 70], [104, 100], [86, 82], [62, 80], [40, 84]], '#e8b83a');
    k.olhos(62, 110, 15, 10, { olhar: [1, -.2] }).sobr(47, 94, 13, -.3).sobr(77, 92, 13, -.2);
    k.boca(68, 134, 12, 10, 'grito', { lingua: false });
    k.gota(24, 76, 7);
    k.caixa(140, 128, 13, 46, 5, '#8a5a30');
    k.oval(146, 80, 45, 53, OURO).oval(146, 80, 36, 44, '#bfe6f0', { lw: 3 });
    k.dentro({ oval: [146, 80, 36, 44] }, () => {
      for (const s of [-1, 1]) k.poli([[146 + s * 20, 72], [146 + s * 42, 52], [146 + s * 25, 88]], outro, { lw: 3 });
      k.oval(146, 76, 25, 25, outro, { lw: 3.5 });
      k.blob([[121, 80], [134, 88], [146, 84], [158, 88], [171, 80], [166, 110], [146, 126], [126, 110]], '#d8702a', { lw: 3 });
      k.olhos(146, 72, 9.5, 7, { olhar: [-1, .1], lw: 2.5 }).sobr(136, 61, 10, .3, '#a04a1a', 4).sobr(156, 61, 10, -.3, '#a04a1a', 4);
      k.oval(146, 83, 5, 4, '#8ab068', { lw: 2 }).boca(146, 96, 12, 3, 'sorriso', { lw: 2.5 });
    }, { lw: 3 });
    k.risco([[122, 52], [130, 44]], '#ffffff', 4, { a: .9 });
    k.braco(92, 172, 146, 160, AZUL, 13, 10, PELE);
    k.txt('?', 104, 28, 36, '#ffe27a').estrela(186, 20, 5, '#fff3b0');
  },

  // mão aberta com um buraco no meio, por onde as cartas caem
  'Mão Furada': k => {
    const pel2 = '#d9a47c';
    for (const [a, b, c, d] of [[108, 50, 172, 30], [116, 66, 186, 58], [114, 84, 180, 88], [104, 100, 160, 112]]) k.traco([[a, b], [c, d]], PELE, 17, { reto: true });
    k.traco([[62, 46], [70, 24], [88, 12]], PELE, 18);
    k.caixa(4, 42, 32, 64, 6, '#b8303a').caixa(28, 40, 12, 68, 4, OURO, { lw: 3 });
    k.blob([[36, 46], [62, 34], [104, 36], [126, 60], [122, 98], [98, 114], [58, 112], [36, 102]], PELE);
    k.risco([[50, 58], [60, 50], [74, 46]], pel2, 2.5).risco([[112, 54], [118, 70], [114, 90]], pel2, 2.5);
    k.oval(80, 76, 23, 21, '#2a1640', { chapado: true });
    k.dentro({ oval: [80, 76, 23, 21] }, () => cartinha(k, 82, 90, .18, 'c'));
    k.arco(80, 76, 19, 3.5, 5.6, pel2, 3);
    for (const dx of [-16, 0, 18]) k.risco([[80 + dx, 110], [80 + dx, 124]], 'rgba(255,255,255,.65)', 3, { reto: true });
    cartinha(k, 54, 146, -.45, 'o'); cartinha(k, 108, 150, .35, 'p'); cartinha(k, 80, 170, -.1, 'c');
    k.gota(150, 132, 9).estrela(160, 168, 6, '#ffe27a');
  },

  // gato preto arrepiado passando debaixo da escada, com espelho quebrado no chão
  'Azar Supremo': k => {
    const gato = '#4c4668', mad = '#c8935a', L = t => [[22 + 90 * t, 186 - 178 * t], [62 + 90 * t, 186 - 178 * t]];
    k.luz(128, 140, 74, '#ffe14a', .4);
    for (const t of [.14, .34, .54, .74, .92]) k.traco(L(t), '#a8763e', 6, { reto: true, lw: 3 });
    k.traco([L(0)[0], L(1)[0]], mad, 9, { reto: true }).traco([L(0)[1], L(1)[1]], mad, 9, { reto: true });
    // gato
    k.poli(espeto(172, 108, 13, 32, 9, .68), gato, { lw: 3.2 });
    for (const lx of [112, 126, 150, 163]) k.traco([[lx, 160], [lx, 181]], gato, 7, { reto: true, lw: 3 });
    k.poli(espeto(138, 150, 36, 21, 15, .8), gato, { lw: 3.5 });
    for (const s of [-1, 1]) k.poli([[106 + s * 20, 116], [106 + s * 18, 96], [106 + s * 5, 110]], gato, { lw: 3.5 });
    k.poli(espeto(106, 130, 25, 23, 13, .82, .12), gato, { lw: 3.5 });
    k.olhos(106, 128, 10.5, 8.5, { cor: '#ffe14a', pupila: 'fenda' });
    k.boca(106, 141, 12, 6, 'aberta', { presas: true, lw: 2.5 });
    for (const s of [-1, 1]) k.risco([[106 + s * 12, 140], [106 + s * 30, 136]], '#e8e0f0', 1.6, { reto: true });
    // espelho quebrado
    k.oval(44, 177, 34, 11, OURO, { lw: 3.5 }).oval(44, 176, 26, 7, '#bfe6f0', { lw: 2.5 });
    k.risco([[44, 176], [26, 172]], k.TINTA, 2, { reto: true }).risco([[44, 176], [58, 170]], k.TINTA, 2, { reto: true }).risco([[44, 176], [38, 183]], k.TINTA, 2, { reto: true }).risco([[44, 176], [64, 180]], k.TINTA, 2, { reto: true });
    k.poli([[80, 188], [88, 176], [94, 188]], '#bfe6f0', { lw: 2.5 }).poli([[8, 160], [16, 152], [18, 164]], '#bfe6f0', { lw: 2.5 });
    k.estrela(176, 40, 7, '#ffe27a').raio(150, 50, 12);
  },

  // cupins gordinhos de guardanapo devorando um escudo de madeira
  'Cupim Faminto': k => {
    const mad = '#c8935a', mad2 = '#9a6a3a', X = k.x;
    k.circ(100, 98, 76, '#8a94a0').circ(100, 98, 65, mad, { lw: 3 });
    k.dentro({ oval: [100, 98, 65, 65] }, () => {
      for (const a of [68, 100, 132]) k.risco([[a, 20], [a, 176]], mad2, 3, { reto: true });
      k.arco(84, 132, 5, 0, 7, mad2, 2).risco([[112, 50], [116, 64]], mad2, 2).risco([[52, 86], [56, 100]], mad2, 2).risco([[146, 110], [142, 126]], mad2, 2);
    }, { lw: 3 });
    k.circ(100, 98, 17, '#b4c0ca').circ(95, 93, 4, '#f4f8fc', { lw: 0 });
    for (let i = 0; i < 8; i++) k.circ(100 + Math.cos(i * .785 + .39) * 70.5, 98 + Math.sin(i * .785 + .39) * 70.5, 2.8, '#3a3038', { lw: 0 });
    // mordidas: apaga um pedaço e contorna a borda
    const mord = (cx, cy, r) => { X.save(); X.globalCompositeOperation = 'destination-out'; X.beginPath(); X.arc(cx, cy, r, 0, 7); X.fill(); X.globalCompositeOperation = 'source-atop'; X.lineWidth = 8; X.strokeStyle = k.TINTA; X.stroke(); X.restore(); };
    mord(150, 44, 20); mord(166, 68, 14); mord(128, 30, 12); mord(38, 146, 22); mord(60, 166, 13); mord(28, 120, 11); mord(112, 172, 13);
    cupim(k, 156, 44, 1, true, -.25); cupim(k, 40, 154, 1.05, false, -.15); cupim(k, 128, 180, .62, true, 0);
    for (const [a, b, r] of [[132, 60, 2.6], [120, 46, 2], [146, 78, 2.2], [70, 150, 2.6], [62, 136, 2], [84, 164, 2.2], [176, 100, 2], [180, 120, 2.6], [20, 182, 2]]) k.circ(a, b, r, '#f0d8a0', { lw: 1.4 });
    k.blob([[150, 188], [160, 178], [174, 176], [188, 182], [194, 188]], '#e8c890', { lw: 3 });
    k.txt('NHAC', 38, 26, 17, '#fffbe8', { rot: -.2 });
  },

  // mão fantasma saindo de um portal e pegando um anel com a pontinha dos dedos
  'Mão Leve do Destino': k => {
    const fan = '#cdb0ff', fa2 = '#9a78e0';
    k.luz(148, 46, 64, '#5af0d8', .55);
    k.oval(148, 46, 44, 36, '#3ad8c8', { rot: -.35 }).oval(148, 46, 33, 26, '#150c28', { rot: -.35, lw: 3, chapado: true });
    k.risco([[148, 46], [158, 40], [156, 54], [140, 56], [134, 40], [152, 30], [168, 42]], '#3ad8c8', 2.5, { a: .8 });
    k.luz(60, 160, 44, '#ffe27a', .5);
    k.blob([[22, 184], [30, 172], [60, 176], [90, 172], [98, 184], [60, 192]], '#b8303a').risco([[40, 180], [60, 183], [80, 180]], '#7a1a22', 2.5);
    k.traco([[150, 46], [132, 76], [104, 102]], fan, 26);
    for (const [a, b, r] of [[126, 54, 5], [158, 82, 4], [118, 68, 3]]) k.circ(a, b, r, fan, { lw: 2.5, a: .8 });
    // dedos: três levantados, dois pegando o anel
    k.traco([[88, 98], [70, 80], [60, 72]], fan, 10).traco([[80, 104], [56, 94], [42, 92]], fan, 10).traco([[78, 112], [54, 112], [40, 118]], fan, 10);
    k.oval(92, 112, 25, 21, fan, { rot: -.7 });
    anel(k, 60, 158, 13);
    k.traco([[82, 122], [66, 126], [58, 138]], fan, 10).traco([[100, 128], [86, 146], [68, 142]], fan, 11);
    k.risco([[86, 102], [96, 112], [98, 122]], fa2, 2.2).circ(132, 78, 3, fa2, { lw: 0 });
    for (const dx of [-18, 18]) k.risco([[60 + dx, 168], [60 + dx, 176]], 'rgba(255,255,255,.7)', 3, { reto: true });
    k.brilho(30, 144, 8, '#fff3b0').brilho(96, 160, 6, '#fff3b0').brilho(178, 96, 7, '#aaf8ec');
  },

  // dois bonequinhos numa espiral de troca: ele ficou com o laço, ela com o bigode
  'Feitiço do Avesso': k => {
    const rosa = '#f070a8', P = [];
    for (let i = 0; i < 40; i++) { const a = i * .42, r = 8 + i * 2.3; P.push([100 + Math.cos(a) * r, 112 + Math.sin(a) * r * .9]); }
    k.risco(P, '#d0a8ff', 4, { a: .5 });
    // ele, de laço
    for (const lx of [40, 62]) k.caixa(lx - 8, 160, 16, 24, 4, '#4a3a6a', { lw: 3.5 });
    k.blob([[30, 130], [51, 122], [72, 130], [74, 166], [28, 166]], AZUL);
    cabeca(k, 51, 100, 27);
    k.blob([[24, 96], [28, 78], [51, 70], [74, 78], [78, 96], [64, 84], [40, 84]], '#8a5a30', { lw: 3.5 });
    k.olhos(51, 102, 10, 7, { olhar: [0, -1], lw: 2.5 }).boca(51, 117, 12, 3, 'triste', { lw: 3 });
    for (const s of [-1, 1]) k.poli([[51, 68], [51 + s * 20, 56], [51 + s * 20, 80]], rosa, { lw: 3 });
    k.circ(51, 68, 5.5, rosa, { lw: 3 });
    // ela, de bigode
    k.blob([[119, 98], [124, 76], [149, 68], [174, 76], [179, 98], [182, 140], [116, 140]], '#e8b83a');
    for (const lx of [140, 158]) k.blob([[lx - 8, 187], [lx - 6, 176], [lx + 6, 176], [lx + 9, 187]], '#7a3a5a', { lw: 3 });
    k.blob([[134, 126], [164, 126], [180, 176], [149, 182], [118, 176]], rosa);
    cabeca(k, 149, 100, 27);
    k.blob([[122, 98], [126, 78], [149, 70], [172, 78], [176, 98], [160, 86], [149, 90], [138, 86]], '#e8b83a', { lw: 3.5 });
    k.olhos(149, 100, 10, 7, { olhar: [0, 1], lw: 2.5 });
    for (const s of [-1, 1]) k.blob([[149, 110], [149 + s * 10, 107], [149 + s * 21, 112], [149 + s * 25, 104], [149 + s * 24, 116], [149 + s * 12, 118], [149, 115]], '#3a2418', { lw: 2.2 });
    // setas de troca
    setaArco(k, 100, 42, 27, 3.5, 5.7, '#ffe14a', 8); setaArco(k, 100, 42, 27, .35, 2.55, '#5ae0c8', 8);
    k.estrela(22, 40, 7, '#ffe27a').estrela(180, 44, 6, '#fff3b0').brilho(100, 176, 8, '#fff3b0');
  },

  // galinha branca chocando um ninho bem em cima da cabeça de um herói emburrado
  'Galinha na Cabeça': k => {
    const gal = '#fffbe8', verm = '#e83a3a', palha = '#d8a84a';
    k.blob([[34, 196], [42, 180], [100, 172], [158, 180], [166, 196]], '#b8303a');
    cabeca(k, 100, 148, 44);
    for (const s of [-1, 1]) k.blob([[100 + s * 46, 142], [100 + s * 44, 116], [100 + s * 24, 108], [100 + s * 32, 124]], '#8a5a30', { lw: 3.5 });
    k.olhos(100, 150, 17, 10, { brava: .6, pele: PELE, olhar: [0, -1] });
    k.boca(100, 174, 22, 5, 'triste');
    bochechas(k, 100, 164, 30, 6);
    // galinha
    k.blob([[134, 66], [158, 36], [170, 50], [166, 70], [150, 88]], gal, { lw: 3.5 });
    k.blob([[58, 100], [52, 74], [70, 54], [104, 52], [136, 64], [148, 90], [136, 104], [70, 106]], gal);
    k.blob([[92, 74], [118, 70], [130, 84], [114, 96], [94, 92]], '#e4dcc4', { lw: 3 }).risco([[102, 80], [116, 82]], '#b8b098', 2).risco([[100, 87], [112, 89]], '#b8b098', 2);
    k.blob([[56, 32], [58, 18], [66, 24], [70, 11], [77, 24], [86, 19], [82, 34]], verm, { lw: 3 });
    k.circ(68, 46, 20, gal);
    k.poli([[51, 42], [34, 50], [51, 56]], '#f2a02a', { lw: 3 }).oval(55, 62, 4.5, 7, verm, { lw: 2.5 });
    k.olho(66, 43, 7, { fechado: 'feliz' });
    // ninho
    k.oval(134, 98, 8, 11, BR, { lw: 3 });
    k.blob([[46, 102], [58, 118], [100, 126], [142, 118], [154, 102], [142, 96], [100, 104], [58, 96]], palha);
    for (const [a, b, c, d] of [[56, 104, 72, 116], [80, 108, 96, 120], [104, 110, 124, 120], [128, 106, 144, 112], [70, 104, 60, 114], [118, 108, 108, 120], [44, 100, 34, 96], [156, 100, 168, 98], [150, 108, 164, 112]]) k.risco([[a, b], [c, d]], '#8a5a20', 2.2, { reto: true });
    k.oval(24, 60, 8, 3.5, gal, { lw: 2, rot: -.6 }).oval(176, 128, 8, 3.5, gal, { lw: 2, rot: .5 });
    k.txt('CÓ!', 150, 20, 18, '#fffbe8', { rot: .15 });
  },

  // espelho de mão de chifrinhos, cara de malvado e língua de fora
  'Espelho Malvado': k => {
    const vid = '#bfe6f0', verm = '#e83a3a';
    k.caixa(89, 146, 22, 46, 8, '#b8303a').caixa(86, 150, 28, 8, 3, OURO, { lw: 3 });
    for (const s of [-1, 1]) k.blob([[100 + s * 30, 34], [100 + s * 50, 4], [100 + s * 62, 30], [100 + s * 52, 48]], verm);
    k.oval(100, 86, 64, 68, OURO).oval(100, 86, 52, 56, vid, { lw: 3 });
    k.dentro({ oval: [100, 86, 52, 56] }, () => k.listras(40, 20, 60, 60, 'rgba(255,255,255,.45)', 26, 9, -.8), { lw: 3 });
    for (const [a, b] of [[100, 22], [36, 86], [164, 86], [56, 40], [144, 40], [56, 132], [144, 132]]) k.circ(a, b, 3, '#b07a0e', { lw: 0 });
    k.olhos(100, 72, 21, 14, { brava: .9, pele: vid, iris: '#e83a3a', olhar: [0, .5] });
    k.sobr(79, 55, 26, .5, k.TINTA, 6).sobr(121, 55, 26, -.5, k.TINTA, 6);
    k.boca(100, 98, 50, 18, 'aberta', { dentes: 6, lingua: false });
    k.blob([[87, 108, 1], [113, 108, 1], [115, 132], [100, 144], [85, 132]], '#e8607a', { lw: 3 }).risco([[100, 112], [100, 132]], '#b03a56', 2.5, { reto: true });
    k.gota(128, 134, 6).gota(70, 140, 5);
    k.txt('BLÉ', 164, 164, 17, '#fffbe8', { rot: -.2 });
  },

  // leão de terno, óculos e gravata, com carimbo na mão, formulário comprido e a pasta ao lado
  'Leão da Receita': k => {
    const juba = '#c8702a', pelo = '#f2c05a', terno = '#3e4e80';
    k.caixa(6, 152, 46, 32, 4, '#8a5a30').caixa(6, 162, 46, 6, 0, '#5a3418', { lw: 2 }).caixa(24, 160, 10, 10, 2, OURO, { lw: 2.5 }).arco(29, 152, 9, 3.14, 6.28, k.TINTA, 4);
    k.traco([[128, 158], [158, 172], [172, 150]], pelo, 5).circ(173, 146, 7, juba, { lw: 3 });
    for (const lx of [84, 116]) { k.caixa(lx - 10, 152, 20, 28, 4, terno); k.blob([[lx - 13, 187], [lx - 11, 176], [lx + 11, 176], [lx + 15, 187]], '#2a2030', { lw: 3.5 }); }
    k.blob([[60, 110], [100, 98], [140, 110], [144, 162], [100, 168], [56, 162]], terno);
    k.poli([[84, 102], [116, 102], [100, 138]], BR, { lw: 2.5 }).gravata(100, 104, 36);
    k.risco([[84, 102], [100, 138], [100, 166]], '#26325a', 2.5, { reto: true }).risco([[116, 102], [100, 138]], '#26325a', 2.5, { reto: true });
    // formulário
    k.traco([[156, 92], [162, 124], [150, 152], [164, 182]], BR, 26, { chapado: true, lw: 2.8, ponta: 'butt' });
    for (const [a, b] of [[158, 100], [160, 110], [161, 120], [158, 134], [154, 144], [153, 156], [157, 166]]) k.risco([[a - 8, b], [a + 7, b]], '#9a9080', 1.8, { reto: true });
    k.braco(136, 116, 154, 100, terno, 14, -6, pelo);
    // cabeça
    k.poli(espeto(100, 58, 52, 50, 13, .82, .12), juba);
    for (const s of [-1, 1]) k.circ(100 + s * 28, 30, 10, pelo, { lw: 3.5 });
    k.oval(100, 60, 33, 31, pelo);
    k.oval(100, 78, 17, 11, '#fff0c8', { lw: 0 });
    k.olhos(100, 54, 14, 8.5, { palp: .35, pele: pelo, olhar: [.6, .4] });
    for (const s of [-1, 1]) k.arco(100 + s * 14, 54, 12, 0, 7, '#2a1a10', 3);
    k.risco([[98, 54], [102, 54]], '#2a1a10', 3, { reto: true });
    k.poli([[93, 68], [107, 68], [100, 76]], '#7a3a1e', { lw: 2.5 }).risco([[88, 80], [94, 85], [100, 79], [106, 85], [112, 80]], k.TINTA, 2.6);
    // carimbo
    k.caixa(33, 70, 10, 24, 3, '#8a5a30', { lw: 3 }).circ(38, 68, 8.5, '#8a5a30', { lw: 3 }).caixa(22, 96, 32, 11, 3, '#e83a3a', { lw: 3 });
    k.braco(64, 114, 40, 88, terno, 14, 9, pelo);
    k.txt('$', 30, 126, 17, '#e83a3a', { rot: -.2, lw: 0 }).arco(30, 126, 11, 0, 7, '#e83a3a', 2.5);
  },

  // herói gripado: nariz vermelho escorrendo, termômetro na boca, cachecol e lenços usados
  'Gripe do Herói': k => {
    const pele = '#f0d2b0', cach = '#e8503a';
    const lenco = (a, b, s, r) => k.poli(espeto(a, b, s, s * .78, 7, .68, r), BR, { lw: 2.6 }).risco([[a - s * .3, b], [a, b - s * .2], [a + s * .3, b + s * .1]], '#c8c0a8', 2);
    k.blob([[18, 196], [28, 168], [100, 152], [172, 168], [182, 196]], AZUL);
    cabeca(k, 100, 96, 50, pele);
    k.blob([[50, 88], [56, 54], [100, 40], [144, 54], [150, 88], [130, 66], [100, 70], [72, 62]], '#8a5a30');
    k.caixa(72, 30, 46, 20, 8, '#8ad0f0', { lw: 3, rot: -.12 }).circ(84, 40, 3, '#ffffff', { lw: 0 }).circ(104, 36, 3, '#ffffff', { lw: 0 });
    bochechas(k, 100, 112, 32, 10);
    k.olhos(100, 94, 19, 11, { palp: .5, pele, olhar: [0, .7] });
    for (const s of [-1, 1]) k.arco(100 + s * 19, 98, 12, .6, 2.5, '#b890a8', 2.4);
    k.sobr(81, 78, 16, -.3).sobr(119, 78, 16, .3);
    k.boca(96, 134, 20, 4, 'triste');
    k.circ(100, 114, 11, '#e83a3a', { lw: 3 }).circ(96, 110, 3, '#ff9a8a', { lw: 0 });
    k.gota(105, 131, 7, '#a8e8a0');
    // cachecol
    const fx = [[54, 136], [100, 148], [146, 136], [154, 160], [100, 174], [46, 160]];
    k.caixa(56, 160, 26, 34, 4, cach).blob(fx, cach);
    k.dentro(fx, () => k.listras(30, 126, 140, 60, '#fffbe8', 22, 8, 1.2));
    k.dentro({ caixa: [56, 160, 26, 34, 4] }, () => k.listras(56, 174, 26, 20, '#fffbe8', 12, 4, 0));
    k.blob(fx, null);
    k.traco([[104, 134], [160, 146]], '#f6f1e0', 6, { reto: true, lw: 2.8 }).risco([[112, 136], [154, 145]], '#e83a3a', 2.4, { reto: true }).circ(162, 147, 6.5, '#e83a3a', { lw: 2.8 });
    lenco(22, 150, 16, .4); lenco(176, 178, 15, 1.2); lenco(152, 186, 10, 2);
    k.gota(160, 70, 8).txt('ATCHIM', 152, 24, 15, '#fffbe8', { rot: .12 });
  },

  // cabeleira arrepiada e embaraçada, com pente quebrado preso e passarinho morando dentro
  'Dia de Cabelo Ruim': k => {
    const cab = '#e8873a', cb2 = '#a8521a';
    k.blob([[40, 196], [50, 184], [100, 178], [150, 184], [160, 196]], VERDE);
    k.poli(espeto(100, 86, 90, 78, 17, .76, .18), cab);
    for (const [a, b, c] of [[52, 60, 12], [84, 36, 10], [150, 96, 11], [40, 104, 9], [112, 78, 9]]) k.risco([[a - c, b], [a, b - c], [a + c, b], [a, b + c * .6], [a - c * .4, b + c * .1]], cb2, 2.6);
    k.risco([[20, 40], [12, 30], [18, 22], [8, 14]], cab, 3.5).risco([[182, 34], [190, 26], [184, 16], [192, 8]], cab, 3.5);
    cabeca(k, 100, 144, 40);
    k.poli([[60, 140], [62, 112], [76, 126], [84, 106], [96, 124], [108, 104], [118, 124], [130, 108], [136, 126], [140, 140], [128, 122], [100, 116], [72, 122]], cab, { lw: 3.5 });
    k.olhos(100, 148, 15, 9.5, { brava: .55, pele: PELE, olhar: [0, -1] });
    k.risco([[86, 170], [94, 167], [102, 171], [112, 167]], k.TINTA, 3.5);
    // passarinho no ninho
    k.circ(136, 40, 14, '#ffd23a').poli([[148, 38], [160, 42], [148, 46]], '#f2802a', { lw: 2.5 }).olho(139, 37, 5, { olhar: [.6, 0], lw: 2.2 });
    k.risco([[130, 27], [128, 19]], '#ffd23a', 3).risco([[136, 26], [138, 18]], '#ffd23a', 3);
    k.blob([[112, 46], [120, 60], [138, 64], [156, 60], [162, 46], [138, 52]], '#8a5a30', { lw: 3 }).risco([[120, 52], [130, 60]], '#5a3418', 2).risco([[142, 56], [154, 52]], '#5a3418', 2);
    // pente quebrado
    k.grupo({ x: 52, y: 84, rot: -.55 }, () => {
      for (let i = 0; i < 5; i++) k.caixa(-20 + i * 8, 0, 5, 16, 2, '#f070a8', { lw: 2.2 });
      k.poli([[-24, -8], [18, -8], [24, -2], [17, 2], [21, 6], [-24, 6]], '#f070a8', { lw: 3 });
    });
    k.poli([[172, 150], [190, 146], [192, 158], [178, 160], [174, 156]], '#f070a8', { lw: 2.6 }).veloz(168, 136, 10, 2);
    k.nota(174, 22, 12, '#fff3b0');
  },

  // espelho de parede coberto de vapor, com uma carinha triste feita com o dedo
  'Espelho Embaçado': k => {
    const mold = '#b07a42', dedo = '#4a8aa6';
    const fora = [[30, 186, 1], [30, 72], [50, 32], [100, 14], [150, 32], [170, 72], [170, 186, 1]], vid = [[45, 172, 1], [45, 74], [62, 44], [100, 30], [138, 44], [155, 74], [155, 172, 1]];
    k.circ(100, 10, 5, '#b4c0ca', { lw: 2.5 });
    k.blob(fora, mold).blob(vid, '#8cc4d8', { lw: 3 });
    k.dentro(vid, () => {
      for (let i = 0; i < 46; i++) k.circ(52 + k.R() * 96, 40 + k.R() * 128, 14 + k.R() * 14, '#f2f6f6', { lw: 0, a: .5 });
      // carinha desenhada no vapor, escorrendo
      for (const s of [-1, 1]) { k.risco([[100 + s * 20, 84], [100 + s * 20, 98]], dedo, 9); k.risco([[100 + s * 20, 98], [100 + s * 21, 124 + s * 8]], dedo, 3.2); }
      k.risco([[70, 138], [84, 124], [100, 120], [116, 124], [130, 138]], dedo, 9);
      k.risco([[70, 138], [69, 162]], dedo, 3.2).risco([[130, 138], [131, 154]], dedo, 3.2);
      k.circ(69, 164, 3.5, dedo, { lw: 0 }).circ(131, 156, 3.5, dedo, { lw: 0 }).circ(79, 128, 3, dedo, { lw: 0 });
    }, { lw: 3 });
    for (const [a, b] of [[40, 80], [160, 80], [40, 150], [160, 150], [100, 22]]) k.circ(a, b, 2.8, '#6a4222', { lw: 0 });
    k.risco([[38, 60], [46, 44], [58, 34]], '#d8a86a', 3);
    k.fumaca(22, 170, 10, '#eef2f4').fumaca(180, 174, 9, '#eef2f4').fumaca(178, 40, 8, '#eef2f4');
    k.risco([[14, 130], [20, 118], [12, 106], [18, 94]], 'rgba(255,255,255,.7)', 3).risco([[186, 136], [180, 124], [188, 112], [182, 100]], 'rgba(255,255,255,.7)', 3);
    k.gota(16, 62, 6).gota(186, 76, 5);
  },

  // esquilo de máscara de ladrão fugindo com o saco nas costas e um anel na boca
  'Esquilo Ladrão': k => {
    const pelo = '#dc8a3c', claro = '#f8e4bc', esc = '#a85a1e', masc = '#2a2030';
    k.veloz(4, 150, 22, 3);
    k.blob([[90, 172], [52, 170], [22, 142], [12, 96], [28, 48], [60, 30], [86, 46], [72, 68], [56, 96], [62, 126], [88, 146]], pelo);
    k.risco([[40, 140], [30, 100], [42, 62], [62, 46]], '#f4b870', 9, { a: .8 });
    // saco
    k.poli([[92, 66], [84, 50], [100, 56], [112, 48], [108, 66]], '#d8c8a0', { lw: 3 });
    k.blob([[64, 92], [80, 68], [110, 64], [126, 86], [122, 118], [94, 128], [68, 116]], '#d8c8a0');
    k.caixa(74, 96, 16, 14, 2, '#b8a070', { lw: 2.2 }).txt('$', 104, 96, 24, '#7a5a1e', { lw: 0 }).caixa(88, 62, 22, 7, 3, '#8a5a30', { lw: 2.5 });
    // corpo e pernas
    k.traco([[112, 160], [96, 176], [78, 180]], pelo, 10).oval(76, 181, 11, 5, esc, { lw: 3 });
    k.traco([[138, 160], [154, 174], [170, 172]], pelo, 10).oval(172, 173, 11, 5, esc, { lw: 3, rot: -.2 });
    k.blob([[100, 122], [124, 106], [150, 118], [156, 146], [140, 168], [112, 168], [98, 148]], pelo);
    k.oval(136, 146, 12, 17, claro, { lw: 0 });
    k.braco(118, 122, 106, 94, pelo, 9, 5, esc);
    // cabeça
    for (const dx of [-14, 8]) k.blob([[134 + dx, 62], [132 + dx, 38], [148 + dx, 52]], pelo, { lw: 3.5 });
    k.oval(152, 86, 30, 27, pelo);
    k.dentro({ oval: [152, 86, 30, 27] }, () => { k.oval(170, 100, 18, 13, claro, { lw: 0 }); k.caixa(110, 70, 90, 19, 0, masc, { lw: 0, chapado: true }); });
    k.poli([[122, 74], [108, 66], [112, 80]], masc, { lw: 2.5, chapado: true }).poli([[123, 82], [106, 84], [116, 92]], masc, { lw: 2.5, chapado: true });
    k.olhos(157, 80, 11, 7.5, { olhar: [.8, .2], lw: 2.5 });
    k.circ(181, 93, 4.5, '#3a2018', { lw: 0 }).risco([[166, 103], [176, 106]], k.TINTA, 2.6);
    anel(k, 178, 116, 9, '#5ad8f0');
    k.brilho(188, 76, 6, '#fff3b0').gota(128, 44, 6);
  },

  // etiqueta de preço inflada como balão subindo, com as moedas encolhendo embaixo
  'Inflação': k => {
    const et = '#f25a4a', forma = [[24, 80], [54, 36], [108, 22], [148, 40], [158, 80], [148, 120], [108, 136], [54, 124]];
    k.moeda(26, 166, 17).moeda(68, 171, 13).moeda(102, 175, 9.5).moeda(128, 178, 6.5).moeda(147, 181, 4.5).circ(160, 183, 2.4, OURO, { lw: 1.4 });
    for (const [a, b] of [[48, 146], [86, 156], [116, 162]]) k.poli([[a - 4, b], [a + 4, b], [a, b + 6]], '#fffbe8', { lw: 0 });
    k.risco([[100, 142], [108, 150], [98, 158], [104, 166]], BR, 2.6);
    k.poli([[94, 144], [100, 134], [106, 144]], et, { lw: 3 });
    k.blob(forma, et);
    k.dentro(forma, () => k.oval(96, 110, 70, 40, '#c83a34', { lw: 0, a: .35 }));
    k.circ(46, 80, 8, '#2a1640', { lw: 3, chapado: true }).arco(46, 80, 11.5, 0, 7, '#fffbe8', 2.5);
    k.risco([[66, 50], [84, 38], [106, 34]], '#ffffff', 7, { a: .8 });
    k.txt('$', 106, 82, 70, '#fffbe8');
    for (const dx of [-36, -8, 20]) k.risco([[96 + dx, 146 - Math.abs(dx + 8) * .2], [96 + dx, 134 - Math.abs(dx + 8) * .2]], 'rgba(255,255,255,.6)', 3, { reto: true });
    k.poli([[178, 8], [197, 36], [186, 36], [186, 76], [170, 76], [170, 36], [159, 36]], '#5ae07a');
    k.brilho(20, 30, 8, '#fff3b0').brilho(176, 112, 6, '#fff3b0');
  },

  // heroizinho no ar, de pernas para cima, depois de pisar na casca de banana
  'Escorregão Épico': k => {
    const bota = '#5a3a22';
    k.sombra(92, 187, 58);
    k.estrela(100, 26, 9, '#ffe27a').estrela(20, 74, 7, '#fff3b0').estrela(186, 118, 6, '#ffe27a').estrela(36, 30, 5, '#fff3b0');
    // casca de banana voando
    k.veloz(116, 166, 22, 2, 'rgba(255,255,255,.7)');
    k.grupo({ x: 164, y: 166, rot: .35 }, () => {
      k.blob([[0, -6], [-22, 0], [-30, 14], [-10, 8]], '#ffd23a', { lw: 3 }).blob([[0, -6], [22, 0], [30, 14], [10, 8]], '#ffd23a', { lw: 3 });
      k.blob([[-7, -4], [-4, 18], [6, 18], [7, -4]], '#ffe98a', { lw: 3 }).caixa(-4.5, -18, 9, 15, 2, '#c8a02a', { lw: 3 });
    });
    // pernas para cima
    k.braco(116, 98, 142, 40, '#6a5a8a', 15, -10, bota).braco(124, 108, 178, 76, '#6a5a8a', 15, 10, bota);
    k.oval(146, 32, 13, 8, bota, { lw: 3.5, rot: -.5 }).oval(185, 70, 13, 8, bota, { lw: 3.5, rot: .2 });
    k.braco(92, 96, 70, 52, VERDE, 13, 8, PELE);
    k.blob([[70, 112], [94, 84], [128, 92], [130, 120], [100, 140]], VERDE);
    k.traco([[100, 92], [118, 124]], '#5a3418', 6, { reto: true, lw: 2.5 });
    k.braco(104, 132, 140, 146, VERDE, 13, -8, PELE);
    k.grupo({ x: 56, y: 132, rot: -1.05 }, () => {
      cabeca(k, 0, 0, 36);
      k.blob([[-36, -6], [-30, -30], [0, -42], [30, -30], [36, -6], [18, -22], [0, -18], [-18, -22]], '#8a5a30');
      k.olhos(0, 2, 15, 11, { pupila: 'ponto', olhar: [0, 0] }).sobr(-15, -15, 13, -.4).sobr(15, -15, 13, .4);
      k.boca(0, 22, 18, 14, 'grito');
    });
    k.txt('OPA!', 40, 180, 17, '#fffbe8', { rot: -.1 });
    k.gota(98, 160, 7);
  },
});
})();
