// Golpes e poderes na luta: herói avança, monstro sente, número salta e cada poder tem o seu efeito (só visual)
const Golpe = (() => {
  const leve = () => !!window.LEVE, al = (a, b) => a + Math.random() * (b - a), espera = ms => new Promise(r => setTimeout(r, ms));
  let tela = null, cx = null, parts = [], funcs = [], roda = 0, ant = 0;
  // brilho macio de cada cor, feito uma vez só
  const manchas = new Map();
  function mancha(cor) { if (manchas.has(cor)) return manchas.get(cor); const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, cor); g.addColorStop(.35, cor + 'b0'); g.addColorStop(1, cor + '00'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); manchas.set(cor, c); return c; }
  function abrir() {
    if (tela && tela.isConnected) return;
    tela = document.createElement('canvas'); tela.className = 'golpeT'; document.body.appendChild(tela); cx = tela.getContext('2d'); medir();
  }
  // girou o celular, entrou em tela cheia: o desenho acompanha a janela
  function medir() { const k = leve() ? 1 : Math.min(1.5, devicePixelRatio || 1); tela.width = innerWidth * k; tela.height = innerHeight * k; cx.setTransform(k, 0, 0, k, 0, 0); }
  addEventListener('resize', () => tela && tela.isConnected && medir());
  function quadro(t) {
    const dt = Math.min(.04, (t - ant) / 1000 || .016); ant = t; cx.clearRect(0, 0, innerWidth, innerHeight);
    funcs = funcs.filter(f => { f.t += dt * 1000; if (f.t < 0) return true; const v = Math.min(1, f.t / f.ms); cx.save(); f.fn(cx, v); cx.restore(); return v < 1; });
    parts = parts.filter(p => { p.v += dt; if (p.v < 0) return true; const q = p.v / p.vida; if (q >= 1) return false; p.vx *= 1 - p.freio * dt; p.vy = p.vy * (1 - p.freio * dt) + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.gira * dt;
      const s = p.s0 + (p.s1 - p.s0) * q; cx.globalAlpha = p.a * Math.min(1, q * (p.ja || 8)) * (1 - q) ** .7; cx.globalCompositeOperation = p.soma ? 'lighter' : 'source-over';
      if (p.txt) { cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.font = `bold ${s}px serif`; cx.textAlign = 'center'; cx.lineWidth = s * .16; cx.strokeStyle = '#1b0d06'; cx.strokeText(p.txt, 0, 0); cx.fillStyle = p.cor; cx.fillText(p.txt, 0, 0); cx.restore(); }
      else if (p.caco) { cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.cor; cx.beginPath(); cx.moveTo(-s, -s * .4); cx.lineTo(s * .7, -s * .7); cx.lineTo(s, s * .6); cx.lineTo(-s * .5, s * .8); cx.fill(); cx.restore(); }
      else cx.drawImage(mancha(p.cor), p.x - s, p.y - s, s * 2, s * 2); return true; });
    if (parts.length || funcs.length) roda = requestAnimationFrame(quadro); else { roda = 0; cx.clearRect(0, 0, innerWidth, innerHeight); }
  }
  const liga = () => { if (!roda) { ant = performance.now(); roda = requestAnimationFrame(quadro); } };
  const solta = (n, f) => { abrir(); n = Math.ceil(n * (leve() ? .45 : 1)); for (let i = 0; i < n; i++) parts.push({ v: 0, vida: 1, vx: 0, vy: 0, g: 0, s0: 6, s1: 6, a: 1, r: 0, gira: 0, freio: 0, cor: '#ffffff', soma: 1, ...f(i / n, i) }); liga(); };
  const pinta = (ms, fn, atraso = 0) => { abrir(); funcs.push({ t: -atraso, ms, fn }); liga(); };
  const meio = (el, fx = .5, fy = .5) => { const r = el.getBoundingClientRect(); return [r.left + r.width * fx, r.top + r.height * fy, r.width, r.height]; };
  const an = (el, q, ms, o = {}) => el.animate(q, { duration: ms, easing: 'ease-out', ...o });
  const esc = () => Math.max(.5, Math.min(1.3, innerHeight / 900));

  function numero(x, y, txt, cor = '#fff2c8', tam = 1) {
    const d = document.createElement('b'); d.className = 'golpeN'; d.textContent = txt; d.style.cssText = `left:${x}px;top:${y}px;color:${cor};font-size:${118 * esc() * tam}px`; document.body.appendChild(d); if (d.offsetWidth * 1.5 > innerWidth) d.style.fontSize = parseFloat(d.style.fontSize) * innerWidth / (d.offsetWidth * 1.5) + 'px'; const mw = Math.min(innerWidth / 2, d.offsetWidth * .74); if (x < mw || x > innerWidth - mw) d.style.left = Math.max(mw, Math.min(innerWidth - mw, x)) + 'px';
    const lx = al(-20, 40); an(d, [{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 0 }, { transform: 'translate(-50%,-70%) scale(1.45)', opacity: 1, offset: .14 }, { transform: 'translate(-50%,-70%) scale(1)', opacity: 1, offset: .26 }, { transform: `translate(calc(-50% + ${lx}px),-120%) scale(1)`, opacity: 1, offset: .7 }, { transform: `translate(calc(-50% + ${lx * 1.6}px),-175%) scale(.85)`, opacity: 0 }], 1250, { fill: 'both' }).onfinish = () => d.remove();
  }
  // risco do corte: meia-lua que varre de cima para baixo
  function corte(x, y, tam, cor, lado = 1, ang = -.5) {
    pinta(300, (c, v) => { c.translate(x, y); c.scale(lado, 1); c.rotate(ang); c.globalCompositeOperation = 'lighter'; const a0 = -1.9, a1 = a0 + 3.1 * Math.min(1, v * 2.4), ini = a0 + 3.1 * Math.max(0, v * 1.7 - .7); c.globalAlpha = 1 - Math.max(0, v - .55) / .45;
      for (const [g, f, q] of [[1, cor, .3], [.62, cor, .8], [.3, '#ffffff', 1]]) { c.fillStyle = f; c.globalAlpha *= q; c.beginPath(); const R = tam, gr = tam * .3 * g, N = 22; for (let i = 0; i <= N; i++) { const t = ini + (a1 - ini) * i / N; c.lineTo(Math.cos(t) * R, Math.sin(t) * R); } for (let i = N; i >= 0; i--) { const t = ini + (a1 - ini) * i / N, k = Math.sin(Math.PI * i / N) * gr; c.lineTo(Math.cos(t) * (R - k), Math.sin(t) * (R - k)); } c.fill(); } });
  }
  const anel = (x, y, r, cor, ms = 420, achata = 1, atraso = 0) => pinta(ms, (c, v) => { c.translate(x, y); c.scale(1, achata); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - v; c.strokeStyle = cor; c.lineWidth = r * .16 * (1 - v) + 1; c.beginPath(); c.arc(0, 0, r * (.2 + .8 * v ** .5), 0, 7); c.stroke(); }, atraso);
  function impacto(x, y, cor, forca = 1) {
    const e = esc() * (.8 + forca * .5);
    pinta(170, (c, v) => { c.translate(x, y); c.rotate(.3); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - v; c.fillStyle = '#fff6d8'; c.beginPath(); for (let i = 0; i < 16; i++) { const r = (i % 2 ? 34 : i % 4 ? 130 : 210) * e * (.6 + v * .6), t = i * Math.PI / 8; c.lineTo(Math.cos(t) * r, Math.sin(t) * r); } c.fill(); });
    anel(x, y, 190 * e, cor);
    solta(26, () => { const t = al(0, 6.28), v = al(260, 900) * e; return { x, y, vx: Math.cos(t) * v, vy: Math.sin(t) * v, g: 700, freio: 2.4, vida: al(.3, .7), s0: al(7, 16) * e, s1: 1, cor: Math.random() < .5 ? cor : '#ffe9a8' }; });
    solta(9, () => { const t = al(3.4, 6), v = al(300, 700) * e; return { x, y, vx: Math.cos(t) * v, vy: Math.sin(t) * v, g: 1500, vida: al(.5, .9), s0: al(4, 9) * e, s1: 4 * e, caco: 1, soma: 0, gira: al(-14, 14), cor: '#6a4a34' }; });
  }
  function treme(el, k = 10, ms = 320) { const n = 9; an(el, Array.from({ length: n }, (_, i) => { const q = k * (1 - i / (n - 1)); return { transform: `translate(${(i % 2 ? -1 : 1) * q}px,${(i % 3 - 1) * q * .7}px)` }; }), ms, { easing: 'linear' }); }
  // clarão branco no formato da figura
  function clarao(el, ms = 170) { if (leve()) return an(el, [{ opacity: .35 }, { opacity: 1 }], ms); return an(el, [{ filter: 'brightness(3.2) saturate(.1)' }, { filter: 'brightness(3.2) saturate(.1)', offset: .5 }, { filter: 'none' }], ms); }
  // pausa curtinha na hora da pancada: é ela que dá o peso
  async function trava(L, ms) { L.forEach(a => a && a.pause()); await espera(ms); L.forEach(a => a && a.play()); }

  // o que voa até o monstro em cada golpe de longe: [cor, tempo de voo, desenho]
  const VOA = {
    magia: ['#7fb4ff', 400, (x0, y0, x1, y1) => { for (let i = 0; i < 3; i++) pinta(330, (c, v) => { const q = v * v, x = x0 + (x1 - x0) * q, y = y0 + (y1 - y0) * q - Math.sin(v * Math.PI) * (i - 1) * 90 * esc(), s = 58 * esc(); c.globalCompositeOperation = 'lighter'; c.drawImage(mancha('#7fb4ff'), x - s, y - s, s * 2, s * 2); c.drawImage(mancha('#ffffff'), x - s * .4, y - s * .4, s * .8, s * .8); if (v < .95) parts.push({ v: 0, vida: .35, x, y, vx: al(-40, 40), vy: al(-40, 40), g: 0, s0: s * .4, s1: 2, a: .8, r: 0, gira: 0, freio: 0, cor: '#7fb4ff', soma: 1 }); }, i * 45); }],
    // Clérigo: raio de luz dourada
    luz: ['#ffd86a', 430, (x0, y0, x1, y1) => { const D = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0); anel(x0, y0, 90 * esc(), '#ffe9a0', 380); solta(12, () => { const t = al(0, 6.28), r = al(50, 110) * esc(); return { x: x0 + Math.cos(t) * r, y: y0 + Math.sin(t) * r, vx: -Math.cos(t) * r * 3, vy: -Math.sin(t) * r * 3, vida: .3, s0: 4, s1: 13 * esc(), cor: '#fff0b0' }; });
      pinta(520, (c, v) => { const p = Math.min(1, v * 2.6), ap = 1 - Math.max(0, v - .6) / .4; c.translate(x0, y0); c.rotate(a); c.globalCompositeOperation = 'lighter'; for (const [g, cor, q] of [[46, '#ffb52a', .35], [24, '#ffe28a', .7], [9, '#ffffff', 1]]) { const h = g * esc() * (.85 + .15 * Math.sin(v * 60)); c.globalAlpha = ap * q; c.fillStyle = cor; c.beginPath(); c.moveTo(0, -h * .35); c.lineTo(D * p, -h); c.arc(D * p, 0, h, -1.57, 1.57); c.lineTo(0, h * .35); c.fill(); } }, 210); }],
    // Bardo: notas dançando
    notas: ['#ff8ac0', 520, (x0, y0, x1, y1) => { for (let i = 0; i < 6; i++) { const n = '♪♫♬'[i % 3], cor = ['#ffd24a', '#ff7ab0', '#7fd4ff', '#b7f07a'][i % 4]; pinta(400, (c, v) => { const s = (46 + 30 * v) * esc(); c.globalAlpha = Math.min(1, v * 8); c.translate(x0 + (x1 - x0) * v, y0 + (y1 - y0) * v + Math.sin(v * 7 + i * 1.3) * 60 * esc() * (1 - v * .7)); c.rotate(Math.sin(v * 9 + i) * .35); c.font = `bold ${s}px serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = s * .16; c.strokeStyle = '#1b0d06'; c.strokeText(n, 0, 0); c.fillStyle = cor; c.fillText(n, 0, 0); }, i * 42); } }],
    // arco: uma flecha reta e rápida
    flecha: ['#ffe2a0', 220, (x0, y0, x1, y1) => { const a = Math.atan2(y1 - y0, x1 - x0), L = 150 * esc(); pinta(230, (c, v) => { c.translate(x0 + (x1 - x0) * v, y0 + (y1 - y0) * v); c.rotate(a); const e = esc(), g = c.createLinearGradient(-L * 2.6, 0, -L, 0); g.addColorStop(0, '#fff2c800'); g.addColorStop(1, '#fff2c8'); c.fillStyle = g; c.globalAlpha = .7; c.fillRect(-L * 2.6, -3 * e, L * 1.6, 6 * e); c.globalAlpha = 1; c.lineCap = 'round'; for (const [w, cor] of [[13, '#1b0d06'], [7, '#a86a34']]) { c.lineWidth = w * e; c.strokeStyle = cor; c.beginPath(); c.moveTo(-L, 0); c.lineTo(-16 * e, 0); c.stroke(); } c.lineWidth = 3 * e; c.strokeStyle = '#1b0d06'; c.fillStyle = '#e6edf2'; c.beginPath(); c.moveTo(10 * e, 0); c.lineTo(-26 * e, -15 * e); c.lineTo(-18 * e, 0); c.lineTo(-26 * e, 15 * e); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#7ccf5a'; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(-L + 34 * e, 0); c.lineTo(-L + 6 * e, k * 15 * e); c.lineTo(-L - 14 * e, k * 15 * e); c.lineTo(-L, 0); c.closePath(); c.fill(); c.stroke(); } }); }],
  };
  // o = { her, corpo, mon, figM, palco, tipo: corte|pancada|magia|luz|notas|flecha, dano, txt, junto: outros monstros atingidos, bateu, som, cara }
  async function heroiBate(o) {
    const { her, corpo, mon, figM, palco, som = () => { }, cara = () => { } } = o, [hx, hy, hw, hh] = meio(her), [mx, my, mw, mh] = meio(mon, .5, .5), dir = mx > hx ? 1 : -1, forca = Math.min(1, (o.dano || 10) / 22), longe = VOA[o.tipo], perto = !longe, anda = perto ? Math.max(0, Math.abs(mx - hx) - mw * .3 - hw * .2) * dir : 26 * dir, alto = perto && Math.abs(my - hy) > hh * .7 ? (my - hy) * .6 : 0;
    const mxB = mx - dir * mw * .06, myB = my - mh * .02; cara('raiva'); som('prepara');
    an(corpo, [{ transform: 'none' }, { transform: `translateX(${-34 * dir}px) skewX(${7 * dir}deg) scale(1.05,.93)` }], 260, { fill: 'forwards' }); await espera(perto ? 260 : 330);
    const cor = longe ? longe[0] : o.tipo === 'corte' ? '#ff9a3a' : '#ffd23a';
    if (perto) {
      if (!leve()) for (const k of [.3, .6]) setTimeout(() => { const f = her.cloneNode(true); const r = her.getBoundingClientRect(); f.classList.add('golpeF'); f.style.cssText = `position:fixed;left:${r.left + anda * k}px;top:${r.top + alto * k}px;width:${r.width}px;height:${r.height}px;margin:0`; document.body.appendChild(f); an(f, [{ opacity: .4 }, { opacity: 0 }], 260).onfinish = () => f.remove(); }, 40 + 60 * k);
      an(corpo, [{ transform: `translateX(${-34 * dir}px) skewX(${7 * dir}deg) scale(1.05,.93)` }, { transform: `translate(${anda}px,${alto}px) skewX(${-13 * dir}deg) scale(1.04,1)` }], 130, { fill: 'forwards', easing: 'cubic-bezier(.6,0,.9,.6)' }); await espera(95);
      if (o.tipo === 'corte') corte(mxB, myB, Math.min(mw, mh) * .5, cor, dir);
      await espera(35);
    } else {
      an(corpo, [{ transform: `translateX(${-34 * dir}px) skewX(${7 * dir}deg) scale(1.05,.93)` }, { transform: `translateX(${anda}px) skewX(${-6 * dir}deg)` }], 120, { fill: 'forwards' }); som('lanca'); longe[2](hx + dir * hw * .3, hy - hh * .12, mxB, myB); await espera(longe[1]);
    }
    som('bate'); cara('raiva'); if (o.bateu) o.bateu(); clarao(figM); impacto(mxB, myB, cor, forca); numero(mxB, myB - mh * .16, o.txt || '-' + (o.dano || 10));
    for (const z of o.junto || []) { const [zx, zy, , zh] = meio(z.mon); clarao(z.figM); impacto(zx, zy, cor, forca * .6); numero(zx, zy - zh * .16, '-' + z.dano, undefined, .8); treme(z.mon, 9); } if (navigator.vibrate) navigator.vibrate(forca > .6 ? [40, 30, 60] : 35);
    const rec = an(figM, [{ transform: 'none' }, { transform: `translateX(${46 * dir}px) rotate(${6 * dir}deg) scale(.95,1.03)`, offset: .25 }, { transform: `translateX(${-9 * dir}px) rotate(${-2 * dir}deg)`, offset: .6 }, { transform: 'none' }], 520); await trava([rec], 70 + 70 * forca); treme(palco || mon, 8 + 12 * forca, 380);
    await espera(perto ? 140 : 60);
    an(corpo, [{ transform: `translate(${anda}px,${alto}px) skewX(${-13 * dir}deg)` }, { transform: `translate(${anda * .5}px,${alto * .5 - 46}px) skewX(${5 * dir}deg)`, offset: .5 }, { transform: 'translateX(0) scale(1.05,.94)', offset: .85 }, { transform: 'none' }], perto ? 430 : 260, { fill: 'forwards', easing: 'ease-in-out' }); await espera(perto ? 430 : 260);
    corpo.getAnimations().forEach(a => a.effect.getTiming().iterations !== Infinity && a.cancel());
  }
  async function monstroCai({ mon, figM, som = () => { } }) {
    const [x, y, w, h] = meio(mon, .5, .82); som('morre'); figM.style.opacity = 0;
    an(figM, leve() ? [{ transform: 'none', opacity: 1 }, { transform: 'translateY(9%) scale(1.12,.7)', opacity: 1, offset: .55 }, { transform: 'translateY(16%) scale(1.3,.3)', opacity: 0 }] : [{ transform: 'none', opacity: 1, filter: 'none' }, { transform: 'translateY(-5%) rotate(5deg) scale(.98,1.05)', opacity: 1, filter: 'brightness(1.5)', offset: .25 }, { transform: 'translateY(9%) rotate(-3deg) scale(1.14,.68)', opacity: 1, filter: 'grayscale(.7) brightness(.8)', offset: .55 }, { transform: 'translateY(16%) scale(1.3,.3)', opacity: 0, filter: 'grayscale(1) brightness(.5)' }], 900, { easing: 'ease-in' });
    await espera(460); solta(24, () => ({ x: x + al(-.3, .3) * w, y: y + al(-10, 10), vx: al(-220, 220), vy: al(-190, -20), freio: 2, vida: al(.6, 1.2), s0: 20 * esc(), s1: al(60, 120) * esc(), a: .42, soma: 0, cor: '#c9b8a0' }));
    solta(18, () => ({ x: x + al(-.15, .15) * w, y: y - h * .1, vx: al(-330, 330), vy: al(-900, -420), g: 1500, vida: al(.8, 1.3), s0: al(18, 28) * esc(), s1: 20 * esc(), txt: '●', cor: Math.random() < .5 ? '#ffd24a' : '#f0a92a', soma: 0, gira: al(-8, 8) })); await espera(600);
  }
  async function monstroBate(o) {
    const { her, corpo, mon, figM, palco, som = () => { }, cara = () => { } } = o, [hx, hy, hw, hh] = meio(her), [mx] = meio(mon), dir = mx > hx ? 1 : -1, re = Math.min(140, hw * .22) * dir;
    som('ruge'); an(figM, [{ transform: 'none' }, { transform: `translateX(${26 * dir}px) scale(.9)`, offset: .45 }, { transform: `translateX(${-90 * dir}px) scale(1.34)`, offset: .8 }, { transform: 'none' }], 760, { easing: 'ease-in-out' }); await espera(560);
    [-1, 0, 1].forEach((i) => pinta(300, (c, v) => { const q = Math.min(1, v * 3), a = hw * .42; c.globalAlpha = 1 - Math.max(0, v - .5) * 2; c.translate(hx + i * hw * .14, hy); c.rotate(.42 * dir); for (const [g, f] of [[15, '#5a0a08'], [8, '#ff5a3a'], [3, '#fff0d8']]) { c.fillStyle = f; c.beginPath(); c.moveTo(0, -a); c.quadraticCurveTo(g * esc(), -a + a * q, 0, -a + 2 * a * q); c.quadraticCurveTo(-g * esc(), -a + a * q, 0, -a); c.fill(); } }, (i + 1) * 35));
    await espera(60); som('dano'); cara('dor'); clarao(corpo); impacto(hx, hy, '#ff4a2a', .7); numero(hx, hy - hh * .3, o.texto || 'AI!', '#ff8a6a', o.tam); if (navigator.vibrate) navigator.vibrate([60, 40, 90]);
    const voa = an(corpo, [{ transform: 'none' }, { transform: `translate(${-re}px,-34px) rotate(${-19 * dir}deg)`, offset: .3 }, { transform: `translate(${-re}px,0) rotate(${-9 * dir}deg) scale(1.06,.9)`, offset: .55 }, { transform: `translate(${-re}px,0) rotate(0) scale(1.03,.95)`, offset: .75 }, { transform: 'none' }], 1150); await trava([voa], 110); treme(palco || her, 18, 420); await espera(1050);
  }

  // ===== Poderes: cada um devolve quando termina =====
  const PODER = {
    // Guerreiro: labareda vermelha nas costas e olhos acesos
    async furia(o) { const [x, y, w, h] = meio(o.her, .5, .97); o.cara('raiva'); o.som('furia'); anel(x, y, w * .6, '#ff3a1a', 600, .28); anel(x, y, w * .75, '#ff8a2a', 700, .28, 160); treme(o.palco, 7, 500);
      an(o.corpo, [{ transform: 'none' }, { transform: 'scale(1.03,.94)', offset: .15 }, { transform: 'scale(1.03)', offset: .35 }, { transform: 'scale(1.02)', offset: .8 }, { transform: 'none' }], 1700); o.aura('furia', 1900);
      for (let k = 0; k < 11; k++) { solta(12, () => { const q = al(-1, 1); return { x: x + q * w * .3, y: y - al(0, .2) * h, vx: -q * 30, vy: al(-620, -240) * esc(), vida: al(.4, .85), s0: al(22, 44) * esc(), s1: 3, a: .5, cor: Math.random() < .4 ? '#ffb02a' : '#ff3a14' }; }); await espera(130); } await espera(300); },
    // Mago: sobe no ar com círculo mágico no chão
    async voo(o) { const [x, y, w, h] = meio(o.her, .5, .97); o.som('magia'); o.cara('convencido'); o.aura('voo', 2700);
      pinta(2600, (c, v) => { const a = Math.min(1, v * 7, (1 - v) * 6), R = w * .36; c.translate(x, y); c.scale(1, .28); c.rotate(v * 5); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; c.strokeStyle = '#7fc4ff'; c.lineWidth = 5; for (const r of [R, R * .82]) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); } c.lineWidth = 3; for (const g of [0, Math.PI / 3]) { c.beginPath(); for (let i = 0; i < 4; i++) c.lineTo(Math.cos(g + i * 2.0944) * R * .82, Math.sin(g + i * 2.0944) * R * .82); c.stroke(); } });
      an(o.corpo, [{ transform: 'none' }, { transform: 'translateY(6px) scale(1.04,.93)', offset: .1 }, { transform: 'translateY(-15%) rotate(-2deg)', offset: .3 }, { transform: 'translateY(-12%) rotate(2deg)', offset: .5 }, { transform: 'translateY(-15%) rotate(-1deg)', offset: .72 }, { transform: 'translateY(0) scale(1.05,.93)', offset: .92 }, { transform: 'none' }], 2700, { easing: 'ease-in-out' });
      for (let k = 0; k < 13; k++) { solta(7, () => { const t = al(0, 6.28); return { x: x + Math.cos(t) * w * .34, y: y + Math.sin(t) * w * .09, vx: 0, vy: al(-330, -130) * esc(), vida: al(.6, 1.1), s0: al(6, 14) * esc(), s1: 2, cor: Math.random() < .3 ? '#ffffff' : '#6fb4ff' }; }); await espera(170); } solta(16, () => { const q = al(-1, 1); return { x, y, vx: q * 420, vy: al(-60, 0), freio: 3, vida: .6, s0: 14, s1: 46 * esc(), a: .4, soma: 0, cor: '#d8cbb8' }; }); await espera(450); },
    // Ladrão: some na fumaça e aparece nas costas do monstro
    async sumico(o) { const [x, y, w, h] = meio(o.her), [mx, my, mw] = meio(o.mon), fumo = X => solta(24, () => ({ x: X + al(-.2, .2) * w, y: y + al(-.3, .4) * h, vx: al(-130, 130), vy: al(-120, 30), freio: 1.6, vida: al(.6, 1.2), s0: 24 * esc(), s1: al(80, 140) * esc(), a: .55, soma: 0, cor: Math.random() < .5 ? '#3c3548' : '#7a7288' })), dx = mx + mw * .22 - x;
      o.cara('convencido'); o.som('vento'); fumo(x); await espera(120); an(o.corpo, [{ opacity: 1 }, { opacity: 0 }], 160, { fill: 'forwards' }); await espera(520); fumo(x + dx); an(o.corpo, [{ opacity: 0, transform: `translateX(${dx}px) scaleX(-1)` }, { opacity: 1, transform: `translateX(${dx}px) scaleX(-1)` }], 160, { fill: 'forwards' }); await espera(330);
      corte(mx + mw * .05, my, mw * .3, '#c9a8ff', -1); await espera(60); o.som('bate'); clarao(o.figM); impacto(mx, my, '#b07aff', .5); numero(mx, my - 60, '-2'); treme(o.mon, 10); await espera(380); fumo(x + dx); an(o.corpo, [{ opacity: 1, transform: `translateX(${dx}px) scaleX(-1)` }, { opacity: 0, transform: `translateX(${dx}px) scaleX(-1)` }], 140, { fill: 'forwards' }); await espera(330); fumo(x); an(o.corpo, [{ opacity: 0, transform: 'none' }, { opacity: 1, transform: 'none' }], 220, { fill: 'forwards' }); await espera(350); o.corpo.getAnimations().forEach(a => a.effect.getTiming().iterations !== Infinity && a.cancel()); },
    // Clérigo: coluna de luz desce no herói e estoura no monstro
    async expulsar(o) { const [x, y, w] = meio(o.her, .5, .97), [mx, my, mw, mh] = meio(o.mon); o.som('sagrado'); o.cara('normal'); o.aura('luz', 1900);
      const coluna = (X, Y, L, at, ms) => pinta(ms, (c, v) => { const a = Math.min(1, v * 6, (1 - v) * 3), l = L * (.75 + .25 * Math.sin(v * 20)), g = c.createLinearGradient(X - l, 0, X + l, 0); g.addColorStop(0, '#ffe9a000'); g.addColorStop(.5, '#fff3c4'); g.addColorStop(1, '#ffe9a000'); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a * .6; c.fillStyle = g; c.fillRect(X - l, 0, l * 2, Y * Math.min(1, v * 9)); }, at);
      coluna(x, y, w * .34, 0, 1200); anel(x, y, w * .5, '#ffe08a', 900, .28, 150); solta(26, i => ({ v: -al(0, .8), x: x + al(-.28, .28) * w, y: y - al(0, 60), vy: al(-260, -90), vida: al(.7, 1.2), s0: al(5, 12) * esc(), s1: 1, cor: '#fff0b0' })); await espera(850);
      coluna(mx, my + mh * .4, mw * .36, 0, 900); o.som('bate'); clarao(o.figM, 420); anel(mx, my, mw * .5, '#fff0b0', 700); treme(o.mon, 9, 500); solta(30, () => { const t = al(0, 6.28), v = al(200, 700); return { x: mx, y: my, vx: Math.cos(t) * v, vy: Math.sin(t) * v, freio: 2, vida: al(.5, 1), s0: al(8, 18) * esc(), s1: 1, cor: '#ffe9a0' }; }); await espera(900); },
    // Bardo: notas dançam até quem foi encantado, que balança junto
    async serenata(o) { const [x, y, w, h] = meio(o.her, .58, .45), [mx, my, mw] = meio(o.mon); o.som('notas'); o.cara('riso');
      an(o.corpo, [{ transform: 'none' }, { transform: 'rotate(-4deg) translateY(-8px)' }, { transform: 'none' }, { transform: 'rotate(4deg) translateY(-8px)' }, { transform: 'none' }], 640, { iterations: 4 });
      const n = leve() ? 9 : 18; for (let i = 0; i < n; i++) { const t = '♪♫♥♬'[i % 4], cor = ['#ffd24a', '#ff7ab0', '#7fd4ff', '#b7f07a'][i % 4], f = al(-1, 1); pinta(1250, (c, v) => { c.globalAlpha = Math.min(1, v * 6, (1 - v) * 4); c.translate(x + (mx - x) * v, y + (my - y) * v + Math.sin(v * 9 + i) * 46 * esc() + f * 80 * v * esc()); c.rotate(Math.sin(v * 12 + i) * .35); const s = (34 + 26 * v) * esc(); c.font = `bold ${s}px serif`; c.textAlign = 'center'; c.lineWidth = s * .16; c.strokeStyle = '#1b0d06'; c.strokeText(t, 0, 0); c.fillStyle = cor; c.fillText(t, 0, 0); }, i * 90); }
      await espera(1100); an(o.figM, [{ transform: 'none' }, { transform: 'rotate(-5deg)' }, { transform: 'none' }, { transform: 'rotate(5deg)' }, { transform: 'none' }], 640, { iterations: 2 }); await espera(1450); },
    // Draconato: jato de fogo saindo da boca
    async baforada(o) { const b = o.boca ? o.boca() : meio(o.her, .5, .2), [mx, my, mw, mh] = meio(o.mon), d = Math.hypot(mx - b[0], my - b[1]), a = Math.atan2(my - b[1], mx - b[0]), dir = Math.sign(mx - b[0]);
      o.cara('raiva'); o.som('ruge'); an(o.corpo, [{ transform: 'none' }, { transform: `translateX(${-22 * dir}px) skewX(${6 * dir}deg) scale(1.03,.97)` }], 380, { fill: 'forwards' }); solta(16, () => { const t = al(0, 6.28), r = al(60, 130) * esc(); return { x: b[0] + Math.cos(t) * r, y: b[1] + Math.sin(t) * r, vx: -Math.cos(t) * r * 2.6, vy: -Math.sin(t) * r * 2.6, vida: .38, s0: 5, s1: 16 * esc(), cor: '#ff9a2a' }; }); await espera(400);
      o.cara('riso'); o.som('fogo'); an(o.corpo, [{ transform: `translateX(${-22 * dir}px) skewX(${6 * dir}deg)` }, { transform: `translateX(${22 * dir}px) skewX(${-7 * dir}deg)`, offset: .12 }, { transform: `translateX(${16 * dir}px) skewX(${-6 * dir}deg)`, offset: .85 }, { transform: 'none' }], 1250, { fill: 'forwards' }); await espera(120); treme(o.palco, 9, 1000);
      let ult = performance.now();
      const jato = () => { const agora = performance.now(), dt = Math.min(.05, (agora - ult) / 1000), q = o.boca ? o.boca() : b; ult = agora; solta(dt * 340, () => { const t = a + al(-.14, .14), v = d / al(.42, .62), u = al(-dt, 0); return { ja: 60, x: q[0] + Math.cos(t) * v * u, y: q[1] + Math.sin(t) * v * u, vx: Math.cos(t) * v, vy: Math.sin(t) * v, g: -160, vida: al(.45, .72), s0: 13 * esc(), s1: al(55, 105) * esc(), a: .6, cor: ['#ff4a10', '#ff7a1a', '#ffb42a', '#ffe28a'][Math.random() * 4 | 0] }; }); };
      pinta(860, jato); await espera(350); clarao(o.figM, 500); treme(o.mon, 12, 600); await espera(520);
      solta(20, () => ({ x: mx + al(-.3, .3) * mw, y: my + al(-.1, .35) * mh, vx: al(-30, 30), vy: al(-170, -60), vida: al(.7, 1.3), s0: 20 * esc(), s1: al(50, 90) * esc(), a: .35, soma: 0, cor: '#2c2622' })); await espera(650); o.corpo.getAnimations().forEach(z => z.effect.getTiming().iterations !== Infinity && z.cancel()); },
  };
  return { heroiBate, monstroBate, monstroCai, poder: (t, o) => PODER[t](o), PODER, numero, treme, espera };
})();

// ===== Na luta de verdade =====
const LutaViva = (() => {
  const her = j => document.querySelector(`#arena .heroi[data-k="her${j}"]:not(.fora) .fig`), mons = () => [...document.querySelectorAll('#arena .mon:not(.jaFoi)')].filter(x => x.dataset.mid);
  const pode = () => !CALMO.matches && anim !== 'minimas' && !document.hidden && lendo() !== 2, fxs = { prepara: 'c_vento', magia: 'c_magia', lanca: '', vento: 'c_vento', sagrado: 'c_sagrado', notas: '', fogo: 'c_fogo', furia: '', ruge: '', bate: 'peso' };
  function partes(j, mid) {
    const h = her(j), M = mons(), q = (M.find(x => x.dataset.mid === mid) || M[0] || document).querySelector('.quadro'); if (!h || !q || h.offsetHeight < 40) return null;
    return { her: h, corpo: h, mon: q, figM: q.querySelector('.qm') || q, palco: document.querySelector('#arena .ringue') || q, cara: c => { if (c !== 'normal') Caras.sente(j, c, 1500); }, som: n => fxs[n] && som('fx:' + fxs[n]), aura: () => { }, boca: () => { const r = h.getBoundingClientRect(), B = Caras.CX[Vestir.nome(E.jog[j])]; return B ? [r.left + r.width * (B[0] + B[2] / 2) / 880, r.top + r.height * (B[1] + B[3] * .72) / 1000] : [r.left + r.width / 2, r.top + r.height * .24]; } };
  }
  // o voo que salva o Mago acontece antes de a luta sumir
  let voado = null; const quem = n => E.jog.findIndex(p => p.nome === n);
  function voar(it, c) {
    const l = voado !== it && linhasNovas(ant.log, it.s.log).map(l => l.match(/^🔮 (.+) voou e escapou de /)).find(Boolean); if (!l) return 0; voado = it;
    return comV(() => { const j = quem(l[1]), d = it.s.combate; return j >= 0 && !(d && d.inicio === c.inicio && !R.jaSaiu(d, j)) && poder('voo', j) ? 2300 : 0; });
  }
  // o nível na placa do monstro (e o placar) escorre até o valor novo
  function desce(el, de, ate, ms = 380) {
    if (!el) return; const t0 = performance.now(); el.classList.add('levou'); el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.55)', offset: .2 }, { transform: 'scale(1)' }], { duration: ms + 160, easing: 'ease-out' });
    const f = t => { if (!el.isConnected) return; const v = Math.min(1, (t - t0) / ms); el.textContent = Math.round(de + (ate - de) * v); if (v < 1) requestAnimationFrame(f); else el.classList.remove('levou'); }; requestAnimationFrame(f);
  }
  // divide a força de cada herói entre os monstros; só o último golpe zera
  function dividir(danos, vidas) {
    const v = vidas.slice(); return danos.map((d, k) => {
      const fim = k === danos.length - 1, antes = v.slice(), tira = v.map(() => 0); let sobra = d;
      for (let i = 0; i < v.length; i++) { const q = fim ? v[i] : Math.min(v[i], sobra, v.reduce((a, b) => a + b, 0) - 1); if (q > 0) { tira[i] = q; v[i] -= q; sobra -= Math.min(sobra, q); } }
      const alvo = Math.max(0, tira.some(Boolean) ? tira.findIndex(Boolean) : antes.findIndex(Boolean));
      return { alvo, antes, depois: v.slice(), tira, dano: Math.max(0, d - tira.reduce((a, q, i) => i === alvo ? a : a + q, 0)) };
    });
  }
  // a luta foi vencida: todos batem, um de cada vez, ainda na tela antiga. Devolve quanto esperar
  let visto = '';
  function antes(it) {
    const c = V && V.combate, s = it.s; if (!c || !ant || !pode() || it.rapido) return 0;
    const voou = voar(it, c) || apanhar(it, c); if (voou) return voou; if ((s.combate && s.combate.inicio === c.inicio) || visto === c.inicio + '') return 0;
    if (!linhasNovas(ant.log, s.log).some(l => /derrot/.test(l))) return 0;
    visto = c.inicio + ''; let T = 0;
    comV(() => {
      const fz = j => R.forcaJog(E, j), P = R.participantes(c).filter(j => !R.jaSaiu(c, j) && partes(j)).sort((a, b) => fz(a) - fz(b)); if (!P.length) return;
      const H = R.forcaHerois(E), els = mons().map(el => ({ el, x: c.monstros.find(m => String(m.carta.id) === el.dataset.mid) })).filter(m => m.x); if (!els.length) return;
      // cartas e bônus do lado dos heróis entram no golpe do mais forte; os do lado dos monstros, no primeiro monstro
      const danos = P.map(fz), vidas = els.map(m => R.forcaMonstro(E, m.x)), M = R.forcaMonstros(E); danos[danos.length - 1] = Math.max(1, H - danos.slice(0, -1).reduce((a, b) => a + b, 0));
      vidas[0] = Math.max(1, M - vidas.slice(1).reduce((a, b) => a + b, 0)); const total = vidas.reduce((a, b) => a + b, 0), golpes = dividir(danos, vidas), passo = P.length > 1 ? Math.min(950, 3300 / (P.length - 1)) : 0, placa = m => m.el.querySelector('.qnv'), soma = L => L.reduce((a, b) => a + b, 0);
      golpeou = c.inicio; T = passo * (P.length - 1) + 1350; els.forEach((m, i) => { const p = placa(m); if (p && +p.textContent !== vidas[i]) desce(p, +p.textContent, vidas[i], 220); });
      P.forEach((j, k) => {
        const g = golpes[k], tipo = Sabor.golpe(E.jog[j]), dano = danos[k]; Caras.sente(j, 'raiva', 900 + passo * k);
        setTimeout(() => {
          const o = comV(() => partes(j, els[g.alvo].el.dataset.mid)); if (!o) return; const s0 = o.som, S = typeof Som !== 'undefined' ? Som : {}, peso = Math.min(1, dano / 22);
          o.som = n => n === 'lanca' ? tipo === 'notas' ? S.acorde && S.acorde() : tipo === 'flecha' ? S.ataque && S.ataque('flecha', .2, 0) : tipo === 'luz' ? som('fx:c_sagrado') : 0 : n === 'bate' ? S.ataque && S.ataque(tipo === 'corte' || tipo === 'magia' ? tipo : 'pancada', peso, 0) : s0(n);
          const junto = els.map((m, i) => ({ mon: m.el.querySelector('.quadro'), figM: m.el.querySelector('.qm'), dano: g.tira[i], i })).filter(z => z.i !== g.alvo && z.dano && z.mon && z.figM);
          sai(Golpe.heroiBate({ ...o, tipo, dano, txt: dano ? '-' + g.dano : 'Errou!', junto, bateu: () => { els.forEach((m, i) => g.antes[i] !== g.depois[i] && desce(placa(m), g.antes[i], g.depois[i])); desce(document.getElementById('totM'), soma(g.antes), soma(g.depois)); } }));
        }, passo * k);
      });
    });
    return T;
  }
  // a fuga falhou: o monstro acerta a pessoa ali mesmo, na luta
  let surrado = null, apanhou = -1;
  function apanhar(it, c) {
    if (surrado === it) return 0; const l = linhasNovas(ant.log, it.s.log), x = l.map(t => t.match(/^🎲 (.+?) tirou .*contra (.+): não escapou\.$/) || t.match(/^😵 (.+) não escapou de (.+)\.$/) || (/^🎲/.test(t) && t.match(/^🎲 (.+?) .*contra (.+): não escapou\.$/))).find(Boolean); if (!x) return 0;
    surrado = it; const dado = it.s.dado && it.s.dado.n !== ant.dado ? 750 : 100;
    return comV(() => {
      const j = acharAtor([x[0]]), m = c.monstros.find(q => q.carta.nome === x[2]), p = E.jog[j], q = it.s.jog[j]; if (!p || !m || !partes(j, String(m.carta.id))) return 0;
      const d = q.nivel - p.nivel, foi = p.equip.filter(k => !q.equip.some(z => z.id === k.id) && !q.mao.some(z => z.id === k.id)), mao = p.mao.filter(k => !q.mao.some(z => z.id === k.id)).length, morreu = m.carta.mal && m.carta.mal.morte;
      const [texto, tam] = morreu ? ['Morreu!', .8] : d < 0 ? [`−${-d} ${d < -1 ? 'níveis' : 'nível'}`, .7] : foi.length ? [foi.length > 1 ? `−${foi.length} itens` : '−' + foi[0].nome, foi.length > 1 ? .7 : .42] : mao ? [`−${mao} ${mao > 1 ? 'cartas' : 'carta'}`, .7] : ['AI!', 1];
      const L = l.find(t => t.startsWith(m.carta.nome + ': ')), eu_ = j === meu(), T = 1900 * Math.max(1, ritmo()) + 500; apanhou = it.s.n;
      if (dado > 100) setTimeout(() => { clearTimeout(mostrarDado.t); $('dado').classList.remove('on'); }, 600);
      Caras.sente(j, 'medo', 2000);
      setTimeout(() => {
        const o = comV(() => partes(j, String(m.carta.id))); if (!o) return; const s0 = o.som;
        const b = document.createElement('div'), A = (o.her.closest('.lado') || o.her).getBoundingClientRect(), B = o.mon.getBoundingClientRect(), x0 = Math.min(A.left, B.left), x1 = Math.max(A.right, B.right), y0 = Math.min(A.top, B.top), y1 = Math.max(A.bottom, B.bottom), lado = B.left > A.right + 120; b.className = 'golpeL'; b.innerHTML = `<b>${esc(m.carta.nome)} pegou ${eu_ ? 'você' : esc(p.nome)}!</b><span>${esc(L ? L.slice(m.carta.nome.length + 2) : m.carta.txt || '')}</span>`; b.style.cssText = `left:${lado ? (A.right + B.left) / 2 : (x0 + x1) / 2}px;top:${lado ? y0 + (y1 - y0) * .42 : y1 + 6}px;max-width:${lado ? Math.max(230, B.left - A.right - 8) : Math.min(420, innerWidth - 16)}px`; document.body.appendChild(b);
        b.animate([{ opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: 1, offset: .86 }, { opacity: 0 }], { duration: T, fill: 'both' }).onfinish = () => b.remove();
        o.som = n => { if (n !== 'dano') return s0(n); if (typeof Som !== 'undefined' && Som.perdeuLuta) Som.perdeuLuta(Sabor.vozDe(m.carta), eu_ ? 1 : 0); };
        sai(Golpe.monstroBate({ ...o, texto, tam }).then(() => Caras.sente(j, 'choro', 1600)));
      }, dado);
      return dado + T;
    });
  }
  // enquanto age, o herói pode sair do quadro dele
  let nSai = 0; const sai = f => { const a = document.getElementById('arena'); nSai++; a.classList.add('golpeando'); return f.catch(() => { }).finally(() => { if (!--nSai) a.classList.remove('golpeando'); }); };
  let golpeou = 0;
  // poder usado na luta: o efeito sai de quem usou
  const ocupado = {}; // quem está usando um poder não muda de cara no meio
  function poder(tipo, j, mid, valor, alvo) { if (!pode() || !E || !E.combate) return false; const o = partes(j, mid); if (!o) return false; if (alvo != null) { o.mon = o.figM = her(alvo); if (!o.mon) return false; } ocupado[j] = Date.now() + 2200; sai(Golpe.poder(tipo, { ...o, valor })); return true; }
  // o que cada um sente com o que acabou de acontecer
  function sente(ev, m) {
    if (ev.quieto) return; const c = E.combate, S = (i, k, ms, t = 0) => setTimeout(() => E && E.jog[i] && Caras.sente(i, k, ms), t), ini = ev.espera || 0;
    if (ev.combateNovo && c) { const P = R.participantes(c), d = R.saldo(E); P.forEach(j => { Caras.prepara(j); S(j, d <= 0 ? 'medo' : 'convencido', 2600, ini + 250); }); }
    else if (c) R.participantes(c).forEach(j => { if (!(ev.a.luta && ev.a.luta.forca[j] != null)) Caras.prepara(j); });
    if (ev.venceu && ev.a.luta) Object.keys(ev.a.luta.forca).forEach(j => S(+j, 'riso', 2800, 250));
    let t = ini; for (const x of ev.maldicoes) S(x.alvo, 'choro', 3200, (ev.malTotal || t) - 300);
    ev.niv.forEach(([i, d]) => { if (d < 0) S(i, 'choro', 3000, ini + 200); else if (!ev.venceu) S(i, 'riso', 2400, 250); });
    ev.linhas.forEach(l => { if (/^🔮 .+ prepara um voo /.test(l)) { const j = acharAtor([l]); if (j >= 0) poder('voo', j); }
      const z = l.match(/^🎲 (.+) tirou \d+: (?:a serenata conquistou (.+), que vai ajudar de graça!|.+ não ligou para a serenata\.)$/); if (z) { const j = quem(z[1]), k = z[2] ? quem(z[2]) : -1; if (k < 0) S(j, 'choro', 2400); else { S(j, 'riso', 2600); S(k, 'riso', 2600, 900); poder('serenata', j, null, null, k); } } });
  }
  // carta ou poder mexeu na luta
  function lance(x) {
    const c = E && E.combate; if (!c) return; const P = R.participantes(c), mon = x.lado === 'mon', bom = mon ? x.tom !== 'furia' : x.tom === 'furia', [, n, v] = x.txt.match(/^(\S+).*?([+−]\d+)?$/) || [];
    const tipo = { 'Fúria!': 'furia', 'Baforada!': 'baforada', 'Expulsar!': 'expulsar', 'Punhalada!': mon ? 'sumico' : '' }[n];
    if (tipo && x.i >= 0 && poder(tipo, x.i, x.mid, v)) return;
    (x.j != null && !mon ? [x.j] : P).filter(j => !(ocupado[j] > Date.now())).forEach(j => Caras.sente(j, bom ? 'convencido' : mon ? 'medo' : 'dor', 1900)); if (!bom && x.i >= 0 && !P.includes(x.i)) Caras.sente(x.i, 'riso', 2400);
  }
  return { antes, poder, sente, lance, apanhou: n => apanhou === n, dividir, bateu: i => golpeou === i && !!i };
})();
