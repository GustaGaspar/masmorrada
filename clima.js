// Imersão: salas, porta em tela cheia, cenas de luta, narrador, reações, prêmios e conquistas (só visual, não muda regras)
const LER = (k, p) => { try { const v = JSON.parse(localStorage.getItem('masmorrada.' + k)); return v == null ? p : v; } catch (e) { return p; } };
const GUARDAR = (k, v) => { try { localStorage.setItem('masmorrada.' + k, JSON.stringify(v)); } catch (e) { /* sem armazenamento */ } };
const CALMO = matchMedia('(prefers-reduced-motion:reduce)');
const ritmo = () => Math.min(1.2, fator());
function vibrar(p) { try { if (navigator.vibrate && !(typeof Som !== 'undefined' && Som.mudo)) navigator.vibrate(p); } catch (e) { /* sem vibração */ } }

// ===== Desenhos do herói e do monstro =====
function figUrl(p) { try { return Arte.heroi(p); } catch (e) { return ''; } }
function figHTML(p, i, cls = '') { const u = figUrl(p); return `<img class="fig ${cls}" data-fig="${i}" src="${u}" alt="" draggable="false">`; }
function monUrl(c) { try { return (Arte.pintura && Arte.pintura(c)) || Arte.monstro(c); } catch (e) { return ''; } }
function retrato(p) {
  // recorta a cabeça do corpo inteiro
  const u = figUrl(p); if (!u) return '';
  const z = 2.5, sy = z * 340 / 300, cy = Arte.heroiCab(p) - .015, y = (cy * sy - .5) / (sy - 1) * 100;
  return `background-image:url('${u}'),radial-gradient(circle at 50% 35%,#7d8fa3,#2c3644);background-size:${z * 100}% auto,cover;background-position:50% ${y.toFixed(1)}%,0 0;background-repeat:no-repeat`;
}
// reação do herói: anima todos os desenhos dele na tela
const REAG = {
  feliz: [[{ transform: 'none' }, { transform: 'translateY(-16%) rotate(-5deg)' }, { transform: 'none' }, { transform: 'translateY(-12%) rotate(5deg)' }, { transform: 'none' }], 900],
  dor: [[{ transform: 'none', filter: 'none' }, { transform: 'translateX(-9%) rotate(-9deg)', filter: 'brightness(1.7) sepia(1) hue-rotate(-40deg) saturate(4)' }, { transform: 'translateX(8%) rotate(7deg)' }, { transform: 'translateX(-4%)' }, { transform: 'none', filter: 'none' }], 700],
  foge: [[{ transform: 'none', opacity: 1 }, { transform: 'translateX(-14%) rotate(-7deg) scaleX(-1)', opacity: 1, offset: .25 }, { transform: 'translateX(-70%) rotate(-10deg) scaleX(-1)', opacity: 0, offset: .7 }, { transform: 'none', opacity: 0, offset: .71 }, { transform: 'none', opacity: 1 }], 1400],
  fantasma: [[{ transform: 'none', opacity: 1, filter: 'none' }, { transform: 'translateY(-10%)', opacity: .45, filter: 'grayscale(1) brightness(1.8)', offset: .25 }, { transform: 'translateY(-26%) rotate(4deg)', opacity: .35, filter: 'grayscale(1) brightness(1.8)', offset: .75 }, { transform: 'none', opacity: 1, filter: 'none' }], 2800],
  ataca: [[{ transform: 'none' }, { transform: 'translateX(-10%) rotate(-6deg)', offset: .3 }, { transform: 'translateX(26%) rotate(10deg)', offset: .5 }, { transform: 'none' }], 650],
};
function reagir(i, tipo) {
  const r = REAG[tipo]; if (!r || CALMO.matches) return;
  document.querySelectorAll(`[data-fig="${i}"]`).forEach(el => el.animate(r[0], { duration: r[1], easing: 'ease-in-out' }));
}

