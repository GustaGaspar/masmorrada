// Punho fechado por cima de um cabo deitado (armas de duas mãos): aproveita o dorso da mao-solta e pinta os dedos dobrados
// Uso: node arte/montar-mao-barra.js   (PLAYWRIGHT: caminho do pacote)
const fs = require('fs'), path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const dir = path.join(__dirname, '..', 'img', 'vestir-g');
(async () => {
  const b = await chromium.launch({ headless: true });
  try {
    const p = await b.newPage();
    const v = await p.evaluate(async u => {
      const im = new Image(); im.src = u; await im.decode();
      const c = document.createElement('canvas'); c.width = im.width; c.height = 520; const x = c.getContext('2d');
      x.save(); x.beginPath(); [[0, 0], [im.width, 0], [im.width, 200], [288, 262], [282, 320], [0, 320]].forEach(([a, y], i) => x[i ? 'lineTo' : 'moveTo'](a, y)); x.clip(); x.drawImage(im, 0, 0); x.restore();
      x.lineJoin = x.lineCap = 'round';
      // do mindinho ao indicador: esq, dir, topo, base
      [[14, 82, 292, 470], [76, 150, 300, 496], [144, 220, 300, 500], [214, 284, 288, 484]].forEach(([e, d, t, z]) => {
        const m = (e + d) / 2, P = new Path2D(); P.moveTo(e + 4, t + 26); P.quadraticCurveTo(m, t - 22, d - 4, t + 26); P.lineTo(d, z - 34); P.quadraticCurveTo(d - 3, z, m, z); P.quadraticCurveTo(e + 3, z, e, z - 34); P.closePath();
        const g = x.createLinearGradient(0, t, 0, z); g.addColorStop(0, '#fffafa'); g.addColorStop(.5, '#fff6f5'); g.addColorStop(.78, '#e6cfce'); g.addColorStop(1, '#bd9c9d'); x.fillStyle = g; x.fill(P);
        x.save(); x.clip(P); x.fillStyle = 'rgba(190,155,157,.45)'; x.fillRect(e, t + 30, 13, z); x.restore();
        x.strokeStyle = '#1c1010'; x.lineWidth = 9; x.beginPath(); x.moveTo(e + 4, t + 34); x.lineTo(e, z - 34); x.quadraticCurveTo(e + 3, z, m, z); x.quadraticCurveTo(d - 3, z, d, z - 34); x.lineTo(d - 4, t + 34); x.stroke();
        x.lineWidth = 5; x.beginPath(); x.moveTo(m - 15, t + 92); x.quadraticCurveTo(m, t + 99, m + 15, t + 92); x.stroke();
      });
      return c.toDataURL('image/webp', .95).split(',')[1];
    }, 'data:image/webp;base64,' + fs.readFileSync(path.join(dir, 'mao-solta.webp')).toString('base64'));
    fs.writeFileSync(path.join(dir, 'mao-barra.webp'), Buffer.from(v, 'base64'));
  } finally { await b.close(); }
})();
