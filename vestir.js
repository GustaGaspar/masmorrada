// Herói pintado vestindo o que equipou: cada peça se molda ao corpo medido (medidas.js) e a figura pronta fica guardada
const Vestir = (() => {
  // cabeça de cada corpo: cabelo na linha do chapéu (esq, dir), altura dessa linha, rosto (esq, dir), queixo, base do pescoço (x em pontos, alturas em %)
  const ROSTO = {
    'barbaro-humano-m': [-36, 23, 92.5, -30, 18, 79, 80], 'barbaro-elfo-m': [-30, 20, 93, -24, 18, 81.5, 80], 'barbaro-anao-m': [-36, 36, 92.5, -34, 34, 78, 78], 'barbaro-gnomo-m': [-45, 40, 87.5, -30, 30, 72, 71],
    'barbaro-humano-f': [-38, 22, 90.5, -32, 16, 80, 78], 'barbaro-elfo-f': [-29, 22, 93, -24, 18, 82, 80], 'barbaro-anao-f': [-36, 35, 88, -34, 34, 73, 72], 'barbaro-gnomo-f': [-50, 46, 87.5, -30, 28, 73.5, 72],
    'feiticeiro-humano-m': [-28, 30, 92, -25, 27, 78, 79], 'feiticeiro-elfo-m': [-26, 26, 92.5, -22, 24, 80.5, 80], 'feiticeiro-anao-m': [-34, 36, 91.5, -34, 34, 78, 78], 'feiticeiro-gnomo-m': [-44, 45, 86.5, -30, 30, 71, 70],
    'feiticeiro-humano-f': [-30, 31, 90, -22, 26, 78.5, 77], 'feiticeiro-elfo-f': [-25, 28, 92.5, -21, 24, 80.5, 79], 'feiticeiro-anao-f': [-40, 42, 84, -34, 38, 68.5, 67], 'feiticeiro-gnomo-f': [-46, 46, 86.5, -30, 30, 71.5, 70],
    'ladino-humano-m': [-42, 34, 89.5, -26, 30, 72.5, 73], 'ladino-elfo-m': [-36, 24, 92, -24, 22, 76.5, 77], 'ladino-anao-m': [-38, 38, 90.5, -36, 36, 76, 78], 'ladino-gnomo-m': [-50, 46, 85.5, -26, 36, 69.5, 69],
    'ladino-humano-f': [-36, 34, 89.5, -28, 30, 75, 75], 'ladino-elfo-f': [-40, 22, 91.5, -26, 22, 79, 78], 'ladino-anao-f': [-44, 36, 86.5, -38, 34, 68.5, 70], 'ladino-gnomo-f': [-55, 55, 86, -26, 36, 69.5, 69],
    'clerigo-humano-m': [-40, 26, 93, -40, 28, 76, 78], 'clerigo-elfo-m': [-35, 24, 92.5, -26, 21, 79, 77], 'clerigo-anao-m': [-40, 42, 92.5, -36, 38, 78, 79], 'clerigo-gnomo-m': [-48, 46, 86.5, -27, 36, 69.5, 69],
    'clerigo-humano-f': [-38, 30, 89.5, -28, 26, 77.5, 76], 'clerigo-elfo-f': [-36, 23, 91.5, -24, 20, 79.5, 78], 'clerigo-anao-f': [-43, 37, 87, -38, 34, 71, 71], 'clerigo-gnomo-f': [-55, 50, 86, -26, 36, 71.5, 70],
    'novato-humano1-m': [-42, 44, 88, -27, 30, 72.5, 70], 'novato-humano2-m': [-38, 38, 91, -36, 38, 74, 74], 'novato-humano3-m': [-36, 36, 90, -30, 32, 74, 72.5], 'novato-humano4-m': [-38, 38, 90, -28, 32, 72, 72.5],
    'novato-humano1-f': [-54, 57, 88, -28, 30, 73, 70.5], 'novato-humano2-f': [-44, 46, 86, -36, 38, 68.5, 71.5], 'novato-humano3-f': [-44, 46, 89.5, -29, 32, 74.5, 73], 'novato-humano4-f': [-43, 44, 89, -30, 34, 74.5, 73],
    'novato-elfo-m': [-30, 30, 91.5, -24, 24, 77.5, 76], 'novato-anao-m': [-36, 38, 91.5, -34, 38, 76, 78], 'novato-gnomo-m': [-48, 50, 86, -29, 34, 69, 68], 'novato-elfo-f': [-28, 32, 91, -22, 26, 78, 76], 'novato-anao-f': [-40, 42, 86, -36, 40, 69, 71], 'novato-gnomo-f': [-50, 52, 84, -32, 38, 68, 67],
  };
  Object.assign(ROSTO, {
    'bardo-humano-m': [-44, 39, 90, -30, 28, 75, 74], 'bardo-elfo-m': [-35, 26, 92, -26, 23, 78, 77], 'bardo-anao-m': [-37, 39, 91.5, -35, 37, 78, 78], 'bardo-gnomo-m': [-52, 50, 87, -30, 34, 71, 70],
    'bardo-humano-f': [-40, 37, 90, -26, 26, 76, 75], 'bardo-elfo-f': [-38, 35, 91.5, -27, 25, 78, 77], 'bardo-anao-f': [-43, 44, 86, -36, 37, 69.5, 71], 'bardo-gnomo-f': [-54, 52, 86, -28, 30, 72, 70],
    'barbaro-orc-m': [-26, 26, 92, -25, 25, 79.5, 79], 'feiticeiro-orc-m': [-23, 25, 92.5, -22, 24, 81.5, 80], 'ladino-orc-m': [-25, 26, 92, -24, 25, 79.5, 79], 'clerigo-orc-m': [-23, 27, 93, -22, 25, 81.5, 80],
    'barbaro-orc-f': [-25, 26, 89.5, -23, 25, 75.5, 75], 'feiticeiro-orc-f': [-25, 26, 89.5, -23, 25, 75.5, 75], 'ladino-orc-f': [-25, 26, 89.5, -23, 25, 76, 75.5], 'clerigo-orc-f': [-24, 27, 89.5, -23, 26, 75.5, 75],
    'novato-orc-m': [-28, 28, 92, -28, 28, 77.5, 76], 'novato-orc-f': [-30, 30, 89.5, -26, 27, 74.5, 73], 'bardo-orc-m': [-30, 30, 92, -29, 29, 78, 78], 'bardo-orc-f': [-29, 29, 89.5, -27, 26, 74.5, 74],
  });
  // altura do cinto, para a barra das roupas curtas
  const CINTO = { barbaro: [52, 54, 45, 46, 54, 57, 47, 48], feiticeiro: [51, 54, 44, 46, 54, 57, 43, 46], ladino: [47, 52, 41, 43, 53, 55, 43, 46], clerigo: [44, 53, 45, 45, 53, 57, 45, 47], novato: [44, 52, 42, 43, 50, 56, 45, 44], bardo: [48, 54, 43, 45, 53, 56, 45, 46] };
  const CINTO_ORC = { barbaro: [50, 50], feiticeiro: [51, 52], ladino: [51, 51], clerigo: [51, 52], novato: [47, 49], bardo: [48, 50] };
  const BARBA = [[40, 84], [46, 76], [43, 69.5], [29, 65], [10, 62.5], [5, 56]];
  // chapéus: aba (esq, dir), linha que encosta na testa, folga, giro, sobe (parte do espaço até o topo), fechado, buraco onde entra a cabeça
  const CABECA = {
    'Capacete de Panela': { a: .015, b: .63, y: .66, k: 1.2, g: -8, fecha: 1, furo: [[0, .72], [.03, .69], [.1, .645], [.25, .635], [.42, .675], [.56, .755], [.605, .82], [.63, .9], [.56, 1], [0, 1]] },
    'Bandana do Valentão': { a: .03, b: .76, y: .42, k: 1.12, g: 0, fecha: 1 },
    'Coroa de Papelão': { a: .045, b: .88, y: .77, k: .98, g: -4, sobe: .34, furo: [[.05, .8], [.12, .755], [.3, .755], [.5, .775], [.7, .83], [.86, .915], [.86, 1], [.04, 1]] },
    'Chapéu Pontudo': { a: .27, b: .73, y: .86, k: 1.05, max: 1.5, g: -2, fecha: 1, furo: [[.24, .875], [.35, .855], [.5, .85], [.65, .865], [.76, .89], [.76, 1], [.24, 1]] },
    'Elmo de Chifre': { a: .175, b: .795, y: .955, k: 1.12, g: 0, fecha: 1 },
    'Tiara de Princesa': { a: .03, b: .96, y: .76, k: 1, g: 0, sobe: .3 },
  };
  // roupas: linhas [altura na peça, lado esq, lado dir] em gola, axila, cintura e barra; furo = parte de dentro, que fica atrás do corpo
  const TRONCO = {
    'Armadura de Papelão': { l: [[.07, .215, .785], [.36, .225, .775], [.72, .23, .78], [.97, .225, .785]], furo: [[.38, -.01], [.62, -.01], [.61, .125], [.4, .125]] },
    'Cota de Tampinhas': { l: [[.07, .22, .78], [.48, .215, .785], [.72, .215, .785], [.96, .215, .785]] },
    'Armadura Brilhante': { l: [[.08, .2, .8], [.5, .205, .795], [.74, .245, .755], [.95, .21, .79]], sobe: 3 },
    'Moletom do Herói': { l: [[.16, .2, .8], [.36, .19, .81], [.7, .19, .82], [.97, .18, .82]], furo: [[.29, .1], [.29, -.01], [.71, -.01], [.71, .1], [.7, .145], [.62, .19], [.515, .255], [.4, .19], [.3, .145]] },
    'Vestido de Gala Blindado': { l: [[.05, .35, .65], [.2, .34, .67], [.32, .36, .64], [.96, .01, .99]], longo: 5, saia: 2.2, furo: [[.41, -.01], [.59, -.01], [.59, .085], [.5, .105], [.41, .085]] },
    'Túnica Sagrada': { l: [[.085, .22, .78], [.26, .23, .77], [.44, .24, .77], [.97, .08, .92]], longo: 14, saia: 1.45, furo: [[.38, -.01], [.62, -.01], [.62, .055], [.52, .1], [.5, .115], [.47, .1], [.38, .055]] },
    'Colete de Couro Velho': { l: [[.1, .06, .94], [.42, .09, .93], [.62, .1, .92], [.95, .05, .95]], furo: [[.3, -.01], [.7, -.01], [.69, .09], [.6, .16], [.57, .26], [.52, .3], [.49, .24], [.42, .15], [.32, .09]] },
  };
  const CAPA = [[.5, .05], [.36, .11], [.32, .19], [.38, .235], [.44, .28], [.45, .45], [.42, 1.02], [.58, 1.02], [.55, .45], [.56, .28], [.62, .235], [.68, .19], [.64, .11]];
  const PERUCA = [[.3, .42], [.5, .425], [.69, .42], [.7, .55], [.69, .68], [.66, .8], [.68, 1.01], [.32, 1.01], [.34, .8], [.3, .68], [.29, .55]];
  // calçados: linhas do pé esquerdo (o direito é espelhado), altura do cano e por onde a perna entra
  const PES = {
    'Botas de Pisar Forte': { l: [[.06, .18, .48], [.5, .22, .48], [.74, .02, .48], [.97, .01, .48]], alt: 1.45, folga: 5, furo: [[.19, .1], [.19, -.01], [.475, -.01], [.47, .09], [.34, .13]] },
    'Pantufa de Dragão': { l: [[.12, .16, .46], [.45, .02, .48], [.97, .03, .46]], alt: 1.12, folga: 6, cano: 9, furo: [[.19, .33], [.18, .2], [.2, -.01], [.42, -.01], [.43, .2], [.42, .32], [.31, .35]] },
    'Botas de Mola': { l: [[.06, .16, .46], [.4, .2, .46], [.6, .01, .465], [.73, .01, .465]], alt: 1.3, folga: 5, mola: 1, furo: [[.17, .11], [.17, -.01], [.46, -.01], [.455, .1], [.32, .14]] },
  };
  // armas: tamanho, onde a mão pega (x, y na peça), giro para fora; giro acima de 90 = ponta para baixo
  const ARMAS = {
    'Espada de Isopor': [185, .5, .9, 150], 'Frigideira de Combate': [165, .5, .87, 150], 'Escudo de Tampa de Lixo': [150, .425, .5, 0], 'Varinha Rachada': [165, .56, .88, 150], 'Adaga Sorrateira': [145, .55, .87, 150], 'Martelo de Forja': [165, .5, .84, 152],
    'Estilingue de Bolso': [120, .48, .84, 156], 'Vela Abençoada': [130, .42, .84, 0], 'Bengala do Cavalheiro': [0, .5, .25, 5, 1.2], 'Rolo de Macarrão': [150, .5, .93, 152], 'Guarda-Chuva Pontudo': [185, .45, .87, 152], 'Bumerangue': [125, .72, .84, 160],
    'Arco de Folhas': [290, .47, .5, 0], 'Machado Enorme': [300, .5, .66, 158], 'Lança Comprida': [385, .24, .58, 4], 'Taco de Golfe': [0, .8, .9, 170, 1.7], 'Cajado de Vassoura': [345, .5, .6, 4], 'Marreta de Obra': [290, .5, .66, 158],
  };
  const GRANDES = { 'Escada Dobrável': 185, 'Pônei de Guerra': 175, 'Canhão de Confete': 140, 'Carrinho de Mão Blindado': 125,
    'Jegue Turbinado': 190, 'Búfalo de Marajó': 190, 'Boi de Parintins': 195, 'Buggy das Dunas': 165, 'Ema de Brasília': 230, 'Vaqueiro do Sertão': 300, 'Motoboy Paulista': 290, 'Vó Mineira': 220, 'Segurança de Trio Elétrico': 340, 'Estagiário sem Bolsa': 290 };
  const V = '.webp?v=' + PECAS.V, base = (n, r) => PintUI.BASE + (r ? 'img/herois/' + n + '-r' : 'img/herois-g/' + n) + V;
  const E = window.LEVE ? 1.5 : 2; // a figura é montada no dobro do tamanho para ficar nítida em tela grande
  const imgs = new Map(), prontos = new Map(), fazendo = new Map(), ultimo = new Map();
  const img = u => { if (!imgs.has(u)) imgs.set(u, new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; })); return imgs.get(u); };
  const peca = n => { const p = PECAS.pecas[n]; return p ? img(PintUI.BASE + 'img/vestir-g/' + p[0] + V) : Promise.resolve(null); };
  const chave = p => [figNome(p), ...(p.equip || []).map(k => k.nome), p.galinha ? 'galinha' : ''].join('|');
  const tela = (w, h, e = 1) => { const c = document.createElement('canvas'); c.width = w * e; c.height = h * e; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.scale(e, e); return [c, x]; };
  // frente da peça: sem a parte de dentro (que é desenhada atrás do corpo)
  const frentes = new Map();
  function frente(n, im, furo) {
    if (!furo) return im; if (frentes.has(n)) return frentes.get(n);
    const [c, x] = tela(im.width, im.height); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'destination-out'; x.beginPath(); furo.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a * im.width, b * im.height)); x.closePath(); x.fill();
    frentes.set(n, c); return c;
  }
  // estica a peça linha por linha: cada linha [altura na peça, esq, dir, y, x esq, x dir] encaixa numa altura do corpo
  function moldar(x, im, L) {
    const W = im.width, H = im.height, n = L.length, k0 = (L[1][3] - L[0][3]) / (L[1][0] - L[0][0]), k1 = (L[n - 1][3] - L[n - 2][3]) / (L[n - 1][0] - L[n - 2][0]);
    const ini = Math.floor(L[0][3] - L[0][0] * k0), fim = Math.ceil(L[n - 1][3] + (1 - L[n - 1][0]) * k1);
    for (let y = ini; y < fim; y += 1 / E) {
      let i = 0; while (i < n - 2 && y > L[i + 1][3]) i++;
      const a = L[i], b = L[i + 1], t = (y - a[3]) / (b[3] - a[3]), u = Math.max(0, Math.min(1, t)), v = a[0] + (b[0] - a[0]) * t, m = j => a[j] + (b[j] - a[j]) * u, passo = (b[0] - a[0]) / (b[3] - a[3]) * H / E, sy = v * H;
      if (sy < 0 || sy + .5 > H) continue; const e = (m(5) - m(4)) / (m(2) - m(1));
      x.drawImage(im, 0, sy, W, Math.min(Math.max(1, passo), H - sy), m(4) - m(1) * e, y, e, 1.02 / E);
    }
  }

  async function montar(p) {
    const nome = figNome(p), M = PECAS.corpos[nome], md = MEDIDAS[nome], h = M.h, [cl, rc, sx] = nome.split('-'), raca = rc.startsWith('humano') ? 'humano' : rc, R = ROSTO[nome], [cabE, cabD, testa, rosE, rosD, queixo, gola] = R;
    const eq = p.equip || [], corpo0 = await img(base(nome)), P = {}; await Promise.all([...eq.map(k => k.nome), ...(p.galinha ? ['Galinha'] : [])].map(async n => { P[n] = await peca(n).catch(() => null); }));
    // tela com sobra em volta; no fim tudo é encaixado no quadro
    const S = 130, LT = PECAS.L + S * 2, AT = PECAS.A + S, cx = LT / 2, chao = PECAS.CHAO + S, tam = Math.pow(h / 330, .6);
    const tem = n => eq.some(k => k.nome === n) && P[n], de = s => eq.filter(k => k.slot === s && P[k.nome]).map(k => k.nome), prop = n => P[n].height / P[n].width;
    const pes = de('pes'), larPe = Math.max(md.pe[0][1] - md.pe[0][0], md.pe[1][1] - md.pe[1][0]), mola = pes.includes('Botas de Mola'), altMola = larPe * 1.3 / .67, sobe = mola ? altMola * .25 : 0;
    const Y = f => chao - sobe - h * f / 100, X = v => cx + v, meio = (cabE + cabD) / 2, cinto = raca === 'orc' ? CINTO_ORC[cl][sx === 'f' ? 1 : 0] : CINTO[cl][(sx === 'f' ? 4 : 0) + ['humano', 'elfo', 'anao', 'gnomo'].indexOf(raca)];
    // lados do tronco numa altura qualquer
    const T = md.t.length ? md.t : [[50, -42, 34], [42, -52, 42], [35, -53, 50]], lados = f => { if (f >= T[0][0]) return [T[0][1], T[0][2]]; for (let i = 1; i < T.length; i++) if (f >= T[i][0]) { const a = T[i - 1], b = T[i], t = (a[0] - f) / (a[0] - b[0]); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; } const z = T[T.length - 1]; return [z[1], z[2]]; };
    const pernas = f => md.pernas.reduce((a, b) => !a || Math.abs(b[0] - f) < Math.abs(a[0] - f) ? b : a, null), axila = Math.max(T[0][0], gola - 21), chapeus = de('cabeca'), fecha = chapeus.some(n => CABECA[n] && CABECA[n].fecha), capa = tem('Capa da Sombra');
    // corpo, com o cabelo preso quando usa capuz ou chapéu fechado
    const [corpo, xc] = tela(LT, AT, E); xc.save();
    if (capa) { xc.beginPath(); if (raca === 'orc' && sx === 'f') { xc.rect(X(-38), Y(gola), 76, AT); xc.rect(0, Y(gola - 18), LT, AT); } else xc.rect(0, Y(gola), LT, AT); xc.ellipse(X(meio), Y((gola + 98) / 2), (cabD - cabE) / 2 + 1, h * (98 - gola) / 200 + 4, 0, 0, 7); xc.clip(); }
    xc.drawImage(corpo0, S, S - sobe, PECAS.L, PECAS.A); xc.restore();
    const [B, b] = tela(LT, AT, E), atras = f => { b.globalCompositeOperation = 'destination-over'; f(); b.globalCompositeOperation = 'source-over'; };
    b.drawImage(corpo, 0, 0, LT, AT);
    // calçados: um para cada pé
    for (const n of pes) for (const s of [0, 1]) {
      const [e, d, yb] = md.pe[s], lar = larPe, bx = s ? 1 : -1, q = PES[n], chaoPe = Y(yb) + 2;
      if (!q) { // chinelo: sola por baixo, tiras por cima e asinha no tornozelo
        const fora = s ? d : e, dentro = s ? e : d, mx = X((e + d) / 2), px = t => X(dentro + (fora - dentro) * t), alt = h * .035;
        atras(() => { b.fillStyle = '#2458a8'; b.strokeStyle = '#0d1a33'; b.lineWidth = 3; b.beginPath(); b.ellipse(mx, chaoPe - 3, (d - e) / 2 + 6, 8, bx * .04, 0, 7); b.fill(); b.stroke(); });
        b.fillStyle = '#4f8ede'; b.strokeStyle = '#0d1a33'; b.lineWidth = 2; b.beginPath(); b.ellipse(mx, chaoPe + 1, (d - e) / 2 + 4, 4, bx * .04, 0, Math.PI); b.fill(); b.stroke();
        for (const [cor, w] of [['#0d1a33', 9], ['#5b9cf0', 5]]) { b.strokeStyle = cor; b.lineWidth = w; b.lineCap = 'round'; b.beginPath(); b.moveTo(px(.3), chaoPe - alt * 1.75); b.quadraticCurveTo(px(.62), chaoPe - alt * 1.7, px(.78), chaoPe - alt * .5); b.quadraticCurveTo(px(.5), chaoPe - alt * .75, px(.2), chaoPe - 4); b.stroke(); }
        const im = P[n], w = lar * .5, a = w * (im.height * .48) / (im.width * .23), lg = pernas(12), tx = X(s ? lg[4] : lg[1]); b.save(); b.translate(tx + bx * 2, Y(8) - a * .82); b.scale(-bx, 1); b.drawImage(im, 0, 0, im.width * .225, im.height * .48, -w, 0, w, a); b.restore(); continue;
      }
      const c0 = Math.min(P[n].width * .48, 999) && lar * q.alt / (q.mola ? .67 : 1) , a = q.mola ? altMola : c0, topo = q.l[0], ultima = q.l[q.l.length - 1], alt = a * (ultima[0] - topo[0]);
      const fTopo = (Y(0) - (chaoPe - alt)) / h * 100, pn = pernas(Math.min(fTopo, 22)), [pe0, pe1] = s ? [pn[3], pn[4]] : [pn[1], pn[2]], f = q.cano || 4;
      const L = q.l.map(([v, l, r], i) => { const t = (v - topo[0]) / (ultima[0] - topo[0]), k = i === 0 ? 0 : i === 1 && q.l.length > 3 ? .12 : 1, x0 = pe0 - f + (e - q.folga - pe0 + f) * k, x1 = pe1 + f + (d + q.folga - pe1 - f) * k; const [l2, r2] = s ? [1 - r, 1 - l] : [l, r]; return [v, l2, r2, chaoPe - alt + alt * t, X(x0), X(x1)]; });
      if (q.mola) L.push([.98, L[L.length - 1][1], L[L.length - 1][2], chaoPe + sobe, L[L.length - 1][4], L[L.length - 1][5]]);
      const lado = im => { const [c, x] = tela(im.width, im.height); x.beginPath(); x.rect(s ? im.width * .49 : 0, 0, im.width * (s ? .51 : .49), im.height); x.clip(); x.drawImage(im, 0, 0); return c; };
      const furo = q.furo && (s ? q.furo.map(([u, v]) => [1 - u, v]) : q.furo), fr = lado(frente(n + s, P[n], furo));
      // o sapato antigo some embaixo do novo
      b.save(); b.globalCompositeOperation = 'destination-out'; b.beginPath(); b.rect(s ? cx : 0, chaoPe - alt * .62, cx, alt); b.fill(); b.restore();
      atras(() => moldar(b, lado(P[n]), L)); moldar(b, fr, L);
    }
    const joelho = () => { const n = 'Joelheiras do Carisma'; if (!tem(n)) return; const im = P[n], lg = de('armadura').some(k => TRONCO[k].longo) ? null : pernas(26), ok = lg && lg[0] >= 14, m = Math.max(...pes.map(k => PES[k] ? 22 : 0), ok ? lg[0] : 26); for (const s of [0, 1]) { const [e, d] = ok ? (s ? [lg[3], lg[4]] : [lg[1], lg[2]]) : (s ? [md.pe[1][0] - 4, md.pe[1][0] + 34] : [md.pe[0][1] - 34, md.pe[0][1] + 4]), w = Math.min(d - e + 8, h * .125), a = w * 1.25; b.drawImage(im, s ? im.width * .53 : 0, 0, im.width * .47, im.height, X((e + d) / 2) - w / 2, Y(m) - a / 2, w, a); } };
    // roupas do tronco
    for (const n of de('armadura')) {
      const q = TRONCO[n], fr = frente(n, P[n], q.furo), barra = q.longo || cinto - 5, cint = Math.max(barra + 3, Math.min(axila - 4, cinto + 2)), g = 4, [ae, ad] = lados(axila), [ce, cd] = lados(cint), be = lados(Math.max(barra, 34)), mb = (be[0] + be[1]) / 2, lb = q.saia ? Math.max(Math.min((ad - ae) * q.saia, md.pe[1][1] - md.pe[0][0] + 26), be[1] - be[0] + 16) / 2 : 0;
      const alvo = [[gola + (q.sobe || 0), ae - g, ad + g], [axila, ae - g, ad + g], [cint, ce - g, cd + g], [barra, ...(q.saia ? [mb - lb, mb + lb] : [be[0] - g, be[1] + g])]], L = q.l.map((l, i) => [...l, Y(alvo[i][0]), X(alvo[i][1]), X(alvo[i][2])]);
      if (q.furo) atras(() => moldar(b, P[n], L)); moldar(b, fr, L);
    }
    if (tem('Amuleto da Sorte')) { const n = 'Amuleto da Sorte', [ae, ad] = lados(axila), w = Math.max(56, (ad - ae) * .62); b.drawImage(P[n], X((ae + ad) / 2) - w / 2, Y(gola + 1), w, w * prop(n)); }
    // rosto e barba voltam para a frente da roupa
    if (de('armadura').length || tem('Amuleto da Sorte')) {
      b.save(); b.beginPath(); const mR = (rosE + rosD) / 2, mj = queixo + (testa - queixo) * .36;
      b.moveTo(X(rosE), Y(testa)); b.lineTo(X(rosE), Y(mj)); b.quadraticCurveTo(X(rosE + 4), Y(queixo + 1), X(mR), Y(queixo - .6)); b.quadraticCurveTo(X(rosD - 4), Y(queixo + 1), X(rosD), Y(mj)); b.lineTo(X(rosD), Y(testa)); b.closePath();
      if (raca === 'anao' && sx === 'm') { const k = cl === 'clerigo' ? 1.1 : 1, z = cl === 'feiticeiro' ? BARBA.slice(0, 5) : BARBA; z.forEach(([u, v], i) => b[i ? 'lineTo' : 'moveTo'](X(-u * k), Y(v))); [...z].reverse().forEach(([u, v]) => b.lineTo(X(u * k), Y(v))); b.closePath(); }
      b.clip(); b.drawImage(corpo, 0, 0, LT, AT); b.restore();
    }
    const mao = i => i ? M.d : M.e;
    if (capa) {
      const n = 'Capa da Sombra', [ae, ad] = lados(axila), my = (M.e[1] + M.d[1]) / 2, L = [[.06, .3, .7, Y(97), X(cabE - 7), X(cabD + 7)], [.245, .3, .7, Y(gola + 1), X(cabE - 7), X(cabD + 7)], [.32, .19, .81, Y(gola - 6), X(Math.min(ae - 12, M.e[0] * .9)), X(Math.max(ad + 12, M.d[0] * .9))], [.62, .02, .98, chao - sobe + my - h * .015, X(M.e[0] - 24), X(M.d[0] + 24)], [.97, .1, .9, Y(6), X(md.pe[0][0] - 4), X(md.pe[1][1] + 4)]];
      atras(() => moldar(b, P[n], L)); moldar(b, frente(n, P[n], CAPA), L);
    }
    joelho();
    // cabeça: peruca, chapéus e galinha
    let alto = Y(99);
    chapeus.forEach((n, i) => {
      if (n === 'Peruca Mágica') {
        const lar = rosD - rosE, L = [[.44, .29, .7, Y(testa - 1), X(rosE - 2), X(rosD + 2)], [.77, .29, .7, Y(queixo - 1), X(rosE - 2), X(rosD + 2)]];
        b.save(); b.globalCompositeOperation = 'destination-out'; b.fillRect(X(meio) - lar * 1.6, 0, lar * 3.2, Y(testa + 3)); b.restore();
        atras(() => moldar(b, P[n], L)); moldar(b, frente(n, P[n], PERUCA), L); alto = Math.min(alto, L[0][3] - .42 * (L[1][3] - L[0][3]) / .33); return;
      }
      const q = CABECA[n], lar = Math.min(cabD - cabE, q.max ? 72 : 999), w = lar * q.k / (q.b - q.a), a = w * prop(n), yb = Y(testa + (q.sobe ? (99 - testa) * q.sobe : 0)) - i * h * .075, gi = q.g * Math.PI / 180;
      const poe = im => { b.save(); b.translate(X(meio), yb); b.rotate(gi); b.drawImage(im, -w * (q.a + q.b) / 2, -a * q.y, w, a); b.restore(); };
      if (q.fecha && !i) { b.save(); b.globalCompositeOperation = 'destination-out'; b.fillRect(X(meio) - w, 0, w * 2, yb - h * .012); b.restore(); }
      if (q.furo) atras(() => poe(P[n])); poe(i ? P[n] : frente(n, P[n], q.furo));
      alto = Math.min(alto, yb - a * (q.y - (n === 'Chapéu Pontudo' ? .12 : n === 'Elmo de Chifre' ? .4 : n === 'Coroa de Papelão' ? .2 : .05)));
    });
    if (P.Galinha) { const g = P.Galinha, w = 62 * tam, a = g.height * .72; b.drawImage(g, 0, 0, g.width, a, X(meio) - w / 2, alto - w * a / g.width + 9, w, w * a / g.width); }
    // atrás de tudo: sombra, trambolhos e a arma que não coube nas mãos
    const [C, x] = tela(LT, AT, E);
    x.fillStyle = 'rgba(0,0,0,.38)'; x.beginPath(); x.ellipse(cx, chao - 2, M.pe * .62, 8, 0, 0, 7); x.fill();
    // montaria à esquerda, virada para fora, capanga à direita, o resto onde sobrar; quem divide o lado fica mais ao fundo
    const lotado = { '-1': 0, 1: 0 }, slotDe = n => (eq.find(k => k.nome === n) || {}).slot;
    Object.keys(GRANDES).filter(tem).sort((p, q) => !slotDe(p) - !slotDe(q)).map(n => { const l = slotDe(n) === 'montaria' ? -1 : slotDe(n) === 'capanga' ? 1 : lotado[-1] <= lotado[1] ? -1 : 1; return [n, l, lotado[l]++]; }).sort((p, q) => q[2] - p[2])
      .forEach(([n, l, f]) => { const a = GRANDES[n], w = a / prop(n), px = cx + l * (slotDe(n) ? Math.max(120, PECAS.L / 2 - w * .4) : 74 + w * .3); const ex = Math.max(S, Math.min(S + PECAS.L - w, px - w / 2)), vira = slotDe(n) === 'montaria'; x.save(); if (vira) { x.translate(ex * 2 + w, 0); x.scale(-1, 1); } x.drawImage(P[n], ex, chao - a + 2 - f * 60, w, a); x.restore(); });
    const arma = (y, n, m, l, solta) => {
      const [a0, gx, g0, gi, grosso = 1] = ARMAS[n] || [160, .5, .8, 8], chaoMao = -m[1] - 1; let gy = g0, ang = gi, a = a0 ? a0 * tam : chaoMao / (n === 'Taco de Golfe' ? .87 : 1 - g0);
      // arma comprida não passa do chão
      if (gi < 90 && a * (1 - gy) > chaoMao) { if (n === 'Arco de Folhas') a = chaoMao / (1 - gy); else gy = 1 - chaoMao / a; }
      const desce = !solta && gi > 90 && a0, longa = desce && a0 > 250;
      // ponta para baixo: escolhe a inclinação em que a arma cabe maior, sem furar o chão nem sair do quadro
      if (desce) {
        const lado = PECAS.L / 2 - 4 - Math.abs(m[0]), rel = grosso / prop(n) * .3; let melhor = 0;
        if (longa) { const g = gi * Math.PI / 180; gy = Math.min(gy, (chaoMao / a - rel * Math.sin(g)) / -Math.cos(g)); }
        for (let d = 0; d <= 34; d += 2) for (const g of longa ? [gi] : [gi + d, gi - d]) {
          if (g > 168 || g < 116) continue;
          const t = g * Math.PI / 180, sn = Math.sin(t), cs = -Math.cos(t), q = Math.min(1, chaoMao / (a * (gy * cs + rel * sn)), lado / (a * (gy * sn + rel * cs)));
          if (q > melhor + .02) { melhor = q; ang = g; }
        }
        a *= melhor;
      }
      const w = a / prop(n) * grosso;
      y.save(); y.translate(cx + m[0], chao - sobe + m[1]); if (l > 0) y.scale(-1, 1); y.rotate(-(solta ? 38 : ang) * Math.PI / 180);
      // o cabo comprido termina dentro da mão
      if (longa) { y.beginPath(); y.rect(-LT, -AT, LT * 2, AT + h * .03); y.clip(); }
      y.drawImage(P[n], -w * gx, -a * gy, w, a); y.restore();
      if (solta || n === 'Escudo de Tampa de Lixo') return;
      // o punho fecha por cima do cabo
      y.save(); y.beginPath(); y.ellipse(cx + m[0], chao - sobe + m[1], h * .058, h * .05, 0, 0, 7); y.clip(); y.drawImage(corpo, 0, 0, LT, AT); y.restore();
    };
    const maos = eq.filter(k => k.slot === 'mao' && P[k.nome]).sort((a, b) => !!a.jeitinho - !!b.jeitinho), segura = [], costas = [];
    let livres = 2; for (const k of maos) { if (k.maos <= livres) { livres -= k.maos; segura.push(k.nome); } else if (livres === 1 && k.maos === 2) { livres = 0; segura.push(k.nome); } else costas.push(k.nome); }
    costas.forEach((n, i) => arma(x, n, [0, -h * .55], i % 2 ? 1 : -1, true));
    segura.forEach((n, i) => arma(b, n, mao(i), i ? 1 : -1));
    if (tem('Anel Bonitinho')) { const w = 24 * tam + 4; b.drawImage(P['Anel Bonitinho'], cx + M.d[0] - w / 2, chao - sobe + M.d[1] - w * .75, w, w * prop('Anel Bonitinho')); }
    x.drawImage(B, 0, 0, LT, AT);
    // encolhe um pouco só quando algo passaria do quadro (chifres, lança, molas)
    let k = 1; try { const D = x.getImageData(0, 0, LT * E, AT * E).data; let t = AT, e = LT, d = 0; for (let j = 0; j < AT; j += 2) for (let i = 0; i < LT; i += 2) if (D[(j * LT * E + i) * E * 4 + 3] > 90) { if (j < t) t = j; if (i < e) e = i; if (i > d) d = i; } k = Math.max(.8, Math.min(1, (PECAS.CHAO - 3) / (chao - t), (PECAS.L / 2 - 2) / Math.max(cx - e, d - cx))); } catch (e) { /* aberto direto do arquivo */ }
    const [f, xf] = tela(PECAS.L, PECAS.A, E); xf.drawImage(C, PECAS.L / 2 - cx * k, PECAS.CHAO - chao * k, LT * k, AT * k);
    const url = (t, q) => new Promise(ok => t.toBlob(b => ok(URL.createObjectURL(b)), 'image/webp', q));
    // retrato: a cabeça já com o chapéu
    const [r, xr] = tela(144, 144), lado = h * (raca === 'gnomo' ? .52 : raca === 'anao' ? .46 : .42);
    xr.drawImage(C, (X(meio) - lado / 2) * E, (Y(queixo) + h * .07 - lado) * E, lado * E, lado * E, 0, 0, 144, 144);
    return [await url(f, .92), await url(r, .9)];
  }
  // devolve a figura pronta ou a última do mesmo herói, e troca na tela quando terminar
  function pegar(p, i) {
    const k = chave(p), nome = figNome(p), nu = [base(nome), base(nome, 1)];
    if (!(p.equip || []).length && !p.galinha) { ultimo.set(p.nome, [nome, nu]); return nu[i]; }
    const q = prontos.get(k); if (q) { ultimo.set(p.nome, [nome, q]); return q[i]; }
    const u = ultimo.get(p.nome), agora = u && u[0] === nome ? u[1] : nu;
    if (!fazendo.has(k)) {
      const pp = { nome: p.nome, sexo: p.sexo, classes: [...(p.classes || [])], racas: [...(p.racas || [])], equip: [...(p.equip || [])], galinha: p.galinha };
      fazendo.set(k, montar(pp).then(r => {
        prontos.set(k, r); fazendo.delete(k); if (prontos.size > 90) { const [v, L] = prontos.entries().next().value; prontos.delete(v); setTimeout(() => L.forEach(x => URL.revokeObjectURL(x)), 60000); }
        document.querySelectorAll('[data-veste]').forEach(el => { if (el.dataset.veste !== k) return; if (el.tagName === 'IMG') el.src = r[0]; else el.style.backgroundImage = `url('${r[1]}')`; });
      }).catch(() => fazendo.delete(k)));
    }
    return agora[i];
  }
  return { fig: p => pegar(p, 0), retrato: p => pegar(p, 1), chave: p => chave(p), montar, esperar: () => Promise.all(fazendo.values()) };
})();