// ===== Sala da masmorra =====
let salaAtual = '', camada = 0;
function tipoSala() {
  const c = E.combate, x = c ? c.monstros[0] && c.monstros[0].carta : E.aberta && E.aberta.c;
  if (x && x.tipo === 'monstro') { if (x.nivel >= 14) return 'covil'; const s = Sabor.casa(x.nome); if (s) return s; }
  if (!E.aberta) return 'corredor';
  const L = ['corredor', 'cripta', 'cozinha', 'biblioteca', 'esgoto', 'tesouraria'];
  return L[(E.aberta.n * 7 + String(x && x.nome).length) % L.length];
}
function andar() { return Math.max(1, ...E.jog.map(p => p.nivel)); }
function montarCena() {
  if ($('cenario')) return;
  const el = document.createElement('div'); el.id = 'cenario';
  el.innerHTML = `<div class="sala"></div><div class="sala"></div><div class="nevoa"></div><div class="nevoa n2"></div><div class="po">${Array.from({ length: 16 }, () => `<i style="left:${Math.random() * 100 | 0}%;top:${20 + Math.random() * 75 | 0}%;animation-delay:-${(Math.random() * 14).toFixed(1)}s;animation-duration:${(9 + Math.random() * 9).toFixed(1)}s"></i>`).join('')}</div><div class="luzT"></div><div class="fundura"></div>`;
  $('meio').insertBefore(el, $('meio').firstChild);
  const p = document.createElement('div'); p.id = 'placaSala'; $('meio').appendChild(p);
}
function atualizarSala() {
  montarCena(); document.body.classList.toggle('em-luta', !!E.combate);
  const t = tipoSala(), a = andar(), S = Arte.SALAS[t];
  if (t !== salaAtual) {
    salaAtual = t; camada = 1 - camada;
    const L = document.querySelectorAll('#cenario .sala');
    L[camada].style.backgroundImage = `url('${(Arte.salaPintada && Arte.salaPintada(t)) || Arte.sala(t)}')`;
    L[camada].classList.add('on'); L[1 - camada].classList.remove('on');
    $('cenario').style.setProperty('--luz', S.luz);
    if (typeof Som !== 'undefined' && Som.ambiente) Som.ambiente(t);
  }
  const f = (a - 1) / Math.max(1, meta() - 1);
  document.querySelector('#cenario .fundura').style.opacity = (f * .55).toFixed(2);
  document.querySelector('#cenario .nevoa').style.opacity = (.25 + f * .5).toFixed(2);
  set($('placaSala'), `<b>${S.nome}</b> · ${a}º andar`);
  // música conforme a situação
  const c = E.combate, chefe = c && c.monstros.some(x => x.carta.nivel >= 14), quase = E.jog.some(p => p.nivel >= meta() - 1);
  if (typeof Som !== 'undefined' && Som.clima) Som.clima(E.fim ? 'explora' : chefe ? 'chefe' : c ? 'luta' : quase ? 'tensao' : 'explora');
}

