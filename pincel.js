// Pincel da Masmorrada: desenha personagens e objetos por código, no mesmo traço dos heróis.
// Cada desenho é uma função k => {...} numa caixa de 200x200 (chão em y=186, centro em x=100).
// Registro: Arte.desenhos({ 'Nome da Carta': k => {...} }). Uso: Arte.figura(carta, px) devolve um canvas sem fundo.
(function (G) {
'use strict';
const A = G.Arte, { tela, mix, al, rng, ICONES } = A._u;
const TINTA = '#1e120a', DES = {}, PI = Math.PI;
const hex = c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c);

function kit(x, R) {
  const k = { x, R, TINTA, PI, mix, al };
  const lim = p => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); } return [a, b, c, d]; };
  // cor cheia com luz em cima e sombra embaixo
  function tom(cor, y0, y1, o) {
    if (!hex(cor) || (o && o.chapado)) return cor;
    const g = x.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, mix(cor, '#ffffff', .26)); g.addColorStop(.5, cor); g.addColorStop(1, mix(cor, '#000000', .3)); return g;
  }
  function pinta(cor, y0, y1, o) {
    o = o || {}; x.save(); if (o.a != null) x.globalAlpha = o.a;
    if (cor) { x.fillStyle = tom(cor, y0, y1, o); x.fill(); }
    const lw = o.lw == null ? 4 : o.lw;
    if (lw) { x.lineWidth = lw; x.strokeStyle = o.tinta || TINTA; x.lineJoin = x.lineCap = 'round'; x.stroke(); }
    x.restore();
  }
  // curva suave pelos pontos; ponto [x, y, 1] vira canto vivo
  function curva(p, fechado, t) {
    const n = p.length, T = t == null ? 1 : t;
    const P = i => fechado ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
    const tg = i => { const q = P(i); if (q[2]) return [0, 0]; const a = P(i - 1), b = P(i + 1); return [(b[0] - a[0]) * T / 6, (b[1] - a[1]) * T / 6]; };
    x.beginPath(); x.moveTo(p[0][0], p[0][1]);
    for (let i = 0; i < (fechado ? n : n - 1); i++) { const a = P(i), b = P(i + 1), ta = tg(i), tb = tg(i + 1); x.bezierCurveTo(a[0] + ta[0], a[1] + ta[1], b[0] - tb[0], b[1] - tb[1], b[0], b[1]); }
    if (fechado) x.closePath();
  }
  const reto = (p, fechado) => { x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); if (fechado) x.closePath(); };
  function rr(a, b, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }

  // ----- formas (todas com contorno de tinta; o.lw = 0 tira o contorno) -----
  k.blob = (p, cor, o) => { const b = lim(p); curva(p, true, o && o.t); pinta(cor, b[1], b[3], o); return k; };
  k.poli = (p, cor, o) => { const b = lim(p); reto(p, true); pinta(cor, b[1], b[3], o); return k; };
  k.oval = (cx, cy, rx, ry, cor, o) => { x.save(); x.translate(cx, cy); if (o && o.rot) x.rotate(o.rot); x.beginPath(); x.ellipse(0, 0, Math.abs(rx), Math.abs(ry), 0, 0, 7); pinta(cor, -ry, ry, o); x.restore(); return k; };
  k.circ = (cx, cy, r, cor, o) => k.oval(cx, cy, r, r, cor, o);
  k.caixa = (a, b, w, h, r, cor, o) => { x.save(); x.translate(a + w / 2, b + h / 2); if (o && o.rot) x.rotate(o.rot); rr(-w / 2, -h / 2, w, h, r); pinta(cor, -h / 2, h / 2, o); x.restore(); return k; };
  // linha grossa com contorno (braço, perna, rabo, tentáculo, cabo)
  k.traco = (p, cor, larg, o) => {
    o = o || {}; const lw = o.lw == null ? 3.5 : o.lw, faz = () => o.reto ? reto(p) : curva(p, false, o.t);
    x.save(); if (o.a != null) x.globalAlpha = o.a; x.lineJoin = 'round'; x.lineCap = o.ponta || 'round'; faz();
    if (lw) { x.lineWidth = larg + lw * 2; x.strokeStyle = o.tinta || TINTA; x.stroke(); }
    x.lineWidth = larg; x.strokeStyle = cor; x.stroke();
    if (larg >= 9 && hex(cor) && !o.chapado) { x.translate(-larg * .15, -larg * .15); faz(); x.lineWidth = larg * .26; x.strokeStyle = al(mix(cor, '#ffffff', .55), .5); x.stroke(); }
    x.restore(); return k;
  };
  // linha fina sem contorno (rugas, costuras, detalhes)
  k.risco = (p, cor, larg, o) => { x.save(); if (o && o.a != null) x.globalAlpha = o.a; x.lineCap = x.lineJoin = 'round'; if (o && o.reto) reto(p); else curva(p, false, o && o.t); x.lineWidth = larg || 2.5; x.strokeStyle = cor || TINTA; x.stroke(); x.restore(); return k; };
  k.arco = (cx, cy, r, a0, a1, cor, larg) => { x.save(); x.lineCap = 'round'; x.beginPath(); x.arc(cx, cy, r, a0, a1); x.lineWidth = larg || 3; x.strokeStyle = cor || TINTA; x.stroke(); x.restore(); return k; };
  // membro dobrado com mão/pé na ponta
  k.braco = (x1, y1, x2, y2, cor, larg, dobra, mao) => {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy) || 1, q = dobra || 0;
    k.traco([[x1, y1], [mx - dy / d * q, my + dx / d * q], [x2, y2]], cor, larg || 12);
    if (mao !== false) k.circ(x2, y2, (larg || 12) * .68, mao || cor, { lw: 3 });
    return k;
  };
  // desenha só dentro de uma forma (listras, manchas) e refaz o contorno. forma: pontos | {oval:[cx,cy,rx,ry]} | {caixa:[x,y,w,h,r]}
  k.dentro = (forma, fn, o) => {
    const faz = () => { if (Array.isArray(forma)) curva(forma, true, o && o.t); else if (forma.oval) { const v = forma.oval; x.beginPath(); x.ellipse(v[0], v[1], v[2], v[3], 0, 0, 7); } else { const v = forma.caixa; rr(v[0], v[1], v[2], v[3], v[4] || 0); } };
    x.save(); faz(); x.clip(); fn(k); x.restore();
    const lw = o && o.lw != null ? o.lw : 4; if (lw) { faz(); x.save(); x.lineWidth = lw; x.strokeStyle = TINTA; x.lineJoin = 'round'; x.stroke(); x.restore(); }
    return k;
  };
  k.listras = (a, b, w, h, cor, passo, larg, ang) => {
    x.save(); x.translate(a + w / 2, b + h / 2); x.rotate(ang || 0); x.fillStyle = cor; const d = Math.hypot(w, h);
    for (let i = -d; i < d; i += passo || 12) x.fillRect(-d, i, d * 2, larg || (passo || 12) / 2); x.restore(); return k;
  };
  k.bolinhas = (a, b, w, h, cor, passo, r) => { x.fillStyle = cor; const s = passo || 14; for (let j = 0, yy = b; yy < b + h + s; yy += s, j++) for (let xx = a + (j % 2) * s / 2; xx < a + w + s; xx += s) { x.beginPath(); x.arc(xx, yy, r || 2.5, 0, 7); x.fill(); } return k; };
  k.grupo = (o, fn) => { x.save(); x.translate(o.x || 0, o.y || 0); if (o.rot) x.rotate(o.rot); const s = o.s == null ? 1 : o.s; x.scale(o.flip ? -s : s, s); if (o.a != null) x.globalAlpha = o.a; fn(k); x.restore(); return k; };

  // ----- rosto -----
  // o: olhar [dx,dy] (-1..1), cor (branco do olho), iris, pupila ('fenda'|'ponto'), palp 0..1 (pálpebra), pele (cor da pálpebra),
  //    brava 0..1, triste 0..1, lado (-1 esq, 1 dir), fechado (true | 'feliz'), x (olho de nocaute), largo
  k.olho = (cx, cy, r, o) => {
    o = o || {}; const rx = r * (o.largo || .88), ol = o.olhar || [.2, .15], lw = o.lw == null ? 3 : o.lw;
    x.save(); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = TINTA;
    if (o.fechado) { x.lineWidth = 3.2; x.beginPath(); if (o.fechado === 'feliz') x.arc(cx, cy + r * .35, r * .75, 1.15 * PI, 1.85 * PI); else x.arc(cx, cy - r * .35, r * .75, .15 * PI, .85 * PI); x.stroke(); x.restore(); return k; }
    if (o.x) { x.lineWidth = 3.5; x.beginPath(); x.moveTo(cx - r * .6, cy - r * .6); x.lineTo(cx + r * .6, cy + r * .6); x.moveTo(cx + r * .6, cy - r * .6); x.lineTo(cx - r * .6, cy + r * .6); x.stroke(); x.restore(); return k; }
    const olhoF = () => { x.beginPath(); x.ellipse(cx, cy, rx, r, 0, 0, 7); };
    olhoF(); x.fillStyle = o.cor || '#ffffff'; x.fill();
    x.save(); olhoF(); x.clip();
    const px = cx + ol[0] * rx * .42, py = cy + ol[1] * r * .42, pr = r * (o.pupila === 'ponto' ? .2 : .48);
    if (o.iris) { x.fillStyle = o.iris; x.beginPath(); x.arc(px, py, Math.min(r * .74, pr * 1.5), 0, 7); x.fill(); }
    x.fillStyle = o.corPupila || TINTA; x.beginPath(); if (o.pupila === 'fenda') x.ellipse(px, py, r * .17, r * .62, 0, 0, 7); else x.arc(px, py, pr, 0, 7); x.fill();
    if (o.pupila !== 'ponto' && o.brilho !== false) { x.fillStyle = '#fff'; x.beginPath(); x.arc(px + pr * .38, py - pr * .42, pr * .34, 0, 7); x.fill(); }
    const s = o.lado || 1, pele = o.pele || '#8a7a6a';
    if (o.palp) { const yy = cy - r + r * 2 * o.palp; x.fillStyle = pele; x.fillRect(cx - rx - 2, cy - r - 2, rx * 2 + 4, yy - (cy - r - 2)); x.lineWidth = 2.6; x.beginPath(); x.moveTo(cx - rx - 2, yy); x.lineTo(cx + rx + 2, yy); x.stroke(); }
    const inc = o.brava ? o.brava : o.triste ? -o.triste : 0;
    if (inc) { // pálpebra inclinada: brava desce para o nariz, triste desce para fora
      const y1 = cy - r * (.25 + .5 * (1 - Math.abs(inc))) - (inc > 0 ? r * .55 : -r * .05), y2 = y1 + r * 1.0 * Math.abs(inc) * (inc > 0 ? 1 : -1) + (inc > 0 ? 0 : -r * .1);
      const xa = cx + s * (rx + 2), xb = cx - s * (rx + 2); // xa = lado de fora, xb = lado do nariz
      x.fillStyle = pele; x.beginPath(); x.moveTo(xa, cy - r - 3); x.lineTo(xa, y1); x.lineTo(xb, y2); x.lineTo(xb, cy - r - 3); x.closePath(); x.fill();
      x.lineWidth = 3.4; x.beginPath(); x.moveTo(xa, y1); x.lineTo(xb, y2); x.stroke();
    }
    x.restore();
    if (lw) { olhoF(); x.lineWidth = lw; x.stroke(); }
    x.restore(); return k;
  };
  k.olhos = (cx, cy, d, r, o) => { k.olho(cx - d, cy, r, Object.assign({}, o, { lado: -1 })); k.olho(cx + d, cy, r, Object.assign({}, o, { lado: 1 })); return k; };
  // sobrancelha: ang > 0 desce para a direita
  k.sobr = (cx, cy, w, ang, cor, larg) => { x.save(); x.translate(cx, cy); x.rotate(ang || 0); x.lineCap = 'round'; x.lineWidth = larg || 4.5; x.strokeStyle = cor || TINTA; x.beginPath(); x.moveTo(-w / 2, 0); x.lineTo(w / 2, 0); x.stroke(); x.restore(); return k; };
  // tipo: 'sorriso' | 'triste' | 'linha' | 'aberta' | 'grito' | 'dentes'. o: dentes (n em cima), baixo (n embaixo), presas, lingua (false tira), cor
  k.boca = (cx, cy, w, h, tipo, o) => {
    o = o || {}; const a = cx - w / 2, b = cx + w / 2; x.save(); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = TINTA;
    const presas = yy => { if (!o.presas) return; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx + s * w * .3 - 3.2, yy); x.lineTo(cx + s * w * .3, yy + Math.max(6, h * .55)); x.lineTo(cx + s * w * .3 + 3.2, yy); x.closePath(); x.fillStyle = '#fffbe8'; x.fill(); x.lineWidth = 2; x.stroke(); } };
    if (tipo === 'sorriso' || tipo === 'triste' || tipo === 'linha') {
      const s = tipo === 'sorriso' ? 1 : tipo === 'triste' ? -1 : 0;
      x.beginPath(); x.moveTo(a, cy); x.quadraticCurveTo(cx, cy + s * h * 2, b, cy); x.lineWidth = o.lw || 3.5; x.stroke(); presas(cy + (s > 0 ? h * .55 : 0) - 1);
    } else {
      const forma = () => {
        x.beginPath();
        if (tipo === 'grito') x.ellipse(cx, cy, w / 2, h / 2, 0, 0, 7);
        else if (tipo === 'dentes') { x.moveTo(a, cy); x.quadraticCurveTo(cx, cy + h * .45, b, cy); x.quadraticCurveTo(cx, cy + h * 2, a, cy); x.closePath(); }
        else { x.moveTo(a, cy); x.quadraticCurveTo(cx, cy - h * .12, b, cy); x.bezierCurveTo(b, cy + h * 1.3, a, cy + h * 1.3, a, cy); x.closePath(); }
      };
      const y0 = tipo === 'grito' ? cy - h / 2 : cy, y1 = tipo === 'grito' ? cy + h / 2 : cy + h;
      forma(); x.fillStyle = tipo === 'dentes' ? '#fffbe8' : (o.cor || '#4a1218'); x.fill();
      x.save(); forma(); x.clip();
      if (tipo === 'dentes') { x.lineWidth = 2; const n = o.dentes || 6; for (let i = 1; i < n; i++) { const xx = a + w * i / n; x.beginPath(); x.moveTo(xx, y0 - 2); x.lineTo(xx, y1 + h); x.stroke(); } }
      else {
        if (o.lingua !== false) { x.fillStyle = '#e8607a'; x.beginPath(); x.ellipse(cx, y1 + h * .05, w * .3, (y1 - y0) * .42, 0, 0, 7); x.fill(); }
        x.fillStyle = '#fffbe8'; x.lineWidth = 1.6;
        const serra = (n, yy, dir) => { for (let i = 0; i < n; i++) { const t = w / n, xx = a + t * i; x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx + t / 2, yy + dir * Math.max(5, (y1 - y0) * .34)); x.lineTo(xx + t, yy); x.closePath(); x.fill(); x.stroke(); } };
        if (o.dentes) serra(o.dentes, y0 - 1, 1); if (o.baixo) serra(o.baixo, y1 + (tipo === 'grito' ? 0 : -h * .08), -1);
      }
      x.restore(); forma(); x.lineWidth = o.lw || 3.2; x.stroke(); if (tipo !== 'dentes') presas(y0);
    }
    x.restore(); return k;
  };

  // ----- enfeites e objetos prontos -----
  k.luz = (cx, cy, r, cor, a) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, al(cor, a == null ? .6 : a)); g.addColorStop(.4, al(cor, (a == null ? .6 : a) * .4)); g.addColorStop(1, al(cor, 0)); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); return k; };
  k.sombra = (cx, cy, rx, ry) => { x.fillStyle = 'rgba(0,0,0,.38)'; x.beginPath(); x.ellipse(cx, cy, rx, ry || rx * .16, 0, 0, 7); x.fill(); return k; };
  k.estrela = (cx, cy, r, cor, n, o) => { const p = []; n = n || 5; for (let i = 0; i < n * 2; i++) { const a = -PI / 2 + i * PI / n, d = i % 2 ? r * .45 : r; p.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]); } return k.poli(p, cor || '#ffd45a', Object.assign({ lw: 2.5 }, o)); };
  k.brilho = (cx, cy, r, cor) => { x.fillStyle = cor || '#fff8d0'; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, d = i % 2 ? r * .22 : r; x.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); } x.closePath(); x.fill(); return k; };
  k.coracao = (cx, cy, s, cor, o) => { x.beginPath(); x.moveTo(cx, cy + s * .9); x.bezierCurveTo(cx - s * 1.5, cy - s * .1, cx - s * .7, cy - s * 1.1, cx, cy - s * .35); x.bezierCurveTo(cx + s * .7, cy - s * 1.1, cx + s * 1.5, cy - s * .1, cx, cy + s * .9); x.closePath(); pinta(cor || '#ff5a7a', cy - s, cy + s, Object.assign({ lw: 2.5 }, o)); return k; };
  k.gota = (cx, cy, s, cor, o) => { x.beginPath(); x.moveTo(cx, cy - s); x.bezierCurveTo(cx + s * .9, cy, cx + s * .7, cy + s * .8, cx, cy + s * .8); x.bezierCurveTo(cx - s * .7, cy + s * .8, cx - s * .9, cy, cx, cy - s); x.closePath(); pinta(cor || '#8adcff', cy - s, cy + s, Object.assign({ lw: 2.5 }, o)); return k; };
  k.nuvem = (cx, cy, s, cor, o) => k.blob([[cx - s, cy + s * .35], [cx - s * .95, cy - s * .2], [cx - s * .45, cy - s * .55], [cx + s * .1, cy - s * .7], [cx + s * .65, cy - s * .45], [cx + s, cy], [cx + s * .8, cy + s * .4], [cx, cy + s * .5]], cor || '#f0f0f4', Object.assign({ lw: 3 }, o));
  k.fogo = (cx, cy, s, o) => { o = o || {}; const f = (q, c) => k.blob([[cx, cy - s * q], [cx + s * .42 * q, cy - s * .25 * q], [cx + s * .38 * q, cy + s * .2], [cx, cy + s * .34], [cx - s * .38 * q, cy + s * .2], [cx - s * .5 * q, cy - s * .2 * q], [cx - s * .2 * q, cy - s * .45 * q]], c, { lw: q === 1 ? 3 : 0, chapado: true }); f(1, o.cor || '#ff7a1a'); f(.62, o.cor2 || '#ffd23a'); return k; };
  k.fumaca = (cx, cy, s, cor) => { for (const [dx, dy, r] of [[0, 0, 1], [-.7, .3, .7], [.75, .25, .75], [.2, -.7, .7]]) k.circ(cx + dx * s, cy + dy * s, r * s * .6, cor || '#c8c8d0', { lw: 2.5, a: .9 }); return k; };
  k.fedor = (cx, cy, s, cor) => { for (const d of [-1, 0, 1]) k.risco([[cx + d * s * .5, cy], [cx + d * s * .5 + s * .18, cy - s * .33], [cx + d * s * .5 - s * .18, cy - s * .66], [cx + d * s * .5, cy - s]], cor || '#9ad04a', 3.2); return k; };
  k.zzz = (cx, cy, s, cor) => { [[0, 0, 1], [.75, -.8, .75], [1.3, -1.4, .55]].forEach(v => k.txt('Z', cx + v[0] * s, cy + v[1] * s, s * v[2], cor || '#a8c4ff', { lw: 2.5 })); return k; };
  k.nota = (cx, cy, s, cor) => { x.save(); x.strokeStyle = TINTA; x.fillStyle = cor || '#ffd45a'; x.lineWidth = 2.2; x.beginPath(); x.ellipse(cx, cy, s * .38, s * .28, -.4, 0, 7); x.fill(); x.stroke(); x.lineWidth = s * .14; x.strokeStyle = cor || '#ffd45a'; x.beginPath(); x.moveTo(cx + s * .34, cy); x.lineTo(cx + s * .34, cy - s); x.lineTo(cx + s * .8, cy - s * .8); x.stroke(); x.restore(); return k; };
  k.raio = (cx, cy, s, cor) => k.poli([[cx + s * .2, cy - s], [cx - s * .5, cy + s * .1], [cx - s * .05, cy + s * .1], [cx - s * .25, cy + s], [cx + s * .5, cy - s * .2], [cx + s * .05, cy - s * .2]], cor || '#ffe14a', { lw: 2.5 });
  k.veloz = (cx, cy, w, n, cor) => { for (let i = 0; i < (n || 3); i++) k.risco([[cx, cy + i * 9], [cx + w * (1 - i * .22), cy + i * 9]], cor || 'rgba(255,255,255,.75)', 3, { reto: true }); return k; };
  k.moeda = (cx, cy, r, o) => { k.oval(cx, cy, r, r * (o && o.deitada ? .42 : 1), '#f2c23a', { lw: 2.5 }); if (!(o && o.deitada)) { k.arco(cx, cy, r * .62, 0, 7, '#b07a0e', 1.8); k.txt('$', cx, cy + .5, r * 1.1, '#8a5a08', { lw: 0 }); } return k; };
  k.pilha = (cx, cy, n, r) => { r = r || 9; for (let i = 0; i < n; i++) { k.caixa(cx - r, cy - i * r * .5 - r * .25, r * 2, r * .5, 2, '#d89a1e', { lw: 2.2 }); k.oval(cx, cy - i * r * .5 - r * .25, r, r * .4, '#f8d24a', { lw: 2.2 }); } return k; };
  k.papel = (cx, cy, w, h, rot, cor) => k.grupo({ x: cx, y: cy, rot: rot || 0 }, () => { k.caixa(-w / 2, -h / 2, w, h, 2, cor || '#f6f1e0', { lw: 2.6 }); for (let i = 1; i < 5; i++) k.risco([[-w * .32, -h / 2 + h * i / 5], [w * (i === 4 ? .05 : .32), -h / 2 + h * i / 5]], '#9a9080', 1.6, { reto: true }); });
  k.balao = (cx, cy, w, h, t, o) => { if (k.vestido) return k; o = o || {}; const s = o.lado || 1; k.poli([[cx - s * w * .1, cy + h * .4], [cx - s * w * .36, cy + h * .95], [cx + s * w * .12, cy + h * .4]], o.cor || '#fffdf2', { lw: 3, chapado: true }); k.caixa(cx - w / 2, cy - h / 2, w, h, h * .45, o.cor || '#fffdf2', { lw: 3, chapado: true }); x.fillStyle = o.cor || '#fffdf2'; x.fillRect(cx - s * w * .08 - 3, cy + h * .3, 8, 5); if (t) k.txt(t, cx, cy + 1, o.tam || h * .58, o.corT || TINTA, { lw: 0, fonte: 'sans' }); return k; };
  k.gravata = (cx, cy, s, cor) => { k.poli([[cx - s * .16, cy + s * .14], [cx + s * .16, cy + s * .14], [cx + s * .26, cy + s * .82], [cx, cy + s], [cx - s * .26, cy + s * .82]], cor || '#d8343a', { lw: 2.6 }); k.poli([[cx - s * .2, cy], [cx + s * .2, cy], [cx + s * .14, cy + s * .2], [cx - s * .14, cy + s * .2]], mix(cor || '#d8343a', '#000000', .15), { lw: 2.6 }); return k; };
  k.txt = (t, cx, cy, tam, cor, o) => {
    if (k.vestido) return k; // no herói o texto sairia espelhado
    o = o || {}; x.save(); x.translate(cx, cy); if (o.rot) x.rotate(o.rot);
    x.font = `${o.peso || 900} ${tam}px ${o.fonte === 'sans' ? '"Segoe UI",Arial,sans-serif' : 'Georgia,"Times New Roman",serif'}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    const lw = o.lw == null ? Math.max(2, tam * .2) : o.lw; if (lw) { x.lineWidth = lw; x.strokeStyle = o.tinta || TINTA; x.strokeText(t, 0, 0); }
    x.fillStyle = cor || '#fff8e0'; x.fillText(t, 0, 0); x.restore(); return k;
  };
  // ícone do game-icons como acessório (use pouco: prefira desenhar com as formas)
  k.ic = (nome, cx, cy, s, cor, o) => {
    const d = ICONES[nome]; if (!d) return k; o = o || {};
    const e = Math.max(1, Math.abs(x.getTransform().a)), t = s * 1.16, px = Math.ceil(t * e), [c, y] = tela(px, px), p = new Path2D(d), q = s * e / 512, pad = (px - s * e) / 2;
    y.setTransform(q, 0, 0, q, pad, pad); y.lineJoin = 'round'; y.lineWidth = (o.lw == null ? Math.max(2.5, s * .055) : o.lw) * 2 * 512 / s; y.strokeStyle = TINTA; y.stroke(p); y.fillStyle = TINTA; y.fill(p);
    const g = y.createLinearGradient(0, 30, 0, 490); g.addColorStop(0, mix(cor, '#ffffff', .4)); g.addColorStop(.5, cor); g.addColorStop(1, mix(cor, '#000000', .32)); y.fillStyle = g; y.fill(p);
    x.save(); x.translate(cx, cy); if (o.rot) x.rotate(o.rot); if (o.flip) x.scale(-1, 1); if (o.a != null) x.globalAlpha = o.a; x.drawImage(c, -t / 2, -t / 2, t, t); x.restore(); return k;
  };
  k.temIc = n => !!ICONES[n];
  return k;
}

A.desenhos = o => { Object.assign(DES, o); return A; };
A.temDesenho = n => !!DES[n];
// onde a mão segura o item (padrão [68,156]); só para itens de mão que fogem do padrão
const PEGA = {};
A.pegas = o => { Object.assign(PEGA, o); return A; };
A.pega = n => PEGA[n] || [68, 156];
A.listaDesenhos = () => Object.keys(DES);
// canvas sem fundo com o desenho da carta (a caixa de 200 vira px); null se a carta não tem desenho
// o.margem: sobra em volta da caixa (em unidades de 200) para brilhos e enfeites não serem cortados
A.figura = (carta, px, o) => {
  const f = carta && DES[carta.nome]; if (!f) return null;
  const m = (o && o.margem) || 0, lado = Math.round(px * (200 + m * 2) / 200), [c, x] = tela(lado, lado);
  try { x.scale(px / 200, px / 200); x.translate(m, m); x.lineJoin = x.lineCap = 'round'; const k = kit(x, rng('fig|' + carta.nome)); k.vestido = !!(o && o.vestido); f(k, carta); }
  catch (e) { if (G.console) console.warn('desenho', carta.nome, e); return null; }
  // a borda some aos poucos: brilho ou enfeite que passa da caixa não é cortado em linha reta
  const fe = Math.round(9 * px / 200), L = lado; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'destination-out';
  for (const [a, b, d, e, rx, ry, rw, rh] of [[0, 0, fe, 0, 0, 0, fe, L], [L, 0, L - fe, 0, L - fe, 0, fe, L], [0, 0, 0, fe, 0, 0, L, fe], [0, L, 0, L - fe, 0, L - fe, L, fe]]) {
    const g = x.createLinearGradient(a, b, d, e); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(rx, ry, rw, rh);
  }
  x.globalCompositeOperation = 'source-over';
  return c;
};
A._kit = kit;
})(typeof window !== 'undefined' ? window : globalThis);
