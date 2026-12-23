// Monstros de nível 1 a 7 (primeira parte): bichos e criaturas com a piada do título desenhada
(function () {
'use strict';
const PI = Math.PI, BR = '#f6f1e0';

// veia saltada de raiva (marquinha de desenho animado)
const veia = (k, cx, cy, s) => {
  for (const [cor, l] of [[k.TINTA, 6], ['#e8343a', 3]]) for (const a of [-1, 1]) for (const b of [-1, 1])
    k.risco([[cx + a * s, cy + b * s * .3], [cx + a * s * .3, cy + b * s * .3], [cx + a * s * .3, cy + b * s]], cor, l);
};
// mancha de olheira (pintar antes do olho)
const olheira = (k, cx, cy, r, cor) => k.oval(cx, cy + r * .5, r * 1.12, r * .95, cor, { lw: 0, a: .75 });
// copo de café para viagem
const copo = (k, cx, cy, rot) => k.grupo({ x: cx, y: cy, rot: rot || 0 }, () => {
  k.poli([[-8, -22], [8, -22], [6, 0], [-6, 0]], BR, { lw: 2.6 }).poli([[-7.6, -15], [7.6, -15], [6.8, -6], [-6.8, -6]], '#b8824a', { lw: 2 });
  k.caixa(-10, -26, 20, 5.5, 2, '#5a3a26', { lw: 2.4 });
});
// caneca com café e fumaça
const caneca = (k, cx, cy, s, cor, rot) => k.grupo({ x: cx, y: cy, rot: rot || 0, s: s / 20 }, () => {
  k.arco(13, 1, 7, -PI * .5, PI * .5, k.TINTA, 8).arco(13, 1, 7, -PI * .5, PI * .5, cor, 3.5);
  k.caixa(-12, -13, 24, 27, 4, cor, { lw: 2.8 / (s / 20) }).oval(0, -12, 11, 3.6, '#4a2a16', { lw: 2.2 / (s / 20) });
});
// luva de boxe
const luva = (k, cx, cy, rot, flip) => k.grupo({ x: cx, y: cy, rot, flip }, () => {
  k.caixa(-9, 9, 18, 10, 3, BR, { lw: 3 }).circ(-11, 3, 7.5, '#d8343a', { lw: 3 }).circ(0, -2, 15, '#d8343a', { lw: 3.5 });
  k.risco([[-7, -9], [0, -12], [7, -9]], '#ff9a9a', 3);
});
// mosquinha
const mosca = (k, cx, cy) => { k.oval(cx - 3, cy - 4, 4, 2.5, '#dff0ff', { lw: 1.5, rot: .5 }).oval(cx + 3, cy - 4, 4, 2.5, '#dff0ff', { lw: 1.5, rot: -.5 }).circ(cx, cy, 3, '#2a2018', { lw: 0 }); };

Arte.desenhos({
  // lesma sorridente carregando uma meia listrada, furada e fedida no lugar do casco
  'Lesma de Meia Usada': k => {
    const pele = '#a9c94e', esc = '#7d9a30', ver = '#d8483a', cz = '#8a94a8';
    k.oval(158, 187, 36, 5, '#d6ee8c', { lw: 2.5, a: .85 }).circ(190, 180, 3, '#d6ee8c', { lw: 2 });
    k.fedor(114, 32, 24).fedor(168, 100, 16);
    // a meia
    const meia = [[90, 46, 1], [138, 42, 1], [140, 104], [164, 110], [186, 120], [194, 140], [182, 158], [140, 164], [100, 162], [88, 140]];
    k.dentro(meia, () => {
      k.x.fillStyle = BR; k.x.fillRect(80, 30, 120, 140); k.x.fillStyle = ver;
      for (let y = 60; y < 110; y += 17) k.x.fillRect(80, y, 70, 8);
      for (let x = 146; x < 172; x += 17) k.x.fillRect(x, 100, 8, 70);
      k.circ(196, 142, 22, cz, { lw: 2.5 }).circ(88, 160, 20, cz, { lw: 2.5 });
    });
    k.caixa(85, 36, 58, 15, 5, BR, { rot: -.05 });
    for (let i = 0; i < 5; i++) k.risco([[95 + i * 10, 40 - i * .5], [95 + i * 10, 48 - i * .5]], '#b8b09a', 2, { reto: true });
    k.oval(160, 136, 9, 7, esc, { lw: 2.5 }).caixa(100, 106, 20, 18, 2, '#e8b84a', { lw: 2.5, rot: .2 });
    for (const [a, b] of [[104, 110], [116, 112], [102, 121], [114, 123]]) k.risco([[a - 2, b - 2], [a + 2, b + 2]], k.TINTA, 1.6, { reto: true });
    // antenas e corpo
    k.traco([[36, 80], [28, 48]], pele, 7).traco([[54, 78], [62, 46]], pele, 7);
    k.blob([[44, 70], [64, 84], [68, 120], [86, 144], [130, 152], [170, 162], [188, 180], [166, 186], [60, 186], [26, 178], [18, 140], [22, 96]], pele);
    k.risco([[30, 172], [70, 178], [150, 177]], esc, 3, { a: .7 });
    k.circ(96, 164, 4, esc, { lw: 0 }).circ(120, 168, 3, esc, { lw: 0 }).circ(142, 166, 3.5, esc, { lw: 0 });
    k.olho(27, 40, 13, { olhar: [.5, .3], palp: .25, pele }).olho(63, 38, 13, { olhar: [.5, .3], palp: .25, pele });
    k.boca(44, 108, 26, 7, 'sorriso').circ(26, 106, 4.5, '#e89a6a', { lw: 0, a: .7 }).circ(62, 106, 4.5, '#e89a6a', { lw: 0, a: .7 });
    mosca(k, 164, 64); mosca(k, 82, 22);
  },

  // pombo gordo de asas cruzadas e cara fechada, ignorando a migalha
  'Pombo Rabugento': k => {
    const cz = '#8e9bac', esc = '#66748a', claro = '#c2ccd8', lar = '#e8943a';
    k.blob([[12, 178], [18, 168], [32, 170], [36, 180], [26, 186], [14, 185]], '#e0b070', { lw: 2.5 }).circ(44, 184, 2.5, '#e0b070', { lw: 1.8 }).circ(8, 170, 2, '#e0b070', { lw: 1.8 });
    k.poli([[136, 146], [184, 158], [178, 176], [134, 174]], esc).risco([[146, 158], [176, 166]], k.TINTA, 2, { reto: true });
    for (const s of [-1, 1]) { const fx = 100 + s * 18; k.traco([[fx, 172], [fx, 183]], lar, 4, { lw: 2.5 }); for (const d of [-11, 0, 11]) k.traco([[fx, 183], [fx + d, 187]], lar, 3.5, { lw: 2.5 }); }
    k.blob([[50, 112], [68, 82], [100, 74], [132, 82], [150, 112], [154, 150], [132, 176], [100, 180], [68, 176], [46, 150]], cz);
    k.oval(100, 150, 32, 24, claro, { lw: 0 }).oval(100, 93, 31, 13, '#4a9a80', { lw: 0 }).oval(100, 98, 22, 7, '#8a62b8', { lw: 0 });
    // asas cruzadas
    const asa = () => {
      k.blob([[44, 106], [66, 100], [112, 124], [130, 146], [106, 152], [62, 140], [40, 122]], esc);
      k.risco([[70, 118], [104, 138]], k.TINTA, 2).risco([[62, 128], [96, 144]], k.TINTA, 2).risco([[112, 150], [116, 142]], k.TINTA, 2).risco([[120, 149], [123, 141]], k.TINTA, 2);
    };
    k.grupo({ x: 200, flip: true }, asa); asa();
    // cabeça arrepiada
    for (const p of [[[82, 32], [76, 12], [93, 27]], [[94, 28], [100, 5], [107, 28]], [[108, 28], [126, 12], [119, 33]]]) k.poli(p, cz, { lw: 3.5 });
    k.blob([[69, 58], [75, 35], [100, 26], [125, 35], [131, 58], [123, 80], [100, 87], [77, 80]], cz);
    k.olhos(100, 55, 15, 11, { brava: .85, pele: cz, iris: '#f0903a', olhar: [0, .3] });
    k.sobr(85, 41, 22, .38, k.TINTA, 5).sobr(115, 41, 22, -.38, k.TINTA, 5);
    k.poli([[90, 67], [110, 67], [100, 86]], lar, { lw: 3 }).oval(100, 67, 10.5, 4.5, '#f4ece4', { lw: 2.5 });
    veia(k, 140, 28, 9); k.fumaca(156, 70, 8, '#e8e8ee').fumaca(44, 70, 6, '#e8e8ee');
  },

  // sapo de boca enorme cochichando, mão ao lado da boca e olho de lado
  'Sapo Fofoqueiro': k => {
    const vd = '#5cb04a', esc = '#3f8a34', claro = '#d8eaa0';
    for (const s of [-1, 1]) k.oval(88 + s * 52, 166, 22, 17, esc).oval(88 + s * 58, 182, 20, 6, vd, { lw: 3 });
    k.blob([[36, 150], [54, 118], [88, 110], [122, 118], [140, 150], [130, 180], [88, 186], [46, 180]], vd);
    k.oval(88, 158, 30, 22, claro, { lw: 0 });
    k.braco(52, 142, 60, 180, vd, 11, -6);
    k.circ(56, 50, 22, vd).circ(120, 50, 22, vd);
    k.blob([[18, 92], [30, 62], [88, 54], [146, 62], [158, 92], [142, 122], [88, 132], [34, 122]], vd);
    k.olho(56, 48, 15, { olhar: [.95, .35], palp: .22, pele: vd }).olho(120, 48, 15, { olhar: [.95, .35], palp: .22, pele: vd });
    k.circ(82, 72, 1.8, k.TINTA, { lw: 0 }).circ(94, 72, 1.8, k.TINTA, { lw: 0 });
    k.boca(100, 88, 62, 22, 'aberta').risco([[44, 92], [56, 88], [69, 88]], k.TINTA, 3.5);
    k.circ(34, 96, 6, '#e8806a', { lw: 0, a: .6 });
    // mão em concha
    k.traco([[126, 150], [152, 136], [152, 112]], vd, 11);
    k.oval(150, 100, 11, 22, vd, { rot: .12, lw: 3.5 });
    for (const [a, b] of [[143, 80], [151, 76], [159, 81]]) k.circ(a, b, 5.5, vd, { lw: 3 });
    k.balao(154, 20, 66, 26, 'psiu!').balao(178, 60, 32, 18, '...', { tam: 14 });
    k.veloz(166, 98, 12, 3, 'rgba(255,255,255,.7)');
  },

  // abelha furiosa de luvas de boxe, dentes cerrados e ferrão enorme
  'Abelha Brava': k => {
    const am = '#f6c22a', pr = '#3a2616';
    for (const s of [-1, 1]) k.oval(100 + s * 48, 84, 36, 18, '#cfeaf8', { rot: s * -.5, a: .85, lw: 3 }).oval(100 + s * 46, 112, 24, 11, '#cfeaf8', { rot: s * -.12, a: .85, lw: 3 });
    for (const s of [-1, 1]) k.traco([[100 + s * 16, 160], [100 + s * 24, 178]], pr, 4, { lw: 0 });
    k.poli([[85, 160], [115, 160], [100, 195]], '#cdd6de').risco([[95, 168], [99, 184]], '#ffffff', 2.5, { reto: true });
    k.oval(100, 128, 38, 42, am);
    k.dentro({ oval: [100, 128, 38, 42] }, () => { for (const y of [112, 134, 156]) k.risco([[58, y - 4], [100, y + 4], [142, y - 4]], pr, 12); });
    for (const s of [-1, 1]) { k.risco([[100 + s * 14, 34], [100 + s * 24, 14], [100 + s * 36, 12]], pr, 4); k.circ(100 + s * 38, 12, 5, pr, { lw: 0 }); }
    k.oval(100, 92, 26, 9, '#fff3c0', { lw: 3 });
    k.circ(100, 60, 33, am);
    k.olhos(100, 58, 15, 12, { brava: .9, pele: am, olhar: [0, .25] });
    k.sobr(85, 42, 22, .4, pr, 5).sobr(115, 42, 22, -.4, pr, 5);
    k.boca(100, 76, 32, 10, 'dentes', { dentes: 5 });
    veia(k, 126, 32, 8);
    k.braco(66, 116, 40, 128, pr, 7, 6, false).braco(134, 116, 160, 104, pr, 7, -6, false);
    luva(k, 32, 124, -.5); luva(k, 168, 94, .4, true);
    k.txt('BZZ!', 34, 40, 17, '#ffe27a', { rot: -.25 });
    k.veloz(172, 126, 16, 3);
  },

  // goblin de olheiras, gravata torta e crachá, com bandeja de cafés numa mão e pilha de papéis na outra
  'Goblin Estagiário': k => {
    const pele = '#8ac24a', esc = '#5f9030', calca = '#3d4a6e';
    for (const s of [-1, 1]) k.caixa(100 + s * 13 - 8, 156, 16, 24, 4, calca).oval(100 + s * 17, 182, 14, 6, '#3a2616');
    k.blob([[72, 124], [100, 116], [128, 124], [132, 162], [100, 168], [68, 162]], BR);
    k.grupo({ x: 101, y: 121, rot: .28 }, () => k.gravata(0, 0, 32, '#d8343a'));
    k.poli([[88, 118], [100, 126], [92, 132]], BR, { lw: 2.5 }).poli([[112, 118], [100, 126], [108, 132]], BR, { lw: 2.5 });
    k.risco([[86, 124], [82, 142]], '#3a7ac8', 2.5, { reto: true }).caixa(73, 140, 17, 21, 2, '#fffbe8', { lw: 2.5 }).caixa(73, 140, 17, 6, 2, '#3a7ac8', { lw: 2 }).circ(81.5, 152, 3.5, pele, { lw: 1.5 });
    // braço da bandeja
    k.traco([[128, 130], [164, 112], [152, 58]], BR, 12).circ(150, 54, 8, pele, { lw: 3 });
    // cabeça
    k.poli([[72, 76], [40, 66], [70, 98]], pele).poli([[128, 76], [160, 70], [130, 98]], pele);
    k.blob([[68, 90], [74, 64], [100, 56], [126, 64], [132, 90], [122, 110], [100, 116], [78, 110]], pele);
    for (const s of [-1, 1]) olheira(k, 100 + s * 14, 84, 10, '#5a6a8a');
    k.olhos(100, 84, 14, 10, { palp: .45, pele, olhar: [0, .6] });
    k.oval(100, 97, 5.5, 4, esc, { lw: 2.5 }).risco([[90, 106], [95, 104], [100, 107], [105, 104], [110, 106]], k.TINTA, 3);
    k.gota(70, 60, 7);
    // bandeja de cafés
    k.oval(126, 46, 46, 7, '#b8c2cc');
    copo(k, 98, 43, -.08); copo(k, 124, 43); copo(k, 152, 42, .3);
    k.fumaca(100, 10, 5, '#f0e8d8').fumaca(126, 9, 5, '#f0e8d8').gota(172, 36, 6, '#8a5a34');
    // pilha de papéis
    for (let i = 0; i < 9; i++) k.caixa(12 + (i % 3) * 3, 152 - i * 8, 46, 8, 1, i % 4 === 2 ? '#f8e08a' : BR, { lw: 2.2, rot: (k.R() - .5) * .1 });
    k.papel(32, 70, 30, 22, -.3);
    k.braco(74, 130, 46, 160, BR, 12, -8, pele);
  },

  // cogumelo vermelho de pintas, braços cruzados e cara amarrada, com a nuvem de chuva só para ele
  'Cogumelo Mal-Humorado': k => {
    const ver = '#d8343a', cr = '#f2e6c8', cr2 = '#cdbd98';
    k.oval(100, 187, 54, 5, '#8ab8e0', { lw: 2.5, a: .75 });
    for (const s of [-1, 1]) k.oval(100 + s * 20, 182, 16, 6, cr2);
    k.blob([[64, 104], [136, 104], [142, 166], [126, 184], [74, 184], [58, 166]], cr);
    k.oval(100, 108, 58, 9, cr2, { lw: 3 });
    const chapeu = [[22, 98], [38, 60], [100, 46], [162, 60], [178, 98], [150, 110], [100, 114], [50, 110]];
    k.blob(chapeu, ver);
    k.dentro(chapeu, () => { for (const [a, b, c, d] of [[58, 80, 13, 10], [100, 68, 14, 10], [144, 80, 13, 10], [80, 102, 9, 6], [124, 102, 9, 6], [28, 100, 8, 7], [172, 100, 8, 7]]) k.oval(a, b, c, d, '#fffbe8', { lw: 2.5 }); });
    // cara amarrada olhando para a nuvem
    k.olhos(100, 128, 15, 10.5, { brava: .7, pele: cr, olhar: [0, -.5] });
    k.sobr(85, 115, 22, .36, k.TINTA, 5).sobr(115, 115, 22, -.36, k.TINTA, 5);
    k.boca(100, 147, 24, 5, 'triste');
    k.traco([[62, 152], [84, 172], [114, 166]], cr, 9).traco([[138, 152], [116, 172], [86, 166]], cr, 9);
    k.circ(86, 166, 6, cr, { lw: 3 });
    // nuvem de chuva
    for (const [a, b] of [[80, 46], [100, 52], [120, 46], [90, 62], [112, 64]]) k.risco([[a, b - 7], [a - 2, b]], '#8adcff', 3, { reto: true });
    k.gota(66, 62, 5).gota(134, 64, 5).gota(150, 124, 5).gota(48, 130, 5);
    k.nuvem(100, 24, 30, '#77829a');
    k.risco([[86, 22], [94, 25]], k.TINTA, 3, { reto: true }).risco([[114, 22], [106, 25]], k.TINTA, 3, { reto: true }).risco([[94, 34], [100, 32], [106, 34]], k.TINTA, 2.5);
  },

  // morcego de olhos vermelhos e olheiras, acordado de madrugada agarrado numa caneca de café enorme
  'Morcego Insone': k => {
    const pelo = '#7a6a9e', asa = '#4e4270', rosa = '#e8a0b0';
    k.luz(58, 56, 76, '#f4e6a0', .35).circ(58, 56, 42, '#f4e6a0', { lw: 3 }).circ(42, 42, 8, '#d8c878', { lw: 0 }).circ(74, 34, 5, '#d8c878', { lw: 0 }).circ(36, 72, 5, '#d8c878', { lw: 0 });
    k.estrela(164, 24, 7, '#fff3b0').brilho(182, 58, 6).brilho(140, 44, 4).brilho(20, 120, 5);
    k.sombra(100, 189, 40);
    const fazAsa = () => {
      k.blob([[82, 100], [54, 68], [24, 56], [5, 66, 1], [10, 106, 1], [22, 98], [32, 124, 1], [44, 114], [56, 140, 1], [68, 128], [80, 144]], asa);
      k.risco([[80, 104], [10, 104]], k.TINTA, 2, { reto: true }).risco([[80, 106], [32, 122]], k.TINTA, 2, { reto: true }).risco([[80, 110], [56, 138]], k.TINTA, 2, { reto: true });
    };
    fazAsa(); k.grupo({ x: 200, flip: true }, fazAsa);
    for (const s of [-1, 1]) k.poli([[100 + s * 26, 80], [100 + s * 36, 36], [100 + s * 6, 64]], pelo).poli([[100 + s * 24, 70], [100 + s * 32, 46], [100 + s * 13, 64]], rosa, { lw: 0 });
    k.oval(100, 136, 27, 30, pelo).circ(100, 88, 32, pelo);
    for (const s of [-1, 1]) olheira(k, 100 + s * 15, 87, 12.5, '#35264e');
    k.olhos(100, 86, 15, 12.5, { cor: '#ffd2c8', iris: '#e8343a', palp: .28, pele: pelo, olhar: [0, .35] });
    for (const s of [-1, 1]) k.risco([[100 + s * 26, 84], [100 + s * 21, 86], [100 + s * 24, 90]], '#e8343a', 1.4);
    k.oval(100, 103, 5, 3.5, rosa, { lw: 2.2 }).boca(100, 110, 18, 2, 'linha', { presas: true });
    // a caneca
    k.fumaca(138, 122, 6, '#f0e8d8');
    caneca(k, 100, 154, 34, '#e8503a');
    k.txt('!', 100, 158, 22, '#fffbe8', { lw: 0 });
    k.braco(76, 130, 80, 154, pelo, 8, -5).braco(124, 130, 121, 168, pelo, 8, 5);
    k.gota(146, 150, 5, '#8a5a34');
  },

  // esqueleto de cartola e sapato de dança na pose da discoteca, um dedo apontando para o céu
  'Esqueleto Dançarino': k => {
    const osso = '#f0ead6', esc = '#2a2430', O = 6.5;
    k.luz(100, 110, 96, '#c86ae8', .28);
    // globo de espelhos
    k.risco([[34, 4], [34, 16]], '#8a8a96', 2.5, { reto: true }).circ(34, 32, 17, '#b8c4d8');
    k.dentro({ oval: [34, 32, 17, 17] }, () => { for (let i = -2; i < 3; i++) { k.risco([[16, 32 + i * 8], [52, 32 + i * 8]], '#5a6478', 1.5, { reto: true }); k.risco([[34 + i * 8, 14], [34 + i * 8, 50]], '#5a6478', 1.5, { reto: true }); } k.caixa(26, 24, 8, 8, 0, '#ffffff', { lw: 0 }).caixa(34, 32, 8, 8, 0, '#ff9ad8', { lw: 0 }).caixa(42, 24, 8, 8, 0, '#8adcff', { lw: 0 }); }, { lw: 3.5 });
    k.brilho(56, 18, 7).brilho(14, 52, 5);
    k.sombra(104, 187, 46);
    // pernas e sapatos
    k.traco([[102, 150], [80, 164], [70, 178]], osso, O).traco([[120, 150], [140, 162], [146, 178]], osso, O);
    k.circ(80, 164, 5.5, osso, { lw: 3 }).circ(140, 162, 5.5, osso, { lw: 3 });
    for (const [a, s] of [[64, -1], [152, 1]]) k.oval(a, 181, 16, 6.5, esc).oval(a + s * 6, 180, 7, 4, '#fffbe8', { lw: 2 });
    // coluna, bacia e costelas
    k.traco([[100, 122], [106, 132], [110, 142]], osso, O);
    k.blob([[92, 140], [110, 135], [130, 140], [126, 154], [110, 158], [96, 154]], osso).oval(104, 147, 3.5, 4, esc, { lw: 0 }).oval(118, 147, 3.5, 4, esc, { lw: 0 });
    k.blob([[76, 90], [100, 85], [124, 90], [125, 114], [112, 125], [90, 125], [77, 114]], osso);
    for (let i = 0; i < 3; i++) k.risco([[82, 98 + i * 8], [100, 102 + i * 8], [118, 98 + i * 8]], esc, 3);
    k.risco([[100, 90], [100, 120]], esc, 3, { reto: true });
    // braços: mão na cintura e dedo para cima
    k.traco([[78, 94], [54, 114], [90, 142]], osso, O).circ(54, 114, 5.5, osso, { lw: 3 }).circ(90, 142, 6.5, osso, { lw: 3 });
    k.traco([[122, 94], [146, 76], [162, 40]], osso, O).circ(146, 76, 5.5, osso, { lw: 3 });
    k.traco([[164, 36], [170, 14]], osso, 4.5, { lw: 3 }).circ(163, 38, 8, osso, { lw: 3 });
    // caveira de cartola
    k.traco([[98, 76], [100, 88]], osso, O);
    k.poli([[88, 84], [100, 88], [88, 96]], '#d8343a', { lw: 2.5 }).poli([[112, 84], [100, 88], [112, 96]], '#d8343a', { lw: 2.5 });
    k.blob([[73, 56], [77, 38], [97, 31], [117, 38], [121, 56], [115, 68], [111, 80], [83, 80], [79, 68]], osso);
    k.oval(87, 56, 7.5, 8.5, esc, { lw: 0 }).oval(107, 56, 7.5, 8.5, esc, { lw: 0 }).circ(88.5, 55, 2.6, '#ffe27a', { lw: 0 }).circ(108.5, 55, 2.6, '#ffe27a', { lw: 0 });
    k.poli([[97, 62], [94, 68], [100, 68]], esc, { lw: 0 }).boca(97, 70, 24, 7, 'dentes', { dentes: 6 });
    k.grupo({ x: 100, y: 36, rot: .16 }, () => { k.caixa(-15, -28, 30, 26, 3, esc).caixa(-15, -11, 30, 6, 0, '#c86ae8', { lw: 2 }).caixa(-25, -5, 50, 8, 4, esc); });
    k.nota(30, 96, 20, '#ff9ad8').nota(170, 104, 18, '#ffe27a').nota(20, 150, 14, '#8adcff').estrela(180, 150, 7);
  },

  // fantasma aflito abraçado no roteador, com os arcos de sinal em cima da cabeça e as barrinhas caindo
  'Fantasma do Wi-Fi': k => {
    const fa = '#e6eef8', az = '#3a9af0', rot = '#3a4458';
    k.luz(100, 110, 92, '#8ad0ff', .3).sombra(100, 189, 38);
    // sinal em cima da cabeça (o último arco apagado)
    [[30, '#5a6478'], [20, az], [10, az]].forEach(([r, c]) => { k.arco(100, 46, r, PI * 1.22, PI * 1.78, k.TINTA, 9).arco(100, 46, r, PI * 1.22, PI * 1.78, c, 4.5); });
    k.blob([[50, 104], [58, 70], [100, 54], [142, 70], [150, 104], [154, 174], [137, 162], [122, 178], [100, 164], [78, 178], [63, 162], [46, 174]], fa, { a: .96 });
    k.circ(100, 47, 5, az, { lw: 2.5 });
    k.olhos(100, 88, 16, 12, { triste: .7, pele: fa, olhar: [0, .5] });
    k.boca(100, 108, 14, 10, 'grito', { lingua: false }).gota(132, 76, 6);
    // roteador
    for (const s of [-1, 1]) k.traco([[100 + s * 24, 132], [100 + s * 34, 104]], rot, 4.5, { reto: true }).circ(100 + s * 34.5, 102, 4, rot, { lw: 2.5 });
    k.caixa(64, 130, 72, 24, 6, rot);
    k.circ(78, 142, 3.5, '#5ae87a', { lw: 1.5 }).circ(90, 142, 3.5, '#ffd23a', { lw: 1.5 }).circ(102, 142, 3.5, '#e8343a', { lw: 1.5 }).caixa(112, 139, 16, 6, 2, '#1e2430', { lw: 1.5 });
    k.luz(102, 142, 12, '#ff5a4a', .7);
    k.circ(62, 146, 10, fa, { lw: 3.5 }).circ(138, 146, 10, fa, { lw: 3.5 });
    // barrinhas falhando
    for (let i = 0; i < 4; i++) k.caixa(158 + i * 9, 50 - i * 7, 7, 10 + i * 7, 2, i ? '#4a5266' : '#e8343a', { lw: 2.2 });
    k.txt('x', 189, 14, 16, '#ff5a4a', { fonte: 'sans' });
    k.txt('?', 28, 56, 30, '#8ad0ff', { rot: -.2 });
    for (let i = 0; i < 3; i++) k.circ(18 + i * 11, 96, 3.5 - i * .4, '#8ad0ff', { lw: 2, a: 1 - i * .25 });
  },

  // galinha de máscara preta e faixa vermelha dando voadora, com estrelas ninja pelo ar
  'Galinha Ninja': k => {
    const pena = '#f6f1e0', som = '#d8cfb8', ver = '#d8343a', lar = '#f0a030', pr = '#2a2430';
    const shuriken = (cx, cy, r, rot) => k.grupo({ x: cx, y: cy, rot }, () => { k.estrela(0, 0, r, '#b8c4d0', 4).circ(0, 0, r * .2, pr, { lw: 0 }); });
    k.sombra(96, 188, 44);
    shuriken(26, 34, 15, .3); shuriken(176, 30, 12, .8); shuriken(22, 150, 11, .1);
    k.veloz(40, 28, 16, 2).veloz(34, 146, 12, 2);
    // rabo, perna dobrada e perna do chute
    for (const [a, b, r] of [[38, 92, -.9], [30, 108, -.5], [34, 124, -.1]]) k.oval(a + 14, b, 22, 8, som, { rot: r });
    k.traco([[84, 140], [70, 158], [90, 168]], lar, 5).traco([[90, 168], [102, 164]], lar, 4).traco([[90, 168], [100, 174]], lar, 4);
    k.traco([[116, 136], [148, 152], [176, 142]], lar, 5.5);
    for (const [a, b] of [[190, 130], [193, 144], [186, 156]]) k.traco([[176, 142], [a, b]], lar, 4.5);
    k.veloz(150, 166, 30, 2);
    // corpo e asas
    k.oval(94, 112, 42, 36, pena, { rot: -.2 });
    k.blob([[62, 104], [40, 76], [22, 74], [30, 96], [56, 122]], pena).risco([[34, 82], [46, 96]], som, 2.5);
    k.blob([[120, 96], [150, 78], [176, 78], [164, 96], [130, 118]], pena).risco([[152, 84], [140, 98]], som, 2.5);
    // cabeça com crista, máscara e faixa
    k.blob([[98, 42], [96, 26], [106, 30], [112, 18], [120, 30], [130, 24], [128, 42]], ver, { lw: 3.5 });
    k.traco([[90, 50], [66, 40], [52, 48]], ver, 6).traco([[90, 54], [68, 58], [58, 70]], ver, 6);
    k.circ(114, 64, 28, pena);
    k.dentro({ oval: [114, 64, 28, 28] }, () => { k.x.fillStyle = ver; k.x.fillRect(80, 34, 70, 13); k.x.fillStyle = pr; k.x.fillRect(80, 51, 70, 17); k.risco([[84, 47], [144, 47]], k.TINTA, 2.5, { reto: true }); });
    k.circ(88, 46, 5, ver, { lw: 3 });
    k.olhos(115, 60, 11.5, 8.5, { brava: .8, pele: pr, olhar: [.5, .2], lw: 2 });
    k.gota(117, 93, 7, ver).poli([[104, 72], [126, 72], [116, 90]], lar, { lw: 3 });
    k.txt('IÁ!', 164, 116, 20, '#ffe27a', { rot: -.15 });
  },

  // naja em pé de colarinho e gravata, sorriso de vendedor, segurando a maleta com o rabo
  'Cobra de Gravata': k => {
    const vd = '#6aa84a', esc = '#4a8234', barr = '#ecdf9c';
    // maleta
    k.arco(160, 112, 10, PI, PI * 2, k.TINTA, 9).arco(160, 112, 10, PI, PI * 2, '#5a3418', 4);
    k.caixa(132, 112, 58, 40, 5, '#8a5a30').caixa(132, 126, 58, 6, 0, '#5a3418', { lw: 2 }).caixa(154, 122, 14, 12, 2, '#f2c23a', { lw: 2.5 });
    // corpo enrolado e rabo passando na alça
    k.oval(84, 172, 60, 14, vd).oval(84, 156, 44, 13, vd);
    k.traco([[126, 176], [150, 178], [172, 166], [166, 128], [158, 104], [168, 94]], vd, 10);
    k.traco([[84, 152], [80, 120], [92, 92]], vd, 34);
    k.traco([[84, 156], [81, 122], [92, 96]], barr, 16, { lw: 0, chapado: true });
    for (let i = 0; i < 4; i++) k.risco([[75 + (i > 1 ? 2 : 0), 150 - i * 11], [90 + (i > 1 ? 3 : 0), 150 - i * 11]], '#b8a85a', 2, { reto: true });
    // capelo aberto
    k.blob([[40, 72], [58, 34], [96, 22], [134, 34], [152, 72], [134, 104], [96, 112], [58, 104]], esc);
    k.blob([[58, 72], [70, 48], [96, 40], [122, 48], [134, 72], [122, 96], [96, 102], [70, 96]], barr, { lw: 0 });
    for (const s of [-1, 1]) k.arco(96 + s * 30, 78, 7, 0, 7, esc, 3);
    // colarinho e gravata
    k.gravata(94, 106, 46, '#d8343a');
    k.poli([[72, 100], [94, 110], [80, 122]], BR, { lw: 3 }).poli([[118, 100], [94, 110], [108, 122]], BR, { lw: 3 });
    // cabeça
    k.blob([[66, 56], [72, 30], [96, 20], [120, 30], [126, 56], [116, 76], [96, 82], [76, 76]], vd);
    k.olhos(96, 46, 13, 10, { pupila: 'fenda', cor: '#f6e04a', palp: .32, pele: vd, olhar: [.3, .1] });
    k.sobr(83, 33, 18, -.1, k.TINTA, 4).sobr(110, 28, 18, -.35, k.TINTA, 4);
    k.circ(91, 60, 1.6, k.TINTA, { lw: 0 }).circ(101, 60, 1.6, k.TINTA, { lw: 0 });
    k.risco([[97, 68], [97, 82], [91, 90]], '#e8343a', 3.5).risco([[97, 82], [103, 90]], '#e8343a', 3.5);
    k.boca(97, 66, 34, 6, 'sorriso', { presas: true });
    k.brilho(116, 62, 6).brilho(178, 104, 6, '#ffe9a0');
    k.txt('$', 30, 40, 22, '#ffe27a', { rot: -.2 }).txt('$', 172, 54, 16, '#ffe27a', { rot: .2 });
  },

  // guarda-roupa vivo: portas escancaradas, dentes na abertura, língua no chão e roupas ainda penduradas
  'Armário Mímico': k => {
    const mad = '#a8703a', esc = '#7a4a22', cl = '#c48a4c';
    for (const s of [-1, 1]) k.caixa(100 + s * 40 - 8, 172, 16, 14, 3, esc);
    // portas abertas
    const porta = () => { k.poli([[48, 38], [12, 26], [12, 186], [48, 176]], cl).poli([[42, 52], [20, 46], [20, 168], [42, 162]], mad, { lw: 2.5 }).circ(38, 110, 4, '#f2c23a', { lw: 2.5 }); };
    porta(); k.grupo({ x: 200, flip: true }, porta);
    k.caixa(44, 36, 112, 142, 4, mad).caixa(54, 50, 92, 116, 2, '#24100f', { chapado: true, lw: 3 });
    // roupas no cabide
    k.risco([[54, 70], [146, 70]], '#b8c2cc', 3, { reto: true });
    const roupa = (cx, cor, saia) => { k.arco(cx, 70, 3.5, PI, PI * 2.4, '#b8c2cc', 2); k.blob(saia ? [[cx - 6, 76, 1], [cx + 6, 76, 1], [cx + 14, 118, 1], [cx - 14, 118, 1]] : [[cx - 14, 78, 1], [cx - 5, 74], [cx + 5, 74], [cx + 14, 78, 1], [cx + 11, 114, 1], [cx - 11, 114, 1]], cor, { lw: 2.5, t: .4 }); };
    roupa(74, '#4a8ad8'); roupa(101, '#e878a8', true); roupa(128, '#f2c23a');
    // dentes e língua
    for (let i = 0; i < 6; i++) { const a = 55 + i * 15.2; k.poli([[a, 50], [a + 15, 50], [a + 7.5, 68]], '#fffbe8', { lw: 2.5 }); k.poli([[a, 166], [a + 15, 166], [a + 7.5, 148]], '#fffbe8', { lw: 2.5 }); }
    k.blob([[84, 150], [118, 150], [124, 172], [116, 190], [98, 193], [84, 184], [80, 166]], '#e8607a');
    k.risco([[101, 154], [103, 182]], '#b03a56', 2.5).gota(134, 176, 6, '#bfe8f4').gota(70, 180, 4, '#bfe8f4');
    // cornija com os olhos
    k.caixa(38, 26, 124, 14, 4, esc);
    k.circ(78, 20, 16, mad).circ(122, 20, 16, mad);
    k.olhos(100, 20, 22, 12, { brava: .75, pele: mad, cor: '#fff3a0', olhar: [0, .6] });
  },

  // troll verde-acinzentado digitando com sorriso malvado, e os balões de grito saindo da tela
  'Troll do Comentário': k => {
    const pele = '#7f9a78', esc = '#5c7558', cl = '#a8bc9c';
    k.luz(140, 110, 70, '#8ad0ff', .4);
    k.balao(146, 26, 68, 32, '!!!', { lado: -1, corT: '#d8343a' }).balao(166, 76, 48, 22, '#@!', { lado: -1, tam: 13 });
    // mesa e pés
    k.caixa(104, 166, 90, 20, 3, '#6a4a2e').risco([[110, 176], [188, 176]], '#4a321c', 2, { reto: true });
    k.oval(78, 182, 24, 8, esc).oval(34, 182, 20, 7, esc);
    // corpo
    k.blob([[14, 134], [30, 102], [70, 92], [106, 104], [116, 140], [108, 180], [66, 186], [22, 180]], pele);
    k.oval(70, 150, 30, 26, cl, { lw: 0 }).circ(28, 128, 3, esc, { lw: 0 }).circ(38, 150, 2.5, esc, { lw: 0 });
    // cabeça
    k.poli([[38, 56], [8, 40], [36, 78]], pele).poli([[110, 54], [134, 34], [114, 76]], pele);
    k.blob([[52, 34], [48, 14], [64, 24], [72, 6], [82, 24], [96, 14], [94, 34]], '#4a3a6a', { lw: 3.5 });
    k.blob([[34, 68], [40, 40], [74, 28], [108, 40], [114, 68], [106, 96], [74, 104], [42, 96]], pele);
    k.olhos(80, 56, 15, 10.5, { brava: .8, pele, cor: '#fff3a0', olhar: [.9, .5] });
    k.sobr(64, 43, 22, .4, k.TINTA, 5.5).sobr(97, 43, 22, -.4, k.TINTA, 5.5);
    k.boca(78, 80, 50, 12, 'dentes', { dentes: 7 });
    for (const a of [58, 98]) k.poli([[a - 5, 86], [a, 70], [a + 5, 86]], '#fffbe8', { lw: 2.5 });
    k.oval(84, 70, 10, 9, esc, { lw: 3 }).circ(50, 74, 2.5, esc, { lw: 0 });
    // notebook de lado
    k.caixa(104, 156, 76, 10, 3, '#9aa6b4').poli([[164, 158], [178, 158], [196, 108], [183, 105]], '#55606e');
    k.risco([[168, 154], [184, 110]], '#bfeaff', 4, { reto: true });
    // braços digitando
    k.braco(98, 116, 146, 148, pele, 15, -10).braco(84, 130, 122, 150, pele, 15, 10);
    
    k.txt('tec', 132, 126, 12, '#ffe27a', { rot: -.2 });
  },

  // zumbi de camisa amassada e gravata frouxa, caneca pingando numa mão e pasta na outra, olhar de segunda-feira
  'Zumbi de Escritório': k => {
    const pele = '#9ab894', esc = '#6f8e6c', calca = '#3a4258';
    k.sombra(100, 187, 50);
    // folhinha de segunda
    k.grupo({ x: 166, y: 34, rot: .14 }, () => { k.caixa(-20, -20, 40, 40, 3, '#fffbe8', { lw: 3 }).caixa(-20, -20, 40, 12, 3, '#d8343a', { lw: 3 }).txt('SEG', 0, 6, 15, '#3a3038', { lw: 0, fonte: 'sans' }); });
    // pernas
    for (const s of [-1, 1]) k.caixa(100 + s * 14 - 10, 138, 20, 42, 4, calca).oval(100 + s * 17, 182, 16, 6.5, '#2a2018');
    // pasta
    k.arco(154, 142, 8, PI, PI * 2, k.TINTA, 8).arco(154, 142, 8, PI, PI * 2, '#5a3418', 3.5);
    k.caixa(130, 142, 50, 34, 4, '#8a5a30').caixa(149, 150, 12, 9, 2, '#f2c23a', { lw: 2.2 }).papel(170, 142, 16, 14, .3);
    // camisa amassada, para fora da calça
    k.blob([[68, 88], [100, 82], [132, 88], [136, 140], [122, 150], [106, 142], [90, 152], [66, 142]], BR);
    k.risco([[76, 108], [86, 114], [80, 124]], '#b8b09a', 2.2).risco([[120, 104], [112, 116], [124, 126]], '#b8b09a', 2.2).risco([[92, 132], [100, 126], [110, 134]], '#b8b09a', 2.2);
    k.circ(118, 132, 5, '#8a5a34', { lw: 0, a: .6 });
    k.grupo({ x: 102, y: 96, rot: -.22 }, () => k.gravata(0, 0, 40, '#4a6ab8'));
    k.poli([[84, 84], [98, 92], [86, 102]], BR, { lw: 2.5 }).poli([[118, 84], [104, 92], [114, 102]], BR, { lw: 2.5 });
    // braços caídos
    k.braco(132, 96, 154, 140, BR, 13, -6, pele);
    k.braco(70, 96, 42, 128, BR, 13, 8, pele);
    caneca(k, 30, 142, 22, '#e8e4d8', -.5);
    k.gota(20, 162, 5, '#8a5a34').oval(22, 186, 10, 3, '#8a5a34', { lw: 2 });
    // cabeça torta
    k.grupo({ x: 100, y: 54, rot: .12 }, () => {
      k.caixa(-9, 22, 18, 12, 3, esc, { lw: 3 });
      k.blob([[-30, 2], [-26, -24], [0, -32], [26, -24], [30, 2], [22, 24], [0, 30], [-22, 24]], pele);
      for (const [a, b] of [[-14, -40], [-2, -44], [10, -42], [20, -36]]) k.risco([[a * .8, -28], [a, b]], '#3a3038', 3);
      olheira(k, -13, -2, 11, '#5a4a7a'); olheira(k, 14, -3, 8, '#5a4a7a');
      k.olho(-13, -3, 11.5, { pupila: 'ponto', palp: .42, pele, cor: '#fff3c0', olhar: [-.3, .7] }).olho(14, -4, 8, { pupila: 'ponto', palp: .5, pele, cor: '#fff3c0', olhar: [.4, .8] });
      k.boca(1, 16, 16, 11, 'grito', { lingua: false, baixo: 2 });
      k.risco([[16, -24], [24, -14]], '#4a3a3a', 2.2, { reto: true }).risco([[17, -18], [22, -21]], '#4a3a3a', 1.8, { reto: true }).risco([[20, -14], [25, -18]], '#4a3a3a', 1.8, { reto: true });
      k.circ(-22, 12, 3, esc, { lw: 0 });
    });
    k.zzz(52, 44, 13, '#c8d4e8');
  },
});
})();