// ===== Porta em tela cheia =====
// a carta aparece por baixo; a porta abre e mostra. Tocar pula.
function portaGrande(carta, minha) {
  if (CALMO.matches) { portaAbrindo(); return 0; }
  const f = ritmo() * (minha ? 1 : .8), el = document.createElement('div'), r = $('meio').getBoundingClientRect(), mon = carta.tipo === 'monstro', ruim = carta.tipo === 'maldicao';
  el.className = 'portaG' + (minha ? ' cheia' : '') + (mon ? ' temM' : ruim ? ' temR' : '');
  if (!minha) Object.assign(el.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  const v = arte('verso', 'porta');
  el.innerHTML = `<div class="pBatente"><div class="pLuz"></div><div class="pF e"><i style="background-image:url('${v}')"></i></div><div class="pF d"><i style="background-image:url('${v}')"></i></div></div><span>${minha ? 'O que será que tem aí dentro…' : ''}</span>`;
  document.body.appendChild(el);
  const fim = () => { if (!el.isConnected) return; el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }).onfinish = () => el.remove(); };
  el.onclick = fim;
  el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160 });
  const b = el.querySelector('.pBatente'), t1 = 850 * f;
  som('vez'); if (minha) vibrar([20, 60, 20]);
  b.animate([{ transform: 'scale(.92)' }, { transform: 'scale(1)', offset: .4 }, { transform: 'scale(1.01) rotate(.8deg)', offset: .55 }, { transform: 'scale(1) rotate(-.8deg)', offset: .7 }, { transform: 'scale(1.02)' }], { duration: t1, easing: 'ease-out' });
  setTimeout(() => {
    if (!el.isConnected) return;
    const o = { duration: 520 * f, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' };
    el.querySelector('.pF.e').animate([{ transform: 'none' }, { transform: 'rotateY(-104deg)' }], o);
    el.querySelector('.pF.d').animate([{ transform: 'none' }, { transform: 'rotateY(104deg)' }], o);
    el.querySelector('.pLuz').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 * f, fill: 'forwards' });
    setTimeout(fim, 520 * f);
  }, t1);
  return t1;
}
// monstro de nível alto entra com apresentação
function entradaChefe(c, atraso) {
  setTimeout(() => {
    const el = document.createElement('div'); el.className = 'chefeG';
    el.innerHTML = `<img src="${monUrl(c)}" alt=""><b>${esc(c.nome)}</b><span>Nível ${c.nivel} · ${esc(Sabor.frase(c.nome))}</span>`;
    document.body.appendChild(el); vibrar([60, 40, 120]);
    el.animate([{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .82 }, { opacity: 0 }], { duration: 2100 * ritmo(), fill: 'both' }).onfinish = () => el.remove();
    el.querySelector('img').animate([{ transform: 'scale(.4)' }, { transform: 'scale(1.08)', offset: .25 }, { transform: 'scale(1)' }], { duration: 2100 * ritmo(), easing: 'ease-out' });
  }, atraso);
}
// a coisa ruim acontecendo
function cenaRuim(j, mon, txt, atraso) {
  setTimeout(() => {
    if (!E || !E.jog[j]) return;
    const el = document.createElement('div'), T = 1900 * ritmo(); el.className = 'ruimG';
    el.innerHTML = `<div class="rG"><img class="rh" src="${rolarAntes.fig || figUrl(E.jog[j])}" alt=""><img class="rm" src="${monUrl(mon)}" alt=""></div><b>${esc(mon.nome)} pegou ${j === meu() ? 'você' : esc(E.jog[j].nome)}!</b><span>${esc(txt)}</span>`;
    document.body.appendChild(el);
    el.animate([{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .85 }, { opacity: 0 }], { duration: T, fill: 'both' }).onfinish = () => el.remove();
    el.querySelector('.rm').animate([{ transform: 'translateX(30%)' }, { transform: 'translateX(40%) rotate(6deg)', offset: .25 }, { transform: 'translateX(-55%) rotate(-10deg) scale(1.12)', offset: .4 }, { transform: 'translateX(0)', offset: .65 }, { transform: 'none' }], { duration: T });
    el.querySelector('.rh').animate([{ transform: 'none', filter: 'none', offset: .36 }, { transform: 'translateX(-24%) rotate(-24deg)', filter: 'brightness(2) sepia(1) hue-rotate(-40deg) saturate(4)', offset: .46 }, { transform: 'translate(-20%,8%) rotate(-70deg)', filter: 'none', offset: .7 }, { transform: 'translate(-20%,8%) rotate(-74deg)' }], { duration: T, fill: 'forwards' });
    setTimeout(() => { som('golpe'); if (j === meu()) { tremor(); vibrar([120, 50, 80]); } }, T * .4);
  }, atraso);
}
// perseguição enquanto o dado rola
function perseguicao(j, mon, ok) {
  let el = $('fuga'); if (el) el.remove();
  if (!mon || CALMO.matches) return;
  el = document.createElement('div'); el.id = 'fuga';
  el.innerHTML = `<img src="${figUrl(E.jog[j])}" alt=""><img src="${monUrl(mon)}" alt="">`;
  $('dado').insertBefore(el, $('dado').firstChild);
  const [h, m] = el.children, T = 1300, pulo = n => Array.from({ length: 9 }, (_, i) => ({ transform: `translate(${n(i / 8)}%,${i % 2 ? -9 : 0}%) rotate(${i % 2 ? -5 : 4}deg)` }));
  h.animate(pulo(q => 30 - q * 30), { duration: T, fill: 'forwards' }); m.animate(pulo(q => 50 - q * 60), { duration: T, fill: 'forwards' });
  setTimeout(() => {
    if (!el.isConnected) return;
    if (ok) { h.animate([{ transform: 'none' }, { transform: 'translate(-190%,-6%) rotate(-10deg)', opacity: 0 }], { duration: 700, fill: 'forwards', easing: 'ease-in' }); m.animate([{ transform: 'translate(-10%,0)' }, { transform: 'translate(0,6%) rotate(12deg)' }], { duration: 500, fill: 'forwards' }); }
    else m.animate([{ transform: 'translate(-10%,0)' }, { transform: 'translate(-75%,-4%) scale(1.15)' }], { duration: 400, fill: 'forwards', easing: 'ease-in' });
  }, T);
  setTimeout(() => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).onfinish = () => el.remove(), 2500);
}
function acharMonstro(nome) {
  const L = [E.descPorta, E.combate ? E.combate.monstros.map(x => x.carta) : [], ...E.jog.map(p => p.mao)];
  for (const l of L) { const k = l.find(x => x.nome === nome && x.tipo === 'monstro'); if (k) return k; }
  return { nome, tipo: 'monstro', nivel: 1, e: '👹' };
}

