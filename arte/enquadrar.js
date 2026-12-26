// Dá mais espaço em volta do desenho: a carta em pé mostra só o meio da pintura, e o texto cobre a parte de baixo
// Uso: node arte/enquadrar.js <entrada.png> <saida.png> <centro x 0-1> <sobra em cima> <sobra embaixo> [proporção]   (sobras em partes da altura; PLAYWRIGHT: caminho do pacote)
const fs = require('fs'), { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const [, , ent, sai, ...n] = process.argv, [cx, topo, baixo, prop = 4 / 3] = n.map(Number);
(async () => {
  const b = await chromium.launch({ headless: true });
  try {
    const p = await b.newPage(), d = await p.evaluate(async ([u, cx, topo, baixo, prop]) => {
      const im = new Image(); im.src = u; await im.decode();
      const w = im.width, h = im.height, H = Math.round(h * (1 + topo + baixo)), W = Math.round(H * prop), X = Math.round(W / 2 - w * cx), Y = Math.round(h * topo);
      const tela = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return [c, c.getContext('2d')]; };
      // fundo: a beirada da pintura esticada para os lados e bem desfocada
      const [e, ex] = tela(), bx = w * .02, by = h * .02, D = Math.max(0, W - X - w), B = Math.max(0, H - Y - h);
      for (const [sx, sw, dx, dw] of [[0, bx, 0, X], [0, w, X, w], [w - bx, bx, X + w, D]]) for (const [sy, sh, dy, dh] of [[0, by, 0, Y], [0, h, Y, h], [h - by, by, Y + h, B]]) if (dw > 0 && dh > 0) ex.drawImage(im, sx, sy, sw, sh, dx, dy, dw, dh);
      const [c, x] = tela(); x.filter = `blur(${h * .045}px)`; x.drawImage(e, 0, 0); x.filter = 'none';
      // a pintura entra por cima, com a beirada esfumada só onde sobrou espaço
      const [k, y] = tela(); y.drawImage(im, X, Y); y.globalCompositeOperation = 'destination-in'; const f = h * .09;
      const some = (x0, y0, x1, y1) => { const g = y.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, 'transparent'); g.addColorStop(1, '#000'); y.fillStyle = g; y.fillRect(0, 0, W, H); };
      if (X > 0) some(X, 0, X + f, 0); if (X + w < W) some(X + w, 0, X + w - f, 0); if (Y > 0) some(0, Y, 0, Y + f * .5); if (Y + h < H) some(0, Y + h, 0, Y + h - f * .6);
      x.drawImage(k, 0, 0);
      const g = x.createLinearGradient(0, Y + h * .96, 0, H); g.addColorStop(0, 'rgba(10,6,8,0)'); g.addColorStop(1, 'rgba(10,6,8,.85)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      return c.toDataURL('image/png').split(',')[1];
    }, ['data:image/png;base64,' + fs.readFileSync(ent).toString('base64'), cx, topo, baixo, prop || 4 / 3]);
    fs.writeFileSync(sai, Buffer.from(d, 'base64'));
  } finally { await b.close(); }
})();
