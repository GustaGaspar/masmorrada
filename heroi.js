// Herói de corpo inteiro (veste o que equipa), monstros sem fundo e salas da masmorra
(function (G) {
'use strict';
const { tela, grad, radial, halo, rr, url, rng, mix, al, icone, emoji, vinheta, grao, tocha, escolha, PELES, CABELOS, ROUPAS } = G.Arte._u;
const TINTA = '#1e120a', cache = new Map();
const guarda = (k, f) => { if (cache.has(k)) { const v = cache.get(k); cache.delete(k); cache.set(k, v); return v; } const v = f(); cache.set(k, v); if (cache.size > 160) cache.delete(cache.keys().next().value); return v; };

// endereço curto em vez do texto enorme da imagem
function blob(c, q) {
  try {
    const [h, b] = c.toDataURL('image/webp', q || .9).split(','), s = atob(b), a = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
    const u = URL.createObjectURL(new Blob([a], { type: h.slice(5, h.indexOf(';')) })); new Image().src = u; return u;
  } catch (e) { return url(c); }
}

// ---------- herói ----------
const HW = 300, HH = 340;
const CHAPEUS = { // y do centro, tamanho, giro (ícone antigo); VESTE: altura da aba e escala do desenho novo
  'Capacete de Panela': [30, 112, Math.PI + .5], 'Coroa de Papelão': [26, 92, 0], 'Chapéu Pontudo': [20, 122, 0],
  'Elmo de Chifre': [46, 142, 0], 'Peruca Mágica': [44, 0, 0], 'Tiara de Princesa': [34, 88, 0],
};
const VESTE = { 'Capacete de Panela': [-10, .92], 'Coroa de Papelão': [-30, .92], 'Chapéu Pontudo': [-24, 1.04], 'Elmo de Chifre': [-14, 1], 'Tiara de Princesa': [-30, .92] };
const TRAS = { 'Escada Dobrável': [60, 214], 'Pônei de Guerra': [-74, 150], 'Canhão de Confete': [76, 132], 'Carrinho de Mão Blindado': [74, 134] };
// figura com sobra em volta (MG) e desenhada com a caixa de 200 em (px, py), na escala sc
const MG = 30, figura = (cta, o) => G.Arte.figura ? G.Arte.figura(cta, 300, Object.assign({ margem: MG }, o)) : null;
const poe = (x, fg, px, py, sc) => x.drawImage(fg, px - MG * sc, py - MG * sc, (200 + MG * 2) * sc, (200 + MG * 2) * sc);
const BOTAS = {
  'Botas de Mola': ['#b07a4a', 'mola'], 'Pantufa de Dragão': ['#5ac85a', 'dragao'], 'Botas de Pisar Forte': ['#8a5a30', 'ferro'], 'Chinelo Veloz': ['#4ac0ff', 'asa'],
};
const ARMADURAS = {
  'Armadura de Papelão': ['#c89a5c', 'caixa'], 'Cota de Tampinhas': ['#aab4be', 'malha'], 'Armadura Brilhante': ['#ffd45a', 'placa'], 'Moletom do Herói': ['#e05a3a', 'moletom'],
  'Vestido de Gala Blindado': ['#e05aa8', 'vestido'], 'Túnica Sagrada': ['#f4f0e0', 'tunica'], 'Colete de Couro Velho': ['#a86a3a', 'colete'],
};
const VISUAIS = { ouro: '#ffd45a', fogo: '#ff6a2a', gelo: '#8adcff', sombra: '#9a5ae0', trevo: '#5ae06a', platina: '#ff8ad0' };

function heroi(p, o) {
  o = o || {};
  const cls = (p.classes || []).map(k => k.cl), rac = (p.racas || []).map(k => k.ra), eq = o.nu ? [] : (p.equip || []);
  const k = ['h', p.nome, p.sexo, cls.join(), rac.join(), eq.map(i => i.nome).join(), p.galinha ? 1 : 0, p.visual || ''].join('|');
  return guarda(k, () => desenha(p, cls, rac, eq));
}
function desenha(p, cls, rac, eq) {
  const E2 = 1.5, [c, x] = tela(HW * E2, HH * E2), R = rng('av|' + p.nome + '|' + p.sexo), f = p.sexo === 'f', P = a => a[R() * a.length | 0];
  const pele = P(PELES), cab = P(CABELOS), roupa = P(ROUPAS), estilo = R(), barbaR = R(), bravo = R() < .35, sorri = R() < .7;
  const anao = rac.includes('anao'), elfo = rac.includes('elfo'), half = rac.includes('gnomo');
  const mago = cls.includes('feiticeiro'), ladrao = cls.includes('ladino'), clerigo = cls.includes('clerigo'), guerr = cls.includes('barbaro');
  const slot = s => eq.find(i => i.slot === s), cabeca = slot('cabeca'), arm = slot('armadura'), pes = slot('pes'), maos = eq.filter(i => i.slot === 'mao'), ext = eq.filter(i => !i.slot);
  const temE = n => ext.some(i => i.nome === n);
  const tra = (lw = 4) => { x.lineWidth = lw; x.strokeStyle = TINTA; x.lineJoin = x.lineCap = 'round'; x.stroke(); };
  const forma = (cor, d, lw) => { x.beginPath(); d(); x.fillStyle = cor; x.fill(); if (lw !== 0) tra(lw); };
  const cx = 150, chao = 318;
  const perna = anao ? 42 : half ? 40 : elfo ? 74 : 62, larg = anao ? 1.24 : half ? .94 : elfo ? .9 : 1, corpo = anao ? 74 : half ? 66 : 80, rc = half ? 42 : 44;
  const yq = chao - perna, yo = yq - corpo, yc = yo - 34; // quadril, ombro, centro da cabeça
  const w = 34 * larg;
  x.scale(E2, E2);
  // aura do visual desbloqueado
  if (VISUAIS[p.visual]) { halo(x, cx, 190, 118, VISUAIS[p.visual], .55); for (let i = 0; i < 14; i++) { x.fillStyle = al(VISUAIS[p.visual], .8); x.beginPath(); x.arc(40 + R() * 220, 60 + R() * 240, 1.5 + R() * 2.5, 0, 7); x.fill(); } }
  x.fillStyle = 'rgba(0,0,0,.4)'; x.beginPath(); x.ellipse(cx, chao + 6, 66 * larg, 10, 0, 0, 7); x.fill();
  // o que fica atrás: trambolhos e capa
  const tras = (n, dx, dy, s) => {
    const it = ext.find(i => i.nome === n); if (!it) return;
    const fg = figura(it), T = TRAS[n];
    if (fg) { poe(x, fg, cx + T[0] - T[1] / 2, chao + 4 - 186 * T[1] / 200, T[1] / 200); return; }
    const m = escolha(it); if (m) icone(x, m.i, cx + dx, chao + dy, s, m.c);
  };
  tras('Escada Dobrável', 62, -112, 170); tras('Pônei de Guerra', -66, -64, 124); tras('Canhão de Confete', 72, -30, 96); tras('Carrinho de Mão Blindado', 66, -30, 104);
  if (temE('Capa da Sombra') || ladrao) forma(grad(x, 0, yo, 0, chao, temE('Capa da Sombra') ? '#6a58a0' : '#3a3f4c', temE('Capa da Sombra') ? '#241a44' : '#15171e'), () => { x.moveTo(cx - w, yo - 2); x.quadraticCurveTo(cx - w - 34, yq, cx - w - 26, chao - 8); x.quadraticCurveTo(cx, chao - 18, cx + w + 26, chao - 8); x.quadraticCurveTo(cx + w + 34, yq, cx + w, yo - 2); x.closePath(); });
  // cabelo longo atrás
  const longo = f ? estilo < .75 : estilo < .12;
  if (longo && !(cabeca && cabeca.nome === 'Peruca Mágica')) forma(cab, () => { x.moveTo(cx - rc, yc - 6); x.quadraticCurveTo(cx - rc - 16, yc + 60, cx - 34, yo + 34); x.lineTo(cx + 34, yo + 34); x.quadraticCurveTo(cx + rc + 16, yc + 60, cx + rc, yc - 6); x.closePath(); });
  // pernas e pés
  const calca = mago ? '#2a3a7a' : ladrao ? '#23262f' : guerr ? '#6a4426' : clerigo ? '#d8cfb4' : mix(roupa, '#000000', .45);
  const bota = pes && BOTAS[pes.nome], saia = (arm && ARMADURAS[arm.nome] && ['vestido', 'tunica'].includes(ARMADURAS[arm.nome][1])) || mago || clerigo;
  for (const s of [-1, 1]) {
    const lx = cx + s * 15 * larg;
    forma(calca, () => rr(x, lx - 11 * larg, yq - 8, 22 * larg, perna - 2, 7));
    if (temE('Joelheiras do Carisma')) forma('#ff6ab0', () => { x.arc(lx, yq + perna * .45, 10, 0, 7); });
    const by = chao - 2;
    if (bota) {
      const cb = bota[0], alt = bota[1] === 'asa' ? 6 : bota[1] === 'dragao' ? 12 : 26;
      if (bota[1] === 'mola') { x.strokeStyle = '#d8e0e8'; x.lineWidth = 4; x.beginPath(); for (let i = 0; i < 4; i++) { x.moveTo(lx - 10, by - 1 + i * 4); x.lineTo(lx + 12, by + 2 + i * 4); } x.stroke(); }
      if (bota[1] === 'asa') { halfPe(lx, s, pele); }
      forma(grad(x, 0, by - alt, 0, by, mix(cb, '#ffffff', .3), cb, mix(cb, '#000000', .3)), () => { x.moveTo(lx - 13, by - alt); x.lineTo(lx + 13, by - alt); x.lineTo(lx + 13 + (s > 0 ? 9 : 0), by - 8); x.quadraticCurveTo(lx + (s > 0 ? 26 : 14), by, lx + 12, by); x.lineTo(lx - 12, by); x.quadraticCurveTo(lx - (s < 0 ? 26 : 14), by, lx - 13 - (s < 0 ? 9 : 0), by - 8); x.closePath(); });
      if (bota[1] === 'ferro') forma('#b8c0c8', () => x.ellipse(lx + s * 14, by - 5, 8, 6, 0, 0, 7), 2.5);
      if (bota[1] === 'dragao') { x.fillStyle = '#fff'; x.beginPath(); x.arc(lx + s * 6, by - 13, 5, 0, 7); x.fill(); tra(2); x.fillStyle = TINTA; x.beginPath(); x.arc(lx + s * 8, by - 13, 2, 0, 7); x.fill(); x.fillStyle = '#ffe27a'; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(lx + s * (14 + i * 4), by); x.lineTo(lx + s * (16 + i * 4), by - 6); x.lineTo(lx + s * (18 + i * 4), by); x.fill(); } }
      if (bota[1] === 'asa') forma('#f8f8ff', () => { x.moveTo(lx + s * 12, by - 8); x.quadraticCurveTo(lx + s * 34, by - 34, lx + s * 38, by - 18); x.quadraticCurveTo(lx + s * 30, by - 10, lx + s * 12, by - 4); x.closePath(); }, 2.5);
    } else halfPe(lx, s, half ? pele : mix(pele, '#000000', .06));
  }
  function halfPe(lx, s, cor) {
    forma(cor, () => x.ellipse(lx + s * 5, chao - 6, 16, 8, 0, 0, 7), 3.5);
    if (half) { x.strokeStyle = cab; x.lineWidth = 2.5; for (let i = -2; i <= 2; i++) { x.beginPath(); x.moveTo(lx + s * 3 + i * 4, chao - 13); x.lineTo(lx + s * 4 + i * 5, chao - 19); x.stroke(); } }
  }
  // tronco
  const A = arm && ARMADURAS[arm.nome], base = A ? A[0] : mago ? '#3a50b8' : ladrao ? '#3a3f4c' : clerigo ? '#f0e8d0' : guerr ? pele : roupa, tipo = A ? A[1] : saia ? 'tunica' : 'camisa';
  const gT = grad(x, 0, yo, 0, yq + 10, mix(base, '#ffffff', .22), base, mix(base, '#000000', .3));
  const barra = tipo === 'vestido' ? chao - 16 : tipo === 'tunica' ? chao - 24 : yq + 8, abre = tipo === 'vestido' ? 30 : tipo === 'tunica' ? 12 : 0;
  // braço de trás e braços: mão esquerda da tela (principal) e direita
  const m1 = maos[0], duas = m1 && m1.maos === 2, m2 = duas ? null : maos[1];
  const my = yo + corpo * .62, mao = [[cx - w - 26, my], [cx + w + 26, my]];
  const manga = A && tipo !== 'colete' && tipo !== 'caixa' ? base : (guerr && !A) || tipo === 'colete' ? pele : A ? mix(roupa, '#000000', .1) : base;
  for (const i of [0, 1]) {
    const s = i ? 1 : -1;
    x.lineCap = 'round'; x.beginPath(); x.moveTo(cx + s * (w - 6), yo + 12); x.quadraticCurveTo(cx + s * (w + 22), yo + 26, mao[i][0], mao[i][1]);
    x.strokeStyle = TINTA; x.lineWidth = 25 * Math.min(1.1, larg); x.stroke(); x.strokeStyle = manga; x.lineWidth = 17 * Math.min(1.1, larg); x.stroke();
  }
  forma(gT, () => { x.moveTo(cx - w, yo + 8); x.quadraticCurveTo(cx - w, yo - 6, cx - w + 16, yo - 6); x.lineTo(cx + w - 16, yo - 6); x.quadraticCurveTo(cx + w, yo - 6, cx + w, yo + 8); x.lineTo(cx + w - 3 + abre, barra); x.quadraticCurveTo(cx, barra + 8, cx - w + 3 - abre, barra); x.closePath(); });
  x.save(); x.beginPath(); x.moveTo(cx - w, yo - 6); x.lineTo(cx + w, yo - 6); x.lineTo(cx + w - 3 + abre, barra); x.lineTo(cx - w + 3 - abre, barra); x.closePath(); x.clip();
  if (tipo === 'malha') { x.strokeStyle = 'rgba(30,20,10,.45)'; x.lineWidth = 2; for (let yy = yo; yy < barra; yy += 11) for (let xx = cx - w; xx < cx + w + 8; xx += 12) { x.beginPath(); x.arc(xx + (((yy - yo) / 11) % 2) * 6, yy, 6, 0, Math.PI); x.stroke(); } }
  if (tipo === 'placa') { x.strokeStyle = '#8a5a08'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx, yo); x.lineTo(cx, yq); x.moveTo(cx - w, yo + 40); x.quadraticCurveTo(cx - 14, yo + 54, cx, yo + 40); x.quadraticCurveTo(cx + 14, yo + 54, cx + w, yo + 40); x.stroke(); x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(cx - 16, yo + 18, 5, 13, .4, 0, 7); x.fill(); }
  if (tipo === 'caixa') { x.fillStyle = 'rgba(240,220,170,.8)'; x.fillRect(cx - 7, yo - 6, 14, corpo + 20); x.strokeStyle = '#7a5426'; x.lineWidth = 2.5; x.strokeRect(cx + 10, yo + 34, 15, 15); }
  if (tipo === 'moletom') { x.fillStyle = '#ffe27a'; x.font = 'bold 34px Georgia'; x.textAlign = 'center'; x.fillText('H', cx, yo + 44); x.strokeStyle = '#fff'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(cx - 8, yo); x.lineTo(cx - 9, yo + 20); x.moveTo(cx + 8, yo); x.lineTo(cx + 9, yo + 20); x.stroke(); }
  if (tipo === 'colete') { x.fillStyle = mix(roupa, '#ffffff', .4); x.beginPath(); x.moveTo(cx - 10, yo - 6); x.lineTo(cx + 10, yo - 6); x.lineTo(cx + 5, barra); x.lineTo(cx - 5, barra); x.fill(); x.fillStyle = '#ffd45a'; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(cx + 12, yo + 18 + i * 18, 3, 0, 7); x.fill(); } }
  if (tipo === 'vestido') { x.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 18; i++) { x.beginPath(); x.arc(cx - 58 + R() * 116, yo + 30 + R() * 130, 2, 0, 7); x.fill(); } }
  if (mago && !A) { x.fillStyle = '#ffe27a'; for (let i = 0; i < 9; i++) { const ax = cx - 34 + R() * 68, ay = yo + 26 + R() * 110; x.beginPath(); for (let q = 0; q < 10; q++) { const a = q * Math.PI / 5 - Math.PI / 2, d = q % 2 ? 2 : 5; x.lineTo(ax + Math.cos(a) * d, ay + Math.sin(a) * d); } x.fill(); } }
  if (clerigo || tipo === 'tunica' && A) { x.fillStyle = '#e0b23a'; x.fillRect(cx - 17, yo - 6, 8, 220); x.fillRect(cx + 9, yo - 6, 8, 220); }
  if (guerr && !A) { x.strokeStyle = '#5a3418'; x.lineWidth = 11; x.beginPath(); x.moveTo(cx - w, yo); x.lineTo(cx + w, yq - 4); x.stroke(); }
  x.restore();
  // cinto e marcas da classe
  if (tipo !== 'vestido') { forma('#5a3418', () => rr(x, cx - w + 1, yq - 9, w * 2 - 2, 12, 3), 3); forma('#ffd45a', () => rr(x, cx - 8, yq - 11, 16, 15, 3), 2.5); }
  if (guerr) for (const s of [-1, 1]) forma('#8a5a34', () => { for (let i = 0; i <= 12; i++) { const a = Math.PI + i * Math.PI / 12, d = i % 2 ? 24 : 18; x.lineTo(cx + s * (w - 4) + Math.cos(a) * d, yo + 14 + Math.sin(a) * d); } x.closePath(); });
  if (clerigo) { x.fillStyle = '#ffd45a'; x.beginPath(); x.arc(cx, yo + 30, 9, 0, 7); x.fill(); tra(2.5); }
  if (temE('Amuleto da Sorte')) { x.strokeStyle = '#ffd45a'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx - 18, yo - 4); x.quadraticCurveTo(cx, yo + 36, cx + 18, yo - 4); x.stroke(); icone(x, 'clover', cx, yo + 26, 30, '#4ad060', false); }
  // cabeça
  forma(mix(pele, '#000000', .15), () => x.rect(cx - 11, yo - 14, 22, 14), 0);
  for (const s of [-1, 1]) forma(pele, () => { if (elfo) { x.moveTo(cx + s * (rc - 5), yc - 2); x.lineTo(cx + s * (rc + 30), yc - 24); x.lineTo(cx + s * (rc - 2), yc + 18); } else x.ellipse(cx + s * (rc + 1), yc + 5, 9, 12, 0, 0, 7); x.closePath(); });
  forma(grad(x, 0, yc - 44, 0, yc + 44, mix(pele, '#ffffff', .22), pele, mix(pele, '#000000', .16)), () => x.ellipse(cx, yc, rc, rc - 1, 0, 0, 7));
  // barba: todo anão tem; os outros, às vezes
  const barba = anao || (!f && !elfo && barbaR < .4);
  if (barba) forma(cab, () => { const l = anao ? 46 : 14; x.moveTo(cx - rc + 1, yc + 4); x.quadraticCurveTo(cx - rc + 4, yc + 44, cx, yc + 44 + l); x.quadraticCurveTo(cx + rc - 4, yc + 44, cx + rc - 1, yc + 4); x.quadraticCurveTo(cx + 22, yc + 20, cx, yc + 18); x.quadraticCurveTo(cx - 22, yc + 20, cx - rc + 1, yc + 4); });
  if (anao) for (const s of [-1, 1]) forma('#ffd45a', () => rr(x, cx + s * 13 - 5, yc + 54, 10, 7, 2), 2);
  for (const s of [-1, 1]) {
    forma('#ffffff', () => x.ellipse(cx + s * 15, yc - 2, 9, 11, 0, 0, 7), 3);
    x.fillStyle = TINTA; x.beginPath(); x.arc(cx + s * 15 + 2, yc, 4.8, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(cx + s * 15 + 4, yc - 2, 1.7, 0, 7); x.fill();
    x.lineWidth = 5; x.lineCap = 'round'; x.strokeStyle = mix(cab, '#000000', .35); x.beginPath(); x.moveTo(cx + s * 7, yc - 17 + (bravo || guerr ? 4 : 0)); x.lineTo(cx + s * 24, yc - 20 - (bravo ? 2 : 0)); x.stroke();
    if (f) { x.strokeStyle = TINTA; x.lineWidth = 2.5; x.beginPath(); x.moveTo(cx + s * 23, yc - 6); x.lineTo(cx + s * 28, yc - 10); x.stroke(); }
  }
  forma(mix(pele, '#d86a50', .25), () => x.ellipse(cx + 1, yc + 12, anao ? 9 : 5.5, anao ? 7 : 4.5, 0, 0, 7), 2.5);
  x.strokeStyle = TINTA; x.lineWidth = 3.5; x.beginPath(); x.moveTo(cx - 10, yc + 25); x.quadraticCurveTo(cx, yc + (sorri ? 34 : 22), cx + 11, yc + 24); x.stroke();
  if (f) { x.fillStyle = 'rgba(255,100,110,.32)'; for (const s of [-1, 1]) { x.beginPath(); x.arc(cx + s * 28, yc + 14, 7, 0, 7); x.fill(); } }
  if (ladrao) { forma('#20232c', () => { x.moveTo(cx - rc + 1, yc - 10); x.quadraticCurveTo(cx, yc - 18, cx + rc - 1, yc - 10); x.lineTo(cx + rc - 1, yc + 8); x.quadraticCurveTo(cx, yc + 12, cx - rc + 1, yc + 8); x.closePath(); }, 3); for (const s of [-1, 1]) { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(cx + s * 15, yc - 3, 8, 7, 0, 0, 7); x.fill(); x.fillStyle = TINTA; x.beginPath(); x.arc(cx + s * 15 + 2, yc - 2, 3.8, 0, 7); x.fill(); } }
  // cabelo, chapéu da classe ou item da cabeça
  const topo = () => forma(cab, () => {
    if (half) { for (let i = 0; i <= 8; i++) { const a = Math.PI * (1.02 + i * .12); x.moveTo(cx + Math.cos(a) * 38 + 13, yc - 8 + Math.sin(a) * 32); x.arc(cx + Math.cos(a) * 38, yc - 8 + Math.sin(a) * 32, 13, 0, 7); } return; }
    x.moveTo(cx - rc - 2, yc + 4);
    if (estilo < .4) { x.quadraticCurveTo(cx - rc - 4, yc - 52, cx, yc - 54); x.quadraticCurveTo(cx + rc + 4, yc - 52, cx + rc + 2, yc + 4); x.quadraticCurveTo(cx + 30, yc - 28, cx + 4, yc - 26); x.quadraticCurveTo(cx - 30, yc - 26, cx - rc - 2, yc + 4); }
    else if (estilo < .7) { for (let i = 0; i <= 10; i++) { const a = Math.PI + i * Math.PI / 10, d = i % 2 ? 66 : 50; x.lineTo(cx + Math.cos(a) * d * .9, yc - 4 + Math.sin(a) * d); } x.quadraticCurveTo(cx + 24, yc - 24, cx, yc - 26); x.quadraticCurveTo(cx - 24, yc - 24, cx - rc - 2, yc + 4); }
    else { x.quadraticCurveTo(cx - rc - 6, yc - 56, cx + 8, yc - 52); x.quadraticCurveTo(cx + rc + 8, yc - 48, cx + rc + 2, yc + 4); x.quadraticCurveTo(cx + 26, yc - 36, cx - 14, yc - 22); x.quadraticCurveTo(cx - 32, yc - 18, cx - rc - 2, yc + 4); }
    x.closePath();
  });
  const CH = cabeca && CHAPEUS[cabeca.nome];
  if (cabeca && cabeca.nome === 'Bandana do Valentão') { topo(); for (const g of [0, 1]) forma('#b82a26', () => { x.moveTo(cx + rc - 4, yc - 20); x.quadraticCurveTo(cx + rc + 20, yc - 22 + g * 12, cx + rc + 24, yc - 4 + g * 14); x.lineTo(cx + rc + 8, yc - 6 + g * 12); x.closePath(); }, 3); forma('#e0403a', () => { x.moveTo(cx - rc - 2, yc - 14); x.quadraticCurveTo(cx - rc, yc - 54, cx, yc - 56); x.quadraticCurveTo(cx + rc, yc - 54, cx + rc + 2, yc - 14); x.quadraticCurveTo(cx, yc - 32, cx - rc - 2, yc - 14); x.closePath(); }); x.fillStyle = '#fff'; for (const [a, b] of [[-24, -34], [-6, -44], [14, -38], [28, -30]]) { x.beginPath(); x.arc(cx + a, yc + b, 3.5, 0, 7); x.fill(); } }
  else if (cabeca && cabeca.nome === 'Peruca Mágica') { for (let v = 0; v < 2; v++) for (let i = 0; i <= 12; i++) { const a = Math.PI * (.9 + i * .1); forma(v ? '#ff9ada' : '#e85ab0', () => x.arc(cx + Math.cos(a) * (v ? 38 : 52), yc - 10 + Math.sin(a) * (v ? 34 : 50), 17, 0, 7), v ? 0 : 4); } }
  else if (cabeca) {
    if (!(ladrao && !CH)) topo();
    const V = VESTE[cabeca.nome], fg = V && figura(cabeca, { vestido: true });
    if (fg) { const sc = V[1] * (rc * 2 + 10) / 100; poe(x, fg, cx - 100 * sc, yc + V[0] - 150 * sc, sc); }
    else {
      const m = escolha(cabeca), [hy, hs, g] = CH || [30, 104, 0];
      if (m) { x.save(); x.translate(cx, yc - 74 + hy); if (g) x.rotate(g); icone(x, m.i, 0, 0, hs, m.c, false); x.restore(); }
    }
  } else if (mago) { topo(); forma(grad(x, 0, yc - 110, 0, yc - 20, '#5a70e0', '#2a3a90'), () => { x.moveTo(cx - 40, yc - 26); x.quadraticCurveTo(cx - 14, yc - 60, cx + 14, yc - 104); x.quadraticCurveTo(cx + 22, yc - 60, cx + 40, yc - 26); x.closePath(); }); forma('#2a3a90', () => x.ellipse(cx, yc - 26, 60, 11, 0, 0, 7)); x.fillStyle = '#ffe27a'; x.beginPath(); x.arc(cx + 4, yc - 58, 6, 0, 7); x.fill(); }
  else if (ladrao) forma(grad(x, 0, yc - 60, 0, yc + 40, '#4a5060', '#20232c'), () => { x.moveTo(cx - rc - 8, yc + 40); x.quadraticCurveTo(cx - rc - 18, yc - 60, cx, yc - 64); x.quadraticCurveTo(cx + rc + 18, yc - 60, cx + rc + 8, yc + 40); x.lineTo(cx + rc - 4, yc + 28); x.quadraticCurveTo(cx + rc, yc - 30, cx, yc - 34); x.quadraticCurveTo(cx - rc, yc - 30, cx - rc + 4, yc + 28); x.closePath(); });
  else { topo(); if (guerr) forma('#c0392b', () => { x.moveTo(cx - rc - 1, yc - 20); x.quadraticCurveTo(cx, yc - 38, cx + rc + 1, yc - 20); x.lineTo(cx + rc + 1, yc - 9); x.quadraticCurveTo(cx, yc - 27, cx - rc - 1, yc - 9); x.closePath(); }, 3); if (clerigo) { x.strokeStyle = '#ffe27a'; x.lineWidth = 5; x.beginPath(); x.ellipse(cx, yc - 62, 30, 8, 0, 0, 7); x.stroke(); } }
  if (p.galinha) icone(x, 'chicken', cx + 4, Math.max(26, yc - 62), 54, '#f6f0e3', false);
  // o que segura nas mãos
  const segura = (it, i) => {
    const m = escolha(it), s = i ? 1 : -1, hx = mao[i][0], hy = mao[i][1], esc = it.nome === 'Escudo de Tampa de Lixo', t = it.maos === 2 ? 128 : esc ? 74 : 88;
    const fg = !esc && figura(it, { vestido: true });
    // desenho novo: o ponto da empunhadura cai na mão, um pouco mais em pé para caber
    if (fg) { const pg = G.Arte.pega(it.nome), sc = it.maos === 2 ? .88 : .76; x.save(); x.translate(hx, hy); x.scale(s * sc, sc); x.rotate(-.22); poe(x, fg, -pg[0], -pg[1], 1); x.restore(); }
    else if (m) {
      x.save();
      if (esc) { forma(radial(x, hx - 6, hy - 6, 4, 36, '#e8eef2', '#a8b4bc', '#5a666e'), () => x.arc(hx, hy, 33, 0, 7)); x.strokeStyle = '#5a666e'; x.lineWidth = 3; x.beginPath(); x.arc(hx, hy, 23, 0, 7); x.stroke(); forma('#7a868e', () => rr(x, hx - 12, hy - 4, 24, 9, 4), 3); x.restore(); return; }
      x.translate(hx + s * (t * .16), hy - t * .28); if (s < 0) x.scale(-1, 1); if (it.nome === 'Lança Comprida') x.rotate(Math.PI); icone(x, m.i, 0, 0, t, m.c, false); x.restore();
    }
    forma(pele, () => x.arc(hx, hy, 11 * Math.min(1.1, larg), 0, 7), 3.5);
  };
  if (m1) segura(m1, 0); else forma(pele, () => x.arc(mao[0][0], mao[0][1], 11, 0, 7), 3.5);
  if (m2) segura(m2, 1); else forma(pele, () => x.arc(mao[1][0], mao[1][1], 11, 0, 7), 3.5);
  if (temE('Anel Bonitinho')) { x.fillStyle = '#ff9ad0'; x.beginPath(); x.arc(mao[1][0], mao[1][1] - 9, 5, 0, 7); x.fill(); tra(2); G.Arte._u.faisca(x, mao[1][0] + 4, mao[1][1] - 13, 9, '#ffffff'); }
  return { u: blob(c), yc };
}
// retrato redondo: recorta a cabeça do herói (a cabeça muda de altura com a raça)
const heroiImg = p => heroi(p).u;
const heroiCab = p => heroi(p).yc / HH;

