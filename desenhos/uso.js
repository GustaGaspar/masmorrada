// Cartas de uso único: poções, bombas e truques
(function () {
'use strict';
const PI = Math.PI, BR = '#f6f1e0', ROLHA = '#b07a42', OURO = '#f2c23a';

// floco de neve com contorno
const floco = (k, cx, cy, r, cor, lg) => {
  for (const [c, w] of [[k.TINTA, lg + 3], [cor, lg]]) for (let i = 0; i < 6; i++) {
    const a = i * PI / 3, ca = Math.cos(a), sa = Math.sin(a);
    k.risco([[cx, cy], [cx + ca * r, cy + sa * r]], c, w, { reto: true });
    for (const s of [-1, 1]) { const b = a + s * .8; k.risco([[cx + ca * r * .58, cy + sa * r * .58], [cx + ca * r * .58 + Math.cos(b) * r * .34, cy + sa * r * .58 + Math.sin(b) * r * .34]], c, w, { reto: true }); }
  }
};
// nuvem de bolas grudadas (um contorno só)
const fofo = (k, cs, cor, o) => {
  for (const c of cs) k.circ(c[0], c[1], c[2], cor, Object.assign({ lw: 7, chapado: true }, o));
  for (const c of cs) k.circ(c[0], c[1], c[2], cor, Object.assign({ chapado: true }, o, { lw: 0 }));
  for (const c of cs) k.circ(c[0] - c[2] * .2, c[1] - c[2] * .25, c[2] * .55, k.mix(cor, '#ffffff', .45), { lw: 0, a: .55 });
};
// aro (anel visto de frente ou deitado)
const aro = (k, cx, cy, rx, ry, e, cor, lw) => {
  const x = k.x, g = x.createLinearGradient(0, cy - ry, 0, cy + ry);
  g.addColorStop(0, k.mix(cor, '#ffffff', .4)); g.addColorStop(.5, cor); g.addColorStop(1, k.mix(cor, '#000000', .32));
  x.save(); x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.moveTo(cx + rx - e, cy); x.ellipse(cx, cy, Math.max(.5, rx - e), Math.max(.5, ry - e), 0, 0, 7);
  x.fillStyle = g; x.fill('evenodd'); x.lineWidth = lw || 3.5; x.strokeStyle = k.TINTA; x.stroke(); x.restore();
};
// patinho amarelo (uns 80 de largura em s = 1)
const pato = (k, px, py, s, flip) => k.grupo({ x: px, y: py, s, flip }, () => {
  const am = '#ffd83a';
  k.poli([[-20, 2], [-38, -10], [-24, 16]], am, { lw: 3 });
  k.oval(0, 10, 27, 19, am, { lw: 3.5 }).oval(-5, 12, 13, 9, '#f0b820', { lw: 2.5 });
  k.circ(19, -15, 16, am, { lw: 3.5 }).oval(38, -11, 11, 5.5, '#f08a2a', { lw: 2.8 });
  k.olho(22, -19, 6, { olhar: [.5, 0] });
});
// bolhas com brilho
const bolhas = (k, lista, cor) => { for (const b of lista) k.circ(b[0], b[1], b[2], cor, { lw: 2.2, a: .9 }).circ(b[0] - b[2] * .3, b[1] - b[2] * .3, b[2] * .28, '#ffffff', { lw: 0 }); };

Arte.desenhos({
  // frasco quadrado azul com cubos de gelo boiando, neve em cima e floco no rótulo
  'Poção Gelada': k => {
    const vid = '#cfeaf6', az = '#3f9fe6';
    k.luz(100, 116, 94, '#8ad8ff', .4);
    k.caixa(86, 16, 28, 26, 5, ROLHA).risco([[92, 24], [108, 24]], '#8a5a2a', 2, { reto: true });
    k.caixa(42, 64, 116, 120, 14, vid, { a: .55 });
    k.dentro({ caixa: [42, 64, 116, 120, 14] }, () => {
      k.blob([[30, 100], [60, 94], [90, 102], [124, 94], [170, 100], [170, 200], [30, 200]], az, { lw: 2.5 });
      k.blob([[30, 150], [70, 142], [110, 152], [170, 144], [170, 200], [30, 200]], '#2a78c8', { lw: 0, a: .7 });
      for (const [a, b, s, r] of [[52, 82, 30, .25], [88, 76, 30, -.15], [122, 84, 28, .4]]) {
        k.caixa(a, b, s, s, 5, '#eefaff', { rot: r, lw: 2.8 });
        k.risco([[a + 7, b + s - 8], [a + 7, b + 8], [a + s - 10, b + 7]], '#9ad0ee', 2.5);
      }
    });
    k.risco([[54, 112], [52, 140], [56, 168]], '#ffffff', 6, { a: .8 });
    // neve e pingentes de gelo
    k.blob([[40, 68], [46, 58], [100, 55], [154, 58], [160, 68], [156, 80], [148, 70], [141, 90], [134, 70], [118, 71], [112, 82], [105, 70], [64, 70], [57, 88], [50, 70], [45, 78]], '#ffffff', { lw: 3, t: .6 });
    k.caixa(84, 38, 32, 26, 4, vid, { a: .9 }).caixa(78, 36, 44, 10, 4, '#e8f6fa');
    k.caixa(70, 122, 60, 50, 6, BR, { lw: 2.8 }); floco(k, 100, 147, 19, '#2a8ad8', 3);
    floco(k, 172, 40, 12, '#e8f8ff', 2.2); floco(k, 24, 104, 9, '#e8f8ff', 2);
    k.brilho(32, 46, 9, '#e8f8ff').brilho(176, 112, 7, '#e8f8ff');
  },

  // granada cor-de-rosa com pino dourado, estourando purpurina e estrelas
  'Granada de Purpurina': k => {
    const rosa = '#f05a9e', esc = '#b8306e', cores = ['#ffe14a', '#5ad0f0', '#ff7ab8', '#a8f06a', '#ffffff', '#c88af8'];
    k.estrela(100, 116, 90, '#ff9ad0', 9, { lw: 3 }).estrela(100, 116, 70, '#fff6c8', 9, { lw: 0 });
    for (let i = 0; i < 20; i++) {
      const a = i * PI / 10 + k.R() * .2, d = i % 2 ? 62 + k.R() * 8 : 80 + k.R() * 10, gx = Math.max(11, Math.min(189, 100 + Math.cos(a) * d)), gy = Math.max(11, Math.min(189, 116 + Math.sin(a) * d)), c = cores[i % 6];
      if (i % 3 === 0) k.estrela(gx, gy, 8 + k.R() * 3, c, 5, { lw: 2.2 });
      else if (i % 3 === 1) k.poli([[gx, gy - 7], [gx + 5.5, gy], [gx, gy + 7], [gx - 5.5, gy]], c, { lw: 2 });
      else k.circ(gx, gy, 4.2, c, { lw: 2 });
    }
    // alavanca, tampa e corpo
    k.blob([[86, 54], [120, 50], [148, 70], [154, 108], [143, 110], [137, 80], [114, 64], [86, 64]], '#c8ccd6', { lw: 3.2 });
    k.caixa(80, 58, 40, 20, 5, '#8a8f9c');
    k.oval(100, 128, 45, 52, rosa);
    k.dentro({ oval: [100, 128, 45, 52] }, () => {
      for (const d of [-30, -10, 10, 30]) k.risco([[100 + d, 70], [100 + d * 1.5, 128], [100 + d, 186]], esc, 3.5);
      for (const yy of [100, 128, 156]) k.risco([[50, yy], [100, yy + 5], [150, yy]], esc, 3.5);
    });
    k.risco([[70, 102], [66, 122], [70, 140]], '#ffd0e8', 5, { a: .9 });
    k.estrela(104, 130, 19, '#ffe14a', 5, { lw: 3 });
    // pino
    k.risco([[62, 62], [82, 66]], k.TINTA, 6, { reto: true }).risco([[62, 62], [82, 66]], OURO, 2.6, { reto: true });
    aro(k, 50, 54, 15, 15, 5, OURO, 3);
    k.brilho(160, 44, 11).brilho(30, 150, 8);
  },

  // pimenta vermelha brava com pavio aceso de dinamite, chorando de tão ardida
  'Bomba de Pimenta': k => {
    const vm = '#e03028', vd = '#4a9a3a';
    k.luz(96, 40, 50, '#ffb02a', .5);
    k.fedor(30, 176, 30, '#ff9a3a').fedor(172, 96, 26, '#ff9a3a');
    // pavio e chama
    k.traco([[64, 60], [50, 42], [60, 26], [82, 32], [94, 40]], '#e0d0a8', 4, { lw: 3 });
    k.fogo(100, 30, 24);
    for (const [a, b] of [[122, 20], [128, 44], [80, 12]]) k.estrela(a, b, 5, '#ffe27a', 4, { lw: 1.8 });
    // corpo
    k.blob([[40, 86], [62, 64], [96, 62], [130, 82], [154, 120], [172, 156], [188, 180, 1], [150, 176], [104, 160], [62, 130]], vm);
    k.risco([[60, 82], [80, 74], [104, 80]], '#ff9a8a', 5.5, { a: .9 });
    k.blob([[44, 78], [50, 60], [62, 50], [74, 58], [92, 60], [84, 72], [70, 70], [60, 84]], vd, { lw: 3.5 });
    k.caixa(57, 44, 12, 16, 4, vd, { rot: -.35, lw: 3 });
    // cara
    k.grupo({ x: 100, y: 112, rot: .5 }, () => {
      k.olhos(0, 0, 15, 11, { brava: .75, pele: vm, olhar: [0, .2] });
      k.boca(0, 17, 34, 10, 'dentes', { dentes: 6 });
      k.gota(-28, 14, 8, '#8adcff').gota(31, 16, 7, '#8adcff');
    });
    k.gota(52, 156, 9, '#8adcff');
  },

  // frasco torto com líquido verde e roxo, um olho boiando e etiqueta de interrogação
  'Poção Esquisita': k => {
    const vid = '#dcecd8', vd = '#7ad03a', rx = '#9a4ae0';
    const forma = [[38, 172], [52, 134], [84, 102], [92, 66], [100, 40], [130, 36], [130, 64], [124, 98], [150, 130], [164, 172], [150, 185], [52, 185]];
    k.luz(100, 120, 90, '#a0e85a', .35);
    k.blob(forma, vid, { a: .55 });
    k.dentro(forma, () => {
      k.blob([[20, 122], [60, 114], [96, 124], [130, 114], [180, 122], [180, 200], [20, 200]], vd, { lw: 2.5 });
      k.blob([[96, 122], [112, 138], [100, 158], [124, 176], [140, 200], [180, 200], [180, 120], [130, 114]], rx, { lw: 0 });
      k.blob([[40, 200], [52, 170], [74, 162], [84, 180], [76, 200]], rx, { lw: 0, a: .8 });
      bolhas(k, [[66, 136, 6], [136, 150, 7], [118, 124, 5], [60, 174, 4]], '#d8f8a0');
    });
    // olho boiando
    k.circ(96, 148, 20, '#fffbe8', { lw: 3.2, chapado: true });
    k.risco([[80, 142], [86, 146]], '#e0604a', 1.6).risco([[82, 158], [88, 154]], '#e0604a', 1.6);
    k.circ(102, 146, 10.5, '#e8508a', { lw: 2.2 }).circ(103, 146, 5.5, k.TINTA, { lw: 0 }).circ(106, 142, 2.4, '#ffffff', { lw: 0 });
    k.risco([[62, 132], [54, 152], [52, 170]], '#ffffff', 5, { a: .75 });
    k.caixa(92, 30, 46, 10, 4, '#e8f6e8', { rot: -.08 });
    bolhas(k, [[112, 18, 8], [134, 12, 5], [94, 10, 4]], '#b8f07a');
    bolhas(k, [[150, 26, 6]], '#c89af8');
    // etiqueta amarrada no gargalo
    k.risco([[126, 76], [150, 84]], k.TINTA, 2.2);
    k.caixa(142, 74, 40, 46, 5, '#f6ecd0', { rot: .22, lw: 2.8 }).txt('?', 162, 98, 34, '#9a4ae0', { rot: .22 });
  },

  // pedra lascada e pontuda, com brilho na ponta e etiqueta de preço baratinha
  'Pedra Afiada': k => {
    const pd = '#8e98a6', cl = '#bcc6d2', es = '#5e6876';
    k.sombra(98, 184, 64);
    k.poli([[96, 12], [128, 64], [152, 126], [140, 182], [62, 184], [40, 138], [60, 76]], pd);
    k.dentro([[96, 12, 1], [128, 64, 1], [152, 126, 1], [140, 182, 1], [62, 184, 1], [40, 138, 1], [60, 76, 1]], () => {
      k.poli([[96, 12], [60, 76], [84, 96], [100, 60]], cl, { lw: 0, chapado: true });
      k.poli([[100, 60], [84, 96], [104, 150], [140, 182], [152, 126], [128, 64]], es, { lw: 0, a: .55, chapado: true });
      k.poli([[40, 138], [84, 96], [104, 150], [62, 184]], cl, { lw: 0, a: .45, chapado: true });
      k.risco([[96, 12], [100, 60], [84, 96], [104, 150], [140, 182]], k.TINTA, 2.4, { reto: true });
      k.risco([[60, 76], [84, 96], [40, 138]], k.TINTA, 2.2, { reto: true }).risco([[104, 150], [62, 184]], k.TINTA, 2.2, { reto: true });
      k.risco([[120, 92], [132, 112], [126, 128]], '#3e4856', 2, { reto: true });
    });
    // lascas no chão
    k.poli([[22, 186], [30, 170], [42, 186]], pd, { lw: 2.8 }).poli([[156, 186], [166, 174], [178, 186]], cl, { lw: 2.8 });
    // etiqueta de preço
    k.risco([[132, 76], [150, 60], [164, 66]], '#c8343a', 2.4);
    k.grupo({ x: 168, y: 92, rot: .18 }, () => {
      k.poli([[-22, -14], [0, -30], [22, -14], [22, 28], [-22, 28]], '#ffe27a', { lw: 3 });
      k.circ(0, -17, 3.6, '#3a2a1a', { lw: 0 }).txt('R$1', 0, 10, 19, '#c8343a', { lw: 0, fonte: 'sans' });
    });
    k.brilho(100, 18, 14).brilho(72, 50, 6);
  },

  // casca de banana no chão, riscos de escorregão e um pé voando para cima
  'Banana Escorregadia': k => {
    const am = '#ffd83a', cr = '#fff3b0', calca = '#4a6ab8', couro = '#8a4a2a';
    k.estrela(64, 110, 30, '#ffffff', 8, { lw: 2.8, a: .95 }).txt('!', 64, 111, 30, '#e83a3a', { lw: 0 });
    // o pé no ar
    k.grupo({ x: 132, y: 86, rot: -.75 }, () => {
      k.caixa(-15, -120, 30, 112, 6, calca);
      k.caixa(-18, -22, 36, 10, 4, '#f6f1e0', { lw: 3 });
      k.blob([[-17, -14], [17, -14], [19, 6], [46, 8], [58, 22], [56, 30], [-17, 30]], couro);
      k.caixa(-20, 26, 80, 10, 5, '#3a2a22', { lw: 3 });
      k.risco([[22, 10], [30, 18]], '#f6f1e0', 2.5).risco([[30, 9], [38, 17]], '#f6f1e0', 2.5);
    });
    // riscos do escorregão
    k.risco([[52, 164], [96, 142], [150, 138]], '#ffffff', 4, { a: .85 }).risco([[40, 150], [84, 128], [128, 124]], '#ffffff', 3, { a: .6 });
    k.veloz(150, 146, 34, 3, 'rgba(255,255,255,.8)');
    // casca
    k.sombra(86, 185, 62);
    k.blob([[92, 150], [58, 150], [26, 166], [10, 184], [44, 182], [84, 172]], am);
    k.blob([[98, 152], [134, 150], [164, 164], [180, 184], [146, 182], [104, 172]], am);
    k.blob([[80, 156], [74, 174], [96, 190, 1], [116, 174], [112, 156]], cr);
    k.risco([[96, 164], [96, 182]], '#e0c060', 2.2);
    k.blob([[80, 158], [84, 136], [96, 128], [108, 138], [110, 158]], am);
    k.caixa(90, 116, 12, 16, 3, '#8a6a2a', { rot: .15, lw: 3 });
    k.circ(40, 172, 2.4, '#8a6a2a', { lw: 0 }).circ(150, 170, 2.4, '#8a6a2a', { lw: 0 }).circ(92, 146, 2, '#8a6a2a', { lw: 0 });
  },

  // borrifador de água benta com sol dourado no rótulo, gotas que brilham e auréola
  'Spray de Água Benta': k => {
    const vid = '#cfeaf6', agua = '#6ac4f0';
    k.luz(112, 100, 96, '#fff0a0', .4);
    aro(k, 112, 22, 34, 10, 6, '#ffe27a', 3);
    // jato de gotas
    for (const [a, b, s] of [[40, 50, 9], [22, 74, 8], [46, 86, 7], [16, 44, 6], [30, 108, 6]]) k.gota(a, b, s, '#8adcff');
    k.brilho(28, 60, 8).brilho(48, 70, 5).brilho(12, 92, 6);
    k.risco([[60, 60], [50, 56]], '#ffffff', 3).risco([[60, 68], [50, 72]], '#ffffff', 3);
    // corpo
    k.caixa(70, 100, 84, 86, 16, vid, { a: .6 });
    k.dentro({ caixa: [70, 100, 84, 86, 16] }, () => {
      k.blob([[60, 122], [90, 116], [120, 124], [164, 118], [164, 200], [60, 200]], agua, { lw: 2.5 });
    });
    k.risco([[80, 116], [78, 150], [82, 172]], '#ffffff', 5, { a: .8 });
    k.caixa(86, 124, 54, 50, 6, BR, { lw: 2.8 });
    k.estrela(113, 149, 21, OURO, 10, { lw: 2.4 }).circ(113, 149, 10.5, '#ffe27a', { lw: 2.4 });
    // gatilho e bico
    k.blob([[92, 82], [80, 104], [68, 116], [76, 122], [92, 110], [102, 84]], '#e8503a', { lw: 3.2 });
    k.caixa(96, 80, 32, 22, 4, '#e8e4d8');
    k.caixa(60, 54, 20, 18, 4, OURO, { lw: 3.2 });
    k.blob([[76, 50], [136, 44], [148, 62], [140, 82], [88, 84], [76, 76]], '#f6f1e0');
    k.risco([[92, 56], [128, 52]], '#c8c0a8', 2.5);
  },

  // saquinho estourado numa nuvem enorme de fumaça, com olhos e pezinhos fugindo
  'Pó de Fumaça': k => {
    const fum = '#c4bcd2', bota = '#8a4a2a';
    for (const [a, b, c, d] of [[146, 150, 150, 170], [170, 146, 178, 160]]) k.traco([[a, b], [c, d]], '#4a6ab8', 9);
    fofo(k, [[100, 82, 50], [54, 98, 38], [148, 100, 38], [74, 50, 34], [126, 46, 36], [102, 128, 40], [48, 138, 26], [154, 136, 24]], fum);
    k.olhos(120, 88, 16, 11, { olhar: [.9, .3], triste: .5, pele: fum });
    // pezinhos correndo
    k.blob([[140, 170], [158, 168], [164, 178], [176, 180], [176, 187], [140, 187]], bota, { lw: 3.2 });
    k.grupo({ x: 180, y: 160, rot: -.5 }, () => k.blob([[-12, -8], [4, -10], [8, 0], [18, 2], [18, 9], [-12, 9]], bota, { lw: 3.2 }));
    k.veloz(112, 172, 22, 2, 'rgba(255,255,255,.85)');
    // saquinho rasgado
    k.blob([[26, 186], [22, 162], [34, 146, 1], [42, 156, 1], [52, 144, 1], [60, 156, 1], [70, 146, 1], [80, 164], [76, 186]], '#b8925a', { lw: 3.5 });
    k.caixa(42, 166, 16, 13, 2, '#8a6a3a', { lw: 2.2, rot: .1 });
    k.risco([[24, 160], [14, 152], [10, 162]], '#e8503a', 3);
    for (const [a, b] of [[40, 134], [58, 130], [70, 136], [50, 122]]) k.circ(a, b, 3.2, '#8a8298', { lw: 0 });
    k.estrela(24, 40, 6, '#fff3b0', 4, { lw: 1.8 }).estrela(180, 60, 5, '#fff3b0', 4, { lw: 1.8 });
  },

  // muro de tijolos brotando do chão, com cimento fresco escorrendo e colher de pedreiro
  'Muro Instantâneo': k => {
    const muro = [[28, 186, 1], [28, 72, 1], [72, 72, 1], [72, 50, 1], [146, 50, 1], [146, 86, 1], [172, 86, 1], [172, 186, 1]];
    // setas de "brotou"
    for (const vx of [14, 186]) { k.risco([[vx, 150], [vx, 108]], '#ffffff', 4, { reto: true, a: .85 }).risco([[vx - 7, 118], [vx, 106], [vx + 7, 118]], '#ffffff', 4, { reto: true, a: .85 }); }
    k.poli(muro, '#d8d2c4');
    k.dentro(muro, () => {
      for (let j = 0; j < 9; j++) for (let i = -1; i < 6; i++) {
        const bx = 28 + i * 30 + (j % 2) * 15, by = 51 + j * 15.2;
        k.caixa(bx + 1.5, by + 1.5, 27, 12.4, 2, k.mix('#c8553a', j % 3 === i % 2 ? '#e88a4a' : '#a8402c', k.R() * .6), { lw: 2 });
      }
    }, { t: 0 });
    // cimento fresco
    k.blob([[70, 50], [80, 42], [110, 44], [140, 42], [149, 50], [147, 62], [139, 56], [133, 74], [126, 56], [100, 56], [94, 68], [88, 56], [76, 58]], '#b4b8c0', { lw: 3, t: .7 });
    k.blob([[26, 72], [40, 65], [64, 66], [74, 73], [66, 80], [56, 78], [50, 92], [44, 78], [30, 80]], '#b4b8c0', { lw: 3, t: .7 });
    // colher de pedreiro
    k.grupo({ x: 122, y: 30, rot: -.28 }, () => {
      k.poli([[-40, 4], [6, -11], [6, 15]], '#cdd6de', { lw: 3.2 });
      k.blob([[-28, 2], [-14, -5], [-4, 1], [-12, 8]], '#b4b8c0', { lw: 2.2 });
      k.risco([[6, 2], [18, 2], [22, -6]], k.TINTA, 7).risco([[6, 2], [18, 2], [22, -6]], '#9aa6b4', 3);
      k.caixa(18, -16, 34, 13, 5, '#c8843a', { lw: 3.2 });
    });
    // terra rachada no pé do muro
    for (const [a, b, s] of [[22, 184, 12], [52, 187, 9], [150, 187, 10], [178, 184, 12], [100, 188, 8]]) k.poli([[a - s, 189], [a - s * .4, b - s * .8], [a + s * .5, b - s * .5], [a + s, 189]], '#7a5a3a', { lw: 2.8 });
  },

  // bule florido e sorridente, duas xícaras e vapor em forma de coração
  'Chá da Amizade': k => {
    const lou = '#fdf0e0', rosa = '#f07a9a', cha = '#c8843a';
    const flor = (fx, fy, r) => { for (let i = 0; i < 5; i++) k.circ(fx + Math.cos(i * 1.257) * r, fy + Math.sin(i * 1.257) * r, r * .72, rosa, { lw: 1.6 }); k.circ(fx, fy, r * .6, '#ffd83a', { lw: 1.6 }); };
    k.luz(100, 50, 70, '#ffb0c8', .45);
    k.risco([[98, 70], [90, 60], [100, 52]], '#ffffff', 4.5, { a: .85 });
    k.coracao(100, 30, 23, '#ffffff', { lw: 3 }).coracao(100, 30, 12, '#ffb0c8', { lw: 0 });
    // bico, alça e corpo
    k.blob([[62, 128], [38, 114], [28, 90], [14, 82], [24, 72], [42, 84], [54, 100], [68, 104]], lou);
    k.traco([[142, 100], [174, 98], [178, 132], [144, 142]], lou, 10);
    k.caixa(76, 158, 48, 10, 4, rosa, { lw: 3.5 });
    k.oval(100, 122, 48, 42, lou);
    k.dentro({ oval: [100, 122, 48, 42] }, () => { flor(66, 104, 7); flor(134, 104, 7); flor(72, 146, 6); flor(128, 146, 6); flor(100, 152, 5); });
    k.oval(100, 84, 29, 8, rosa, { lw: 3.5 }).circ(100, 73, 7.5, rosa, { lw: 3 });
    k.olhos(100, 114, 13, 8, { fechado: 'feliz' }).boca(100, 124, 18, 5, 'sorriso');
    k.circ(80, 124, 5, '#ffb0c0', { lw: 0, a: .8 }).circ(120, 124, 5, '#ffb0c0', { lw: 0, a: .8 });
    // xícaras
    for (const [cx, s] of [[36, -1], [164, 1]]) {
      k.oval(cx, 183, 30, 6, lou, { lw: 3 });
      k.arco(cx + s * 22, 164, 9, 0, 7, k.TINTA, 8).arco(cx + s * 22, 164, 9, 0, 7, lou, 3.5);
      k.blob([[cx - 22, 150, 1], [cx + 22, 150, 1], [cx + 16, 174], [cx, 181], [cx - 16, 174]], lou, { lw: 3.5 });
      k.oval(cx, 150, 22, 5.5, cha, { lw: 3 });
      k.coracao(cx, 166, 6, rosa, { lw: 1.8 });
      k.risco([[cx, 140], [cx - 4, 132], [cx + 3, 124]], '#ffffff', 3, { a: .7 });
    }
  },

  // lâmpada dourada soltando fumaça roxa que vira um geniozinho de braços cruzados
  'Lâmpada do Gênio': k => {
    const gen = '#8a4ad8', cl = '#b88af4', cab = '#2a1a3a';
    k.luz(84, 60, 76, '#b07af8', .45);
    // lâmpada
    k.traco([[150, 152], [180, 146], [182, 170], [152, 172]], OURO, 7);
    k.poli([[94, 176], [134, 176], [142, 187], [86, 187]], '#d89a1e', { lw: 3.5 });
    k.blob([[22, 126], [30, 122], [52, 140], [86, 146], [124, 142], [152, 152], [158, 166], [138, 178], [94, 180], [60, 172], [34, 152]], OURO);
    k.risco([[60, 156], [92, 164], [130, 160]], '#b07a0e', 2.8).circ(100, 160, 5.5, '#e8503a', { lw: 2.2 });
    k.oval(114, 143, 22, 7, '#d89a1e', { lw: 3 }).circ(114, 134, 5.5, OURO, { lw: 2.8 });
    // rabo de fumaça
    k.blob([[22, 126], [16, 102], [38, 90], [54, 64], [118, 64], [110, 96], [76, 114], [48, 110], [34, 126]], gen);
    k.risco([[30, 108], [48, 100], [60, 84]], cl, 3);
    // tronco, cabeça e braços cruzados
    k.blob([[56, 72], [54, 44], [86, 38], [118, 44], [116, 72], [86, 80]], cl);
    k.caixa(58, 68, 56, 9, 4, OURO, { lw: 2.8 });
    k.circ(69, 32, 3.4, OURO, { lw: 2 }).circ(103, 32, 3.4, OURO, { lw: 2 });
    k.traco([[86, 14], [92, 6], [100, 9]], cab, 4, { lw: 2 });
    k.circ(86, 28, 16, cl, { lw: 3.5 });
    k.olhos(86, 26, 7, 5, { brava: .6, pele: cl, olhar: [.4, .3] });
    k.boca(86, 35, 11, 3, 'sorriso', { lw: 2.5 }).poli([[82, 42], [90, 42], [86, 53]], cab, { lw: 2 });
    k.traco([[58, 50], [80, 62], [106, 57]], cl, 9, { lw: 3 }).traco([[114, 50], [94, 62], [70, 57]], cl, 9, { lw: 3 });
    k.caixa(54, 45, 10, 9, 3, OURO, { lw: 2.2, rot: .5 }).caixa(108, 45, 10, 9, 3, OURO, { lw: 2.2, rot: -.5 });
    k.fumaca(150, 96, 10, cl).fumaca(136, 44, 7, cl);
    k.brilho(166, 60, 11).brilho(150, 24, 7).brilho(176, 122, 8).estrela(128, 112, 6, '#fff3b0', 4, { lw: 1.8 });
  },

  // frasco roxo de bico fino, rolha pulando e um pato amarelo saindo da fumaça
  'Poção de Virar Pato': k => {
    const vid = '#e0d4f0', rx = '#8a4ad8', fum = '#d8b8f8';
    const fr = [[52, 78, 1], [84, 78, 1], [84, 110], [122, 172], [110, 186], [26, 186], [14, 172], [52, 110]];
    k.luz(134, 60, 70, '#c89af8', .45);
    fofo(k, [[78, 62, 14], [98, 50, 18], [128, 66, 30], [160, 78, 22]], fum, { lw: 6 });
    pato(k, 134, 46, 1.05);
    fofo(k, [[108, 82, 15], [136, 88, 17], [164, 86, 14]], fum, { lw: 6 });
    k.txt('QUAC!', 150, 118, 17, '#ffe27a', { rot: -.1 });
    // frasco
    k.blob(fr, vid, { a: .55 });
    k.dentro(fr, () => {
      k.blob([[0, 134], [40, 126], [70, 136], [100, 126], [140, 134], [140, 200], [0, 200]], rx, { lw: 2.5 });
      k.blob([[0, 168], [50, 160], [90, 170], [140, 162], [140, 200], [0, 200]], '#6a2ab8', { lw: 0, a: .7 });
      bolhas(k, [[40, 146, 5], [96, 150, 6], [64, 116, 4], [70, 96, 3]], '#e8c8ff');
    });
    k.caixa(46, 72, 44, 10, 4, '#efe6f8');
    k.risco([[36, 150], [30, 166]], '#ffffff', 5, { a: .8 });
    k.caixa(46, 140, 48, 36, 5, '#f6ecd0', { lw: 2.8 }); pato(k, 68, 162, .42);
    k.caixa(18, 36, 20, 17, 4, ROLHA, { rot: -.5 }).veloz(40, 54, 12, 2, 'rgba(255,255,255,.8)');
    k.brilho(180, 30, 9).brilho(96, 20, 7);
  },

  // espelho de moldura dourada e dois heroizinhos iguais batendo as mãos
  'Espelho Clonador': k => {
    const vid = '#a8dcf0', pele = '#f0c4a0';
    k.luz(100, 84, 96, '#a8e0ff', .35);
    k.poli([[72, 168], [128, 168], [146, 187], [54, 187]], '#b8862a');
    k.oval(100, 88, 64, 80, OURO);
    k.oval(100, 88, 51, 67, vid, { lw: 3.5 });
    k.dentro({ oval: [100, 88, 51, 67] }, () => k.listras(40, 10, 120, 150, 'rgba(255,255,255,.4)', 46, 13, -.7), { lw: 3.5 });
    k.circ(100, 12, 7, '#e8503a', { lw: 3 }).circ(38, 88, 5, '#fff3b0', { lw: 2.5 }).circ(162, 88, 5, '#fff3b0', { lw: 2.5 });
    k.txt('x2', 100, 48, 30, '#ffe27a');
    const heroi = (hx, flip) => k.grupo({ x: hx, y: 186, s: 1.45, flip }, () => {
      k.blob([[-10, -40], [-22, -12], [-4, -18]], '#c8343a', { lw: 3 });
      for (const lx of [-10, 2]) k.caixa(lx, -14, 9, 14, 3, '#6a3a1e', { lw: 3 });
      k.blob([[-13, -15], [-12, -40], [12, -40], [13, -15]], '#3a8ae8', { lw: 3.5 });
      k.caixa(-13, -24, 26, 5, 2, '#6a3a1e', { lw: 2 }).caixa(-3, -25, 6, 7, 1, OURO, { lw: 1.6 });
      k.braco(-10, -36, -18, -22, '#3a8ae8', 7, -3, pele).braco(10, -36, 27, -58, '#3a8ae8', 7, 3, pele);
      k.circ(0, -54, 16, pele, { lw: 3.5 });
      k.blob([[-16, -56], [-13, -71], [3, -74], [16, -65], [15, -56], [4, -63], [-8, -61]], '#8a4a1e', { lw: 3 });
      k.olhos(3, -53, 6.5, 5.2, { olhar: [.5, 0], lw: 2.2 }).boca(4, -44, 10, 4, 'sorriso', { lw: 2.5 });
    });
    heroi(60, false); heroi(140, true);
    k.estrela(100, 100, 13, '#fff3b0', 8, { lw: 2.2 });
    k.brilho(30, 30, 9).brilho(172, 34, 7);
  },

  // anel dourado com pedra e uma estrela cadente dando a volta nele
  'Anel do Desejo': k => {
    const rot = -.35, pt = a => { const c = Math.cos(a) * 88, s = Math.sin(a) * 32; return [100 + c * Math.cos(rot) - s * Math.sin(rot), 122 + c * Math.sin(rot) + s * Math.cos(rot)]; };
    const rastro = frente => { for (let i = 0; i < 44; i++) { const t = i / 44, a = -1.5 * PI + t * 1.8 * PI; if ((Math.sin(a) > 0) !== frente) continue; k.risco([pt(a), pt(a + .16)], '#ffe27a', 1.5 + t * 8, { reto: true, a: .2 + t * .8 }); } };
    k.luz(100, 120, 96, '#ffe27a', .4);
    rastro(false);
    aro(k, 100, 124, 52, 54, 14, OURO, 4);
    k.arco(100, 124, 45, PI * 1.08, PI * 1.42, '#fff6c8', 4);
    // pedra
    k.caixa(82, 62, 36, 13, 4, '#d89a1e', { lw: 3.2 });
    k.poli([[78, 50], [90, 34], [110, 34], [122, 50], [100, 70]], '#5ad0f0', { lw: 3.5 });
    k.risco([[78, 50], [122, 50]], k.TINTA, 2, { reto: true }).risco([[90, 34], [96, 50], [100, 70], [104, 50], [110, 34]], k.TINTA, 2, { reto: true });
    k.risco([[86, 46], [92, 38]], '#ffffff', 3);
    rastro(true);
    const e = pt(.3 * PI); k.estrela(e[0], e[1], 17, '#fff3b0', 5, { lw: 3 });
    k.brilho(36, 60, 11).brilho(166, 52, 9).brilho(40, 170, 7).brilho(100, 122, 9, '#fff3b0');
    k.estrela(160, 176, 6, '#ffe27a', 4, { lw: 1.8 }).estrela(22, 112, 5, '#ffe27a', 4, { lw: 1.8 });
  },

  // dado com seis em todas as faces; duas pintas viraram olhos e uma dá piscadela
  'Dado Viciado': k => {
    const br = '#f6f1e0', pt = '#c8343a';
    k.sombra(100, 186, 70);
    k.txt('6', 30, 40, 30, '#ffe27a', { rot: -.25 }).txt('6', 180, 168, 22, '#ffe27a', { rot: .2 });
    k.grupo({ x: 96, y: 112, rot: -.07 }, () => {
      k.poli([[-62, -34], [-26, -72], [80, -72], [46, -34]], '#fffdf2');
      k.poli([[46, -34], [80, -72], [80, 30], [46, 72]], '#cfc6ac');
      k.caixa(-64, -36, 110, 110, 14, br);
      for (const a of [.2, .5, .8]) for (const b of [.3, .7]) {
        k.oval(-62 + 108 * a + 36 * b, -34 - 38 * b, 7, 3.8, pt, { lw: 1.6 });
        k.oval(46 + 34 * b, -34 - 38 * b + 106 * a, 3.8, 7, pt, { lw: 1.6 });
      }
      for (const px of [-36, 18]) for (const py of [22, 50]) k.circ(px, py, 9, pt, { lw: 2.2 });
      k.olho(-36, -8, 13, { olhar: [.6, .2] });
      k.arco(18, -4, 10, PI * 1.12, PI * 1.88, k.TINTA, 5);
      k.sobr(-36, -27, 20, -.2).sobr(18, -22, 18, .25);
      k.boca(-9, 30, 26, 7, 'sorriso');
      k.estrela(42, -14, 7, '#ffe27a', 4, { lw: 1.8 });
    });
    k.brilho(168, 30, 10).brilho(24, 150, 7);
  },

  // mão puxando uma seta "+1" do bolso de outra pessoa; no bolso fica o bilhete "devolvo"
  'Pegar Emprestado um Nível': k => {
    const jeans = '#4a6ab8', esc = '#3a5598', pele = '#f0c4a0', vd = '#4ac85a', x = k.x;
    k.caixa(62, 96, 130, 92, 18, jeans);
    k.caixa(62, 96, 130, 14, 5, '#6a3a1e', { lw: 3.5 });
    k.risco([[86, 36], [86, 14]], '#ffffff', 3.5, { reto: true, a: .8 }).risco([[160, 40], [160, 20]], '#ffffff', 3.5, { reto: true, a: .8 });
    // a seta do nível
    k.poli([[124, 8], [172, 58], [146, 58], [146, 150], [102, 150], [102, 58], [76, 58]], vd);
    k.txt('+1', 124, 46, 27, '#ffffff');
    // frente do bolso com costura
    const bolso = [[78, 124, 1], [170, 124, 1], [170, 170], [124, 188], [78, 170]];
    k.blob(bolso, esc);
    x.save(); x.setLineDash([5, 4]); k.risco([[85, 131], [163, 131], [163, 166], [124, 180], [85, 166], [85, 131]], OURO, 2, { reto: true }); x.restore();
    k.circ(84, 122, 3.4, '#d8dce4', { lw: 2 }).circ(164, 122, 3.4, '#d8dce4', { lw: 2 });
    k.caixa(93, 137, 62, 26, 3, '#fffbe8', { rot: -.08, lw: 2.6 }).txt('devolvo', 124, 150, 13.5, '#3a4a8a', { lw: 0, rot: -.08, fonte: 'sans' });
    k.circ(124, 136, 3.6, '#e83a3a', { lw: 2 });
    // mão do espertinho
    k.veloz(6, 40, 20, 3, 'rgba(255,255,255,.7)').braco(18, 60, 96, 92, '#7a3aa8', 22, -8, pele);
    k.caixa(66, 70, 12, 30, 4, '#f6f1e0', { rot: -.35, lw: 3 });
    for (let i = 0; i < 3; i++) k.oval(112, 82 + i * 9, 10, 4.8, pele, { lw: 2.5 });
  },

  // baú entreaberto atrás de uma moita, com brilho dourado escapando e uma pá fincada
  'Baú Escondido': k => {
    const mad = '#9a5a2a', vd = '#3a9a48';
    k.luz(100, 96, 84, '#ffd84a', .65);
    // pá
    k.caixa(170, 46, 8, 110, 3, '#b8843a', { lw: 3 }).caixa(161, 36, 26, 12, 5, '#b8843a', { lw: 3 });
    k.blob([[158, 150, 1], [190, 150, 1], [188, 174], [174, 188], [160, 174]], '#b4c0ca', { lw: 3.5 });
    k.blob([[142, 189], [152, 174], [174, 170], [192, 178], [197, 189]], '#7a5a3a', { lw: 3 });
    // baú
    for (const [a, b] of [[24, 70], [100, 50], [176, 70]]) k.risco([[100 + (a - 100) * .55, 96 + (b - 96) * .3], [a, b]], '#ffe27a', 4, { reto: true, a: .8 });
    k.poli([[46, 114], [154, 114], [156, 90], [44, 90]], '#ffe27a', { lw: 3 });
    k.moeda(70, 106, 9).moeda(94, 102, 10).moeda(120, 105, 9).moeda(140, 108, 7);
    k.caixa(44, 112, 112, 74, 6, mad);
    for (const bx of [58, 130]) k.caixa(bx, 112, 12, 74, 2, OURO, { lw: 2.8 });
    k.caixa(89, 116, 22, 26, 4, OURO, { lw: 3 }).circ(100, 126, 3.6, k.TINTA, { lw: 0 }).risco([[100, 126], [100, 135]], k.TINTA, 3, { reto: true });
    k.grupo({ x: 100, y: 90, rot: -.1 }, () => {
      k.blob([[-60, 0, 1], [-60, -22], [-38, -42], [38, -42], [60, -22], [60, 0, 1]], mad);
      for (const bx of [-46, 34]) k.caixa(bx, -40, 12, 40, 2, OURO, { lw: 2.8 });
      k.caixa(-63, -7, 126, 11, 3, OURO, { lw: 3.2 });
    });
    // moita na frente
    fofo(k, [[34, 154, 25], [66, 150, 21], [88, 168, 18], [24, 171, 15], [56, 170, 17]], vd);
    for (const [a, b] of [[32, 148], [62, 166], [86, 170], [22, 172], [54, 144]]) k.arco(a, b, 7, PI * 1.1, PI * 1.9, '#1e6a30', 2.6);
    for (const [a, b] of [[44, 168], [74, 156], [24, 160]]) k.circ(a, b, 4, '#e83a4a', { lw: 2 });
    k.brilho(128, 50, 11).brilho(60, 64, 8).brilho(150, 98, 7);
  },

  // torta de chantilly com cereja voando direto para uma cara assustada
  'Torta na Cara': k => {
    const pele = '#f0c4a0', creme = '#fffbe8';
    // a cara que vai levar
    k.oval(166, 106, 29, 42, pele);
    k.blob([[138, 92], [142, 66], [166, 56], [192, 68], [195, 94], [184, 78], [160, 76], [146, 82]], '#6a3a1e', { lw: 3.5 });
    k.olhos(164, 98, 12, 10, { olhar: [-.8, 0], pupila: 'ponto' }).sobr(152, 82, 14, -.4).sobr(177, 82, 14, .2);
    k.boca(164, 128, 22, 24, 'grito');
    k.gota(190, 54, 7, '#8adcff');
    // torta voando
    k.veloz(4, 84, 30, 5, 'rgba(255,255,255,.8)');
    for (const [a, b, r] of [[30, 60, 6], [20, 150, 7], [44, 170, 5], [56, 44, 4], [112, 172, 6], [104, 36, 5]]) k.circ(a, b, r, creme, { lw: 2.5 });
    k.grupo({ x: 70, y: 110, rot: 1.2 }, () => {
      k.poli([[-52, 12], [52, 12], [40, 38], [-40, 38]], '#b4c0ca', { chapado: true });
      k.oval(0, 11, 58, 12, '#e0a85a', { chapado: true });
      k.blob([[-48, 8], [-52, -10], [-34, -22], [-24, -40], [-4, -32], [8, -54], [24, -34], [40, -24], [52, -10], [48, 8]], creme, { chapado: true });
      k.risco([[-30, -8], [-18, -20], [-4, -12]], '#d8d0b8', 3).risco([[10, -30], [20, -18], [34, -10]], '#d8d0b8', 3);
      k.risco([[10, -60], [16, -72], [26, -74]], k.TINTA, 3);
      k.circ(8, -58, 11, '#e02838', { lw: 3, chapado: true }).circ(5, -62, 3, '#ffffff', { lw: 0, a: .8 });
    });
  },

  // frasco verde bojudo com caveira de nariz tampado no rótulo, nuvem de fedor e mosca
  'Bomba de Fedor': k => {
    const vid = '#cfe8b8', vd = '#6aa82a', osso = '#fffbe8', x = k.x;
    const fr = [[86, 64, 1], [114, 64, 1], [114, 98], [150, 126], [158, 162], [140, 186], [60, 186], [42, 162], [50, 126], [86, 98]];
    k.luz(100, 60, 72, '#b8e04a', .4);
    fofo(k, [[100, 36, 20], [74, 44, 15], [128, 42, 16], [112, 22, 13]], '#c8dc5a', { lw: 6 });
    k.fedor(30, 124, 30, '#b8d84a').fedor(170, 150, 28, '#b8d84a');
    k.blob(fr, vid, { a: .6 });
    k.dentro(fr, () => {
      k.blob([[30, 112], [70, 104], [100, 114], [130, 104], [170, 112], [170, 200], [30, 200]], vd, { lw: 2.5 });
      k.blob([[30, 160], [80, 150], [120, 162], [170, 152], [170, 200], [30, 200]], '#4a8a1e', { lw: 0, a: .7 });
      bolhas(k, [[100, 96, 4], [96, 78, 3], [58, 118, 5], [144, 120, 5]], '#e0f8a0');
    });
    k.caixa(80, 58, 40, 10, 4, '#e0f0d0');
    k.risco([[58, 130], [52, 152], [56, 170]], '#ffffff', 5, { a: .75 });
    // rótulo: caveira com pregador no nariz
    k.caixa(66, 120, 68, 60, 6, '#f6ecd0', { lw: 2.8 });
    k.caixa(89, 156, 22, 16, 4, osso, { lw: 2.6 }).circ(100, 146, 19, osso, { lw: 2.8, chapado: true });
    k.risco([[96, 164], [96, 171]], k.TINTA, 1.8, { reto: true }).risco([[104, 164], [104, 171]], k.TINTA, 1.8, { reto: true });
    k.risco([[84, 138], [93, 143], [84, 148]], k.TINTA, 3, { reto: true }).risco([[116, 138], [107, 143], [116, 148]], k.TINTA, 3, { reto: true });
    k.caixa(95, 144, 10, 20, 2, '#e8503a', { lw: 2.2 }).risco([[100, 146], [100, 160]], k.TINTA, 1.6, { reto: true });
    // mosca
    x.save(); x.setLineDash([3, 6]); k.risco([[136, 66], [156, 86], [176, 72], [166, 52]], '#f6f1e0', 2.2); x.restore();
    k.grupo({ x: 162, y: 44, rot: -.3 }, () => {
      k.oval(-5, -8, 8, 5, '#e8f4ff', { rot: .6, lw: 2, a: .9 }).oval(6, -8, 8, 5, '#e8f4ff', { rot: -.6, lw: 2, a: .9 });
      k.oval(0, 0, 9, 6.5, '#3a3038', { lw: 2.5 }).circ(8, -2, 3, '#e83a3a', { lw: 1.5 }).circ(6, 3, 2.6, '#e83a3a', { lw: 1.5 });
    });
  },

  // panela no fogo, borbulhando e transbordando, com colher de pau e vapor
  'Sopa Fervendo': k => {
    const pan = '#6a7a8c', sopa = '#f08a2a';
    k.luz(100, 172, 70, '#ff7a1a', .5);
    k.caixa(46, 178, 108, 9, 4, '#6a3a1e', { lw: 3 });
    k.fogo(62, 174, 24).fogo(100, 176, 28).fogo(138, 174, 24);
    for (const [a, b] of [[56, 74], [96, 64], [146, 70]]) k.risco([[a, b], [a - 8, b - 16], [a + 4, b - 30], [a - 4, b - 46]], '#ffffff', 5, { a: .7 });
    for (const s of [-1, 1]) k.traco([[100 + s * 56, 114], [100 + s * 80, 114], [100 + s * 80, 132], [100 + s * 54, 132]], '#3a3038', 7);
    k.blob([[40, 100, 1], [160, 100, 1], [156, 150], [140, 170], [60, 170], [44, 150]], pan);
    k.risco([[54, 120], [55, 144], [64, 158]], '#a8b6c6', 5, { a: .85 });
    // sopa escorrendo
    k.blob([[36, 98], [38, 124], [45, 136], [52, 124], [54, 110], [70, 112], [76, 132], [83, 144], [90, 130], [92, 112], [124, 112], [130, 126], [137, 114], [160, 108], [164, 98]], sopa, { lw: 3.5, t: .7 });
    k.oval(100, 98, 64, 14, sopa);
    k.traco([[126, 96], [160, 26]], '#c8843a', 8, { reto: true }).circ(161, 23, 6.5, '#c8843a', { lw: 3 });
    k.circ(84, 96, 5, '#4ac85a', { lw: 2 }).caixa(100, 98, 12, 7, 2, '#e8503a', { lw: 2, rot: .3 }).circ(146, 98, 4, '#4ac85a', { lw: 2 });
    bolhas(k, [[70, 90, 11], [112, 86, 14], [142, 90, 8], [52, 96, 6]], '#ffb85a');
    k.gota(28, 74, 8, sopa).gota(176, 84, 7, sopa).gota(118, 60, 6, sopa);
  },

  // garrafinha âmbar com um leão bravo no rótulo, rolha, fita vermelha e brilhos
  'Licor de Coragem': k => {
    const vid = '#e09a3a', juba = '#d8601e', cara = '#f8c85a';
    k.luz(100, 110, 92, '#ffb84a', .4);
    k.caixa(88, 12, 24, 24, 5, ROLHA).risco([[93, 20], [107, 20]], '#8a5a2a', 2, { reto: true });
    k.caixa(86, 32, 28, 52, 5, vid, { a: .9 });
    k.caixa(80, 30, 40, 10, 4, '#f0c070');
    k.caixa(48, 76, 104, 110, 28, vid, { a: .85 });
    k.dentro({ caixa: [48, 76, 104, 110, 28] }, () => k.blob([[30, 96], [70, 90], [100, 98], [130, 90], [170, 96], [170, 200], [30, 200]], '#a8501a', { lw: 2.5, a: .85 }));
    k.risco([[60, 100], [58, 140], [62, 166]], '#ffe0a0', 5, { a: .85 });
    // fita no gargalo
    k.poli([[92, 64], [84, 90], [94, 84], [100, 94], [104, 64]], '#c8343a', { lw: 2.6 });
    k.caixa(83, 54, 34, 11, 3, '#e8443a', { lw: 2.8 });
    // rótulo com leão
    k.caixa(60, 100, 80, 76, 8, '#f6ecd0', { lw: 2.8 });
    k.estrela(100, 138, 36, juba, 14, { lw: 2.8 }).circ(100, 138, 27, juba, { lw: 0 });
    k.circ(83, 121, 6.5, cara, { lw: 2.4 }).circ(117, 121, 6.5, cara, { lw: 2.4 });
    k.circ(100, 139, 20, cara, { lw: 2.8 });
    k.olhos(100, 133, 8.5, 5, { brava: .8, pele: cara, olhar: [0, .2] });
    k.boca(100, 147, 17, 9, 'aberta', { presas: true, lw: 2.4 });
    k.poli([[95, 140], [105, 140], [100, 146]], '#3a2a1a', { lw: 1.5 });
    k.brilho(162, 56, 12).brilho(36, 90, 9).brilho(168, 150, 7);
  },

  // apito prateado com cordão, na frente de um cartão amarelo e um vermelho
  'Apito do Juiz': k => {
    const pr = '#c4ccd6', esc = '#8a94a2';
    k.caixa(30, 14, 60, 88, 7, '#ffd83a', { rot: -.22 }).risco([[36, 36], [50, 26]], '#fff3b0', 4);
    k.caixa(108, 10, 60, 88, 7, '#e8343a', { rot: .18 }).risco([[126, 22], [140, 20]], '#ff9a9a', 4);
    // cordão
    k.traco([[36, 144], [14, 154], [14, 178], [50, 184], [100, 180], [150, 184]], '#3a6ad8', 5);
    aro(k, 38, 140, 12, 12, 4.5, esc, 3);
    // apito
    k.caixa(92, 98, 94, 32, 6, pr, { chapado: true });
    k.circ(84, 138, 40, pr, { chapado: true });
    k.caixa(96, 101.5, 44, 25, 0, pr, { lw: 0, chapado: true });
    k.risco([[100, 104], [180, 104]], '#eef2f6', 4, { reto: true }).arco(84, 138, 33, PI * 1.05, PI * 1.45, '#eef2f6', 4.5);
    k.arco(84, 138, 33, PI * .15, PI * .6, esc, 4).risco([[130, 126], [182, 126]], esc, 3, { reto: true });
    k.caixa(124, 96, 32, 11, 3, '#2a2430', { lw: 3, chapado: true });
    k.circ(84, 138, 20, '#3a4250', { lw: 3, chapado: true }).circ(90, 144, 9.5, '#f0b84a', { lw: 2.5 });
    // som do apito
    for (const [a, b, c, d] of [[128, 86, 122, 70], [140, 84, 140, 66], [152, 86, 158, 70]]) k.risco([[a, b], [c, d]], k.TINTA, 6.5, { reto: true }).risco([[a, b], [c, d]], '#ffffff', 3.2, { reto: true });
  },

  // rojão listrado com pavio soltando faísca, debaixo de um varal de bandeirinhas
  'Rojão de Festa Junina': k => {
    const cores = ['#e8343a', '#ffd83a', '#3a8ae8', '#4ac85a', '#f07ab8'];
    const fogos = (fx, fy, r, c) => { for (let i = 0; i < 8; i++) { const a = i * PI / 4 + .3; k.risco([[fx + Math.cos(a) * r * .4, fy + Math.sin(a) * r * .4], [fx + Math.cos(a) * r, fy + Math.sin(a) * r]], c, 3.5, { reto: true }); } };
    k.luz(92, 176, 46, '#ffd23a', .6);
    fogos(164, 130, 22, '#ff9ad0'); fogos(34, 112, 18, '#8adcff');
    // bandeirinhas
    const vy = t => 46 - 30 * (2 * t - 1) * (2 * t - 1);
    k.risco([0, .25, .5, .75, 1].map(t => [6 + 188 * t, vy(t)]), k.TINTA, 2.6);
    for (let i = 0; i < 7; i++) { const t = (i + .5) / 7, bx = 6 + 188 * t, by = vy(t); k.poli([[bx - 11, by], [bx + 11, by], [bx + 11, by + 26], [bx, by + 17], [bx - 11, by + 26]], cores[i % 5], { lw: 2.6 }); }
    // rojão
    k.grupo({ x: 106, y: 112, rot: .45 }, () => {
      k.caixa(-3.5, 30, 7, 50, 2, '#c8a060', { lw: 2.6 });
      k.traco([[10, 34], [24, 46], [18, 62]], '#e0d0a8', 3.5, { lw: 2.5 });
      k.caixa(-20, -44, 40, 82, 6, '#ffd83a');
      k.dentro({ caixa: [-20, -44, 40, 82, 6] }, () => k.listras(-20, -44, 40, 82, '#e8343a', 18, 9, .6));
      k.caixa(-22, -8, 44, 12, 3, '#3a8ae8', { lw: 2.8 });
      k.poli([[-26, -42], [0, -86], [26, -42]], '#3a8ae8');
      k.estrela(0, -58, 9, '#ffe27a', 5, { lw: 2 });
    });
    // faísca do pavio
    k.estrela(94, 176, 15, '#ffe27a', 8, { lw: 2.6 }).estrela(94, 176, 7, '#ffffff', 8, { lw: 0 });
    for (const [a, b] of [[72, 166], [112, 186], [76, 188], [116, 164]]) k.estrela(a, b, 4.5, '#ffd23a', 4, { lw: 1.6 });
  },

  // varinha com um sapo sentado na ponta, faíscas verdes e um patinho aparecendo
  'Varinha de Sapo': k => {
    const vd = '#5ab83a', cl = '#d0f09a', esc = '#3a8a2a';
    k.luz(96, 70, 74, '#a0f06a', .4);
    k.traco([[22, 180], [86, 100]], '#6a3a1e', 9, { reto: true });
    k.caixa(24, 160, 16, 9, 2, OURO, { rot: -.9, lw: 2.6 });
    // sapo
    k.oval(64, 104, 17, 11, esc, { rot: -.3 }).oval(130, 104, 17, 11, esc, { rot: .3 });
    k.oval(97, 92, 34, 26, vd).oval(97, 100, 21, 15, cl, { lw: 0 });
    k.circ(74, 40, 16, vd).circ(122, 40, 16, vd);
    k.oval(98, 62, 42, 28, vd);
    k.circ(74, 41, 11.5, vd, { lw: 0 }).circ(122, 41, 11.5, vd, { lw: 0 });
    k.olho(74, 40, 11, { olhar: [.6, .5] }).olho(122, 40, 11, { olhar: [.6, .5] });
    k.boca(98, 66, 54, 9, 'sorriso').circ(92, 58, 1.8, k.TINTA, { lw: 0 }).circ(104, 58, 1.8, k.TINTA, { lw: 0 });
    k.circ(66, 70, 5, '#f09ab0', { lw: 0, a: .7 }).circ(130, 70, 5, '#f09ab0', { lw: 0, a: .7 });
    k.oval(82, 114, 10, 6.5, vd, { lw: 3 }).oval(108, 116, 10, 6.5, vd, { lw: 3 });
    // faíscas e patinho
    k.risco([[140, 60], [168, 76], [172, 108]], '#a8f06a', 3.5, { a: .8 });
    k.estrela(146, 58, 8, '#a8f06a', 4, { lw: 2 }).estrela(172, 86, 10, '#d8ff8a', 4, { lw: 2 }).estrela(164, 116, 7, '#a8f06a', 4, { lw: 2 }).estrela(28, 60, 6, '#a8f06a', 4, { lw: 1.8 });
    fofo(k, [[122, 176, 10], [146, 179, 9], [170, 176, 10]], '#f0f0f4', { lw: 5 });
    pato(k, 146, 152, .82);
    k.brilho(184, 140, 7).brilho(112, 142, 6);
  },

  // pé de coelho branco e peludo num chaveiro, com trevo de quatro folhas e brilho
  'Pé de Coelho': k => {
    const pelo = '#fbf6ea', sb = '#cfc4b0', pra = '#c4ccd6', vd = '#3aa84a';
    k.luz(100, 110, 92, '#fff3b0', .4);
    // trevo pendurado na argola
    k.risco([[98, 30], [130, 50], [146, 84]], k.TINTA, 2.4);
    k.grupo({ x: 150, y: 104 }, () => {
      k.risco([[0, 0], [6, 22], [16, 34]], k.TINTA, 6.5).risco([[0, 0], [6, 22], [16, 34]], vd, 3);
      for (let i = 0; i < 4; i++) k.grupo({ rot: i * PI / 2 + .3 }, () => k.coracao(0, -15, 12, vd, { lw: 2.8 }));
    });
    k.risco([[72, 34], [52, 48], [44, 62]], k.TINTA, 2.4).circ(40, 76, 17, '#f6ecd0', { lw: 3 }).ic('rabbit', 40, 76, 23, '#8a6a4a');
    aro(k, 84, 24, 18, 18, 5, pra, 3);
    aro(k, 86, 46, 5.5, 9, 3, pra, 2.5); aro(k, 88, 59, 5.5, 9, 3, pra, 2.5);
    // pé
    k.grupo({ x: 98, y: 120, rot: .08 }, () => {
      k.blob([[-20, -36], [-24, -8], [-30, 18], [-50, 28], [-56, 46], [-48, 62], [-30, 66], [4, 64], [14, 70, 1], [20, 58], [32, 54, 1], [28, 42], [36, 30, 1], [29, 22], [34, 4, 1], [26, -4], [28, -20, 1], [20, -36]], pelo, { t: .8 });
      for (const [a, b] of [[-52, 30], [-62, 44], [-54, 58]]) k.oval(a, b, 12, 8.5, pelo, { lw: 3.2 });
      for (const [a, b] of [[-64, 28], [-75, 44], [-66, 60]]) k.poli([[a, b - 2.5], [a - 7, b], [a, b + 2.5]], '#8a7a6a', { lw: 1.8 });
      for (const [a, b] of [[-8, -12], [10, 6], [-10, 24], [12, 38], [-30, 42], [-6, 50]]) k.risco([[a - 5, b - 3], [a, b + 3], [a + 5, b - 3]], sb, 2.2, { reto: true });
      k.poli([[-20, -30], [-12, -22], [-4, -30], [4, -22], [12, -30], [20, -22], [20, -36], [-20, -36]], pelo, { lw: 0, chapado: true });
      k.caixa(-24, -58, 48, 26, 6, OURO).risco([[-16, -50], [-16, -40]], '#fff3b0', 3.5);
    });
    k.brilho(24, 116, 9).brilho(160, 40, 10).brilho(150, 170, 9);
  },

  // amuleto azul de olho grego pendurado, com um raio de maldição batendo e voltando
  'Olho Grego': k => {
    const az = '#1e4ab8', rx = '#b04af0';
    k.luz(110, 112, 92, '#5a9af8', .4);
    k.traco([[110, 6], [110, 58]], '#c8343a', 4, { reto: true, lw: 2.5 });
    for (const d of [-9, 0, 9]) k.traco([[110 + d * .6, 164], [110 + d * 1.5, 185]], '#c8343a', 4, { reto: true, lw: 2.5 });
    k.circ(110, 46, 8, OURO, { lw: 3 }).circ(110, 170, 6, OURO, { lw: 2.8 });
    k.circ(110, 112, 54, az).circ(110, 112, 39, '#f6f1e0', { lw: 3 }).circ(110, 112, 26, '#4ab0f0', { lw: 3 }).circ(110, 112, 12.5, '#14101c', { lw: 0 }).circ(115, 106, 4.5, '#ffffff', { lw: 0 });
    k.arco(110, 112, 47, PI * 1.08, PI * 1.4, '#6a8ae8', 4.5);
    // maldição ricocheteando
    k.traco([[8, 18], [34, 42], [22, 50], [56, 78]], rx, 7, { reto: true });
    k.traco([[52, 88], [24, 100], [34, 112], [12, 132]], rx, 4.5, { reto: true, lw: 2.5 });
    k.poli([[4, 142], [8, 124], [22, 134]], rx, { lw: 2.5 });
    k.estrela(58, 82, 18, '#fff3b0', 8, { lw: 2.8 }).estrela(58, 82, 8, '#ffffff', 8, { lw: 0 });
    k.brilho(176, 60, 10).brilho(182, 150, 7);
  },

  // mapa desenrolado com trilha pontilhada até o X vermelho, bússola e moedas
  'Mapa do Tesouro': k => {
    const pap = '#f0dca8', esc = '#c8a868', x = k.x;
    k.grupo({ x: 100, y: 88, rot: -.07 }, () => {
      const folha = [[-78, -62], [0, -56], [78, -62], [74, 0], [78, 62], [0, 56], [-78, 62], [-74, 0]];
      k.blob(folha, pap);
      k.dentro(folha, () => {
        for (const [a, b] of [[-50, -40], [-10, 44], [52, 40], [20, -44]]) k.risco([[a - 8, b], [a - 4, b - 4], [a, b], [a + 4, b - 4], [a + 8, b]], '#5a9ad8', 2.4);
        k.poli([[-62, -6], [-46, -34], [-36, -18], [-26, -30], [-12, -6]], '#b08a5a', { lw: 2.4 });
        k.risco([[46, -8], [50, -30]], '#6a3a1e', 4).blob([[50, -30], [34, -34], [44, -42], [52, -38], [60, -46], [68, -36], [58, -32]], '#4aa84a', { lw: 2.2 });
        x.save(); x.setLineDash([6, 7]); k.risco([[-58, 36], [-34, 12], [-12, 30], [4, 6], [22, 2]], '#6a3a1e', 3.4); x.restore();
        k.circ(-58, 36, 5, '#3a8ae8', { lw: 2.2 });
      });
      for (const [a, b] of [[20, -10], [20, 14]]) k.risco([[a, b], [44, b > 0 ? -10 : 14]], k.TINTA, 10, { reto: true });
      for (const [a, b] of [[20, -10], [20, 14]]) k.risco([[a, b], [44, b > 0 ? -10 : 14]], '#e8343a', 5.5, { reto: true });
      for (const rx of [-92, 74]) { k.caixa(rx, -70, 18, 140, 9, esc); k.risco([[rx + 6, -58], [rx + 6, 56]], '#e8d0a0', 3, { reto: true }); }
    });
    // bússola
    aro(k, 150, 116, 7, 7, 3, OURO, 2.5);
    k.circ(150, 152, 32, OURO).circ(150, 152, 24, '#fffbe8', { lw: 3 });
    k.poli([[150, 132], [157, 152], [143, 152]], '#e8343a', { lw: 2.2 }).poli([[150, 172], [157, 152], [143, 152]], '#4a6ab8', { lw: 2.2 }).circ(150, 152, 3.5, OURO, { lw: 2 });
    k.moeda(34, 172, 11).moeda(58, 180, 8);
    k.brilho(176, 122, 8);
  },
});
})();
