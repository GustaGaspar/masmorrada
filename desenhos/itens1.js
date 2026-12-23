// Itens de vestir (cabeça, armadura, pés e acessórios pequenos)
(function () {
'use strict';
const MAD = '#c89a62', MAD2 = '#8a5a30', MAD3 = '#6a4222', BR = '#f6f1e0', OURO = '#f2c23a', OURO2 = '#c8901a', ACO = '#b4c0ca', ACO2 = '#7f8c98', PI = Math.PI;

// cabeça de madeira onde o chapéu fica apoiado (só fora do herói)
const cabeca = k => k.caixa(91, 168, 18, 16, 3, MAD2).oval(100, 185, 36, 6.5, MAD3).oval(100, 150, 47, 29, MAD);
// pé e pescoço do manequim de armadura
const manequim = (k, topo, pe) => k.oval(100, 185, 34, 6.5, MAD3).caixa(94, pe || 130, 12, 186 - (pe || 130), 3, MAD2).caixa(90, topo + 6, 20, 30, 5, MAD).circ(100, topo + 8, 11, MAD);
// tampinha de garrafa vista de cima
const tampa = (k, cx, cy, r, cor, esc) => {
  const p = []; for (let i = 0; i < 24; i++) { const a = i * PI / 12, d = i % 2 ? r * .84 : r; p.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]); }
  k.poli(p, esc, { lw: 2.2 }).circ(cx, cy, r * .62, cor, { lw: 1.6 }).arco(cx, cy, r * .36, PI * 1.1, PI * 1.6, '#ffffff', 1.6);
};
// costura tracejada
const pesp = (k, p, cor, larg) => { const x = k.x; x.save(); x.setLineDash([4, 3.5]); x.lineCap = 'butt'; x.lineJoin = 'round'; x.lineWidth = larg || 1.8; x.strokeStyle = cor; x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.stroke(); x.restore(); return k; };
const rebites = (k, lista, r) => { for (const p of lista) k.circ(p[0], p[1], r || 2.4, '#3a3038', { lw: 0 }).circ(p[0] - .7, p[1] - .7, (r || 2.4) * .4, '#e8eef4', { lw: 0 }); return k; };