// ===== Narrador =====
function comentar(txt, espera = 0) {
  if (!txt) return; clearTimeout(comentar.e);
  comentar.e = setTimeout(() => {
    const el = $('narrador'); if (!el) return;
    el.innerHTML = `<i>🎭</i><span>${esc(txt)}</span>`; el.classList.add('on'); document.body.classList.add('comentando');
    clearTimeout(comentar.t); comentar.t = setTimeout(() => { el.classList.remove('on'); document.body.classList.remove('comentando'); }, 6500);
  }, espera);
}
function falaBot(i, s, espera = 1100) {
  const p = E.jog[i]; if (!p || !p.bot || i === meu() || Math.random() < .35) return;
  const t = Sabor.falar(R.personalidade(p), s); if (t) setTimeout(() => { if (E && E.jog[i]) balao(i, '“' + t + '”', 2400); }, espera);
}

// ===== Contas da partida (para os prêmios) =====
let conta = {}; // nome -> números
const ZERO = () => ({ venceu: 0, ajudou: 0, traiu: 0, fugiu: 0, pego: 0, mal: 0, morreu: 0, vendeu: 0, recusou: 0, roubou: 0, maior: null });
function zerarConta() { conta = {}; salaAtual = ''; }
const c_ = i => conta[E.jog[i].nome + i] = conta[E.jog[i].nome + i] || ZERO();
// lê as linhas novas do registro: conta, comenta e anima
function clima(ev, m) {
  const quem = l => acharAtor([l]), nm = i => i === m ? E.jog[i].nome : E.jog[i].nome;
  let fala = null; const diz = (k, d, peso) => { if (!fala || peso > fala[2]) fala = [k, d, peso]; };
  let ruimEm = -1, mal = null;
  for (const l of ev.linhas) {
    const i = quem(l), N = i >= 0 ? nm(i) : ''; let x;
    if ((x = l.match(/abriu a porta: (.+) \(nível (\d+)\)!$/)) && i >= 0) diz(+x[2] >= 14 ? 'chefe' : 'portaMonstro', { p: N, m: x[1] }, +x[2] >= 14 ? 6 : 2);
    else if (/caiu numa maldição/.test(l) && i >= 0) { c_(i).mal++; diz('maldicao', { p: N }, 4); setTimeout(() => reagir(i, 'dor'), 700); falaBot(i, 'apanhou', 2000); }
    else if ((x = l.match(/^⚔️ (.+) derrot(?:ou|aram) (.+)!$/))) {
      const nomes = x[1], L = E.jog.map((p, k) => k).filter(k => (' ' + nomes.replace(/,/g, ' ') + ' ').includes(' ' + E.jog[k].nome + ' '));
      const pr = L.find(k => nomes.startsWith(E.jog[k].nome)), q = pr == null ? L[0] : pr;
      const ms = x[2].split(' e ').map(acharMonstro).sort((a, b) => b.nivel - a.nivel)[0];
      L.forEach(k => { const c = c_(k); if (k === q) { c.venceu++; if (!c.maior || ms.nivel > c.maior.nivel) c.maior = { nome: ms.nome, nivel: ms.nivel }; } else c.ajudou++; setTimeout(() => reagir(k, 'feliz'), 500); });
      if (q != null) { diz(L.length > 1 ? 'ajudou' : 'vitoria', { p: nm(q), a: L.length > 1 ? nm(L.find(k => k !== q)) : '', m: x[2] }, 3); falaBot(q, 'venceu'); }
      if (L.includes(m)) { vibrar([30, 30, 60]); if (m === q) conquista('monstros', 1, ms.nivel); else conquista('ajudas', 1); }
    }
    else if ((x = l.match(/^🎲 .+ contra (.+): (não )?escapou[!.]$/)) && i >= 0) {
      if (x[2]) { c_(i).pego++; ruimEm = i; mal = acharMonstro(x[1]); diz('pego', { p: N, m: x[1] }, 5); falaBot(i, 'apanhou', 2900); }
      else { c_(i).fugiu++; diz('escapou', { p: N, m: x[1] }, 4); reagir(i, 'foge'); falaBot(i, 'fugiu', 1100); if (i === m) conquista('fugas', 1); }
    }
    else if (/💨 .+ escapou de/.test(l) && i >= 0) { c_(i).fugiu++; diz('escapou', { p: N }, 3); reagir(i, 'foge'); }
    else if (/💀 .+ morreu!/.test(l) && i >= 0) { c_(i).morreu++; diz('morte', { p: N }, 8); setTimeout(() => reagir(i, 'fantasma'), ruimEm >= 0 ? 2700 : 300); }
    else if (/punhalada|soltou um monstro errante|a favor do monstro/.test(l) && i >= 0) trair(i);
    else if ((x = l.match(/ jogou (.+) em (.+)[!.]$/)) && i >= 0) {
      const alvo = E.jog.findIndex(p => p.nome === x[2]);
      if (alvo >= 0) { if (alvo !== i) { c_(alvo).mal++; trair(i); setTimeout(() => reagir(alvo, 'dor'), 900); } }
      else if (E.combate && E.combate.quem !== i && !/Filhote|com Sono/.test(x[1])) trair(i);
    }
    else if (/não vai ajudar\.$/.test(l) && i >= 0) { c_(i).recusou++; if (Math.random() < .3) diz('recusa', { p: N }, 1); falaBot(i, 'recusou', 300); }
    else if (/^💰 .+ vendeu/.test(l) && i >= 0) { c_(i).vendeu++; diz('venda', { p: N }, 2); reagir(i, 'feliz'); }
    else if (/saqueou a sala/.test(l) && i >= 0) { if (Math.random() < .4) diz('saque', { p: N }, 1); }
    else if (/ e roubou .+ de /.test(l) && i >= 0) { c_(i).roubou++; diz('roubo', { p: N }, 5); }
    else if (/vai ajudar |aceitou a ajuda de/.test(l)) { const a = E.jog.findIndex((p, k) => k !== i && l.includes(p.nome)); falaBot(/vai ajudar/.test(l) ? i : a, 'ajudou', 500); }
  }
  function trair(i) { c_(i).traiu++; diz('traicao', { p: nm(i) }, 4); falaBot(i, 'traiu', 2000); if (i === m) conquista('traicoes', 1); }
  ev.niv.forEach(([i, d]) => { if (d > 0) setTimeout(() => reagir(i, 'feliz'), 200); else if (ruimEm < 0) reagir(i, 'dor'); if (d > 0 && E.jog[i].nivel === meta() - 1) diz('quase', { p: nm(i) }, 7); });
  if (ruimEm >= 0) { const l = ev.linhas.find(t => t.startsWith(mal.nome + ': ')); cenaRuim(ruimEm, mal, l ? l.slice(mal.nome.length + 2) : mal.txt || '', ev.dado ? 700 : 200); }
  if (ev.dano && ruimEm < 0) vibrar(120);
  const novo = ev.combateNovo && E.combate.monstros[0].carta;
  if (novo) { setTimeout(() => { if (typeof Som !== 'undefined' && Som.fera) Som.fera(Sabor.familia(novo.nome)); }, ev.porta ? 950 * ritmo() : 200); if (novo.nivel >= 14) entradaChefe(novo, ev.porta ? 1500 * ritmo() : 200); }
  if (ev.fim) { const V_ = vencedores(); V_.forEach(i => setTimeout(() => reagir(i, 'feliz'), 600)); if (V_.includes(m)) conquista('vitorias', 1); }
  if (fala && (fala[2] > 2 || Math.random() < .6)) comentar(Sabor.narrar(fala[0], fala[1]), ruimEm >= 0 ? 2700 : ev.porta ? 1500 : 700);
  return { ruim: ruimEm >= 0 };
}

