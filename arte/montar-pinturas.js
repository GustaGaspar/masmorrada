// Prepara as pinturas: corta em 4:3, reduz para webp e refaz a lista pinturas.js
// img/medias e img/salas-m são as versões de celular: img/grandes, img/salas e a capa reduzidas para 1320 de largura (ffmpeg, webp 78)
// Uso: node arte/montar-pinturas.js <pasta com cartas/*.png e salas/*.png>
// As versões grandes (cena, carta ampliada, salas) saem do arte/ampliar.js, que roda antes deste.
// O nome do arquivo é o nome da carta sem acento (ex.: vampiro-vegano.png). PLAYWRIGHT: caminho do pacote.
const fs = require('fs'), path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const R = require('../regras.js'), raiz = path.join(__dirname, '..'), origem = process.argv[2];
const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// recortes à mão: centro x, centro y (0 a 1) e zoom
const CORTE = fs.existsSync(path.join(origem, 'cortes.json')) ? JSON.parse(fs.readFileSync(path.join(origem, 'cortes.json'), 'utf8')) : {};
// cartas do modo Todos Juntos, que não estão no baralho
const FORA = ['Cochilo da Masmorra', ...R.CHEFES.map(k => k[0])];
(async () => {
  const B = R.baralhos(), nomes = [...new Set([...[...B.portas, ...B.tes].map(c => c.nome), ...FORA])], porSlug = new Map(nomes.map(n => [slug(n), n]));
  const b = await chromium.launch({ headless: true });
  try {
    const p = await b.newPage();
    for (const [sub, W, H, q, dest] of [['cartas', 640, 480, .82]]) {
      const de = path.join(origem, sub), para = path.join(raiz, 'img', dest || sub);
      if (!fs.existsSync(de)) continue;
      fs.mkdirSync(para, { recursive: true });
      for (const f of fs.readdirSync(de).filter(f => f.endsWith('.png'))) {
        const s = f.slice(0, -4), sai = path.join(para, s + '.webp'), ent = path.join(de, f);
        if (sub === 'cartas' && !porSlug.has(s)) { console.log('SEM CARTA:', s); continue; }
        if (fs.existsSync(sai) && fs.statSync(sai).mtimeMs > fs.statSync(ent).mtimeMs && !CORTE[s]) continue;
        const d = await p.evaluate(async ([u, W, H, q, k]) => {
          const im = new Image(); im.src = u; await im.decode(); H = H || Math.round(W * im.height / im.width);
          const [cx, cy, z] = k || [.5, .5, 1], e = Math.min(im.width / W, im.height / H) / z, w = W * e, h = H * e;
          const x0 = Math.max(0, Math.min(im.width - w, im.width * cx - w / 2)), y0 = Math.max(0, Math.min(im.height - h, im.height * cy - h / 2));
          const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
          x.drawImage(im, x0, y0, w, h, 0, 0, W, H); return c.toDataURL('image/webp', q).split(',')[1];
        }, ['data:image/png;base64,' + fs.readFileSync(ent).toString('base64'), W, H, q, CORTE[s]]);
        fs.writeFileSync(sai, Buffer.from(d, 'base64'));
      }
    }
  } finally { await b.close(); }
  const lista = sub => { const d = path.join(raiz, 'img', sub); return fs.existsSync(d) ? fs.readdirSync(d).filter(f => f.endsWith('.webp')).map(f => f.slice(0, -5)).sort() : []; };
  const cartas = {}; for (const s of lista('cartas')) if (porSlug.has(s)) cartas[porSlug.get(s)] = s;
  const versao = Date.now().toString(36);
  fs.writeFileSync(path.join(raiz, 'pinturas.js'), `// Gerado por arte/montar-pinturas.js: cartas e salas com ilustração pintada
(function (G) {
'use strict';
const V = '${versao}', eu = G.document && document.currentScript, BASE = eu ? eu.src.replace(/pinturas\\.js.*$/, '') : '';
const CARTAS = ${JSON.stringify(cartas, null, 1)};
const SALAS = ${JSON.stringify(lista('salas'))};
const GRANDES = new Set(${JSON.stringify(lista('grandes'))});
const A = G.Arte, antes = A.ilustracao;
// a pintura própria vem primeiro; sem ela, usa a de outra carta (c.arte)
const slug = c => c && (CARTAS[c.nome] || CARTAS[c.arte]);
A.pintura = c => slug(c) ? BASE + 'img/cartas/' + slug(c) + '.webp?v=' + V : '';
A.pinturaGrande = c => GRANDES.has(slug(c)) ? BASE + (G.LEVE ? 'img/medias/' : 'img/grandes/') + slug(c) + '.webp?v=' + V : A.pintura(c);
A.salaPintada = t => SALAS.includes(t) ? BASE + (G.LEVE ? 'img/salas-m/' : 'img/salas/') + t + '.webp?v=' + V : '';
A.ilustracao = c => A.pintura(c) || antes(c);
// baixa as imagens aos poucos, para a carta não aparecer vazia no meio da partida
A.baixarPinturas = () => {
  if (navigator.connection && navigator.connection.saveData) return; // economia de dados ligada
  const L = [...SALAS.map(A.salaPintada), ...Object.keys(CARTAS).map(nome => A.pintura({ nome }))]; let i = 0;
  const vai = () => { if (i >= L.length) return; const im = new Image(); im.onload = im.onerror = vai; im.src = L[i++]; };
  for (let k = 0; k < 3; k++) vai();
};
})(typeof window !== 'undefined' ? window : globalThis);
`);
  console.log('cartas pintadas:', Object.keys(cartas).length, 'de', nomes.length, '· salas:', lista('salas').length);
  console.log('faltam:', nomes.filter(n => !cartas[n]).join(', '));
})();
