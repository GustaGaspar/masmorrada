// Mede a silhueta de cada herói (tronco, pernas e pés) e grava medidas.js
// Uso: node arte/medir-corpos.js   (depois do montar-vestir.js; PLAYWRIGHT: caminho do pacote)
const fs = require('fs'), path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const raiz = path.join(__dirname, '..');
const PECAS = new Function(fs.readFileSync(path.join(raiz, 'pecas.js'), 'utf8') + ';return PECAS')();
(async () => {
  const b = await chromium.launch({ headless: true }), R = {};
  try {
    const p = await b.newPage();
    for (const [n, M] of Object.entries(PECAS.corpos)) {
      const L = await p.evaluate(async ([u, h, W, H, C]) => {
        const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(i, 0, 0);
        const d = x.getImageData(0, 0, W, H).data, r = [];
        for (let k = 0; k <= 100; k++) {
          const y = Math.min(C - 1, Math.round(C - h * k / 100) - 1), L = []; let s = -1;
          for (let X = 0; X <= W; X++) { const o = X < W && d[(y * W + X) * 4 + 3] > 120; if (o && s < 0) s = X; if (!o && s >= 0) { if (X - s > 4) L.push([s - W / 2, X - 1 - W / 2]); s = -1; } }
          r.push(L);
        }
        return r;
      }, ['data:image/webp;base64,' + fs.readFileSync(path.join(raiz, 'img/herois', n + '.webp')).toString('base64'), M.h, PECAS.L, PECAS.A, PECAS.CHAO]);
      const lar = r => r[1] - r[0], gn = /gnome/.test(n), base = gn ? 24 : 34; // o Gnomo tem o tronco mais baixo
      // axila: linha mais alta em que os dois braços aparecem soltos do tronco
      let ax = 0; for (let k = gn ? 28 : 44; k <= (gn ? 50 : 66); k++) { const l = L[k]; if (l.length === 3 && lar(l[0]) > 11 && lar(l[2]) > 11) ax = k; }
      const t = []; for (let k = ax; k >= base; k -= 2) { const l = L[k], m = l.length === 3 ? l[1] : l.length === 1 ? l[0] : null; if (m && (!t.length || Math.abs(lar(m) - (t[t.length - 1][2] - t[t.length - 1][1])) < 34)) t.push([k, ...m]); }
      // pés: ponto mais baixo e largura de cada um; pernas: uma linha a cada 2%
      const pe = [0, 1].map(s => { let a = 999, z = -999, y = 0; for (let k = 1; k <= 6; k++) for (const q of L[k]) if ((q[0] + q[1] < 0) === !s) { a = Math.min(a, q[0]); z = Math.max(z, q[1]); if (!y) y = k - 1; } return [a, z, y]; });
      // mestiços com a cauda caindo do lado esquerdo: vale a perna direita
      const caudaE = /^novato-(draconato_gnome|draconato_orc-f|anao_draconato-m)|^bardo-draconato_(minotauro|orc)|^barbaro-draconato_orc-m/.test(n); if (caudaE) pe[0] = [-pe[1][1], -pe[1][0], pe[1][2]];
      const pernas = []; for (let k = 6; k <= 32; k += 2) {
        // a cauda do Draconato encosta na perna direita: espelha a esquerda
        if (caudaE) { const q = L[k].find(q => q[0] > 6 && q[0] + q[1] < pe[1][1] * 1.6); if (q) pernas.push([k, -q[1], -q[0], ...q]); }
        else if (/draconato/.test(n)) { const q = L[k].filter(q => q[1] < -6 && q[0] + q[1] > pe[0][0] * 1.6).pop(); if (q) pernas.push([k, ...q, -q[1], -q[0]]); }
        else if (L[k].length === 2) pernas.push([k, ...L[k][0], ...L[k][1]]);
      }
      // duas classes: a perna para na barra da túnica, onde a largura dá um pulo
      if (/^[a-z]+x[a-z]+-/.test(n)) { const i = pernas.findIndex((q, j) => j && [1, 3].some(z => q[z + 1] - q[z] > pernas[j - 1][z + 1] - pernas[j - 1][z] + 6 || q[z + 1] - q[z] < (pernas[j - 1][z + 1] - pernas[j - 1][z]) * .6)); if (i > 0) pernas.length = i; }
      // roupa até o chão junta os dois pés: separa no meio e imagina as pernas
      if (pe[0][1] > -8 || pe[1][0] < 8) {
        const e = Math.min(pe[0][0], pe[1][0]), d = Math.max(pe[0][1], pe[1][1]);
        if (e < 0 && d > 0) { pe[0] = [Math.max(e, -98), -14, pe[0][2]]; pe[1] = [14, Math.min(d, 98), pe[1][2]]; }
      }
      if (!pernas.length) for (let k = 6; k <= 32; k += 2) pernas.push([k, pe[0][0] + 14, -14, 14, pe[1][1] - 14]);
      // braços colados no tronco: usa os lados do Guerreiro da mesma mistura
      if (!t.length && /_|x/.test(n)) t.push(...R[n.replace(/^[a-z]+/, 'barbaro')].t);
      R[n] = { t, pe, pernas };
    }
  } finally { await b.close(); }
  fs.writeFileSync(path.join(raiz, 'medidas.js'), `// Gerado por arte/medir-corpos.js. t: lados do tronco [altura %, esq, dir] da axila para baixo; pe: [esq, dir, base]; pernas: [altura %, perna esq, perna dir]\nconst MEDIDAS = {\n${Object.entries(R).map(([k, v]) => `  '${k}': ${JSON.stringify(v)}`).join(',\n')}\n};\n`);
  console.log(Object.entries(R).map(([k, v]) => `${k} t:${v.t.slice(0, 2).join('|')} … ${v.t[v.t.length - 1]} pés ${v.pe.join('|')} pernas ${v.pernas.length && v.pernas[0][0] + '-' + v.pernas[v.pernas.length - 1][0]}`).join('\n'));
})();
