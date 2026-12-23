// Itens: 18 armas de mão (na diagonal, pega em 68,156) e 4 acessórios grandes (em pé no chão)
(function () {
'use strict';
const PI = Math.PI, CO = .817, SE = .577;
// item de mão: desenha "em pé" (pega em 0,0; ponta em 0,-142) e o grupo deita na diagonal
const mao = (k, fn) => k.grupo({ x: 68, y: 156, rot: .615 }, fn);
// ponto do item de mão convertido para a caixa
const G = (lx, ly) => [68 + lx * CO - ly * SE, 156 + lx * SE + ly * CO];
const reb = (k, a, b, r) => k.circ(a, b, r || 2.2, '#2a2430', { lw: 0 });
const folha = (k, a, b, rot, s, cor) => k.grupo({ x: a, y: b, rot }, () => {
  k.blob([[0, 0, 1], [-s * .42, -s * .5], [0, -s, 1], [s * .42, -s * .5]], cor || '#5aa83a', { lw: 2.6 });
  k.risco([[0, -2], [0, -s * .8]], '#2f6a22', 1.6, { reto: true });
});
// anel com contorno (halo, aro)
const anel = (k, cx, cy, rx, ry, cor, l) => { const x = k.x; x.save(); x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.lineWidth = l + 4; x.strokeStyle = k.TINTA; x.stroke(); x.lineWidth = l; x.strokeStyle = cor; x.stroke(); x.restore(); };
// clarão redondo (some aos poucos até a borda)
const clarao = (k, cx, cy, r, cor, a) => { const x = k.x, g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, k.al(cor, a)); g.addColorStop(.45, k.al(cor, a * .35)); g.addColorStop(1, k.al(cor, 0)); x.save(); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.restore(); return k; };
// seta curva (arco com ponta no fim)
const seta = (k, cx, cy, r, a0, a1, cor) => {
  k.arco(cx, cy, r, a0, a1, k.TINTA, 10).arco(cx, cy, r, a0, a1, cor, 5.5);
  const c = Math.cos(a1), s = Math.sin(a1), px = cx + c * r, py = cy + s * r;
  k.poli([[px - s * 15, py + c * 15], [px + c * 11, py + s * 11], [px - c * 11, py - s * 11]], cor, { lw: 2.8, chapado: true });
};

Arte.desenhos({
  // espada branca de isopor com mordida, bolinhas soltando e cabo de fita adesiva
  'Espada de Isopor': k => {
    const iso = '#f6f1e0', cz = '#c9c2ae';
    mao(k, () => {
      const lam = [[-15, -16, 1], [-15, -116, 1], [0, -144, 1], [15, -116, 1], [15, -98, 1], [6, -95], [4, -86], [9, -80, 1], [3, -76], [4, -67], [15, -62, 1], [15, -16, 1]];
      k.blob(lam, iso);
      k.dentro(lam, () => { k.bolinhas(-18, -146, 38, 134, cz, 9, 1.7); k.risco([[-8, -110], [-8, -26]], '#ffffff', 4, { reto: true }); });
      k.caixa(-31, -21, 62, 15, 5, iso); k.bolinhas(-26, -17, 50, 4, cz, 9, 1.5);
      // cabo enrolado em fita prateada
      k.caixa(-7.5, -7, 15, 31, 3, '#b4b9c2');
      for (let i = 0; i < 5; i++) k.risco([[-7, -1 + i * 6], [7, -5 + i * 6]], '#70757e', 2, { reto: true });
      k.poli([[7, 8], [19, 5], [20, 13], [7, 15]], '#c8ccd4', { lw: 2.5 });
      k.caixa(-10, 22, 20, 10, 4, iso, { lw: 3 });
    });
    // bolinhas e pedaço soltando da mordida
    for (const [lx, ly, r] of [[24, -92, 4], [30, -76, 3], [22, -64, 2.6], [38, -90, 2.4], [34, -58, 3.4], [44, -72, 2.2], [26, -44, 2.4]]) { const p = G(lx, ly); k.circ(p[0], p[1], r, iso, { lw: 2 }); }
    k.poli([[166, 132], [180, 128], [184, 142], [172, 148]], iso, { lw: 2.8 }).circ(175, 138, 1.6, cz, { lw: 0 });
    k.circ(150, 150, 3, iso, { lw: 2 }).circ(186, 112, 2.6, iso, { lw: 2 });
  },

  // frigideira de ferro amassada com a marca de uma cara no fundo e um ovo grudado
  'Frigideira de Combate': k => {
    const fe = '#44444e', esc = '#2c2c34', mar = '#6e6e7c';
    mao(k, () => {
      k.traco([[0, 26], [0, -46]], fe, 13, { reto: true }).circ(0, 20, 3.6, '#121216', { lw: 0 });
      k.blob([[50, -92], [36, -56], [0, -41], [-36, -56], [-51, -92], [-38, -128], [-6, -139], [8, -132], [36, -129]], fe);
      k.circ(0, -92, 39, esc, { lw: 3 });
      k.arco(0, -92, 45, PI * 1.05, PI * 1.5, '#8a8a98', 3);
    });
    // a cara de quem levou a frigideirada
    k.risco([[100, 70], [108, 76], [100, 82]], mar, 3.5).risco([[142, 70], [134, 76], [142, 82]], mar, 3.5);
    k.oval(121, 84, 6, 9, '#565662', { lw: 0 }).risco([[116, 80], [121, 72], [126, 80]], mar, 2.5);
    k.risco([[104, 98], [110, 94], [116, 99], [122, 94], [128, 99], [134, 94], [139, 98]], mar, 3.5);
    k.arco(121, 81, 31, PI * .75, PI * 1.2, mar, 2.5).arco(121, 81, 31, PI * 1.8, PI * 2.25, mar, 2.5);
    // ovo frito escorrendo pela borda
    k.blob([[138, 104], [154, 98], [168, 106], [176, 120], [170, 134], [164, 150], [156, 136], [144, 132], [134, 120]], '#fffbe8', { lw: 3.2 });
    k.circ(156, 116, 9, '#ffb81e', { lw: 2.5 }).circ(153, 113, 2.4, '#fff3b0', { lw: 0 });
    k.estrela(84, 34, 9, '#ffe27a').estrela(178, 66, 6, '#fff3b0').txt('BONG', 46, 84, 17, '#ffe27a', { rot: -.3 });
  },

  // tampa de lata de lixo usada como escudo: alça, amassados, casca de banana e emblema torto
  'Escudo de Tampa de Lixo': k => {
    const aco = '#aab4be', esc = '#76828e';
    k.blob([[184, 100], [160, 160], [100, 185], [42, 162], [16, 100], [28, 56], [44, 44], [100, 16], [158, 40]], esc);
    k.circ(100, 99, 73, aco, { lw: 3 });
    for (let i = 0; i < 12; i++) { const a = i * PI / 6 + .2, c = Math.cos(a), s = Math.sin(a); k.risco([[100 + c * 30, 99 + s * 30], [100 + c * 66, 99 + s * 66]], esc, 4.5, { reto: true }); }
    k.arco(100, 99, 62, PI * 1.08, PI * 1.45, '#eef3f8', 4);
    // emblema pintado à mão, torto e escorrido
    k.grupo({ x: 92, y: 118, rot: -.28 }, () => {
      k.estrela(0, 0, 36, '#d8343a', 5, { lw: 0, chapado: true, a: .92 });
      for (const [a, b, h] of [[-20, 12, 22], [4, 16, 30], [21, 10, 16]]) k.risco([[a, b], [a, b + h]], '#d8343a', 4, { reto: true });
    });
    // alça da tampa
    k.circ(74, 86, 6, esc, { lw: 3 }).circ(126, 86, 6, esc, { lw: 3 });
    k.traco([[74, 86], [80, 66], [120, 66], [126, 86]], '#4e5864', 8);
    // amassados
    k.risco([[140, 124], [150, 134], [146, 148]], esc, 4).risco([[144, 124], [154, 134]], '#eef3f8', 2.5);
    k.risco([[46, 96], [40, 108], [46, 120]], esc, 4).risco([[108, 150], [120, 156], [132, 150]], esc, 3.5);
    // casca de banana grudada
    const ban = '#f6d83a';
    k.blob([[148, 48], [130, 52], [118, 70], [132, 66], [148, 60]], ban, { lw: 3 }).blob([[152, 50], [170, 56], [182, 74], [166, 70], [152, 62]], ban, { lw: 3 });
    k.blob([[144, 54], [141, 76], [150, 92], [156, 74], [156, 56]], ban, { lw: 3 }).risco([[149, 62], [149, 82]], '#fff6b0', 2.5, { reto: true });
    k.caixa(144, 34, 11, 18, 4, '#b89a2a', { lw: 3, rot: .2 });
    k.fedor(36, 42, 22).fedor(170, 178, 16);
  },

  // varinha de estrela quebrada no meio, remendada com fita, soltando faísca para todo lado
  'Varinha Rachada': k => {
    const mad = '#8a5a30', ouro = '#ffd23a';
    const e = G(16, -128);
    clarao(k, e[0], e[1], 44, '#ffe27a', .6);
    mao(k, () => {
      k.traco([[14, -112], [-1, -56]], mad, 9, { reto: true });
      k.traco([[0, 26], [0, -54]], mad, 10, { reto: true });
      k.risco([[-2, -40], [2, -34], [-2, -27], [1, -20]], '#3a2410', 2);
      // remendo de fita
      k.caixa(-10, -70, 22, 26, 3, '#e8dcc0', { rot: .14, lw: 3 });
      for (let i = 0; i < 3; i++) k.risco([[-8, -64 + i * 7], [11, -62 + i * 7]], '#b0a488', 1.8, { reto: true });
      k.poli([[11, -52], [22, -48], [20, -40], [10, -45]], '#e8dcc0', { lw: 2.5 });
      k.caixa(-7, 16, 14, 13, 4, ouro, { lw: 3 });
      k.estrela(17, -128, 29, ouro, 5, { lw: 3.5 });
      k.risco([[12, -146], [19, -134], [13, -126], [21, -114]], '#8a5a08', 2.4);
    });
    // faíscas tortas
    k.raio(104, 40, 13).raio(184, 96, 11, '#ff9a2a');
    k.risco([[128, 96], [116, 108], [124, 116], [110, 130]], '#ffe27a', 3.5).risco([[172, 34], [182, 26], [178, 16], [190, 10]], '#ffe27a', 3.5);
    k.estrela(60, 74, 7, '#fff3b0').estrela(150, 134, 6, ouro).brilho(120, 18, 9).brilho(92, 112, 6);
    k.fumaca(42, 110, 10, '#8a8494');
  },

  // adaga curva e escura, com um olho desconfiado espiando na lâmina, no meio da fumaça
  'Adaga Sorrateira': k => {
    const lam = '#5a5484', cabo = '#2e2636';
    k.fumaca(92, 62, 19, '#3c3254').fumaca(168, 110, 15, '#3c3254').fumaca(34, 136, 13, '#4a4064');
    mao(k, () => {
      const f = [[-14, -14, 1], [-18, -60], [-10, -108], [18, -146, 1], [20, -104], [16, -60], [14, -14, 1]];
      k.blob(f, lam);
      k.dentro(f, () => k.blob([[-22, -10], [-24, -60], [-14, -110], [18, -150], [2, -106], [-6, -60], [-6, -10]], '#8e88ba', { lw: 0 }));
      k.olho(4, -62, 10.5, { olhar: [.9, -.5], palp: .34, pele: lam, iris: '#c8f04a' });
      k.caixa(-24, -17, 48, 10, 4, '#3e3650').circ(-24, -12, 5, '#8a6ae8', { lw: 2.5 }).circ(24, -12, 5, '#8a6ae8', { lw: 2.5 });
      k.caixa(-7, -7, 14, 30, 3, cabo);
      for (let i = 0; i < 4; i++) k.risco([[-7, -2 + i * 7], [7, 2 + i * 7]], '#6a5a7a', 2, { reto: true });
      k.circ(0, 26, 7.5, '#3e3650', { lw: 3 });
    });
    k.fumaca(140, 164, 11, '#4a4064').txt('psiu', 150, 22, 15, '#c8bce8', { rot: .2, lw: 3 });
  },

  // martelo de ferreiro com a cabeça em brasa, runas acesas e faíscas
  'Martelo de Forja': k => {
    const fe = '#4c4854', m = G(0, -112);
    clarao(k, m[0], m[1], 62, '#ff7a1a', .65);
    mao(k, () => {
      k.traco([[0, 28], [0, -96]], '#8a5a30', 11, { reto: true });
      k.caixa(-8, -10, 16, 30, 3, '#5a3418', { lw: 3 });
      for (let i = 0; i < 4; i++) k.risco([[-8, -4 + i * 7], [8, -8 + i * 7]], '#2e1a0c', 2, { reto: true });
      k.caixa(-8, 24, 16, 8, 3, fe, { lw: 3 });
      k.caixa(-44, -137, 88, 48, 8, '#e8521a');
      k.dentro({ caixa: [-44, -137, 88, 48, 8] }, () => {
        k.caixa(-28, -131, 56, 36, 12, '#ffb02a', { lw: 0, a: .85 });
        k.caixa(-52, -140, 20, 56, 0, fe, { lw: 2.5 }).caixa(32, -140, 20, 56, 0, fe, { lw: 2.5 });
      });
      // runas
      k.risco([[-18, -126], [-18, -100], [-18, -116], [-10, -122], [-18, -110]], '#fffbe0', 2.8, { reto: true });
      k.risco([[-4, -100], [2, -126], [8, -100], [5, -112], [-1, -112]], '#fffbe0', 2.8, { reto: true });
      k.risco([[16, -126], [24, -113], [16, -100], [16, -126]], '#fffbe0', 2.8, { reto: true });
      k.caixa(-11, -92, 22, 10, 3, fe, { lw: 3 });
    });
    // faíscas
    for (const [a, b, r] of [[90, 30, 3], [70, 52, 2.4], [186, 104, 3], [170, 128, 2.4], [104, 12, 2.2], [150, 144, 2.6], [56, 28, 2]]) k.circ(a, b, r, '#ffd23a', { lw: 1.6 });
    k.brilho(76, 30, 10, '#ffe9a0').brilho(178, 120, 9, '#ffe9a0').estrela(186, 40, 6, '#ff9a2a').estrela(126, 150, 5, '#ffd23a');
  },

  // estilingue de galho em Y com o elástico esticado e a pedrinha pronta
  'Estilingue de Bolso': k => {
    const mad = '#9a6a3a';
    mao(k, () => {
      k.traco([[-31, -108], [58, -44]], '#d8343a', 4.5, { reto: true, lw: 2.5 });
      k.blob([[-8, 28, 1], [-8, -44], [-26, -72], [-38, -112], [-24, -116], [-15, -82], [0, -62], [15, -82], [24, -116], [38, -112], [26, -72], [8, -44], [8, 28, 1]], mad);
      k.risco([[-3, 20], [-3, -40], [-18, -70]], '#c89a62', 2.5).risco([[2, -30], [5, -24], [2, -18]], '#5a3418', 2).circ(-20, -84, 2.4, '#5a3418', { lw: 0 });
      k.poli([[8, -34], [18, -46], [20, -38]], mad, { lw: 2.8 });
      for (let i = 0; i < 4; i++) k.risco([[-8, -4 + i * 7], [8, -8 + i * 7]], '#e0cc98', 3, { reto: true });
      for (const s of [-1, 1]) k.caixa(s * 31 - 9, -112, 18, 9, 3, '#e0cc98', { lw: 2.5, rot: s * -.2 });
      k.traco([[31, -108], [58, -44]], '#d8343a', 4.5, { reto: true, lw: 2.5 });
      k.blob([[48, -54], [64, -56], [70, -40], [60, -30], [46, -38]], '#6a3a1e', { lw: 3 });
      k.blob([[50, -50], [62, -52], [66, -42], [58, -36], [49, -41]], '#9aa0aa', { lw: 2.5 });
    });
    k.veloz(152, 166, 26, 2, 'rgba(255,255,255,.8)').risco([[166, 140], [180, 134]], '#ffffff', 3, { reto: true, a: .8 });
    k.brilho(60, 62, 8).txt('nhec', 40, 100, 14, '#ffe27a', { rot: -.3, lw: 3 });
  },

  // arco de galho vivo com folhas e flor brotando; a flecha tem pena de folha
  'Arco de Folhas': k => {
    const galho = '#7a5a2a';
    k.grupo({ x: 95, y: 105, rot: .615 }, () => {
      k.traco([[-83, 24], [0, 40], [83, 24]], '#f6f1e0', 1.8, { reto: true, lw: 1.3 });
      for (const [a, b, r, s] of [[-70, 4, -1.1, 28], [-48, -16, -.5, 30], [-22, -27, -.15, 24], [30, -26, .3, 30], [54, -12, .7, 26], [76, 12, 1.2, 28], [-58, 0, 2.5, 20], [64, 4, 2.9, 20], [40, -18, 2.7, 17]]) folha(k, a, b, r, s);
      k.traco([[-85, 26], [-62, -5], [-28, -24], [0, -27], [28, -24], [62, -5], [85, 26]], galho, 11);
      k.risco([[-50, -13], [-44, -10]], '#3e2c10', 2).circ(40, -19, 2.4, '#3e2c10', { lw: 0 });
      k.traco([[-64, -4], [-74, -20]], galho, 4).circ(-76, -23, 6, '#f08aa0', { lw: 2.5 }).circ(-76, -23, 2.2, '#ffd23a', { lw: 0 });
      k.caixa(-12, -33, 24, 13, 4, '#e0cc98', { lw: 3 });
      for (let i = 0; i < 3; i++) k.risco([[-8 + i * 7, -32], [-6 + i * 7, -21]], '#a8946a', 2, { reto: true });
      // flecha
      k.traco([[0, 46], [0, -88]], '#c89a62', 4.5, { reto: true, lw: 2.8 });
      k.poli([[0, -106], [-10, -84], [0, -89], [10, -84]], '#cdd6de', { lw: 3 });
      folha(k, 0, 28, 2.5, 20, '#7ac84a'); folha(k, 0, 28, -2.5, 20, '#7ac84a');
    });
    k.grupo({ x: 30, y: 150, rot: .5 }, () => folha(k, 0, 0, 0, 14, '#7ac84a'));
    k.grupo({ x: 176, y: 80, rot: -.8 }, () => folha(k, 0, 0, 0, 12));
    k.brilho(168, 34, 8, '#e8ffb0');
  },

  // vela grande num castiçal dourado de cabo, com cera escorrendo e um halo em cima da chama
  'Vela Abençoada': k => {
    const ouro = '#f2c23a', cera = '#fff0c8';
    clarao(k, 131, 50, 48, '#ffe27a', .7);
    for (let i = 0; i < 9; i++) { const a = -PI * .5 + (i - 4) * .36, c = Math.cos(a), s = Math.sin(a); k.risco([[131 + c * 34, 44 + s * 34], [131 + c * 44, 44 + s * 44]], '#fff3b0', 3, { reto: true, a: .85 }); }
    mao(k, () => {
      k.traco([[0, 26], [0, -42]], ouro, 9, { reto: true });
      k.circ(0, 27, 7.5, ouro, { lw: 3 }).oval(0, -22, 10, 5.5, ouro, { lw: 3 }).oval(0, -10, 8, 4, ouro, { lw: 3 });
      k.blob([[-34, -50], [-30, -40], [0, -36], [30, -40], [34, -50], [0, -46]], ouro);
      k.caixa(-16, -112, 32, 64, 5, cera);
      k.risco([[-9, -104], [-9, -56]], '#ffffff', 4, { reto: true });
      k.blob([[-18, -116], [-18, -98], [-13, -88], [-8, -100], [-2, -102], [3, -82], [8, -78], [11, -96], [18, -102], [18, -116], [0, -119]], '#fffbe8', { lw: 3 });
      k.blob([[16, -62], [24, -56], [22, -44], [14, -46]], '#fffbe8', { lw: 2.6 });
      k.caixa(-20, -54, 40, 9, 3, ouro, { lw: 3 });
    });
    k.risco([[130.5, 68], [131, 60]], k.TINTA, 3, { reto: true });
    k.fogo(131, 50, 22);
    anel(k, 131, 18, 23, 7, '#ffe27a', 4.5);
    k.brilho(86, 40, 8, '#fff3b0').brilho(180, 64, 7, '#fff3b0').brilho(60, 96, 5, '#fff3b0');
  },

  // bengala preta de castão dourado, de gravata-borboleta, com uma cartolinha pendurada
  'Bengala do Cavalheiro': k => {
    const ouro = '#f2c23a', pr = '#34303e';
    mao(k, () => {
      k.traco([[0, 30], [0, -116]], pr, 10, { reto: true });
      k.caixa(-6.5, 20, 13, 13, 3, ouro, { lw: 3 });
      k.caixa(-9, -118, 18, 11, 3, ouro, { lw: 3 }).circ(0, -130, 15, ouro);
      k.arco(0, -130, 9, PI * 1.1, PI * 1.6, '#fff3b0', 3);
      // gravata-borboleta
      for (const s of [-1, 1]) k.blob([[0, -84, 1], [s * 24, -100, 1], [s * 27, -84], [s * 24, -68, 1]], '#d8343a', { lw: 3.2 });
      for (const s of [-1, 1]) k.risco([[s * 8, -84], [s * 20, -90]], '#8a1a22', 2, { reto: true });
      k.caixa(-6, -91, 12, 14, 4, '#b8242c', { lw: 3 });
    });
    // cartola pendurada no castão
    k.grupo({ x: 156, y: 34, rot: .5 }, () => {
      k.oval(0, 12, 25, 7, pr, { lw: 3.5 });
      k.caixa(-15, -20, 30, 32, 4, pr, { lw: 3.5 });
      k.caixa(-15, 0, 30, 8, 1, '#d8343a', { lw: 2.5 });
      k.risco([[-9, -14], [-9, -4]], '#8a8498', 3, { reto: true });
    });
    k.brilho(112, 40, 9).brilho(184, 78, 6).brilho(44, 118, 6);
    // monóculo pendurado
    k.risco([[108, 96], [116, 122], [132, 142]], ouro, 2);
    anel(k, 140, 152, 11, 11, ouro, 3); k.circ(140, 152, 9.5, '#cfeaf4', { lw: 0, a: .55 }).risco([[135, 148], [139, 144]], '#ffffff', 2.5);
  },

  // machado de duas lâminas gigante num cabinho curto demais, com um dente quebrado
  'Machado Enorme': k => {
    const aco = '#b4c0ca', fio = '#eef3f8', esc = '#66727e';
    mao(k, () => {
      k.traco([[0, 22], [0, -120]], '#8a5a30', 12, { reto: true });
      k.caixa(-8, -8, 16, 26, 3, '#5a3418', { lw: 3 }).circ(0, 24, 8, esc, { lw: 3 });
      const d = [[7, -108, 1], [30, -127], [52, -137, 1], [62, -88], [52, -39, 1], [30, -49], [7, -68, 1]];
      const e = [[-7, -108, 1], [-30, -127], [-52, -137, 1], [-59, -112, 1], [-44, -106, 1], [-50, -94, 1], [-62, -84, 1], [-52, -39, 1], [-30, -49], [-7, -68, 1]];
      k.blob(d, aco).blob(e, aco);
      k.risco([[49, -130], [57, -88], [49, -46]], fio, 5).risco([[-51, -78], [-49, -46]], fio, 5).risco([[-50, -131], [-55, -116]], fio, 5);
      k.risco([[-44, -106], [-34, -100], [-28, -106]], esc, 2.4).risco([[-50, -94], [-38, -90]], esc, 2.4);
      k.risco([[20, -112], [34, -88], [20, -64]], esc, 3).risco([[-20, -112], [-30, -88], [-20, -64]], esc, 3);
      k.caixa(-11, -116, 22, 56, 5, esc);
      reb(k, 0, -104, 2.8); reb(k, 0, -88, 2.8); reb(k, 0, -72, 2.8);
      k.poli([[-7, -116], [0, -134], [7, -116]], aco, { lw: 3 });
    });
    // o dente que voou
    k.poli([[52, 30], [68, 36], [60, 50], [48, 44]], aco, { lw: 3 }).veloz(70, 50, 12, 2).brilho(160, 44, 10).brilho(34, 96, 6);
  },

  // lança comprida demais: duas hastes emendadas com corda, bandeirinha vermelha na ponta
  'Lança Comprida': k => {
    const corda = '#e0cc98';
    mao(k, () => {
      k.traco([[-4, 34], [-4, -80]], '#8a5a30', 8, { reto: true });
      k.traco([[5, -44], [4, -150]], '#b8894e', 7.5, { reto: true });
      // emenda de corda
      for (let i = 0; i < 6; i++) k.traco([[-11, -49 - i * 5.4], [12, -46 - i * 5.4]], corda, 3.4, { reto: true, lw: 2 });
      k.traco([[12, -60], [22, -52], [20, -40]], corda, 3, { lw: 2 }).traco([[12, -66], [26, -66], [32, -56]], corda, 3, { lw: 2 });
      k.circ(13, -62, 4.5, corda, { lw: 2.2 });
      k.blob([[8, -141, 1], [30, -137], [52, -127, 1], [38, -121], [47, -110, 1], [26, -114], [8, -117, 1]], '#d8343a', { lw: 3.2 });
      k.risco([[14, -129], [34, -125]], '#ff8a8a', 2.5);
      k.poli([[4, -174], [-8, -150], [4, -144], [16, -150]], '#cdd6de', { lw: 3.2 });
      k.risco([[4, -168], [4, -148]], '#7a8692', 2, { reto: true });
      k.caixa(-3, -146, 15, 7, 2, '#f2c23a', { lw: 2.5 });
      k.risco([[-6, 10], [-6, -30]], '#c89a62', 2, { reto: true });
    });
    k.brilho(182, 22, 9).brilho(150, 16, 5);
    k.txt('+2m', 150, 132, 17, '#ffe27a', { rot: -.3, lw: 3 }).risco([[128, 120], [116, 110]], '#ffe27a', 3, { reto: true });
  },

  // taco de golfe com a bolinha e um tufo de grama voando
  'Taco de Golfe': k => {
    mao(k, () => {
      k.traco([[0, 30], [0, -126]], '#c9d2da', 5.5, { reto: true });
      k.traco([[0, 30], [0, -36]], '#2e2a36', 10, { reto: true });
      for (let i = 0; i < 6; i++) k.risco([[-5, 22 - i * 10], [5, 18 - i * 10]], '#6a6474', 1.8, { reto: true });
      k.caixa(-6, -42, 12, 7, 2, '#d8343a', { lw: 2.5 });
      const cab = [[-6, -118], [-6, -142], [12, -152], [40, -148], [50, -134], [38, -120], [8, -114]];
      k.blob(cab, '#3a6ab8');
      k.dentro(cab, () => k.caixa(-10, -126, 70, 16, 0, '#dfe6ee', { lw: 2.5 }));
      for (let i = 0; i < 5; i++) k.risco([[2 + i * 8, -124], [2 + i * 8, -116]], '#7a8692', 1.6, { reto: true });
      k.risco([[2, -140], [14, -146], [30, -144]], '#8ab0ee', 3);
    });
    if (k.vestido) return; // na mão do herói vai só o taco
    // bolinha
    k.veloz(74, 44, 30, 3, 'rgba(255,255,255,.75)');
    k.circ(52, 52, 16, '#fffbe8');
    for (const [a, b] of [[46, 46], [54, 44], [60, 52], [48, 54], [56, 60], [44, 60]]) k.circ(a, b, 1.6, '#b8b29c', { lw: 0 });
    // tufo de grama com terra
    k.grupo({ x: 160, y: 140, rot: .3 }, () => {
      for (const [a, r] of [[-14, -.5], [-6, -.15], [2, .1], [10, .4], [16, .7]]) folha(k, a, -2, r, 20, '#6ab83a');
      k.blob([[-20, 0], [-10, -6], [6, -5], [20, 0], [14, 12], [-4, 16], [-16, 10]], '#7a4a22', { lw: 3 });
      k.circ(-4, 5, 2, '#4a2a10', { lw: 0 }).circ(8, 4, 1.6, '#4a2a10', { lw: 0 });
    });
    k.circ(132, 164, 3, '#7a4a22', { lw: 1.8 }).circ(186, 164, 2.4, '#7a4a22', { lw: 1.8 }).circ(180, 112, 2.6, '#7a4a22', { lw: 1.8 });
  },

  // rolo de massa de madeira todo enfarinhado, com massa grudada e nuvem de farinha
  'Rolo de Macarrão': k => {
    const mad = '#dcaa68', esc = '#a8743a', far = '#fffbe8';
    k.nuvem(52, 70, 26, far, { a: .92 }).nuvem(170, 128, 20, far, { a: .92 });
    mao(k, () => {
      k.traco([[0, 27], [0, -22]], esc, 10, { reto: true }).circ(0, 28, 7.5, esc, { lw: 3 });
      k.traco([[0, -118], [0, -142]], esc, 10, { reto: true }).circ(0, -144, 7.5, esc, { lw: 3 });
      k.caixa(-22, -121, 44, 100, 10, mad);
      k.dentro({ caixa: [-22, -121, 44, 100, 10] }, () => {
        k.risco([[8, -112], [10, -70], [8, -30]], '#b8864a', 2).risco([[-4, -100], [-2, -60]], '#b8864a', 2);
        k.blob([[-26, -60], [-8, -68], [6, -58], [4, -40], [-12, -34], [-26, -40]], far, { lw: 0, a: .9 });
        k.blob([[0, -122], [20, -118], [24, -102], [10, -98], [-4, -106]], far, { lw: 0, a: .9 });
        k.bolinhas(-22, -96, 44, 70, far, 11, 1.4);
      });
      // massa grudada
      k.blob([[10, -92], [24, -96], [32, -84], [30, -66], [36, -52], [28, -44], [20, -58], [12, -72]], '#f2dc9a', { lw: 3 });
      k.risco([[20, -86], [24, -72]], '#fff6d0', 3);
    });
    for (const [a, b, r] of [[84, 44, 3], [30, 104, 2.6], [74, 96, 2], [150, 150, 2.6], [186, 100, 2.2], [112, 28, 2], [140, 168, 2]]) k.circ(a, b, r, far, { lw: 1.6 });
    k.txt('puf', 40, 36, 15, far, { rot: -.2, lw: 3 });
  },

  // guarda-chuva azul fechado, com ponta de metal afiada brilhando e gotas
  'Guarda-Chuva Pontudo': k => {
    const az = '#3a7ad8', esc = '#2a56a0';
    mao(k, () => {
      k.traco([[0, -18], [0, 16], [-6, 28], [-17, 26], [-20, 13]], '#8a5a30', 8);
      const f = [[-5, -120, 1], [-15, -92], [-21, -52], [-18, -12, 1], [-9, -21], [0, -11, 1], [9, -21], [18, -12, 1], [21, -52], [15, -92], [5, -120, 1]];
      k.blob(f, az);
      k.dentro(f, () => { k.risco([[-2, -118], [-9, -60], [-9, -18]], esc, 3); k.risco([[3, -118], [9, -60], [9, -18]], esc, 3); k.risco([[-14, -84], [-16, -40]], '#8ab8ff', 3); });
      k.caixa(-22, -66, 44, 9, 3, esc, { lw: 3 }).circ(10, -61.5, 3.4, '#f2c23a', { lw: 2 });
      k.caixa(-6, -126, 12, 9, 2, '#9aa6b2', { lw: 3 });
      k.poli([[-5, -126], [0, -160], [5, -126]], '#dfe6ee', { lw: 3 });
    });
    k.brilho(162, 22, 13).brilho(176, 40, 6);
    k.gota(60, 52, 10).gota(96, 30, 7).gota(170, 104, 9).gota(142, 150, 7).gota(30, 104, 7).gota(186, 150, 6);
  },

  // vassoura velha virada em cajado: cristal mágico amarrado com barbante no alto do cabo
  'Cajado de Vassoura': k => {
    const palha = '#e0b84a', pe = '#a8842a', cri = '#7ad8f0';
    clarao(k, 164, 46, 35, '#8ae8ff', .7);
    k.grupo({ x: 52, y: 176, rot: .66 }, () => {
      k.traco([[0, -50], [0, -178]], '#9a6a3a', 9, { reto: true });
      k.risco([[2, -96], [-1, -90], [2, -84]], '#5a3418', 2);
      k.caixa(-6, -118, 12, 9, 2, '#e8dcc0', { lw: 2.5, rot: .2 });
      // palha velha e desfiada
      k.blob([[-12, -60, 1], [-23, -30], [-28, 0, 1], [-20, -8, 1], [-13, 3, 1], [-5, -6, 1], [3, 4, 1], [11, -5, 1], [19, 2, 1], [27, -4, 1], [23, -30], [12, -60, 1]], palha);
      for (const [a, b] of [[-8, -18], [-2, -8], [5, -14], [13, -8], [-16, -10], [19, -12]]) k.risco([[a * .5, -54], [a, b]], pe, 2, { reto: true });
      k.risco([[20, -34], [34, -30], [40, -18]], palha, 3).risco([[-20, -36], [-34, -40]], palha, 3);
      k.caixa(-15, -66, 30, 11, 3, '#b8303a', { lw: 3 });
      // cristal amarrado
      k.poli([[6, -198], [22, -184], [20, -156], [8, -146], [-4, -158], [-6, -184]], cri, { lw: 3.5 });
      k.risco([[6, -196], [8, -148]], '#e8fbff', 2.4, { reto: true }).risco([[-5, -184], [6, -176], [21, -184]], '#e8fbff', 2, { reto: true }).risco([[-4, -158], [7, -164], [20, -157]], '#3a9ab8', 2, { reto: true });
      for (let i = 0; i < 3; i++) k.traco([[-9, -150 - i * 7], [22, -154 - i * 7]], '#e0cc98', 3, { reto: true, lw: 2 });
      k.traco([[-9, -160], [-18, -150], [-14, -140]], '#e0cc98', 2.6, { lw: 2 });
    });
    k.estrela(128, 34, 8, '#fff3b0').estrela(186, 84, 7, '#ffe27a').estrela(144, 82, 5, '#bff4ff').brilho(190, 26, 9, '#e8fbff').brilho(112, 58, 6, '#e8fbff');
    k.circ(94, 186, 2.4, '#b0a898', { lw: 1.5 }).circ(104, 180, 1.8, '#b0a898', { lw: 1.5 }).fumaca(20, 178, 8, '#c8c0b0');
  },

  // marreta de obra enorme, cabo de faixa amarela e preta, poeira e cacos de tijolo
  'Marreta de Obra': k => {
    const aco = '#8e98a4', esc = '#5c6672', tij = '#c8553a';
    k.nuvem(164, 132, 24, '#e6c0a8', { a: .92 }).nuvem(62, 40, 17, '#e6c0a8', { a: .92 });
    mao(k, () => {
      k.caixa(-7, -92, 14, 124, 4, '#ffcc1e');
      k.dentro({ caixa: [-7, -92, 14, 124, 4] }, () => k.listras(-7, -92, 14, 124, '#26222c', 17, 8.5, .7));
      k.caixa(-9, 24, 18, 9, 3, '#26222c', { lw: 3 });
      k.caixa(-46, -138, 92, 56, 7, aco);
      k.risco([[-38, -130], [38, -130]], '#dfe6ee', 4, { reto: true }).risco([[-20, -100], [-10, -108], [-14, -92]], esc, 2.6).risco([[18, -120], [26, -112]], esc, 2.6);
      for (const s of [-1, 1]) k.caixa(s * 46 - 7, -141, 14, 62, 4, esc);
      k.caixa(-12, -92, 24, 11, 3, esc, { lw: 3 });
      k.txt('5kg', 2, -108, 17, '#2a2e36', { lw: 0, fonte: 'sans' });
    });
    // cacos de tijolo
    k.poli([[172, 152], [190, 148], [192, 160], [176, 166]], tij, { lw: 3 }).poli([[140, 150], [152, 154], [146, 166], [136, 160]], tij, { lw: 2.8 });
    k.poli([[178, 96], [190, 100], [186, 110], [176, 106]], tij, { lw: 2.6 }).poli([[40, 56], [52, 52], [54, 62], [44, 66]], tij, { lw: 2.6 });
    k.circ(124, 164, 2.6, tij, { lw: 1.6 }).circ(160, 176, 2.2, tij, { lw: 1.6 }).circ(84, 26, 2.2, tij, { lw: 1.6 });
    k.veloz(28, 78, 16, 2);
  },

  // bumerangue de madeira pintado, com as setas de "vai e volta"
  'Bumerangue': k => {
    const f = [[57, 180], [49, 112], [55, 58], [84, 37], [122, 27], [160, 28], [165, 44], [128, 55], [96, 63], [84, 77], [80, 118], [79, 174], [68, 186]];
    k.blob(f, '#cc8e4c');
    k.dentro(f, () => {
      k.caixa(40, 148, 50, 14, 0, '#d8343a', { lw: 2.5 }).caixa(40, 132, 50, 8, 0, '#fffbe8', { lw: 2.5 });
      k.caixa(132, 16, 13, 50, 0, '#d8343a', { lw: 2.5, rot: -.1 }).caixa(120, 16, 7, 50, 0, '#fffbe8', { lw: 2.5, rot: -.1 });
      k.estrela(71, 60, 13, '#2f9a8a', 4, { lw: 2.5 });
      k.bolinhas(54, 86, 22, 30, '#2f9a8a', 12, 2.6);
      k.risco([[56, 112], [60, 66], [84, 46], [116, 36]], '#eab87a', 3);
    });
    // vai e volta
    seta(k, 136, 124, 36, PI * 1.12, PI * 1.86, '#ffe27a');
    seta(k, 136, 124, 36, PI * .12, PI * .86, '#ff9a4a');
    k.veloz(20, 40, 18, 3).brilho(182, 62, 7);
  },

  // pônei gordinho e invocado, de franja, capacete com penacho e armadura pequena
  'Pônei de Guerra': k => {
    const pelo = '#d8a060', esc = '#a8743a', crina = '#fbe9ae', aco = '#aab6c4', az = '#76828e', casco = '#3e2c22';
    k.sombra(108, 188, 76);
    k.blob([[160, 108], [184, 112], [192, 146], [182, 176], [170, 152], [162, 130]], crina);
    for (const lx of [88, 152]) { k.caixa(lx - 9, 150, 18, 30, 5, esc); k.caixa(lx - 11, 175, 22, 11, 4, casco, { lw: 3 }); }
    k.oval(120, 130, 54, 37, pelo);
    for (const lx of [104, 138]) { k.caixa(lx - 10, 150, 20, 30, 6, pelo); k.caixa(lx - 12, 175, 24, 11, 4, casco, { lw: 3 }); }
    // armadura pequena demais
    const arm = [[96, 100], [124, 92], [152, 100], [154, 134], [124, 144], [94, 134]];
    k.blob(arm, aco);
    k.dentro(arm, () => { k.caixa(80, 126, 90, 9, 0, '#b8303a', { lw: 2.5 }); k.risco([[124, 92], [124, 128]], az, 3, { reto: true }); });
    for (const [a, b] of [[104, 108], [144, 108], [104, 122], [144, 122]]) reb(k, a, b);
    k.caixa(112, 142, 24, 8, 3, '#5a3418', { lw: 2.5 });
    // pescoço, crina e cabeça
    k.blob([[86, 54], [104, 68], [112, 100], [100, 110], [90, 84]], crina);
    k.blob([[70, 122], [64, 84], [92, 72], [106, 106], [98, 132]], pelo);
    k.poli([[80, 52], [92, 28], [98, 56]], pelo);
    k.blob([[22, 98], [28, 68], [52, 48], [80, 50], [94, 76], [84, 102], [56, 114], [30, 114]], pelo);
    k.oval(38, 100, 17, 14, '#f2d4a4', { lw: 0 }).circ(28, 98, 2.4, casco, { lw: 0 }).circ(38, 95, 2.4, casco, { lw: 0 });
    k.boca(40, 108, 16, 3, 'triste');
    k.olho(64, 80, 13, { brava: .8, pele: pelo, olhar: [-.6, .3] });
    // franja por baixo do capacete
    k.blob([[44, 52], [82, 48], [90, 62], [84, 80], [78, 64], [70, 72], [64, 58], [56, 68], [50, 58]], crina, { lw: 3.2 });
    k.blob([[40, 54, 1], [44, 30], [64, 18], [84, 28], [90, 54, 1]], aco);
    k.caixa(36, 48, 58, 10, 4, az, { lw: 3.2 });
    k.blob([[64, 20], [58, 6], [74, 4], [88, 10], [96, 24], [82, 18], [72, 22]], '#d8343a', { lw: 3 });
    reb(k, 48, 53); reb(k, 82, 53);
    // bufando de raiva
    k.fumaca(12, 92, 7, '#f0ece0').risco([[8, 108], [16, 106]], '#f0ece0', 3, { reto: true });
  },

  // canhão de rodas disparando confete e serpentina
  'Canhão de Confete': k => {
    const cores = ['#e83a5a', '#ffd23a', '#3a8ae8', '#4ac86a', '#b06ae8', '#ff8a2a'], mad = '#8a5a30';
    k.sombra(70, 188, 62);
    k.traco([[64, 164], [14, 182]], mad, 9, { reto: true });
    // serpentinas e confete
    k.traco([[124, 100], [140, 76], [128, 60], [148, 44], [140, 26], [160, 12]], cores[0], 3.6, { lw: 1.8 });
    k.traco([[130, 106], [154, 100], [160, 80], [180, 78], [184, 58]], cores[2], 3.6, { lw: 1.8 });
    k.traco([[126, 96], [112, 70], [124, 52], [106, 34]], cores[3], 3.6, { lw: 1.8 });
    for (let i = 0; i < 30; i++) {
      const a = -.62 + (k.R() - .5) * 1.9, d = 26 + k.R() * 92, px = Math.min(192, 118 + Math.cos(a) * d), py = Math.max(8, Math.min(150, 106 + Math.sin(a) * d));
      if (i % 4 === 0) k.circ(px, py, 3.2, cores[i % 6], { lw: 1.6 }); else k.caixa(px - 5, py - 3, 10, 6, 1, cores[i % 6], { lw: 1.6, rot: k.R() * 3 });
    }
    k.estrela(126, 100, 22, '#ffe27a', 8, { lw: 3 });
    // cano
    k.grupo({ x: 64, y: 146, rot: -.62 }, () => {
      k.circ(-40, 0, 9, '#f2c23a', { lw: 3 });
      k.caixa(-34, -23, 96, 46, 12, '#4a5a94');
      k.dentro({ caixa: [-34, -23, 96, 46, 12] }, () => { k.caixa(-4, -26, 12, 52, 0, '#e83a5a', { lw: 2.5 }); k.caixa(22, -26, 12, 52, 0, '#ffd23a', { lw: 2.5 }); k.risco([[-24, -15], [50, -15]], '#8a9ad0', 3, { reto: true }); });
      k.caixa(52, -28, 15, 56, 6, '#f2c23a');
      k.estrela(-18, 0, 8, '#fffbe8', 5, { lw: 2 });
    });
    // roda
    k.circ(66, 154, 32, mad);
    k.circ(66, 154, 23, '#5a3418', { lw: 3 });
    for (let i = 0; i < 4; i++) { const a = i * PI / 4 + .2, c = Math.cos(a) * 22, s = Math.sin(a) * 22; k.risco([[66 - c, 154 - s], [66 + c, 154 + s]], '#c89a62', 4.5, { reto: true }); }
    k.circ(66, 154, 8, '#f2c23a', { lw: 3 });
    k.txt('POP!', 40, 60, 22, '#ffe27a', { rot: -.25 });
  },

  // escada de alumínio aberta em A, com um balde pendurado pingando
  'Escada Dobrável': k => {
    const al = '#c4ced6', esc = '#8894a0', lar = '#f08a2a';
    k.sombra(100, 188, 86);
    // pernas de trás
    k.traco([[110, 26], [150, 180]], esc, 7, { reto: true }).traco([[122, 26], [180, 180]], esc, 7, { reto: true });
    k.risco([[124, 76], [146, 90]], esc, 4, { reto: true }).risco([[137, 124], [166, 142]], esc, 4, { reto: true });
    k.caixa(144, 177, 13, 9, 3, '#2a2430', { lw: 3 }).caixa(174, 177, 13, 9, 3, '#2a2430', { lw: 3 });
    // trava
    k.traco([[52, 122], [152, 122]], lar, 4.5, { reto: true, lw: 2.5 }).circ(104, 122, 3.6, '#2a2430', { lw: 0 });
    // degraus e pernas da frente
    const L = t => [86 - 62 * t, 26 + 154 * t], R = t => [108 - 44 * t, 26 + 154 * t];
    for (const t of [.2, .4, .6, .8]) k.traco([L(t), R(t)], al, 6.5, { reto: true, lw: 3 });
    k.traco([L(0), L(1)], al, 8, { reto: true }).traco([R(0), R(1)], al, 8, { reto: true });
    k.caixa(17, 177, 14, 9, 3, '#2a2430', { lw: 3 }).caixa(57, 177, 14, 9, 3, '#2a2430', { lw: 3 });
    k.caixa(74, 13, 56, 17, 5, lar);
    reb(k, 82, 21); reb(k, 122, 21);
    // balde pendurado
    k.traco([[128, 22], [156, 22], [156, 32]], '#4e5864', 3.5, { reto: true, lw: 2 });
    k.arco(156, 54, 20, PI, PI * 2, k.TINTA, 5.5).arco(156, 54, 20, PI, PI * 2, '#dfe6ee', 2.5);
    k.poli([[135, 54], [177, 54], [171, 94], [141, 94]], '#3a8ae8');
    k.oval(156, 54, 21, 6, '#8adcff', { lw: 3 });
    k.risco([[143, 62], [146, 86]], '#9ac8ff', 3.5, { reto: true });
    k.gota(170, 108, 7).gota(160, 128, 5).brilho(40, 40, 9).brilho(186, 30, 6);
  },

  // carrinho de mão blindado: placas rebitadas, espinhos na frente e um canhãozinho em cima
  'Carrinho de Mão Blindado': k => {
    const aco = '#8e98a4', cl = '#b8c2cc', fe = '#48525e', verde = '#5c7c48';
    k.sombra(100, 189, 86);
    k.traco([[126, 122], [190, 96]], '#8a5a30', 7.5, { reto: true }).traco([[176, 102], [192, 95]], '#2a2430', 9, { reto: true });
    k.traco([[128, 132], [142, 182]], fe, 6.5, { reto: true }).caixa(132, 179, 22, 8, 3, fe, { lw: 3 });
    k.traco([[74, 134], [46, 158]], fe, 6.5, { reto: true });
    // canhãozinho
    k.fumaca(40, 34, 10, '#e8e4dc').circ(18, 20, 6, '#2a2430', { lw: 2.5 }).veloz(24, 26, 10, 2);
    k.grupo({ x: 100, y: 66, rot: .5 }, () => {
      k.caixa(-46, -10, 56, 20, 7, '#3a3440').caixa(-50, -12, 10, 24, 3, '#f2c23a', { lw: 3 }).circ(12, 0, 6, '#3a3440', { lw: 3 });
    });
    k.blob([[84, 76], [92, 58], [112, 58], [120, 76]], fe, { lw: 3.2 });
    // espinhos da frente
    for (const t of [.1, .42, .74]) { const a = 30 + 30 * t, b = 76 + 62 * t; k.poli([[a + 4, b - 9], [a - 20, b - 6], [a + 8, b + 9]], '#dfe6ee', { lw: 3 }); }
    // caçamba com placas
    k.poli([[30, 76], [160, 76], [142, 138], [60, 138]], verde);
    k.caixa(46, 84, 46, 42, 2, cl, { lw: 3, rot: -.05 }).caixa(96, 88, 48, 40, 2, aco, { lw: 3, rot: .06 });
    for (const [a, b] of [[51, 90], [87, 88], [54, 121], [88, 120], [102, 92], [139, 96], [103, 123], [136, 124]]) reb(k, a, b);
    k.risco([[60, 100], [72, 112]], '#eef3f8', 3, { reto: true }).risco([[112, 104], [124, 100], [128, 110]], fe, 2.4);
    k.caixa(26, 70, 138, 10, 4, fe);
    for (let i = 0; i < 5; i++) k.poli([[122 + i * 8, 71], [126 + i * 8, 58], [130 + i * 8, 71]], '#dfe6ee', { lw: 2.5 });
    // roda com espinhos
    k.estrela(44, 160, 30, '#dfe6ee', 10, { lw: 3 });
    k.circ(44, 160, 22, '#2e2a36').circ(44, 160, 11, cl, { lw: 3 });
    reb(k, 44, 160, 3.4);
  },
});

// o arco se segura no meio; a vassoura-cajado, no meio do cabo
Arte.pegas({ 'Arco de Folhas': [110, 84], 'Cajado de Vassoura': [116, 93] });
})();