// ===== Prêmios e história do fim =====
function premios() {
  const L = [
    ['😈', 'Maior Traidor', 'traiu', n => `atrapalhou ${n} ${n > 1 ? 'vezes' : 'vez'}`], ['🤝', 'Melhor Amigo', 'ajudou', n => `ajudou em ${n} ${n > 1 ? 'lutas' : 'luta'}`],
    ['🌧️', 'Mais Azarado', 'azar', n => `${n} ${n > 1 ? 'desgraças' : 'desgraça'}`], ['🏃', 'Pernas de Ouro', 'fugiu', n => `fugiu ${n} ${n > 1 ? 'vezes' : 'vez'}`],
    ['⚔️', 'Caça-Monstros', 'venceu', n => `venceu ${n} ${n > 1 ? 'lutas' : 'luta'}`], ['💰', 'Rei da Feira', 'vendeu', n => `vendeu itens ${n} ${n > 1 ? 'vezes' : 'vez'}`], ['🙅', 'Ocupado Demais', 'recusou', n => `negou ajuda ${n} ${n > 1 ? 'vezes' : 'vez'}`],
  ];
  const tem = new Set(), out = [];
  for (const [e, t, k, f] of L) {
    const v = E.jog.map((p, i) => { const c = c_(i); return [i, k === 'azar' ? c.pego + c.mal + c.morreu : c[k]]; }).filter(x => x[1] > 0 && !tem.has(x[0])).sort((a, b) => b[1] - a[1])[0];
    if (v) { tem.add(v[0]); out.push({ i: v[0], e, t, d: f(v[1]) }); }
  }
  return out;
}
function historia(i) {
  const c = c_(i), P = [];
  if (c.maior) P.push(`derrubou ${c.maior.nome} (nível ${c.maior.nivel})`);
  if (c.traiu) P.push(c.traiu > 1 ? `apunhalou os amigos ${c.traiu} vezes` : 'traiu um amigo');
  if (c.morreu) P.push(c.morreu > 1 ? `morreu ${c.morreu} vezes` : 'morreu e voltou');
  if (c.pego && P.length < 3) P.push(c.pego > 1 ? `foi pego por ${c.pego} monstros` : 'foi pego na fuga');
  if (c.ajudou && P.length < 3) P.push('ajudou quem precisava');
  if (c.fugiu && P.length < 3) P.push('fugiu com elegância');
  if (!P.length) return 'Passou pela masmorra sem ninguém notar.';
  const s = P.length > 1 ? P.slice(0, -1).join(', ') + ' e ' + P[P.length - 1] : P[0];
  return s[0].toUpperCase() + s.slice(1) + '.';
}
function htmlFimExtra() {
  const pr = premios();
  return pr.length ? `<div class="premios">${pr.map(x => `<div class="premio">${figHTML(E.jog[x.i], x.i)}<b>${x.e} ${x.t}</b><span>${esc(E.jog[x.i].nome)}</span><small>${x.d}</small></div>`).join('')}</div>` : '';
}

