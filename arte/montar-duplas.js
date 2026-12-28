// Recorta os heróis de duas classes (uma folha por raça e sexo, 10 roupas) e junta as medidas no pecas.js
// Uso: node arte/montar-duplas.js <pasta com vestir/*.png>   (depois do montar-vestir.js; PLAYWRIGHT: caminho do pacote)
const fs = require('fs'), path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const raiz = path.join(__dirname, '..'), origem = path.join(process.argv[2], 'vestir');
const arq = path.join(raiz, 'pecas.js'), PECAS = new Function(fs.readFileSync(arq, 'utf8') + ';return PECAS')();
// ordem das roupas na folha
const PARES = ['barbaroxfeiticeiro', 'barbaroxladino', 'clerigoxbarbaro', 'bardoxbarbaro', 'ladinoxfeiticeiro', 'clerigoxfeiticeiro', 'bardoxfeiticeiro', 'clerigoxladino', 'bardoxladino', 'bardoxclerigo'];
const RACAS = ['humano', 'elfo', 'anao', 'gnomo', 'gnome', 'orc', 'draconato', 'minotauro', 'anao_draconato', 'anao_elfo', 'anao_gnome', 'anao_gnomo', 'anao_minotauro', 'anao_orc', 'draconato_elfo', 'draconato_gnome', 'draconato_gnomo', 'draconato_minotauro', 'draconato_orc', 'elfo_gnome', 'elfo_gnomo', 'elfo_minotauro', 'elfo_orc', 'gnome_gnomo', 'gnome_minotauro', 'gnome_orc', 'gnomo_minotauro', 'gnomo_orc', 'minotauro_orc'];
// figuras repetidas na folha, que ficam de fora
const REPETE = { 'elfo-m': [5, 9], 'draconato_elfo-m': [8], 'draconato_gnomo-m': [4, 9] };
// cinto que se confunde com a tira cruzada do peito
const CINTO = { 'anao_gnome-m': 44.4, 'anao_minotauro-m': 41.6, 'anao_gnomo-f': 47, 'gnomo_orc-f': 49.5 };
// rosto medido na 1ª figura de cada folha: [cabelo esq, dir, testa, rosto esq, dir, queixo, gola, topo]; o cinto é achado sozinho
let ROSTO = {}; try { ROSTO = JSON.parse(fs.readFileSync(path.join(__dirname, 'rosto-duplas.json'), 'utf8')); } catch (e) { /* ainda não medido */ }
const grava = (n, d) => fs.writeFileSync(path.join(raiz, 'img/herois', n + '.webp'), Buffer.from(d, 'base64'));
(async () => {
  const b = await chromium.launch({ headless: true }), fila = RACAS.flatMap(r => ['m', 'f'].map(s => r + '-' + s)).filter(n => fs.existsSync(path.join(origem, `duo-${n}.png`))), avisos = [];
  const faz = async p => { while (fila.length) {
    const n = fila.shift(), alto = (PECAS.corpos['novato-' + n] || PECAS.corpos['novato-humano1' + n.slice(-2)]).h;
    const R = await p.evaluate(async ([u, alto, W, A, CH, pula, bx, ro, teto]) => {
      const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; return [c, x]; };
      const im = new Image(); im.src = u; await im.decode(); const w = im.width, h = im.height, [k, x] = tela(w, h); x.drawImage(im, 0, 0);
      const I = x.getImageData(0, 0, w, h), d = I.data;
      for (let o = 0; o < d.length; o += 4) { const m = Math.min(d[o], d[o + 2]) - d[o + 1]; if (m <= 26) continue; const a = Math.max(0, 1 - (m - 26) / 160); if (a < .06) { d[o + 3] = 0; continue; }
        for (const j of [0, 2]) d[o + j] = Math.max(0, Math.min(255, (d[o + j] - (1 - a) * 255) / a)); d[o + 1] = Math.min(255, d[o + 1] / a); const m2 = Math.min(d[o], d[o + 2]) - d[o + 1]; if (m2 > 0) { d[o] -= m2; d[o + 2] -= m2; } d[o + 3] = 255 * a; }
      x.putImageData(I, 0, 0);
      // cada figura é um pedaço ligado
      const id = new Int32Array(w * h), C = [];
      for (let q = 0; q < w * h; q++) { if (id[q] || d[q * 4 + 3] < 120) continue; const c = { n: 0, x0: w, x1: 0, y0: h, y1: 0, id: C.length + 1 }; C.push(c); const f = [q]; id[q] = c.id;
        while (f.length) { const a = f.pop(), X = a % w, Y = a / w | 0; c.n++; c.x0 = Math.min(c.x0, X); c.x1 = Math.max(c.x1, X); c.y0 = Math.min(c.y0, Y); c.y1 = Math.max(c.y1, Y); for (const t of [X ? a - 1 : -1, X < w - 1 ? a + 1 : -1, a - w, a + w]) if (t >= 0 && t < w * h && !id[t] && d[t * 4 + 3] >= 120) { id[t] = c.id; f.push(t); } } }
      let G = C.filter(c => c.n > 9000).sort((a, b) => (a.y0 > h * .35) - (b.y0 > h * .35) || a.x0 - b.x0).filter((_, i) => !pula.includes(i));
      if (G.length !== 10) return 'figuras: ' + G.length;
      const borda = G.map((c, i) => c.x0 < 1 || c.x1 > w - 2 || c.y0 < 1 || c.y1 > h - 2 ? i : -1).filter(i => i >= 0), es = alto / G.map(c => c.y1 - c.y0 + 1).sort((a, b) => a - b)[5];
      const F = G.map(c => { const cw = c.x1 - c.x0 + 5, ch = c.y1 - c.y0 + 5, [r, y] = tela(cw, ch); y.drawImage(k, 2 - c.x0, 2 - c.y0); const J = y.getImageData(0, 0, cw, ch);
        for (let q = 0; q < cw * ch; q++) { const X = q % cw + c.x0 - 2, Y = (q / cw | 0) + c.y0 - 2; let ok = 0; for (let j = -1; j < 2; j++) for (let e = -1; e < 2; e++) if (X + e >= 0 && X + e < w && Y + j >= 0 && Y + j < h && id[(Y + j) * w + X + e] === c.id) ok = 1; if (!ok) J.data[q * 4 + 3] = 0; } y.putImageData(J, 0, 0);
        const H = Math.round((c.y1 - c.y0 + 1) * es), LW = Math.round((c.x1 - c.x0 + 1) * es), [z, v] = tela(LW, H); v.drawImage(r, 2, 2, cw - 4, ch - 4, 0, 0, LW, H); return z; });
      let ref = null; const conta = [];
      const L = F.map((f, i) => {
        const w = f.width, h = f.height, D = f.getContext('2d').getImageData(0, 0, w, h).data, op = (x, y) => D[(y * w + x) * 4 + 3] > 120;
        // meio do corpo pelos pés; mãos = parte de baixo do braço mais de fora (acima da ponta da cauda)
        let a = w, z = 0; for (let y = h * .965 | 0; y < h; y++) for (let x = 0; x < w; x++) if (op(x, y)) { a = Math.min(a, x); z = Math.max(z, x); }
        const cx = (a + z) / 2, r = h * .047; let e = w, dd = 0; for (let y = h * (bx ? .5 : .46) | 0; y < h * (bx ? .66 : .6); y++) for (let x = 0; x < w; x++) if (op(x, y)) { e = Math.min(e, x); dd = Math.max(dd, x); }
        const mao = s => { const x = Math.round(s < 0 ? e + r * .9 : dd - r * .9); let y = h * (bx ? .7 : .655) | 0; while (y > h * .35 && !op(x, y)) y--; return [Math.round(x - cx), Math.round(y - r - h)]; };
        const lg = Array.from({ length: 20 }, (_, i) => { const y = Math.min(h - 1, h - 1 - Math.round(h * i / 20)); let l = cx | 0, r2 = l; if (!op(l, y)) return 0; while (l > 0 && op(l - 1, y)) l--; while (r2 < w - 1 && op(r2 + 1, y)) r2++; return r2 - l; });
        const [c, x] = tela(W, A); x.drawImage(f, Math.round(W / 2 - cx), CH - h);
        const m = { h, pe: z - a, e: mao(-1), d: mao(1), lg };
        if (ro) {
          // a cabeça é a mesma nas 10: acha o quanto ela andou em relação à 1ª
          const hc = Math.round(h * (100 - ro[5]) / 100), px = (X, y) => { const u = Math.round(cx + X); return u < 0 || u >= w || y < 0 || y >= h ? [0, 0, 0, 0] : D.slice((y * w + u) * 4, (y * w + u) * 4 + 4); };
          let dx = 0, dy = 0; if (!ref) ref = { px, h }; else { let best = 1e15; for (let v = -8; v <= 8; v += 2) for (let u = -14; u <= 14; u += 2) { let s = 0; for (let y = 4; y < hc; y += 5) for (let X = ro[3]; X <= ro[4]; X += 5) { const p = ref.px(X, y), q = px(X + u, y + v); s += Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2]); } if (s < best) { best = s; dx = u; dy = v; } } }
          const alt = v => +(100 - ((100 - v) * ref.h / 100 + dy) / h * 100).toFixed(1); m.r = ro.map((v, j) => [0, 1, 3, 4].includes(j) ? v + dx : alt(v));
          conta.push([dx, dy]); m.marrom = y => { let s = 0; for (let j = -1; j <= 1; j++) for (let X = -24; X <= 24; X += 2) { const q = px(X, y + j * 3); if (q[3] > 200 && q[0] > q[2] * 1.5 && q[0] < 150 && q[0] > 45 && q[1] < q[0] * .75) s++; } return s; };
        }
        const q = ro ? Math.max(h * .3, h * (100 - m.r[5]) / 100 * 1.32) : h * .45, [rt, y] = tela(144, 144), mx = ro ? (m.r[0] + m.r[1]) / 2 : 0; y.drawImage(f, cx + mx - q / 2, ro ? h * (100 - m.r[5]) / 100 + h * .07 - q : -q * .06, q, q, 0, 0, 144, 144);
        const s = (c, v) => c.toDataURL('image/webp', v).split(',')[1]; return [s(c, .9), m, s(rt, .88)];
      });
      // cinto de couro: a linha com mais marrom no meio do corpo; primeiro a da folha, depois a de cada roupa perto dela
      if (ro) { const M = L.map(q => q[1]), melhor = (I, de, ate) => { let v = 0, onde = 0; for (let f = de; f <= ate; f += .4) { const s = I.reduce((t, i) => t + M[i].marrom(Math.round(M[i].h * (1 - f / 100))), 0); if (s > v) { v = s; onde = f; } } return [onde, v / I.length]; }, [folha] = teto ? [teto] : melhor([4, 5, 7, 8], 34, 60);
        M.forEach((m, i) => { const [f, v] = [0, 1, 3, 6, 9].includes(i) ? [folha, 0] : melhor([i], folha - 3.5, folha + 3.5); m.r[8] = +(v > 30 ? f : folha).toFixed(1); }); M.forEach(m => delete m.marrom); }
      return { borda, L, conta };
    }, ['data:image/png;base64,' + fs.readFileSync(path.join(origem, `duo-${n}.png`)).toString('base64'), alto, PECAS.L, PECAS.A, PECAS.CHAO, REPETE[n] || [], /gnom|anao/.test(n), ROSTO[n], CINTO[n]]);
    if (typeof R === 'string') { avisos.push(n + ' ' + R); continue; }
    if (R.borda.length) avisos.push(n + ' encosta na borda: ' + R.borda);
    if (R.conta.some(q => Math.abs(q[0]) > 11 || Math.abs(q[1]) > 7)) avisos.push(n + ' cabeça andou muito: ' + R.conta.join(' '));
    R.L.forEach(([img, m, rt], i) => { const k = PARES[i] + '-' + n; PECAS.corpos[k] = m; grava(k, img); grava(k + '-r', rt); });
  } };
  try { await Promise.all([1, 2, 3, 4, 5, 6].map(async () => faz(await b.newPage()))); } finally { await b.close(); }
  const nomes = RACAS.flatMap(r => ['m', 'f'].flatMap(s => PARES.map(c => `${c}-${r}-${s}`))), corpos = {}; for (const k in PECAS.corpos) if (!nomes.includes(k)) corpos[k] = PECAS.corpos[k]; for (const k of nomes) if (PECAS.corpos[k]) corpos[k] = PECAS.corpos[k];
  fs.writeFileSync(arq, `// Gerado por arte/montar-vestir.js e arte/montar-duplas.js: medidas dos corpos (altura e mãos, a partir dos pés; r = rosto das duas classes) e das peças\nconst PECAS = { V: '${Date.now().toString(36)}', L: ${PECAS.L}, A: ${PECAS.A}, CHAO: ${PECAS.CHAO},\n  corpos: ${JSON.stringify(corpos)},\n  pecas: ${JSON.stringify(PECAS.pecas)} };\n`);
  console.log(Object.keys(corpos).length, 'corpos;', avisos.join(' | ') || 'sem avisos');
})();
