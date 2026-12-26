// Gera as versões grandes a partir das imagens já ampliadas 4x (Real-ESRGAN, modelo realesrgan-x4plus-anime, -t 512 -j 1:1:1)
// Confira o resultado: com pouca memória de vídeo o ampliador grava imagens em branco sem avisar
// Uso: node arte/ampliar.js <pasta com cartas/ salas/ ui/ herois/ vestir/ ampliados> <pasta dos originais>   (PLAYWRIGHT: caminho do pacote)
// Saídas: img/grandes, img/salas, img/herois-g, img/vestir-g e img/ui (capa, moldura e folhas). Rode depois arte/montar-pinturas.js.
const fs = require('fs'), path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const [, , de, orig] = process.argv, img = path.join(__dirname, '..', 'img'), R = require('../regras.js'), B = R.baralhos();
const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const cena = new Set(B.portas.filter(c => ['monstro', 'maldicao', 'masmorra'].includes(c.tipo)).map(c => slug(c.nome)));
// cartas do Todos Juntos: fora do baralho, mas também ocupam a tela toda
for (const n of ['Cochilo da Masmorra', ...R.CHEFES.map(k => k[0])]) cena.add(slug(n));
const cortes = JSON.parse(fs.readFileSync(path.join(orig, 'cortes.json'), 'utf8'));
const L = [], pasta = d => fs.readdirSync(path.join(de, d)).filter(f => f.endsWith('.png')).map(f => f.slice(0, -4));
// monstros, maldições e masmorras ocupam a tela toda; as outras cartas só aparecem ampliadas
for (const s of pasta('cartas')) L.push(['cartas/' + s, 'grandes/' + s, ...(cena.has(s) ? [2400, 1600] : [1440, 1080]), .8, cortes[s]]);
for (const s of pasta('salas')) L.push(['salas/' + s, 'salas/' + s, 2528, 1696, .78]);
for (const s of pasta('ui')) L.push(['ui/' + s, 'ui/' + s, 0, 0, s === 'capa' ? .8 : .86]);
for (const d of ['herois', 'vestir']) for (const s of pasta(d)) L.push([d + '/' + s, d + '-g/' + s, 0, 0, .88]);
(async () => {
  const b = await chromium.launch({ headless: true });
  try {
    await Promise.all(Array.from({ length: 5 }, async () => {
      const p = await b.newPage();
      for (let j; (j = L.shift());) {
        const [e, s, W, H, q, k] = j, sai = path.join(img, s + '.webp'); fs.mkdirSync(path.dirname(sai), { recursive: true });
        const d = await p.evaluate(async ([u, W, H, q, k]) => {
          const im = new Image(); im.src = u; await im.decode(); W = W || Math.round(im.width / 2); H = H || Math.round(im.height / 2);
          const [cx, cy, z] = k || [.5, .5, 1], e = Math.min(im.width / W, im.height / H) / z, w = W * e, h = H * e;
          const x0 = Math.max(0, Math.min(im.width - w, im.width * cx - w / 2)), y0 = Math.max(0, Math.min(im.height - h, im.height * cy - h / 2));
          const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
          x.drawImage(im, x0, y0, w, h, 0, 0, W, H); return c.toDataURL('image/webp', q).split(',')[1];
        }, ['data:image/png;base64,' + fs.readFileSync(path.join(de, e + '.png')).toString('base64'), W, H, q, k]);
        fs.writeFileSync(sai, Buffer.from(d, 'base64'));
      }
    }));
  } finally { await b.close(); }
})();