// ---------- monstro sem fundo ----------
function monstro(cta) {
  return guarda('m|' + cta.nome, () => {
    const S = 420, [c, x] = tela(S, S), m = escolha(cta), cor = (m && m.c) || '#c8a070', ch = (cta.nivel || 1) >= 14;
    if (ch) halo(x, S / 2, S / 2, 205, '#ff3a1a', .5);
    x.fillStyle = 'rgba(0,0,0,.4)'; x.beginPath(); x.ellipse(S / 2, S - 26, 130, 16, 0, 0, 7); x.fill();
    // um tico menor que a tela, com sobra em volta para nada ser cortado
    const fig = G.Arte.figura && G.Arte.figura(cta, S * .94, { margem: 6 });
    if (fig) { x.drawImage(fig, (S - fig.width) / 2, S - 29 - fig.height * 192 / 212); return blob(c); }
    if (!(m && icone(x, m.i, S / 2, S / 2 - 4, 350, cor))) emoji(x, cta.e, S / 2, S / 2, 250);
    if (m && m.x) icone(x, m.x, S / 2 + 122, S / 2 + 98, 124, m.xc || '#ffd45a');
    return blob(c);
  });
}

// ---------- salas ----------
const SW = 1280, SH = 560;
const SALAS = {
  corredor: { nome: 'Corredor de Pedra', a: '#3d332b', b: '#17110d', ch: '#54432f', luz: '#ffb347' },
  cripta: { nome: 'Cripta Esquecida', a: '#2b3340', b: '#0e1218', ch: '#3c4450', luz: '#8ac8ff' },
  cozinha: { nome: 'Cozinha do Ogro', a: '#4c3322', b: '#1c100a', ch: '#6a4a2e', luz: '#ff9a4a' },
  biblioteca: { nome: 'Biblioteca Proibida', a: '#33283c', b: '#130d18', ch: '#5a3c28', luz: '#ffd98a' },
  esgoto: { nome: 'Esgoto Encantado', a: '#26392f', b: '#0c1510', ch: '#2f4a38', luz: '#9aff8a' },
  covil: { nome: 'Covil do Chefão', a: '#471d16', b: '#160604', ch: '#5a2a1c', luz: '#ff5a2a' },
  tesouraria: { nome: 'Sala do Tesouro', a: '#4a3a18', b: '#1a1206', ch: '#6e5222', luz: '#ffe27a' },
};
function sala(tipo) {
  const T = SALAS[tipo] || SALAS.corredor;
  return guarda('s|' + tipo, () => {
    const [c, x] = tela(SW, SH), R = rng('sala' + tipo), y0 = 330;
    x.fillStyle = grad(x, 0, 0, 0, y0, T.b, T.a); x.fillRect(0, 0, SW, SH);
    // parede de blocos
    for (let r = 0, yy = -10; yy < y0; r++, yy += 46) for (let xx = (r % 2) * -50; xx < SW; xx += 100) { x.fillStyle = al(mix(T.a, '#ffffff', .03 + R() * .08), .6); rr(x, xx + 2, yy + 2, 95, 41, 7); x.fill(); x.strokeStyle = 'rgba(0,0,0,.4)'; x.lineWidth = 2.5; x.stroke(); }
    // chão em perspectiva
    x.fillStyle = grad(x, 0, y0, 0, SH, mix(T.ch, '#000000', .35), T.ch); x.fillRect(0, y0, SW, SH - y0);
    x.strokeStyle = 'rgba(0,0,0,.4)'; x.lineWidth = 3;
    for (let i = 1; i < 6; i++) { const yy = y0 + (SH - y0) * (i / 6) ** 1.6; x.beginPath(); x.moveTo(0, yy); x.lineTo(SW, yy); x.stroke(); }
    for (let i = -12; i <= 12; i++) { x.beginPath(); x.moveTo(SW / 2 + i * 70, y0); x.lineTo(SW / 2 + i * 190, SH); x.stroke(); }
    x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(0, y0 - 5, SW, 9);
    const forma = (cor, d, lw = 5) => { x.beginPath(); d(); x.fillStyle = cor; x.fill(); if (lw) { x.strokeStyle = TINTA; x.lineWidth = lw; x.lineJoin = 'round'; x.stroke(); } };
    const arco = (ax, aw, ah, cor) => { forma(mix(T.a, '#ffffff', .16), () => { x.moveTo(ax - aw / 2 - 14, y0); x.lineTo(ax - aw / 2 - 14, y0 - ah + aw / 2); x.arc(ax, y0 - ah + aw / 2, aw / 2 + 14, Math.PI, 0); x.lineTo(ax + aw / 2 + 14, y0); x.closePath(); }); forma(cor, () => { x.moveTo(ax - aw / 2, y0); x.lineTo(ax - aw / 2, y0 - ah + aw / 2); x.arc(ax, y0 - ah + aw / 2, aw / 2, Math.PI, 0); x.lineTo(ax + aw / 2, y0); x.closePath(); }); };
    const vela = (vx, vy, h = 24) => { halo(x, vx, vy - h - 8, 46, T.luz, .55); forma('#f0e6cc', () => rr(x, vx - 6, vy - h, 12, h, 3), 3); x.fillStyle = '#fff0a0'; x.beginPath(); x.ellipse(vx, vy - h - 8, 4, 9, 0, 0, 7); x.fill(); };
    if (tipo === 'corredor') { arco(640, 220, 270, '#080504'); arco(210, 140, 220, '#0a0605'); arco(1070, 140, 220, '#0a0605'); }
    if (tipo === 'cripta') { for (const ax of [200, 640, 1080]) arco(ax, 170, 240, '#070a10'); for (const ax of [200, 1080]) { forma('#6a7484', () => { x.moveTo(ax - 80, y0 + 80); x.lineTo(ax - 66, y0 + 10); x.lineTo(ax + 66, y0 + 10); x.lineTo(ax + 80, y0 + 80); x.closePath(); }); forma('#8490a2', () => rr(x, ax - 82, y0 - 8, 164, 24, 5)); icone(x, 'crowned-skull', ax, y0 + 46, 50, '#aab4c4', false); } vela(420, y0 + 6); vela(446, y0 + 10, 16); vela(850, y0 + 6); icone(x, 'skeleton', 640, 230, 180, '#7a8698'); }
    if (tipo === 'cozinha') { arco(640, 260, 220, '#1a0804'); halo(x, 640, 300, 170, '#ff7a2a', .8); icone(x, 'cooking-pot', 640, 262, 160, '#6a6e78'); for (const lado of [70, 930]) { forma('#5a3a20', () => x.rect(lado, 170, 280, 14)); for (let i = 0; i < 5; i++) icone(x, ['saucepan', 'camp-cooking-pot', 'round-potion', 'carrot', 'chili-pepper'][(i + (lado > 500 ? 2 : 0)) % 5], lado + 34 + i * 52, 142, 50, ['#a8b4bc', '#8a8f98', '#8af04a', '#ff8a1c', '#ff3a2a'][(i + (lado > 500 ? 2 : 0)) % 5], false); } forma('#6e4826', () => rr(x, 60, y0 - 40, 260, 90, 8)); forma('#6e4826', () => rr(x, 960, y0 - 40, 260, 90, 8)); }
    if (tipo === 'biblioteca') { for (const lx of [40, 300, 740, 1000]) { forma('#4a2e18', () => x.rect(lx, 40, 240, y0 - 36)); for (let r = 0; r < 4; r++) { const by = 100 + r * 66; x.fillStyle = '#1c0f06'; x.fillRect(lx + 10, by - 54, 220, 56); let bx = lx + 14; while (bx < lx + 216) { const bw = 9 + R() * 13, bh = 32 + R() * 18; x.fillStyle = ['#8a2a2a', '#2a5a7a', '#3a6a3a', '#8a6a2a', '#5a3a7a', '#b0a080'][R() * 6 | 0]; x.fillRect(bx, by - bh, bw, bh); x.fillStyle = 'rgba(255,220,120,.45)'; x.fillRect(bx, by - bh + 7, bw, 3); bx += bw + 2; } } } arco(640, 120, 250, '#08060c'); vela(640, y0 + 10, 30); icone(x, 'spell-book', 560, y0 + 26, 70, '#a07ae0'); }
    if (tipo === 'esgoto') { for (const ax of [260, 1020]) { forma('#4e5e56', () => x.arc(ax, 200, 96, 0, 7)); forma('#050a07', () => x.arc(ax, 200, 74, 0, 7)); x.strokeStyle = '#5e7066'; x.lineWidth = 8; for (let i = -2; i <= 2; i++) { x.beginPath(); x.moveTo(ax + i * 28, 134); x.lineTo(ax + i * 28, 266); x.stroke(); } x.fillStyle = grad(x, 0, 250, 0, SH, 'rgba(120,230,110,.75)', 'rgba(60,140,70,.35)'); x.beginPath(); x.moveTo(ax - 50, 256); x.lineTo(ax + 50, 256); x.lineTo(ax + 80, 440); x.lineTo(ax - 80, 440); x.fill(); } x.fillStyle = grad(x, 0, 400, 0, SH, 'rgba(90,200,90,.5)', 'rgba(30,90,45,.8)'); x.beginPath(); x.moveTo(0, 430); for (let xx = 0; xx <= SW; xx += 40) x.quadraticCurveTo(xx + 20, 418 + (xx / 40 % 2) * 20, xx + 40, 430); x.lineTo(SW, SH); x.lineTo(0, SH); x.fill(); arco(640, 180, 230, '#060c08'); }
    if (tipo === 'covil') { x.fillStyle = '#0c0302'; x.beginPath(); x.moveTo(330, y0); for (let i = 0; i <= 14; i++) x.lineTo(330 + i * 44, y0 - Math.sin(i / 14 * Math.PI) * 280 - R() * 24); x.lineTo(950, y0); x.fill(); halo(x, 640, 270, 230, '#ff4a1a', .5); icone(x, 'evil-eyes', 640, 210, 190, '#ff6a2a'); for (const [ox, s] of [[180, 90], [1090, 100], [330, 60], [960, 56]]) icone(x, 'horned-skull', ox, y0 + 10, s, '#cabfa4'); x.strokeStyle = 'rgba(255,110,40,.8)'; x.lineWidth = 5; for (let i = 0; i < 6; i++) { let lx = R() * SW, ly = 400 + R() * 40; x.beginPath(); x.moveTo(lx, ly); for (let q = 0; q < 5; q++) x.lineTo(lx += 20 + R() * 30, ly += R() * 30 - 6); x.stroke(); } }
    if (tipo === 'tesouraria') { arco(640, 200, 250, '#120a02'); for (const [px, pw] of [[180, 300], [1090, 320]]) { forma('#c8921c', () => { x.moveTo(px - pw / 2, y0 + 70); x.quadraticCurveTo(px - 60, y0 - 70, px, y0 - 74); x.quadraticCurveTo(px + 70, y0 - 60, px + pw / 2, y0 + 70); x.closePath(); }); for (let i = 0; i < 70; i++) { const a = R() * 2 - 1, mx = px + a * pw * .42, my = y0 + 62 - R() * (1 - Math.abs(a)) * 120; x.fillStyle = ['#ffe27a', '#f0b93c', '#fff2b0'][i % 3]; x.beginPath(); x.ellipse(mx, my, 9, 5, 0, 0, 7); x.fill(); x.strokeStyle = '#7a5208'; x.lineWidth = 1.5; x.stroke(); } } icone(x, 'open-treasure-chest', 420, y0 - 10, 130, '#d09a4a'); icone(x, 'crown', 1090, y0 - 96, 70, '#ffd45a'); halo(x, 640, 260, 300, '#ffd45a', .25); }
    for (const tx of [40, 480, 800, 1240]) tocha(x, tx, 150, T.luz);
    vinheta(x, SW, SH, .6); grao(x, SW, SH, .07);
    return blob(c, .82);
  });
}
Object.assign(G.Arte, { heroi: heroiImg, heroiCab, monstro, sala, SALAS, VISUAIS });
})(typeof window !== 'undefined' ? window : globalThis);
