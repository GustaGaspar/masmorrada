// Prepara as pinturas da interface: ícones, heróis, porta, versos, capa, barra e madeira
// Depois dele rode o arte/ampliar.js, que refaz capa, moldura e folhas no dobro do tamanho
// Uso: node arte/montar-ui.js <pasta com ui/*.png>   (PLAYWRIGHT: caminho do pacote)
const fs = require('fs'), path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const raiz = path.join(__dirname, '..'), origem = path.join(process.argv[2], 'ui');
const ICONES = [
  'espadas bota bau moeda caveira forca aperto diabo pergaminho livro nota corneta ampulheta trofeu porta lupa',
  'troca presente cristal dado sobe relogio sino adaga explosao cartas elmo peitoral luva manoplas mochila globo',
  'capa pocao galinha espelho tomate palmas rindo medo coracao sal mascaras robo medalha raio balao cadeado',
  'tartaruga lebre coroa castelo vento nuvem certo xis anjo cerebro dragao raiva prancheta pare escudo chapeu',
].map(l => l.split(' '));
const b64 = f => 'data:image/png;base64,' + fs.readFileSync(path.join(origem, f + '.png')).toString('base64');
(async () => {
  const b = await chromium.launch({ headless: true });
  try {
    const p = await b.newPage();
    await p.evaluate(() => {
      const W = window;
      W.abre = async u => { const im = new Image(); im.src = u; await im.decode(); return im; };
      W.tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; return [c, x]; };
      W.sai = (c, q) => c.toDataURL('image/webp', q).split(',')[1];
      // tira o fundo magenta e limpa a borda
      W.recorta = async u => {
        const im = await W.abre(u), [c, x] = W.tela(im.width, im.height); x.drawImage(im, 0, 0);
        const D = x.getImageData(0, 0, c.width, c.height), d = D.data;
        for (let i = 0; i < d.length; i += 4) {
          const m = Math.min(d[i], d[i + 2]) - d[i + 1]; if (m <= 34) continue;
          const a = Math.max(0, 1 - (m - 34) / 150);
          if (a <= .04) { d[i + 3] = 0; continue; }
          d[i] = Math.max(0, Math.min(255, (d[i] - (1 - a) * 255) / a)); d[i + 2] = Math.max(0, Math.min(255, (d[i + 2] - (1 - a) * 255) / a)); d[i + 1] = Math.min(255, d[i + 1] / a);
          const m2 = Math.min(d[i], d[i + 2]) - d[i + 1]; if (m2 > 20) { d[i] -= m2 * .8; d[i + 2] -= m2 * .8; }
          d[i + 3] = 255 * a;
        }
        x.putImageData(D, 0, 0); return [c, x, D];
      };
      // separa as figuras de uma folha: cada pedaço solto vai para a célula mais próxima
      W.separa = async (u, nc, nl) => {
        const [c, , D] = await W.recorta(u), w = c.width, h = c.height, d = D.data, marca = new Int32Array(w * h).fill(-1), pilha = new Int32Array(w * h), comp = [];
        for (let s = 0; s < w * h; s++) {
          if (marca[s] >= 0 || d[s * 4 + 3] < 60) continue;
          let n = 0, k = 0, sx = 0, sy = 0, b = [w, h, 0, 0]; pilha[n++] = s; marca[s] = comp.length;
          while (n) {
            const q = pilha[--n], x = q % w, y = q / w | 0; k++; sx += x; sy += y; b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)];
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const t = Y * w + X; if (marca[t] < 0 && d[t * 4 + 3] >= 60) { marca[t] = comp.length; pilha[n++] = t; } }
          }
          const cx = sx / k, cy = sy / k; comp.push({ k, b, cel: Math.min(nl - 1, cy / h * nl | 0) * nc + Math.min(nc - 1, cx / w * nc | 0) });
        }
        const out = [];
        for (let i = 0; i < nc * nl; i++) {
          const L = comp.map((q, id) => [q, id]).filter(([q]) => q.cel === i && q.k > 25), ids = new Set(L.map(x => x[1])), b = L.reduce((a, [q]) => [Math.min(a[0], q.b[0]), Math.min(a[1], q.b[1]), Math.max(a[2], q.b[2]), Math.max(a[3], q.b[3])], [w, h, 0, 0]);
          const W2 = b[2] - b[0] + 5, H2 = b[3] - b[1] + 5, [k, x] = W.tela(W2, H2), I = x.createImageData(W2, H2);
          // borda macia: aceita o ponto se ele ou um vizinho for da figura
          for (let y = 0; y < H2; y++) for (let X = 0; X < W2; X++) {
            const ox = b[0] - 2 + X, oy = b[1] - 2 + y; if (ox < 1 || oy < 1 || ox >= w - 1 || oy >= h - 1) continue;
            const o = oy * w + ox; if (![o, o - 1, o + 1, o - w, o + w].some(t => ids.has(marca[t]))) continue;
            for (let z = 0; z < 4; z++) I.data[(y * W2 + X) * 4 + z] = d[o * 4 + z];
          }
          x.putImageData(I, 0, 0); out.push([k, x]);
        }
        return out;
      };
    });
    const grava = (rel, d) => { const f = path.join(raiz, 'img', rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, Buffer.from(d, 'base64')); };
    // ícones: uma folha só, 8 por linha
    grava('ui/icones.webp', await p.evaluate(async us => {
      const T = 112, [c, x] = tela(T * 8, T * 8); let n = 0;
      for (const u of us) for (const [k] of await separa(u, 4, 4)) {
        const m = T - 8, e = Math.min(m / k.width, m / k.height), w = k.width * e, h = k.height * e;
        x.drawImage(k, (n % 8) * T + (T - w) / 2, (n >> 3) * T + (T - h) / 2, w, h); n++;
      }
      return sai(c, .86);
    }, [1, 2, 3, 4].map(i => b64('icones' + i))));
    // porta: moldura com o vão vazado e as duas folhas
    const P = await p.evaluate(async u => {
      const im = await abre(u), w = im.width, h = im.height, V = [416, 128, 852, 756];
      const vao = x => { x.beginPath(); x.moveTo(420, 754); x.lineTo(420, 340); x.bezierCurveTo(424, 230, 510, 134, 633, 133); x.bezierCurveTo(758, 134, 843, 230, 847, 340); x.lineTo(847, 754); x.closePath(); };
      const [c, x] = tela(w, h); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'destination-out'; vao(x); x.fill();
      const folha = (x0, x1) => { const [k, y] = tela(x1 - x0, V[3] - V[1]); y.translate(-x0, -V[1]); vao(y); y.clip(); y.drawImage(im, 0, 0); return sai(k, .86); };
      const [t, z] = tela(w, h); z.drawImage(im, 0, 0);
      return [sai(c, .84), folha(V[0], 634), folha(634, V[2]), sai(t, .82)];
    }, b64('porta'));
    ['moldura', 'folha-e', 'folha-d', 'porta'].forEach((n, i) => grava(`ui/${n}.webp`, P[i]));
    const corta = (f, x, y, w, h, W, H, q) => p.evaluate(async ([u, x, y, w, h, W, H, q]) => { const im = await abre(u), [c, k] = tela(W, H); k.drawImage(im, x * im.width, y * im.height, w * im.width, h * im.height, 0, 0, W, H); return sai(c, q); }, [b64(f), x, y, w, h, W, H, q]);
    // versos em 1:1,4 como as cartas
    for (const v of ['porta', 'tes']) grava(`ui/verso-${v}.webp`, await corta('verso-' + v, .012, .03, .976, .94, 400, 560, .82));
    grava('ui/capa.webp', await corta('capa', 0, 0, 1, 1, 1264, 848, .82));
    grava('ui/madeira.webp', await corta('madeira', .03, .03, .94, .94, 512, 512, .8));
    grava('ui/barra.webp', await p.evaluate(async u => { const [c] = await recorta(u), [k, x] = tela(1220, 230); x.drawImage(c, 22, 292, 1220, 230, 0, 0, 1220, 230); return sai(k, .9); }, b64('barra')));
    fs.writeFileSync(path.join(raiz, 'pintui.js'), `// Gerado por arte/montar-ui.js: ícones pintados
(function (G) {
'use strict';
const V = '${Date.now().toString(36)}', eu = G.document && document.currentScript, BASE = eu ? eu.src.replace(/pintui\\.js.*$/, '') : '';
const ICONES = ${JSON.stringify(ICONES.flat())};
G.PintUI = { ICONES, BASE, ui: n => BASE + 'img/ui/' + n + '.webp?v=' + V };
})(typeof window !== 'undefined' ? window : globalThis);
`);
    console.log('ícones:', ICONES.flat().length);
  } finally { await b.close(); }
})();
