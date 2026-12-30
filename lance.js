// ===== Cartas que mexem na luta: a carta desce, bate no alvo e ele fica furioso ou fraco =====
// retrato da luta para comparar depois
function fotoLuta() {
  const c = E.combate; if (!c) return null;
  const forca = {}; R.participantes(c).forEach(j => { forca[j] = R.forcaJog(E, j); });
  return { ef: (c.ef || []).length, usados: (c.usados || []).map(k => k.id), refs: Object.fromEntries(c.monstros.map(x => [x.carta.id, x.ref.map(r => r.id)])), tm: Object.fromEntries(c.monstros.map(x => [x.carta.id, R.bonusTime(E, x)])), dobro: Object.keys(c.dobro || {}).filter(j => c.dobro[j]).map(Number), forca, H: R.forcaHerois(E), M: R.forcaMonstros(E) };
}
// o que foi jogado: { i: quem, k: carta, lado, mid: monstro, j: herói, tom: 'furia' | 'fraqueza', txt }
function acharLances(a, ev) {
  const c = E.combate, f = a.luta; if (!c || !f || ev.combateNovo) return [];
  const L = [], sinal = v => (v > 0 ? '+' : '−') + Math.abs(v), sairam = [];
  E.jog.forEach((p, i) => (a.maos[i] || []).forEach(id => { if (!p.mao.some(k => k.id === id)) sairam.push([i, id]); }));
  // -2 = foi a Masmorra que jogou (Todos Juntos)
  const masm = ev.linhas.some(l => /A Masmorra (jogou|soltou) |: chegou outro igual!$/.test(l) && l.includes('A Masmorra'));
  const dono = id => { const x = sairam.find(s => s[1] === id); return x ? x[0] : masm ? -2 : ev.ator; };
  // reforços presos no monstro
  c.monstros.forEach(x => {
    const antes = f.refs[x.carta.id];
    if (!antes && x.carta.copia) { const k = (c.usados || []).find(u => u.dobra && x.carta.id.endsWith('~' + u.id)); L.push({ i: k ? dono(k.id) : ev.ator, k, lado: 'mon', mid: x.carta.id, tom: 'furia', novo: true, par: true, txt: `Chegou outro igual! +${R.forcaMonstro(E, x)}` }); return; }
    if (!antes) { const i = dono(x.carta.id), er = sairam.find(s => s[0] === i && s[1] !== x.carta.id); L.push({ i, k: x.carta, lado: 'mon', mid: x.carta.id, tom: 'furia', novo: true, junto: er && er[1], txt: `Entrou na luta! +${R.forcaMonstro(E, x)}` }); return; }
    x.ref.filter(r => !antes.includes(r.id)).forEach(r => L.push({ i: dono(r.id), k: r, lado: 'mon', mid: x.carta.id, tom: r.bonus < 0 ? 'fraqueza' : 'furia', txt: `${r.bonus < 0 ? 'Enfraqueceu' : 'Ficou furioso'}! ${sinal(r.bonus)}` }));
  });
  // parceiro entrou e o time está ganhando: o monstro fica mais forte
  c.monstros.forEach(x => { const d = R.bonusTime(E, x) - ((f.tm || {})[x.carta.id] ?? 1e9); if (d > 0) L.push({ i: c.ajudantes[c.ajudantes.length - 1], k: null, lado: 'mon', mid: x.carta.id, tom: 'furia', txt: `Ficou mais forte! +${d}` }); });
  // poções e poderes de classe
  (c.ef || []).slice(f.ef).forEach(x => {
    const u = (c.usados || []).find(k => k.nome === x.rotulo && !f.usados.includes(k.id) && !L.some(l => l.k === k)), i = u ? dono(u.id) : ev.ator;
    const touro = /^Viu Vermelho de /.test(x.rotulo) ? c.quem : null;
    // poder: mostra a carta da classe ou da raça de quem usou
    const k = u || (/^Ilusão de /.test(x.rotulo) && [...E.descPorta].reverse().find(q => q.tipo === 'monstro' && x.rotulo === 'Ilusão de ' + q.nome)) || (/^(Baforada|Viu Vermelho) de |^Ilusão$/.test(x.rotulo) ? E.jog[touro == null ? i : touro].racas.find(q => q.ra === (x.rotulo === 'Ilusão' ? 'gnome' : touro == null ? 'draconato' : 'minotauro')) : null) || (i >= 0 && !/^(Baforada|Viu|Ilusão)/.test(x.rotulo) && E.jog[i].classes.find(q => q.cl === (/^Fúria/.test(x.rotulo) ? 'barbaro' : /^Punhalada/.test(x.rotulo) ? 'ladino' : 'clerigo')));
    const lin = !u && ev.linhas.find(l => l.includes('punhalada nas costas de ')), alvo = lin ? R.participantes(c).find(j => lin.includes(`costas de ${E.jog[j].nome} `)) : null;
    L.push({ i: touro != null ? touro : i, k, lado: x.lado, j: touro != null ? touro : alvo != null ? alvo : /^(Fúria|Ilusão|Baforada)/.test(x.rotulo) ? i : null, tom: x.valor < 0 ? 'fraqueza' : 'furia', txt: `${u ? (x.lado === 'mon' ? 'Ficou furioso' : 'Mais força') : esc(x.rotulo.split(' de ')[0])}! ${sinal(x.valor)}` });
  });
  // clone, nível emprestado, item roubado, maldição: a força de um herói mudou
  R.participantes(c).forEach(j => {
    if (f.forca[j] == null) return;
    const clone = c.dobro && c.dobro[j] && !f.dobro.includes(j), v = R.forcaJog(E, j) - f.forca[j]; if (!v && !clone) return;
    const mal = ev.maldicoes.some(x => x.alvo === j);
    let i = ev.ator, k = null;
    if (!mal) for (const [q, id] of sairam) {
      const jt = E.jog[q].equip.map(x => x.jeitinho).find(x => x && x.id === id), x = jt || acharCarta(id) || (c.usados || []).find(u => u.id === id);
      if (x && (jt || ['duplicador', 'roubaNivel'].includes(x.ef) || x.tipo === 'nivel')) { i = q; k = x; break; }
    }
    L.push({ i, k, mal, lado: 'her', j, tom: v < 0 ? 'fraqueza' : 'furia', txt: clone ? 'Força em dobro!' : `${v < 0 ? 'Enfraqueceu' : 'Mais força'}! ${sinal(v)}` });
  });
  return L.slice(0, 3);
}
// segura os números e textos antigos até a carta bater
function segurarLuta(f, T) {
  const cb = document.querySelector('#arena .cabo'), nH = $('totH'), nM = $('totM'); if (!cb || !nH || !nM) return;
  const H = nH.textContent, M = nM.textContent, p = cb.style.getPropertyValue('--p');
  nH.textContent = f.H; nM.textContent = f.M; cb.style.setProperty('--p', Math.max(8, Math.min(92, 50 + (f.H - f.M) * 4)) + '%');
  document.querySelectorAll('#arena .estado,#arena .refs,#arena .efeito,#arena .hinfo .fz,#arena .quadro .conta').forEach(el => el.animate([{ opacity: 0 }, { opacity: 0, offset: .9 }, { opacity: 1 }], { duration: T / .9 }));
  setTimeout(() => {
    const c2 = document.querySelector('#arena .cabo'), a = $('totH'), b = $('totM'); if (!c2 || !a || !b) return;
    // se a tela já foi redesenhada, os números novos já estão lá
    if (a.textContent === String(f.H) && b.textContent === String(f.M)) { a.textContent = H; b.textContent = M; c2.style.setProperty('--p', p); }
    for (const [el, v, n] of [[a, f.H, H], [b, f.M, M]]) if (String(v) !== n) el.animate([{ transform: 'none' }, { transform: 'scale(1.7)', offset: .3 }, { transform: 'none' }], { duration: 600, easing: 'ease-out' });
  }, T);
}
const alvoLance = x => x.lado === 'mon' ? (x.mid && document.querySelector(`#arena .mon[data-mid="${x.mid}"] .quadro`)) || document.querySelector('#arena .mon .quadro') : document.querySelector('#arena .lado.her');
// toca os lances em sequência e devolve o tempo total
function tocarLances(L, f, espera, m) {
  if (!L.length) return 0;
  if (CALMO.matches || L.calmo) { setTimeout(() => L.forEach(x => { const a = alvoLance(x), r = a && a.getBoundingClientRect(); if (r) flutuar(r.left + r.width / 2, r.top + 30, x.txt, x.tom === 'furia' ? 'ouro' : 'sangue'); }), espera); return espera + 900; }
  const v = Math.max(.75, ritmo()) * (anim === 'todas' ? 1 : .85), T = { vem: 420 * v, segura: Math.min(anim === 'todas' ? 1500 : 1050, 640 * fator()), bate: 330 * v, reage: 1500 * v }, um = x => x.k ? T.vem + T.segura + T.bate : 200;
  let t = espera; const primeiro = espera + um(L[0]);
  segurarLuta(f, primeiro);
  L.forEach(x => {
    if (x.novo) { const el = document.querySelector(`#arena .mon[data-mid="${x.mid}"]`); const o = x.par && el && el.previousElementSibling, dx = o ? o.getBoundingClientRect().left - el.getBoundingClientRect().left : 0;
      // o par sai de dentro do primeiro monstro
      if (el) el.animate([{ opacity: 0 }, { opacity: 0 }], { duration: t + um(x) }).onfinish = () => el.animate(x.par ? [{ opacity: 0, transform: `translateX(${dx}px)` }, { opacity: .9, transform: `translateX(${dx * .8}px) scale(1.06)`, offset: .3 }, { opacity: 1, transform: 'none' }] : [{ opacity: 0, transform: 'scale(1.5)' }, { opacity: 1, transform: 'none' }], { duration: x.par ? 700 : 320, easing: x.par ? 'ease-out' : 'ease-in' }); }
    if (x.k) setTimeout(() => descerCarta(x, T, m), t);
    setTimeout(() => reacaoLuta(x, T.reage), t + um(x)); t += um(x) + T.reage * (x === L[L.length - 1] ? 1 : .75);
  });
  return t;
}
function descerCarta(x, T, m) {
  const alvo = alvoLance(x); if (!E || !alvo) return;
  const el = document.createElement('div'); el.className = 'palco lanceC ' + x.tom; el.innerHTML = (x.i >= 0 ? `<b class="lanceQ">${ic(x.i === m ? 'Você' : esc(E.jog[x.i].nome))}</b>` : x.i === -2 ? `<b class="lanceQ masm">${ic('😈 A Masmorra')}</b>` : '') + ic(cartaHTML(x.k, 'palcoC')); $('fx').appendChild(el);
  const w = el.offsetWidth, h = el.offsetHeight, ra = alvo.getBoundingClientRect(), ar = $('arena').getBoundingClientRect(), cx = ra.left + ra.width / 2, cy = ra.top + ra.height * .42;
  // para no alto, entre o centro e o alvo, e depois despenca
  const px = Math.max(w / 2 + 8, Math.min(innerWidth - w / 2 - 8, (ar.left + ar.width / 2) * .45 + cx * .55)), py = Math.max(h / 2 + 34, Math.min(innerHeight - h / 2 - 8, ar.top + h * .52));
  Object.assign(el.style, { left: px - w / 2 + 'px', top: py - h / 2 + 'px' });
  const de = x.i === -2 ? $('modoP') : x.i === m ? $('leque') : $('op' + x.i), rd = de && de.getBoundingClientRect(), D = T.vem + T.segura + T.bate, a = T.vem / D, b = (T.vem + T.segura) / D;
  const ini = rd && rd.width ? `translate(${rd.left + rd.width / 2 - px}px,${rd.top + rd.height / 2 - py}px) scale(.25) rotate(-14deg)` : 'translateY(-60vh) scale(.7)', dx = cx - px, dy = cy - py, s = Math.max(.32, Math.min(.72, ra.width * .5 / w));
  som('carta'); setTimeout(() => som('fx:vulto'), Math.max(0, T.vem + T.segura - 60));
  el.animate([
    { transform: ini, opacity: 0, easing: 'cubic-bezier(.2,.8,.3,1)' }, { transform: 'none', opacity: 1, offset: a, easing: 'ease-in-out' },
    { transform: 'translateY(6px) rotate(1deg)', opacity: 1, offset: a + (b - a) * .75, easing: 'ease-out' }, { transform: 'translateY(-26px) scale(1.12) rotate(-5deg)', opacity: 1, offset: b, easing: 'cubic-bezier(.7,0,1,.6)' },
    { transform: `translate(${dx}px,${dy}px) scale(${s}) rotate(3deg)`, opacity: 1 }], { duration: D, fill: 'both' }).onfinish = () => {
    // some queimando (fúria) ou murchando (fraqueza)
    const p = `translate(${dx}px,${dy}px) scale(${s})`;
    el.animate(x.tom === 'furia' ? [{ transform: p, filter: 'brightness(1)', opacity: 1 }, { transform: p + ' scale(1.25)', filter: 'brightness(3) sepia(1) saturate(4)', opacity: .9, offset: .35 }, { transform: p + ' scale(1.7)', filter: 'brightness(4) sepia(1) saturate(5)', opacity: 0 }]
      : [{ transform: p, filter: 'none', opacity: 1 }, { transform: p + ' translateY(12%) rotate(6deg) scale(.95)', filter: 'grayscale(.8) brightness(.8)', opacity: .9, offset: .4 }, { transform: p + ' translateY(60%) rotate(14deg) scale(.7)', filter: 'grayscale(1) brightness(.5)', opacity: 0 }], { duration: 520, fill: 'both' }).onfinish = () => el.remove();
  };
}
function reacaoLuta(x, T) {
  const alvo = alvoLance(x); if (!E || !E.combate || !alvo) return;
  LutaViva.lance(x);
  const furia = x.tom === 'furia', mon = x.lado === 'mon', r = alvo.getBoundingClientRect(), umSo = !mon && x.j != null && document.querySelector(`#arena .heroi[data-k="her${x.j}"]`), ru = umSo ? umSo.getBoundingClientRect() : r;
  // o som da própria carta, depois a reação; quem atrapalha de fora ganha o som de traição
  const sc = Sabor.somCarta(x.k), trai = !x.mal && mon === furia && !R.participantes(E.combate).includes(x.i);
  som(sc ? 'fx:' + sc : 'golpe', 'golpe'); if (furia && !sc) som('fx:peso');
  if (trai) setTimeout(() => som('traicao'), 260); else if (!mon || !furia) setTimeout(() => som(furia ? 'furia' : 'fraqueza'), sc ? 320 : 90);
  if (mon && furia) { const c = E.combate.monstros.find(q => q.carta.id === x.mid) || E.combate.monstros[0]; if (c && typeof Som !== 'undefined' && Som.fera) setTimeout(() => Som.fera(Sabor.vozDe(c.carta), { v: 1.1, ate: 2.4 }), trai ? 620 : 260); }
  // o quadro treme com a pancada
  const k = furia ? 1 : .5;
  alvo.animate([[0, 0], [-9, 7], [8, -6], [-6, 4], [4, -2], [0, 0]].map(([a, b]) => ({ transform: `translate(${a * k}px,${b * k}px)` })), { duration: 380 });
  // luz, partículas e aviso por cima do quadro
  const el = document.createElement('div'); el.className = `lanceR ${x.tom} ${mon ? 'mon' : 'her'}`;
  Object.assign(el.style, { left: ru.left + 'px', top: ru.top + 'px', width: ru.width + 'px', height: ru.height + 'px' }); el.style.setProperty('--cor', furia ? (mon ? '#ff5a1c' : '#ffc53a') : '#7fb4ff');
  el.innerHTML = `<div class="lrLuz"></div>${furia ? '<div class="lrRaios"></div>' : ''}<div class="cPart"></div><i class="lrOnda"></i>`; $('fx').appendChild(el);
  const av = document.createElement('b'); av.className = `lrTxt ${x.tom} ${mon ? 'mon' : 'her'}`; av.innerHTML = x.txt; av.style.maxWidth = Math.max(170, ru.width + 16) + 'px'; $('fx').appendChild(av);
  const lt = Math.min(innerWidth - av.offsetWidth - 6, Math.max(6, ru.left + ru.width / 2 - av.offsetWidth / 2)); Object.assign(av.style, { left: lt + 'px', top: ru.top + ru.height * (mon ? .1 : .6) + 'px' });
  const q = s => el.querySelector(s), an = (e, kf, d, o) => e && e.animate(kf, { duration: d, fill: 'both', easing: 'ease-out', ...o });
  an(q('.lrOnda'), [{ transform: 'translate(-50%,-50%) scale(.1)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 0 }], 520);
  an(q('.lrLuz'), furia ? [{ opacity: 0 }, { opacity: .9, offset: .1 }, { opacity: .45, offset: .3 }, { opacity: .8, offset: .5 }, { opacity: .4, offset: .7 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: .9, offset: .25 }, { opacity: .8, offset: .7 }, { opacity: 0 }], T);
  an(q('.lrRaios'), [{ opacity: 0, transform: 'scale(.6) rotate(0)' }, { opacity: .38, offset: .2 }, { opacity: 0, transform: 'scale(1.3) rotate(26deg)' }], T * .9);
  if (furia) { particulas(q('.cPart'), 'fogo', mon ? '#ff5a1c' : '#ffc53a', T * .9); particulas(q('.cPart'), 'faiscas', '#ffd45a', T * .6); } else particulas(q('.cPart'), 'gotas', '#9fd0ff', T * .7), particulas(q('.cPart'), 'fumaca', '#46608c', T);
  an(av, furia ? [{ transform: 'scale(2.6) rotate(-8deg)', opacity: 0 }, { transform: 'scale(1) rotate(-4deg)', opacity: 1, offset: .16, easing: 'linear' }, { transform: 'scale(1.06) rotate(-4deg)', opacity: 1, offset: .8 }, { transform: 'scale(1.15) rotate(-4deg)', opacity: 0 }] : [{ transform: 'translateY(-40px) scale(1.1)', opacity: 0 }, { transform: 'none', opacity: 1, offset: .22 }, { transform: 'translateY(8px) rotate(2deg)', opacity: 1, offset: .75 }, { transform: 'translateY(38px) rotate(5deg)', opacity: 0 }], T * 1.12).onfinish = () => av.remove();
  setTimeout(() => el.remove(), T * 1.4);
  // o personagem: cresce e bufa de raiva, ou murcha e cambaleia
  const figs = mon ? (x.mid ? [alvo] : [...document.querySelectorAll('#arena .mon .quadro')]).map(e => e.querySelector('.qm')) : [...(umSo || alvo).querySelectorAll('.fig')];
  const brilho = mon ? 'rgba(255,70,20,.95)' : 'rgba(255,190,50,.95)', S = (s, a = 0, y = 0) => mon ? `translateY(${y}%) rotate(${a}deg) scale(${s})` : `rotate(${a}deg) scale(${s > 1 ? 1 + (s - 1) * .2 : s})`;
  figs.forEach(g => {
    if (!g) return;
    if (furia) { const F = b => `brightness(${b}) saturate(1.5) drop-shadow(0 0 12px ${brilho})`; g.animate([{ transform: S(1), filter: 'none' }, { transform: S(.94, 0, 2), filter: F(1), offset: .08 }, { transform: S(1.15, -3, -3), filter: F(1.45), offset: .22 }, ...[.3, .38, .46, .54, .62].map((o, i) => ({ transform: S(1.13, i % 2 ? -2.4 : 2.4, -2), filter: F(i % 2 ? 1.35 : 1.1), offset: o })), { transform: S(1.1, 0, -1), filter: F(1.15), offset: .78 }, { transform: S(1), filter: 'none' }], { duration: T, easing: 'ease-in-out' }); }
    else { const F = 'grayscale(.75) brightness(.72) hue-rotate(10deg)'; g.animate([{ transform: S(1), filter: 'none' }, { transform: 'translateY(2%) scale(1.06,.86)', filter: F, offset: .14 }, { transform: 'translateY(3%) rotate(-5deg) scale(.88)', filter: F, offset: .34 }, { transform: 'translateY(3%) rotate(5deg) scale(.86)', filter: F, offset: .54 }, { transform: 'translateY(3%) rotate(-3deg) scale(.88)', filter: F, offset: .74 }, { transform: S(1), filter: 'none' }], { duration: T, easing: 'ease-in-out' }); }
  });
  if (x.j === meu() || (!mon && x.j == null && R.emCombate(E, meu()))) vibrar(furia ? [40, 30, 40, 30, 90] : [160]);
}
