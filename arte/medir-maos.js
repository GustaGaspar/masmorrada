// Mede o pulso, o tamanho e a cor de cada mão dos heróis e grava maos.js (usado para trocar a mão pela que segura)
// Uso: node arte/medir-maos.js [prova.png]   (depois do montar-vestir.js; PLAYWRIGHT: caminho do pacote)
const fs = require('fs'), path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const raiz = path.join(__dirname, '..'), prova = process.argv[2];
const PECAS = new Function(fs.readFileSync(path.join(raiz, 'pecas.js'), 'utf8') + ';return PECAS')();
// onde a medida das mãos do pecas.js cai fora da mão (mangas largas): ponto certo, a partir dos pés
const CENTRO = { 'feiticeiro-orc-m': [[-103, -158], [103, -158]], 'feiticeiro-orc-f': [[-87, -165], [86, -165]], 'ladino-elfo-f': [[-64, -164], [52, -168]] };
// braço quase reto: altura do pulso acertada à mão (parte da altura da mão que sobe do punho)
const PULSO = { 'feiticeiro-anao-m': .72, 'feiticeiro-anao-f': .72, 'feiticeiro-gnomo-m': .72, 'feiticeiro-gnomo-f': .72, 'novato-humano4-f': .68 };
// Gnomo: a manga termina na diagonal, então o meio do pulso (x, y) é acertado à mão nos dois lados
const MANGA = { barbaro: [82, -98], feiticeiro: [80, -96], ladino: [79, -100], clerigo: [81, -95], bardo: [87, -104] };
(async () => {
  const b = await chromium.launch({ headless: true }), R = {}, F = [];
  try {
    const p = await b.newPage();
    for (const [n, M] of Object.entries(PECAS.corpos)) {
      const r = await p.evaluate(async ([u, M, C, W, CH, n, prova, PU]) => {
        const im = new Image(); im.src = u; await im.decode(); const e = im.width / W, c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
        const D = x.getImageData(0, 0, c.width, c.height).data, h = M.h * e, w = c.width, res = [];
        for (const s of [0, 1]) {
          const m = (C && C[s]) || [M.e, M.d][s], bx = s ? 1 : -1, X0 = Math.round((W / 2 + m[0]) * e), Y0 = Math.round((CH + m[1]) * e);
          // cor da pele: a mais comum no miolo da mão, entre os pontos claros
          const am = []; for (let y = -h * .03 | 0; y < h * .025; y += 2) for (let X = -h * .02 | 0; X < h * .02; X += 2) { const o = ((Y0 + y) * w + X0 + X) * 4, l = D[o] + D[o + 1] + D[o + 2]; if (D[o + 3] > 200) am.push([l, D[o], D[o + 1], D[o + 2]]); }
          am.sort((a, b) => a[0] - b[0]); const q = am.slice(am.length * .5 | 0, am.length * .9 | 0), cor = [1, 2, 3].map(i => Math.round(q.reduce((a, b) => a + b[i], 0) / q.length)), sc = cor[0] + cor[1] + cor[2], cr = cor.map(v => v / sc);
          const pele = o => { const l = D[o] + D[o + 1] + D[o + 2]; return D[o + 3] > 150 && l > sc * .4 && Math.abs(D[o] / l - cr[0]) + Math.abs(D[o + 1] / l - cr[1]) + Math.abs(D[o + 2] / l - cr[2]) < .1; };
          // mancha de pele ligada à mão, passando por linhas finas
          const vis = new Set(), pil = []; for (let y = -8; y <= 8; y += 4) for (let X = -8; X <= 8; X += 4) pil.push([X0 + X, Y0 + y]);
          const lin = {}; while (pil.length) { const [a, y] = pil.pop(), k = y * w + a; if (vis.has(k) || Math.abs(a - X0) > h * .14 || y < Y0 - h * .17 || y > Y0 + h * .1 || !pele(k * 4)) continue; vis.add(k); const L = lin[y] = lin[y] || [a, a]; L[0] = Math.min(L[0], a); L[1] = Math.max(L[1], a); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [5, 0], [-5, 0], [0, 5], [0, -5]]) pil.push([a + i, y + j]); }
          const ys = Object.keys(lin).map(Number).sort((a, b) => a - b), topo = ys[0], base = ys[ys.length - 1], lar = y => lin[y] ? lin[y][1] - lin[y][0] : 999;
          const nua = topo < Y0 - h * .13; let py = topo;
          if (nua) { let best = 1e9; for (let y = Y0 - Math.round(h * .115); y < Y0 - h * .035; y++) { const v = lar(y) + lar(y - 1) + lar(y + 1); if (v < best) { best = v; py = y; } } }
          else while (py < base && (lar(py) < h * .035 || lar(py) === 999)) py++;
          if (PU) py = Math.round(base - (base - py) * PU);
          let mx = 0, a0 = 1e9, a1 = 0; for (const y of ys) if (y > py) { mx = Math.max(mx, lar(y)); a0 = Math.min(a0, lin[y][0]); a1 = Math.max(a1, lin[y][1]); }
          if (!lin[py]) { res.push([0, 0, 1, 0, 1, 0, 0, "#ff0000"]); continue; }
          const L = lin[py], px = (L[0] + L[1]) / 2, f = v => +(v / e).toFixed(1);
          // pulso (x, y), largura do pulso, mão (esq, dir, base), braço nu, cor
          res.push([f(px - W / 2 * e), f(py - CH * e), f(L[1] - L[0]), f(a0 - W / 2 * e), f(a1 - W / 2 * e), f(base - CH * e), nua ? 1 : 0, '#' + cor.map(v => v.toString(16).padStart(2, '0')).join('')]);
        }
        // as duas mãos usam a cor da mais clara
        const v = q => parseInt(q[7].slice(1, 3), 16) + parseInt(q[7].slice(3, 5), 16), cor = v(res[0]) >= v(res[1]) ? res[0][7] : res[1][7]; res.forEach(q => { q[7] = cor; });
        let foto = ''; if (prova) { const k = document.createElement('canvas'); k.width = 300; k.height = 170; const y = k.getContext('2d'); y.fillStyle = '#8a94a0'; y.fillRect(0, 0, 300, 170); res.forEach((q, s) => { const z = 150 / (M.h * .24), ox = (q[3] + q[4]) / 2 - M.h * .12, oy = q[1] - M.h * .08; y.save(); y.beginPath(); y.rect(s * 150, 0, 150, 150); y.clip(); y.drawImage(im, (W / 2 + ox) * e, (CH + oy) * e, M.h * .24 * e, M.h * .24 * e, s * 150, 0, 150, 150); const X = v => s * 150 + (v - ox) * z, Y = v => (v - oy) * z; y.strokeStyle = 'red'; y.lineWidth = 2; y.beginPath(); y.moveTo(X(q[0] - q[2] / 2), Y(q[1])); y.lineTo(X(q[0] + q[2] / 2), Y(q[1])); y.stroke(); y.strokeStyle = '#0ff'; y.lineWidth = 1; y.strokeRect(X(q[3]), Y(q[1]), X(q[4]) - X(q[3]), Y(q[5]) - Y(q[1])); y.restore(); y.fillStyle = q[7]; y.fillRect(s * 150 + 110, 152, 38, 16); }); y.fillStyle = '#fff'; y.font = '12px Arial'; y.fillText(n, 3, 165); foto = k.toDataURL(); }
        return [res, foto];
      }, ['data:image/webp;base64,' + fs.readFileSync(path.join(raiz, 'img/herois-g', n + '.webp')).toString('base64'), M, CENTRO[n], PECAS.L, PECAS.CHAO, n, !!prova, PULSO[n]]);
      if (n === 'ladino-gnome-m') { const [e, d] = r[0]; r[0][1] = [-e[0], e[1], e[2], -e[4], -e[3], e[5], e[6], d[7]]; } // mão direita encostada na túnica: usa a medida da esquerda
      if (n === 'bardo-minotauro-m' || n === 'clerigo-anao_gnomo-m') { const [e, d] = r[0]; r[0][0] = [-d[0], d[1], d[2], -d[4], -d[3], d[5], d[6], e[7]]; } // mão esquerda: usa a medida da direita
      const mg = /-gnome-/.test(n) && (n === 'novato-gnome-m' ? [88, -105] : MANGA[n.split('-')[0]]); if (mg) r[0].forEach((q, i) => { q[0] = (i ? 1 : -1) * mg[0]; q[1] = mg[1]; q[2] = 12; q[6] = 0; });
      R[n] = r[0]; F.push(r[1]);
    }
    if (prova) { await p.setViewportSize({ width: 1800, height: 1870 }); await p.setContent('<body style="margin:0;line-height:0;background:#333">' + F.map(f => `<img src="${f}">`).join('')); await p.screenshot({ path: prova }); }
  } finally { await b.close(); }
  // duas classes: as 10 figuras da folha têm a mesma mão; a que destoar (luva, casaco atrás) usa a do meio
  const folhas = {}; for (const n in R) if (/^[a-z]+x[a-z]+-/.test(n)) (folhas[n.replace(/^[a-z]+-/, '')] = folhas[n.replace(/^[a-z]+-/, '')] || []).push(n);
  const meio = L => L.slice().sort((a, b) => a - b)[L.length >> 1], tom = c => [1, 3, 5].map(j => parseInt(c.slice(j, j + 2), 16)), trocas = [];
  for (const L of Object.values(folhas)) {
    const cm = [0, 1, 2].map(j => meio(L.map(n => tom(R[n][0][7])[j]))), cor = '#' + cm.map(v => v.toString(16).padStart(2, '0')).join('');
    for (const s of [0, 1]) {
      const M = L.map(n => { const q = R[n][s], h = PECAS.corpos[n].h, c = (q[3] + q[4]) / 2; return [q[0] - c, q[1] / h, q[2], q[4] - q[3], q[5] / h, q[6], c]; }), m = M[0].map((_, j) => meio(M.map(v => v[j])));
      L.forEach((n, i) => { const v = M[i], q = R[n][s]; if (tom(q[7]).every((t, j) => Math.abs(t - cm[j]) < 34) && Math.abs(v[3] - m[3]) < m[3] * .3 && Math.abs(v[4] - m[4]) < .045 && Math.abs(v[1] - m[1]) < .06) return;
        const h = PECAS.corpos[n].h, c = [PECAS.corpos[n].e, PECAS.corpos[n].d][s][0], a = v => +v.toFixed(1), x = Math.abs(c - m[6]) < 14 ? c : m[6]; R[n][s] = [a(x + m[0]), a(m[1] * h), a(m[2]), a(x - m[3] / 2), a(x + m[3] / 2), a(m[4] * h), m[5], cor]; trocas.push(n + (s ? ' dir' : ' esq')); });
    }
    for (const n of L) { const [a, b] = R[n]; if (a[7] !== b[7]) a[7] = b[7] = cor; }
  }
  console.log('trocadas:', trocas.join(', '));
  fs.writeFileSync(path.join(raiz, 'maos.js'), `// Gerado por arte/medir-maos.js. Para cada mão (esq, dir): pulso x, y e largura; mão esq, dir e base; braço nu; cor da pele\nconst MAOS = {\n${Object.entries(R).map(([k, v]) => `  '${k}': ${JSON.stringify(v)}`).join(',\n')}\n};\n`);
  console.log(Object.keys(R).length, 'corpos');
})();
