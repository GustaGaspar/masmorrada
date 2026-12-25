// Prepara as mãos que seguram os itens: tira o bastão verde, deixa a pele neutra (o jogo tinge na cor de cada herói) e separa o anel
// Uso: node arte/montar-maos.js <maos.png> <pes.png>   (PLAYWRIGHT: caminho do pacote)
const fs = require('fs'), path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const dest = path.join(__dirname, '..', 'img', 'vestir-g');
(async () => {
  const b = await chromium.launch({ headless: true });
  try {
    const p = await b.newPage();
    const R = await p.evaluate(async u => {
      const im = new Image(); im.src = u; await im.decode(); const w = im.width, h = im.height, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
      const I = x.getImageData(0, 0, w, h), d = I.data, P = (a, y) => (y * w + a) * 4;
      // fundo magenta
      for (let o = 0; o < d.length; o += 4) { const m = Math.min(d[o], d[o + 2]) - d[o + 1]; const X = o / 4 % w, Y = o / 4 / w | 0; if (X > 965 && X < 1022 && Y > 558 && Y < 606) continue; if (m > 20) { const a = Math.max(0, 1 - (m - 20) / 190); if (a < .08) { d[o + 3] = 0; continue; } d[o] = Math.max(0, (d[o] - (1 - a) * 255) / a); d[o + 2] = Math.max(0, (d[o + 2] - (1 - a) * 255) / a); d[o + 1] = Math.min(255, d[o + 1] / a); d[o + 3] = 255 * a; } }
      const lisa = [232, 166, 130], escura = a => d[a] + d[a + 1] + d[a + 2] < 400, mistura = (o, a, z, t) => { const A = escura(a), Z = escura(z); for (let k = 0; k < 3; k++) { const p = A ? lisa[k] : d[a + k], q = Z ? lisa[k] : d[z + k]; d[o + k] = p + (q - p) * t; } d[o + 3] = 255; };
      // bastão em pé: pele por trás e nada embaixo do punho
      for (let y = 0; y < h; y++) for (let a = 184; a <= 238; a++) { if (y >= 110 && y < 342) { if (y > 334 && !(d[P(a, y) + 1] > d[P(a, y)] + 12)) continue; mistura(P(a, y), P(181, y), P(241, y), (a - 184) / 54); } else if (y > 623 || y > 612 && d[P(a, y) + 1] > d[P(a, y)] + 12) d[P(a, y) + 3] = 0; }
      // bastão inclinado: direção do bastão e distância até o eixo dele
      const ux = 400 / 687, uy = -562 / 687;
      for (let y = 130; y < 760; y++) for (let a = 415; a < 880; a++) {
        const v = (a - 635) * uy * -1 + (y - 455) * ux, t = (a - 635) * ux + (y - 455) * uy, o = P(a, y); if (Math.abs(v) > 27) continue;
        const verde = d[o + 1] > d[o] + 12;
        if (t > 208 || t < -152) { d[o + 3] = 0; continue; }
        if (t < -118 && (verde || t < -142)) { d[o + 3] = 0; continue; }
        if (t > 128 && (verde || t > 142)) { const q = (v + 27) / 54, A = P(Math.round(a - (v + 28) * -uy), Math.round(y - (v + 28) * ux)), Z = P(Math.round(a + (28 - v) * -uy), Math.round(y + (28 - v) * ux)); if (d[A + 3] > 200 && d[Z + 3] > 200) mistura(o, A, Z, q); else d[o + 3] = 0; }
      }
      x.putImageData(I, 0, 0);
      // contorno do polegar que o bastão cobria
      x.globalCompositeOperation = 'destination-over'; x.fillStyle = 'rgb(232,166,130)'; x.beginPath(); [[690, 262], [733, 281], [768, 322], [748, 350], [690, 312]].forEach(([a, y], i) => x[i ? 'lineTo' : 'moveTo'](a, y)); x.fill(); x.globalCompositeOperation = 'source-over';
      x.strokeStyle = '#1c1010'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(520, 546); x.lineTo(572, 584); x.stroke(); x.beginPath(); x.moveTo(728, 280); x.quadraticCurveTo(752, 292, 768, 322); x.stroke();
      const anel = [952, 552, 84, 60], corta = (X, Y, W, H, f) => { const k = document.createElement('canvas'); k.width = W; k.height = H; const z = k.getContext('2d', { willReadFrequently: true }); z.drawImage(c, X, Y, W, H, 0, 0, W, H); const J = z.getImageData(0, 0, W, H); f(J.data, X, Y, W); z.putImageData(J, 0, 0); return k.toDataURL('image/webp', .95).split(',')[1]; };
      // anel: dourado, rosa e os contornos dele
      const contorno = [[958, 572], [972, 570], [974, 560], [984, 558], [992, 563], [1002, 558], [1016, 562], [1016, 571], [1030, 576], [1029, 602], [1010, 597], [994, 604], [978, 595], [958, 600]], C = new Path2D(); contorno.forEach(([a, y], i) => C[i ? 'lineTo' : 'moveTo'](a, y)); C.closePath();
      const so = document.createElement('canvas'); so.width = w; so.height = h; const s = so.getContext('2d'); s.clip(C); s.drawImage(c, 0, 0); const k = document.createElement('canvas'); k.width = anel[2]; k.height = anel[3]; k.getContext('2d').drawImage(so, -anel[0], -anel[1]);
      const kx = k.getContext('2d'), G = kx.getImageData(0, 0, k.width, k.height), g = G.data; for (let o = 0; o < g.length; o += 4) { const r = g[o + 2] / g[o]; if (g[o] > 130 && r > .56 && r < .88 && g[o + 2] < g[o + 1]) g[o + 3] = 0; } kx.putImageData(G, 0, 0);
      const aro = k.toDataURL('image/webp', .95).split(',')[1];
      const ref = [246, 190, 154], neutro = (D) => { for (let o = 0; o < D.length; o += 4) { const v = [0, 1, 2].map(q => D[o + q] / ref[q] * 255), l = (v[0] * 3 + v[1] * 5 + v[2]) / 9; for (let q = 0; q < 3; q++) D[o + q] = Math.min(255, l + (v[q] - l) * .5); } };
      return { 'mao-vara': corta(50, 180, 325, 450, neutro), 'mao-cabo': corta(425, 200, 405, 410, neutro), 'mao-solta': corta(900, 200, 330, 600, neutro), aro };
    }, 'data:image/png;base64,' + fs.readFileSync(process.argv[2]).toString('base64'));
    // pé descalço de chinelo (o esquerdo): pele neutra embaixo, chinelo e asa por cima
    Object.assign(R, await p.evaluate(async u => {
      const im = new Image(); im.src = u; await im.decode(); const w = im.width / 2 | 0, h = im.height, faz = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); return [c, x, x.getImageData(0, 0, w, h)]; };
      const [c, x, I] = faz(), d = I.data, [k, y, J] = faz(), g = J.data, ref = [246, 190, 154];
      for (let o = 0; o < d.length; o += 4) {
        const m = Math.min(d[o], d[o + 2]) - d[o + 1]; let a = 1; if (m > 20) { a = Math.max(0, 1 - (m - 20) / 190); if (a < .08) a = 0; else { d[o] = Math.max(0, (d[o] - (1 - a) * 255) / a); d[o + 2] = Math.max(0, (d[o + 2] - (1 - a) * 255) / a); d[o + 1] = Math.min(255, d[o + 1] / a); } }
        const pele = d[o] > d[o + 2] + 14 && d[o] > 70; for (let q = 0; q < 3; q++) g[o + q] = d[o + q]; g[o + 3] = pele ? 0 : 255 * a;
        const v = [0, 1, 2].map(q => d[o + q] / ref[q] * 255), l = (v[0] * 3 + v[1] * 5 + v[2]) / 9; for (let q = 0; q < 3; q++) d[o + q] = pele ? Math.min(255, l + (v[q] - l) * .5) : Math.min(255, l); d[o + 3] = 255 * a;
      }
      x.putImageData(I, 0, 0); y.putImageData(J, 0, 0); const sai = c => c.toDataURL('image/webp', .94).split(',')[1]; return { 'pe-pele': sai(c), 'pe-chinelo': sai(k) };
    }, 'data:image/png;base64,' + fs.readFileSync(process.argv[3]).toString('base64')));
    for (const [n, v] of Object.entries(R)) fs.writeFileSync(path.join(dest, n + '.webp'), Buffer.from(v, 'base64'));
    console.log(Object.entries(R).map(([n, v]) => n + ' ' + v.length).join(', '));
  } finally { await b.close(); }
})();