Arte.desenhos({
  // cabeça de manequim com cara de bravo e bandana vermelha de pintas, pontas ao vento
  'Bandana do Valentão': k => {
    const ver = '#d8343a';
    k.oval(100, 185, 38, 6.5, MAD3).caixa(84, 150, 32, 34, 4, MAD2);
    k.blob([[146, 84], [166, 58], [194, 50], [186, 70], [166, 90]], ver).blob([[146, 92], [172, 96], [194, 120], [170, 114], [150, 102]], ver);
    k.risco([[160, 74], [178, 62]], '#8a1a22', 2).risco([[160, 100], [178, 108]], '#8a1a22', 2);
    k.blob([[52, 104], [60, 62], [100, 44], [140, 62], [148, 104], [138, 146], [100, 162], [62, 146]], MAD);
    k.risco([[62, 126], [68, 140], [80, 150]], MAD2, 2, { a: .6 }).risco([[136, 122], [132, 138]], MAD2, 2, { a: .6 });
    const b = [[50, 98], [56, 60], [100, 36], [144, 60], [150, 98], [100, 86]];
    k.blob(b, ver).dentro(b, () => k.bolinhas(44, 40, 110, 60, '#fffbe8', 17, 3.6));
    k.risco([[54, 92], [100, 80], [146, 92]], '#8a1a22', 2.2);
    k.circ(149, 90, 9, ver).risco([[145, 86], [152, 94]], '#8a1a22', 2);
    // cara de bravo
    k.olhos(100, 112, 18, 11, { brava: .75, pele: MAD, olhar: [0, .2] });
    k.sobr(81, 98, 26, .38, k.TINTA, 6).sobr(119, 98, 26, -.38, k.TINTA, 6);
    k.oval(100, 127, 7, 5.5, MAD2, { lw: 2.5 });
    k.boca(100, 139, 40, 10, 'dentes', { dentes: 5 });
    k.caixa(118, 126, 18, 8, 3, '#f0d8b8', { rot: -.5, lw: 2 }).risco([[70, 124], [78, 134]], MAD3, 2.5).risco([[70, 131], [77, 126]], MAD3, 2);
    k.fumaca(30, 60, 9, '#f0e8d8').fumaca(176, 140, 7, '#f0e8d8');
  },

  // coroa recortada em papelão, pintada a giz de cera, com tampinhas de joia e fita adesiva
  'Coroa de Papelão': k => {
    const pap = '#c8a06a', am = '#f6cf3a';
    if (!k.vestido) { cabeca(k); k.caixa(150, 176, 36, 9, 2, am, { rot: -.15, lw: 2.5 }).poli([[186, 173], [194, 176], [187, 181]], '#e8a020', { lw: 2 }); }
    const f = [[50, 150, 1], [50, 72, 1], [68, 104, 1], [84, 58, 1], [100, 100, 1], [116, 58, 1], [132, 104, 1], [150, 72, 1], [150, 150, 1]];
    k.blob(f, pap).dentro(f, () => {
      const z = []; for (let i = 0; i < 17; i++) z.push([54 + i * 5.8, i % 2 ? 76 + k.R() * 14 : 130 + k.R() * 6]);
      k.risco(z, am, 4.6, { reto: true, a: .95 }).risco([[80, 96], [84, 72], [88, 96]], am, 4, { reto: true }).risco([[112, 96], [116, 74], [120, 96]], am, 4, { reto: true });
      k.caixa(46, 138, 108, 14, 0, pap, { lw: 2.5 });
      for (let i = 0; i < 17; i++) k.risco([[54 + i * 6, 141], [54 + i * 6, 149]], '#9a7444', 1.6, { reto: true });
    });
    tampa(k, 70, 122, 9.5, '#e8483a', '#a82a22'); tampa(k, 100, 120, 11, '#3a8ae8', '#2a5aa8'); tampa(k, 130, 122, 9.5, '#4ab85a', '#2e8040');
    // remendos de fita
    k.caixa(102, 62, 30, 11, 1, '#f0e6c0', { rot: .5, a: .85, lw: 2 }).caixa(53, 84, 12, 34, 1, '#f0e6c0', { rot: -.08, a: .85, lw: 2 });
    k.risco([[114, 74], [120, 66], [116, 60]], '#6a4a22', 2);
    k.brilho(160, 56, 8).brilho(38, 96, 5);
  },

  // chapéu de mago azul, torto na ponta, com estrelas, lua, fivela e um remendo
  'Chapéu Pontudo': k => {
    const az = '#3f5cc4', az2 = '#2a3e8e', am = '#ffe27a';
    if (!k.vestido) cabeca(k);
    k.oval(100, 146, 70, 11, az2);
    const cone = [[54, 142, 1], [66, 102], [84, 60], [106, 32], [136, 12], [166, 20, 1], [146, 34], [128, 58], [138, 102], [146, 142, 1], [100, 151]];
    k.blob(cone, az).dentro(cone, () => {
      k.traco([[48, 124], [100, 135], [152, 124]], '#7a3aa0', 14, { lw: 2.5 });
      k.estrela(92, 64, 8, am, 5, { lw: 2 }).estrela(124, 82, 6, am, 5, { lw: 2 }).estrela(76, 108, 5, am, 5, { lw: 2 }).estrela(126, 112, 4, am, 5, { lw: 1.6 });
      k.circ(104, 94, 9, am, { lw: 2 }).circ(108, 91, 7.5, az, { lw: 0, chapado: true });
      k.risco([[120, 44], [132, 40], [138, 30]], az2, 2.5).risco([[114, 36], [124, 26]], az2, 2);
    });
    k.caixa(89, 124, 22, 19, 3, OURO, { lw: 3 }).caixa(95, 129, 10, 9, 1, '#7a3aa0', { lw: 2 });
    // remendo
    k.grupo({ x: 74, y: 84, rot: -.25 }, () => { k.caixa(-9, -8, 18, 16, 2, '#d8843a', { lw: 2.2 }); for (const [a, b] of [[-9, -4], [-9, 4], [9, -4], [9, 4]]) k.risco([[a - 3, b], [a + 3, b]], BR, 1.8, { reto: true }); k.risco([[-3, -11], [-3, -5]], BR, 1.8, { reto: true }).risco([[3, 5], [3, 11]], BR, 1.8, { reto: true }); });
    k.brilho(178, 44, 8).brilho(36, 112, 6);
  },

  // elmo de ferro com dois chifres grandes, rebites, protetor de nariz e um amassado
  'Elmo de Chifre': k => {
    const osso = '#f0e2c0';
    if (!k.vestido) cabeca(k);
    for (const s of [-1, 1]) {
      k.blob([[100 + s * 44, 124], [100 + s * 72, 116], [100 + s * 92, 78], [100 + s * 86, 30, 1], [100 + s * 68, 72], [100 + s * 42, 94]], osso);
      k.risco([[100 + s * 66, 96], [100 + s * 80, 104]], '#b8a070', 2.5).risco([[100 + s * 72, 78], [100 + s * 87, 82]], '#b8a070', 2.5).risco([[100 + s * 78, 58], [100 + s * 89, 60]], '#b8a070', 2);
    }
    k.blob([[52, 148, 1], [52, 104], [64, 78], [100, 66], [136, 78], [148, 104], [148, 148, 1]], ACO);
    for (const s of [-1, 1]) k.oval(100 + s * 49, 110, 9, 17, ACO2, { rot: s * .25 });
    k.caixa(93, 64, 14, 80, 3, ACO2).blob([[91, 148, 1], [109, 148, 1], [107, 162], [100, 167], [93, 162]], ACO2);
    k.caixa(46, 136, 108, 14, 5, ACO2);
    rebites(k, [[58, 143], [74, 143], [126, 143], [142, 143], [100, 143], [100, 76], [100, 96], [100, 116]]);
    k.risco([[64, 100], [70, 84], [82, 76]], '#f4f8fc', 5);
    // amassado
    k.risco([[116, 92], [124, 100], [122, 112], [130, 118]], ACO2, 3).risco([[124, 100], [134, 98]], ACO2, 2.5).estrela(128, 88, 6, '#ffe27a');
    k.brilho(166, 26, 7).brilho(26, 56, 5);
  },

  // peruca rosa cacheada enorme num suporte sorridente, com pente espetado e faíscas
  'Peruca Mágica': k => {
    const rosa = '#ff7ac0', rosa2 = '#c8408a';
    k.luz(100, 84, 96, '#d88aff', .4);
    k.oval(100, 185, 32, 6.5, MAD3).caixa(94, 150, 12, 34, 3, MAD2);
    k.blob([[30, 132], [22, 90], [42, 46], [100, 16], [158, 46], [178, 90], [170, 132], [150, 152], [100, 120], [50, 152]], rosa);
    const cacho = (cx, cy, r) => k.circ(cx, cy, r, rosa, { lw: 3 }).arco(cx, cy, r * .55, .6, 5.2, rosa2, 2.4).arco(cx - r * .3, cy - r * .35, r * .3, PI, PI * 1.6, '#ffd0ea', 2);
    for (const c of [[36, 134, 17], [28, 102, 18], [36, 68, 19], [58, 42, 20], [86, 27, 20], [114, 27, 20], [142, 42, 20], [164, 68, 19], [172, 102, 18], [164, 134, 17]]) cacho(c[0], c[1], c[2]);
    k.oval(100, 124, 28, 33, MAD);
    for (const c of [[52, 142, 14], [148, 142, 14], [58, 112, 15], [142, 112, 15], [68, 84, 16], [132, 84, 16], [90, 74, 16], [112, 76, 16], [100, 54, 17]]) cacho(c[0], c[1], c[2]);
    k.olhos(100, 124, 11, 6, { fechado: 'feliz' }).boca(100, 138, 16, 4, 'sorriso').circ(84, 134, 4, '#f08a8a', { lw: 0, a: .6 }).circ(116, 134, 4, '#f08a8a', { lw: 0, a: .6 });
    // pente
    k.grupo({ x: 152, y: 34, rot: .6 }, () => { for (let i = 0; i < 6; i++) k.caixa(-15 + i * 5.4, 2, 3, 16, 1, '#4ac8d0', { lw: 1.8 }); k.caixa(-18, -8, 36, 11, 3, '#4ac8d0', { lw: 2.5 }); });
    k.estrela(24, 36, 11, '#ffe27a').estrela(180, 152, 9, '#ffe27a').estrela(22, 156, 7, '#b8f0ff').raio(178, 112, 11).brilho(54, 16, 8).brilho(184, 76, 9).brilho(14, 76, 6).brilho(120, 100, 5);
  },

  // tiara prata e rosa com pedra em coração e pérolas nas pontas
  'Tiara de Princesa': k => {
    const prata = '#dde4ee', rosa = '#ff6aa4';
    if (!k.vestido) cabeca(k);
    const f = [[48, 150, 1], [53, 116, 1], [66, 130, 1], [76, 94, 1], [88, 120, 1], [100, 62, 1], [112, 120, 1], [124, 94, 1], [134, 130, 1], [147, 116, 1], [152, 150, 1], [100, 139]];
    k.blob(f, prata);
    k.risco([[58, 138], [100, 127], [142, 138]], '#9aa8ba', 2).risco([[76, 112], [76, 128]], '#9aa8ba', 2).risco([[124, 112], [124, 128]], '#9aa8ba', 2);
    k.traco([[50, 147], [100, 136], [150, 147]], '#ff9ac4', 5, { lw: 2.5 });
    for (const p of [[53, 114, 5], [76, 92, 5.5], [100, 60, 6.5], [124, 92, 5.5], [147, 114, 5]]) k.circ(p[0], p[1], p[2], '#fffbe8', { lw: 2.5 });
    k.coracao(100, 102, 14, rosa, { lw: 3 }).oval(94, 96, 3.5, 2.4, '#ffffff', { lw: 0, rot: -.5 });
    k.circ(70, 136, 4.5, rosa, { lw: 2 }).circ(130, 136, 4.5, rosa, { lw: 2 }).circ(86, 131, 3.5, '#8ad8ff', { lw: 2 }).circ(114, 131, 3.5, '#8ad8ff', { lw: 2 });
    k.brilho(134, 62, 11).brilho(62, 78, 8).brilho(168, 104, 6).brilho(34, 122, 5).coracao(164, 76, 5, '#ff9ac4', { lw: 1.8 });
  },

  // caixa de papelão de cabeça para baixo com buracos de braço, fita e escudo a giz
  'Armadura de Papelão': k => {
    const pap = '#c8a06a', pap2 = '#a47c48', fita = '#f0e6c0';
    k.poli([[58, 58], [142, 58], [150, 34], [50, 34]], pap2);
    manequim(k, 14, 150);
    for (const s of [-1, 1]) k.poli([[100 + s * 54, 58], [100 + s * 84, 44], [100 + s * 78, 30], [100 + s * 42, 46]], pap);
    k.caixa(46, 54, 108, 114, 3, pap);
    for (let i = 0; i < 17; i++) k.risco([[53 + i * 6, 161], [53 + i * 6, 167]], '#9a7444', 1.6, { reto: true });
    k.risco([[48, 159], [152, 159]], '#9a7444', 2, { reto: true });
    for (const s of [-1, 1]) k.oval(100 + s * 45, 88, 8, 17, '#2a1c10', { chapado: true, lw: 3 });
    k.caixa(92, 54, 16, 114, 0, fita, { a: .8, lw: 2 }).caixa(118, 140, 30, 11, 1, fita, { rot: -.3, a: .85, lw: 2 });
    // escudo a giz
    const giz = '#fffbe8';
    k.risco([[70, 86], [86, 90], [100, 84], [114, 90], [130, 86], [128, 116], [100, 144], [72, 116], [70, 86]], giz, 4, { t: .5 });
    k.risco([[100, 90], [101, 136]], giz, 3.5).risco([[76, 108], [124, 107]], giz, 3.5);
    k.risco([[80, 96], [92, 100]], '#ffd23a', 3).risco([[108, 120], [116, 114]], '#ffd23a', 3);
    // setas "este lado para cima" apontando para baixo
    for (const ax of [124, 138]) k.risco([[ax, 64], [ax, 80]], k.TINTA, 3, { reto: true }).risco([[ax - 5, 75], [ax, 81], [ax + 5, 75]], k.TINTA, 3, { reto: true });
    k.risco([[118, 62], [144, 62]], k.TINTA, 3, { reto: true });
    k.risco([[52, 130], [60, 136], [56, 146]], pap2, 2.5);
  },

  // colete de tampinhas de garrafa coloridas presas por arame, uma já caiu
  'Cota de Tampinhas': k => {
    const cores = [['#e8483a', '#a82a22'], ['#3a8ae8', '#2a5aa8'], ['#f6cf3a', '#b88a1a'], ['#4ab85a', '#2e8040'], ['#f6f1e0', '#a8a290']];
    manequim(k, 6, 150);
    k.blob([[60, 44], [100, 54], [140, 44], [136, 158], [64, 158]], MAD, { lw: 3 });
    const fil = [[40, [60, 140]], [60, [56, 77, 123, 144]], [80, [62, 81, 100, 119, 138]], [99, [62, 81, 100, 119, 138]], [118, [62, 81, 100, 119, 138]], [137, [62, 81, 100, 119, 138]], [156, [62, 81, 100, 119, 138]]];
    for (const [y, xs] of fil) if (xs.length > 4) k.risco([[xs[0], y], [xs[4], y]], '#5a626c', 2.5, { reto: true }); else if (xs.length > 2) k.risco([[xs[0], y], [xs[1], y]], '#5a626c', 2.5, { reto: true }).risco([[xs[2], y], [xs[3], y]], '#5a626c', 2.5, { reto: true });
    for (const cx of [62, 81, 100, 119, 138]) k.risco([[cx, 80], [cx, 156]], '#5a626c', 2.5, { reto: true });
    for (const s of [-1, 1]) k.risco([[100 + s * 40, 40], [100 + s * 44, 60], [100 + s * 38, 80]], '#5a626c', 2.5, { reto: true }).risco([[100 + s * 23, 60], [100 + s * 19, 80]], '#5a626c', 2.5, { reto: true });
    fil.forEach(([y, xs], j) => xs.forEach((cx, i) => {
      if (j === 5 && i === 3) { k.arco(cx, y, 5, 0, 7, '#5a626c', 2.5); return; }
      const c = cores[(i * 3 + j * 2 + (j > 3 ? 1 : 0)) % 5]; tampa(k, cx, y, 9.6, c[0], c[1]);
    }));
    // a que caiu
    tampa(k, 160, 176, 10, '#4ab85a', '#2e8040'); k.risco([[150, 160], [156, 152], [152, 146]], '#5a626c', 2.5);
    k.veloz(150, 126, 10, 2, 'rgba(255,255,255,.6)').brilho(40, 60, 7).brilho(164, 84, 6);
  },

  // peitoral dourado polido demais, com ombreiras, raios de brilho e o paninho de polir
  'Armadura Brilhante': k => {
    const ou2 = '#c8901a';
    k.luz(100, 100, 98, '#ffe27a', .7);
    for (let i = 0; i < 14; i++) { const a = i * PI / 7 + .2, c = Math.cos(a), s = Math.sin(a); k.risco([[100 + c * 74, 100 + s * 74], [100 + c * (i % 2 ? 94 : 86), 100 + s * (i % 2 ? 94 : 86)]], '#fff3b0', 3.5, { reto: true, a: .8 }); }
    manequim(k, 14, 150);
    const p = [[60, 62], [100, 56], [140, 62], [146, 108], [130, 158], [100, 168], [70, 158], [54, 108]];
    k.blob(p, OURO).dentro(p, () => {
      k.poli([[50, 120], [110, 50], [128, 50], [62, 140]], '#ffffff', { lw: 0, a: .45 }).poli([[76, 150], [146, 70], [152, 76], [84, 160]], '#ffffff', { lw: 0, a: .3 });
      k.risco([[60, 132], [100, 142], [140, 132]], ou2, 3).risco([[66, 148], [100, 157], [134, 148]], ou2, 3);
    });
    k.risco([[68, 100], [86, 110], [100, 102], [114, 110], [132, 100]], ou2, 3).risco([[100, 74], [100, 126]], ou2, 2.5, { reto: true });
    k.blob([[76, 58], [100, 50], [124, 58], [120, 70], [100, 76], [80, 70]], '#ffd95a', { lw: 3.5 });
    for (const s of [-1, 1]) {
      k.blob([[100 + s * 32, 58], [100 + s * 54, 40], [100 + s * 82, 54], [100 + s * 88, 84], [100 + s * 62, 94], [100 + s * 40, 82]], OURO);
      k.risco([[100 + s * 46, 80], [100 + s * 64, 72], [100 + s * 84, 76]], ou2, 2.5).risco([[100 + s * 50, 54], [100 + s * 62, 48]], '#ffffff', 4);
      rebites(k, [[100 + s * 46, 66]], 2.8);
    }
    // paninho de polir
    k.blob([[146, 184], [150, 166], [166, 160], [184, 164], [192, 180], [180, 188], [160, 190]], '#8ad0e8', { lw: 3 }).risco([[158, 170], [166, 182]], '#5aa0c0', 2).risco([[170, 166], [178, 180]], '#5aa0c0', 2);
    k.brilho(58, 36, 17, '#ffffff').brilho(150, 122, 13, '#ffffff').brilho(104, 88, 9, '#ffffff').brilho(30, 110, 8).brilho(170, 30, 9).brilho(76, 144, 6, '#ffffff');
  },

  // moletom vermelho de capuz com um "H" de herói no peito, cordões e bolso canguru
  'Moletom do Herói': k => {
    const ver = '#d8343a', ver2 = '#a82430';
    k.oval(100, 185, 34, 6.5, MAD3).caixa(94, 150, 12, 34, 3, MAD2);
    k.blob([[66, 72], [58, 36], [100, 14], [142, 36], [134, 72]], ver2);
    k.oval(100, 48, 26, 24, '#4a1016', { lw: 3.5 });
    for (const s of [-1, 1]) {
      k.traco([[100 + s * 36, 80], [100 + s * 58, 112], [100 + s * 68, 150]], ver, 26);
      k.caixa(100 + s * 68 - 16, 146, 32, 13, 5, ver2, { rot: s * -.22 });
    }
    const c = [[60, 68, 1], [84, 60], [100, 76], [116, 60], [140, 68, 1], [144, 160, 1], [56, 160, 1]];
    k.blob(c, ver);
    k.caixa(54, 152, 92, 14, 6, ver2);
    for (let i = 0; i < 11; i++) k.risco([[62 + i * 7.6, 155], [62 + i * 7.6, 163]], '#7a1820', 1.8, { reto: true });
    k.poli([[72, 150], [80, 122], [120, 122], [128, 150]], '#c02c34', { lw: 3 }).risco([[76, 146], [83, 126]], ver2, 2).risco([[124, 146], [117, 126]], ver2, 2);
    k.risco([[84, 62], [100, 78], [116, 62]], ver2, 3);
    // emblema
    for (const s of [-1, 1]) k.traco([[100 + s * 11, 68], [100 + s * 24, 84], [100 + s * 27, 100]], BR, 3, { lw: 2 }).caixa(100 + s * 27 - 2.5, 98, 5, 9, 2, ACO, { lw: 1.8 });
    k.estrela(100, 100, 23, OURO, 8, { lw: 3 }).circ(100, 100, 15, '#fffbe8', { lw: 2.5 }).txt('H', 100, 101, 23, ver, { lw: 0 });
    k.brilho(162, 40, 8).brilho(36, 60, 6);
  },

  // vestido rosa de festa com placas de aço rebitadas na saia e no corpete, laço na cintura
  'Vestido de Gala Blindado': k => {
    const rosa = '#f58abc', rosa2 = '#d2508e';
    manequim(k, 8, 170);
    for (const s of [-1, 1]) k.oval(100 + s * 33, 66, 17, 12, rosa, { rot: s * .5 }).risco([[100 + s * 36, 58], [100 + s * 44, 64]], '#ffd0e6', 2.5);
    const saia = [[80, 98, 1], [120, 98, 1], [150, 132], [168, 172, 1], [100, 182], [32, 172, 1], [50, 132]];
    k.blob(saia, rosa).dentro(saia, () => {
      for (const dx of [-46, -24, 24, 46]) k.risco([[100 + dx * .3, 100], [100 + dx * 1.2, 180]], rosa2, 2.5);
      for (let i = 0; i < 12; i++) k.circ(34 + i * 12, 182 - Math.abs(i - 5.5) * 1.6, 8, '#fff0f6', { lw: 2 });
      for (const i of [-1, 0, 1]) {
        const cx = 100 + i * 41, y = 124 - Math.abs(i) * 2;
        k.poli([[cx - 17, y], [cx + 17, y], [cx + 20, y + 34], [cx, y + 46], [cx - 20, y + 34]], ACO, { lw: 3 });
        k.risco([[cx - 11, y + 6], [cx - 13, y + 30]], '#f4f8fc', 3);
        rebites(k, [[cx - 12, y + 5], [cx + 12, y + 5], [cx - 14, y + 31], [cx + 14, y + 31]], 2.2);
      }
    });
    k.blob([[72, 50, 1], [90, 60], [100, 54], [110, 60], [128, 50, 1], [122, 100, 1], [78, 100, 1]], rosa2);
    k.blob([[84, 64], [100, 61], [116, 64], [114, 86], [100, 92], [86, 86]], ACO, { lw: 3 }).coracao(100, 77, 6, rosa, { lw: 2 });
    rebites(k, [[88, 67], [112, 67], [90, 85], [110, 85]], 1.9);
    // laço
    for (const s of [-1, 1]) k.blob([[100, 104], [100 + s * 26, 90], [100 + s * 30, 104], [100 + s * 26, 118]], '#c8347a', { lw: 3 });
    k.caixa(93, 97, 14, 14, 4, ACO, { lw: 2.5 }); rebites(k, [[100, 104]], 2.4);
    k.brilho(160, 44, 9).brilho(34, 104, 7).brilho(152, 108, 5);
  },

  // túnica branca num cabide, com faixas douradas, sol bordado, luz e uma auréola
  'Túnica Sagrada': k => {
    const dobra = '#d0c8ac';
    k.luz(100, 100, 98, '#fff0a0', .7);
    for (let i = 0; i < 12; i++) { const a = i * PI / 6 + .26, c = Math.cos(a), s = Math.sin(a); k.risco([[100 + c * 80, 104 + s * 80], [100 + c * 93, 104 + s * 93]], '#fff3b0', 3.5, { reto: true, a: .8 }); }
    k.arco(100, 24, 6, PI * .9, PI * 2.4, k.TINTA, 5).arco(100, 24, 6, PI * .9, PI * 2.4, ACO, 2.5);
    k.oval(100, 12, 26, 6, null, { lw: 8 }).oval(100, 12, 26, 6, null, { lw: 4, tinta: '#ffe14a' });
    for (const s of [-1, 1]) {
      k.poli([[100 + s * 30, 42], [100 + s * 84, 104], [100 + s * 68, 132], [100 + s * 30, 92]], BR);
      k.traco([[100 + s * 82, 101], [100 + s * 67, 129]], OURO, 8, { reto: true, lw: 2.5 }).risco([[100 + s * 44, 64], [100 + s * 62, 108]], dobra, 2);
    }
    const c = [[68, 40, 1], [88, 34], [100, 50], [112, 34], [132, 40, 1], [154, 182, 1], [46, 182, 1]];
    k.blob(c, BR).dentro(c, () => {
      k.caixa(40, 164, 120, 11, 0, OURO, { lw: 2.5 }).caixa(92, 112, 16, 54, 0, OURO, { lw: 2.5 });
      k.risco([[74, 70], [66, 160]], dobra, 2.5).risco([[126, 70], [134, 160]], dobra, 2.5).risco([[82, 120], [78, 160]], dobra, 2).risco([[118, 120], [122, 160]], dobra, 2);
    });
    k.traco([[86, 37], [100, 54], [114, 37]], OURO, 6, { lw: 2.5 });
    // sol bordado
    k.estrela(100, 92, 24, '#f0a020', 12, { lw: 2.5 }).circ(100, 92, 12, '#ffd95a', { lw: 2.5 });
    k.olhos(100, 90, 4.5, 2, { fechado: 'feliz' }).boca(100, 95, 8, 2, 'sorriso', { lw: 2 });
    k.brilho(34, 46, 10).brilho(168, 54, 8).brilho(160, 150, 6).brilho(28, 150, 6);
  },

  // colete de couro marrom surrado: remendos, costura aparente e um botão faltando
  'Colete de Couro Velho': k => {
    const co = '#8e5c34', co2 = '#5a3619', claro = '#d0a070';
    manequim(k, 2, 150);
    k.grupo({ x: -20, y: -29, s: 1.2 }, () => {
    k.blob([[62, 42, 1], [100, 50], [138, 42, 1], [140, 166, 1], [60, 166, 1]], co2);
    for (const fl of [false, true]) k.grupo({ x: fl ? 200 : 0, flip: fl }, () => {
      k.blob([[58, 42, 1], [84, 34, 1], [95, 86], [96, 166, 1], [74, 177], [52, 162, 1], [54, 108], [44, 78, 1]], co);
      pesp(k, [[80, 40], [90, 86], [91, 162], [74, 171], [57, 159], [59, 108], [50, 80], [61, 47]], claro);
    });
    // desgaste
    k.risco([[62, 62], [70, 70]], claro, 3, { a: .5 }).risco([[130, 132], [138, 142]], claro, 3, { a: .5 }).risco([[66, 150], [78, 158]], claro, 4, { a: .4 }).risco([[120, 58], [128, 52]], claro, 3, { a: .4 });
    // remendos
    k.grupo({ x: 72, y: 124, rot: -.12 }, () => { k.caixa(-13, -12, 26, 24, 2, '#c08a4c', { lw: 2.5 }); pesp(k, [[-9, -8], [9, -8], [9, 8], [-9, 8], [-9, -8]], co2, 1.6); });
    k.dentro({ caixa: [116, 66, 20, 18, 2] }, () => { k.x.fillStyle = '#b8483a'; k.x.fillRect(110, 60, 30, 30); k.listras(116, 66, 20, 18, '#7a2a22', 7, 2.5, 0).listras(116, 66, 20, 18, '#e8c0a0', 7, 1.6, PI / 2); }, { lw: 2.5 });
    for (const [a, b] of [[116, 70], [116, 80], [136, 70], [136, 80]]) k.risco([[a - 3, b], [a + 3, b]], BR, 1.8, { reto: true });
    // botões: o de baixo sumiu, ficou a linha
    for (const y of [104, 126]) k.circ(109, y, 5.5, '#e0b860', { lw: 2.5 }).circ(107.5, y, 1, k.TINTA, { lw: 0 }).circ(110.5, y, 1, k.TINTA, { lw: 0 });
    k.risco([[106, 145], [112, 151]], BR, 1.8).risco([[112, 145], [106, 151]], BR, 1.8).risco([[109, 148], [114, 156], [110, 164], [116, 170]], BR, 1.8);
    for (const y of [104, 126, 148]) k.risco([[88, y], [94, y]], co2, 2.5, { reto: true });
    k.circ(150, 180, 5.5, '#e0b860', { lw: 2.5 }).circ(148.5, 180, 1, k.TINTA, { lw: 0 }).circ(151.5, 180, 1, k.TINTA, { lw: 0 });
    k.fedor(162, 70, 20, '#b8b070');
    });
  },

  // par de chinelos de dedo azuis com asinhas, voando com linhas de velocidade
  'Chinelo Veloz': k => {
    const az = '#3a9ae8', az2 = '#2468b0', am = '#ffd23a';
    k.sombra(110, 187, 56, 6);
    const sola = [[-42, 0], [-36, -17], [-6, -21], [30, -18], [46, -4], [42, 13], [10, 19], [-26, 17]];
    const chinelo = (px, py, rot, s) => k.grupo({ x: px, y: py, rot, s }, () => {
      k.blob([[-28, -10], [-34, -34], [-62, -50], [-56, -32], [-72, -30], [-58, -17], [-68, -8], [-44, 2]], '#fffbe8', { lw: 3 });
      k.risco([[-36, -16], [-52, -34]], '#b8c8d8', 2).risco([[-40, -8], [-58, -20]], '#b8c8d8', 2);
      k.blob(sola.map(p => [p[0], p[1] + 7]), az2).blob(sola, az);
      k.dentro(sola, () => k.bolinhas(-44, -22, 92, 44, 'rgba(255,255,255,.28)', 9, 1.6), { lw: 0 });
      k.traco([[27, -2], [6, -15], [-14, -17]], am, 5, { lw: 2.5 }).traco([[27, -2], [8, 9], [-12, 15]], am, 5, { lw: 2.5 }).circ(27, -2, 4, am, { lw: 2.2 });
    });
    chinelo(116, 74, -.22, 1.22); chinelo(106, 146, -.12, 1.3);
    k.veloz(6, 84, 30, 3, '#fff8d0').veloz(4, 150, 26, 3, '#fff8d0');
    k.fumaca(22, 122, 8, '#e8e0d0').brilho(176, 36, 8).brilho(182, 116, 6);
  },

  // par de botas pesadas de bico de ferro e sola grossa, rachando o chão
  'Botas de Pisar Forte': k => {
    const couro = '#7a5236', couro2 = '#553622', sola = '#2e2622';
    // chão rachado
    k.oval(100, 186, 95, 9, '#3a2c24', { lw: 3 }).poli([[4, 188], [30, 176], [44, 190]], '#6a5a4c', { lw: 2.5 }).poli([[150, 190], [172, 175], [196, 188]], '#6a5a4c', { lw: 2.5 });
    k.risco([[100, 184], [74, 190], [50, 183], [26, 190], [8, 186]], k.TINTA, 3, { reto: true }).risco([[110, 186], [136, 191], [158, 184], [178, 190], [194, 185]], k.TINTA, 3, { reto: true }).risco([[50, 183], [42, 178]], k.TINTA, 2.5, { reto: true }).risco([[158, 184], [166, 178]], k.TINTA, 2.5, { reto: true });
    k.poli([[6, 180], [16, 168], [26, 180]], '#8a7a6a', { lw: 2.5, rot: 0 }).poli([[176, 178], [188, 164], [194, 180]], '#8a7a6a', { lw: 2.5 }).poli([[158, 160], [164, 152], [168, 161]], '#8a7a6a', { lw: 2 }).poli([[28, 156], [34, 149], [38, 158]], '#8a7a6a', { lw: 2 });
    const bota = (px, py, s, esc) => k.grupo({ x: px, y: py, s }, () => {
      for (let i = 0; i < 5; i++) k.caixa(-22 + i * 15.5, 4, 11, 8, 1.5, sola, { lw: 2.5 });
      k.caixa(-25, -6, 82, 13, 4, sola);
      k.blob([[-20, -80, 1], [15, -80, 1], [17, -40], [40, -29], [55, -10], [55, -5, 1], [-20, -5, 1]], esc ? couro2 : couro);
      k.blob([[27, -35, 1], [40, -29], [55, -10], [55, -5, 1], [25, -5, 1]], ACO, { lw: 3 }).risco([[34, -27], [44, -19]], '#f4f8fc', 3.5);
      rebites(k, [[30, -10], [38, -10], [46, -10]], 1.8);
      k.caixa(-23, -87, 41, 13, 5, esc ? '#3e2616' : couro2);
      for (let i = 0; i < 4; i++) k.risco([[3, -68 + i * 10], [16, -64 + i * 10]], BR, 2.6, { reto: true }).circ(3, -68 + i * 10, 1.8, OURO, { lw: 0 });
      pesp(k, [[-14, -72], [-14, -12], [20, -12]], '#d0a070', 1.6);
      k.caixa(-20, -12, 18, 7, 1, sola, { lw: 0, a: .35 });
    });
    bota(46, 165, 1.38, true); bota(104, 168.5, 1.45);
    k.estrela(182, 150, 9, '#ffe14a', 6).estrela(14, 152, 7, '#ffe14a', 6);
    k.fumaca(186, 132, 7, '#e8e0d0').fumaca(10, 136, 6, '#e8e0d0');
  },

  // par de pantufas verdes em forma de dragãozinho: olhos, dentinhos de feltro e crista
  'Pantufa de Dragão': k => {
    const ve = '#5cba4a', ve2 = '#3a8a34', lar = '#f08a2a';
    k.sombra(100, 186, 80, 6);
    const pant = (px, py, s) => k.grupo({ x: px, y: py, s }, () => {
      for (let i = 0; i < 3; i++) k.poli([[-48, -6 - i * 11], [-63, -13 - i * 11], [-49, -20 - i * 11]], lar, { lw: 2.5 });
      k.circ(40, -34, 11, ve).olho(40, -35, 8, { olhar: [.5, .3], lw: 2.5 });
      k.blob([[-50, 0, 1], [-53, -24], [-42, -41], [-12, -43], [10, -36], [34, -30], [54, -19], [57, -5], [47, 2, 1]], ve);
      k.blob([[4, -9, 1], [56, -8, 1], [52, 2], [8, 2]], '#e0ee96', { lw: 2.5 });
      for (let i = 0; i < 5; i++) k.poli([[13 + i * 8.4, -9], [17.2 + i * 8.4, 0], [21.4 + i * 8.4, -9]], '#fffbe8', { lw: 2 });
      k.risco([[57, -9], [30, -8], [6, -11], [-2, -16]], k.TINTA, 3);
      k.oval(-24, -41, 25, 9, '#ffd0dc', { lw: 3 }).oval(-24, -41, 17, 4.5, '#3a1a22', { lw: 2, chapado: true });
      k.circ(20, -39, 13, ve).olho(20, -40, 10, { olhar: [.5, .3], lw: 2.5 });
      k.circ(49, -20, 1.9, k.TINTA, { lw: 0 }).circ(43, -23, 1.6, k.TINTA, { lw: 0 });
      k.poli([[4, -48], [8, -60], [13, -47]], lar, { lw: 2.5 });
      k.oval(-26, -16, 7, 5, ve2, { lw: 0, a: .6 }).oval(-8, -24, 5, 3.5, ve2, { lw: 0, a: .6 }).oval(-34, -28, 4, 3, ve2, { lw: 0, a: .6 });
    });
    pant(92, 92, 1.12); pant(104, 174, 1.36);
    k.fumaca(184, 124, 7, '#e8e0d0').coracao(170, 50, 7, '#ff7a9a').zzz(14, 44, 13);
  },

  // botas com molas enormes na sola: uma comprimida embaixo, outra esticada lá em cima
  'Botas de Mola': k => {
    const cor = '#2aa392', punho = '#ffd23a';
    k.sombra(58, 187, 34, 5).sombra(140, 187, 26, 4);
    const mola = (px, y0, y1, n) => {
      const p = []; for (let i = 0; i <= n * 2; i++) p.push([px + (i === 0 || i === n * 2 ? 0 : i % 2 ? 17 : -17), y0 + (y1 - y0) * i / (n * 2)]);
      k.traco(p, ACO, 5, { reto: true }).caixa(px - 22, y1 - 3, 44, 7, 3, ACO2, { lw: 3 });
    };
    const bota = (px, py) => k.grupo({ x: px, y: py }, () => {
      k.caixa(-23, -8, 68, 11, 4, '#3a3038');
      k.blob([[-19, -62, 1], [12, -62, 1], [14, -30], [32, -24], [42, -10], [42, -6, 1], [-19, -6, 1]], cor);
      k.caixa(-22, -69, 37, 12, 5, punho).estrela(-3, -34, 9, punho, 5, { lw: 2 });
      k.risco([[20, -24], [30, -19]], '#a8f0e0', 3.5);
    });
    mola(56, 150, 181, 5); bota(45, 152);
    mola(140, 86, 181, 5); bota(129, 88);
    // boing
    k.arco(56, 166, 30, PI * .85, PI * 1.15, '#fff8d0', 3).arco(56, 166, 30, -PI * .15, PI * .15, '#fff8d0', 3).arco(56, 166, 38, PI * .9, PI * 1.1, '#fff8d0', 2.5).arco(56, 166, 38, -PI * .1, PI * .1, '#fff8d0', 2.5);
    for (const dx of [104, 114, 186]) k.risco([[dx, 60], [dx, 84]], '#fff8d0', 3, { reto: true });
    k.txt('BOING', 62, 52, 19, '#ffe14a', { rot: -.2 }).estrela(22, 100, 7, '#ffe14a').brilho(182, 26, 7);
  },

  // anel rosa com pedra em coração numa caixinha de veludo aberta, cheio de brilhos
  'Anel Bonitinho': k => {
    const vel = '#5a3a9e', vel2 = '#3e2676', cet = '#f8e6f0', rosa = '#ff86b8';
    k.luz(100, 80, 90, '#ff9ad0', .5);
    k.poli([[38, 132], [162, 132], [168, 34], [32, 34]], vel).poli([[47, 126], [153, 126], [158, 44], [42, 44]], cet, { lw: 2.5 });
    k.risco([[60, 52], [56, 120]], '#e0c4d4', 2).risco([[142, 52], [146, 120]], '#e0c4d4', 2);
    // anel
    k.circ(100, 104, 28, rosa).circ(100, 104, 18, cet, { lw: 3, chapado: true }).arco(100, 104, 23, PI * 1.05, PI * 1.4, '#ffffff', 3);
    k.poli([[88, 84], [112, 84], [108, 74], [92, 74]], OURO, { lw: 2.5 });
    k.coracao(100, 60, 19, '#ff3d7c', { lw: 3.5 }).oval(91, 52, 5, 3.2, '#ffffff', { lw: 0, rot: -.6 }).risco([[104, 70], [110, 62]], '#ffb0cc', 2.5);
    k.oval(100, 136, 58, 11, cet, { lw: 3 }).risco([[78, 133], [122, 133]], '#c8a0b8', 3, { reto: true });
    k.caixa(34, 136, 132, 48, 8, vel).caixa(34, 136, 132, 12, 5, vel2, { lw: 3 }).caixa(92, 140, 16, 12, 2, OURO, { lw: 2.5 });
    k.risco([[46, 156], [46, 174]], '#8a6ad0', 3);
    k.brilho(134, 40, 14, '#ffffff').brilho(64, 70, 9, '#ffffff').brilho(142, 96, 7).brilho(22, 60, 7).brilho(182, 70, 8);
    k.coracao(24, 104, 6, '#ff9ac4', { lw: 2 }).coracao(180, 120, 5, '#ff9ac4', { lw: 2 }).coracao(170, 20, 6, '#ff9ac4', { lw: 2 });
  },

  // capa roxa de capuz num cabide, dois olhos acesos na sombra do capuz e fumaça na barra
  'Capa da Sombra': k => {
    const rx = '#56328c', rx2 = '#2e1850', fum = '#3a2860';
    k.arco(100, 11, 5.5, PI * .9, PI * 2.4, k.TINTA, 5).arco(100, 11, 5.5, PI * .9, PI * 2.4, ACO, 2.5);
    k.traco([[52, 56], [100, 34], [148, 56]], MAD2, 6);
    k.fumaca(40, 172, 13, fum).fumaca(162, 172, 13, fum).fumaca(100, 178, 12, fum);
    const c = [[62, 50, 1], [138, 50, 1], [158, 110], [168, 170, 1], [134, 160], [100, 174], [66, 160], [32, 170, 1], [42, 110]];
    k.blob(c, rx).dentro(c, () => {
      k.blob([[95, 66], [105, 66], [116, 180], [84, 180]], '#160c24', { lw: 2.5, chapado: true });
      k.risco([[70, 76], [58, 160]], rx2, 3).risco([[130, 76], [142, 160]], rx2, 3).risco([[82, 100], [76, 162]], rx2, 2.5).risco([[118, 100], [124, 162]], rx2, 2.5);
    });
    k.blob([[62, 64], [62, 30], [100, 14], [138, 30], [138, 64], [100, 76]], rx);
    k.oval(100, 46, 26, 22, '#120a18', { chapado: true, lw: 3.5 });
    // olhos na sombra
    k.luz(100, 46, 26, '#ffe14a', .45);
    for (const s of [-1, 1]) k.oval(100 + s * 11, 46, 6.5, 3.6, '#ffe14a', { lw: 0, rot: s * .35, chapado: true }).circ(100 + s * 11, 46, 1.6, '#7a2a00', { lw: 0 });
    k.circ(100, 76, 6.5, OURO, { lw: 2.5 }).risco([[66, 40], [72, 30], [84, 22]], '#8a62c8', 3);
    k.fumaca(62, 178, 10, fum).fumaca(138, 178, 10, fum).fumaca(22, 160, 7, fum).fumaca(180, 158, 7, fum);
    k.brilho(168, 60, 6, '#c8a0ff').brilho(30, 84, 5, '#c8a0ff');
  },

  // trevo de quatro folhas num cordão, com uma ferradura pequena pendurada
  'Amuleto da Sorte': k => {
    const ve = '#4cb84a', ve2 = '#2e8434';
    k.luz(100, 100, 92, '#a0ff8a', .4);
    k.traco([[30, 6], [70, 30], [100, 44]], '#9a5a2e', 3.5, { lw: 2.5 }).traco([[170, 6], [130, 30], [100, 44]], '#9a5a2e', 3.5, { lw: 2.5 });
    k.circ(100, 45, 7, OURO, { lw: 2.5 }).circ(100, 45, 3, '#5a3a10', { lw: 0 });
    k.traco([[100, 100], [103, 136], [100, 150]], ve2, 5, { lw: 3 });
    // ferradura
    k.traco([[80, 186], [74, 162], [100, 148], [126, 162], [120, 186]], ACO, 10, { lw: 3.5 });
    rebites(k, [[78, 174], [84, 158], [100, 151], [116, 158], [122, 174]], 1.8);
    for (let i = 0; i < 4; i++) k.grupo({ x: 100, y: 98, rot: i * PI / 2 + PI / 4 }, () => { k.coracao(0, -29, 25, ve, { lw: 3.5 }); k.risco([[0, -10], [0, -38]], ve2, 2.5, { reto: true }); });
    k.circ(100, 98, 5, ve2, { lw: 2 }).risco([[70, 62], [64, 70]], '#c8ffb0', 4).risco([[124, 60], [134, 64]], '#c8ffb0', 4);
    k.brilho(162, 64, 11).brilho(34, 110, 8).brilho(160, 140, 6).brilho(44, 46, 5).estrela(172, 104, 6, '#ffe14a').estrela(26, 150, 5, '#ffe14a');
  },

  // par de joelheiras rosa com estrela dourada, brilhos e coraçõezinhos
  'Joelheiras do Carisma': k => {
    const rosa = '#ff86b8', rosa2 = '#d24a8c';
    k.luz(100, 110, 96, '#ffb0e0', .4).sombra(100, 186, 84, 6);
    const joel = (px, py, rot) => k.grupo({ x: px, y: py, rot, s: 1.16 }, () => {
      for (const y of [-32, 14]) { k.caixa(-42, y, 84, 18, 7, rosa2); for (let i = 0; i < 11; i++) k.risco([[-37.5 + i * 7.5, y + 4], [-37.5 + i * 7.5, y + 14]], '#a02c68', 1.6, { reto: true }); }
      const p = [[-26, -36], [0, -44], [26, -36], [31, 0], [24, 36], [0, 44], [-24, 36], [-31, 0]];
      k.blob(p, rosa);
      pesp(k, [[-21, -31], [0, -38], [21, -31], [25, 0], [19, 31], [0, 38], [-19, 31], [-25, 0], [-21, -31]], '#fff0f6', 1.6);
      k.estrela(0, 1, 20, OURO, 5, { lw: 3 }).risco([[-18, -24], [-23, -10]], '#ffffff', 4);
    });
    joel(56, 128, -.14); joel(144, 128, .14);
    k.coracao(100, 52, 12, '#ff4a88').coracao(40, 44, 7, '#ff9ac4', { lw: 2 }).coracao(160, 40, 8, '#ff9ac4', { lw: 2 }).coracao(100, 22, 5, '#ff9ac4', { lw: 1.8 });
    k.brilho(74, 30, 10).brilho(130, 64, 8).brilho(20, 78, 7).brilho(182, 76, 8).brilho(100, 100, 6).brilho(100, 164, 6);
  },
});
})();