// ===== Conquistas e auras =====
const CONQ = [
  ['ouro', '🏆', 'Campeão', 'Vença 1 partida', 'vitorias', 1], ['fogo', '🐲', 'Mata-Chefe', 'Derrote um monstro de nível 14 ou mais', 'chefes', 1],
  ['gelo', '🏃', 'Fujão Profissional', 'Fuja 10 vezes', 'fugas', 10], ['sombra', '😈', 'Amigo da Onça', 'Atrapalhe 10 vezes', 'traicoes', 10], ['trevo', '🤝', 'Mão Amiga', 'Ajude em 5 lutas', 'ajudas', 5],
];
const NOME_AURA = { ouro: 'Aura de ouro', fogo: 'Aura de fogo', gelo: 'Aura de gelo', sombra: 'Aura das sombras', trevo: 'Aura da sorte' };
function conquista(k, n, nivel) {
  const T = LER('feitos', {}), antes = CONQ.filter(c => (T[c[4]] || 0) >= c[5]).length;
  T[k] = (T[k] || 0) + n; if (nivel >= 14) T.chefes = (T.chefes || 0) + 1;
  GUARDAR('feitos', T);
  const L = CONQ.filter(c => (T[c[4]] || 0) >= c[5]);
  if (L.length > antes) { const c = CONQ.find(c => (c[4] === k || (c[4] === 'chefes' && nivel >= 14)) && T[c[4]] === c[5]); if (c) anunciar(`🏅 ${c[2]}`, `Conquista nova! Liberou: ${NOME_AURA[c[0]]}. Use em Conquistas, no menu.`, 'bom'); }
}
const temAura = v => { const c = CONQ.find(x => x[0] === v); return !!c && (LER('feitos', {})[c[4]] || 0) >= c[5]; };
const minhaAura = () => { const v = LER('aura', ''); return temAura(v) ? v : ''; };
function telaConquistas() {
  const T = LER('feitos', {}), at = minhaAura(), eu_ = { nome: localStorage.getItem('masmorrada.nome') || 'Você', sexo: localStorage.getItem('masmorrada.sexo') || 'm' };
  abrir(`<h3>🏅 Conquistas</h3><p class="sub">Cada conquista libera uma aura para o seu herói. É só enfeite, não dá vantagem.</p><div class="conqs">
  <button class="conq ${at ? '' : 'on'}" onclick="usarAura('')">${figHTML(eu_, 'x')}<b>Sem aura</b></button>
  ${CONQ.map(([v, e, t, d, k, n]) => { const q = Math.min(n, T[k] || 0), ok = q >= n; return `<button class="conq ${at === v ? 'on' : ''}" ${ok ? '' : 'disabled'} onclick="usarAura('${v}')">${figHTML({ ...eu_, visual: v }, 'x')}<b>${e} ${t}</b><small>${d}</small><small>${ok ? NOME_AURA[v] : `${q} de ${n}`}</small></button>`; }).join('')}</div>
  <div class="op"><button onclick="telaInicio()">Voltar</button></div>`);
  $('caixa').classList.add('larga');
}
function usarAura(v) { GUARDAR('aura', v); telaConquistas(); }
// leva a aura escolhida para a partida
function levarAura() {
  const m = meu(), v = minhaAura(); if (!E || E.fim || m < 0 || (E.jog[m].visual || '') === v) return;
  if (souHost()) { E.jog[m].visual = v; desenhar(); }
  else if (ON && ON.aura !== v) { ON.aura = v; ON.ref.child('acoes').push({ t: 'visual', v, uid: eu.uid }).catch(() => { }); }
}

