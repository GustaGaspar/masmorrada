// Desenhos-modelo: mostram o traço e o nível de detalhe esperado em todas as cartas
Arte.desenhos({
  // cavaleiro sem cabeça, em pose de herói, com o elmo debaixo do braço; o miolo foge voando
  'Cavaleiro Desmiolado': k => {
    const aco = '#aab6c4', esc = '#7c8898', ouro = '#f2c23a', capa = '#b8303a';
    k.blob([[58, 66], [100, 58], [142, 66], [156, 176], [100, 168], [44, 176]], capa);
    for (const lx of [84, 116]) { k.caixa(lx - 11, 126, 22, 52, 6, esc); k.caixa(lx - 13, 146, 26, 12, 5, aco, { lw: 3 }); k.blob([[lx - 14, 186], [lx - 13, 172], [lx + 13, 172], [lx + 18, 186]], aco); }
    k.blob([[62, 68], [100, 62], [138, 68], [141, 102], [128, 134], [100, 140], [72, 134], [59, 102]], aco);
    k.risco([[100, 70], [100, 122]], esc, 3, { reto: true }).risco([[70, 100], [86, 108], [100, 102], [114, 108], [130, 100]], esc, 3);
    k.caixa(70, 124, 60, 11, 3, '#5a3418', { lw: 3 }).caixa(92, 122, 16, 15, 3, ouro, { lw: 2.5 });
    // gola vazia
    k.oval(100, 62, 19, 9, esc, { lw: 3.5 }).oval(100, 61, 13, 5.5, '#120a08', { lw: 2.5, chapado: true });
    k.txt('?', 100, 30, 30, '#ffe27a').estrela(74, 38, 7, '#ffe27a').estrela(127, 44, 5, '#fff3b0');
    // braço da espada, fincada no chão
    k.caixa(163, 92, 8, 90, 2, '#dfe6ee', { lw: 3 }).risco([[167, 100], [167, 174]], '#9aa6b4', 2, { reto: true });
    k.caixa(152, 86, 30, 8, 3, ouro, { lw: 3 }).caixa(163.5, 70, 7, 17, 2, '#6a3a1e', { lw: 2.5 }).circ(167, 68, 5.5, ouro, { lw: 2.5 });
    k.braco(140, 76, 167, 90, aco, 15, -9, esc);
    k.circ(60, 72, 17, aco).circ(140, 72, 17, aco).arco(60, 72, 10, PIa(1.1), PIa(1.9), '#e8eef4', 3).arco(140, 72, 10, PIa(1.1), PIa(1.9), '#e8eef4', 3);
    // elmo debaixo do outro braço
    k.blob([[36, 92], [28, 78], [40, 68], [56, 74], [52, 90]], capa, { lw: 3 });
    k.blob([[18, 132], [19, 106], [38, 94], [58, 106], [60, 132], [56, 144], [22, 144]], aco);
    k.caixa(24, 112, 30, 8, 3, '#120a08', { lw: 2.5, chapado: true });
    for (let i = 0; i < 4; i++) k.circ(28 + i * 7.4, 131, 1.9, '#3a3038', { lw: 0 });
    k.risco([[39, 97], [39, 111]], esc, 3, { reto: true });
    k.braco(60, 78, 56, 126, aco, 15, -12, esc);
    // o miolo indo embora
    k.grupo({ x: 164, y: 30, rot: -.2 }, () => {
      for (const s of [-1, 1]) k.blob([[s * 9, -2], [s * 24, -14], [s * 26, -2], [s * 18, 4]], '#ffffff', { lw: 2.5 });
      k.blob([[-13, 2], [-10, -9], [0, -12], [10, -9], [13, 2], [8, 10], [-8, 10]], '#f08aa0', { lw: 3 });
      k.risco([[0, -11], [-2, -3], [2, 3], [0, 9]], '#b04a66', 2).risco([[-9, -2], [-5, 2], [-8, 6]], '#b04a66', 2).risco([[9, -3], [5, 1], [8, 6]], '#b04a66', 2);
    });
    k.veloz(132, 20, 16, 2, 'rgba(255,255,255,.6)');
    function PIa(v) { return Math.PI * v; }
  },

  // ogro barrigudo de avental sujo, chapéu de cozinheiro, cutelo e concha
  'Ogro Cozinheiro': k => {
    const pele = '#8fb03e', pe2 = '#6c8a2a', br = '#f6f1e0';
    for (const s of [-1, 1]) k.oval(100 + s * 30, 181, 21, 9, pe2);
    k.blob([[48, 100], [100, 86], [152, 100], [162, 142], [148, 176], [100, 182], [52, 176], [38, 142]], pele);
    k.dentro([[66, 104], [100, 98], [134, 104], [142, 172], [100, 178], [58, 172]], () => {
      k.x.fillStyle = br; k.x.fillRect(40, 90, 130, 100);
      k.circ(82, 150, 9, '#c8483a', { lw: 0, a: .75 }).circ(120, 128, 6, '#8a5a2a', { lw: 0, a: .7 }).circ(112, 162, 4, '#c8483a', { lw: 0, a: .7 });
      k.caixa(88, 132, 26, 20, 4, '#e6dfc8', { lw: 2.5 });
    }, { lw: 3.5 });
    k.risco([[72, 104], [80, 86]], br, 5).risco([[128, 104], [120, 86]], br, 5);
    // cabeça
    for (const s of [-1, 1]) k.poli([[100 + s * 38, 54], [100 + s * 62, 40], [100 + s * 42, 74]], pele);
    k.blob([[58, 64], [70, 38], [100, 30], [130, 38], [142, 64], [138, 88], [100, 100], [62, 88]], pele);
    k.olhos(100, 58, 17, 9, { brava: .7, pele, olhar: [0, .3] });
    k.oval(100, 71, 11, 7, pe2, { lw: 3 }).circ(96, 72, 1.8, k.TINTA, { lw: 0 }).circ(104, 72, 1.8, k.TINTA, { lw: 0 });
    k.boca(100, 84, 46, 5, 'linha');
    for (const s of [-1, 1]) k.poli([[100 + s * 20, 86], [100 + s * 15, 70], [100 + s * 10, 86]], '#fffbe8', { lw: 2.5 });
    // chapéu
    k.blob([[70, 26], [60, 12], [78, 5], [90, 9], [102, 4], [116, 8], [128, 5], [142, 13], [130, 26]], br);
    k.caixa(72, 20, 56, 14, 3, br).risco([[86, 22], [86, 32]], '#c8c0a8', 2).risco([[100, 22], [100, 32]], '#c8c0a8', 2).risco([[114, 22], [114, 32]], '#c8c0a8', 2);
    // cutelo e concha
    k.caixa(13, 128, 9, 30, 3, '#6a3a1e', { lw: 3 }).poli([[6, 86], [34, 86], [34, 130], [10, 130], [6, 122]], '#cdd6de').circ(27, 94, 2.6, '#55606a', { lw: 0 }).risco([[10, 124], [30, 124]], '#ffffff', 2, { reto: true });
    k.braco(52, 106, 20, 134, pele, 18, 10);
    k.traco([[178, 136], [170, 86]], '#b8c2cc', 5, { reto: true }).oval(168, 76, 13, 11, '#b8c2cc').oval(168, 74, 9, 6, '#e07a3a', { lw: 2 });
    k.braco(148, 106, 178, 136, pele, 18, -10);
    k.fumaca(170, 54, 8, '#f0e8d8');
  },

  // rato de viseira e óculos, fazendo conta na calculadora ao lado das moedas
  'Rato Contador': k => {
    const pelo = '#a89c90', claro = '#d8cec0', rosa = '#f0a0a8';
    k.traco([[126, 170], [160, 180], [182, 160], [170, 138]], rosa, 6);
    k.pilha(34, 184, 6, 12).pilha(58, 186, 3, 11).moeda(20, 150, 9);
    k.blob([[66, 120], [100, 104], [134, 120], [144, 158], [130, 182], [100, 186], [70, 182], [56, 158]], pelo);
    k.oval(100, 156, 24, 26, claro, { lw: 0 });
    for (const s of [-1, 1]) { k.circ(100 + s * 36, 50, 22, pelo).circ(100 + s * 36, 51, 13, rosa, { lw: 0 }); k.oval(100 + s * 20, 184, 15, 6, rosa, { lw: 3 }); }
    k.blob([[62, 74], [72, 50], [100, 42], [128, 50], [138, 74], [124, 102], [100, 112], [76, 102]], pelo);
    k.oval(100, 96, 20, 14, claro, { lw: 0 });
    // viseira verde
    k.blob([[58, 62], [100, 50], [142, 62], [150, 72], [100, 64], [50, 72]], '#2f9a58');
    k.caixa(64, 50, 72, 10, 4, '#1e6a3c', { lw: 3 });
    // óculos
    k.olhos(100, 78, 16, 9, { olhar: [0, .5] });
    for (const s of [-1, 1]) k.arco(100 + s * 16, 78, 12.5, 0, 7, '#2a1a10', 3);
    k.risco([[96, 78], [104, 78]], '#2a1a10', 3, { reto: true });
    k.oval(100, 94, 6, 4.5, rosa, { lw: 2.5 });
    for (const s of [-1, 1]) { k.risco([[100 + s * 12, 96], [100 + s * 34, 92]], k.TINTA, 1.6, { reto: true }); k.risco([[100 + s * 12, 99], [100 + s * 34, 102]], k.TINTA, 1.6, { reto: true }); }
    k.caixa(95.5, 99, 9, 8, 2, '#fffbe8', { lw: 2 }).risco([[100, 99], [100, 107]], k.TINTA, 1.4, { reto: true });
    // calculadora com fita de papel
    k.grupo({ x: 150, y: 132, rot: .12 }, () => {
      k.caixa(-9, -52, 18, 34, 1, '#fffdf2', { lw: 2.5 });
      for (let i = 0; i < 4; i++) k.risco([[-5, -46 + i * 7], [5 - (i % 2) * 4, -46 + i * 7]], '#9a9080', 1.6, { reto: true });
      k.caixa(-20, -22, 40, 52, 5, '#4a5a70').caixa(-15, -17, 30, 12, 2, '#b8e8b0', { lw: 2 }).txt('$', 6, -10.5, 10, '#1e5a2a', { lw: 0 });
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) k.caixa(-15 + i * 11, 0 + j * 9, 8, 6, 1.5, j === 2 && i === 2 ? '#e8503a' : '#e8e4d8', { lw: 1.6 });
    });
    k.braco(132, 126, 140, 142, pelo, 11, 5, rosa).braco(68, 126, 56, 150, pelo, 11, -5, rosa);
  },

  // panela amassada virada de cabeça para baixo num suporte de madeira
  'Capacete de Panela': k => {
    const aco = '#b4c0ca', esc = '#7f8c98';
    if (!k.vestido) { k.caixa(92, 150, 16, 30, 3, '#8a5a30').oval(100, 182, 34, 8, '#6a4222').oval(100, 142, 30, 26, '#c89a62'); }
    k.traco([[142, 108], [184, 96]], '#3a3038', 11).circ(186, 95, 4, '#b4c0ca', { lw: 2 });
    k.blob([[52, 150, 1], [52, 96], [62, 74], [100, 64], [138, 74], [148, 96], [148, 150, 1]], aco);
    k.caixa(46, 142, 108, 14, 5, esc);
    k.risco([[66, 92], [72, 78], [86, 72]], '#f4f8fc', 5).risco([[120, 100], [128, 110], [124, 122]], esc, 3).risco([[84, 116], [92, 108]], esc, 3);
    k.estrela(118, 86, 8, '#ffe27a').circ(64, 149, 2.6, '#3a3038', { lw: 0 }).circ(136, 149, 2.6, '#3a3038', { lw: 0 });
    k.brilho(158, 62, 10).brilho(40, 80, 6);
  },

  // frasco redondo com fogo líquido, rolha saltando e chama saindo do gargalo
  'Poção de Fogo': k => {
    k.luz(100, 120, 90, '#ff7a1a', .45);
    k.fogo(100, 48, 34);
    k.caixa(86, 62, 28, 30, 4, '#d8f0f4', { a: .9 }).caixa(80, 58, 40, 10, 4, '#e8f6f8');
    k.circ(100, 130, 50, '#d8f0f4', { a: .55 });
    k.dentro({ oval: [100, 130, 50, 50] }, () => {
      k.blob([[40, 118], [62, 108], [84, 120], [108, 106], [132, 118], [160, 110], [160, 190], [40, 190]], '#ff5a1a', { lw: 2.5 });
      k.blob([[52, 150], [80, 138], [110, 152], [150, 140], [160, 190], [40, 190]], '#ffb02a', { lw: 0 });
      k.circ(80, 160, 6, '#ffe27a', { lw: 0 }).circ(118, 168, 4, '#ffe27a', { lw: 0 }).circ(124, 132, 5, '#ffd23a', { lw: 0 });
    });
    k.risco([[68, 108], [64, 124], [70, 142]], '#ffffff', 6, { a: .8 });
    k.caixa(74, 128, 52, 26, 4, '#f6ecd0', { lw: 2.8 }); k.fogo(100, 141, 15);
    k.caixa(134, 30, 18, 16, 4, '#b07a42', { rot: .5 }).veloz(118, 30, 12, 2, 'rgba(255,220,160,.8)');
    k.brilho(46, 70, 9, '#ffe9a0').brilho(160, 86, 7, '#ffe9a0');
  },

  // pé descalço descendo em cima de pecinhas coloridas
  'Pisou no Lego': k => {
    const pele = '#f0c4a0';
    k.estrela(100, 112, 78, '#ffe14a', 9, { lw: 3.5 }).estrela(100, 112, 54, '#ff8a2a', 9, { lw: 0 });
    k.blob([[84, 6], [124, 6], [126, 74], [150, 104], [170, 128], [164, 146], [120, 150], [78, 144], [62, 122], [78, 86]], pele);
    for (let i = 0; i < 5; i++) k.circ(162 - i * 2 - i * i * .4, 146 - i * 1.5 + (i ? 3 : 0), i ? 9 - i * .6 : 13, pele, { lw: 3.2 });
    k.risco([[92, 104], [86, 118], [92, 132]], '#c8906a', 2.5);
    k.caixa(80, 0, 48, 22, 4, '#4a6ab8');
    const tijolo = (px, py, cor, rot) => k.grupo({ x: px, y: py, rot }, () => { for (const dx of [-10, 6]) k.caixa(dx, -15, 10, 8, 2, cor, { lw: 2.6 }); k.caixa(-17, -9, 40, 20, 3, cor); });
    tijolo(96, 168, '#e83a3a', -.08); tijolo(52, 174, '#3a8ae8', .25); tijolo(150, 174, '#ffd23a', -.3);
    k.txt('AI!', 40, 52, 30, '#ffffff', { rot: -.25 });
    k.gota(170, 60, 9, '#8adcff');
  },
});
