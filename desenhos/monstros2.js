// Monstros (parte 2): do Polvo Burocrata ao Verme Colossal, com os chefões
(function () {
'use strict';
const PI = Math.PI;
// carimbo de madeira; a origem é o meio da base
const carimbo = (k, x, y, s, rot, cor) => k.grupo({ x, y, rot, s }, () => {
  k.circ(0, -26, 8, '#9a5a2a', { lw: 3 }).caixa(-4, -20, 8, 14, 2, '#9a5a2a', { lw: 3 });
  k.caixa(-14, -8, 28, 10, 3, '#5a3418', { lw: 3 }).caixa(-12, 1, 24, 4, 1, cor || '#c8303a', { lw: 2 });
});
// osso (roido = com mordida numa ponta)
const osso = (k, roido) => {
  k.traco([[-18, 0], [16, 0]], '#f6f1e0', 8, { reto: true, lw: 3 });
  for (const q of [[-20, -6], [-20, 6], [19, -6]]) k.circ(q[0], q[1], 6.5, '#f6f1e0', { lw: 3 });
  if (!roido) k.circ(19, 6, 6.5, '#f6f1e0', { lw: 3 });
  k.x.fillStyle = '#f6f1e0'; k.x.fillRect(-18, -3.5, 34, 7);
  if (roido) k.risco([[14, 3], [17, 7], [20, 3], [23, 7]], k.TINTA, 2.2, { reto: true });
};
// tracejado fino
const pontilhado = (k, p, cor, larg) => { k.x.save(); k.x.setLineDash([4, 4]); k.risco(p, cor, larg); k.x.restore(); };

Arte.desenhos({
  // polvo de óculos e gravata carimbando, assinando e lendo ao mesmo tempo
  'Polvo Burocrata': k => {
    const p = '#c0689c', p2 = '#8e4474', br = '#f6f1e0';
    for (let i = 0; i < 7; i++) k.caixa(140 + (i % 2) * 4 - (i % 3), 178 - i * 6, 48, 7, 2, i % 3 ? br : '#e8dcb8', { lw: 2.2 });
    k.papel(40, 180, 46, 10, -.03);
    // tentáculos
    k.traco([[82, 126], [62, 150], [64, 176], [80, 180]], p2, 11).traco([[118, 126], [132, 152], [122, 178], [106, 180]], p2, 11);
    k.traco([[74, 112], [42, 98], [20, 62], [27, 22]], p, 12);
    k.traco([[126, 112], [156, 100], [174, 76], [168, 54]], p, 12);
    k.traco([[70, 122], [38, 124], [16, 142], [22, 160]], p, 12);
    k.traco([[130, 122], [150, 126], [164, 118]], p, 12);
    k.traco([[88, 128], [78, 158], [54, 174], [40, 164]], p, 12).traco([[112, 128], [124, 160], [146, 186], [128, 190]], p, 12);
    // o que cada um segura
    carimbo(k, 30, 42, 1, -.25); k.circ(27, 22, 7, p, { lw: 3 });
    k.papel(168, 34, 32, 40, .14); k.circ(168, 54, 7, p, { lw: 3 });
    carimbo(k, 164, 138, 1, 0, '#2f6ab8'); k.circ(164, 118, 7, p, { lw: 3 });
    k.traco([[30, 174], [16, 142]], '#3a6ad8', 4, { reto: true, lw: 2.5 }).poli([[30, 174], [33, 182], [25, 177]], '#2a2a30', { lw: 2 }); k.circ(22, 158, 7, p, { lw: 3 });
    k.risco([[36, 180], [42, 177], [46, 181], [52, 177], [58, 180]], '#3a6ad8', 1.8);
    // cabeça
    k.blob([[56, 96], [50, 56], [68, 22], [100, 10], [132, 22], [150, 56], [144, 96], [124, 116], [100, 120], [76, 116]], p);
    k.circ(74, 28, 4, p2, { lw: 0 }).circ(88, 20, 2.6, p2, { lw: 0 }).circ(128, 30, 3.4, p2, { lw: 0 });
    k.olhos(100, 62, 20, 12, { palp: .38, pele: p, olhar: [.6, .5] });
    for (const s of [-1, 1]) k.caixa(100 + s * 20 - 16, 47, 32, 30, 7, null, { lw: 3.5 });
    k.risco([[96, 60], [104, 60]], k.TINTA, 3.5, { reto: true });
    k.boca(100, 92, 20, 3, 'triste');
    for (const s of [-1, 1]) k.poli([[100, 112], [100 + s * 22, 106], [100 + s * 16, 124]], br, { lw: 3 });
    k.gravata(100, 112, 38, '#d8343a');
  },

  // bruxa de chapéu pontudo enfeitiçando uma planilha com gráfico num cavalete
  'Bruxa da Planilha': k => {
    const pele = '#9ac46a', rx = '#7a52a8', esc = '#3c2a5c', ver = '#2f9a58', mad = '#8a5a30';
    // cavalete com a planilha
    k.traco([[150, 46], [120, 186]], mad, 6, { reto: true }).traco([[150, 46], [184, 186]], mad, 6, { reto: true });
    k.dentro({ caixa: [106, 52, 88, 88, 3] }, () => {
      k.x.fillStyle = '#fffbe8'; k.x.fillRect(100, 50, 100, 100); k.x.fillStyle = ver; k.x.fillRect(100, 50, 100, 13);
      k.x.fillStyle = '#bfe8c0'; k.x.fillRect(106, 63, 22, 40); k.x.fillStyle = '#ffe27a'; k.x.fillRect(150, 73, 22, 10);
      for (let i = 1; i < 4; i++) k.risco([[106 + i * 22, 52], [106 + i * 22, 103]], ver, 1.8, { reto: true });
      for (let i = 0; i < 5; i++) k.risco([[106, 63 + i * 10], [194, 63 + i * 10]], ver, 1.8, { reto: true });
      [[14, '#2f9a58'], [22, '#e8843a'], [10, '#2f9a58'], [30, '#e8503a']].forEach((b, i) => k.caixa(116 + i * 19, 136 - b[0], 12, b[0] + 6, 1, b[1], { lw: 2 }));
    }, { lw: 3.5 });
    k.caixa(101, 138, 98, 8, 2, mad, { lw: 3 });
    // bruxa
    for (const s of [-1, 1]) k.blob([[56 + s * 14 - 8, 186], [56 + s * 14 - 6, 176], [56 + s * 14 + 8, 176], [56 + s * 14 + 18, 184], [56 + s * 14 + 14, 187]], esc, { lw: 3 });
    k.blob([[22, 180], [32, 132], [40, 102], [72, 102], [82, 134], [92, 180], [56, 184]], rx);
    k.blob([[30, 60], [22, 96], [34, 114], [52, 100]], '#e07a2a', { lw: 3 }).blob([[80, 62], [90, 92], [80, 110], [64, 100]], '#e07a2a', { lw: 3 });
    k.blob([[32, 74], [38, 56], [58, 50], [78, 56], [84, 74], [76, 98], [58, 106], [40, 98]], pele);
    k.olhos(56, 73, 11, 8, { olhar: [.8, .1], brava: .35, pele });
    k.boca(54, 92, 20, 4, 'sorriso'); k.caixa(52, 93.5, 5, 6, 1, '#fffbe8', { lw: 1.8 });
    k.blob([[58, 76], [72, 78], [88, 86], [70, 90], [60, 86]], pele, { lw: 3 }).circ(77, 82, 2.6, '#5e8a34', { lw: 1.5 });
    // chapéu
    k.blob([[36, 54], [46, 26], [66, 4, 1], [76, 16], [70, 30], [80, 54]], esc);
    k.oval(58, 55, 40, 9, esc).caixa(40, 41, 37, 8, 2, '#e07a2a', { lw: 2.5 }).caixa(53, 39.5, 11, 11, 2, '#f2c23a', { lw: 2.5 });
    // varinha
    k.braco(40, 114, 30, 146, rx, 11, -8, pele);
    k.traco([[98, 104], [122, 86]], '#5a3418', 3.5, { reto: true, lw: 2.5 });
    k.braco(74, 114, 98, 104, rx, 11, 5, pele);
    k.estrela(124, 84, 10, '#ffe27a').brilho(134, 66, 7).brilho(112, 70, 5).brilho(140, 98, 5);
  },

  // lobisomem sonolento de pijama listrado e touca, agarrado no travesseiro
  'Lobisomem de Pijama': k => {
    const pelo = '#8a7460', claro = '#cdb9a0', pj = '#9ccaf0', pj2 = '#4a84c8', br = '#f6f1e0';
    k.circ(170, 28, 25, '#fff0a0', { lw: 0, a: .22 }).circ(170, 28, 17, '#ffeeb0', { lw: 3 }).circ(164, 24, 4, '#e8d08a', { lw: 0 }).circ(175, 34, 3, '#e8d08a', { lw: 0 });
    k.traco([[150, 164], [178, 156], [188, 128]], pelo, 13);
    for (const s of [-1, 1]) { k.oval(100 + s * 34, 177, 26, 11, pelo); for (let i = -1; i < 2; i++) k.poli([[100 + s * 36 + i * 13 - 4, 183], [100 + s * 36 + i * 13, 191], [100 + s * 36 + i * 13 + 4, 183]], br, { lw: 2 }); }
    const corpo = [[42, 106], [100, 92], [158, 106], [168, 146], [152, 170], [100, 174], [48, 170], [32, 146]];
    k.blob(corpo, pj).dentro(corpo, () => k.listras(20, 80, 160, 110, pj2, 16, 7, PI / 2));
    // cabeça
    const touca = [[138, 40], [126, 14], [92, 5], [54, 14], [28, 38], [18, 62], [34, 54], [50, 42], [64, 40], [100, 34]];
    k.blob([[52, 64], [62, 36], [100, 26], [138, 36], [148, 64], [158, 88], [128, 102], [100, 108], [72, 102], [42, 88]], pelo);
    k.blob(touca, pj).dentro(touca, () => k.listras(0, 0, 150, 70, pj2, 16, 7, -.5));
    k.traco([[60, 42], [100, 33], [140, 42]], br, 9).circ(20, 68, 11, br, { lw: 3 });
    for (const s of [-1, 1]) { k.poli([[100 + s * 30, 34], [100 + s * 46, 4], [100 + s * 54, 38]], pelo); k.poli([[100 + s * 38, 30], [100 + s * 45, 14], [100 + s * 49, 33]], '#e0a0a0', { lw: 0 }); }
    k.olhos(100, 60, 18, 11, { palp: .55, pele: pelo, iris: '#f2c23a', olhar: [0, .6] });
    k.oval(100, 86, 24, 15, claro, { lw: 3 }).oval(100, 77, 9, 6, '#2a1a18', { lw: 2 });
    k.boca(100, 90, 26, 3, 'sorriso', { presas: true });
    // travesseiro e abraço
    k.caixa(58, 112, 84, 50, 14, br, { rot: -.07 }).risco([[76, 128], [84, 140], [78, 152]], '#c8c0a8', 2.5).risco([[122, 126], [116, 140], [124, 152]], '#c8c0a8', 2.5);
    k.braco(44, 114, 82, 150, pj, 17, -16, pelo).braco(156, 114, 122, 144, pj, 17, 16, pelo);
    k.zzz(146, 78, 13);
  },

  // minotauro coçando a cabeça com o mapa de ponta-cabeça
  'Minotauro Perdido': k => {
    const pelo = '#9a6238', esc = '#6e4222', foc = '#dcb88c', chif = '#f0e6c8';
    for (const s of [-1, 1]) { k.caixa(100 + s * 22 - 12, 144, 24, 36, 6, pelo); k.caixa(100 + s * 22 - 14, 174, 28, 12, 4, '#3a2a20', { lw: 3 }); }
    k.blob([[54, 94], [100, 84], [146, 94], [142, 130], [126, 152], [100, 156], [74, 152], [58, 130]], pelo);
    k.risco([[100, 100], [100, 132]], esc, 3, { reto: true }).risco([[74, 110], [88, 116], [100, 112], [112, 116], [126, 110]], esc, 3);
    k.blob([[70, 140], [130, 140], [128, 166], [100, 174], [72, 166]], '#b8303a').caixa(68, 136, 64, 10, 3, '#5a3418', { lw: 3 }).circ(100, 141, 6, '#f2c23a', { lw: 2.5 });
    // cabeça
    for (const s of [-1, 1]) { k.blob([[100 + s * 28, 44], [100 + s * 56, 40], [100 + s * 66, 8, 1], [100 + s * 46, 24], [100 + s * 28, 28]], chif); k.oval(100 + s * 40, 56, 11, 6, pelo, { rot: s * .5 }); }
    k.blob([[66, 52], [76, 28], [100, 22], [124, 28], [134, 52], [128, 80], [100, 94], [72, 80]], pelo);
    k.blob([[84, 30], [92, 20], [100, 28], [108, 18], [116, 30], [100, 36]], esc, { lw: 2.5 });
    k.olho(85, 52, 11, { olhar: [.7, .6] }).olho(116, 52, 8, { olhar: [.8, .7] });
    k.sobr(84, 37, 18, -.35, k.TINTA, 4).sobr(117, 42, 14, -.1, k.TINTA, 4);
    k.oval(100, 76, 23, 15, foc, { lw: 3 }).circ(92, 73, 2.4, k.TINTA, { lw: 0 }).circ(108, 73, 2.4, k.TINTA, { lw: 0 });
    k.arco(100, 80, 7, .1 * PI, .9 * PI, '#f2c23a', 3.5).boca(100, 84, 12, 2, 'triste', { lw: 2.5 });
    // mão coçando a cabeça
    k.braco(56, 100, 62, 60, pelo, 15, -22);
    k.risco([[44, 44], [50, 49]], '#fff8e0', 2.5).risco([[40, 56], [47, 58]], '#fff8e0', 2.5).risco([[44, 70], [50, 67]], '#fff8e0', 2.5);
    // mapa de cabeça para baixo
    k.grupo({ x: 158, y: 134, rot: PI + .12, s: 1.3 }, () => {
      k.caixa(-27, -22, 54, 44, 3, '#ecd8a4', { lw: 3 });
      pontilhado(k, [[-18, 10], [-6, -2], [6, 8], [14, -6]], '#8a5a30', 2.2);
      k.risco([[10, -14], [18, -6]], '#d8343a', 3, { reto: true }).risco([[18, -14], [10, -6]], '#d8343a', 3, { reto: true });
      k.txt('N', -16, -9, 13, '#5a3418', { lw: 0 }).poli([[-16, -21], [-12, -16], [-20, -16]], '#5a3418', { lw: 0 });
    });
    k.braco(144, 100, 134, 140, pelo, 15, -14);
    k.txt('?', 180, 52, 34, '#ffe27a', { rot: .2 }).txt('?', 100, 12, 20, '#fff3b0').txt('?', 22, 96, 22, '#fff3b0', { rot: -.3 });
  },

  // múmia com as faixas da cabeça arrepiadas, pente enroscado e espelhinho na mão
  'Múmia Despenteada': k => {
    const fx = '#e8dcc0', fx2 = '#a89878';
    k.traco([[136, 128], [150, 150], [144, 172], [156, 182]], fx, 6, { lw: 2.5 });
    for (const s of [-1, 1]) { k.caixa(100 + s * 14 - 11, 146, 22, 34, 5, fx); k.oval(100 + s * 16, 181, 16, 7, fx, { lw: 3 }); for (let i = 0; i < 3; i++) k.risco([[100 + s * 14 - 10, 154 + i * 9], [100 + s * 14 + 10, 151 + i * 9]], fx2, 2); }
    k.blob([[68, 100], [100, 94], [132, 100], [136, 150], [100, 158], [64, 150]], fx);
    for (let i = 0; i < 5; i++) k.risco([[66, 110 + i * 10], [100, 106 + i * 10 + (i % 2) * 5], [135, 112 + i * 10]], fx2, 2);
    // faixas soltas no lugar do cabelo
    [[[84, 46], [68, 28], [54, 32], [44, 10]], [[92, 42], [86, 20], [98, 6]], [[104, 42], [116, 22], [108, 8]], [[114, 46], [136, 34], [132, 16], [150, 8]],
      [[76, 52], [52, 48], [40, 58], [26, 46]], [[124, 52], [150, 50], [160, 36], [174, 42]]].forEach(p => k.traco(p, fx, 6, { lw: 2.5 }));
    k.blob([[68, 72], [74, 48], [100, 40], [126, 48], [132, 72], [124, 96], [100, 104], [76, 96]], fx);
    k.risco([[72, 56], [100, 50], [128, 56]], fx2, 2).risco([[74, 90], [100, 96], [126, 88]], fx2, 2).risco([[84, 44], [92, 50]], fx2, 2);
    k.caixa(72, 60, 56, 22, 9, '#3a2a36', { lw: 3, chapado: true });
    k.olhos(100, 71, 13, 8.5, { triste: .6, pele: '#3a2a36', cor: '#fff3a0', olhar: [-.8, .5], lw: 2.5 });
    k.boca(100, 90, 14, 3, 'triste', { lw: 3 });
    // pente enroscado
    k.grupo({ x: 138, y: 26, rot: .7 }, () => { for (let i = 0; i < 6; i++) k.caixa(-13 + i * 4.6, 0, 3, 13, 1, '#e85a8a', { lw: 1.8 }); k.caixa(-15, -7, 30, 9, 3, '#e85a8a', { lw: 2.5 }); });
    // espelho de mão
    k.caixa(33, 126, 8, 30, 3, '#d8a23a', { lw: 3 }).circ(37, 104, 22, '#d8a23a').circ(37, 104, 16, '#bfe6f4', { lw: 2.5 });
    k.risco([[28, 98], [34, 92]], '#ffffff', 3).risco([[32, 106], [42, 96]], '#ffffff', 2);
    k.braco(70, 106, 40, 140, fx, 13, 10).braco(130, 106, 150, 64, fx, 13, 14);
    k.risco([[64, 116], [56, 122]], fx2, 2).risco([[54, 126], [46, 132]], fx2, 2).risco([[136, 96], [146, 92]], fx2, 2).risco([[140, 82], [150, 80]], fx2, 2);
    k.gota(160, 70, 7, '#8adcff');
  },
  // gárgula no pedestal com a mão em concha na orelha, ouvindo a conversa alheia
  'Gárgula Fofoqueira': k => {
    const pd = '#9aa6b6', esc = '#6a7688', musgo = '#7aa84a';
    k.blob([[124, 102], [146, 54], [188, 26], [180, 60], [192, 86], [172, 92], [172, 116], [146, 114]], esc);
    k.risco([[130, 100], [178, 38]], pd, 2.5).risco([[134, 104], [184, 84]], pd, 2.5);
    k.blob([[76, 106], [58, 88], [26, 84], [32, 100], [20, 116], [40, 116], [44, 130], [64, 120]], esc);
    k.caixa(58, 152, 84, 34, 3, '#787282').caixa(48, 142, 104, 13, 3, '#958fa0');
    k.risco([[76, 158], [84, 168], [80, 178]], '#4a4654', 2).risco([[122, 156], [116, 166]], '#4a4654', 2);
    k.blob([[112, 150], [128, 148], [140, 152], [136, 162], [124, 158]], musgo, { lw: 2.5 }).blob([[58, 176], [70, 172], [78, 186], [58, 186]], musgo, { lw: 2.5 });
    k.traco([[132, 132], [162, 138], [170, 160], [158, 172]], pd, 6).poli([[150, 166], [162, 182], [166, 168]], esc, { lw: 2.5 });
    k.blob([[70, 98], [100, 90], [132, 98], [140, 128], [124, 144], [100, 146], [76, 144], [62, 128]], pd);
    k.risco([[96, 104], [104, 112], [98, 122]], esc, 2.5);
    for (const s of [-1, 1]) {
      k.oval(100 + s * 25, 128, 18, 15, pd);
      k.blob([[100 + s * 25 - 15, 148], [100 + s * 25 - 11, 137], [100 + s * 25 + 11, 137], [100 + s * 25 + 15, 148]], pd, { lw: 3 });
      for (let i = -1; i < 2; i++) k.poli([[100 + s * 25 + i * 9 - 3.5, 147], [100 + s * 25 + i * 9, 157], [100 + s * 25 + i * 9 + 3.5, 147]], '#f6f1e0', { lw: 2 });
    }
    k.braco(132, 104, 126, 126, pd, 12, -8);
    // cabeça inclinada para o lado da fofoca
    k.grupo({ x: 100, y: 64, rot: -.14 }, () => {
      k.poli([[-22, -4], [-52, -22], [-28, 14]], pd).poli([[-27, 0], [-44, -14], [-30, 9]], '#c88a9a', { lw: 0 });
      k.poli([[24, -6], [46, -26], [28, 10]], pd);
      for (const s of [-1, 1]) k.poli([[s * 16, -22], [s * 22, -42], [s * 5, -27]], esc, { lw: 3 });
      k.blob([[-30, 0], [-24, -20], [0, -28], [24, -20], [30, 0], [22, 22], [0, 30], [-22, 22]], pd);
      k.olhos(0, -4, 13, 9, { olhar: [-1, 0], palp: .32, pele: pd, iris: '#f2c23a' });
      k.sobr(-13, -16, 14, -.3, k.TINTA, 3.5).sobr(13, -15, 14, -.1, k.TINTA, 3.5);
      k.oval(0, 8, 5, 3.5, esc, { lw: 2 }).boca(-1, 13, 36, 9, 'dentes', { dentes: 7 });
    });
    k.braco(70, 104, 46, 62, pd, 12, -14);
    k.arco(40, 52, 14, .85 * PI, 1.5 * PI, '#fff3b0', 3).arco(40, 52, 22, .9 * PI, 1.45 * PI, '#fff3b0', 3);
    k.balao(38, 18, 64, 24, 'blá blá', { tam: 13 });
  },

  // vampiro elegante cravando as presas numa cenoura, com a salada na outra mão
  'Vampiro Vegano': k => {
    const pele = '#dce8e0', capa = '#30283c', forro = '#b8303a', verde = '#5aa83a';
    k.blob([[30, 184], [42, 120], [62, 90], [138, 90], [158, 120], [170, 184], [100, 178]], capa);
    k.blob([[64, 180], [70, 112], [100, 98], [130, 112], [136, 180], [100, 176]], forro, { lw: 3 });
    for (const s of [-1, 1]) { k.caixa(100 + s * 13 - 10, 148, 20, 32, 4, '#3c3650'); k.oval(100 + s * 16, 182, 15, 6, '#1e1a26', { lw: 3 }); }
    k.blob([[76, 102], [100, 96], [124, 102], [127, 150], [100, 157], [73, 150]], '#4c4668');
    k.poli([[88, 99], [112, 99], [100, 130]], '#f6f1e0', { lw: 2.5 }).circ(100, 138, 2.2, '#f2c23a', { lw: 0 }).circ(100, 147, 2.2, '#f2c23a', { lw: 0 });
    for (const s of [-1, 1]) k.poli([[100 + s * 12, 96], [100 + s * 46, 54], [100 + s * 42, 102]], capa).poli([[100 + s * 16, 94], [100 + s * 41, 64], [100 + s * 38, 96]], forro, { lw: 0 });
    // broche de folha
    k.blob([[92, 104], [100, 96], [110, 104], [102, 114]], verde, { lw: 2.5 }).risco([[94, 105], [108, 105]], '#2e6a1e', 1.6);
    // cabeça
    for (const s of [-1, 1]) k.poli([[100 + s * 25, 48], [100 + s * 40, 36], [100 + s * 27, 64]], pele, { lw: 3 });
    k.blob([[72, 54], [76, 32], [100, 24], [124, 32], [128, 54], [122, 76], [100, 88], [78, 76]], pele);
    k.blob([[70, 50], [74, 28], [100, 15], [126, 28], [130, 50], [118, 36], [100, 47, 1], [82, 36]], '#1e1a26', { lw: 3 });
    k.olhos(100, 56, 12, 8.5, { iris: '#c8303a', olhar: [.7, .7] });
    k.sobr(87, 44, 14, -.25, k.TINTA, 3.5).sobr(113, 44, 14, .25, k.TINTA, 3.5);
    k.oval(80, 68, 5, 3, '#e8a0a8', { lw: 0, a: .7 });
    k.boca(103, 70, 24, 11, 'aberta', { lingua: false });
    // cenoura mordida
    for (const q of [[168, 40], [176, 52], [172, 66]]) k.blob([[152, 60], [(152 + q[0]) / 2 - 4, (60 + q[1]) / 2 - 5], q, [(152 + q[0]) / 2 + 3, (60 + q[1]) / 2 + 5]], verde, { lw: 2.5 });
    k.blob([[98, 80, 1], [124, 65], [150, 54], [157, 66], [132, 80]], '#f08a2a', { lw: 3 });
    k.risco([[120, 70], [124, 76]], '#b85a10', 2).risco([[134, 63], [138, 70]], '#b85a10', 2).risco([[146, 59], [149, 64]], '#b85a10', 2);
    for (const dx of [97, 108]) k.poli([[dx - 3.5, 69], [dx, 81], [dx + 3.5, 69]], '#fffbe8', { lw: 2 });
    k.braco(136, 110, 142, 74, capa, 13, 12, pele);
    // tigela de salada
    k.braco(64, 110, 44, 150, capa, 13, -10, false);
    k.grupo({ x: -15, y: -36, s: 1.25 }, () => {
    k.blob([[26, 132], [34, 112], [46, 122], [56, 108], [66, 120], [78, 114], [80, 132]], verde, { lw: 3 });
    k.circ(40, 127, 6.5, '#e8503a', { lw: 2.5 }).circ(66, 127, 5.5, '#f08a2a', { lw: 2.5 });
    k.blob([[22, 130, 1], [84, 130, 1], [76, 152], [53, 160], [30, 152]], '#f6f1e0').risco([[28, 141], [78, 141]], '#5a9ad8', 3);
    });
    k.circ(44, 160, 9, pele, { lw: 3 });
    k.coracao(166, 22, 7, verde).coracao(184, 36, 4.5, verde);
  },

  // golem de pedra com gavetas de arquivo no peito, carimbão do NÃO e fita vermelha
  'Golem da Burocracia': k => {
    const pd = '#b4ac9c', esc = '#847c6e', gav = '#7a9c92', fita = '#d8343a';
    for (const s of [-1, 1]) k.caixa(100 + s * 24 - 17, 148, 34, 36, 7, esc);
    k.traco([[58, 92], [36, 86], [31, 52]], pd, 20).traco([[142, 92], [166, 100], [168, 130]], pd, 20);
    for (const p of [[[160, 96], [176, 100]], [[158, 108], [178, 112]], [[158, 120], [178, 122]]]) k.traco(p, fita, 4, { reto: true, lw: 2 });
    k.caixa(50, 68, 100, 90, 14, pd);
    k.risco([[56, 82], [62, 92], [58, 100]], esc, 2.5).risco([[144, 132], [138, 142], [142, 150]], esc, 2.5);
    // gavetas
    k.caixa(63, 80, 74, 66, 4, '#46564f');
    for (const gy of [84, 104]) k.caixa(67, gy, 66, 17, 2, gav, { lw: 2.5 }).caixa(92, gy + 9, 16, 5, 2, '#e8e4d8', { lw: 1.8 }).caixa(93, gy + 2, 14, 5, 1, '#fffbe8', { lw: 1.4 });
    k.papel(84, 120, 22, 22, -.2).papel(104, 118, 22, 24, .12).papel(120, 122, 18, 18, .3);
    k.caixa(60, 124, 80, 24, 3, gav, { lw: 3.5 }).caixa(89, 133, 22, 7, 3, '#e8e4d8', { lw: 2 });
    k.traco([[50, 152], [100, 158], [150, 152]], fita, 5, { lw: 2.5 }).traco([[140, 154], [152, 168], [144, 180], [156, 186]], fita, 4, { lw: 2.2 });
    // cabeça
    k.caixa(72, 26, 56, 48, 11, pd).caixa(70, 38, 60, 10, 4, esc, { lw: 3 });
    k.olhos(100, 53, 12, 7, { brava: .7, pele: pd, cor: '#ffe27a', pupila: 'ponto' });
    k.boca(100, 66, 26, 3, 'triste');
    k.caixa(108, 24, 15, 13, 1, '#ffe27a', { lw: 2, rot: .2 }).papel(146, 76, 16, 20, .3);
    // carimbo gigante
    carimbo(k, 30, 72, 1.6, -.12); k.circ(31, 48, 13, pd, { lw: 3 });
    // o pedido carimbado
    k.grupo({ x: 168, y: 152, rot: .1 }, () => {
      k.caixa(-19, -24, 38, 48, 2, '#fffbe8', { lw: 2.6 });
      for (let i = 0; i < 3; i++) k.risco([[-13, -17 + i * 6], [10 - i * 5, -17 + i * 6]], '#9a9080', 1.6, { reto: true });
      k.caixa(-16, 2, 32, 15, 2, null, { lw: 2, tinta: fita, rot: -.2 }).txt('NÃO', 0, 10, 11, fita, { lw: 0, rot: -.2, fonte: 'sans' });
    });
    k.circ(168, 130, 13, pd, { lw: 3 });
  },

  // hidra com três cabeças brigando: uma diz sim, outra diz não e a terceira não sabe
  'Hidra de Três Opiniões': k => {
    const v = '#5aa860', v2 = '#3a7a48', bar = '#dcebaa', T = k.TINTA;
    k.traco([[148, 170], [178, 176], [192, 154], [182, 136]], v, 12);
    for (const s of [-1, 1]) { k.oval(100 + s * 36, 180, 24, 9, v2); for (let i = -1; i < 2; i++) k.poli([[100 + s * 38 + i * 12 - 4, 183], [100 + s * 38 + i * 12, 191], [100 + s * 38 + i * 12 + 4, 183]], '#f6f1e0', { lw: 2 }); }
    k.traco([[66, 152], [40, 128], [38, 100]], v, 24).traco([[134, 152], [162, 130], [164, 102]], v, 24).traco([[100, 140], [104, 110], [100, 84]], v, 24);
    k.blob([[42, 152], [64, 130], [100, 136], [136, 130], [158, 152], [152, 176], [100, 184], [48, 176]], v);
    k.oval(100, 162, 30, 20, bar, { lw: 3 }).risco([[76, 156], [124, 156]], '#a8bc70', 2).risco([[72, 164], [128, 164]], '#a8bc70', 2).risco([[78, 172], [122, 172]], '#a8bc70', 2);
    const cab = (x, y, flip, rot, cara) => k.grupo({ x, y, flip, rot, s: 1.2 }, () => {
      k.poli([[-14, -14], [-21, -31], [-4, -18]], bar, { lw: 2.5 }).poli([[0, -18], [-1, -33], [10, -16]], bar, { lw: 2.5 });
      k.blob([[-22, -2], [-16, -18], [4, -20], [22, -10], [30, 4], [22, 16], [0, 18], [-18, 12]], v);
      k.circ(24, -1, 1.8, T, { lw: 0 }).circ(19, -4, 1.8, T, { lw: 0 });
      cara();
    });
    cab(38, 94, false, -.1, () => { k.olho(-6, -5, 7.5, { palp: .35, pele: v, olhar: [.9, 0] }).olho(8, -6, 6.5, { palp: .35, pele: v, olhar: [.9, 0] }); k.boca(10, 8, 22, 4, 'sorriso'); });
    cab(100, 78, true, 0, () => { k.olho(-6, -5, 7.5, { brava: .8, pele: v, lado: -1, olhar: [.9, .2] }).olho(8, -6, 6.5, { brava: .8, pele: v, lado: 1, olhar: [.9, .2] }); k.boca(10, 6, 24, 9, 'aberta', { dentes: 5 }); });
    cab(164, 96, true, .12, () => { k.olho(-6, -5, 8.5, { olhar: [.2, -.9], pupila: 'ponto' }).olho(9, -6, 5.5, { olhar: [-.4, -.9], pupila: 'ponto' }); k.risco([[2, 10], [8, 7], [14, 11], [20, 8]], T, 3); });
    // os três votos
    k.balao(38, 34, 42, 28).risco([[29, 34], [35, 41], [48, 26]], '#2f9a58', 5.5, { reto: true });
    k.balao(100, 19, 42, 28, null, { lado: -1 }).risco([[92, 11], [108, 27]], '#d8343a', 5.5, { reto: true }).risco([[108, 11], [92, 27]], '#d8343a', 5.5, { reto: true });
    k.balao(164, 36, 42, 28, null, { lado: -1 }).txt('?', 164, 37, 24, '#e8a01a', { lw: 0 });
    k.raio(69, 58, 9).raio(133, 60, 8, '#ffb02a');
  },
  // kraken enorme espremido numa banheira de pés, de touca de banho e com o patinho
  'Kraken de Banheira': k => {
    const p = '#e0644c', p2 = '#b8402e', br = '#f6f1e0', touca = '#f29ab8', vent = '#f8c8b0';
    const ventosas = pts => pts.forEach(q => k.circ(q[0], q[1], 2.6, vent, { lw: 1.4 }));
    // tentáculos de trás
    k.traco([[36, 122], [14, 92], [20, 58], [38, 52]], p, 14).traco([[166, 122], [188, 96], [184, 66], [168, 56]], p, 14);
    k.traco([[60, 120], [48, 84], [58, 60]], p2, 11).traco([[142, 120], [154, 90], [146, 70]], p2, 11);
    // cabeção
    k.blob([[46, 128], [40, 84], [54, 44], [100, 26], [146, 44], [160, 84], [154, 128], [100, 136]], p);
    k.circ(60, 92, 4, p2, { lw: 0 }).circ(144, 98, 5, p2, { lw: 0 }).circ(136, 110, 3, p2, { lw: 0 });
    k.olhos(100, 86, 24, 15, { olhar: [.3, -.5], triste: .35, pele: p, iris: '#f2c23a' });
    k.boca(100, 110, 18, 3, 'triste').oval(70, 106, 7, 4, '#f29a8a', { lw: 0, a: .8 }).oval(130, 106, 7, 4, '#f29a8a', { lw: 0, a: .8 });
    // touca de banho
    const tc = [[48, 58], [46, 30], [68, 10], [100, 4], [132, 10], [154, 30], [152, 58], [100, 50]];
    k.blob(tc, touca).dentro(tc, () => k.bolinhas(40, 4, 120, 50, '#fffbe8', 15, 3));
    for (let i = 0; i < 8; i++) k.circ(48 + i * 14.8, 56 - Math.sin(i / 7 * PI) * 7, 8, '#f8c0d4', { lw: 2.8 });
    // banheira
    for (const s of [-1, 1]) k.blob([[100 + s * 62, 166], [100 + s * 78, 170], [100 + s * 84, 186], [100 + s * 66, 186], [100 + s * 60, 176]], '#f2c23a', { lw: 3 });
    k.blob([[12, 124, 1], [188, 124, 1], [182, 156], [160, 176], [40, 176], [18, 156]], br);
    k.risco([[26, 136], [30, 154], [44, 166]], '#ffffff', 5).risco([[170, 140], [164, 158]], '#c8c0a8', 3);
    k.caixa(6, 116, 188, 13, 6, '#fffbe8');
    // espuma e bolhas
    [[24, 112, 9], [40, 108, 11], [58, 114, 8], [76, 112, 9], [124, 113, 9], [142, 109, 11], [160, 113, 9], [176, 112, 8]].forEach(b => k.circ(b[0], b[1], b[2], '#ffffff', { lw: 2.5 }));
    k.circ(22, 34, 6, '#d8f0ff', { lw: 2, a: .7 }).circ(34, 20, 4, '#d8f0ff', { lw: 2, a: .7 }).circ(180, 30, 5, '#d8f0ff', { lw: 2, a: .7 }).circ(12, 60, 3.5, '#d8f0ff', { lw: 2, a: .7 });
    // tentáculos escapando pela borda
    k.traco([[70, 118], [62, 146], [74, 164], [90, 158]], p, 13).traco([[126, 118], [138, 150], [122, 168], [110, 180]], p, 13);
    k.traco([[100, 118], [98, 140], [104, 150]], p, 12);
    ventosas([[64, 134], [66, 148], [74, 158], [134, 136], [134, 152], [124, 164], [100, 130], [101, 142]]);
    k.gota(84, 178, 5).gota(152, 150, 5);
    // patinho de borracha
    k.grupo({ x: 160, y: 44 }, () => {
      k.blob([[-16, 2], [-18, -8], [-4, -4], [10, -6], [18, -14], [18, 6], [8, 14], [-8, 14]], '#ffd23a', { lw: 3 });
      k.circ(-8, -14, 11, '#ffd23a', { lw: 3 }).poli([[-18, -15], [-30, -11], [-18, -8]], '#f0802a', { lw: 2.5 }).circ(-11, -17, 2.4, k.TINTA, { lw: 0 });
    });
    k.circ(168, 58, 8, p, { lw: 3 }).circ(38, 52, 8, p, { lw: 3 });
  },

  // dragão grandão sentado feito cachorro, de coleira, com a tigela e o osso roído
  'Dragão de Estimação': k => {
    const d = '#d8563c', d2 = '#a83424', bar = '#f4dc9e', col = '#3a7ad8', br = '#f6f1e0';
    // rabo abanando e asinhas
    k.traco([[146, 170], [178, 176], [190, 150], [180, 128]], d, 13).poli([[170, 130], [180, 108], [192, 130]], d2, { lw: 3 });
    k.arco(184, 112, 16, 1.25 * PI, 1.75 * PI, '#fff3b0', 3).arco(184, 112, 24, 1.3 * PI, 1.7 * PI, '#fff3b0', 3);
    for (const s of [-1, 1]) k.blob([[100 + s * 42, 108], [100 + s * 64, 70], [100 + s * 92, 62], [100 + s * 84, 84], [100 + s * 90, 104], [100 + s * 72, 104], [100 + s * 66, 122]], d2);
    // corpo sentado
    k.blob([[58, 100], [100, 88], [142, 100], [158, 150], [148, 182], [100, 186], [52, 182], [42, 150]], d);
    k.blob([[76, 104], [100, 98], [124, 104], [130, 150], [100, 176], [70, 150]], bar, { lw: 3 });
    for (let i = 0; i < 4; i++) k.risco([[78, 122 + i * 12], [100, 126 + i * 12], [122, 122 + i * 12]], '#d0b070', 2);
    for (const s of [-1, 1]) {
      k.oval(100 + s * 44, 160, 22, 24, d).oval(100 + s * 50, 180, 20, 8, d, { lw: 3 });
      k.caixa(100 + s * 14 - 10, 122, 20, 56, 8, d).oval(100 + s * 14, 180, 13, 7, d, { lw: 3 });
      for (let i = -1; i < 2; i++) { k.poli([[100 + s * 14 + i * 8 - 3, 181], [100 + s * 14 + i * 8, 189], [100 + s * 14 + i * 8 + 3, 181]], br, { lw: 1.8 }); k.poli([[100 + s * 52 + i * 10 - 3, 182], [100 + s * 52 + i * 10, 190], [100 + s * 52 + i * 10 + 3, 182]], br, { lw: 1.8 }); }
    }
    // cabeça
    for (const s of [-1, 1]) { k.poli([[100 + s * 20, 26], [100 + s * 34, 2], [100 + s * 40, 32]], bar); k.blob([[100 + s * 36, 44], [100 + s * 62, 30], [100 + s * 56, 58]], d2, { lw: 3 }); }
    k.blob([[58, 48], [66, 26], [100, 18], [134, 26], [142, 48], [150, 70], [126, 88], [100, 92], [74, 88], [50, 70]], d);
    k.olhos(100, 46, 19, 13, { olhar: [0, -.2], iris: '#f2c23a' });
    k.sobr(80, 29, 16, -.2, k.TINTA, 3.5).sobr(120, 29, 16, .2, k.TINTA, 3.5);
    k.oval(88, 66, 3.5, 2.5, k.TINTA, { lw: 0 }).oval(112, 66, 3.5, 2.5, k.TINTA, { lw: 0 });
    k.boca(100, 73, 52, 11, 'aberta', { lingua: false, dentes: 7 });
    k.blob([[102, 80], [122, 80], [126, 100], [116, 110], [106, 102]], '#f08aa0', { lw: 3 }).risco([[114, 84], [115, 100]], '#c85a78', 2);
    k.fumaca(158, 56, 8, '#f0e8d8').circ(168, 38, 4, '#f0e8d8', { lw: 2, a: .9 }).risco([[116, 65], [130, 62], [146, 62]], '#f0e8d8', 2.5);
    // coleira com plaquinha
    k.traco([[66, 96], [100, 106], [134, 96]], col, 8);
    k.circ(84, 116, 10, '#f2c23a', { lw: 3 }).txt('♥', 84, 117, 11, '#d8343a', { lw: 0, fonte: 'sans' });
    // tigela de ração
    k.blob([[10, 166], [22, 154], [36, 158], [48, 154], [56, 166]], '#8a5a30', { lw: 3 });
    k.poli([[6, 164], [60, 164], [54, 186], [12, 186]], col).caixa(20, 170, 26, 11, 2, '#fffbe8', { lw: 2 });
    k.grupo({ x: 33, y: 175.5, rot: 0, s: .32 }, () => osso(k));
    // osso roído
    k.grupo({ x: 172, y: 176, rot: -.25 }, () => osso(k, true));
  },

  // lich de coroa torta na cadeira de balanço, de pantufa e manta, tomando chá
  'Lich Aposentado': k => {
    const osso1 = '#ece4cc', rb = '#5e3e92', rb2 = '#3e2866', mad = '#8a5a30', md2 = '#5e3a1c', T = k.TINTA;
    // cajado encostado
    k.traco([[188, 186], [176, 44]], md2, 5, { reto: true }).luz(175, 30, 26, '#7af0d0', .5).circ(175, 30, 12, '#7af0d0', { lw: 3 }).brilho(171, 26, 5, '#ffffff');
    k.traco([[166, 40], [176, 46], [186, 38]], md2, 4, { lw: 2.5 });
    // cadeira de balanço
    k.traco([[18, 168], [50, 184], [110, 188], [160, 182], [182, 168]], mad, 7);
    k.caixa(40, 30, 74, 118, 9, mad);
    for (let i = 0; i < 3; i++) k.caixa(52 + i * 18, 42, 12, 96, 4, md2, { lw: 2.5 });
    k.traco([[46, 148], [46, 182]], mad, 8, { reto: true }).traco([[128, 142], [128, 186]], mad, 8, { reto: true });
    // corpo de manto
    k.blob([[56, 96], [90, 82], [124, 96], [134, 146], [56, 148]], rb);
    k.poli([[76, 90], [90, 108], [104, 90]], rb2, { lw: 3 });
    // pernas e pantufas de coelho
    for (const dx of [0, 22]) {
      k.traco([[128 + dx, 142], [132 + dx, 172]], rb, 17, { reto: true });
      k.blob([[122 + dx, 186], [122 + dx, 172], [140 + dx, 168], [156 + dx, 176], [156 + dx, 186]], '#f6a8c0', { lw: 3 });
      k.oval(146 + dx, 164, 3.5, 8, '#f6a8c0', { lw: 2.5, rot: -.3 }).oval(153 + dx, 166, 3.5, 8, '#f6a8c0', { lw: 2.5, rot: .3 });
      k.circ(146 + dx, 177, 1.6, T, { lw: 0 }).circ(152 + dx, 178, 1.6, T, { lw: 0 });
    }
    // manta xadrez
    const manta = [[62, 128], [110, 120], [160, 124], [172, 144], [166, 166], [128, 158], [70, 160], [56, 146]];
    k.blob(manta, '#d8483a').dentro(manta, () => { k.x.globalAlpha = .55; k.listras(40, 100, 150, 80, '#8a1e1e', 16, 6, .1); k.listras(40, 100, 150, 80, '#ffe27a', 16, 2.5, PI / 2 + .1); k.listras(40, 100, 150, 80, '#8a1e1e', 16, 6, PI / 2 + .1); });
    for (let i = 0; i < 6; i++) k.risco([[76 + i * 16, 160 - (i > 2 ? 0 : 0) + (i > 3 ? 4 : 0)], [76 + i * 16, 167 + (i > 3 ? 4 : 0)]], '#ffe27a', 2.5, { reto: true });
    // braços: um no apoio, outro com a xícara
    k.caixa(44, 112, 44, 9, 4, mad, { lw: 3 });
    k.braco(62, 100, 74, 114, rb, 13, -8, osso1);
    k.caixa(134, 92, 26, 5, 2, '#fffbe8', { lw: 2 }).blob([[138, 76, 1], [158, 76, 1], [156, 90], [140, 90]], '#fffbe8', { lw: 2.8 }).arco(160, 82, 5, -.5 * PI, .5 * PI, T, 2.5);
    k.risco([[143, 68], [147, 62], [143, 56], [147, 50]], '#f0e8d8', 2.5).risco([[153, 70], [157, 64], [153, 58]], '#f0e8d8', 2.5);
    k.braco(118, 100, 140, 100, rb, 13, 8, osso1);
    // caveira de coroa torta
    k.grupo({ x: 100, y: 22, rot: .28 }, () => {
      k.poli([[-22, 8], [-24, -12], [-12, -2], [-6, -16], [2, -2], [10, -16], [14, -2], [24, -12], [22, 8]], '#f2c23a');
      k.circ(-6, 2, 2.8, '#d8343a', { lw: 1.6 }).circ(10, 2, 2.8, '#3a7ad8', { lw: 1.6 });
    });
    k.blob([[62, 54], [66, 32], [90, 24], [114, 32], [118, 54], [110, 70], [106, 86], [74, 86], [70, 70]], osso1);
    for (const s of [-1, 1]) { k.oval(90 + s * 13, 54, 9, 10, '#2a1a30', { lw: 2.5, chapado: true }); k.circ(91 + s * 13, 56, 3.4, '#7af0d0', { lw: 0 }); k.sobr(90 + s * 13, 41, 14, s * .25, T, 3); }
    k.poli([[90, 62], [86, 70], [94, 70]], '#2a1a30', { lw: 0 });
    k.boca(90, 74, 30, 7, 'dentes', { dentes: 7 });
    // óculos de leitura na ponta do nariz
    for (const s of [-1, 1]) k.arco(90 + s * 13, 58, 11.5, 0, PI, '#c8a030', 2.6);
    k.risco([[87, 60], [93, 60]], '#c8a030', 2.6, { reto: true });
  },

  // gigante de pedra com cone na cabeça, placa de PARE e semáforo de clava; carrinhos aos pés
  'Titã do Trânsito': k => {
    const pd = '#8e98aa', esc = '#626c80', T = k.TINTA;
    const carro = (x, y, cor, flip) => k.grupo({ x, y, flip, s: 1.3 }, () => {
      k.blob([[-8, -5], [-5, -11], [5, -11], [9, -5]], '#bfe6f4', { lw: 2 }).caixa(-13, -6, 26, 8, 3, cor, { lw: 2.2 });
      k.circ(-7, 2, 3, '#2a2a30', { lw: 0 }).circ(7, 2, 3, '#2a2a30', { lw: 0 }).circ(12, -3, 1.4, '#ffe27a', { lw: 0 });
    });
    // pernas e braços
    for (const s of [-1, 1]) k.caixa(100 + s * 26 - 19, 136, 38, 50, 8, esc);
    k.traco([[56, 80], [30, 92], [26, 124]], pd, 22).traco([[144, 80], [170, 88], [168, 116]], pd, 22);
    // tronco
    k.blob([[50, 66], [100, 56], [150, 66], [154, 120], [140, 150], [100, 154], [60, 150], [46, 120]], pd);
    k.risco([[62, 76], [70, 90], [64, 102]], esc, 3).risco([[136, 120], [128, 132], [134, 144]], esc, 3).risco([[92, 138], [100, 128], [110, 134]], esc, 3);
    k.blob([[116, 64], [130, 62], [146, 70], [140, 80], [124, 74]], '#7aa84a', { lw: 2.5 });
    // faixa de pedestre no peito
    for (let i = 0; i < 4; i++) k.caixa(72 + i * 15, 96, 9, 26, 2, '#f6f1e0', { lw: 2 });
    // cabeça com cone
    k.caixa(74, 28, 52, 42, 12, pd).caixa(72, 38, 56, 9, 4, esc, { lw: 3 });
    k.olhos(100, 52, 12, 6.5, { brava: .6, pele: pd, cor: '#ffe27a', pupila: 'ponto' });
    k.boca(100, 63, 22, 2, 'linha');
    const cone = [[82, 30, 1], [96, 3], [104, 3], [118, 30, 1]];
    k.blob(cone, '#f0802a').dentro(cone, () => { k.x.fillStyle = '#f6f1e0'; k.x.fillRect(70, 12, 60, 7); }, { lw: 4 });
    k.caixa(74, 27, 52, 8, 3, '#f0802a');
    // placa de PARE
    k.caixa(22, 60, 7, 124, 2, '#c8ccd4', { lw: 3 });
    k.grupo({ x: 30, y: 44 }, () => {
      const o = []; for (let i = 0; i < 8; i++) o.push([Math.cos(PI / 8 + i * PI / 4) * 27, Math.sin(PI / 8 + i * PI / 4) * 27]);
      k.poli(o, '#d8343a'); k.poli(o.map(q => [q[0] * .84, q[1] * .84]), null, { lw: 1.8, tinta: '#fffbe8' });
      k.txt('PARE', 0, 1, 14.5, '#fffbe8', { lw: 0, fonte: 'sans' });
    });
    k.circ(26, 124, 15, pd, { lw: 3 });
    // semáforo usado como clava
    k.grupo({ x: 168, y: 116, rot: .2 }, () => {
      k.caixa(-4, -50, 8, 70, 2, '#4a505c', { lw: 3 }).caixa(-15, -112, 30, 66, 7, '#2e323c');
      [['#e8403a', -98], ['#ffd23a', -79], ['#4ad06a', -60]].forEach(l => k.circ(0, l[1], 7.5, l[0], { lw: 2.5 }));
      k.circ(-2, -100, 2, '#ffffff', { lw: 0, a: .8 });
    });
    k.circ(168, 116, 15, pd, { lw: 3 });
    // carrinhos para dar escala
    carro(26, 180, '#3a8ae8', true); carro(100, 181, '#ffd23a'); carro(174, 180, '#e8503a');
    k.risco([[118, 168], [124, 164]], '#fff3b0', 2).risco([[120, 174], [127, 173]], '#fff3b0', 2);
  },

  // verme gigante rompendo o chão, com a boca redonda cheia de dentes em círculo
  'Verme Colossal': k => {
    const c = '#d89a5c', c2 = '#a86a34', chao = '#6e5a4c', pedra = '#8e7e70';
    const lasca = (x, y, s, rot) => k.grupo({ x, y, rot, s }, () => k.poli([[-8, 2], [-4, -7], [5, -6], [9, 1], [3, 7], [-5, 6]], pedra, { lw: 2.5 }).risco([[-3, -3], [1, 1]], '#5a4c40', 1.6));
    // ponta do rabo saindo mais longe
    k.traco([[176, 186], [180, 160], [170, 142]], c, 15).risco([[172, 168], [187, 166]], c2, 2.5).risco([[170, 154], [183, 150]], c2, 2.5);
    // corpo com anéis
    k.oval(100, 183, 66, 8, '#2a1e18', { lw: 3, chapado: true });
    const corpo = [[58, 190], [56, 150], [50, 110], [58, 70], [150, 70], [154, 110], [146, 150], [144, 190]];
    k.blob(corpo, c).dentro(corpo, () => {
      k.oval(100, 150, 22, 60, '#f0c890', { lw: 0, a: .6 });
      for (let i = 0; i < 5; i++) k.risco([[46, 108 + i * 17], [100, 120 + i * 17], [158, 108 + i * 17]], c2, 3.5);
    });
    // olhinhos no alto e a bocarra
    for (const s of [-1, 1]) { k.traco([[102 + s * 30, 30], [102 + s * 46, 18]], c, 9, { reto: true }); k.olho(102 + s * 50, 16, 10, { brava: .6, pele: c, lado: s, olhar: [-s * .5, .6] }); }
    k.circ(102, 60, 47, c).circ(102, 60, 37, '#7a2434', { lw: 3.5, chapado: true });
    for (let i = 0; i < 14; i++) { const a = i * PI / 7, b = PI / 14 * .8; k.poli([[102 + Math.cos(a - b) * 36, 60 + Math.sin(a - b) * 36], [102 + Math.cos(a) * 21, 60 + Math.sin(a) * 21], [102 + Math.cos(a + b) * 36, 60 + Math.sin(a + b) * 36]], '#fffbe8', { lw: 2 }); }
    k.circ(102, 60, 17, '#3a0e1a', { lw: 2.5, chapado: true });
    for (let i = 0; i < 8; i++) { const a = i * PI / 4 + .4, b = .28; k.poli([[102 + Math.cos(a - b) * 17, 60 + Math.sin(a - b) * 17], [102 + Math.cos(a) * 8, 60 + Math.sin(a) * 8], [102 + Math.cos(a + b) * 17, 60 + Math.sin(a + b) * 17]], '#e8dcc0', { lw: 1.6 }); }
    k.arco(102, 60, 42, 1.1 * PI, 1.45 * PI, '#f4d0a0', 3.5);
    // chão rachado
    k.poli([[24, 190], [38, 160], [62, 172], [70, 190]], chao).poli([[132, 190], [140, 168], [160, 158], [166, 190]], chao).poli([[4, 190], [10, 174], [30, 178], [28, 190]], chao, { lw: 3 });
    k.risco([[4, 170], [20, 166], [30, 172]], '#2a1e18', 2.5).risco([[196, 176], [186, 182], [170, 180]], '#2a1e18', 2.5);
    k.nuvem(48, 182, 12, '#b8a890').nuvem(150, 183, 11, '#b8a890');
    // pedras voando
    lasca(24, 124, 1.3, .4); lasca(18, 70, .9, -.5); lasca(36, 98, .7, 1); lasca(178, 104, 1.2, -.3); lasca(184, 56, .8, .8); lasca(166, 128, .7, 2);
    k.risco([[22, 138], [24, 150]], 'rgba(255,255,255,.6)', 2.5).risco([[180, 118], [178, 130]], 'rgba(255,255,255,.6)', 2.5).risco([[16, 80], [15, 90]], 'rgba(255,255,255,.6)', 2);
  },
});
})();