// ===== Reações em cima dos heróis =====
const REACOES = ['🍅', '👏', '😂', '😱', '❤️', '🧂'];
function menuReacao(i, ev) {
  if (ev) ev.stopPropagation();
  abrir(`<h3>Reagir com ${esc(E.jog[i].nome)}</h3><div class="reacs">${REACOES.map(r => `<button onclick="reagirCom('${r}',${i})">${r}</button>`).join('')}</div><div class="op"><button onclick="fechar()">Fechar</button></div>`);
}
function reagirCom(r, i) {
  const m = meu(); fechar(); if (m < 0 || Date.now() - (reagirCom.t || 0) < 1300) return; reagirCom.t = Date.now();
  mostrarReacao(r, m, i);
  if (typeof ON !== 'undefined' && ON) Chat.mandar(`${r} → ${E.jog[i].nome}`);
  else if (E.jog[i].bot && Math.random() < .6) setTimeout(() => { if (E && E.jog[i]) mostrarReacao(r === '🍅' || r === '🧂' ? '🍅' : ['❤️', '😂'][Math.random() * 2 | 0], i, m); }, 1500);
}
// mensagem do chat no formato "🍅 → Nome" vira animação
function reacaoDoChat(uid, txt) {
  const x = String(txt).match(/^(\S+) → (.+)$/); if (!x || !REACOES.includes(x[1]) || !E) return;
  const de = E.jog.findIndex(p => p.uid === uid), para = E.jog.findIndex(p => p.nome === x[2]); if (de >= 0 && para >= 0) mostrarReacao(x[1], de, para);
}
function mostrarReacao(r, de, para) {
  const alvo = i => [...document.querySelectorAll(`[data-fig="${i}"]`)].find(e => e.getClientRects().length) || $(i === meu() ? 'euFicha' : 'op' + i);
  const a = alvo(de), b = alvo(para); if (!a || !b) return;
  const p = a.getBoundingClientRect(), q = b.getBoundingClientRect(), x0 = p.left + p.width / 2, y0 = p.top + p.height / 2, x1 = q.left + q.width / 2, y1 = q.top + q.height * .35, el = document.createElement('div');
  el.className = 'reac'; el.textContent = r; $('fx').appendChild(el);
  const T = v => `translate(${v[0]}px,${v[1]}px) translate(-50%,-50%) rotate(${v[2]}deg) scale(${v[3]})`;
  el.animate([{ transform: T([x0, y0, 0, .5]), opacity: 0 }, { opacity: 1, offset: .1 }, { transform: T([(x0 + x1) / 2, Math.min(y0, y1) - 60, 200, 1.2]), offset: .5 }, { transform: T([x1, y1, 360, 1]), opacity: 1 }], { duration: 750, easing: 'ease-in' }).onfinish = () => {
    if (r === '🍅') { el.textContent = '💥'; som('ruim'); }
    el.animate([{ transform: T([x1, y1, 0, 1.1]), opacity: 1 }, { transform: T([x1, y1 - 14, 0, 1.6]), opacity: 1, offset: .4 }, { transform: T([x1, y1 - 40, 0, 1.3]), opacity: 0 }], { duration: 900 }).onfinish = () => el.remove();
    reagir(para, r === '🍅' || r === '🧂' ? 'dor' : 'feliz');
  };
}
