// Tela da Masmorrada: mesa, cartas, animações, arrastar e soltar e tutorial (as regras ficam em regras.js)
const $ = id => document.getElementById(id);
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const TIPO = { monstro: 'Monstro', maldicao: 'Maldição', classe: 'Classe', raca: 'Raça', reforco: 'Reforço', errante: 'Porta', especial: 'Porta', item: 'Item', uso: 'Uso único', nivel: 'Nível', masmorra: 'Masmorra', cochilo: 'Masmorra' };
const ehTes = c => ['item', 'uso', 'nivel'].includes(c.tipo);

let E = null, ultimoN = -1, fimMostrado = false;
let V = null; // estado que está na tela (pode estar um passo atrás de E)
let ant = null; // foto do estado anterior, para descobrir o que mudou
const meta = () => (E && E.meta) || 10;
const temF = (o, f) => !!o && typeof o[f] === 'function';
// 'fx:nome' toca um som avulso
function som(nome, reserva, valor) {
  if (typeof Som === 'undefined') return;
  try { if (nome.startsWith('fx:')) Som.fx(nome.slice(3)); else if (temF(Som, nome)) Som[nome](valor); else if (reserva && temF(Som, reserva)) Som[reserva](); } catch (e) { /* som é enfeite */ }
}
// imagens da Arte: geradas uma vez só e guardadas
const memoArte = new Map();
function arte(fn, ...a) {
  const k = fn + '|' + a.map(x => x && typeof x === 'object' ? `${x.nome}#${x.tipo}#${x.e}` : x).join('|');
  if (memoArte.has(k)) return memoArte.get(k);
  let r = null;
  try { r = typeof Arte !== 'undefined' && temF(Arte, fn) ? Arte[fn](...a) : null; } catch (e) { r = null; }
  memoArte.set(k, r); return r;
}

// ===== Velocidade =====
const VEL = { calma: [2.2, '🐌', 'Bem lenta'], lenta: [1.6, '🐢', 'Lenta'], normal: [1, '🏃', 'Normal'], rapida: [0.5, '🐇', 'Rápida'] }, VEL0 = 'calma';
let vel = (() => { try { return VEL[localStorage.getItem('masmorrada.ritmo')] ? localStorage.getItem('masmorrada.ritmo') : VEL0; } catch (e) { return VEL0; } })();
// no online vale a velocidade do anfitrião para a sala inteira
const velAgora = () => Aula.on ? 'normal' : typeof ON !== 'undefined' && ON && !ON.host && E && VEL[E.vel] ? E.vel : vel;
const fator = () => VEL[velAgora()][0];
function mudarVel(v) {
  vel = VEL[v] ? v : VEL0;
  try { localStorage.setItem('masmorrada.ritmo', vel); } catch (e) { /* sem armazenamento */ }
  const s = $('nVel'); if (s) s.value = vel;
}
const urlCss = u => `url('${esc(String(u).replace(/'/g, '%27'))}')`;
// imagem da Arte: URL vira fundo; SVG em texto entra direto
function imgArte(u, cls, resto = '') {
  if (!u) return '';
  return String(u).trim().startsWith('<') ? `<div class="${cls}">${u}${resto}</div>` : `<div class="${cls}" style="background-image:${urlCss(u)}">${resto}</div>`;
}
// ===== Atualização sem piscar: só mexe no que mudou =====
// classes postas por efeitos ficam mesmo quando o HTML muda
const TRANS = ['sobe', 'desce', 'surge', 'arrastando', 'pode-soltar', 'sobre', 'tuto-alvo', 'age', 'escondida', 'reaparece'];
function set(el, h) {
  if (!el || el._h === h) return false;
  el._h = h;
  const t = document.createElement('template'); t.innerHTML = ic(h);
  morphFilhos(el, t.content); Apoio.logo(); return true;
}
const chaveNo = n => n.nodeType === 1 ? (n.getAttribute('data-k') || n.getAttribute('data-cid') || n.id || '') : '';
function morphFilhos(velho, novo) {
  const antigos = [...velho.childNodes], porChave = new Map(), usados = new Set(), novos = [...novo.childNodes];
  antigos.forEach(n => { const k = chaveNo(n); if (k) porChave.set(n.nodeName + k, n); });
  let i = 0;
  novos.forEach((nn, idx) => {
    const k = chaveNo(nn); let o = null;
    if (k) { o = porChave.get(nn.nodeName + k) || null; if (o && usados.has(o)) o = null; }
    else {
      while (i < antigos.length && (chaveNo(antigos[i]) || usados.has(antigos[i]))) i++;
      if (i < antigos.length && antigos[i].nodeName === nn.nodeName) o = antigos[i++];
    }
    if (o) { usados.add(o); atualizarNo(o, nn); } else o = nn;
    const atual = velho.childNodes[idx];
    if (atual !== o) velho.insertBefore(o, atual || null);
  });
  while (velho.childNodes.length > novos.length) velho.lastChild.remove();
}
function atualizarNo(o, n) {
  if (o.nodeType !== 1) { if (o.nodeValue !== n.nodeValue) o.nodeValue = n.nodeValue; return; }
  if (o.hasAttribute('data-vivo')) return; // atualizado por código (relógio)
  const tr = TRANS.filter(c => o.classList.contains(c));
  for (const a of [...o.attributes]) if (!n.hasAttribute(a.name)) o.removeAttribute(a.name);
  for (const a of n.attributes) if (o.getAttribute(a.name) !== a.value) o.setAttribute(a.name, a.value);
  tr.forEach(c => o.classList.add(c));
  if (o.nodeName === 'SELECT' && o.options.length === n.querySelectorAll('option').length) return;
  morphFilhos(o, n);
}

// ===== Cartas =====
const CORES = { // borda, faixa, fundo, fundo da ilustração
  monstro: ['#6e1a10', '#8e2b1b', '#f2e3c7', '#b98a5e'], maldicao: ['#45205f', '#5f2f84', '#ece0f3', '#9a76b8'],
  classe: ['#1c3a6b', '#2b5597', '#e6edf7', '#7d9cc9'], raca: ['#21512a', '#2f7339', '#e6f1de', '#86b47c'],
  reforco: ['#7d360d', '#a8501a', '#f6e5d2', '#d79a5f'], errante: ['#124f4f', '#1d7272', '#def0ef', '#6fb3b0'],
  especial: ['#124f4f', '#1d7272', '#def0ef', '#6fb3b0'], item: ['#7c5809', '#a77a16', '#fbf1d3', '#d9b45a'],
  uso: ['#6f420b', '#9a5f12', '#fbecd0', '#e0a54e'], nivel: ['#1a5e48', '#25866a', '#dff3eb', '#6fc2a3'], masmorra: ['#5e1840', '#9a2f6c', '#f6e2ec', '#d08ab0'], cochilo: ['#2c3a5e', '#40558a', '#e2e8f6', '#8aa0d0'],
};
function moldura(t) {
  const m = arte('moldura', t); if (m && m.borda) return m;
  const c = CORES[t] || CORES.item; return { borda: c[0], faixa: c[1], fundo: c[2], il: c[3], texto: '#2b1d10' };
}
const ICO_SLOT = { cabeca: '🪖 Cabeça', armadura: '🦺 Armadura', pes: '👢 Pés', montaria: '🐴 Montaria', capanga: '🤝 Capanga' };
// resumo que cabe numa carta pequena
function curto(c) {
  if (c.tipo === 'item') {
    const so = (c.txt.match(/Só [^·]+/) || [''])[0].trim();
    return [c.slot === 'mao' ? (c.maos === 2 ? '🙌 2 mãos' : '✋ 1 mão') : ICO_SLOT[c.slot] || '🎒 Acessório', c.grande ? 'Grande' : '', so ? `<b>${esc(so)}</b>` : ''].filter(Boolean).join(' · ');
  }
  if (c.tipo === 'monstro') return c.esp ? `<b>${esc(c.esp)}</b>` : `💥 ${esc(c.txt)}`;
  return esc(c.txt || '');
}
function cartaHTML(c, cls = '', extra = '', estilo = '') {
  const mo = moldura(c.tipo), il = arte('ilustracao', c), mon = c.tipo === 'monstro';
  const st = `--borda:${mo.borda};--faixa:${mo.faixa};--il:${mo.il || mo.faixa};${estilo}`;
  let badge = '';
  if (mon) badge = `<div class="cb mon" title="Nível do monstro">${c.nivel}</div>`;
  else if ((c.tipo === 'item' || c.tipo === 'uso') && c.bonus) badge = `<div class="cb">+${c.bonus}</div>`;
  else if (c.tipo === 'reforco' && c.bonus) badge = `<div class="cb mon">${c.bonus > 0 ? '+' : ''}${c.bonus}</div>`;
  else if (c.tipo === 'nivel') badge = '<div class="cb nv">+1</div>';
  const info = c.chefe ? ['👑 Chefão', E && E.chefeFases > 1 ? '📜 cai 2 vezes' : ''] : mon ? [`💰 ${c.tes} ${c.tes > 1 ? 'tesouros' : 'tesouro'}`, `⬆ ${c.nv > 1 ? c.nv + ' níveis' : '1 nível'}`, c.mv ? '💀 morto-vivo' : ''] : [c.fugaB ? `🏃 ${c.fugaB > 0 ? '+' : '−'}${Math.abs(c.fugaB)} na fuga` : '', c.valor ? `🪙 ${c.valor}` : ''], uf = Sabor.estado(c.nome);
  if (uf) info.push('📍 ' + uf);
  const fr = cls === 'g' ? Sabor.frase(c.nome) : '', chips = info.filter(Boolean).map(t => `<span>${t}</span>`).join('');
  const txt = (mon ? `${c.esp ? '<b>' + esc(c.esp) + '</b> ' : ''}${c.chefe ? '' : '<i>Coisa ruim:</i> '}${esc(c.txt)}` : esc(c.txt || '')) + (fr ? `<em class="cfr">${esc(Sabor.aspas(fr))}</em>` : '');
  // carta grande usa a pintura grande; a pequena aparece enquanto ela carrega
  const gr = il && (cls === 'g' || cls === 'palcoC') && Arte.pinturaGrande && Arte.pinturaGrande(c);
  const img = gr ? `<div class="cimg" style="background-image:url('${gr}'),url('${il}')"></div>` : il ? imgArte(il, 'cimg') : `<div class="cimg emo"><span>${c.e}</span></div>`;
  return `<div class="carta ${ehTes(c) ? 'tes' : 'porta'} t-${c.tipo} ${c.chefe ? 'chefao ' : ''}${cls}" data-cid="${c.id}" style="${st}" ${extra} title="${esc(c.nome)}">${img}${badge}${c.jeitinho ? '<div class="cjt" title="Com Jeitinho">🤞</div>' : ''}<div class="ctp">${c.chefe ? 'Chefão' : TIPO[c.tipo] || ''}</div>
    <div class="cp"><div class="cn${/\S{11}/.test(c.nome) ? ' lg' : ''}">${esc(c.nome)}</div><div class="cs">${curto(c)}</div><div class="ct">${chips ? `<div class="ci">${chips}</div>` : ''}${txt}</div></div></div>`;
}
function versoHTML(q, cls = '') {
  return `<div class="verso ${q} img ${cls}"></div>`;
}
function avatarHTML(p, cls = '') {
  const rt = retrato(p); if (rt) return `<div class="av ret ${cls}" data-veste="${esc(Vestir.chave(p))}" style="${rt}"></div>`;
  let h = 0; for (const ch of p.nome) h = (h * 31 + ch.charCodeAt(0)) % 360;
  const ini = (p.nome.replace(/[^\p{L}\p{N}]/gu, '')[0] || '?').toUpperCase();
  return `<div class="av ${cls}" style="--h:${h}"><span>${esc(ini)}</span><i>${p.sexo === 'f' ? '♀' : '♂'}</i></div>`;
}
function acharCarta(id) {
  if (!E) return null;
  const listas = [E.descPorta, E.descTes];
  if (E.aberta) listas.push([E.aberta.c]);
  if (E.masm) listas.push([E.masm]);
  if (E.chefe) listas.push([E.chefe]);
  if (E.descMald) listas.push(E.descMald);
  if (E.partilha) listas.push(E.partilha.cartas);
  if (E.combate) listas.push(E.combate.monstros.map(x => x.carta), ...E.combate.monstros.map(x => x.ref), E.combate.usados || []);
  E.jog.forEach(p => listas.push(p.mao, p.equip, p.classes, p.racas, [p.super, p.mestico].filter(Boolean)));
  for (const l of listas) { const k = l.find(x => x && x.id === id); if (k) return k; }
  return null;
}

// ===== Contas de força =====
function textoConta(L, total) {
  if (!L || L.length < 2) return '';
  return L.map((x, i) => { const v = x.valor; return i === 0 ? `${x.rotulo} ${v}` : (v < 0 ? ` − ${x.rotulo} ${-v}` : ` + ${x.rotulo} ${v}`); }).join('') + ` = ${total}`;
}
function contaForca(j) {
  let L = null;
  if (temF(R, 'detalheForca')) try { L = R.detalheForca(E, j); } catch (e) { L = null; }
  if (!Array.isArray(L)) {
    const p = E.jog[j]; L = [{ rotulo: 'Nível', valor: p.nivel }];
    if (!p.espelho) p.equip.forEach(it => { if (it.bonus && R.reqOk(p, it)) L.push({ rotulo: it.nome, valor: it.bonus }); });
    if (p.penal) L.push({ rotulo: 'Penalidade', valor: p.penal });
    if (p.galinha) L.push({ rotulo: 'Galinha', valor: -1 });
  }
  return textoConta(L, R.forcaJog(E, j));
}
function contaMonstro(x) {
  let L = null;
  if (temF(R, 'detalheMonstro')) try { L = R.detalheMonstro(E, x); } catch (e) { L = null; }
  if (!Array.isArray(L)) { L = [{ rotulo: 'Nível', valor: x.carta.nivel }]; x.ref.forEach(r => { if (r.bonus) L.push({ rotulo: r.nome, valor: r.bonus }); }); }
  return textoConta(L, R.forcaMonstro(E, x));
}

// ===== Quem sou eu =====
// quem venceu (mais de um = empate) e o texto do resultado
const vencedores = () => !E || !E.fim || E.derrota ? [] : (E.vencedores && E.vencedores.length ? E.vencedores : [E.venceu]);
// ===== Modos: duplas e Todos Juntos =====
const TIMES = [['Azul', '#58a6ff'], ['Vermelha', '#ff6b5e'], ['Verde', '#62d26f']];
const coop = () => !!E && E.modo === 'coop', duplas = () => !!E && E.modo === 'duplas';
// o Trio é o modo duplas com times de 3
const trio = () => duplas() && E.tam === 3, deTime = (d, t) => trio() ? t : d, nTimes = () => E.jog.length / (E.tam || 2);
const nomeTime = t => trio() ? 'Trio ' + ['Azul', 'Vermelho'][t] : 'Dupla ' + TIMES[t][0];
const DIF_NOME = { facil: 'Fácil', normal: 'Normal', dificil: 'Difícil' };
function txtVenceu() {
  if (E.derrota) return 'A Masmorra venceu!';
  if (coop()) return `A turma derrotou ${esc(E.chefe.nome)}!`;
  const n = vencedores().map(j => esc(E.jog[j].nome));
  if (duplas()) return `${nomeTime(E.jog[vencedores()[0]].time)} venceu: ${n.slice(0, -1).join(', ')} e ${n[n.length - 1]}!`;
  return n.length > 1 ? `Empate! ${n.slice(0, -1).join(', ')} e ${n[n.length - 1]} venceram juntos!` : `${n[0]} venceu!`;
}
function meu() { if (!E) return -1; return typeof ON !== 'undefined' && ON ? E.jog.findIndex(p => p.uid === eu.uid) : E.jog.findIndex(p => !p.bot); }
const souHost = () => typeof ON === 'undefined' || !ON || ON.host;

// hora dos prazos do jogo: online é a do servidor, igual para todos os aparelhos
const horaJogo = () => typeof ON !== 'undefined' && ON ? agoraServ() : Date.now();

// ===== Executar ações =====
function executar(a, solto) {
  a.j = meu(); if (a.j < 0 || !E) return;
  if (typeof semRede === 'function' && ON && ON.vivo === false) return aviso('Sem conexão: esperando a internet voltar…');
  fechar();
  const nao = Aula.on && Aula.veta(a); if (nao) return aviso(nao);
  if (!solto && Dado.pegar(a)) return;
  if (souHost()) {
    if (E.jog[a.j].parado && typeof voltouHumano === 'function') voltouHumano(a.j);
    const r = R.aplicar(E, a, horaJogo());
    if (r) return aviso(r);
    minhaJogada = Date.now(); desenhar(); podeDesfazer(a, E);
  } else {
    // confere numa cópia antes de mandar para o anfitrião
    const copia = JSON.parse(JSON.stringify(E)), r = R.aplicar(copia, a, horaJogo());
    if (r) return aviso(r);
    minhaJogada = Date.now(); podeDesfazer(a, copia);
    ON.ref.child('acoes').push({ ...a, uid: eu.uid }).catch(e => aviso('Falha ao enviar: ' + e.message));
  }
}
// depois de equipar, o botão Desfazer fica uns segundos na tela
let desfaz = null;
function podeDesfazer(a, S) {
  esconderDesfazer(); if (a.t !== 'equipar' || Aula.on) return;
  const k = S.jog[a.j].equip.find(x => x.id === a.id), volta = { t: 'desequipar', id: a.id, volta: a.tira || [] };
  if (!k || R.aplicar(JSON.parse(JSON.stringify(S)), { ...volta, j: a.j }, horaJogo())) return;
  desfaz = volta; const el = $('desfaz');
  el.innerHTML = ic(`<span>Equipou <b>${esc(k.nome)}</b></span><button onclick="desfazer()">↩ Desfazer</button>`);
  el.classList.add('on'); podeDesfazer.t = setTimeout(esconderDesfazer, 7000);
}
function esconderDesfazer() { clearTimeout(podeDesfazer.t); desfaz = null; $('desfaz').classList.remove('on'); }
function desfazer() { const a = desfaz; esconderDesfazer(); if (a) executar(a); }
// item no lugar de outro: mostra o que sai e o que entra, com a força de antes e a de depois
function telaTrocaItem(id) {
  const m = meu(), p = E.jog[m], k = p.mao.find(x => x.id === id), L = k ? R.trocasPara(p, k) : []; if (!L.length) return;
  const conta = sai => { const C = JSON.parse(JSON.stringify(E)), q = C.jog[m], ids = sai.map(x => x.id); q.equip = [...q.equip.filter(x => !ids.includes(x.id)), k]; return [R.forcaJog(C, m), R.bonusFuga(C, m)]; };
  const f0 = R.forcaJog(E, m), g0 = R.bonusFuga(E, m), s = n => (n < 0 ? '−' : '+') + Math.abs(n), cor = (a, b) => b > a ? 'sobe' : b < a ? 'desce' : '';
  abrir(`<div class="tItem ${L.length > 1 ? 'varias' : ''}"><h3>${L.length > 1 ? 'Trocar por qual?' : 'Trocar de item?'}</h3>${L.map(sai => { const [f, g] = conta(sai); return `<div class="tiOp"><div class="tiL"><div><small>Sai</small><div class="tiC">${sai.map(x => cartaHTML(x, 'p')).join('')}</div></div><i>➜</i><div><small>Entra</small><div class="tiC">${cartaHTML(k, 'p')}</div></div></div>
    <p class="tiF">💪 ${f0} ➜ <b class="${cor(f0, f)}">${f}</b>${g !== g0 ? ` · 🏃 ${s(g0)} ➜ <b class="${cor(g0, g)}">${s(g)}</b>` : ''}</p>${botao(L.length > 1 ? 'Trocar por ' + esc(sai.map(x => x.nome).join(' + ')) : '🔄 Trocar', { t: 'equipar', id, tira: sai.map(x => x.id) }, 'pri')}</div>`; }).join('')}
    <p class="sub">O que sai volta para a sua mão.</p><div class="op"><button onclick="fechar()">Cancelar</button></div></div>`);
}
// testa a jogada numa cópia: '' = pode
function validar(a) { const m = meu(); if (m < 0 || !E) return 'agora não'; try { return R.aplicar(JSON.parse(JSON.stringify(E)), { ...a, j: m }, horaJogo()) || ''; } catch (e) { return 'agora não'; } }
function aviso(t) { const el = $('aviso'); el.innerHTML = ic(esc(t[0].toUpperCase() + t.slice(1))); el.classList.add('on'); clearTimeout(aviso.t); aviso.t = setTimeout(() => el.classList.remove('on'), 2600); }

// laço do anfitrião: tempo da última chance e jogadas dos bots (uma por vez, com tempo para ver)
let botPend = null;
const ocioso = () => (!fila.length && Date.now() >= mostrandoAte) || (naSala() && segurando());
let pausaEm = 0;
function passo() {
  if (E && !E.fim) { levarAura(); if (ON) Apoio.olhar(E.jog.map(p => p.uid)); }
  if (!E || E.fim || !souHost() || (typeof semRede === 'function' && semRede())) { desenharRelogio(); return; }
  const agora = horaJogo();
  // contra os bots o jogo espera a leitura, e os prazos esperam junto
  if ((segurando() || Aula.trava()) && !naSala()) { pausaEm = pausaEm || agora; return; }
  const parou = pausaEm ? agora - pausaEm : 0; pausaEm = 0;
  if (parou && E.combate) { if (E.combate.janela) E.combate.janela.ate += parou; if (E.combate.votoAte) E.combate.votoAte += parou; }
  let mudou = R.tique(E, agora) || parou > 0;
  if (typeof ON !== 'undefined' && ON && E.vel !== vel) { E.vel = vel; mudou = true; }
  const c = E.combate;
  // última chance: mais tempo para quem está lendo
  if (c && c.janela && !c.janela.lida) {
    c.janela.lida = 1; // fica no estado: quem assume a mesa não estica o prazo de novo
    if (E.jog.some((p, i) => !p.bot && !p.ausente && !R.emCombate(E, i) && R.podeInterferir(E, i))) { c.janela.ate = agora + 60000; mudou = true; }
  }
  const neg = c ? JSON.stringify([c.ofertas, c.contras]) : '';
  // ajuda: todos respondem antes de quem luta escolher; humano sem resposta no prazo conta como "não"
  const pend = c && !E.ressus && !(E.perdas || []).length && !c.janela && !(c.maldades > 0) && R.saldo(E) <= 0 ? R.faltaVotar(E).filter(i => !E.jog[i].bot) : [];
  if (pend.length) {
    if (!c.votoAte) { c.votoAte = agora + 20000 + Math.max(0, fator() - 1) * 12000; mudou = true; }
    else if (agora >= c.votoAte) { pend.forEach(i => R.aplicar(E, { t: 'semAjuda', j: i }, agora)); c.votoAte = 0; mudou = true; }
  } else if (c && c.votoAte) { c.votoAte = 0; mudou = true; }
  // "deixar passar" dos bots é na hora; as outras jogadas esperam a vez
  if (botPend && botPend.neg !== neg) botPend = null;
  // quem voltou a jogar cancela a jogada que o bot ia fazer por ele
  if (botPend && botPend.a.t !== 'maldade' && botPend.a.j != null && E.jog[botPend.a.j] && !E.jog[botPend.a.j].bot) botPend = null;
  if (!botPend) for (let i = 0; i < 12; i++) {
    const a = Aula.on ? Aula.bot(E) : R.botAgir(E, agora); if (!a) break;
    if (a.t === 'ok' || a.t === 'semAjuda') { if (R.aplicar(E, a, agora)) break; mudou = true; continue; }
    botPend = { a, fase: 0, neg }; break;
  }
  if (botPend && botPend.fase === 0 && ocioso() && agora >= proxBot) {
    const a = botPend.a;
    if (validarBot(a)) botPend = null;
    else { botPend.fase = 1; botPend.ate = agora + (anteciparBot(a) ? 250 : 600) * fator(); }
  }
  if (botPend && botPend.fase === 1 && agora >= botPend.ate) {
    const a = botPend.a; botPend = null;
    if (!R.aplicar(E, a, horaJogo())) { mudou = true; proxBot = horaJogo() + 350 * fator() + (segurando() ? 2500 : 0); }
  }
  if (R.tique(E, agora)) mudou = true;
  if (mudou) desenhar(); else desenharRelogio();
}
let proxBot = 0;
// quem está segurando o jogo agora (-1 = ninguém, ou a espera já tem prazo próprio)
function quemTrava(S) {
  if (!S || S.fim) return -1;
  if ((S.perdas || []).length) return S.perdas[0].j;
  if (S.partilha) return S.partilha.de;
  if (S.ressus) return S.ressus.j;
  if (S.labir) return S.labir.j;
  const c = S.combate;
  if (c) return c.fuga ? R.quemCorre(c) : c.janela || c.maldades > 0 || R.faltaVotar(S).length ? -1 : c.quem;
  return S.vez;
}
const PARADO_MS = 90000;
// volta a jogar depois que um bot assumiu por você
function voltarAJogar() {
  const m = meu(); if (m < 0 || !E) return;
  if (souHost()) { if (typeof voltouHumano === 'function') voltouHumano(m); desenhar(); }
  else ON.ref.child('acoes').push({ t: 'voltei', uid: eu.uid }).catch(e => aviso('Falha ao enviar: ' + e.message));
}
function tituloAviso(txt) {
  if (!document.hidden || document.title.startsWith('⏰')) return;
  const t0 = document.title; document.title = '⏰ ' + txt;
  addEventListener('focus', () => document.title = t0, { once: true });
}
// lembrete: toca um alerta se você demora a agir quando a jogada é sua
let lembN = -1, lembDesde = 0, lembUlt = 0, lembTxt = '';
function precisoAgir() {
  const m = meu(); if (!E || E.fim || m < 0) return '';
  const c = E.combate;
  if ((E.perdas || []).length) return E.perdas[0].j === m ? 'Escolha o que você vai perder!' : '';
  if (E.partilha) return E.partilha.de === m ? 'Escolha os tesouros da ajuda!' : '';
  if (E.ressus) return E.ressus.j === m ? 'Escolha se ressuscita tesouros!' : '';
  if (E.labir) return E.labir.j === m ? 'Fique com a porta ou troque por outra!' : '';
  if (c) {
    if (c.fuga) return R.quemCorre(c) !== m ? '' : c.fuga.pend ? 'O dado falhou: use uma carta de fuga ou aceite!' : 'Sua fuga: escolha de qual monstro correr!';
    if (c.maldades > 0) return '';
    if ((c.contras || {})[m] != null) return 'Responda a proposta de ajuda!';
    if (c.janela && c.quem === m) return Object.keys(c.ofertas).some(k => (c.contras || {})[k] == null) ? 'Ofereceram ajuda: aceite ou recuse!' : '';
    if (c.janela) return !R.emCombate(E, m) && !c.janela.ok[m] && R.podeInterferir(E, m) ? 'Atrapalhar ou deixar passar?' : '';
    if (c.quem === m) return c.chefe ? 'Chefão: lutem ou recuem!' : 'Sua luta: lute, peça ajuda ou fuja!';
    if (R.faltaVotar(E).includes(m) && R.saldo(E) <= 0) return R.emTime(E) ? 'Vai entrar na luta ou não?' : 'Vai ajudar ou não?';
    return '';
  }
  if ((E.trocas || []).some(t => t.para === m)) return 'Responda a proposta de troca!';
  return E.vez === m ? (E.fase === 'caridade' ? 'Doe as cartas que sobraram!' : 'Sua vez! Não esqueça de encerrar o turno.') : '';
}
setInterval(() => {
  if (!E) return;
  const agora = Date.now(), txt = precisoAgir();
  // aba em segundo plano: avisa na hora que chega algo para você fazer
  if (txt && txt !== lembTxt && document.hidden) { som('vez', 'alerta'); tituloAviso(txt); }
  lembTxt = txt;
  if (E.n !== lembN || !txt) { lembN = E.n; lembDesde = agora; lembUlt = 0; return; }
  const espera = { calma: 60000, lenta: 60000, normal: 40000, rapida: 25000 }[velAgora()] || 40000;
  if (agora - lembDesde >= espera && agora - lembUlt >= 25000) {
    const online = typeof ON !== 'undefined' && ON, falta = PARADO_MS - (agora - lembDesde);
    lembUlt = agora; som('alerta'); aviso('⏰ ' + txt + (online && quemTrava(E) === meu() && falta > 0 ? ` Em ${Math.ceil(falta / 1000)} s um bot joga por você.` : ''));
    document.body.classList.remove('lembrete'); void document.body.offsetWidth; document.body.classList.add('lembrete');
    tituloAviso(txt);
  }
}, 1000);
function validarBot(a) { try { return R.aplicar(JSON.parse(JSON.stringify(E)), a, horaJogo()) || ''; } catch (e) { return 'erro'; } }
setInterval(passo, 250);
setInterval(vigiaLer, 200);

// ===== Fila de apresentação: cada mudança aparece uma de cada vez =====
const fila = []; let mostrandoAte = 0, tFila = 0, ultimoTxtFila = '', minhaJogada = 0;
function desenhar() {
  if (!E) {
    fila.length = 0; V = null; ultimoTxtFila = ''; document.querySelectorAll('.malG,.cenaG,.fumG,.lanceC,.lanceR,.lrTxt').forEach(x => x.remove()); clearTimeout(tFila); botPend = null;
    ['outros', 'montes', 'arena', 'logL', 'euFicha', 'euEquip', 'leque', 'maoRot'].forEach(k => set($(k), ''));
    document.body.classList.remove('jogando'); ant = null; esconderTuto(); calarNarra(); if (typeof Som !== 'undefined' && Som.clima) Som.clima('explora'); return;
  }
  const novo = ultimoN < 0;
  if (novo) { zerarConta(); fila.length = 0; ant = null; V = null; mostrandoAte = rolandoAte = cenaAte = 0; dadoVisto = -1; botPend = null; clearTimeout(tFila); }
  const t = JSON.stringify(E);
  if (t !== ultimoTxtFila) {
    ultimoTxtFila = t;
    const meuAgora = Date.now() - minhaJogada < 2500; if (meuAgora) minhaJogada = 0;
    fila.push({ s: JSON.parse(t), meu: meuAgora });
  }
  ultimoN = E.n;
  if (typeof enviar === 'function') enviar();
  tocarFila();
}
function tocarFila() {
  clearTimeout(tFila);
  if (!fila.length) return;
  if (Date.now() < cenaAte) { tFila = setTimeout(tocarFila, cenaAte - Date.now()); return; }
  // minha jogada não espera: o que estava na frente passa depressa, mas passa
  const iu = fila.map(x => x.meu).lastIndexOf(true);
  if (iu >= 0) fila.forEach((x, k) => { if (k < iu) x.rapido = true; });
  else if (Date.now() < mostrandoAte) { tFila = setTimeout(tocarFila, mostrandoAte - Date.now()); return; }
  if (fila.length > 8) fila.splice(0, fila.length - 1); // aba ficou parada: pula para o fim
  if (esperaLeitura(fila[0])) { tFila = setTimeout(tocarFila, 250); return; }
  // o dado rola por cima da tela antiga; o resultado só aparece quando ele para
  const dn = ant && fila[0].s.dado, resta = rolandoAte - Date.now();
  if (resta > 0) { tFila = setTimeout(tocarFila, resta); return; }
  if (dn && dn.n !== ant.dado && dn.n !== dadoVisto && lendo() === 2) dadoVisto = dn.n;
  else if (dn && dn.n !== ant.dado && dn.n !== dadoVisto) {
    dadoVisto = dn.n; rolarAntes(fila[0].s, dn);
    rolandoAte = mostrandoAte = Date.now() + 1650; tFila = setTimeout(tocarFila, 1650); return;
  }
  // golpe final na tela antiga, antes de o monstro cair
  const tg = LutaViva.antes(fila[0]); if (tg) { cenaAte = mostrandoAte = Date.now() + tg; tFila = setTimeout(tocarFila, tg); return; }
  const it = fila.shift(), d0 = mostrar(it), d = it.rapido ? Math.min(d0, 450) : d0;
  mostrandoAte = Date.now() + d;
  if (fila.length) tFila = setTimeout(tocarFila, d);
}
// cena na tela (porta, maldição, derrota): nada passa na frente dela
let cenaAte = 0;
// pulou a cena: a fila e as próximas maldições andam esse tanto
function pularCena(ms) {
  if (ms <= 0) return;
  cenaAte -= ms; mostrandoAte -= ms; palcoAte -= ms;
  for (const p of malPend) { clearTimeout(p.timer); p.quando -= ms; p.timer = setTimeout(p.fn, Math.max(0, p.quando - Date.now())); }
  tocarFila();
}
let rolandoAte = 0, dadoVisto = -1;
function rolarAntes(s, d) {
  comV(() => {
    const L = linhasNovas(ant.log, s.log).filter(l => l.startsWith('🎲')), l = L[L.length - 1] || '', x = l.match(/ contra (.+): /);
    if (/serenata/.test(l) && typeof Som !== 'undefined') Som.serenata(d.ok);
    mostrarDado(d, l); Caras.sente(d.j, /serenata/.test(l) ? 'convencido' : 'medo', 2600);
    if (x) perseguicao(d.j, acharMonstro(x[1]), d.ok);
    if (d.j === meu()) vibrar([30, 80, 30, 80, 40]);
  });
}
// desenha usando o estado da tela (V) no lugar de E
function comV(fn) { if (!V) return fn(); const real = E; E = V; try { return fn(); } finally { E = real; } }
function mostrar(it) {
  V = it.s; let d = 0;
  comV(() => {
    document.body.classList.add('jogando');
    const m = meu(), ev = ant ? eventos(ant, m) : null;
    if (ev) { ev.quieto = lendo() === 2; reduzir(ev, m); antesDeTrocar(ev); }
    $('outros').dataset.n = E.jog.length - (m >= 0 ? 1 : 0);
    set($('outros'), htmlModo(m) + E.jog.map((p, i) => i === m ? '' : htmlOutro(p, i)).join(''));
    document.body.classList.toggle('comModo', !!E.modo); document.body.classList.toggle('mesaCheia', !!E.modo && E.jog.length > 4); document.body.classList.toggle('lutaChefe', !!(E.combate && (E.combate.chefe || R.participantes(E.combate).length > 2)));
    set($('montes'), htmlMontes(m));
    const modo = E.combate ? 'c' + E.combate.inicio : 'mesa';
    set($('arena'), E.combate ? htmlCombate(m) : htmlMesa(m));
    if (modo !== mostrar.modo) { const a = $('arena'); a.classList.remove('surge'); void a.offsetWidth; a.classList.add('surge'); mostrar.modo = modo; }
    desenharRelogio(); Caras.refaz();
    desenharLog();
    const msg = E.fim ? txtVenceu().replace(/&amp;/g, '&') : E.log[E.log.length - 1] || '';
    if ($('msg').textContent !== msg) $('msg').textContent = msg;
    $('eu').classList.toggle('some', m < 0);
    if (m >= 0) desenharEu(m);
    atualizarSala(); preverPorta();
    if (ev) { const cl = clima(ev, m); ev.pego = cl.pego; ev.fumaca = cl.fumaca; if (cl.fumaca) ev.jogadas = ev.jogadas.filter(q => q.k.ef !== 'fumaca'); d = duracao(ev, it.meu); depoisDeTrocar(ev, m); d = Math.max(d, ev.malTotal || 0, ev.lanceTotal || 0, ev.cenaTotal || 0); if (!it.meu) apresentar(ev, m, d); recadoAjuda(ev); ev.minis.slice(0, 3).forEach((x, k) => miniCarta(x, k * 260)); }
    ant = foto(m); renovarMenuMon();
    if (arr && arr.ativo) marcarZonas();
    tutorial();
    if (E.fim && !fimMostrado) { fimMostrado = true; setTimeout(() => { if (E && E.fim) { Apoio.contaPartida(); mostrarFim(); } }, ev ? Math.max(2600, d) : 0); }
  });
  return d;
}
// quanto tempo cada mudança fica na tela antes da próxima
function duracao(ev, meu_) {
  let d = 0;
  if (ev.quieto) return 700 * Math.min(1.5, fator());
  if (ev.pequeno) return meu_ ? 450 * fator() : 900 * fator();
  if (ev.linhas.length) d = 1200;
  if (ev.vez) d = Math.max(d, 1500);
  if (ev.niv.length || ev.dano || ev.maldicao) d = Math.max(d, 2100);
  if (ev.jogadas.length) d = Math.max(d, 1800 + (ev.jogadas.length - 1) * 650);
  if (ev.combateFim) d = Math.max(d, 2500);
  if (ev.combateNovo) d = Math.max(d, ev.cenaLuta ? 2600 : 1500);
  if (ev.porta && !ev.cenaPorta) d = Math.max(d, 1500);
  else if (ev.porta) d = Math.max(d, ev.porta.c.tipo === 'monstro' ? 3900 : 3000);
  if (ev.dado) d = Math.max(d, dadoLonge(ev.dado) ? 1300 : 2000);
  if (ev.fumaca) d = Math.max(d, 2900);
  if (ev.linhas.some(l => /^(💔|😈|👹|👑|😴|📜|🏳)/u.test(l))) d = Math.max(d, 2600);
  if (ev.fim) d = 3000;
  if (meu_) d = Math.min(d, ev.fumaca ? 2900 : ev.dado ? 1500 : ev.porta ? 2000 : ev.combateFim ? 1400 : 450);
  return d * fator();
}
// Duplas e Trio: os monstros estão com raiva do time que está na frente
const naMira = i => !!E && !E.fim && i >= 0 && R.naFrente(E, i);
const txtMira = () => 'Os monstros estão com raiva ' + deTime('desta dupla: com os dois na luta, o monstro ganha +50%.', 'deste trio: +50% com 2 na luta e +100% com os 3.');
// Cesta Básica: quem ganha 1 tesouro se a vez dele começar com a mesa como está agora
const naCesta = i => !!E && !E.fim && i >= 0 && R.temCesta(E, i);
// a conta da Cesta: o peso de cada um (ou a média de cada time)
function verCesta(i) {
  const p = E && E.jog[i]; if (!p) return;
  const n = v => v.toFixed(1).replace('.', ','), tm = duplas(), T = tm ? R.mediaTimes(E) : E.jog.map((_, j) => R.colocacao(E, j)), eu_ = i === meu(), seu = tm ? p.time : i;
  const linhas = T.map((v, j) => [v, j]).sort((a, b) => b[0] - a[0]).map(([v, j]) => `<div class="placar ${tm ? 'tm' + j : ''} ${j === seu ? 'eu' : ''}"><span>${j === seu ? '🧺 ' : ''}${tm ? `${nomeTime(j)}: ${E.jog.filter(q => q.time === j).map(q => esc(q.nome)).join(' + ')}` : `${esc(E.jog[j].nome)} <small>nível ${E.jog[j].nivel}</small>`}</span><b>${n(v)}</b></div>`).join('');
  abrir(`<h3>🧺 Cesta Básica</h3><p class="marcaTxt"><b>${naCesta(i) ? `${eu_ ? 'Você ganha' : esc(p.nome) + ' ganha'} 1 tesouro no começo do turno${eu_ ? '' : p.sexo === 'f' ? ' dela' : ' dele'}, se ainda estiver para trás.` : `${eu_ ? 'Você' : esc(p.nome)} não está mais na cesta.`}</b></p>${linhas}
  <p class="sub">${tm ? `Média ${deTime('da dupla', 'do trio')}: precisa estar em último e <b>2 ou mais</b> atrás do primeiro. Ganha o mais fraco do time.` : 'Precisa estar em último e <b>2 ou mais</b> atrás do primeiro.'} Cada nível vale 1, e cada 5 de força dos itens vale mais 1.</p><div class="op"><button onclick="fechar()">Fechar</button></div>`);
}
// efeitos presos ao jogador: tocar mostra a carta que causou
const MARCAS = {
  galinha: ['🐓', () => '−1', 'Tem uma galinha na cabeça: −1 de força em todas as lutas.', 'até morrer'],
  espelho: ['🪞', () => 'só nível', 'Na próxima luta só conta o nível: os itens não somam nada.', 'até o fim da próxima luta'],
  raiva: ['😡', p => '+' + p.raiva, 'Sangue nos Olhos: fugiu da última luta e volta mais forte. Cada fuga dá +2, até +6.', 'até vencer uma luta sua', 'bom'],
  penal: ['🌀', p => String(p.penal).replace('-', '−'), 'Trocou de sexo e está se acostumando: perde força na próxima luta.', 'até o fim da próxima luta'],
};
function marcasHTML(p) {
  const i = E ? E.jog.indexOf(p) : -1, m = (k, rot, tit, cls) => `<button class="chip ${cls}" title="${tit} Toque para ver a carta." onclick="event.stopPropagation();verMarca(${i},'${k}')">${rot}</button>`;
  return Object.entries(MARCAS).map(([k, x]) => p[k] ? m(k, `${x[0]} ${x[1](p)}`, x[2], x[4] || 'mal') : '').join('') +
    (naCesta(i) ? `<button class="chip bom cesta" title="Cesta Básica: está para trás e ganha 1 tesouro no começo do turno. Toque para ver a conta." onclick="event.stopPropagation();verCesta(${i})">🧺 <s>+1 tesouro</s></button>` : '') +
    (naMira(i) ? `<button class="chip mira" title="${txtMira()}" onclick="event.stopPropagation();verModo()">👹 <s>na mira</s></button>` : '') +
    (E && !E.fim && i >= 0 && R.quaseVence(E, i) ? `<span class="chip quase" title="Falta 1 nível para ${duplas() ? deTime('a dupla ', 'o trio ') : ''}vencer">⚠️ <s>quase vence</s></span>` : '');
}
// Super-Herói e Mestiço na mesa: tocar mostra a carta
function duplaHTML(p) {
  const i = E ? E.jog.indexOf(p) : -1;
  return [['super', 'classes'], ['mestico', 'raças']].map(([k, q]) => p[k] ? `<button class="chip cl dupla" title="${esc(p[k].nome)}: pode ter duas ${q}. Toque para ver a carta." onclick="event.stopPropagation();verMarca(${i},'${k}')">${mini(p[k])} <s>${esc(p[k].nome)}</s></button>` : '').join('');
}
function miniItem(k, p) {
  const il = arte('ilustracao', k);
  return `<span class="mi ${R.reqOk(p, k) ? '' : 'inativo'}" data-k="${k.id}" title="${esc(k.nome)}${k.bonus ? ' (+' + k.bonus + ')' : ''}">${il ? imgArte(il, 'mii') : `<span class="mie">${k.e}</span>`}${k.bonus ? `<b>+${k.bonus}</b>` : ''}</span>`;
}
function htmlOutro(p, i) {
  if (Movel.on) return Movel.outro(p, i);
  const c = E.combate, luta = c && R.emCombate(E, i), vez = i === E.vez && !E.fim;
  const ids = [...p.classes, ...p.racas].map(k => `<span title="${esc(k.nome)}">${mini(k)} <s>${esc(k.nome)}</s></span>`).join('') || (p.super || p.mestico ? '' : '<span class="vazio">sem classe nem raça</span>');
  const n = p.mao.length, nl = Math.min(n, 7);
  const leque = Array.from({ length: nl }, (_, k) => `<i style="--k:${k - (nl - 1) / 2}"></i>`).join('');
  return `<div class="op-j ${naMira(i) ? 'mira' : ''} ${vez ? 'vez' : ''} ${luta ? 'luta' : ''} ${p.ausente || p.caiu ? 'ausente' : ''} ${duplas() ? 'tm' + p.time : ''}" id="op${i}" data-solta="jog:${i}" onclick="verJogador(${i})">${Apoio.moldura(p)}
    <div class="selo">${luta ? '⚔️ lutando' : 'vez'}</div>
    <button class="btReac" title="Reagir" onclick="menuReacao(${i},event)">🍅</button>
    <div class="op-fig">${figHTML(p, i)}</div><div class="op-top"><div class="nvg" data-nv="${i}">${p.nivel}<small>nível</small></div>
      <div class="op-nome"><b class="${Apoio.cl(p)}">${esc(p.nome)}${Apoio.selo(p)}</b>${p.bot && !p.ausente ? `<span class="jeito" title="${esc(Sabor.perso(R.personalidade(p))[1])}">${Sabor.perso(R.personalidade(p))[0]}</span>` : ''}${timeHTML(i)}${p.ausente ? '<em>(ausente)</em>' : p.caiu ? '<em>(sem conexão…)</em>' : ''}<div class="forca" title="${esc(contaForca(i))}">💪 ${R.forcaJog(E, i)}</div></div>
      <div class="mleque" title="${n} ${n === 1 ? 'carta' : 'cartas'} na mão">${leque}<b>${n}</b></div></div>
    <div class="op-id">${duplaHTML(p)}${ids}${marcasHTML(p)}</div><div class="op-eq">${p.equip.map(k => miniItem(k, p)).join('') || '<span class="vazio">sem itens</span>'}</div></div>`;
}
// etiqueta da dupla no painel de cada jogador
function timeHTML(i) {
  if (!duplas()) return '';
  const t = E.jog[i].time, m = meu();
  return `<span class="tmE tm${t}" title="${nomeTime(t)}: ${R.somaTime(E, i)} de ${E.alvo} níveis"><i></i>${m === i ? deTime('sua dupla', 'seu trio') : m >= 0 && R.aliados(E, m, i) ? 'parceiro' : nomeTime(t).split(' ')[1].toLowerCase()}</span>`;
}
// placa do modo: vidas, Fúria e Chefão (Todos Juntos) ou a soma de cada dupla
function htmlModo(m) {
  if (coop()) {
    const livre = R.chefeLivre(E), n = Math.min(R.somaNiveis(E), E.chefeAlvo);
    const cor = Array.from({ length: E.vidasMax }, (_, i) => `<i class="${i < E.vidas ? '' : 'off'}">♥</i>`).join('');
    return `<button class="modoP coop ${livre ? 'livre' : ''} ${E.vidas <= 1 ? 'porUm' : ''}" id="modoP" onclick="verModo()" title="Todos Juntos: vidas da turma, Fúria da masmorra e Chefão. Toque para ver.">
      <span class="mpV" title="Vidas da turma">${cor}</span><span class="mpL"><b class="mpF" title="Fúria: todo monstro ganha esse bônus">😈 +${E.furia}</b><b class="mpC" title="Níveis juntados para abrir a porta do Chefão">👑 ${E.chefeAberto ? (livre ? 'aberta!' : 'voltando') : n + '/' + E.chefeAlvo}</b></span></button>`;
  }
  if (duplas()) {
    const meuT = m >= 0 ? E.jog[m].time : -1;
    return `<button class="modoP dup" id="modoP" onclick="verModo()" title="A soma dos níveis de cada ${deTime('dupla', 'trio')}. Toque para ver.">${Array.from({ length: nTimes() }, (_, t) => { const s = R.somaTime(E, E.jog.findIndex(p => p.time === t)); return `<span class="mpT tm${t} ${t === meuT ? 'eu' : ''} ${s >= E.alvo - 1 ? 'quase' : ''}"><i></i><b>${s}</b><small>/${E.alvo}</small>${!E.fim && E.mira === t ? '<em>👹</em>' : ''}</span>`; }).join('')}</button>`;
  }
  return '';
}
// detalhes do modo: o Chefão, as contas e as regras em poucas linhas
function verModo() {
  if (!E || !E.modo) return;
  if (duplas()) {
    const medias = R.mediaTimes(E), linhas = Array.from({ length: nTimes() }, (_, t) => { const L = E.jog.map((p, i) => i).filter(i => E.jog[i].time === t); return `<div class="placar tm${t} ${L.includes(meu()) ? 'eu' : ''}"><span><i class="tmB"></i> ${nomeTime(t)}: ${L.map(i => `${esc(E.jog[i].nome)} (${E.jog[i].nivel})`).join(' + ')} <small class="media">${!E.fim && E.mira === t ? '👹 na mira · ' : ''}média ${medias[t].toFixed(1).replace('.', ',')}</small></span><b>${R.somaTime(E, L[0])} / ${E.alvo}</b></div>`; }).join('');
    return abrir(`<h3>${deTime('🤝 Duplas', '🛡️ Trio')}</h3>${linhas}<div id="regras"><p>Vence ${deTime('a dupla', 'o trio')} que <b>juntar ${E.alvo} níveis</b>. O último nível ${deTime('da dupla', 'do trio')} só vem derrotando um monstro.</p>
    <p>${deTime('Seu parceiro <b>entra na sua luta de graça</b>', 'Seus parceiros <b>entram na sua luta de graça</b>')} e quem venceu divide os tesouros como quiser. ${deTime('Com os dois na luta, o monstro ganha <b>+25% do nível dele</b>, ou <b>+50%</b> se a dupla estiver <b>na mira</b>', 'Com 2 na luta, o monstro ganha <b>+25% do nível dele</b>, e com os 3, <b>+50%</b>. Se o trio estiver <b>na mira</b>, vira <b>+50%</b> e <b>+100%</b>')}, sem dar tesouro a mais.</p>
    <p><b>👹 Na mira:</b> os monstros têm raiva ${deTime('da dupla', 'do trio')} com a <b>maior média</b>. Cada pessoa vale o nível dela, e cada 5 de força dos itens conta como 1 nível. O jogo confere no começo de cada turno; empate não irrita ninguém.</p><p> Entre parceiros, dar itens é na hora e ninguém amaldiçoa, rouba nem apunhala o outro. ${deTime('As outras duplas só atrapalham', 'O outro trio só atrapalha')}.</p></div>
    <div class="op"><button onclick="fechar()">Fechar</button></div>`);
  }
  const D = R.DIFS[E.dif] || R.DIFS.normal, n = R.somaNiveis(E), cada = Math.round(1 / D.ritmo), jogadas = Math.min(3, 1 + Math.floor(E.furia / 4));
  abrir(`<div class="menuCarta">${cartaHTML(E.chefe, 'g')}<div class="menuOp"><h3>👑 Todos Juntos <small>· ${DIF_NOME[E.dif] || 'Normal'}</small></h3><div id="regras">
    <p><b class="mpV grande">${Array.from({ length: E.vidasMax }, (_, i) => `<i class="${i < E.vidas ? '' : 'off'}">♥</i>`).join('')}</b> A turma divide as vidas. Monstro que pega alguém tira 1 (2 se matar). Sem vidas, a Masmorra vence.</p>
    <p><b>😈 Fúria +${E.furia}</b>: todo monstro ganha esse bônus. Sobe 1 a cada ${cada} turnos.</p>
    <p><b>🃏 A Masmorra joga ${jogadas} ${jogadas > 1 ? 'cartas' : 'carta'}</b> no começo de cada luta: maldição, reforço, monstro errante… ou cochila. (${E.maldades.length} no baralho dela.)</p>
    <p><b>🤝 Luta em grupo</b>: entra quem quiser, de graça, e quem abriu a porta divide os tesouros. Do segundo ajudante em diante, cada um deixa os monstros com +${D.lotada}. Se a luta der errado, todos os que entraram precisam fugir.</p>
    <p><b>👑 Chefão</b>: ${E.chefeAberto ? (R.chefeLivre(E) ? 'a porta está aberta. Quem está na vez escolhe quando enfrentar.' : 'a turma recuou: ele volta daqui a pouco.') : `a porta abre quando a turma juntar <b>${E.chefeAlvo} níveis</b> (tem ${n}).`} Hoje: turma <b>${R.forcaTurma(E)}</b> × <b>${R.forcaChefe(E)}</b> Chefão.</p></div>
    <div class="op col"><button onclick="fechar()">Fechar</button></div></div></div>`);
}
// antes de abrir a porta do Chefão: mostra as contas
function abrirChefe() {
  if (!E || !R.chefeLivre(E)) return;
  const t = R.forcaTurma(E), f = R.forcaChefe(E), jogadas = Math.min(3, 1 + Math.floor(E.furia / 4));
  abrir(`<div class="menuCarta">${cartaHTML(E.chefe, 'g')}<div class="menuOp"><h3>👑 Enfrentar o Chefão?</h3>
    <p class="sub">A turma inteira entra na luta. Hoje: turma <b>${t}</b> × <b>${f}</b> Chefão${t > f ? '' : ' (ainda falta força: poções e poderes ajudam)'}. Antes do golpe a Masmorra joga ${jogadas} ${jogadas > 1 ? 'cartas' : 'carta'}.</p>
    <p class="motivo">Se não der, você pode mandar recuar: custa 2 vidas (a turma tem ${E.vidas}).</p>
    <div class="op col">${botao('👑 Abrir a porta do Chefão', { t: 'porta', chefe: true }, 'pri')}<button onclick="fechar()">Ainda não</button></div></div></div>`);
}
function pulsarModo() { const el = $('modoP'); if (el) el.animate([{ transform: 'none', filter: 'none' }, { transform: 'scale(1.16)', filter: 'brightness(1.7)', offset: .35 }, { transform: 'none', filter: 'none' }], { duration: 800, easing: 'ease-out' }); }
function confirmarRecuo() {
  abrir(`<h3>🏳️ Mandar a turma recuar?</h3><p class="sub">A turma perde <b>2 vidas</b> (tem ${E.vidas}) e o Chefão volta depois de uma volta da mesa.</p><div class="op">${botao('Recuar', { t: 'fugir' }, 'perigo')}<button class="pri" onclick="fechar()">Continuar lutando</button></div>`);
}
function sombraPilha(n) {
  const k = Math.min(10, Math.ceil(n / 4)), s = [];
  for (let i = 1; i <= k; i++) s.push(`${i * .8}px ${i * 1.4}px 0 ${i % 2 ? '#1c0f06' : '#4a2c15'}`);
  s.push(`${k + 4}px ${k * 1.4 + 8}px 14px rgba(0,0,0,.55)`); return s.join(',');
}
function htmlMontes(m) {
  const pode = E.vez === m && !E.fim && E.fase === 'inicio' && !E.combate;
  const topo = l => l.length ? cartaHTML(l[l.length - 1], 'mini') : '';
  return `<div class="monte ${pode ? 'clic' : ''}" id="montePorta" ${pode ? `onclick="executar({t:'porta'})"` : ''} title="Portas (${E.portas.length})">
      <div class="pilha" style="box-shadow:${sombraPilha(E.portas.length)}">${versoHTML('porta')}</div><i class="cont">${E.portas.length}</i>${pode ? '<b class="chama">ABRA!</b>' : ''}</div>
    <div class="monte" id="monteTes" title="Tesouros (${E.tesouros.length})"><div class="pilha" style="box-shadow:${sombraPilha(E.tesouros.length)}">${versoHTML('tes')}</div><i class="cont">${E.tesouros.length}</i></div>
    <div class="descs clic" data-solta="descarte" title="Ver o descarte" onclick="verDescarte()"><div class="desc" id="descPorta">${topo(E.descPorta)}</div><div class="desc" id="descTes">${topo(E.descTes)}</div><small>descarte</small></div>`;
}
function htmlMesa(m) {
  const p = E.jog[E.vez], ab = E.aberta && E.aberta.c;
  const vazia = '<div class="portao"><i class="pGrande"></i></div>';
  const livre = coop() && R.chefeLivre(E), bChefe = livre && !E.chefeJa ? `<button class="bChefe" onclick="abrirChefe()"><i style="background-image:${urlsDe(E.chefe)}"></i><span><b>👑 Enfrentar ${esc(E.chefe.nome)}</b><small>turma ${R.forcaTurma(E)} × ${R.forcaChefe(E)} Chefão</small></span></button>` : '';
  let carta = E.vez === m && E.fase === 'inicio' && !E.fim ? `<button class="portao clic ${livre && E.chefeJa ? 'chefao' : ''}" title="Abrir a porta" onclick="executar({t:'porta'})"><i class="pGrande"></i><i class="pLuzB"></i><span>${livre && E.chefeJa ? '👑 Chefão' : 'Abrir'}</span></button>`
    : ab ? `<div class="aberta">${quadroHTML(ab, { cls: 'clic', extra: `onclick="verCartaId('${ab.id}')"` })}<small>Última porta aberta</small></div>` : vazia;
  if (E.partilha) return htmlPartilha(m);
  if (Movel.on) carta = Movel.palco(carta);
  // porta comum e porta do Chefão lado a lado
  if (bChefe && E.vez === m && E.fase === 'inicio' && !E.fim) return `<div class="mesa"><div class="portas2">${carta}${bChefe}</div><div class="dica grande"><span>Sua vez! Abra uma <b>porta comum</b> para a turma ficar mais forte, ou <b>enfrente o Chefão</b>.</span></div></div>`;
  if (E.fim) return `<div class="mesa">${carta}<div class="estado ${E.derrota ? 'ruim' : 'bom'}">${E.derrota ? '☠️' : '🏆'} ${txtVenceu()}</div></div>`;
  if (E.vez !== m) {
    const f = { inicio: 'vai abrir a porta', porta2: 'já abriu a porta', depois: 'está terminando o turno', caridade: 'está doando cartas' }[E.fase] || '';
    return `<div class="mesa">${carta}${Movel.on ? '' : `<div class="dica grande">${avatarHTML(p, 'p')}<span><b>${esc(p.nome)}</b> ${f}.</span></div>`}</div>`;
  }
  const temMonstro = E.jog[m].mao.some(k => k.tipo === 'monstro'), temLugar = E.fase !== 'caridade' && E.jog[m].mao.some(k => k.tipo === 'masmorra');
  const dica = {
    inicio: livre ? (E.chefeJa ? `Faltou um carimbo: <b>${esc(E.chefe.nome)}</b> volta nesta porta. Arrume os itens e abra!` : 'Sua vez! A porta do Chefão está aberta: abra uma <b>porta comum</b> para a turma ficar mais forte, ou <b>enfrente o Chefão</b>.') : 'Sua vez! <b>Toque na porta</b> para abrir. Antes disso, dá para equipar itens, assumir classe e raça ou vender itens.',
    porta2: `${E.aberta && E.aberta.c.tipo === 'masmorra' ? `Todo mundo veio parar em <b>${esc(E.aberta.c.nome)}</b>!` : 'Nenhum monstro apareceu.'} ${temMonstro ? '<b>Arraste um monstro</b> da mão para cá para procurar encrenca, ou ' : ''}<b>saqueie a sala</b>${E.aberta && E.aberta.c.tipo === 'masmorra' ? '.' : ' (pega 1 carta de porta escondida).'}`,
    depois: 'Arrume seus itens e <b>encerre o turno</b>.',
    caridade: `Cartas demais (limite ${R.limiteMao(E.jog[m])}). Toque nas cartas da mão para <b>doar</b>: ${R.alvoCaridade(E, m) == null ? "ninguém tem espaço na mão, então vão para o <b>descarte</b>." : `vão para <b>${esc(E.jog[R.alvoCaridade(E, m)].nome)}</b>, ${quemRecebe()}.`}`,
  }[E.fase] || '';
  return `<div class="mesa ${E.fase === 'porta2' && temMonstro ? 'zona' : ''}" ${E.fase === 'porta2' || temLugar ? 'data-solta="arena"' : ''}>${carta}<div class="dica grande"><span>${dica}</span></div></div>`;
}
// por que a doação vai para essa pessoa
const quemRecebe = () => duplas() ? 'do seu time' : 'que está pior entre os outros (conta o nível e um pouco da força)';
// quem venceu com ajuda escolhe quais tesouros vão para o ajudante
let partSel = new Set(), partPara = {}; // partPara: para qual ajudante vai cada tesouro (Todos Juntos)
function htmlPartilha(m) {
  const P = E.partilha, de = E.jog[P.de], para = E.jog[P.para], eu_ = P.de === m;
  // quem ajudou pode ter combinado de escolher primeiro
  const ajudEsc = P.de === P.para, dono = E.jog[P.dono != null ? P.dono : P.de], tN = `${P.n} ${P.n > 1 ? 'tesouros' : 'tesouro'}`;
  const resto = P.fila && P.fila.length ? 'O resto segue para os outros ajudantes' : null;
  partSel = new Set([...partSel].filter(id => P.cartas.some(k => k.id === id)));
  if (P.livre && (P.paras || []).length > 1) {
    const destino = k => partSel.has(k.id) && P.paras.includes(partPara[k.id]) ? partPara[k.id] : -1, nomes = esc(R.nomesE(E, P.paras));
    const cs = eu_ ? P.cartas.map(k => { const d = destino(k); return `<div class="itemSlot ${d >= 0 ? 'sel' : ''}" onclick="marcarPartilha('${k.id}')"><div class="ptopo"><small>${d >= 0 ? '🎁 para ' + esc(E.jog[d].nome) : 'fica com você'}</small><button class="mini" onclick="event.stopPropagation();verCartaId('${k.id}')">🔍 Ler</button></div>${cartaHTML(k, 'clic')}</div>`; }).join('') : P.cartas.map(() => `<div class="pverso">${versoHTML('tes')}</div>`).join('');
    return `<div class="mesa partilha"><div class="dica grande"><span>${eu_ ? `Vitória! Divida os tesouros como quiser com <b>${nomes}</b>: cada toque numa carta muda para quem ela vai.` : `<b>${esc(de.nome)}</b> está dividindo os tesouros com <b>${nomes}</b>…`}</span></div>
      ${eu_ ? `<button class="pri grande" onclick="executar({t:'partilhar',ids:[...partSel],para:{...partPara}})">${partSel.size ? `🎁 Entregar ${partSel.size} e ficar com ${P.cartas.length - partSel.size}` : '✋ Ficar com todos'}</button>` : ''}<div class="grade">${cs}</div></div>`;
  }
  if (P.livre) {
    const cs = eu_ ? P.cartas.map(k => `<div class="itemSlot ${partSel.has(k.id) ? 'sel' : ''}" onclick="marcarPartilha('${k.id}')"><div class="ptopo"><small>${partSel.has(k.id) ? '🎁 para ' + esc(para.nome) : 'fica com você'}</small><button class="mini" onclick="event.stopPropagation();verCartaId('${k.id}')">🔍 Ler</button></div>${cartaHTML(k, 'clic')}</div>`).join('') : P.cartas.map(() => `<div class="pverso">${versoHTML('tes')}</div>`).join('');
    return `<div class="mesa partilha"><div class="dica grande"><span>${eu_ ? `Vitória! Divida os tesouros com <b>${esc(para.nome)}</b> como quiser: toque nos que vão para ${esc(para.nome)}.` : `<b>${esc(de.nome)}</b> está dividindo os tesouros com <b>${esc(para.nome)}</b>…`}</span></div>
      ${eu_ ? `<button class="pri grande" onclick="executar({t:'partilhar',ids:[...partSel]})">${partSel.size ? `🎁 Dar ${partSel.size} para ${esc(para.nome)}` : '✋ Ficar com todos'}</button>` : ''}<div class="grade">${cs}</div></div>`;
  }
  const rot = s => ajudEsc ? (s ? '✋ fica com você' : resto ? 'segue' : 'vai para ' + esc(dono.nome)) : (s ? '🎁 para ' + esc(para.nome) : resto ? 'segue' : 'fica com você');
  // só quem escolhe vê os tesouros; os outros veem o verso
  const cartas = eu_ ? P.cartas.map(k => `<div class="itemSlot ${partSel.has(k.id) ? 'sel' : ''}" onclick="marcarPartilha('${k.id}')"><div class="ptopo"><small>${rot(partSel.has(k.id))}</small><button class="mini" onclick="event.stopPropagation();verCartaId('${k.id}')">🔍 Ler</button></div>${cartaHTML(k, 'clic')}</div>`).join('')
    : P.cartas.map(() => `<div class="pverso">${versoHTML('tes')}</div>`).join('');
  const txt = eu_ ? (ajudEsc ? `Vitória! Como combinado, você escolhe primeiro: pegue <b>${tN}</b>. ${resto || `O resto fica com <b>${esc(dono.nome)}</b>`}.`
    : `Vitória! Escolha <b>${tN}</b> para <b>${esc(para.nome)}</b> (o combinado da ajuda). ${resto || 'O resto fica com você'}.`)
    : ajudEsc ? `<b>${esc(de.nome)}</b> está escolhendo primeiro os ${tN} da ajuda…` : `<b>${esc(de.nome)}</b> está escolhendo ${tN} para <b>${esc(para.nome)}</b>…`;
  return `<div class="mesa partilha"><div class="dica grande"><span>${txt}</span></div>
    ${eu_ ? `<button class="pri grande" ${partSel.size === P.n ? '' : 'disabled'} onclick="executar({t:'partilhar',ids:[...partSel]})">${ajudEsc ? '✋ Pegar' : '🎁 Entregar'} (${partSel.size}/${P.n})</button>` : ''}<div class="grade">${cartas}</div></div>`;
}
function marcarPartilha(id) {
  const P = E.partilha; if (!P) return;
  if (P.livre && (P.paras || []).length > 1) {
    // cada toque passa para o próximo ajudante; depois do último, volta para quem lutou
    const i = partSel.has(id) ? P.paras.indexOf(partPara[id]) + 1 : 0;
    if (i < P.paras.length) { partSel.add(id); partPara[id] = P.paras[i]; } else { partSel.delete(id); delete partPara[id]; }
  } else if (partSel.has(id)) partSel.delete(id); else if (P.livre || partSel.size < P.n) partSel.add(id);
  // só a tela muda: redesenha a mesa na hora
  comV(() => { if (E.partilha) set($('arena'), htmlPartilha(meu())); });
}
function htmlCombate(m) {
  const c = E.combate, H = R.forcaHerois(E), M = R.forcaMonstros(E), v = R.vence(E), part = R.emCombate(E, m), quem = E.jog[c.quem];
  // modos de time: aliado entra de graça; a Masmorra joga antes de qualquer golpe
  const time = R.emTime(E), ali = m >= 0 && R.aliados(E, m, c.quem), espM = c.maldades > 0 && !c.fuga;
  const her = R.participantes(c).map(j => `<div class="heroi ${R.jaSaiu(c, j) ? 'fora' : ''}" data-k="her${j}">${figHTML(E.jog[j], j)}${ilusaoHTML(c, j)}<div class="hinfo" title="${esc(contaForca(j))}"><b class="${Apoio.cl(E.jog[j])}">${esc(E.jog[j].nome)}</b> <span class="fz">${R.jaSaiu(c, j) ? '💨' : R.forcaJog(E, j)}</span>${c.dobro[j] ? ' 👯' : ''}</div>${E.jog[j].equip.length ? `<div class="heq">${E.jog[j].equip.slice(0, 7).map(k => miniItem(k, E.jog[j])).join('')}${E.jog[j].equip.length > 7 ? `<b class="heqM">+${E.jog[j].equip.length - 7}</b>` : ''}</div>` : ''}</div>`).join('');
  const dupla = R.bonusDupla(E), efH = [...(c.ef || []).filter(x => x.lado === 'her'), ...(dupla ? [{ rotulo: E.masm.nome, valor: dupla }] : [])], lot = R.bonusLotada(E), efM = [...(c.ef || []).filter(x => x.lado === 'mon'), ...(lot ? [{ rotulo: '😤 Luta lotada', valor: lot }] : [])];
  const efTxt = (L, tot) => L.length ? L.map(x => `${esc(x.rotulo)} ${x.valor > 0 ? '+' : ''}${x.valor}`).join(' · ') : (tot ? `cartas e poderes ${tot > 0 ? '+' : ''}${tot}` : '');
  const eh = efTxt(efH, c.her), em = efTxt(efM, c.mon);
  const mons = c.monstros.map((x, i) => `<div class="mon ${c.fuga && c.fuga.feito.includes(x.carta.id) ? 'jaFoi' : ''}" data-solta="monstro:${i}" data-mid="${x.carta.id}">${quadroHTML(x.carta, { cls: 'clic ' + (q => q > 0 ? 'comFuria' : q < 0 ? 'comFraq' : '')(c.mon + R.bonusTime(E, x) + x.ref.reduce((s, r) => s + r.bonus, 0)), extra: `onclick="menuMon('${x.carta.id}')" title="Toque para ver o que dá para fazer"`, baixo: `${x.ref.length ? `<div class="refs">${x.ref.map(r => mini(r) + ' ' + esc(r.nome)).join(', ')}</div>` : ''}${x.ref.length || R.forcaMonstro(E, x) !== x.carta.nivel ? `<div class="conta">${esc(contaMonstro(x))}</div>` : ''}` })}</div>`).join('');
  const falta = M - H + (R.participantes(c).some(j => R.temCl(E.jog[j], 'barbaro')) ? 0 : 1);
  const estado = c.fuga ? '<div class="estado ruim">🏃 Fuga! Um dado para cada monstro.</div>' : v ? `<div class="estado bom">${c.chefe ? 'A turma vence' : 'Os heróis vencem'} por ${H - M > 0 ? H - M : 'empate (Guerreiro)'}${c.chefe ? '!' : ` · ${R.tesourosCombate(E)} 💰 em jogo`}</div>` : `<div class="estado ruim">${c.chefe ? 'O Chefão vence' : 'Os monstros vencem'} · faltam ${falta} de força</div>`;
  let barra = '', ult = '';
  if (espM) barra += `<span class="tag masmJoga">😈 A Masmorra vai jogar ${c.maldades > 1 ? c.maldades + ' cartas' : 'uma carta'}…</span>`;
  if (E.ressus) barra += `<span class="tag">✨ ${E.ressus.j === m ? 'Escolha se ressuscita tesouros do descarte.' : esc(E.jog[E.ressus.j].nome) + ' está decidindo se ressuscita tesouros do descarte…'}</span>`;
  else if (c.fuga) barra += htmlFuga(m);
  else if (c.janela) {
    const fl = Math.max(0, c.janela.ate - horaJogo()), pode = !part && m >= 0 && !c.janela.ok[m] && !ali;
    ult = `<div id="ultima" class="ultima"><div class="ucont" id="ucont" data-vivo>${tempoTxt(fl)}</div><div class="utxt"><b>${esc(quem.nome)} vai vencer!</b><span>${ali ? deTime('As outras duplas ainda podem atrapalhar.', 'O outro trio ainda pode atrapalhar.') : R.participantes(c).length < 2 && !time ? 'Última chance para atrapalhar ou ajudar.' : 'Última chance para atrapalhar a luta.'}</span><div class="relogio"><i id="relogio" data-vivo></i></div></div>
      ${pode ? `<div class="ubot"><button class="perigo grande" onclick="telaAtrapalhar()">😈 Atrapalhar!</button><button onclick="executar({t:'ok'})">Deixar passar</button></div>` : `<span class="uesp">${part ? 'Segure firme…' : ali ? 'Torça pelo seu parceiro…' : 'Você deixou passar.'}</span>`}</div>`;
  } else if (c.quem === m) {
    const b = R.bonusFuga(E, m, c.monstros[0]), precisa = Math.max(1, 5 - b);
    barra += `<button class="pri grande" ${espM ? 'disabled title="Espere a Masmorra jogar"' : v ? '' : 'disabled title="Sua força ainda não passa a dos monstros"'} onclick="executar({t:'lutar'})">⚔️ Lutar!</button>`
      + (c.chefe ? `<button class="perigo grande" ${espM ? 'disabled' : ''} onclick="confirmarRecuo()">🏳️ Recuar <small>(−2 vidas)</small></button>` : `<button class="perigo grande" ${espM ? 'disabled' : ''} onclick="clicarFugir()">🏃 Fugir <small>(dado ${precisa >= 6 ? '6' : precisa + '+'})</small></button>`);
    // o Mago sempre vê o botão; se não der, a tela diz por quê
    if (R.temCl(E.jog[m], 'feiticeiro')) barra += `<button class="${testar({ t: 'encantar', alvo: 0 }) ? 'apagado' : ''}" onclick="confirmarEncanto()">🔮 Encantar</button>`;
    if (R.temCl(E.jog[m], 'bardo') && !c.chefe) barra += `<button class="${motivoSerenata() ? 'apagado' : ''}" onclick="telaSerenata()">🎵 Encantar<span class="longo"> jogador</span></button>`;
    if (R.temRa(E.jog[m], 'gnome') && !c.chefe) barra += `<button class="${motivoIlusao() ? 'apagado' : ''}" onclick="telaIlusao()">🎭 Ilusão</button>`;
  } else if (part) barra += `<span class="tag">${c.chefe ? 'A turma inteira está na luta: usem poções e poderes!' : 'Você está ajudando nesta luta.'}</span>`;
  // Todos Juntos: a punhalada do Ladrão vai no monstro
  if (coop() && !c.fuga && !c.janela && m >= 0 && R.temCl(E.jog[m], 'ladino') && !c.punhal[m + ':m'] && E.jog[m].mao.length) barra += '<button onclick="telaPunhal()" title="Você escolhe qual carta descartar">🗡️ Punhalada no monstro <small>(−2)</small></button>';
  const contras = c.contras || {}, faltaV = R.faltaVotar(E), outrosFalta = faltaV.filter(i => i !== m);
  if (time && !part && m >= 0 && !c.fuga && R.temVaga(E)) {
    if (ali) {
      if (!v && faltaV.includes(m)) barra += `<span class="tag pergunta">🆘 ${esc(quem.nome)} está perdendo. Você entra na luta?${c.votoAte ? ` <b id="vcont" data-vivo>${tempoTxt(Math.max(0, c.votoAte - horaJogo()))}</b>` : ''}</span>`;
      const mM = R.comAjudante(E, m, () => R.forcaMonstros(E)) - M;
      barra += `<button class="pri bEntra" onclick="executar({t:'ajuda'})">🤝 Entrar na luta <small>(heróis +${R.comAjudante(E, m, () => R.forcaHerois(E)) - H}${mM ? `, ${c.monstros.length > 1 ? 'monstros' : 'monstro'} +${mM}` : ''})</small></button>`;
      if (!v && !(c.voto || {})[m] && !c.janela) barra += `<button onclick="executar({t:'semAjuda'})">🙅 Agora não</button>`;
    }
  } else if (!part && m >= 0 && !c.fuga && !R.participantes(c).slice(1).length) {
    const t = R.tesourosCombate(E), meuEsc = (c.escolhe || {})[m];
    // caixa de oferta: valor + "eu escolho primeiro"
    const caixaOferta = (rot, padrao) => R.temRa(E.jog[m], 'draconato') ? `<span class="oferta" data-k="minhaOf">🐲 Seu preço de Draconato: <b>${R.precoDragao(E)}</b> ${R.precoDragao(E) === 1 ? 'tesouro' : 'tesouros'} ${chkEscolho(R.precoDragao(E), t)}<button class="mini pri" onclick="ofertar(${R.precoDragao(E)})">Oferecer</button></span>` : `<span class="oferta" data-k="minhaOf">🤝 ${rot} <select id="pede">${Array.from({ length: t + 1 }, (_, i) => `<option ${i === padrao ? 'selected' : ''}>${i}</option>`).join('')}</select> ${t === 1 ? 'tesouro' : 'tesouros'}
      ${chkEscolho(1, t)}
      <button class="mini pri" onclick="ofertar(+$('pede').value)">${c.ofertas[m] != null ? 'Pedir' : 'Oferecer'}</button></span>`;
    if (contras[m] != null) barra += `<div class="oferta destaque">🤝 ${esc(quem.nome)} quer sua ajuda por <b>${contras[m]} ${contras[m] === 1 ? 'tesouro' : 'tesouros'}</b>${(c.contraEsc || {})[m] ? ` <small>(${esc(quem.nome)} escolhe primeiro)</small>` : ''}
      <button class="mini pri" onclick="executar({t:'aceitarContra'})">Topar</button><button class="mini" onclick="executar({t:'recusarContra'})">Recusar</button></div>` + caixaOferta('ou peça', c.ofertas[m] != null ? Math.min(t, c.ofertas[m]) : Math.ceil(t / 2));
    else if (c.ofertas[m] != null) barra += `<span class="tag">Você ofereceu ajuda${(c.carisma || {})[m] ? '' : ` por ${c.ofertas[m]} 💰`}${meuEsc ? ' (você escolhe primeiro)' : ''}. Esperando resposta…</span>` + (t && !c.janela ? '<button class="mini" onclick="telaOferta()">✏️ Mudar</button>' : '');
    else {
      const caiu = (c.expirou || {})[m] ? '⌛ A luta mudou e a sua oferta de ajuda expirou. ' : '';
      if (caiu && (v || !faltaV.includes(m))) barra += `<span class="tag pergunta">${caiu}Quer oferecer de novo?</span>`;
      if (!v && faltaV.includes(m)) barra += `<span class="tag pergunta">${caiu || '🆘 '}${esc(quem.nome)} está perdendo. Você ajuda?${c.votoAte ? ` <b id="vcont" data-vivo>${tempoTxt(Math.max(0, c.votoAte - horaJogo()))}</b>` : ''}</span>`;
      else if (!v && (c.voto || {})[m] && !caiu) barra += '<span class="tag">Você disse que não ajuda. Ainda dá para mudar de ideia:</span>';
      if (!(c.voto || {})[m] && !c.janela) barra += `<button class="perigo" onclick="executar({t:'semAjuda'})">🙅 Não vou ajudar</button>`;
      barra += caixaOferta('Ajudar por', Math.ceil(t / 2));
    }
  }
  const t = R.tesourosCombate(E);
  const ofertas = c.quem === m && !c.fuga && R.participantes(c).length < 2 ? Object.keys(c.ofertas).map(k => `<div class="oferta destaque" data-k="of${k}">${avatarHTML(E.jog[k], 'p')} <span><b>${esc(E.jog[k].nome)}</b> (força ${R.forcaJog(E, +k)}) ajuda por <b>${c.ofertas[k]}</b> 💰${(c.escolhe || {})[k] ? ' · quer escolher primeiro' : ''}${contras[k] != null ? ` · você propôs ${contras[k]}` : ''}</span>
     <button class="mini pri" ${!v && faltaV.length ? 'disabled' : ''} onclick="executar({t:'aceitar',de:${k}})">Aceitar</button><button class="mini" onclick="executar({t:'recusar',de:${k}})">Recusar</button>
     ${R.temRa(E.jog[k], 'draconato') ? '<small>🐲 Draconato não negocia</small></div>' : `<span class="contra">ou <select id="contra${k}">${Array.from({ length: t + 1 }, (_, i) => `<option ${i === Math.max(0, c.ofertas[k] - 1) ? 'selected' : ''}>${i}</option>`).join('')}</select>${(c.escolhe || {})[k] ? `<label class="chk" title="Na vitória, você vê os tesouros e escolhe antes"><input type="checkbox" id="cesc${k}"> eu escolho primeiro</label>` : ''}<button class="mini" ${!v && faltaV.length ? 'disabled' : ''} onclick="executar({t:'contra',de:${k},pede:+$('contra${k}').value,euEscolho:!!($('cesc${k}')&&$('cesc${k}').checked)})">Contraoferta</button></span></div>`}`).join('') : '';
  // todos veem quem ainda não respondeu
  if (!v && !c.janela && outrosFalta.length && !faltaV.includes(m)) barra += `<span class="tag">⏳ Esperando ${outrosFalta.map(i => esc(E.jog[i].nome)).join(', ')} dizer se ajuda…</span>`;
  const dica = c.janela || c.fuga ? '' : part ? (c.quem === m ? (c.chefe ? 'Todo mundo luta junto: usem poções e poderes. Se não der, mande recuar (custa 2 vidas).' : 'Vista itens ou use poções da mão (arraste para o lado dos heróis), espere ajuda ou fuja.') : '')
    : coop() ? 'Arraste poções até os heróis para ajudar, ou entre na luta.' : ali ? 'Seu parceiro está lutando: arraste poções até os heróis, ou entre na luta.' : time ? 'Arraste cartas da mão até o monstro para atrapalhar ' + deTime('a outra dupla.', 'o outro trio.') : 'Arraste cartas da mão até o monstro para atrapalhar, ou ofereça ajuda.';
  return `<div class="cmb ${c.monstros.length > 1 ? 'varios' : ''} ${c.chefe ? 'doChefao' : R.participantes(c).length > 2 ? 'lotada' : ''}"><div class="cabo" style="--p:${Math.max(8, Math.min(92, 50 + (H - M) * 4))}%"><div class="corda"><i></i><u></u></div><b class="her" id="totH">${H}</b><b class="mon" id="totM">${M}</b></div>
    <div class="ringue"><div class="lado her quadro ${c.her > 0 || Object.values(c.dobro || {}).some(Boolean) ? 'comFuria' : c.her < 0 ? 'comFraq' : ''}" data-solta="her" style="--sala:${fundoSala()}"><div class="herois n${R.participantes(c).length}">${her}</div>${eh ? `<div class="efeito">${eh}</div>` : ''}</div><i class="vs">VS</i><div class="lado mon" data-solta="mon"><div class="mons">${mons}</div>${em ? `<div class="efeito">${em}</div>` : ''}</div></div>
    <div class="cmb-lut">${dica ? `<div class="dica">${dica}</div>` : ''}<div class="cmb-acoes">${estado}${ult}${ofertas}${barra ? `<div class="barra">${barra}</div>` : ''}</div></div></div>`;
}
// a ação daria certo agora? devolve '' ou o motivo (testa numa cópia do jogo)
function testar(a) { try { return R.aplicar(JSON.parse(JSON.stringify(E)), { ...a, j: meu() }, horaJogo()); } catch (e) { return 'agora não'; } }
const frase = t => t ? t[0].toUpperCase() + t.slice(1).replace(/\.$/, '') + '.' : '';
function confirmarEncanto(i) {
  const c = E.combate; if (!c) return;
  const nao = testar({ t: 'encantar', alvo: i || 0 }), n = E.jog[meu()].mao.length, L = i == null ? c.monstros.map((x, k) => k) : [i];
  abrir(`<h3>🔮 Encantar${L.length > 1 ? ' qual monstro' : ' ' + esc(c.monstros[L[0]].carta.nome)}?</h3>
  ${nao ? `<p class="motivo">Agora não dá: ${esc(nao)}.</p>` : ''}<p class="sub">Você descarta a mão inteira${n ? ` (${n} ${n > 1 ? 'cartas' : 'carta'})` : ''}, o monstro vai embora e você fica com os tesouros dele, sem ganhar nível.${c.monstros.length > 1 ? ' A luta continua contra os outros.' : ''}${Object.values(c.acordo || {}).some(a => a.pede) ? ' O que você prometeu ao ajudante sai desses tesouros.' : ''}</p>
  <div class="op">${nao ? '' : L.map(k => botao(L.length > 1 ? esc(c.monstros[k].carta.nome) : 'Encantar', { t: 'encantar', alvo: k, mid: c.monstros[k].carta.id }, 'pri')).join('')}<button onclick="fechar()">${nao ? 'Fechar' : 'Cancelar'}</button></div>`);
}
// ===== Toque no monstro: a carta grande e tudo o que dá para fazer agora =====
const PODERES = { baforada: ['', '🐲', 'Baforada', () => `+${R.valorBafo(E)} de força`], furia: ['barbaro', '🪓', 'Fúria', () => '+1 de força'], expulsar: ['clerigo', '✨', 'Expulsar morto-vivo', () => '+3 de força'], voo: ['feiticeiro', '🔮', 'Voo', () => '+1 na fuga'] };
const lutaAgora = () => { const c = E && E.combate; return c ? [c.monstros.map(x => x.carta.id + x.ref.length), R.forcaHerois(E), R.forcaMonstros(E), !!c.janela, c.fuga && c.fuga.feito.length, c.maldades, meu() >= 0 && E.jog[meu()].mao.map(k => k.id)].join() : ''; };
function acoesMonstro(i) {
  const c = E.combate, x = c.monstros[i], m = meu(), p = E.jog[m], part = R.emCombate(E, m), nome = esc(x.carta.nome), G = { luta: [], cartas: [], poder: [] }, nao = [];
  const v = n => (n > 0 ? '+' : '−') + Math.abs(n), poe = (g, rot, a, cls) => { if (!testar(a)) G[g].push(botao(rot, a, cls)); };
  const carta = (k, txt, a, cls) => poe('cartas', `${mini(k)} ${esc(k.nome)} <small>${txt}</small>`, a, cls), varios = c.monstros.length > 1;
  // a luta
  if (c.quem === m) {
    if (!c.janela && !c.fuga) { if (R.vence(E)) poe('luta', '⚔️ Lutar!', { t: 'lutar' }, 'pri'); else nao.push('Lutar: a sua força ainda não passa a dos monstros.'); }
    if (!c.chefe && !c.janela && !(c.fuga && c.fuga.feito.includes(x.carta.id))) poe('luta', `🏃 Fugir${varios ? ' deste primeiro' : ''} <small>(${dadoPrecisa(m, x)})</small>`, { t: 'fugir', mid: x.carta.id }, 'perigo');
    if (R.temCl(p, 'feiticeiro')) { const r = testar({ t: 'encantar', alvo: i }); if (r) nao.push(`🔮 Encantar: ${esc(r)}.`); else G.luta.push(`<button class="pri" onclick="confirmarEncanto(${i})">🔮 Encantar <small>(descarta a mão, fica com ${varios ? 'o tesouro dele' : R.tesourosCombate(E) + ' 💰'})</small></button>`); }
  } else if (!part && !c.fuga) {
    if (R.emTime(E)) poe('luta', `🤝 Entrar na luta <small>(+${R.forcaJog(E, m)})</small>`, { t: 'ajuda' }, 'pri');
    else if (!testar({ t: 'ajuda', pede: 0 })) G.luta.push(`<button class="pri" onclick="telaOferta()">🤝 Oferecer ajuda <small>(+${R.forcaJog(E, m)})</small></button>`);
    if (c.janela) poe('luta', 'Deixar passar', { t: 'ok' });
  }
  if (c.quem === m && R.temCl(p, 'bardo')) { const r = motivoSerenata(); if (r) nao.push(`🎵 Encantar jogador: ${esc(r)}.`); else G.poder.push('<button class="pri" onclick="telaSerenata()">🎵 Encantar um jogador <small>(descarta 1 carta, dado 3+: ele ajuda de graça)</small></button>'); }
  if (c.quem === m && R.temRa(p, 'gnome')) { const r = motivoIlusao(); if (r) nao.push(`🎭 Ilusão: ${esc(r)}.`); else G.poder.push('<button class="pri" onclick="telaIlusao()">🎭 Ilusão <small>(monstro da mão soma o nível dele; outra carta vira cópia sua, +2)</small></button>'); }
  // cartas da mão
  for (const k of maoOrdenada(p)) {
    if (k.tipo === 'reforco') carta(k, k.dobra ? 'chega outro igual' : `${v(k.bonus)} em ${nome}`, { t: 'jogar', id: k.id, alvo: i, mid: x.carta.id }, k.bonus < 0 ? 'pri' : 'perigo');
    else if (k.tipo === 'errante') p.mao.filter(q => q.tipo === 'monstro').forEach(q => carta(k, `solta ${esc(q.nome)} (${q.nivel})`, { t: 'jogar', id: k.id, id2: q.id }, 'perigo'));
    else if (k.tipo === 'nivel' && part) carta(k, 'sobe 1 nível: +1 de força', { t: 'jogar', id: k.id }, 'pri');
    else if (k.tipo === 'maldicao' && k.mal.dev) carta(k, 'amaldiçoa a mesa toda', { t: 'jogar', id: k.id }, 'perigo');
    else if (k.tipo === 'maldicao') R.participantes(c).filter(j => j !== m).forEach(j => carta(k, `maldição em ${esc(E.jog[j].nome)}`, { t: 'jogar', id: k.id, alvo: j }, 'perigo'));
    else if (k.tipo === 'uso') {
      if (k.ef === 'lampada' || k.ef === 'polimorfo') carta(k, `some com ${nome}`, { t: 'jogar', id: k.id, alvo: i, mid: x.carta.id }, 'pri');
      else if (k.ef === 'amizade') carta(k, 'acaba com a luta', { t: 'jogar', id: k.id }, 'pri');
      else if (k.ef === 'duplicador') carta(k, 'dobra a sua força', { t: 'jogar', id: k.id }, 'pri');
      else if (k.ef === 'dado' || k.ef === 'fumaca') { if (c.fuga) carta(k, 'escapa do monstro', { t: 'fugaUsa', id: k.id }, 'pri'); else if (part) nao.push(`${mini(k)} ${esc(k.nome)}: guarde para a fuga, quando o dado falhar.`); }
      else if (k.ef === 'roubaNivel' && part) E.jog.forEach((q, j) => { if (j !== m) carta(k, `pega 1 nível de ${esc(q.nome)}`, { t: 'jogar', id: k.id, alvo: j }, 'pri'); });
      else if (!k.ef) { carta(k, `${v(k.bonus)} para os heróis`, { t: 'jogar', id: k.id, lado: 'her' }, 'pri'); if (!coop()) carta(k, `${v(k.bonus)} para os monstros`, { t: 'jogar', id: k.id, lado: 'mon' }, 'perigo'); }
    }
  }
  // poderes de classe que gastam uma carta
  const uma = p.mao[0];
  for (const [t, [cl, e, n, d]] of Object.entries(PODERES)) {
    if (!part || !(cl ? R.temCl(p, cl) : R.temRa(p, 'draconato'))) continue; const r = uma ? testar({ t, id: uma.id }) : 'você não tem carta na mão para descartar';
    if (r) nao.push(`${e} ${n}: ${esc(r)}.`); else G.poder.push(`<button class="pri" onclick="telaPoder('${t}')">${e} ${n} <small>(descarta 1 carta: ${d(c)})</small></button>`);
  }
  if (R.temCl(p, 'ladino') && uma && !c.fuga) {
    if (coop()) { if (!testar({ t: 'punhalada', id: uma.id })) G.poder.push('<button class="pri" onclick="telaPunhal()">🗡️ Punhalada no monstro <small>(descarta 1 carta: −2)</small></button>'); }
    else if (!part) R.alvosPunhal(E, m).forEach(j => G.poder.push(`<button class="perigo" onclick="telaPunhal(${j})">🗡️ Punhalada em ${esc(E.jog[j].nome)} <small>(descarta 1 carta: −2)</small></button>`));
  }
  return { G, nao };
}
function menuMon(id) {
  const c = E.combate, i = c ? c.monstros.findIndex(x => x.carta.id === id) : -1; if (i < 0) return verCartaId(id);
  const x = c.monstros[i], m = meu(), { G, nao } = m >= 0 && !E.fim ? acoesMonstro(i) : { G: {}, nao: [] }, H = R.forcaHerois(E), M = R.forcaMonstros(E), rola = document.querySelector('.menuMon') ? $('caixa').scrollTop : 0;
  const grupo = (t, L) => L && L.length ? `<h4>${t}</h4><div class="op col">${L.join('')}</div>` : '', tudo = grupo('A luta', G.luta) + grupo('Suas cartas', G.cartas) + grupo('Seus poderes', G.poder);
  menuMon.id = id; menuMon.foto = lutaAgora();
  abrir(`<div class="menuCarta menuMon">${cartaHTML(x.carta, 'g')}<div class="menuOp"><p class="mmF"><span>Heróis <b>${H}</b></span><i>×</i><span>Monstros <b>${M}</b></span></p>
  ${x.ref.length || R.forcaMonstro(E, x) !== x.carta.nivel ? `<p class="sub">${esc(contaMonstro(x))}</p>` : ''}${tudo || '<p class="sub">Você não tem nada para usar nesta luta agora.</p>'}
  ${nao.length ? `<p class="motivo">${nao.join('<br>')}</p>` : ''}<div class="op col"><button onclick="fechar()">Fechar</button></div></div></div>`);
  $('caixa').classList.add('larga'); $('caixa').scrollTop = rola;
}
// a luta mudou com o menu aberto: refaz a lista, para ninguém tocar em algo que não vale mais
function renovarMenuMon() {
  if (!$('fundo').classList.contains('on') || !document.querySelector('#caixa .menuMon') || lutaAgora() === menuMon.foto) return;
  if (E.combate && E.combate.monstros.some(x => x.carta.id === menuMon.id)) menuMon(menuMon.id); else fechar();
}
function telaPoder(t) {
  const [, e, n, d] = PODERES[t]; telaDescarte({ tit: `${e} ${n}`, sub: `Em troca: ${d(E.combate)}.`, rot: [e, 'usar'], acao: { t }, volta: `menuMon('${menuMon.id}')` });
}
// ===== Ilusão do Gnomo =====
function motivoIlusao() {
  const c = E.combate, m = meu(); if (!c || c.quem !== m) return 'só na sua luta';
  const M = E.jog[m].mao, k = M.find(x => x.tipo !== 'monstro') || M[0]; return testar({ t: 'ilusao', id: k ? k.id : '' });
}
// fantasma ao lado do herói: o monstro da ilusão ou as cópias do Gnomo
function ilusaoHTML(c, j) {
  return [].concat((c.ilusao || {})[j] || []).map((x, i) => x.n ? `<div class="ilus" data-k="il${x.id}"><i style="background-image:${urlsDe(acharMonstro(x.n) || { nome: x.n, tipo: 'monstro' })}"></i></div>` : `<div class="ilus copia c${i}" data-k="il${x.id}">${figHTML(E.jog[j], j)}</div>`).join('');
}
function telaIlusao() {
  const c = E.combate, nao = motivoIlusao(), ja = c ? [].concat((c.ilusao || {})[meu()] || []).length : 0, mao = maoOrdenada(E.jog[meu()]), L = nao || ja ? [] : mao.filter(k => k.tipo === 'monstro'), O = nao ? [] : mao.filter(k => k.tipo !== 'monstro'), falta = c ? R.forcaMonstros(E) - R.forcaHerois(E) : 0;
  if (!nao && !L.length) return telaCopia();
  abrir(`<h3>🎭 Ilusão de qual monstro?</h3>${nao ? `<p class="motivo">Agora não dá: ${esc(nao)}.</p>` : ''}<p class="sub">Uma vez por luta: o monstro da mão é descartado, o nível dele soma na sua força e você compra 1 carta de Porta.</p>
  <div class="grade">${L.map(k => `<div class="itemSlot" onclick='executar({t:"ilusao",id:"${k.id}"})'>${cartaHTML(k, 'p clic')}<small>+${k.nivel} de força${falta >= 0 && k.nivel > falta ? ', vira a luta' : ''}</small></div>`).join('')}</div>
  <div class="op">${O.length ? '<button onclick="telaCopia()">🎭 Fazer uma cópia minha <small>(gasta outra carta, +2)</small></button>' : ''}<button onclick="fechar()">${nao ? 'Fechar' : 'Cancelar'}</button></div>`);
  $('caixa').classList.add('larga');
}
function telaCopia() {
  const ja = [].concat((E.combate.ilusao || {})[meu()] || []).length;
  telaDescarte({ tit: `🎭 Cópia ilusória ${ja + 1} de 2`, sub: 'Ela vira uma cópia sua na luta: +2 de força. Quem faz cópia não faz ilusão de monstro na mesma luta.', rot: ['🎭', 'fazer a cópia'], acao: { t: 'ilusao' }, so: k => k.tipo !== 'monstro' });
}
// ===== Serenata do Bardo =====
function motivoSerenata() {
  const c = E.combate, m = meu(), p = E.jog[m]; if (!c || c.quem !== m) return 'só na sua luta';
  if (!p.mao.length) return 'você não tem carta na mão para descartar';
  const alvo = E.jog.findIndex((q, i) => !R.emCombate(E, i)); return alvo < 0 ? 'todo mundo já está na luta' : testar({ t: 'serenata', id: p.mao[0].id, alvo });
}
// id: carta já escolhida para descartar
function telaSerenata(id) {
  const c = E.combate, nao = motivoSerenata(), falta = c ? R.forcaMonstros(E) - R.forcaHerois(E) : 0;
  const L = nao ? [] : E.jog.map((q, i) => i).filter(i => !R.emCombate(E, i)), x = id && E.jog[meu()].mao.find(k => k.id === id);
  const mM = i => R.comAjudante(E, i, () => R.forcaMonstros(E)) - R.forcaMonstros(E);
  const rot = i => `🎵 ${esc(E.jog[i].nome)} <small>(+${R.forcaJog(E, i)} de força${mM(i) > 0 ? `, monstro +${mM(i)}` : ''}${falta >= 0 && R.comAjudante(E, i, () => R.saldo(E)) > 0 ? ', vira a luta' : ''})</small>`;
  abrir(`<h3>🎵 Encantar qual jogador?</h3>${nao ? `<p class="motivo">Agora não dá: ${esc(nao)}.</p>` : ''}<p class="sub">Você descarta ${x ? `<b>${esc(x.nome)}</b>` : '1 carta à sua escolha'} e rola o dado: com <b>3 ou mais</b>, o jogador é obrigado a ajudar de graça. Se falhar, dá para tentar de novo com outra carta.</p>
  <div class="op col">${L.map(i => x ? botao(rot(i), { t: 'serenata', id, alvo: i }, 'pri') : `<button class="pri" onclick="cartaSerenata(${i})">${rot(i)}</button>`).join('')}<button onclick="fechar()">${nao ? 'Fechar' : 'Cancelar'}</button></div>`);
}
function cartaSerenata(i) {
  telaDescarte({ tit: `🎵 Serenata para ${esc(E.jog[i].nome)}`, sub: 'Depois role o dado: <b>3 ou mais</b> obriga a ajudar de graça.', rot: ['🎲', 'cantar'], acao: { t: 'serenata', alvo: i }, volta: 'telaSerenata()' });
}
// ===== Ressurreição do Clérigo: a porta vem do topo do descarte =====
function telaRessus() {
  const x = E.descPorta[E.descPorta.length - 1], p = E.jog[meu()], nao = !x ? 'o descarte de portas está vazio' : !p.mao.length ? 'você não tem carta na mão para descartar' : '';
  if (nao) return abrir(`<h3>✨ Ressuscitar do descarte</h3><p class="motivo">Agora não dá: ${nao}.</p><p class="sub">Em vez de abrir uma porta nova, o Clérigo pode trazer a carta do topo do descarte, descartando 1 carta da mão.</p><div class="op"><button onclick="fechar()">Fechar</button></div>`);
  telaDescarte({ tit: `✨ Ressuscitar ${esc(x.nome)}`, topo: `<div class="ressT">${cartaHTML(x, 'p clic', `onclick="verCartaId('${x.id}')"`)}<p class="sub">Ela vale como a porta que você abriu: ${x.tipo === 'monstro' ? 'você <b>luta</b> contra ela' : x.tipo === 'maldicao' ? 'a maldição <b>pega em você</b>' : x.tipo === 'masmorra' ? 'todo mundo vai para lá' : 'ela vai para a sua mão'}.</p></div>`, sub: '', rot: ['✨', 'ressuscitar'], acao: { t: 'porta', ress: true, carta: x.id } });
}
// "eu escolho primeiro": fica lembrado, para não desmarcar quando a tela muda
let querEsc = false;
function marcarEsc(v) { querEsc = v; document.querySelectorAll('.chk.esc input').forEach(x => { x.checked = v; }); }
// só faz diferença quando sobra tesouro para os dois
function chkEscolho(pede, t) {
  if (pede < t) return `<label class="chk esc" data-k="esc" title="Na vitória, você vê todos os tesouros e pega os seus antes"><input type="checkbox" ${querEsc ? 'checked' : ''} onchange="marcarEsc(this.checked)"> eu escolho primeiro</label>`;
  return t ? `<small class="escNao" data-k="escNao">${t === 1 ? 'só tem 1 tesouro' : 'você leva todos'}</small>` : '';
}
function ofertar(pede) { executar({ t: 'ajuda', pede, escolhe: pede > 0 && pede < R.tesourosCombate(E) && querEsc }); }
function telaOferta() {
  const c = E.combate; if (!c) return; const t = R.tesourosCombate(E), dr = R.temRa(E.jog[meu()], 'draconato') && R.precoDragao(E);
  const tit = `<h3>🤝 Ajudar ${esc(E.jog[c.quem].nome)}</h3>`, esco = `<div class="ofEsc">${chkEscolho(dr === false ? 1 : dr, t)}</div>`;
  if (dr !== false) return abrir(`${tit}<p class="sub">Draconato não trabalha de graça: você cobra metade dos tesouros mais 1.</p>${esco}<div class="op"><button class="pri" onclick="ofertar(${dr})">Ajudar por ${dr} 💰</button><button onclick="fechar()">Cancelar</button></div>`);
  abrir(`${tit}<p class="sub">Quantos tesouros você pede se vencerem?</p>${esco}<div class="op">${Array.from({ length: t + 1 }, (_, n) => `<button class="${n ? '' : 'pri'}" onclick="ofertar(${n})">${n ? n + ' 💰' : 'De graça'}</button>`).join('')}</div><div class="op"><button onclick="fechar()">Cancelar</button></div>`);
}
// que dado quem corre precisa contra o monstro
function dadoPrecisa(j, x) { const n = 5 - R.bonusFuga(E, j, x); return n > 6 ? 'sem chance no dado' : n <= 1 ? 'qualquer dado' : n >= 6 ? 'dado 6' : `dado ${n}+`; }
// com mais de um monstro, quem luta escolhe de qual corre primeiro
function clicarFugir() {
  const m = meu(), c = E.combate; if (!c) return;
  if (c.monstros.length < 2) return executar({ t: 'fugir' });
  abrir(`<h3>🏃 Fugir de qual monstro primeiro?</h3><p class="sub">Você rola um dado para cada monstro, na ordem que quiser. Se um dado falhar, você escolhe se usa uma carta de fuga antes de sofrer a coisa ruim.</p>
  <div class="grade">${c.monstros.map(x => `<div class="itemSlot" onclick='executar({t:"fugir",mid:"${x.carta.id}"})'>${cartaHTML(x.carta, 'clic')}<small>${dadoPrecisa(m, x)}</small></div>`).join('')}</div>
  <div class="op"><button onclick="fechar()">Cancelar</button></div>`);
  $('caixa').classList.add('larga');
}
// barra da fuga: quem corre escolhe o monstro e, se o dado falhar, o que usar
function htmlFuga(m) {
  const c = E.combate, r = R.quemCorre(c), p = E.jog[r], eu_ = r === m, resta = R.faltaFugir(c), s = R.saidasFuga(E, r);
  if (s) {
    const mon = s.m.carta;
    if (!eu_) return `<span class="tag">🎲 O dado de ${esc(p.nome)} falhou contra ${esc(mon.nome)}. Esperando a decisão…</span>`;
    let b = s.cartas.map(k => botao(k.slot === 'capanga' ? `${mini(k)} Deixar ${esc(k.nome)} no lugar` : `${mini(k)} Usar ${esc(k.nome)}`, { t: 'fugaUsa', id: k.id }, 'pri')).join('');
    if (s.halfling) b += '<button onclick="fugaHalfling()">🦶 Descartar 1 carta e rolar de novo</button>';
    return `<div class="oferta destaque fugaP"><span>🎲 <b>O dado falhou contra ${esc(mon.nome)}!</b> Se não escapar: ${esc(mon.txt)}${s.voo ? `<br><small>🔮 Feiticeiro: descarte ${s.voo} ${s.voo > 1 ? 'cartas' : 'carta'} da mão para voar e escapar (toque numa carta da mão).</small>` : ''}</span>
      ${b}${botao('😵 Não usar nada', { t: 'fugaAceita' }, 'perigo')}</div>`;
  }
  if (!resta.length) return '';
  if (!eu_) return `<span class="tag">🏃 ${esc(p.nome)} está fugindo: falta ${resta.map(x => esc(x.carta.nome)).join(' e ')}.</span>`;
  return `<span class="tag pergunta">🏃 ${resta.length > 1 ? 'Correr de qual monstro agora?' : 'Falta escapar de ' + esc(resta[0].carta.nome) + '.'}</span>` + resta.map(x => `<button class="perigo grande" onclick='executar({t:"fugir",mid:"${x.carta.id}"})'>🎲 ${esc(x.carta.nome)} <small>(${dadoPrecisa(m, x)})</small></button>`).join('');
}
function fugaHalfling() {
  const p = E.jog[meu()];
  abrir(`<h3>🦶 Fuga de Halfling</h3><p class="sub">Uma vez por luta: descarte uma carta e role o dado de novo. Qual carta?</p>
  <div class="grade">${p.mao.map(k => cartaHTML(k, 'p clic', `onclick='executar({t:"fugaUsa",halfling:true,id:"${k.id}"})'`)).join('')}</div>
  <div class="op"><button onclick="fechar()">Cancelar</button></div>`);
}
// cartas que servem para mexer na luta de outra pessoa
function serveNaLuta(p, k) {
  if (k.tipo === 'reforco' || k.tipo === 'maldicao') return true;
  if (k.tipo === 'errante') return p.mao.some(x => x.tipo === 'monstro');
  if (k.tipo === 'uso') return (!k.ef && k.bonus > 0) || ['lampada', 'polimorfo', 'amizade'].includes(k.ef);
  return false;
}
function telaAtrapalhar() {
  const m = meu(), p = E.jog[m], c = E.combate; if (!c) return;
  const ladino = R.temCl(p, 'ladino') && R.alvosPunhal(E, m).length > 0;
  const cartas = p.mao.filter(k => serveNaLuta(p, k));
  abrir(`<h3>😈 Atrapalhar ${esc(E.jog[c.quem].nome)}</h3><p class="sub">Toque numa carta para jogar. Arrastar a carta até o monstro também funciona.</p>
  <div class="grade">${cartas.map(k => cartaHTML(k, 'p clic', `onclick="menuMao('${k.id}')"`)).join('') || (ladino || extrasAtrapalhar(m, p, c) ? '' : '<p class="tag">Nenhuma carta sua serve agora.</p>')}</div>
  ${ladino && p.mao.length ? `<p class="sub">Ladrão: descarte 1 carta à sua escolha para dar −2 (uma vez em cada um que luta).</p><div class="op">${R.alvosPunhal(E, m).map(v => `<button class="perigo" onclick="telaPunhal(${v})">🗡️ Punhalada em ${esc(E.jog[v].nome)}</button>`).join('')}</div>` : ''}
  ${extrasAtrapalhar(m, p, c)}
  <div class="op"><button onclick="executar({t:'ok'})">Deixar passar</button><button onclick="fechar()">Voltar</button></div>`);
}
function extrasAtrapalhar(m, p, c) {
  const lutam = R.participantes(c); let h = '';
  const rn = p.mao.find(k => k.ef === 'roubaNivel');
  if (rn && !R.naoSobe(E, m, '')) h += `<p class="sub">${esc(rn.nome)}: tire 1 nível de quem luta.</p><div class="op">${lutam.filter(i => E.jog[i].nivel > 1 && !R.aliados(E, m, i)).map(i => botao(`🫴 Tirar de ${esc(E.jog[i].nome)} (${E.jog[i].nivel})`, { t: 'jogar', id: rn.id, alvo: i }, 'perigo')).join('')}</div>`;
  if (R.temCl(p, 'ladino') && p.mao.length) {
    const its = lutam.filter(i => !R.aliados(E, m, i)).flatMap(i => E.jog[i].equip.filter(k => !k.grande && k.bonus).map(k => [i, k]));
    if (its.length) h += `<p class="sub">Ladrão: descarte 1 carta à sua escolha e role 4+ para roubar um item de quem luta (se falhar, perde 1 nível).</p><div class="op">${its.map(([i, k]) => `<button onclick="telaRoubo('${k.id}',${i})">${mini(k)} ${esc(k.nome)} (+${k.bonus}) de ${esc(E.jog[i].nome)}</button>`).join('')}</div>`;
  }
  return h;
}
// poder que gasta uma carta: a pessoa escolhe qual (o = { tit, sub, rot, acao, volta })
let descO = null;
function telaDescarte(o, lixo) {
  if (o) descO = o;
  const p = E.jog[meu()], L = p.mao.find(k => k.id === lixo), caixa = $('caixa'), rola = !o ? caixa.scrollTop : 0, d = descO;
  abrir(`<h3>${d.tit}</h3>${d.topo || ''}<p class="sub">Escolha a carta da sua mão que você vai <b>descartar</b>. ${d.sub}</p>
  <div class="grade">${maoOrdenada(p).filter(d.so || Boolean).map(x => `<div class="itemSlot ${x.id === lixo ? 'sel' : ''}" onclick="telaDescarte(null,'${x.id}')">${cartaHTML(x, 'p clic')}<small>${x.id === lixo ? 'vai descartar' : 'na mão'}</small></div>`).join('') || '<p class="tag">Você não tem cartas na mão.</p>'}</div>
  <div class="op">${botao(L ? `${d.rot[0]} Descartar ${esc(L.nome)} e ${d.rot[1]}` : `${d.rot[0]} Escolha uma carta`, { ...d.acao, id: lixo }, 'perigo' + (L ? '' : ' x'))}${d.volta ? `<button onclick="${d.volta}">← Voltar</button>` : ''}<button onclick="fechar()">Cancelar</button></div>`);
  const x = caixa.querySelector('button.x'); if (x) { x.disabled = true; x.classList.remove('x'); }
  caixa.classList.add('larga'); caixa.scrollTop = rola;
}
function telaPunhal(v) {
  telaDescarte({ tit: `🗡️ Punhalada ${v == null ? 'no monstro' : 'em ' + esc(E.jog[v].nome)}`, sub: 'A punhalada tira 2 de força.', rot: ['🗡️', 'apunhalar'], acao: v == null ? { t: 'punhalada' } : { t: 'punhalada', alvo: v } });
}

// ===== Perda com escolha: a pessoa decide o que vai embora =====
let perdaSel = [], perdaK = '', perdaTxt = '', perdaEspia = false;
function desenharPerda() {
  let el = $('perdaG'); const P = E && !E.fim && ((E.perdas || [])[0] || E.ressus || E.labir), pv = P && V && ((V.perdas || [])[0] || V.ressus || V.labir);
  // só entra depois que a cena da maldição ou do castigo termina
  const pronto = P && pv && pv.n0 === P.n0 && Date.now() >= cenaAte && Date.now() >= rolandoAte && !document.querySelector('.malG');
  if (!pronto) { if (el) el.classList.remove('on'); if (!P) perdaK = ''; return; }
  if (!el) { el = document.createElement('div'); el.id = 'perdaG'; document.body.appendChild(el); void el.offsetWidth; }
  // lendo uma carta: a escolha espera, e o botão piscando avisa
  if (P.j === meu() && lendo() === 2 && [P.n0, P.j, P.q, (E.perdas || []).length].join() !== perdaK) return el.classList.remove('on');
  const m = meu(), eu_ = P.j === m, p = E.jog[P.j], ress = P === E.ressus, lab = P === E.labir, L = ress || lab ? p.mao : R.opcoesPerda(p, P.q), k = [P.n0, P.j, P.q, (E.perdas || []).length].join();
  if (k !== perdaK) { perdaK = k; perdaSel = []; ressN = 0; perdaEspia = false; if (eu_) som('alerta', 'vez'); }
  perdaSel = perdaSel.filter(id => L.some(x => x.id === id));
  const oq = P.q === 'classe' ? 'a classe que vai perder' : P.q === 'raca' ? 'a raça que vai perder' : 'o item que vai perder';
  const dica = { melhor: 'Estes itens empatam como o seu melhor.', imposto: 'Estes itens empatam no maior valor.', pequeno: 'Só vale item pequeno.', maior: 'Só vale item grande.' }[P.q] || '';
  const h = !eu_ ? `<div class="pdEsp">⏳ <b>${esc(p.nome)}</b> ${lab ? `espiou a porta (${esc(P.c.nome)}) e decide se fica com ela` : ress ? 'está decidindo se ressuscita tesouros' : 'está escolhendo o que vai perder'}…</div>`
    : perdaEspia ? '<button class="pri grande pdVolta" onclick="espiarPerda()">🎴 Voltar e escolher</button>'
    : ress ? htmlRessus(p)
    : lab ? htmlLabir(p, P.c)
    : `<div class="pdC"><h3>${P.por ? esc(P.por) + ': ' : ''}escolha ${oq}</h3>${dica ? `<p class="sub">${dica}</p>` : ''}
      <div class="grade">${L.map(x => { const s = perdaSel.includes(x.id); return `<div class="itemSlot ${s ? 'sel' : ''}" onclick="marcarPerda('${x.id}')">${cartaHTML(x, 'clic')}<div class="pdL"><small>${s ? '🗑️ vai embora' : 'fica'}</small><button class="mini" onclick="event.stopPropagation();verCartaId('${x.id}')">🔍 Ler</button></div></div>`; }).join('')}</div>
      <div class="op"><button class="perigo grande" ${perdaSel.length === P.n ? '' : 'disabled'} onclick='executar({t:"perder",ids:${JSON.stringify(perdaSel)}})'>🗑️ Perder (${perdaSel.length}/${P.n})</button><button onclick="espiarPerda()">👀 Ver a mesa</button></div></div>`;
  if (h !== perdaTxt) {
    const g = el.querySelector('.pdC'), rola = g ? g.scrollTop : 0;
    perdaTxt = h; el.innerHTML = ic(h); const n = el.querySelector('.pdC'); if (n) n.scrollTop = rola;
  }
  el.classList.toggle('eu', eu_ && !perdaEspia); el.classList.add('on');
}
function espiarPerda() { perdaEspia = !perdaEspia; desenharPerda(); }
// Clérigo que venceu com ajudante: troca cartas da mão por tesouros do topo do descarte
let ressN = 0;
function htmlRessus(p) {
  const L = [...E.descTes].reverse().slice(0, R.maxRessus(E)), t = R.tesourosCombate(E), n = Math.min(ressN, L.length), ok = perdaSel.length === n;
  const slot = (x, s, f, a, b) => `<div class="itemSlot ${s ? 'sel' : ''}" onclick="${f}">${cartaHTML(x, 'p clic')}<div class="pdL"><small>${s ? a : b}</small><button class="mini" onclick="event.stopPropagation();verCartaId('${x.id}')">🔍 Ler</button></div></div>`;
  return `<div class="pdC ress"><h3>✨ Ressuscitar tesouros?</h3><p class="sub">Você ganhou <b>${t} ${t > 1 ? 'tesouros' : 'tesouro'}</b>. Toque nos do topo do descarte que quer trazer no lugar dos do monte: cada um custa 1 carta da mão. Para pegar um de baixo, leve também os de cima.</p>
    <div class="grade">${L.map((x, i) => slot(x, i < n, `marcarRessus(${i + 1})`, '✨ vem', 'fica')).join('')}</div>
    ${n ? `<h4>Escolha ${n} ${n > 1 ? 'cartas' : 'carta'} da mão para descartar (${perdaSel.length}/${n})</h4><div class="grade">${maoOrdenada(p).map(x => slot(x, perdaSel.includes(x.id), `marcarPerda('${x.id}')`, '🗑️ vai embora', 'fica')).join('')}</div>` : ''}
    <div class="op"><button class="pri grande" ${ok ? '' : 'disabled'} onclick='executar({t:"ressuscitar",n:${n},ids:${JSON.stringify(perdaSel)}})'>${n ? `✨ Ressuscitar ${n}` : '🎁 Pegar tudo do monte'}</button><button onclick="espiarPerda()">👀 Ver a mesa</button></div></div>`;
}
// Minotauro: fica com a porta que espiou ou descarta 1 carta e abre outra
function htmlLabir(p, x) {
  const o = x.tipo === 'monstro' ? 'Se ficar, você <b>luta</b> contra ele.' : x.tipo === 'maldicao' ? 'Se ficar, a maldição <b>pega em você</b>.' : x.tipo === 'masmorra' ? 'Se ficar, todo mundo vai para lá.' : 'Se ficar, a carta é sua.';
  return `<div class="pdC ress lab"><h3>🐂 Atrás da porta: ${esc(x.nome)}</h3><p class="sub">${o} Ou descarte 1 carta da mão: esta porta vai para o fundo do baralho e você abre outra, sem poder trocar de novo.</p>
    <div class="labP">${cartaHTML(x, 'clic', `onclick="verCartaId('${x.id}')"`)}<button class="pri grande" onclick="executar({t:'labirinto'})">🚪 Ficar com esta</button></div>
    <h4>Trocar: escolha 1 carta para descartar</h4><div class="grade">${maoOrdenada(p).map(k => { const s = perdaSel.includes(k.id); return `<div class="itemSlot ${s ? 'sel' : ''}" onclick="marcarPerda('${k.id}')">${cartaHTML(k, 'p clic')}<div class="pdL"><small>${s ? '🗑️ vai embora' : 'fica'}</small><button class="mini" onclick="event.stopPropagation();verCartaId('${k.id}')">🔍 Ler</button></div></div>`; }).join('')}</div>
    <div class="op"><button class="perigo grande" ${perdaSel.length ? '' : 'disabled'} onclick='executar({t:"labirinto",id:${JSON.stringify(perdaSel[0] || '')}})'>🐂 Trocar de porta</button><button onclick="espiarPerda()">👀 Ver a mesa</button></div></div>`;
}
function marcarRessus(n) { ressN = ressN === n ? n - 1 : n; perdaSel = perdaSel.slice(0, ressN); desenharPerda(); }
function marcarPerda(id) {
  const P = (E.perdas || [])[0] || (E.ressus && { n: ressN }) || E.labir; if (!P) return;
  if (perdaSel.includes(id)) perdaSel = perdaSel.filter(x => x !== id);
  else { perdaSel.push(id); if (perdaSel.length > P.n) perdaSel.shift(); }
  desenharPerda();
}
setInterval(desenharPerda, 200);
function tempoTxt(ms) { const s = Math.ceil(ms / 1000); return s >= 60 ? Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : String(s); }
function desenharRelogio() {
  const S = V || E, c = S && S.combate; if (!c) return;
  const vc = $('vcont'), va = E && E.combate && E.combate.inicio === c.inicio ? E.combate.votoAte : c.votoAte;
  if (vc && va) { const s = tempoTxt(Math.max(0, va - horaJogo())); if (vc.textContent !== s) vc.textContent = s; }
  if (!c.janela) return;
  // o anfitrião pode ter esticado o prazo depois da foto
  const real = E && E.combate && E.combate.janela, ate = real && E.combate.inicio === c.inicio ? real.ate : c.janela.ate;
  const fl = Math.max(0, ate - horaJogo()), el = $('relogio'), n = $('ucont'), k = c.inicio + ':' + c.janela.ate;
  if (desenharRelogio.k !== k) { desenharRelogio.k = k; desenharRelogio.max = 9000; }
  desenharRelogio.max = Math.max(desenharRelogio.max, fl);
  if (el) el.style.width = (100 * fl / desenharRelogio.max).toFixed(1) + '%';
  if (n) { const s = tempoTxt(fl); if (n.textContent !== s) n.textContent = s; n.classList.toggle('fim', fl < 10000); }
}

// ===== Minha área =====
const podeVender = m => m >= 0 && !!E && !E.fim && !E.partilha && !R.fugindo(E, m) && !R.naoSobe(E, m, '');
const podeTrocar = m => m >= 0 && !!E && !E.fim && !E.partilha && !R.fugindo(E, m);
function desenharEu(m) {
  const p = E.jog[m], minhaVez = E.vez === m && !E.fim;
  if (desfaz && (E.fim || R.emCombate(E, m))) esconderDesfazer();
  $('eu').classList.toggle('vez', minhaVez); $('eu').classList.toggle('mira', naMira(m));
  if (!Movel.on) $('euFicha').dataset.solta = 'jog:' + m;
  let ac = '';
  if (p.parado && !E.fim) ac += `<span class="tag">🤖 Você ficou parado e um bot está jogando por você.</span><button class="pri" onclick="voltarAJogar()">Voltar a jogar</button>`;
  else if (minhaVez && !E.combate && !E.partilha) { // com tesouros a dividir, nada disto vale
    if (E.fase === 'inicio') ac += `<button class="pri bPorta" onclick="executar({t:'porta'})">🚪 Abrir<span class="longo"> a porta</span></button>` + (R.temCl(E.jog[m], 'clerigo') ? `<button class="bRessus ${E.descPorta.length && E.jog[m].mao.length ? '' : 'apagado'}" onclick="telaRessus()">✨ Ressuscitar<span class="longo"> do descarte</span></button>` : '') + (coop() && R.chefeLivre(E) && !E.chefeJa ? '<button class="pri bChefeA" onclick="abrirChefe()">👑 Chefão</button>' : '');
    if (E.fase === 'porta2') ac += `<button class="pri" onclick="executar({t:'saquear'})">🔍 Saquear a sala</button>`;
    if (E.fase === 'depois') ac += `<button class="pri" onclick="executar({t:'fimTurno'})">✔ Encerrar turno</button>`;
  }
  // vender vale a qualquer hora; fora da minha vez o botão só aparece se já dá 1 nível
  if (!p.parado && podeVender(m) && (minhaVez && !E.combate && E.fase !== 'caridade' || R.totalVenda(p, [...p.mao, ...p.equip].filter(k => k.valor > 0)) >= 1000)) ac += `<button id="bVender" data-solta="vender" onclick="telaVenda()">💰 Vender</button>`;
  const minhas = [...p.classes.map(k => ['classe', k]), ...p.racas.map(k => ['raca', k])];
  if (Movel.on) { $('euFicha').removeAttribute('data-solta'); set($('euFicha'), Movel.eu(m, ac)); set($('euEquip'), Movel.equip(p)); }
  else set($('euFicha'), `<div class="fic-top">${avatarHTML(p, 'g')}<div class="nvg grande" data-nv="${m}">${p.nivel}<small>nível</small></div>
    <div class="fic-nome"><b class="${Apoio.cl(p)}">${esc(p.nome)}${Apoio.selo(p)}</b>${timeHTML(m)}<div class="forca" title="${esc(contaForca(m))}">💪 ${R.forcaJog(E, m)} <small>· fuga ${R.bonusFuga(E, m) < 0 ? '−' : '+'}${Math.abs(R.bonusFuga(E, m))}</small></div></div></div>
    <div class="conta" title="Como sua força é calculada">${esc(contaForca(m))}</div>
    <div class="op-id">${duplaHTML(p)}${minhas.map(([q, k]) => `<span class="clic" onclick="menuIdentidade('${q}','${k.id}')">${mini(k)} ${esc(k.nome)}</span>`).join('') || (p.super || p.mestico ? '' : '<span class="vazio">sem classe nem raça</span>')}${marcasHTML(p)}</div>
    <div class="acoes" id="acoes">${ac}${podeTrocar(m) ? '<button class="bTroca" onclick="escolherTroca()" title="Trocar ou dar itens para outro jogador">🔄 Trocar</button>' : ''}${botoesTroca(m)}</div><div class="trocasV">${htmlTrocas(m)}</div>`);
  if (!Movel.on) set($('euEquip'), htmlBoneco(p));
  const lim = R.limiteMao(p);
  set($('maoRot'), `<b>Mão ${p.mao.length}/${lim}</b>${p.mao.length > lim ? ' <span class="mal">cartas demais</span>' : ''} <span class="dicaMao">arraste até onde quer jogar</span>`);
  set($('leque'), htmlLeque(m, p));
  if (Movel.on) Movel.refazer();
}
// acessórios, itens com Jeitinho e armas além das duas mãos
const extrasDe = p => { const maos = p.equip.filter(k => k.slot === 'mao' && !k.jeitinho); return [...p.equip.filter(k => !k.slot || k.jeitinho), ...maos.slice(maos[0] && maos[0].maos === 2 ? 1 : 2)]; };
function htmlBoneco(p) {
  const slot = (cl, rot, k) => `<div class="slot ${cl} ${k ? 'cheio' : ''}">${k ? cartaHTML(k, 'mini clic ' + (R.reqOk(p, k) ? '' : 'inativo'), `onclick="menuEquip('${k.id}')"`) : `<span>${rot}</span>`}</div>`;
  // item com Jeitinho não ocupa lugar: vai para os extras
  const eq = p.equip.filter(k => !k.jeitinho), ach = s => eq.find(k => k.slot === s), maos = eq.filter(k => k.slot === 'mao'), ext = extrasDe(p);
  const m1 = maos[0], duas = m1 && m1.maos === 2, m2 = duas ? null : maos[1];
  // sobra sempre um lugar vazio: no PC, com 2 ou mais, os acessórios viram uma pilha
  const pil = !Movel.on && ext.length > 1 ? ext.splice(0) : [], gr = eq.filter(k => k.grande).length, anao = R.temRa(p, 'anao');
  const exc = k => cartaHTML(k, 'mini clic ' + (R.reqOk(p, k) ? '' : 'inativo'), `onclick="menuEquip('${k.id}')"`);
  return `<div class="boneco">${Apoio.moldura(p)}<div class="palcoH" onclick="${Movel.on ? 'verSkin' : 'verJogador'}(${E.jog.indexOf(p)})" title="Ver seu personagem">${figHTML(p, E.jog.indexOf(p))}<span class="lupaH">🔍</span></div>${slot('s-cab', 'cabeça', ach('cabeca'))}${slot('s-m1', 'mão', m1)}${slot('s-arm', 'armadura', ach('armadura'))}
    ${duas ? '<div class="slot s-m2 duas"><span>duas mãos</span></div>' : slot('s-m2', 'mão', m2)}${slot('s-pes', 'pés', ach('pes'))}${slot('s-mon', 'montaria', ach('montaria'))}${slot('s-cap', 'capanga', ach('capanga'))}
    <div class="extras">${ext.map(k => `<div class="slot cheio">${exc(k)}</div>`).join('')}${pil.length ? `<div class="slot cheio pilhaE n${Math.min(3, pil.length)}" onclick="telaExtras()" title="Ver todos os acessórios">${pil.slice(-3).map(k => cartaHTML(k, 'mini clic ' + (R.reqOk(p, k) ? '' : 'inativo'))).join('')}<b class="maisE">×${pil.length}</b></div>` : ''}<div class="slot livreE"><span>acessórios<i>sem limite</i></span></div></div>
    <small class="rotEq ${gr && !anao ? 'cheia' : ''}" title="${anao ? 'Anão usa quantos itens grandes quiser' : 'Só 1 item grande por vez'}">Item grande <b>${anao ? gr + ' · sem limite' : gr + '/1'}</b></small></div>`;
}
// leque: posições calculadas pela largura da área
// a mão fica sempre em ordem: por tipo e depois por nome
const ORDEM_TIPO = { item: 0, uso: 1, nivel: 2, classe: 3, raca: 4, especial: 5, masmorra: 5.5, monstro: 6, errante: 7, reforco: 8, maldicao: 9 };
const maoOrdenada = p => [...p.mao].sort((a, b) => (ORDEM_TIPO[a.tipo] ?? 9) - (ORDEM_TIPO[b.tipo] ?? 9) || a.nome.localeCompare(b.nome));
function htmlLeque(m, p) {
  const n = p.mao.length; if (!n) return '<div class="vazio maoVazia">Mão vazia</div>';
  const box = $('leque'), W = (box && box.clientWidth) || 600, w = cartaLarg();
  // giro total limitado e folga nas pontas para nenhuma carta sair da tela
  const mo = (n - 1) / 2, ang = n > 1 ? Math.min(5, 14 / mo) : 0, folga = 10 + 1.82 * w * Math.sin(mo * ang * Math.PI / 180) * .9;
  const passo = n > 1 ? Math.max(0, Math.min(w * 1.02, (W - w - 2 * folga) / (n - 1))) : 0;
  return maoOrdenada(p).map((k, i) => {
    const o = i - mo, y = mo ? -6 * (1 - (o * o) / (mo * mo)) : 0;
    return cartaHTML(k, 'p ' + (Movel.on ? Movel.classeMao(m, k) : destaque(m, p, k) ? 'brilha' : ''), 'tabindex="0"', `--x:${(o * passo).toFixed(1)}px;--y:${y.toFixed(1)}px;--r:${(o * ang).toFixed(2)}deg;z-index:${i + 1}`);
  }).join('');
}
function cartaLarg() { return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cw')) || 118; }
function arrumarLeque() { if (V && E && E !== V) return comV(arrumarLeque); if (E && meu() >= 0) { $('leque')._h = null; set($('leque'), htmlLeque(meu(), E.jog[meu()])); } }
// cartas que dá para usar agora ganham brilho
function destaque(m, p, k) {
  const c = E.combate, minha = E.vez === m;
  if (E.fase === 'caridade' && minha) return true;
  if (k.tipo === 'item') return !R.podeEquipar(p, k) && !R.fugindo(E, m);
  if (k.tipo === 'classe' || k.tipo === 'raca') return !R.fugindo(E, m) && (k.tipo === 'classe' ? !R.temCl(p, k.cl) : !R.temRa(p, k.ra));
  if (k.tipo === 'nivel') return !R.naoSobe(E, m, '');
  if (k.tipo === 'monstro') return minha && E.fase === 'porta2';
  if (k.tipo === 'masmorra') return minha && !c && E.fase !== 'caridade' && !E.partilha;
  if (k.ef === 'dado' || k.ef === 'fumaca') return !!(c && R.saidasFuga(E, m));
  if (k.ef === 'super' || k.ef === 'mestico') return !R.fugindo(E, m) && !p[k.ef];
  if (c && c.fuga) return ['amizade', 'lampada', 'polimorfo'].includes(k.ef);
  if (c && ['reforco', 'errante'].includes(k.tipo)) return true;
  if (c && k.tipo === 'uso' && !['anel', 'dado', 'bau', 'roubaNivel'].includes(k.ef)) return true;
  return false;
}

// ===== Registro =====
function classeLog(t) {
  if (/venceu a Masmorrada|🏆/.test(t)) return ['vit', '🏆'];
  if (/^☠️/.test(t)) return ['morte', '💀'];
  if (/^💔|^🏳️/.test(t)) return ['ruim', '💥'];
  if (/^👹/u.test(t)) return ['mal', '👹'];
  if (/^😈|^🚪 A Masmorra|A Masmorra jogou/.test(t)) return ['mal', '🔮'];
  if (/^👑|^📜/.test(t)) return ['vit', '🏆'];
  if (/^😴/.test(t)) return ['bom', '💨'];
  if (/morreu|💀/.test(t)) return ['morte', '💀'];
  if (/derrot|encantou/.test(t)) return ['bom', '⚔️'];
  if (/^💨|^🫡|voou e escapou/.test(t)) return ['bom', '💨'];
  if (/^(🧺|😡 .+ sangue nos olhos)/u.test(t)) return ['bom', '🧺'];
  if (/🎲/.test(t)) return [/escapou!|roubou|virou 6/.test(t) ? 'bom' : 'ruim', '🎲'];
  if (/maldição|jogou .* em /.test(t)) return ['mal', '🔮'];
  if (/perdeu|descartou a mão|ao acaso|esqueceu|deixou de ser|não escapou|trocou de sexo|galinha|virou/.test(t)) return ['ruim', '💥'];
  if (/subiu|sobe |ganhou .*níve/.test(t)) return ['nivel', '⬆️'];
  if (/vendeu|💰/.test(t)) return ['ouro', '💰'];
  if (/🤝|ajuda|proposta/.test(t)) return ['ajuda', '🤝'];
  if (/🚪|🗺|porta|encrenca/.test(t)) return ['porta', '🚪'];
  if (/^Vez de/.test(t)) return ['vez', '▶'];
  return ['', '•'];
}
function desenharLog() {
  const h = E.log.slice(-60).map(t => {
    const [cl, ic] = classeLog(t), temIc = /^\p{Extended_Pictographic}/u.test(t);
    return `<div class="l-${cl || 'n'}">${temIc ? '' : `<i>${ic}</i>`}${esc(t)}</div>`;
  }).join('');
  if (set($('logL'), h)) $('logL').scrollTop = $('logL').scrollHeight;
}
function alternarLog() {
  const ab = !document.body.classList.contains('log-aberto');
  document.body.classList.toggle('log-aberto', ab);
  document.body.classList.toggle('log-fechado', !ab);
  try { localStorage.setItem('masmorrada.log', ab ? '1' : '0'); } catch (e) { /* sem armazenamento */ }
  if (ab) { const l = $('logL'); l.scrollTop = l.scrollHeight; }
  setTimeout(() => { arrumarLeque(); tutorial(); }, 320);
}

// ===== O que mudou entre um desenho e outro =====
function foto(m) {
  const c = E.combate;
  return {
    n: E.n, aberta: E.aberta && E.aberta.n, comb: !!c, inicio: c && c.inicio, mons: c ? c.monstros.map(x => x.carta.id) : [],
    niv: E.jog.map(p => p.nivel), maoN: E.jog.map(p => p.mao.length), equip: E.jog.map(p => p.equip.map(k => k.id)), maos: E.jog.map(p => p.mao.map(k => k.id)),
    minha: m >= 0 ? E.jog[m].mao.map(k => k.id) : [], log: E.log.slice(), vez: E.vez, fim: E.fim, dado: E.dado && E.dado.n,
    ofertas: c ? Object.keys(c.ofertas).join(',') : '', contra: c && c.contras && m >= 0 ? c.contras[m] : null,
    portas: E.portas.length, tes: E.tesouros.length, nJog: E.jog.length, luta: fotoLuta(), trocas: (E.trocas || []).filter(x => x.para === m).map(x => x.id), mostra: E.mostra && E.mostra.n,
  };
}
function linhasNovas(velho, novo) {
  if (!velho.length) return novo.slice(-3);
  const ult = velho[velho.length - 1], pen = velho[velho.length - 2];
  for (let i = novo.length - 1; i >= 0; i--) if (novo[i] === ult && (pen === undefined || i === 0 || novo[i - 1] === pen)) return novo.slice(i + 1);
  return novo.slice(-4);
}
const acharMonId = id => acharCarta(id) || (E.descPorta || []).find(k => k.id === id) || (E.chefe && E.chefe.id === id ? E.chefe : null) || acharCarta(String(id).split('~')[0]);
function eventos(a, m) {
  if (a.nJog !== E.jog.length || E.n < a.n) return null;
  const c = E.combate, ev = { a, linhas: linhasNovas(a.log, E.log), niv: [], maoMais: [], novasMinhas: [] };
  ev.porta = E.aberta && E.aberta.n !== a.aberta ? E.aberta : null;
  // carta mostrada só para uma pessoa: os outros não veem a cena
  ev.mostra = E.mostra && E.mostra.n !== a.mostra && (E.mostra.para == null || E.mostra.para === m || E.mostra.j === m) ? E.mostra : null;
  ev.combateNovo = !!c && (!a.comb || a.inicio !== c.inicio);
  ev.combateFim = a.comb && (!c || a.inicio !== c.inicio);
  ev.venceu = ev.combateFim && ev.linhas.some(l => /derrot|encantou/.test(l));
  ev.monsSairam = c && !ev.combateNovo ? a.mons.filter(id => !c.monstros.some(x => x.carta.id === id)) : [];
  ev.monsEntraram = c && !ev.combateNovo ? c.monstros.filter(x => !a.mons.includes(x.carta.id)).map(x => x.carta.id) : [];
  E.jog.forEach((p, i) => {
    if (p.nivel !== a.niv[i]) ev.niv.push([i, p.nivel - a.niv[i]]);
    const d = p.mao.length - a.maoN[i]; if (d > 0 && i !== m) ev.maoMais.push([i, d]);
  });
  if (m >= 0) { const eq = a.equip[m] || []; ev.novasMinhas = E.jog[m].mao.filter(k => !a.minha.includes(k.id) && !eq.includes(k.id)).map(k => k.id); }
  ev.dado = E.dado && E.dado.n !== a.dado ? E.dado : null;
  ev.vez = E.vez !== a.vez; ev.fim = E.fim && !a.fim;
  ev.ator = acharAtor(ev.linhas.filter(l => !AJUDA_MAL.test(l)));
  // cartas que os outros jogaram (o nome aparece no registro): mostradas grandes
  ev.jogadas = [];
  E.jog.forEach((p, i) => {
    if (i === m) return;
    (a.maos[i] || []).forEach(id => {
      if (p.mao.some(k => k.id === id) || ev.jogadas.length >= 2) return;
      const k = acharCarta(id); if (!k || k.tipo === 'maldicao' || !ev.linhas.some(l => l.includes(k.nome))) return;
      ev.jogadas.push({ i, id, k, para: destinoCarta(id, i, ev.linhas, m) });
    });
  });
  ev.maldicoes = acharMaldicoes(ev.linhas);
  ev.vestiu = []; E.jog.forEach((p, i) => p.equip.forEach(k => { if (!(a.equip[i] || []).includes(k.id) && (a.maos[i] || []).includes(k.id)) ev.vestiu.push([k, i === m]); }));
  ev.lances = acharLances(a, ev);
  // a carta do lance já desce na cena da luta
  ev.jogadas = ev.jogadas.filter(j => !ev.lances.some(x => (x.k && x.k.id === j.id) || x.junto === j.id));
  // cena própria da carta: não repete a carta descendo nem voando
  ev.cenas = acharCenas(a, ev);
  const daCena = id => ev.cenas.some(x => x.k && x.k.id === id);
  ev.jogadas = ev.jogadas.filter(j => !daCena(j.id)); ev.lances = ev.lances.filter(x => !(x.k && daCena(x.k.id)));
  ev.embaralhou = E.portas.length > a.portas + 2 || E.tesouros.length > a.tes + 2;
  if (m >= 0) {
    const nome = E.jog[m].nome, eqPerdeu = (a.equip[m] || []).some(id => !E.jog[m].equip.some(k => k.id === id) && !E.jog[m].mao.some(k => k.id === id));
    const re = new RegExp(`^(\\S+ )?${nome.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} (perdeu|morreu|descartou a mão|descartou \\d+ cartas? ao acaso|esqueceu|deixou de ser|trocou de sexo)`);
    ev.dano = (ev.niv.some(([i, d]) => i === m && d < 0)) || eqPerdeu || ev.linhas.some(l => re.test(l) || l.includes(`cabeça de ${nome}`));
    ev.morri = ev.linhas.some(l => l.includes(`${nome} morreu`));
    ev.maldicao = ev.maldicoes.some(x => x.alvo === m || x.todos);
    ev.anel = ev.linhas.find(l => l.includes('cancelou a maldição') && l.includes(nome));
    if (c && c.quem === m) ev.ofertaNova = Object.keys(c.ofertas).find(k => !a.ofertas.split(',').includes(k));
    ev.contraNova = c && c.contras && c.contras[m] != null && a.contra !== c.contras[m] ? c.contras[m] : null;
    ev.trocaNova = (E.trocas || []).find(x => x.para === m && !(a.trocas || []).includes(x.id));
  }
  return ev;
}
// antes de trocar o HTML: copia os monstros que vão sumir para animar a saída
function antesDeTrocar(ev) {
  const sair = ev.combateFim ? ev.a.mons : ev.monsSairam;
  if (!sair || !sair.length) return;
  // o último a escapar corre para fora da luta e não volta
  if (ev.combateFim && !ev.venceu && !CALMO.matches) for (const l of ev.linhas) if (/^🎲 .+ contra .+: escapou!$/.test(l)) {
    const f = document.querySelector(`#arena .heroi[data-k="her${acharAtor([l])}"]:not(.fora) .fig`); if (!f) continue;
    const r = f.getBoundingClientRect(), g = f.cloneNode(); g.removeAttribute('data-fig'); g.className = 'heroiSai';
    Object.assign(g.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); $('fx').appendChild(g); setTimeout(() => g.remove(), 950);
  }
  sair.forEach((id, k) => {
    const el = document.querySelector(`#arena .mon[data-mid="${id}"] .quadro`); if (!el) return;
    const r = el.getBoundingClientRect(), g = el.cloneNode(true);
    g.classList.add('fantasma-m', ev.venceu ? 'golpeado' : 'sumindo');
    Object.assign(g.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', position: 'fixed', margin: 0, animationDelay: k * 120 + 'ms' });
    g.style.setProperty('--w', r.width + 'px');
    $('fx').appendChild(g);
    if (ev.venceu && !LutaViva.bateu(ev.a.inicio)) { const s = document.createElement('div'); s.className = 'corte'; Object.assign(s.style, { left: r.left + r.width / 2 + 'px', top: r.top + r.height / 2 + 'px' }); $('fx').appendChild(s); setTimeout(() => s.remove(), 900); }
    setTimeout(() => g.remove(), 1400);
  });
}
function depoisDeTrocar(ev, m) {
  const arena = $('arena');
  // porta abrindo e carta voando até a mesa
  if (ev.porta && !ev.cenaPorta) { som('porta'); const q = arena.querySelector('.mon .quadro, .aberta .quadro'); if (q) { voar($('montePorta'), q, { dur: 600, esconder: true }); ev.espera = 650; } }
  else if (ev.porta) ev.espera = cenaPorta(ev.porta.c, { minha: E.vez === m, alvo: () => arena.querySelector('.mon .quadro, .aberta .quadro') });
  else if (ev.combateNovo) {
    const x = E.combate.monstros[0].carta; ev.jogadas = ev.jogadas.filter(j => j.id !== x.id);
    if (ev.cenaLuta) ev.espera = cenaPorta(x, { porta: false, minha: E.combate.quem === m, alvo: () => arena.querySelector('.mon .quadro') });
  }
  if (!E.combate) Provoca.calar(); else if (!ev.quieto && (ev.combateNovo || (ev.porta && ev.porta.c.tipo === 'monstro'))) Provoca.falar((ev.espera || 200) + 250);
  if (ev.espera) palcoAte = cenaAte = Math.max(palcoAte, Date.now() + ev.espera);
  ev.monsEntraram.forEach(id => { const el = arena.querySelector(`.mon[data-mid="${id}"]`); if (el) el.classList.add('surge'); });
  // cartas novas na minha mão
  let k = 0;
  ev.novasMinhas.forEach(id => {
    const alvo = document.querySelector(`#leque [data-cid="${id}"]`); if (!alvo) return;
    const daPorta = ev.porta && ev.porta.c.id === id, card = acharCarta(id);
    const de = daPorta ? arena.querySelector(`[data-cid="${id}"]`) || $('montePorta') : (card && ehTes(card) ? $('monteTes') : $('montePorta'));
    voar(de, alvo, { virar: daPorta ? null : (card && ehTes(card) ? 'tes' : 'porta'), atraso: (daPorta ? (ev.espera || 0) + 150 : 120) + k++ * 140, dur: 620, esconder: true });
  });
  // cartas que outros ganharam: versos voando até o painel
  const tesCaiu = E.tesouros.length < ev.a.tes;
  ev.maoMais.forEach(([i, d]) => {
    const alvo = document.querySelector(`#op${i} .mleque`); if (!alvo) return;
    const de = ev.porta && E.vez === i && !E.combate ? arena.querySelector('.aberta .quadro') || $('montePorta') : tesCaiu ? $('monteTes') : $('montePorta');
    for (let x = 0; x < Math.min(d, 4); x++) voarVerso(de, alvo, tesCaiu ? 'tes' : 'porta', x * 130);
  });
  // níveis
  ev.niv.forEach(([i, d]) => {
    document.querySelectorAll(`[data-nv="${i}"]`).forEach(el => {
      el.classList.remove('sobe', 'desce'); void el.offsetWidth; el.classList.add(d > 0 ? 'sobe' : 'desce');
      const r = el.getBoundingClientRect(); flutuar(r.left + r.width / 2, r.top, (d > 0 ? '+' : '−') + Math.abs(d), d > 0 ? 'ouro' : 'sangue');
    });
  });
  // maldição: uma de cada vez, com tempo para ler
  if (ev.maldicoes.length) {
    let t = (ev.espera || 0) + (ev.jogadas.length ? 900 * fator() : 0);
    for (const x of ev.maldicoes) t += cenaMaldicao(x, t);
    ev.malTotal = t; palcoAte = cenaAte = Math.max(palcoAte, Date.now() + t);
  }
  if (ev.cenas.length) {
    let t = ev.malTotal || ev.espera || 0; for (const x of ev.cenas) t += cenaCarta(x, t);
    ev.cenaTotal = t; palcoAte = cenaAte = Math.max(palcoAte, Date.now() + t);
  }
  if (ev.mostra) {
    const t = ev.cenaTotal || ev.malTotal || ev.espera || 0; ev.cenaTotal = t + cenaMostrar(ev.mostra, t);
    palcoAte = cenaAte = Math.max(palcoAte, Date.now() + ev.cenaTotal);
  }
  for (const l of ev.linhas) {
    let x; if (/ prepara um voo /.test(l)) anunciar('🔮 ' + esc(l.replace(/^\S+ /, '').replace(' (+1 na fuga).', '')), '+1 na fuga', 'bom');
    else if ((x = l.match(/^(.+) nem quis perseguir (.+) \(nível baixo\)\.$/))) anunciar(`👋 ${esc(x[1])} foi embora`, `Não persegue ${esc(x[2])}: nível baixo.`, 'bom');
    // Duplas e Trio: mudou o time na mira dos monstros
    else if (/^👹 Os monstros estão com raiva/.test(l)) { const minha = m >= 0 && E.jog[m].time === E.mira; som('alerta'); anunciar(minha ? '👹 Os monstros estão com raiva de vocês!' : `👹 Os monstros miram ${deTime('a', 'o')} ${nomeTime(E.mira)}`, `${minha ? 'Vocês estão' : 'Está'} na frente: ${deTime('com os dois na luta, o monstro ganha +50%.', '+50% com 2 na luta, +100% com os 3.')}`, minha ? 'ruim' : 'alerta'); pulsarModo(); }
    else if (/^👹 Os monstros se acalmaram/.test(l)) pulsarModo();
    // Todos Juntos: vidas, Fúria, cochilo e Chefão
    else if ((x = l.match(/^💔 (.+): a turma perdeu (\d+) vidas? \((.+)\)\.$/))) { const a = [`💔 −${x[2]} ${x[2] > 1 ? 'vidas' : 'vida'}`, `${esc(x[1])}. ${x[3][0].toUpperCase() + x[3].slice(1)}.`, 'ruim']; setTimeout(() => { if (!E) return; som('ruim'); tremor(); anunciar(...a); pulsarModo(); }, 0); }
    else if ((x = l.match(/^😈 A Fúria da masmorra subiu para (\d+)/))) { anunciar(`😈 Fúria +${x[1]}`, `Todo monstro ganha +${x[1]}.`, 'alerta'); pulsarModo(); }
    else if (/^👑 A turma juntou/.test(l)) { som('alerta'); anunciar('👑 A porta do Chefão abriu!', `Quem está na vez escolhe quando enfrentar ${esc(E.chefe.nome)}.`, 'vit'); pulsarModo(); }
    else if (/^😴 A Masmorra cochilou/.test(l)) { const im = Arte.pintura && Arte.pintura({ nome: 'Cochilo da Masmorra' }); anunciar(`${im ? `<img class="anPint" src="${im}" alt="">` : '😴 '}A Masmorra cochilou`, 'Nada de maldade desta vez.', 'bom'); }
    else if (/^🚪 A Masmorra procurou/.test(l)) anunciar('🚪 Nenhum monstro errante', 'A Masmorra procurou e não achou.', 'bom');
    else if (/^📜 Faltou um carimbo/.test(l)) anunciar('📜 Faltou um carimbo!', `${esc(E.chefe.nome)} volta já na próxima porta.`, 'alerta');
    else if (/^🏳️/.test(l)) anunciar('🏳️ A turma recuou', `${esc(E.chefe.nome)} continua lá.`, 'ruim');
  }
  // carta que mexe na luta: desce e o alvo reage
  if (ev.lances.length) {
    const t = tocarLances(ev.lances, ev.a.luta, ev.cenaTotal || ev.malTotal || 0, m);
    ev.lanceTotal = t; palcoAte = Math.max(palcoAte, Date.now() + t); cenaAte = Math.max(cenaAte, Date.now() + t - 700);
  }
  if (ev.fumaca) palcoAte = cenaAte = Math.max(palcoAte, Date.now() + 150 + TEMPO_FUMACA());
  else if (ev.dano && !ev.pego) tremor();
  LutaViva.sente(ev, m);
  // avisos grandes e sons
  const mt = meta();
  const ganheiTes = ev.novasMinhas.some(id => { const c = acharCarta(id); return c && ehTes(c); });
  // golpes de quem lutou, com a arma de cada um, e a vinheta de vitória
  const perto = Math.max(0, ...ev.niv.filter(([, d]) => d > 0).map(([i]) => E.jog[i].nivel / Math.max(1, mt - 1))), bateu = ev.venceu && ev.linhas.some(l => /derrot/.test(l)) && ev.a.luta && typeof Som !== 'undefined';
  if (bateu) {
    const F = ev.a.luta.forca, js = Object.keys(F).map(Number), mons = ev.a.mons.map(id => acharMonId(id)).filter(Boolean);
    const pr = ev.linhas.map(l => l.match(/ sobe (\d+) níve(?:l|is) e (?:revela|pega) (\d+) tesouros?\.$/)).find(Boolean) || [];
    Som.venceuLuta(LutaViva.bateu(ev.a.inicio) ? [] : js.map(j => [Sabor.somArma(E.jog[j]), Math.min(1, Math.max(F[j], ev.a.luta.H * .7) / 22)]), Math.max(0, ...mons.map(Sabor.grau)), mons.map(Sabor.vozDe), js.includes(m) ? 1 : 0, ev.fim, { nv: +pr[1] || 1, tes: +pr[2] || 0 });
  } else if (ev.venceu) som('golpe');
  if (ev.linhas.some(l => / entrou na luta para ajudar | aceitou a ajuda de | topou a proposta e vai ajudar |: a serenata conquistou /.test(l))) som('reforco');
  const res = ev.linhas.map(l => l.match(/^✨ .+ descartou (.+) e ressuscitou .+ do descarte\.$/)).find(Boolean), ilu = ev.linhas.map(l => l.match(/^🎭 .+ fez uma ilusão de (.+) \(\+\d+\)!$/)).find(Boolean);
  if (res) { if (typeof Som !== 'undefined' && Som.ressurreicao) Som.ressurreicao(+(res[1].match(/^(\d+) cartas?$/) || [, 1])[1]); else som('fx:c_sagrado'); }
  if (ev.linhas.some(l => /^🐲 .+ soltou uma baforada/.test(l))) som('fx:c_fogo');
  if (ev.linhas.some(l => /^🐂 .+ viu vermelho/.test(l))) setTimeout(() => som('fx:c_furia'), 350);
  if (ilu && typeof Som !== 'undefined' && Som.ilusao) Som.ilusao(Sabor.vozDe(acharMonstro(ilu[1])));
  if (ev.linhas.some(l => / fez uma cópia de si \(\+2\)!$/.test(l))) som('fx:c_magia');
  // vestiu ou empunhou algo
  if (!ev.cenas.length) for (const [k, meu_] of ev.vestiu.slice(0, 2)) if (typeof Som !== 'undefined') Som.fx(Sabor.somVeste(k), meu_ ? .95 : .55);
  if (ganheiTes) setTimeout(() => som('tesouro', 'carta'), ev.venceu ? 450 : 100);
  if (ev.embaralhou) som('embaralhar');
  if (ev.linhas.some(l => /vendeu/.test(l))) som('moedas', 'carta');
  // na luta vencida a vinheta já comemora, menos perto de ganhar o jogo
  if (perto && !ev.fim && !bateu && !ev.cenas.some(x => x.nv)) setTimeout(() => som('nivel', '', perto), 300);
  if (ev.morri) { som('morte', 'ruim'); anunciar('💀 Você morreu!', 'Perdeu a mão e os itens, mas mantém nível, classe e raça.', 'ruim'); }
  else if (ev.maldicao) { /* a cena da maldição já avisa */ }
  else if (ev.dano && !ev.pego) som('ruim');
  if (duplas() && !E.fim) new Set(ev.niv.filter(([i, d]) => d > 0 && R.somaTime(E, i) === E.alvo - 1).map(([i]) => E.jog[i].time)).forEach(t => { const minha = m >= 0 && E.jog[m].time === t; som('alerta'); anunciar(minha ? '⚠️ Falta 1 nível para ' + deTime('a sua dupla!', 'o seu trio!') : `⚠️ ${nomeTime(t)} quase vence!`, minha ? 'O último só vem derrotando um monstro.' : 'Falta 1 nível. Atrapalhe!', 'alerta'); });
  if (!E.modo) ev.niv.forEach(([i, d]) => { if (d > 0 && E.jog[i].nivel === mt - 1 && !E.fim) { som('alerta'); anunciar(i === m ? '⚠️ Você está no nível ' + (mt - 1) + '!' : `⚠️ ${esc(E.jog[i].nome)} chegou ao nível ${mt - 1}!`, i === m ? 'Falta 1: só derrotando um monstro.' : 'Falta 1 nível para vencer. Atrapalhe!', 'alerta'); } });
  // oferta de ajuda e contraproposta: só o som; elas já aparecem na barra da luta
  if (ev.ofertaNova != null) som('alerta', 'vez');
  if (ev.trocaNova) { som('alerta', 'vez'); const id = ev.trocaNova.id; if (!E.combate) setTimeout(abrirTroca, 400, id); } // na luta só acende o botão
  if (ev.contraNova != null) som('alerta', 'vez');
  if (ev.vez && E.vez === m && !E.fim) setTimeout(() => som('vez'), 350);
  if (ev.fim) {
    const V_ = vencedores(), emp = V_.length > 1;
    if (E.derrota) { som('derrota', 'ruim'); anunciar('☠️ A Masmorra venceu', 'A turma ficou sem vidas.', 'ruim'); }
    else if (coop()) { som('vitoria'); anunciar('🏆 Vitória da turma!', `Vocês derrotaram ${esc(E.chefe.nome)}!`, 'vit'); }
    else if (duplas()) { const g = V_.includes(m); som(g ? 'vitoria' : 'ruim'); anunciar(g ? '🏆 ' + deTime('Sua dupla venceu!', 'Seu trio venceu!') : `🏆 ${nomeTime(E.jog[V_[0]].time)} venceu`, `${esc(R.nomesE(E, V_))} juntaram ${E.alvo} níveis.`, 'vit'); }
    else if (V_.includes(m)) { som('vitoria'); anunciar(emp ? '🏆 Empate: vocês venceram!' : '🏆 Vitória!', emp ? `Você e ${V_.filter(j => j !== m).map(j => esc(E.jog[j].nome)).join(', ')} chegaram juntos ao nível ${mt}!` : `Você chegou ao nível ${mt}!`, 'vit'); }
    else { som('ruim'); anunciar(emp ? '🏆 Empate!' : `🏆 ${esc(E.jog[E.venceu].nome)} venceu`, emp ? txtVenceu() : `Chegou ao nível ${mt}.`, 'vit'); }
  }
  if (!ev.porta && !ev.venceu && !ev.dano && !ev.dado && !ev.fim && !ganheiTes && !ev.lances.length && !ev.vestiu.length && ev.linhas.length) som('carta');
}

// ===== Efeitos =====
function voar(de, para, o = {}) {
  if (!de || !para) return;
  const r1 = de.getBoundingClientRect(), r2 = para.getBoundingClientRect(); if (!r2.width || !r1.width) return;
  const el = document.createElement('div'); el.className = 'voo';
  Object.assign(el.style, { left: r2.left + 'px', top: r2.top + 'px', width: r2.width + 'px', height: r2.height + 'px' });
  const face = para.cloneNode(true); face.style.cssText += ';position:absolute;left:0;top:0;transform:none;margin:0;opacity:1;--w:' + r2.width + 'px';
  face.classList.remove('brilha');
  if (o.virar) { el.innerHTML = `<div class="vira"><div class="face frente"></div><div class="face tras">${versoHTML(o.virar)}</div></div>`; el.querySelector('.frente').appendChild(face); }
  else el.appendChild(face);
  $('fx').appendChild(el);
  const dx = r1.left + r1.width / 2 - (r2.left + r2.width / 2), dy = r1.top + r1.height / 2 - (r2.top + r2.height / 2), s = Math.max(.25, Math.min(1.6, r1.width / r2.width));
  if (o.esconder) esconder(para);
  const t = { duration: o.dur || 600, delay: o.atraso || 0, easing: 'cubic-bezier(.25,.8,.3,1)', fill: 'both' };
  const an = el.animate([{ transform: `translate(${dx}px,${dy}px) scale(${s}) rotate(-10deg)`, opacity: 0 }, { opacity: 1, offset: .1 }, { transform: 'none', opacity: 1 }], t);
  if (o.virar) el.firstElementChild.animate([{ transform: 'rotateY(180deg)' }, { transform: 'rotateY(180deg)', offset: .3 }, { transform: 'rotateY(0)' }], t);
  an.onfinish = () => {
    if (o.esconder) mostrarDeNovo(para);
    el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'both' }).onfinish = () => el.remove();
  };
}
// esconde o lugar de chegada enquanto a carta voa (classe sobrevive às atualizações)
function esconder(el) { el.classList.remove('reaparece'); el.classList.add('escondida'); clearTimeout(el._tv); el._tv = setTimeout(() => mostrarDeNovo(el), 4000); }
function mostrarDeNovo(el) {
  clearTimeout(el._tv); if (!el.classList.contains('escondida')) return;
  el.classList.remove('escondida'); el.classList.add('reaparece'); setTimeout(() => el.classList.remove('reaparece'), 300);
}

// ===== Narração: o que os outros estão fazendo =====
// quem fez: o primeiro nome de jogador que aparece na linha do registro
// Cesta Básica e Sangue nos Olhos: recado próprio na barra de cima
const AJUDA_MAL = /^(🧺|😡 .+ sangue nos olhos)/u;
const recadoAjuda = ev => ev.linhas.filter(l => AJUDA_MAL.test(l)).forEach(l => nota(acharAtor([l]), esc(l), { forte: true }));
function acharAtor(linhas) {
  for (const l of linhas) {
    let best = -1, pos = 1e9;
    E.jog.forEach((p, i) => { const k = l.indexOf(p.nome); if (k >= 0 && (k < pos || (k === pos && p.nome.length > E.jog[best].nome.length))) { pos = k; best = i; } });
    if (best >= 0 && pos <= 4) return best;
  }
  return -1;
}
const semIcone = l => l.replace(/^[^\p{L}\p{N}]+/u, '');
function destinoCarta(id, i, linhas, m) {
  const p = E.jog[i], c = E.combate, carta = q => `[data-cid="${q}"]`;
  if (p.equip.some(k => k.id === id)) return { sel: `#op${i} .mi[data-k="${id}"]`, alt: `#op${i}`, some: true };
  if ([...p.classes, ...p.racas, p.super, p.mestico].some(k => k && k.id === id)) return { sel: `#op${i} .op-id`, alt: `#op${i}` };
  if (c) for (const x of c.monstros) {
    if (x.carta.id === id) return { sel: `#arena .mon ${carta(id)}`, some: true };
    if (x.ref.some(r => r.id === id)) return { sel: `#arena .mon[data-mid="${x.carta.id}"] .quadro` };
  }
  for (let x = 0; x < E.jog.length; x++) if (x !== i && E.jog[x].mao.some(k => k.id === id)) return { sel: x === m ? '#leque' : `#op${x}` };
  const k = acharCarta(id);
  if (k && k.tipo === 'maldicao') {
    const alvo = E.jog.findIndex((q, x) => linhas.some(l => l.includes(' em ' + q.nome)));
    if (alvo >= 0) return { sel: alvo === m ? '#euFicha' : `#op${alvo}` };
  }
  return { sel: k && ehTes(k) ? '#descTes' : '#descPorta' };
}
// conversa de ajuda: fica só na barra da luta e no registro, sem faixa nem balão
const FALA_AJUDA = / ofereceu ajuda( |\.)| entrou na luta para ajudar | aceitou a ajuda de | dispensou a ajuda de | não vai ajudar\.$| propôs a .+: ajuda por | topou a proposta e vai ajudar | recusou a proposta de |^⌛ A luta mudou: /;
const ACAO_AJUDA = ['ajuda', 'semAjuda', 'aceitar', 'recusar', 'contra', 'aceitarContra', 'recusarContra'];
// mostra o que aconteceu, uma vez só: a cena conta, ou a faixa, ou o aviso no canto
function apresentar(ev, m, d) {
  const i = ev.ator, linhas = ev.linhas.filter(l => !/^Vez de/.test(l) && !AJUDA_MAL.test(l) && !FALA_AJUDA.test(l) && !/^👁️ /u.test(l));
  if (ev.quieto) { preBot = null; calarNarra(); linhas.slice(0, 3).forEach(notaLinha); return; }
  if (i >= 0 && i !== m && linhas.length) {
    acender(i, d);
    // a cena da carta já conta tudo: sem faixa nem balão por cima
    if (ev.tela || ev.fumaca) { preBot = null; calarNarra(); }
    else if (ev.pequeno) { preBot = null; calarNarra(); linhas.slice(0, 3).forEach(notaLinha); }
    // ação simples já anunciada antes: só mantém a faixa, sem repetir a frase
    else if (preBot && preBot.j === i && preBot.simples && Date.now() < preBot.ate) { preBot = null; manterNarra(d); }
    else {
      // até 3 linhas: na fuga que falha, a coisa ruim vem logo depois do dado
      // o dado já mostra a própria frase
      const txt = linhas.filter(l => !ev.dado || !l.startsWith('🎲')).slice(0, 3).map(semIcone);
      if (txt.length) narrar(i, txt.join(' · '), d); else calarNarra();
    }
  } else if (ev.vez && !E.fim && E.vez !== m && anim !== 'todas') nota(E.vez, `Vez de ${esc(E.jog[E.vez].nome)}`, { t: 'vez' });
  else if (ev.vez && !E.fim && E.vez !== m) narrar(E.vez, `Vez de ${E.jog[E.vez].nome}`, Math.min(d || 1500, 1800));
  ev.jogadas.forEach((jg, k) => mostrarJogada(jg, k * 700 * Math.min(1, fator())));
}
// antes de o bot agir: diz o que ele vai fazer; devolve true quando a jogada é pequena e não precisa de aviso
function anteciparBot(a) {
  if (ACAO_AJUDA.includes(a.t)) { preBot = null; return acender(a.j, 600 * fator() + 1900); }
  const t = textoAcao(a); if (!t) return;
  const nome = E.jog[a.j].nome, d = 600 * fator() + 400;
  const k = a.id ? [...E.jog[a.j].mao, ...E.jog[a.j].equip].find(x => x.id === a.id) : null;
  const simples = !['porta', 'saquear', 'lutar', 'fugir', 'fugaUsa', 'fugaAceita', 'encantar', 'serenata', 'ilusao', 'ressuscitar', 'labirinto', 'roubar', 'punhalada'].includes(a.t) && !(a.t === 'jogar' && k && ['maldicao', 'monstro', 'especial'].includes(k.tipo)) && !(k && k.ef);
  preBot = { j: a.j, simples, ate: Date.now() + d + 4000 };
  acender(a.j, d + 1500);
  if (lendo() === 2 || anim === 'minimas' || (simples && anim !== 'todas' && !E.combate)) { preBot = null; return simples; }
  narrar(a.j, `${nome} ${t}`, d + 1500, true);
}
let preBot = null;
function manterNarra(d) {
  const el = $('narra'); if (!el) return;
  el.classList.remove('espera'); el.classList.add('on'); faixaOn();
  clearTimeout(narrar.t); narrar.t = setTimeout(() => { el.classList.remove('on'); faixaOn(); }, Math.max(1200, d));
}
function textoAcao(a) {
  const p = E.jog[a.j], c = E.combate, m = meu();
  const k = a.id ? [...p.mao, ...p.equip].find(x => x.id === a.id) : null, nm = k ? k.nome : '';
  const quem = j => j === m ? 'você' : E.jog[j].nome, mon = i => c && c.monstros[i || 0] ? c.monstros[i || 0].carta.nome : 'o monstro';
  const seu = c && c.quem === m ? 'seu monstro' : mon(a.alvo);
  switch (a.t) {
    case 'porta': return a.chefe ? 'abre a porta do Chefão!' : a.ress ? 'ressuscita a carta do topo do descarte!' : 'abre a porta…';
    case 'maldade': return '';
    case 'perder': return 'escolhe o que vai perder.';
    case 'saquear': return 'saqueia a sala…';
    case 'fimTurno': return 'encerra o turno.';
    case 'equipar': return `equipa ${nm}.`;
    case 'desequipar': return `guarda ${nm} na mão.`;
    case 'lutar': return 'ataca o monstro!';
    case 'fugir': { if (c && c.chefe) return 'manda a turma recuar…'; const x = c && a.mid && c.monstros.length > 1 && c.monstros.find(q => q.carta.id === a.mid); return x ? `corre de ${x.carta.nome}…` : 'tenta fugir…'; }
    case 'fugaUsa': return a.halfling ? `descarta ${nm} e rola o dado de novo…` : k && k.slot === 'capanga' ? `deixa ${nm} no lugar e corre!` : `usa ${nm} para escapar!`;
    case 'fugaAceita': return 'não tem como escapar…';
    case 'encantar': return 'encanta o monstro…';
    case 'ajuda': if (R.emTime(E)) return 'entra na luta para ajudar!'; return `oferece ajuda por ${a.pede} ${a.pede === 1 ? 'tesouro' : 'tesouros'}${a.escolhe ? ', escolhendo primeiro' : ''}.`;
    case 'aceitar': return `aceita a ajuda de ${quem(a.de)}.`;
    case 'recusar': return `dispensa a ajuda de ${quem(a.de)}.`;
    case 'contra': return `pede para ${quem(a.de)} ajudar por ${a.pede}${a.euEscolho ? ', escolhendo primeiro' : ''}.`;
    case 'aceitarContra': return 'topa a proposta.';
    case 'recusarContra': return 'recusa a proposta.';
    case 'vender': return 'vende itens…';
    case 'dar': return 'doa cartas que sobraram.';
    case 'furia': return 'entra em fúria!';
    case 'baforada': return 'solta uma baforada de fogo!';
    case 'labirinto': return a.id ? 'troca de porta no labirinto…' : 'fica com a porta que espiou!';
    case 'ilusao': return k && k.tipo !== 'monstro' ? `gasta ${nm} e faz uma cópia de si!` : `faz uma ilusão de ${nm}!`;
    case 'serenata': return `faz uma serenata para ${quem(a.alvo)}…`;
    case 'ressuscitar': return a.n ? 'ressuscita tesouros do descarte!' : 'pega os tesouros do monte.';
    case 'voo': return 'prepara o voo para fugir.';
    case 'expulsar': return 'expulsa os mortos-vivos!';
    case 'punhalada': if (coop()) return 'dá uma punhalada no monstro!'; return `dá uma punhalada em ${quem(a.alvo != null ? a.alvo : c ? c.quem : 0)}!`;
    case 'partilhar': if (E.partilha && E.partilha.livre) return 'divide os tesouros.'; return E.partilha && E.partilha.de === E.partilha.para ? 'pega a parte dele dos tesouros.' : `entrega os tesouros de ${quem(E.partilha ? E.partilha.para : a.j)}.`;
    case 'semAjuda': return 'não vai ajudar.';
    case 'aceitarTroca': return 'aceita a troca.';
    case 'recusarTroca': return 'recusa a troca.';
    case 'propor': return (!a.quero || !a.quero.length) && R.aliados(E, a.j, a.alvo) ? `dá um presente para ${quem(a.alvo)}.` : `propõe uma troca para ${quem(a.alvo)}.`;
    case 'roubar': return `tenta roubar ${quem(a.alvo)}…`;
    case 'abandonar': return 'larga uma carta.';
    case 'jogar':
      if (!k) return 'joga uma carta.';
      if (k.tipo === 'monstro' && !c) return `procura encrenca com ${nm}!`;
      if (k.tipo === 'maldicao' && k.mal.dev) return `joga ${nm} na mesa toda!`;
      if (k.tipo === 'maldicao') return `joga ${nm} em ${quem(a.alvo != null ? a.alvo : a.j)}!`;
      if (k.tipo === 'reforco') return `joga ${nm} em ${seu} (${k.bonus > 0 ? '+' : ''}${k.bonus})!`;
      if (k.tipo === 'errante') return 'solta um monstro errante na luta!';
      if (k.tipo === 'classe' || k.tipo === 'raca') return `vira ${nm}.`;
      if (k.tipo === 'masmorra') return `leva todo mundo para ${nm}!`;
      if (k.tipo === 'nivel') return `usa ${nm} e sobe 1 nível.`;
      if (k.tipo === 'uso' && a.lado) return `usa ${nm} (+${k.bonus} para ${a.lado === 'her' ? 'os heróis' : seu})!`;
      if (a.alvo != null && k.ef === 'roubaNivel') return `usa ${nm} em ${quem(a.alvo)}!`;
      return `joga ${nm}.`;
  }
  return '';
}
function acender(i, d) {
  document.querySelectorAll('.op-j.age,.mop.age').forEach(x => { if (x.id !== 'op' + i) x.classList.remove('age'); });
  const el = $('op' + i); if (!el) return;
  el.classList.add('age'); clearTimeout(acender.t); acender.t = setTimeout(() => el.classList.remove('age'), d + 300);
}
function narrar(i, txt, d, espera) {
  const el = $('narra'), p = E.jog[i]; if (!el) return;
  el.innerHTML = `${p ? avatarHTML(p, 'p') : ''}<span>${ic(esc(txt))}</span>`;
  el.classList.toggle('espera', !!espera); el.classList.add('on');
  while (notas.length > Math.max(0, cabem())) tirarNota(notas[0]);
  caber(el); faixaOn();
  clearTimeout(narrar.t); narrar.t = setTimeout(() => { el.classList.remove('on'); faixaOn(); }, Math.max(1200, d));
}
function calarNarra() { $('narra').classList.remove('on'); faixaOn(); }
// fala de um bot: vai na barra de cima, no lugar do narrador
function balao(i, txt, d) {
  const el = $('narrador'), p = E.jog[i]; if (i === meu() || !txt || !p || Movel.on || el.classList.contains('on')) return;
  el.innerHTML = `${avatarHTML(p, 'p')}<span>${ic(esc(txt))}</span>`; el.classList.add('on');
  clearTimeout(comentar.t); comentar.t = setTimeout(() => el.classList.remove('on'), Math.max(1800, d) + 1200);
}
// carta jogada por outro: sai do painel, aparece grande no centro e voa até onde foi parar
function mostrarJogada(jg, atraso) {
  const html = cartaHTML(jg.k, 'palcoC'), f = Math.min(1, fator()), segura = 700 * fator();
  palcoAte = Math.max(palcoAte, Date.now() + atraso + 380 * f + segura + 520 * f + 200);
  setTimeout(() => {
    const el = document.createElement('div'); el.className = 'palco'; el.innerHTML = html; $('fx').appendChild(el);
    const w = el.offsetWidth, h = el.offsetHeight, ar = $('arena').getBoundingClientRect(), x0 = ar.left + ar.width / 2 - w / 2, y0 = Math.max(50, Math.min(innerHeight - h - 10, ar.top + ar.height / 2 - h / 2 + 20));
    Object.assign(el.style, { left: x0 + 'px', top: y0 + 'px' });
    const de = $('op' + jg.i), rd = de && de.getBoundingClientRect();
    const ini = rd && rd.width ? `translate(${rd.left + rd.width / 2 - (x0 + w / 2)}px,${rd.top + rd.height / 2 - (y0 + h / 2)}px) scale(.2)` : 'scale(.6)';
    el.animate([{ transform: ini, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380 * f, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'both' });
    setTimeout(() => {
      const alvo = document.querySelector(jg.para.sel) || (jg.para.alt && document.querySelector(jg.para.alt)), ra = alvo && alvo.getBoundingClientRect();
      if (!ra || !ra.width) { el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: 'both' }).onfinish = () => el.remove(); return; }
      const some = jg.para.some && alvo.matches('.carta,.mi'); if (some) esconder(alvo);
      const dx = ra.left + ra.width / 2 - (x0 + w / 2), dy = ra.top + ra.height / 2 - (y0 + h / 2), s = Math.max(.12, Math.min(1, ra.width / w));
      el.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(${s})`, opacity: some ? 1 : .35 }], { duration: 520 * f, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'both' }).onfinish = () => {
        if (some) mostrarDeNovo(alvo);
        el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'both' }).onfinish = () => el.remove();
      };
    }, 380 * f + segura);
  }, atraso);
}
function voarVerso(de, para, q, atraso) {
  if (!de || !para) return;
  const r1 = de.getBoundingClientRect(), r2 = para.getBoundingClientRect(); if (!r1.width) return;
  const el = document.createElement('div'); el.className = 'voo verso-voo'; el.innerHTML = versoHTML(q);
  const w = 34, h = 48; Object.assign(el.style, { left: r2.left + r2.width / 2 - w / 2 + 'px', top: r2.top + r2.height / 2 - h / 2 + 'px', width: w + 'px', height: h + 'px' });
  $('fx').appendChild(el);
  const dx = r1.left + r1.width / 2 - (r2.left + r2.width / 2), dy = r1.top + r1.height / 2 - (r2.top + r2.height / 2);
  el.animate([{ transform: `translate(${dx}px,${dy}px) scale(1.6) rotate(-20deg)`, opacity: 0 }, { opacity: 1, offset: .15 }, { transform: 'scale(.8) rotate(8deg)', opacity: 1, offset: .85 }, { transform: 'scale(.6)', opacity: 0 }],
    { duration: 700, delay: atraso, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'both' }).onfinish = () => el.remove();
}
function flutuar(x, y, txt, cls = '') {
  const el = document.createElement('div'); el.className = 'flut ' + cls; el.textContent = txt;
  Object.assign(el.style, { left: x + 'px', top: y + 'px' }); $('fx').appendChild(el); setTimeout(() => el.remove(), 1500);
}
function tremor() {
  const b = document.body; b.classList.remove('tremor'); void b.offsetWidth; b.classList.add('tremor');
  clearTimeout(tremor.t); tremor.t = setTimeout(() => b.classList.remove('tremor'), 900);
}
const filaAn = []; let anOcupado = false;
// no centro só morte e fim de jogo; o resto, e tudo durante luta ou leitura, vai para a barra de cima
const anNoCanto = tipo => !(E && E.fim) && (lendo() === 2 || !!(E && E.combate) || !['vit', 'ruim'].includes(tipo) || (anim === 'minimas' && tipo !== 'ruim'));
const anNota = (tit, sub, tipo) => nota(-1, `<b>${tit.replace(/<img[^>]*>/, '')}</b> ${sub}`, { forte: tipo !== 'bom' });
function anunciar(tit, sub = '', tipo = '') { if (anNoCanto(tipo)) return anNota(tit, sub, tipo); filaAn.push([tit, sub, tipo]); if (!anOcupado) proxAn(); }
let palcoAte = 0;
function proxAn() {
  // espera a carta em destaque sair do centro
  if (Date.now() < palcoAte) { anOcupado = true; return setTimeout(proxAn, palcoAte - Date.now()); }
  const x = filaAn.shift(); if (!x) { anOcupado = false; return; }
  if (anNoCanto(x[2])) { anNota(...x); return proxAn(); }
  anOcupado = true; const el = $('anuncio'); document.body.classList.add('anunciando');
  el.className = 'an-' + x[2]; el.innerHTML = ic(`<b>${x[0]}</b>${x[1] ? `<span>${x[1]}</span>` : ''}`);
  void el.offsetWidth; el.classList.add('on');
  setTimeout(() => { el.classList.remove('on'); document.body.classList.remove('anunciando'); setTimeout(proxAn, 380); }, (filaAn.length ? 1500 : 2300) * Math.max(1, Math.min(1.5, fator())));
}
const PIPS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
const pips = v => Array.from({ length: 9 }, (_, i) => `<i class="${PIPS[v].includes(i + 1) ? 'p' : ''}"></i>`).join('');
// giro que deixa cada face virada para a frente
const FACE_GIRO = { 1: [0, 0], 2: [90, 0], 3: [0, -90], 4: [0, 90], 5: [-90, 0], 6: [0, 180] };
// gira o cubo algumas voltas até parar no número
const montarCubo = cubo => { if (!cubo.children.length) cubo.innerHTML = [1, 2, 3, 4, 5, 6].map(v => `<div class="face f${v}">${pips(v)}</div>`).join(''); };
function girarCubo(cubo, v) {
  montarCubo(cubo); cubo.style.transition = 'none';
  cubo.style.transform = `rotateX(${Math.random() * 360 | 0}deg) rotateY(${Math.random() * 360 | 0}deg) rotateZ(${Math.random() * 90 | 0}deg)`;
  void cubo.offsetWidth; cubo.style.transition = '';
  const [rx, ry] = FACE_GIRO[v] || [0, 0], vx = 2 + (Math.random() * 2 | 0), vy = 2 + (Math.random() * 2 | 0);
  cubo.style.transform = `rotateX(${rx + 360 * vx}deg) rotateY(${ry + 360 * vy}deg) rotateZ(0deg)`;
}
// dado que não é meu nem da minha luta: menor e mais curto
const dadoLonge = d => anim !== 'todas' && d.j !== meu() && !(E.combate && R.emCombate(E, meu()));
function mostrarDado(d, linha) {
  const el = $('dado'), cubo = $('cubo'), tx = $('dtxt'), p = E.jog[d.j];
  const longe = dadoLonge(d), naMao = el.classList.contains('mao'); Dado.chegou(); el.classList.toggle('longe', longe); const lg = (longe ? ' longe' : '') + Apoio.dado(p);
  som('dado'); clearTimeout(mostrarDado.t); clearTimeout(mostrarDado.f);
  if (!naMao) { el.className = ''; void el.offsetWidth; }
  el.className = 'on rolando' + lg; tx.textContent = `${p ? p.nome : ''} rola o dado…`;
  girarCubo(cubo, d.v);
  mostrarDado.f = setTimeout(() => {
    el.className = 'on ' + (d.ok ? 'ok' : 'nao') + lg;
    tx.textContent = linha ? linha.replace(/^🎲\s*/, '') : (d.ok ? 'Deu certo!' : 'Não deu!');
    mostrarDado.t = setTimeout(() => { el.className = lg; }, longe ? 1200 : 1500);
  }, 1300);
}

// ===== Arrastar e soltar =====
let arr = null, acabouArrasto = 0;
addEventListener('pointerdown', e => {
  const el = e.target.closest && e.target.closest('#leque .carta[data-cid]');
  if (!el || !E || (e.pointerType === 'mouse' && e.button !== 0)) return;
  arr = { id: el.dataset.cid, el, x0: e.clientX, y0: e.clientY, pid: e.pointerId, ativo: false };
  if (Movel.on) Movel.espiar(el);
});
addEventListener('pointermove', e => {
  if (!arr || e.pointerId !== arr.pid) return;
  if (!arr.ativo) {
    if (Math.hypot(e.clientX - arr.x0, e.clientY - arr.y0) < 10) return;
    // celular: com o dedo na faixa da mão, só troca a carta levantada; sair para cima começa a arrastar
    if (Movel.on) { const c = Movel.naMao(e.clientX, e.clientY); if (c) { if (c !== arr.el) { arr.el = c; arr.id = c.dataset.cid; Movel.espiar(c); } return; } Movel.largar(); }
    if (!comecarArrasto()) return;
    if (Movel.on) Movel.avisarSolta(arr.k);
  }
  moverFantasma(e.clientX, e.clientY);
});
addEventListener('pointerup', e => {
  if (!arr || e.pointerId !== arr.pid) return; const a = arr; arr = null;
  if (a.ativo) soltar(a, e.clientX, e.clientY);
  else if (Movel.on) { acabouArrasto = Date.now(); Movel.escolher(a.id); }
});
addEventListener('pointercancel', () => { if (arr && arr.ativo) devolver(arr); arr = null; if (Movel.on) Movel.largar(); });
addEventListener('click', e => {
  const el = e.target.closest && e.target.closest('#leque .carta[data-cid]');
  if (el && Date.now() - acabouArrasto > 150) menuMao(el.dataset.cid);
});
addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('fundo').classList.contains('on') && E) fechar();
  const el = document.activeElement;
  if ((e.key === 'Enter' || e.key === ' ') && el && el.matches && el.matches('#leque .carta[data-cid]')) { e.preventDefault(); menuMao(el.dataset.cid); }
});
function comecarArrasto() {
  const m = meu(), k = m >= 0 && E.jog[m].mao.find(x => x.id === arr.id);
  if (!k) { arr = null; return false; }
  arr.ativo = true; arr.k = k;
  const g = document.createElement('div'); g.className = 'fantasma'; g.innerHTML = cartaHTML(k, 'p'); $('fx').appendChild(g); arr.g = g;
  arr.el.classList.add('arrastando'); document.body.classList.add('arrastando');
  marcarZonas(); return true;
}
function marcarZonas() {
  document.querySelectorAll('[data-solta]').forEach(z => {
    const a = jogadaSolta(arr.k, z.dataset.solta, z.dataset.mid);
    z.classList.toggle('pode-soltar', !!a && (typeof a === 'string' || !validar(a)));
  });
}
function zonaEm(x, y) { const el = document.elementFromPoint(x, y); return el && el.closest('[data-solta]'); }
function moverFantasma(x, y) {
  const g = arr.g; g.style.transform = `translate(${x - 45}px,${y - 90}px) rotate(-5deg)`;
  const z = zonaEm(x, y);
  if (z !== arr.z) { if (arr.z) arr.z.classList.remove('sobre'); if (z) z.classList.add('sobre'); arr.z = z; }
}
function limparArrasto(a) {
  document.querySelectorAll('.pode-soltar,.sobre').forEach(z => z.classList.remove('pode-soltar', 'sobre'));
  document.body.classList.remove('arrastando'); if (a.el) a.el.classList.remove('arrastando');
  acabouArrasto = Date.now();
}
function devolver(a) {
  limparArrasto(a);
  const g = a.g, r = a.el && a.el.isConnected ? a.el.getBoundingClientRect() : null;
  if (r) g.animate([{}, { transform: `translate(${r.left}px,${r.top}px)`, opacity: .2 }], { duration: 260, easing: 'ease-in', fill: 'both' }).onfinish = () => g.remove();
  else g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'both' }).onfinish = () => g.remove();
}
function soltar(a, x, y) {
  if (Movel.on) return Movel.soltar(a, x, y);
  // solta em cima da própria mão: a carta volta para o lugar
  const sob = document.elementsFromPoint(x, y).find(el => el.matches && el.matches('#leque .carta[data-cid]') && el.dataset.cid !== a.id);
  if (sob) return devolver(a);
  const z = zonaEm(x, y), jog = z && jogadaSolta(a.k, z.dataset.solta, z.dataset.mid);
  const erro = !jog ? (z ? 'essa carta não serve aí' : '') : typeof jog === 'string' ? '' : validar(jog);
  if (!jog || erro) { if (erro) aviso(erro); devolver(a); return; }
  limparArrasto(a);
  a.g.animate([{ opacity: 1 }, { opacity: 0, transform: a.g.style.transform + ' scale(.7)' }], { duration: 240, fill: 'both' }).onfinish = () => a.g.remove();
  if (jog === 'pessoa') menuSoltar(a.k.id, +z.dataset.solta.slice(4)); else if (jog === 'venda') telaVenda(a.k.id); else if (jog === 'menu') menuMao(a.k.id); else if (jog === 'troca') telaTrocaItem(a.k.id); else executar(jog);
}
// que jogada faz soltar a carta k na zona; 'menu' = precisa escolher
function jogadaSolta(k, chave, mid) {
  const m = meu(), p = E.jog[m], c = E.combate, [z, n] = chave.split(':'), i = n == null ? null : +n, minha = E.vez === m;
  if (z === 'descarte') return { t: 'dar', id: k.id };
  if (z === 'vender') return k.valor > 0 && podeVender(m) ? 'venda' : null;
  if (z === 'equip' || (z === 'jog' && i === m)) {
    if (k.tipo === 'item') return !R.fugindo(E, m) && R.trocasPara(p, k).length ? 'troca' : { t: 'equipar', id: k.id };
    if (['classe', 'raca'].includes(k.tipo) && duasCheias(p, k)) return 'menu';
    if (['classe', 'raca', 'nivel'].includes(k.tipo)) return { t: 'jogar', id: k.id };
    if (k.tipo === 'especial') return k.ef === 'jeitinho' ? 'menu' : { t: 'jogar', id: k.id };
    if (k.ef === 'bau') return { t: 'jogar', id: k.id };
    if (z === 'jog' && k.tipo === 'maldicao') return { t: 'jogar', id: k.id, alvo: i };
    if (c && ['fumaca', 'dado'].includes(k.ef)) return R.saidasFuga(E, m) ? { t: 'fugaUsa', id: k.id } : 'menu';
    if (c && k.ef === 'duplicador') return { t: 'jogar', id: k.id };
    return null;
  }
  if (z === 'jog') return 'pessoa';
  if (k.mal && k.mal.dev && k.tipo === 'maldicao') return { t: 'jogar', id: k.id };
  if (z === 'arena' && k.tipo === 'masmorra') return minha ? { t: 'jogar', id: k.id } : null;
  if (z === 'arena') return E.fase === 'porta2' && k.tipo === 'monstro' ? { t: 'jogar', id: k.id } : null;
  if (!c) return null;
  if (z === 'monstro' || z === 'mon') {
    const alvo = i == null ? 0 : i;
    if (z === 'mon' && c.monstros.length > 1 && (k.tipo === 'reforco' || k.ef === 'lampada' || k.ef === 'polimorfo')) return 'menu';
    if (k.tipo === 'reforco' || k.ef === 'lampada' || k.ef === 'polimorfo') return { t: 'jogar', id: k.id, alvo, mid: mid || (c.monstros[alvo] && c.monstros[alvo].carta.id) };
    if (k.tipo === 'uso' && !k.ef && k.bonus) return coop() ? null : { t: 'jogar', id: k.id, lado: 'mon' };
    if (k.ef === 'amizade') return { t: 'jogar', id: k.id };
    if (k.tipo === 'errante') { const ms = p.mao.filter(x => x.tipo === 'monstro'); return ms.length === 1 ? { t: 'jogar', id: k.id, id2: ms[0].id } : ms.length ? 'menu' : null; }
    if (k.tipo === 'monstro') { const er = p.mao.find(x => x.tipo === 'errante'); return er ? { t: 'jogar', id: er.id, id2: k.id } : null; }
    if (k.tipo === 'maldicao') return { t: 'jogar', id: k.id, alvo: c.quem };
    return null;
  }
  if (z === 'her') {
    if (k.tipo === 'item' && R.emCombate(E, m)) return jogadaSolta(k, 'equip');
    if (k.tipo === 'uso' && !k.ef && k.bonus) return { t: 'jogar', id: k.id, lado: 'her' };
    if (['fumaca', 'dado'].includes(k.ef)) return R.saidasFuga(E, m) ? { t: 'fugaUsa', id: k.id } : 'menu';
    if (['duplicador', 'amizade'].includes(k.ef)) return { t: 'jogar', id: k.id };
    return null;
  }
  return null;
}

// ===== Tutorial =====
const TUTO_K = 'masmorrada.tuto';
let tutoVistos = (() => { try { return JSON.parse(localStorage.getItem(TUTO_K)) || {}; } catch (e) { return {}; } })();
const guardarTuto = () => { try { localStorage.setItem(TUTO_K, JSON.stringify(tutoVistos)); } catch (e) { /* sem armazenamento */ } };
const TUTO = [
  { k: 'coop', alvo: '#modoP', se: () => coop(), txt: '<b>Todos Juntos:</b> ninguém joga contra ninguém. A turma divide as vidas (♥) e a Fúria (😈) deixa os monstros mais fortes com o tempo. Juntem níveis para abrir a porta do <b>Chefão</b> (👑) e derrotem ele para vencer.' },
  { k: 'trio', alvo: '#modoP', se: () => trio(), txt: '<b>Trio:</b> vence o trio que juntar os níveis da placa. Seus parceiros entram na sua luta de graça, mas o monstro fica mais forte: +25% com 2 na luta e +50% com os 3. Com 👹 (na mira), é o dobro: os monstros têm raiva de quem está na frente. Vocês podem se dar cartas na hora.' },
  { k: 'duplas', alvo: '#modoP', se: () => duplas() && !trio(), txt: '<b>Duplas:</b> vence a dupla que juntar os níveis da placa. Seu parceiro entra na sua luta de graça, mas o monstro fica +25% mais forte, ou +50% se vocês estiverem com 👹 (na mira): os monstros têm raiva de quem está na frente. Vocês podem se dar itens na hora.' },
  { k: 'chefao', alvo: '.bChefe', se: (m) => coop() && R.chefeLivre(E) && E.vez === m && E.fase === 'inicio' && !E.combate, txt: 'A porta do Chefão abriu! Você decide: abrir uma porta comum para a turma ficar mais forte, ou <b>enfrentar o Chefão</b> com todo mundo junto.' },
  { k: 'porta', alvo: '.portao', se: (m) => E.vez === m && E.fase === 'inicio' && !E.combate, txt: 'Sua vez! Toque na <b>porta</b> para abrir a porta e ver o que tem lá dentro.' },
  { k: 'lutar', alvo: '.cabo', se: (m) => E.combate && E.combate.quem === m && !E.combate.janela, txt: 'Combate! Sua força (verde) precisa ser <b>maior</b> que a do monstro (vermelho). Mais forte? <b>Lutar!</b> Mais fraco? Vista itens, use poções, aceite ajuda ou <b>Fuja</b> no dado.' },
  { k: 'ultima', alvo: '#ultima', se: (m) => E.combate && E.combate.janela && !R.emCombate(E, m) && !R.aliados(E, m, E.combate.quem), txt: 'Última chance: alguém vai vencer. <b>Atrapalhar!</b> joga cartas contra ele; você também pode <b>oferecer ajuda</b> ou deixar passar.' },
  { k: 'entrar', alvo: '.barra', se: (m) => E.combate && !R.emCombate(E, m) && !E.combate.janela && R.aliados(E, m, E.combate.quem), txt: 'Seu aliado está lutando. Toque em <b>Entrar na luta</b> para somar a sua força (é de graça), ou arraste poções até os heróis.' },
  { k: 'ajudar', alvo: '.barra', se: (m) => E.combate && !R.emCombate(E, m) && !E.combate.janela && !R.emTime(E), txt: 'Outro jogador está lutando. Ofereça <b>ajuda</b> em troca de tesouros, ou arraste cartas até o monstro para atrapalhar.' },
  { k: 'equipar', alvo: '#euEquip', se: (m, p) => !R.emCombate(E, m) && p.mao.some(k => k.tipo === 'item' && !R.podeEquipar(p, k)), txt: Movel.on ? 'Itens dão força. <b>Toque</b> num item da mão e depois em <b>Equipar</b>, ou arraste ele para cima. Seus itens ficam na mochila, aqui ao lado.' : 'Itens dão força. <b>Arraste</b> um item da mão até o seu boneco (ou toque no item e escolha Equipar).' },
  { k: 'porta2', alvo: '#acoes', se: (m) => E.vez === m && E.fase === 'porta2' && !E.combate, txt: 'Nenhum monstro? <b>Saqueie a sala</b> para pegar uma carta, ou arraste um monstro da mão até a mesa para procurar encrenca.' },
  { k: 'vender', alvo: '#bVender', pos: '#acoes', se: (m, p) => E.vez === m && !E.combate && !R.naoSobe(E, m, '') && R.totalVenda(p, [...p.mao, ...p.equip].filter(k => k.valor > 0)) >= 1000, txt: 'Seus itens somam 1000 de ouro: <b>venda</b> para subir 1 nível.' },
  { k: 'caridade', alvo: '#leque', se: (m) => E.vez === m && E.fase === 'caridade', txt: 'Cartas demais! Toque nas cartas (ou arraste para o descarte) para <b>doar</b> a quem está pior na partida.' },
  { k: 'fim', alvo: '#acoes', se: (m) => E.vez === m && E.fase === 'depois' && !E.combate, txt: 'Arrume seus itens e toque em <b>Encerrar turno</b>.' },
];
function esconderTuto() { const el = $('tuto'); if (el) el.classList.remove('on'); document.querySelectorAll('.tuto-alvo').forEach(x => x.classList.remove('tuto-alvo')); }
function tutorial() {
  if (Aula.on) return;
  if (V && E && E !== V) return comV(tutorial);
  const m = meu();
  if (!E || E.fim || m < 0 || tutoVistos.pular || $('fundo').classList.contains('on')) return esconderTuto();
  const p = E.jog[m], t = TUTO.find(x => !tutoVistos[x.k] && x.se(m, p)), alvo = t && document.querySelector(t.alvo);
  if (!t || !alvo || !alvo.getClientRects().length) return esconderTuto();
  const el = $('tuto');
  if (el.dataset.k !== t.k) {
    el.dataset.k = t.k;
    el.innerHTML = `<p>${t.txt}</p><div class="op"><button class="mini pri" onclick="tutoOk('${t.k}')">Entendi</button><button class="mini" onclick="tutoPular()">Pular tutorial</button></div>`;
  }
  document.querySelectorAll('.tuto-alvo').forEach(x => { if (x !== alvo) x.classList.remove('tuto-alvo'); });
  alvo.classList.add('tuto-alvo');
  const r = ((t.pos && document.querySelector(t.pos)) || alvo).getBoundingClientRect(), w = Math.min(300, innerWidth - 20), h = el.offsetHeight || 120;
  const emCima = r.top > h + 24, top = emCima ? r.top - h - 14 : Math.min(innerHeight - h - 8, r.bottom + 14);
  const left = Math.max(10, Math.min(innerWidth - w - 10, r.left + r.width / 2 - w / 2));
  Object.assign(el.style, { left: left + 'px', top: top + 'px', width: w + 'px' });
  el.style.setProperty('--seta', Math.max(16, Math.min(w - 16, r.left + r.width / 2 - left)) + 'px');
  el.classList.toggle('baixo', !emCima); el.classList.add('on');
}
function tutoOk(k) { tutoVistos[k] = 1; guardarTuto(); $('tuto').dataset.k = ''; esconderTuto(); setTimeout(tutorial, 400); }
function tutoPular() { tutoVistos.pular = 1; guardarTuto(); esconderTuto(); }

// ===== Menus de carta =====
function verCartaId(id) { const c = acharCarta(id); if (c) abrir(cartaHTML(c, 'g') + `<div class="op"><button onclick="fechar()">Fechar</button></div>`); }
function verCarta(el) { const c = JSON.parse(el.dataset.c); abrir(cartaHTML(c, 'g') + `<div class="op"><button onclick="fechar()">Fechar</button></div>`); }
function verMarca(i, k) {
  const p = E && E.jog[i]; if (!p) return;
  const x = MARCAS[k], c = x ? (p.marcas || {})[k] : p[k], eu_ = i === meu();
  if (!x && !c) return;
  // carta que libera duas classes ou raças: diz o que a pessoa tem agora
  const sp = k === 'super', L = sp ? p.classes : p.racas, q = sp ? 'classes' : 'raças', dupla = !x && `<p class="marcaTxt"><b>${eu_ ? 'Você pode' : esc(p.nome) + ' pode'} ter duas ${q} por causa desta carta.</b><br>${L.length ? 'Agora: ' + L.map(z => esc(z.nome)).join(' e ') + '.' : `Ainda não tem nenhuma ${sp ? 'classe' : 'raça'}.`}</p>`;
  abrir(`<h3>${x ? x[0] + ' Efeito em ' : ''}${eu_ ? 'você' : esc(p.nome)}</h3>${c ? cartaHTML(c, 'g') : ''}${x ? `<p class="marcaTxt"><b>${x[2]}</b><br>Dura ${x[3]}.</p>` : dupla}<div class="op"><button onclick="fechar()">Fechar</button></div>`);
}
function verDescarte(qual) {
  const q = qual || (E.descPorta.length || !E.descTes.length ? 'porta' : 'tes'), L = q === 'porta' ? E.descPorta : E.descTes;
  abrir(`<h3>🗑️ Descarte</h3><div class="op abas"><button class="${q === 'porta' ? 'pri' : ''}" onclick="verDescarte('porta')">🚪 Portas (${E.descPorta.length})</button><button class="${q === 'tes' ? 'pri' : ''}" onclick="verDescarte('tes')">💰 Tesouros (${E.descTes.length})</button></div>
  <p class="sub">A mais recente primeiro. Toque numa carta para ampliar.</p><div class="grade descVer">${[...L].reverse().map(k => cartaHTML(k, 'clic', `onclick="verDescCarta('${k.id}','${q}')"`)).join('') || '<p class="tag">Vazio.</p>'}</div>
  <div class="op"><button onclick="fechar()">Fechar</button></div>`);
  $('caixa').classList.add('larga');
}
function verDescCarta(id, q) {
  const c = acharCarta(id); if (!c) return;
  abrir(cartaHTML(c, 'g') + `<div class="op"><button class="pri" onclick="verDescarte('${q}')">← Voltar ao descarte</button><button onclick="fechar()">Fechar</button></div>`);
}
const NOME_SLOT = { cabeca: 'cabeça', armadura: 'armadura', pes: 'pés', montaria: 'montaria', capanga: 'capanga' };
function slotDe(k) { return k.slot === 'mao' ? (k.maos === 2 ? 'duas mãos' : 'uma mão') : NOME_SLOT[k.slot] || 'acessório'; }
// carta grande, com volta para a ficha do jogador
function verCartaJog(id, i) {
  const c = acharCarta(id); if (!c) return;
  const volta = `<button onclick="verJogador(${i})">← Voltar</button><button onclick="fechar()">Fechar</button>`;
  const m = meu(), q = E.jog[i], item = i !== m && m >= 0 && !E.fim && q.equip.some(k => k.id === id && k.tipo === 'item');
  if (!item) return abrir(cartaHTML(c, 'g') + `<div class="op">${volta}</div>`);
  let b = '', motivo = '';
  if (R.temCl(E.jog[m], 'ladino') && !R.aliados(E, m, i)) {
    motivo = naoRouba(m, c);
    b += `<button class="perigo" ${motivo ? 'disabled' : ''} onclick="telaRoubo('${id}',${i})">🗡️ Tentar roubar</button>`;
  }
  b += `<button class="pri" ${podeTrocar(m) && !R.fugindo(E, i) ? '' : 'disabled'} onclick="novaTroca(${i},null,'${id}')">🔄 Trocar</button>`;
  if (R.fugindo(E, m) || R.fugindo(E, i)) motivo = (motivo ? motivo + ' ' : '') + 'Na fuga não dá para trocar.';
  abrir(`<div class="menuCarta">${cartaHTML(c, 'g')}<div class="menuOp"><p class="sub">Item de <b>${esc(q.nome)}</b></p>${motivo ? `<p class="motivo">${motivo}</p>` : ''}<div class="op col">${b}${volta}</div></div></div>`);
}
// por que o Ladrão não pode roubar este item agora
function naoRouba(m, k) {
  return k.grande ? 'Item grande não dá para roubar.' : E.combate && R.emCombate(E, m) ? 'Você está lutando: não dá para roubar agora.' : !E.jog[m].mao.length ? 'Para roubar, você precisa de uma carta na mão para descartar.' : '';
}
// o Ladrão escolhe qual carta da mão gasta na tentativa
function telaRoubo(item, i) {
  const q = E.jog[i], k = q && q.equip.find(x => x.id === item);
  if (!k) { fechar(); return aviso('esse item já mudou de lugar'); }
  telaDescarte({ tit: `🗡️ Roubar ${esc(k.nome)} de ${esc(q.nome)}`, sub: 'Depois role o dado: <b>4 ou mais</b> rouba o item; menos que isso, você perde 1 nível.', rot: ['🎲', 'tentar'], acao: { t: 'roubar', alvo: i, item }, volta: `verCartaJog('${item}',${i})` });
}
function verJogador(i) {
  const p = E.jog[i], amp = k => `onclick="verCartaJog('${k.id}',${i})" title="Toque para ampliar"`;
  abrir(`<div class="perfilJ"><button class="figBt" onclick="verSkin(${i})" title="Ver o personagem em tamanho grande">${figHTML(p, i, 'gr')}<small>🔍 ampliar</small></button><div><h3><span class="${Apoio.cl(p)}">${esc(p.nome)}</span>${Apoio.selo(p)} ${p.sexo === 'f' ? '♀' : '♂'} — nível ${p.nivel}</h3><p class="sub">💪 ${esc(contaForca(i) || 'Força ' + R.forcaJog(E, i))}<br>${p.mao.length} ${p.mao.length === 1 ? 'carta' : 'cartas'} na mão${R.ehDev(p) ? '<br>💻 Dev do jogo' : ''}${p.bot && !p.ausente ? `<br>${Sabor.perso(R.personalidade(p))[0]} Bot ${Sabor.perso(R.personalidade(p))[1]}. ${Sabor.perso(R.personalidade(p))[2]}` : ''}</p></div></div>
  <div class="grade">${[...p.classes, ...p.racas, ...(p.super ? [p.super] : []), ...(p.mestico ? [p.mestico] : [])].map(k => cartaHTML(k, 'clic', amp(k))).join('')}
    ${p.equip.map(k => `<div class="itemSlot">${cartaHTML(k, 'clic' + (R.reqOk(p, k) ? '' : ' inativo'), amp(k))}<small>${slotDe(k)}${R.reqOk(p, k) ? '' : ' · não conta'}</small></div>`).join('')}
    ${!p.classes.length && !p.racas.length && !p.super && !p.mestico && !p.equip.length ? '<p class="tag">Nada na mesa.</p>' : ''}</div>
  ${naCesta(i) || Object.keys(MARCAS).some(k => p[k]) ? `<p class="efeitosJ"><b>Efeitos:</b> ${marcasHTML(p)}</p>` : ''}
  ${i !== meu() && meu() >= 0 && !E.fim && p.equip.length ? `<p class="sub">Toque num item para ${R.temCl(E.jog[meu()], 'ladino') && !R.aliados(E, meu(), i) ? 'ler, <b>roubar</b> ou trocar' : 'ler ou trocar'}.</p>` : ''}
  <div class="op">${i !== meu() && meu() >= 0 && !E.fim ? `<button class="pri" ${E.combate ? 'disabled title="Não dá para trocar durante uma luta"' : ''} onclick="novaTroca(${i})">${R.aliados(E, meu(), i) ? '🎁 Dar ou trocar itens' : '🔄 Propor troca'}</button>` : ''}<button onclick="fechar()">Fechar</button></div>`);
}
// o personagem com tudo o que está vestindo, em tamanho grande
// nome próprio de cada raça mista (chaves em ordem alfabética), só no personagem ampliado
const MISTAS = {
  anao_elfo: 'Elfanão', elfo_orc: 'Galã de Pântano', elfo_gnomo: 'Anjinho de Presépio', elfo_gnome: 'Papai Noel de Shopping', draconato_elfo: 'Capeta Hidratado', elfo_minotauro: 'Boi de Chapinha',
  anao_orc: 'Rolha de Esgoto', anao_gnomo: 'Meio Metro', anao_gnome: 'Anão de Jardim', anao_draconato: 'Churrasqueira Portátil', anao_minotauro: 'Boi Rebaixado', gnomo_orc: 'Abacatinho Azedo', gnome_orc: 'Repolho Vencido',
  draconato_orc: 'Calango Bombado', minotauro_orc: 'Boi da Cara Verde', gnome_gnomo: 'Fila Preferencial', draconato_gnomo: 'Capetinha', gnomo_minotauro: 'Bezerro Desmamado', draconato_gnome: 'Isqueiro do Vovô',
  gnome_minotauro: 'Boi Aposentado', draconato_minotauro: 'Churrasco Vivo',
};
function nomeRaca(p) {
  const r = [...new Set((p.racas || []).map(k => k.ra))], puro = r.map(k => R.RACAS[k][0]).join(' + ') || 'Humano', m = r.length === 2 && MISTAS[[...r].sort().join('_')];
  return `<p class="racaN"><b>${m || puro}</b>${m ? `<small>${puro}</small>` : ''}</p>`;
}
function verSkin(i) {
  const p = E && E.jog[i]; if (!p) return;
  abrir(`<div class="skinG">${figHTML(p, i, 'gg')}</div><h3>${esc(p.nome)}</h3>${nomeRaca(p)}<p class="sub">${p.equip.length ? 'Vestindo: ' + p.equip.map(k => esc(k.nome)).join(', ') + '.' : 'Sem itens equipados.'}</p>
  <div class="op">${i === meu() ? '' : `<button class="pri" onclick="verJogador(${i})">← Voltar</button>`}<button onclick="fechar()">Fechar</button></div>`);
  $('caixa').classList.add('larga');
}
let trocaSel = { dou: [], quero: [] };
// com quem trocar (id = item meu já escolhido, dele = item da outra pessoa)
function novaTroca(i, id, dele) { trocaSel = { dou: id ? [id] : [], quero: dele ? [dele] : [] }; telaTroca(i); }
function escolherTroca(id) {
  const m = meu(); if (m < 0 || !E) return;
  if (!podeTrocar(m)) return aviso(R.fugindo(E, m) ? 'a luta já virou fuga' : 'agora não');
  const outros = E.jog.map((q, i) => i).filter(i => i !== m && !R.fugindo(E, i));
  abrir(`<h3>🔄 Trocar com quem?</h3><p class="sub">Dá para trocar uma ou várias cartas de cada lado, ou dar de presente. A outra pessoa aceita ou recusa.</p>
  <div class="op col">${outros.map(i => `<button style="display:flex;align-items:center;justify-content:center;gap:8px" onclick="novaTroca(${i}, ${id ? "'" + id + "'" : 'null'})">${avatarHTML(E.jog[i], 'p')} ${esc(E.jog[i].nome)} <small>(${E.jog[i].equip.filter(k => k.tipo === 'item').length} itens na mesa)</small></button>`).join('')}</div>
  <div class="op"><button onclick="fechar()">Cancelar</button></div>`);
}
// tocar no item marca ou desmarca; pode marcar vários de cada lado
function marcarTroca(i, campo, id) { const L = trocaSel[campo]; trocaSel[campo] = L.includes(id) ? L.filter(x => x !== id) : [...L, id]; telaTroca(i); }
function telaTroca(i) {
  const m = meu(), p = E.jog[m], q = E.jog[i], caixa = $('caixa'), rola = caixa.querySelector('.trocaT') ? caixa.scrollTop : 0;
  const meus = [...p.mao, ...p.equip].filter(Boolean), deles = q.equip.filter(k => k.tipo === 'item');
  trocaSel.dou = trocaSel.dou.filter(id => meus.some(k => k.id === id)); trocaSel.quero = trocaSel.quero.filter(id => deles.some(k => k.id === id));
  const { dou, quero } = trocaSel, d = dou.length, r = quero.length;
  const lista = (L, campo) => L.map(k => `<div class="itemSlot ${trocaSel[campo].includes(k.id) ? 'sel' : ''}" onclick="marcarTroca(${i}, '${campo}', '${k.id}')">${cartaHTML(k, 'p clic')}<small>${p.mao.includes(k) ? 'na mão' : slotDe(k)}</small></div>`).join('');
  abrir(`<h3 class="trocaT">🔄 Troca com ${esc(q.nome)}</h3><p class="sub">Entra <b>qualquer carta</b> da sua mão, até as de subir nível, e os itens que você está usando. Marque <b>um ou vários</b> de cada lado. ${R.aliados(E, m, i) ? `Sem pedir nada, é presente e chega <b>na hora</b>: ${esc(q.nome)} é do seu time.` : `Sem pedir nada, é presente. ${esc(q.nome)} aceita ou recusa.`}</p>
  <p><b>Você dá${d ? ` (${d})` : ''}:</b></p><div class="grade">${lista(meus, 'dou') || '<p class="tag">Você não tem cartas para dar.</p>'}</div>
  <p><b>Você quer${r ? ` (${r})` : ''}:</b> <small class="sub">(opcional)</small></p><div class="grade">${lista(deles, 'quero') || '<p class="tag">' + esc(q.nome) + ' não tem itens na mesa.</p>'}</div>
  <div class="op">${botao(`🔄 Propor troca${d && r ? ` (${d} por ${r})` : ''}`, { t: 'propor', alvo: i, dou, quero }, 'pri' + (d && r ? '' : ' x'))}${botao('🎁 Só dar de presente', { t: 'propor', alvo: i, dou, presente: true }, d && !r ? '' : 'x')}<button onclick="fechar()">Cancelar</button></div>`);
  document.querySelectorAll('#caixa button.x').forEach(b => { b.disabled = true; b.classList.remove('x'); });
  caixa.scrollTop = rola;
}
// propostas de troca que chegam ou que eu fiz: as cartas aparecem de verdade e dá para ampliar
function cartasTroca(ids, tid, cls) { return R.listaIds(ids).map(id => { const k = acharCarta(id); return k ? cartaHTML(k, cls + ' clic', `onclick="verCartaTroca('${k.id}','${tid}')" title="Toque para ler"`) : ''; }).join(''); }
// na luta a proposta vira um botão, para não cobrir o combate
function botoesTroca(m) {
  if (!E.combate || E.fim) return '';
  return (E.trocas || []).filter(x => x.para === m || x.de === m).map(x => { const minha = x.de === m; return `<button class="bProp ${minha ? '' : 'nova'}" onclick="verTroca('${x.id}')" title="${minha ? 'Esperando resposta. Toque para ver ou cancelar.' : 'Toque para ver e responder.'}">${minha ? '⏳ Proposta' : `${R.listaIds(x.quero).length ? '🔄' : '🎁'} ${esc(E.jog[x.de].nome)}`}</button>`; }).join('');
}
function htmlTrocas(m) {
  if (E.combate) return '';
  const T = E.trocas || [], pede = x => R.listaIds(x.quero).length;
  const nomes = ids => R.listaIds(ids).map(id => { const k = acharCarta(id); return k ? esc(k.nome) : '?'; }).join(' + ');
  const lados = (x, a, b) => `<small class="trocaRes">${nomes(x.dou)}${pede(x) ? ' ⇄ ' + nomes(x.quero) : ''}</small><div class="trocaLados"><div><small>${a}</small><div class="trocaC">${cartasTroca(x.dou, x.id, 'p')}</div></div>${pede(x) ? `<i>⇄</i><div><small>${b}</small><div class="trocaC">${cartasTroca(x.quero, x.id, 'p')}</div></div>` : ''}</div>`;
  return T.filter(x => x.para === m).map(x => `<div class="oferta destaque troca"><span class="trocaTit">${pede(x) ? `🔄 <b>${esc(E.jog[x.de].nome)}</b> propõe uma troca` : `🎁 <b>${esc(E.jog[x.de].nome)}</b> quer te dar`}</span>${lados(x, 'Você recebe', 'Você entrega')}
    <div class="trocaB"><button class="mini" onclick="verTroca('${x.id}')">🔍 Ver cartas</button>${botao('Aceitar', { t: 'aceitarTroca', id: x.id }, 'mini pri')}${botao('Recusar', { t: 'recusarTroca', id: x.id }, 'mini')}</div></div>`).join('')
    + T.filter(x => x.de === m).map(x => `<div class="oferta troca"><span class="trocaTit">⏳ Esperando ${esc(E.jog[x.para].nome)} responder</span>${lados(x, pede(x) ? 'Você dá' : 'Presente', 'Você recebe')}<div class="trocaB">${botao('Cancelar', { t: 'cancelarTroca', id: x.id }, 'mini')}</div></div>`).join('');
}
// a proposta com as cartas em tamanho de leitura
function verTroca(id) {
  const x = E && (E.trocas || []).find(q => q.id === id), m = meu(); if (!x || (x.de !== m && x.para !== m)) return;
  const minha = x.de === m, outro = E.jog[minha ? x.para : x.de], pede = R.listaIds(x.quero).length;
  const lado = (tit, ids) => `<div class="trocaLado"><b>${tit}</b><div class="grade">${cartasTroca(ids, id, '')}</div></div>`;
  abrir(`<h3>${pede ? '🔄 Proposta de troca' : '🎁 Presente'} ${minha ? 'para' : 'de'} ${esc(outro.nome)}</h3><p class="sub">Toque numa carta para ler em tamanho grande.</p>
  <div class="trocaG">${lado(minha ? 'Você dá' : 'Você recebe', x.dou)}${pede ? '<i>⇅</i>' + lado(minha ? 'Você recebe' : 'Você entrega', x.quero) : ''}</div>
  <div class="op">${minha ? botao('Cancelar a proposta', { t: 'cancelarTroca', id }) : botao('✅ Aceitar', { t: 'aceitarTroca', id }, 'pri') + botao('Recusar', { t: 'recusarTroca', id }, 'perigo')}<button onclick="fechar()">${minha ? 'Fechar' : 'Decidir depois'}</button></div>`);
  $('caixa').classList.add('larga');
}
function verCartaTroca(id, tid) {
  const c = acharCarta(id); if (!c) return;
  abrir(cartaHTML(c, 'g') + `<div class="op"><button class="pri" onclick="verTroca('${tid}')">← Voltar à proposta</button><button onclick="fechar()">Fechar</button></div>`);
}
const botaoMostrar = id => `<button onclick="telaMostrar('${id}')">👁️ Mostrar carta</button>`;
function telaMostrar(id) {
  const m = meu(), p = E.jog[m], k = p && [...p.mao, ...p.equip, ...p.classes, ...p.racas].find(x => x.id === id); if (!k) return;
  abrir(`<div class="menuCarta">${cartaHTML(k, 'g')}<div class="menuOp"><h3>👁️ Mostrar para quem?</h3><p class="sub">A carta continua com você.</p><div class="op col">${botao('👥 Todos', { t: 'mostrar', id }, 'pri')}</div>
    <div class="mosL">${E.jog.map((q, i) => i === m ? '' : botao(`<span class="mosQ">${avatarHTML(q, 'p')} ${esc(q.nome)}</span>`, { t: 'mostrar', id, para: i })).join('')}</div><div class="op col"><button onclick="fechar()">Cancelar</button></div></div></div>`);
}
function botao(rotulo, acao, cls = '') { return `<button class="${cls}" onclick='executar(${JSON.stringify(acao).replace(/'/g, '&#39;')})'>${rotulo}</button>`; }
// já tem duas classes ou raças: devolve as duas, para a pessoa dizer qual sai
function duasCheias(p, k) {
  const cl = k.tipo === 'classe', L = cl ? p.classes : p.racas;
  return L.length > 1 && L.length >= (cl ? R.maxClasses(p) : R.maxRacas(p)) && !(cl ? R.temCl(p, k.cl) : R.temRa(p, k.ra)) ? L : null;
}
function menuMao(id) {
  const m = meu(); if (m < 0) return;
  const p = E.jog[m], k = p.mao.find(x => x.id === id); if (!k) return;
  const c = E.combate, minha = E.vez === m, part = c && R.emCombate(E, m), outros = E.jog.map((q, i) => i).filter(i => i !== m), mt = meta();
  let b = '', motivo = '';
  // caridade: a única coisa a fazer é doar
  if (E.fase === 'caridade' && minha && !c) {
    const alvo = E.jog[R.alvoCaridade(E, m)];
    return abrir(`<div class="menuCarta">${cartaHTML(k, 'g')}<div class="menuOp"><p class="motivo">${alvo ? `Cartas demais: a carta vai para ${esc(alvo.nome)}, ${quemRecebe()}.` : 'Cartas demais e ninguém tem espaço na mão: a carta vai para o descarte.'}</p>
      <div class="op col">${botao(alvo ? '🎁 Doar' : '🗑️ Descartar', { t: 'dar', id }, 'pri')}${botaoMostrar(id)}<button onclick="fechar()">Cancelar</button></div></div></div>`);
  }
  switch (k.tipo) {
    case 'item': { const r = R.podeEquipar(p, k), jt = p.mao.find(x => x.ef === 'jeitinho'); if (R.fugindo(E, m)) { motivo = 'A luta já virou fuga.'; break; } if (R.trocasPara(p, k).length) b += `<button class="pri" onclick="telaTrocaItem('${id}')">🔄 Equipar no lugar de outro</button>`; else if (r) motivo = 'Não dá para equipar: ' + r + '.'; else b += botao('Equipar', { t: 'equipar', id }, 'pri'); if (jt && !k.jeitinho && r) b += botao('🤞 Equipar com Jeitinho', { t: 'jogar', id: jt.id, item: id }, 'pri'); break; }
    case 'classe': case 'raca': if (R.fugindo(E, m)) motivo = 'A luta já virou fuga.'; else b += duasCheias(p, k) ? '<p class="sub">Você já tem duas. Qual sai?</p>' + duasCheias(p, k).map(x => botao(`Assumir e largar ${esc(x.nome)}`, { t: 'jogar', id, troca: x.id }, 'pri')).join('') : botao('Assumir', { t: 'jogar', id }, 'pri'); break;
    case 'masmorra': if (minha && !c && !E.partilha) b += botao('Levar todo mundo para lá', { t: 'jogar', id }, 'pri'); else motivo = 'Só dá para mudar de lugar no seu turno, fora das lutas.'; break;
    case 'nivel': { const ns = R.naoSobe(E, m, 'Carta de nível não serve para chegar ao nível'); if (ns) motivo = ns[0].toUpperCase() + ns.slice(1) + '.'; else b += botao('Subir 1 nível', { t: 'jogar', id }, 'pri'); break; }
    case 'maldicao': b += k.mal.dev ? botao('💻 Amaldiçoar a mesa toda', { t: 'jogar', id }, 'perigo') : `<p class="sub">Amaldiçoar quem?</p>` + E.jog.map((q, i) => R.aliados(E, m, i) ? '' : botao(esc(q.nome) + (i === m ? ' (você)' : ''), { t: 'jogar', id, alvo: i }, i === m ? '' : 'perigo')).join(''); break;
    case 'monstro': if (minha && E.fase === 'porta2' && !c) b += botao('Procurar encrenca', { t: 'jogar', id }, 'pri'); else if (c && !testar({ t: 'ilusao', id })) b += botao(`🎭 Fazer uma ilusão (+${k.nivel} de força)`, { t: 'ilusao', id }, 'pri'); else motivo = 'Monstros da mão servem para procurar encrenca no seu turno ou para jogar com Monstro Errante.'; break;
    case 'errante': if (c) { const ms = p.mao.filter(x => x.tipo === 'monstro'); b += ms.length ? '<p class="sub">Qual monstro entra na luta?</p>' + ms.map(x => botao(`${mini(x)} ${esc(x.nome)} (${x.nivel})`, { t: 'jogar', id, id2: x.id }, 'perigo')).join('') : ''; if (!ms.length) motivo = 'Você precisa de um monstro na mão.'; } else motivo = 'Só serve durante um combate.'; break;
    case 'reforco': if (c) b += c.monstros.map((x, i) => botao(`Jogar em ${esc(x.carta.nome)}`, { t: 'jogar', id, alvo: i, mid: x.carta.id }, k.bonus < 0 ? 'pri' : 'perigo')).join(''); else motivo = 'Só serve durante um combate.'; break;
    case 'especial':
      if (k.ef === 'jeitinho') {
        const its = [...(R.fugindo(E, m) ? [] : p.mao), ...p.equip].filter(x => x.tipo === 'item' && !x.jeitinho), falta = x => p.mao.includes(x) ? R.podeEquipar(p, x) : !R.reqOk(p, x);
        its.sort((x, y) => !!falta(y) - !!falta(x) || y.bonus - x.bonus);
        if (its.length) b += '<p class="sub">Prender em qual item?</p>' + its.map(x => botao(`${mini(x)} ${esc(x.nome)}${x.bonus ? ' +' + x.bonus : ''} <small>${p.mao.includes(x) ? 'da mão' : R.reqOk(p, x) ? 'na mesa' : 'parado na mesa'}</small>`, { t: 'jogar', id, item: x.id }, falta(x) ? 'pri' : '')).join(''); else motivo = 'Você não tem item para prender o Jeitinho.';
      }
      else if (k.ef === 'super' || k.ef === 'mestico') {
        const sp = k.ef === 'super';
        if (R.fugindo(E, m)) motivo = 'A luta já virou fuga.';
        else if (p[k.ef]) motivo = 'Você já tem essa carta na mesa.';
        else b += botao(sp ? 'Jogar (pode ter 2 classes)' : 'Jogar (pode ter 2 raças)', { t: 'jogar', id }, 'pri');
      }
      else b += botao('Jogar', { t: 'jogar', id }, 'pri');
      break;
    case 'uso':
      if (k.ef === 'anel') motivo = 'Essa carta age sozinha: cancela a próxima maldição que for mesmo afetar você. Deixe na mão.';
      else if (k.ef === 'dado' || k.ef === 'fumaca') { const s = c && R.saidasFuga(E, m); if (s) b += botao(`Usar para escapar de ${esc(s.m.carta.nome)}`, { t: 'fugaUsa', id }, 'pri'); else motivo = 'Guarde na mão. Na fuga, quando o dado falhar contra um monstro, você escolhe se usa esta carta para escapar dele.'; }
      else if (k.ef === 'bau') b += botao('Abrir', { t: 'jogar', id }, 'pri');
      else if (k.ef === 'roubaNivel') { const ns = R.naoSobe(E, m, 'Não serve para chegar ao nível'); if (ns) motivo = ns[0].toUpperCase() + ns.slice(1) + '.'; else b += outros.filter(i => E.jog[i].nivel > 1 && !(duplas() && R.aliados(E, m, i))).map(i => botao(`${coop() ? 'Pegar de' : 'Tirar de'} ${esc(E.jog[i].nome)} (${E.jog[i].nivel})`, { t: 'jogar', id, alvo: i }, 'pri')).join(''); }
      else if (!c) motivo = 'Só serve durante um combate.';
      else if (c.fuga && !['amizade', 'lampada', 'polimorfo'].includes(k.ef)) motivo = 'A luta já virou fuga: esta carta não serve mais.';
      else if (k.ef === 'duplicador') { if (part) b += botao('Usar', { t: 'jogar', id }, 'pri'); else motivo = 'Só quem está lutando pode usar.'; }
      else if (k.ef === 'amizade') b += botao('Acabar com a luta', { t: 'jogar', id }, 'pri');
      else if (k.ef === 'lampada' || k.ef === 'polimorfo') b += c.monstros.map((x, i) => botao(`Sumir com ${esc(x.carta.nome)}`, { t: 'jogar', id, alvo: i, mid: x.carta.id }, 'pri')).join('');
      else b += botao(`+${k.bonus} para os heróis`, { t: 'jogar', id, lado: 'her' }, 'pri') + (coop() ? '' : botao(`+${k.bonus} para os monstros`, { t: 'jogar', id, lado: 'mon' }, 'perigo'));
      break;
  }
  // poderes de classe gastam cartas da mão
  if (c && part) {
    if (R.temCl(p, 'barbaro') && !c.fuga) b += botao('🪓 Descartar para Fúria (+1)', { t: 'furia', id });
    if (R.temRa(p, 'draconato') && !testar({ t: 'baforada', id })) b += botao('🐲 Descartar para Baforada (+' + R.valorBafo(E) + ')', { t: 'baforada', id }, 'pri');
    if (R.temCl(p, 'bardo') && !motivoSerenata()) b += `<button onclick="telaSerenata('${id}')">🎵 Descartar para encantar um jogador (3+)</button>`;
    if (R.temCl(p, 'feiticeiro')) b += botao('🔮 Descartar para Voo (+1 na fuga)', { t: 'voo', id });
    if (R.temCl(p, 'clerigo') && !c.fuga && c.monstros.some(x => x.carta.mv)) b += botao('✨ Descartar para Expulsar (+3)', { t: 'expulsar', id });
  }
  if (c && !c.fuga && !part && R.temCl(p, 'ladino')) b += R.alvosPunhal(E, m).map(v => botao(`🗡️ Descartar para apunhalar ${esc(E.jog[v].nome)} (−2)`, { t: 'punhalada', id, alvo: v })).join('');
  if (c && !c.fuga && coop() && R.temCl(p, 'ladino') && !c.punhal[m + ':m']) b += botao('🗡️ Descartar para apunhalar o monstro (−2)', { t: 'punhalada', id });
  if (R.temCl(p, 'ladino') && !part && !coop()) b += `<button onclick="menuRoubo('${id}')">🗡️ Descartar para tentar roubar</button>`;
  if (k.valor > 0 && podeVender(m)) b += `<button onclick="telaVenda('${id}')">💰 Vender</button>`;
  if (podeTrocar(m)) b += `<button onclick="escolherTroca('${id}')">🔄 Trocar ou dar</button>`;
  b += botaoMostrar(id);
  // ninguém joga carta fora à toa: no seu turno, dá para doar
  if (!testar({ t: 'dar', id })) b += botao(`🎁 Doar para ${esc(E.jog[R.alvoCaridade(E, m)].nome)}`, { t: 'dar', id });
  abrir(`<div class="menuCarta">${cartaHTML(k, 'g')}<div class="menuOp">${motivo ? `<p class="motivo">${motivo}</p>` : ''}<div class="op col">${b}<button onclick="fechar()">Cancelar</button></div></div></div>`);
}
// soltou a carta em cima de alguém: usar nele, dar, trocar ou só mostrar
function menuSoltar(id, i) {
  const m = meu(), p = E.jog[m], q = E.jog[i], k = p && p.mao.find(x => x.id === id); if (!k || !q || i === m) return;
  const c = E.combate, nome = esc(q.nome), usa = [], da = [], poe = (L, rot, a, cls) => { if (!testar(a)) L.push(botao(rot, a, cls)); };
  const doaAgora = !testar({ t: 'dar', id }) && R.alvoCaridade(E, m) === i, caridade = E.fase === 'caridade' && E.vez === m && !c;
  if (k.tipo === 'maldicao') { if (k.mal.dev) poe(usa, '💻 Amaldiçoar a mesa toda', { t: 'jogar', id }, 'perigo'); else if (!R.aliados(E, m, i)) poe(usa, `💀 Amaldiçoar ${nome}`, { t: 'jogar', id, alvo: i }, 'perigo'); }
  else if (k.ef === 'roubaNivel' && !(duplas() && R.aliados(E, m, i))) poe(usa, `${coop() ? 'Pegar' : 'Tirar'} 1 nível de ${nome}`, { t: 'jogar', id, alvo: i }, 'pri');
  // quem está lutando: as cartas de luta também servem
  else if (c && R.emCombate(E, i) && (['reforco', 'errante'].includes(k.tipo) || k.tipo === 'uso' && !['bau', 'dado', 'fumaca', 'duplicador'].includes(k.ef))) Movel.jogadas(m, k).b.forEach(([rot, cls, a]) => { if (typeof a === 'object') poe(usa, rot, a, cls); else usa.push(`<button class="${cls}" onclick="menuMao('${id}')">${rot}</button>`); });
  let motivo = '';
  if (doaAgora) da.push(botao(`🎁 Doar para ${nome} <small>(chega na hora)</small>`, { t: 'dar', id }, usa.length ? '' : 'pri'));
  else if (caridade) motivo = R.alvoCaridade(E, m) == null ? 'Cartas demais e ninguém tem espaço na mão: arraste para o descarte.' : `Cartas demais: agora a doação vai para ${esc(E.jog[R.alvoCaridade(E, m)].nome)}, ${quemRecebe()}.`;
  else {
    const a = { t: 'propor', alvo: i, dou: [id], presente: true }, r = podeTrocar(m) ? testar(a) : 'espere a escolha que está na mesa';
    if (r) motivo = `Dar agora não dá: ${esc(r)}.`; else da.push(botao(`🎁 Dar para ${nome} <small>(${R.aliados(E, m, i) ? 'chega na hora' : 'precisa aceitar'})</small>`, a, usa.length ? '' : 'pri'));
  }
  if (!caridade && podeTrocar(m) && !R.fugindo(E, i)) da.push(`<button onclick="novaTroca(${i}, '${id}')">🔄 Trocar por algo</button>`);
  poe(da, '👁️ Só mostrar', { t: 'mostrar', id, para: i });
  // poderes que gastam uma carta e miram na pessoa
  const pod = [];
  if (R.temCl(p, 'ladino') && !coop()) {
    poe(pod, `🗡️ Descartar para apunhalar ${nome} (−2)`, { t: 'punhalada', id, alvo: i });
    if (q.equip.some(x => !testar({ t: 'roubar', id, alvo: i, item: x.id }))) pod.push(`<button onclick="menuRoubo('${id}', ${i})">🗡️ Descartar para tentar roubar</button>`);
  }
  if (R.temCl(p, 'bardo')) poe(pod, `🎵 Descartar para encantar ${nome} (3+)`, { t: 'serenata', id, alvo: i });
  abrir(`<div class="menuCarta">${cartaHTML(k, 'g')}<div class="menuOp"><h3 class="mosQ">${avatarHTML(q, 'p')} ${nome}</h3>${motivo ? `<p class="motivo">${motivo}</p>` : ''}<div class="op col">${usa.join('')}${da.join('')}${pod.join('')}<button onclick="fechar()">Cancelar</button></div></div></div>`);
}
function menuRoubo(id, so) {
  const m = meu(), alvos = E.jog.map((q, i) => [q, i]).filter(([q, i]) => i !== m && (so == null || i === so) && !R.aliados(E, m, i) && q.equip.some(k => !k.grande));
  abrir(`<h3>Roubar o quê?</h3><p class="sub">Role 4+ para roubar; se falhar, perde 1 nível. A carta escolhida é descartada.</p>
  ${alvos.map(([q, i]) => `<p><b>${esc(q.nome)}</b></p><div class="op">${q.equip.filter(k => !k.grande).map(k => botao(`${mini(k)} ${esc(k.nome)}`, { t: 'roubar', id, alvo: i, item: k.id })).join('')}</div>`).join('') || '<p>Ninguém tem item pequeno.</p>'}
  <div class="op"><button onclick="fechar()">Cancelar</button></div>`);
}
function telaExtras() {
  const p = E.jog[meu()], L = extrasDe(p); if (!L.length) return;
  abrir(`<h3>🎒 Acessórios e outros (${L.length})</h3><p class="sub">Todos estão equipados. Toque num item para ver, tirar ou trocar.</p><div class="grade">${L.map(k => cartaHTML(k, 'p clic ' + (R.reqOk(p, k) ? '' : 'inativo'), `onclick="menuEquip('${k.id}')"`)).join('')}</div><div class="op"><button onclick="fechar()">Fechar</button></div>`);
}
function menuEquip(id) {
  const p = E.jog[meu()], k = p.equip.find(x => x.id === id); if (!k) return;
  abrir(`<div class="menuCarta">${cartaHTML(k, 'g')}<div class="menuOp">${R.reqOk(p, k) ? k.jeitinho ? '<p class="sub">🤞 Com Jeitinho: ignora requisito e limite enquanto o item for seu.</p>' : '' : `<p class="motivo">${k.slot === 'cabeca' && R.temRa(p, 'minotauro') ? 'O chifre do Minotauro não deixa usar na cabeça' : 'Você não cumpre o requisito'}: este item não conta.</p>${p.mao.some(x => x.ef === 'jeitinho') ? botao('🤞 Prender o Jeitinho', { t: 'jogar', id: p.mao.find(x => x.ef === 'jeitinho').id, item: id }, 'pri') : ''}`}<div class="op col">${R.fugindo(E, meu()) ? '' : R.emCombate(E, meu()) ? '<p class="sub">Na luta não dá para só tirar. Para trocar, escolha outro item da sua mão.</p>' : botao('Guardar na mão', { t: 'desequipar', id })}${k.valor > 0 && podeVender(meu()) ? `<button onclick="telaVenda('${id}')">💰 Vender</button>` : ''}${botaoMostrar(id)}${!podeTrocar(meu()) ? '' : `<button onclick="escolherTroca('${id}')">🔄 Trocar ou dar</button>`}<button onclick="fechar()">Fechar</button></div></div></div>`);
}
function menuIdentidade(qual, id) {
  const p = E.jog[meu()], k = (qual === 'raca' ? p.racas : p.classes).find(x => x.id === id); if (!k) return;
  abrir(`<div class="menuCarta">${cartaHTML(k, 'g')}<div class="menuOp"><div class="op col">${botao('Largar ' + (qual === 'raca' ? 'raça' : 'classe'), { t: 'abandonar', qual, id }, 'perigo')}${botaoMostrar(id)}<button onclick="fechar()">Fechar</button></div></div></div>`);
}
let vendaSel = new Set();
function telaVenda(pre) {
  const p = E.jog[meu()]; vendaSel = new Set();
  // separa o que está na mão do que está vestido
  const item = (k, eq) => `<div class="vItem${eq ? ' eq' : ''}" data-id="${k.id}" onclick="marcarVenda(this)">${cartaHTML(k, 'p')}${eq ? '<span class="vEq">Equipado</span>' : ''}<div class="vPreco">${ic(`🪙 <b>${k.valor}</b>`)}</div></div>`;
  const grupo = (tit, L, eq) => { const v = L.filter(k => k.valor > 0); return v.length ? `<section class="vCol" style="flex-grow:${Math.max(2, Math.min(v.length, 6))}"><h4 class="vGr${eq ? ' eq' : ''}">${tit} <small>(${v.length})</small></h4>${v.map(k => item(k, eq)).join('')}</section>` : ''; };
  const itens = grupo('🎒 Na mão', p.mao, false) + grupo('🛡️ Equipados em você', p.equip, true);
  abrir(`<h3>💰 Vender itens</h3><p class="sub">Cada 1000 de ouro = 1 nível${coop() ? '' : duplas() ? deTime(' (menos o último da dupla)', ' (menos o último do trio)') : ` (não leva ao nível ${meta()})`}.${R.temRa(p, 'gnomo') && !p.vendeu ? ' Halfling: o item mais caro vale o dobro.' : ''}${p.feira ? ` ${esc(E.masm.nome)}: +${p.feira} de ouro nesta venda.` : ''}</p>
  <div class="venda">${itens || '<p>Nenhum item com valor.</p>'}</div>
  <p id="vTotal" class="sub">Total: 0 de ouro</p><div class="op"><button class="pri" id="bVend" disabled onclick="executar({t:'vender',ids:[...vendaSel]})">Vender</button><button onclick="fechar()">Cancelar</button></div>`);
  $('caixa').classList.add('larga');
  if (pre) { const el = document.querySelector(`.venda [data-id="${pre}"]`); if (el) { marcarVenda(el); el.scrollIntoView({ block: 'nearest' }); } }
}
function marcarVenda(el) {
  const id = el.dataset.id; vendaSel.has(id) ? vendaSel.delete(id) : vendaSel.add(id); el.classList.toggle('marc');
  const p = E.jog[meu()], cartas = [...p.mao, ...p.equip].filter(k => vendaSel.has(k.id)), t = R.totalVenda(p, cartas);
  // Halfling: a carta que vai valer o dobro mostra o preço dobrado
  const dob = R.temRa(p, 'gnomo') && !p.vendeu && cartas.length ? cartas.reduce((a, b) => b.valor > a.valor ? b : a) : null;
  document.querySelectorAll('.vItem').forEach(x => { const k = [...p.mao, ...p.equip].find(y => y.id === x.dataset.id), d = k === dob; x.classList.toggle('dobro', d); x.querySelector('.vPreco b').textContent = d ? `${k.valor * 2} (×2)` : k.valor; });
  $('vTotal').textContent = `Total: ${t} de ouro = ${Math.floor(t / 1000)} ${Math.floor(t / 1000) === 1 ? 'nível' : 'níveis'}`; $('bVend').disabled = t < 1000;
}

let abertoEm = 0;
function abrir(h) { if (E && !$('fundo').classList.contains('on')) chamaBase = textoAgora(); esconderDesfazer(); $('caixa').classList.remove('larga'); $('caixa').innerHTML = ic(h); $('fundo').classList.add('on'); Apoio.logo(); abertoEm = Date.now(); esconderTuto(); }
function fechar() { $('fundo').classList.remove('on'); setTimeout(tutorial, 300); }
$('fundo').addEventListener('click', e => { if (e.target === $('fundo') && E && Date.now() - abertoEm > 350) fechar(); });
function alternarSom() { Som.alternar(); telaMenu(); }
function alternarMusica() { Som.alternarMusica(); telaMenu(); }
// ===== Menu do topo: velocidade, som, registro, regras e sair =====
function volMenu(k, v) { Som.volume(k, v / 100); $('vol_' + k).textContent = v + '%'; if (k === 'efeitos') { clearTimeout(volMenu.t); volMenu.t = setTimeout(() => som('nivel'), 180); } }
function telaMenu() {
  const on = typeof ON !== 'undefined' && ON, conv = on && !ON.host, va = velAgora(), log = document.body.classList.contains('log-aberto');
  const barra = (k, rot, off) => `<label class="cfgVol ${off ? 'off' : ''}"><span>${rot}</span><input type="range" min="0" max="100" step="5" value="${Math.round(Som.volume(k) * 100)}" oninput="volMenu('${k}',+this.value)"><b id="vol_${k}">${Math.round(Som.volume(k) * 100)}%</b></label>`;
  abrir(`<div class="cfg"><h3>⚙️ ${E ? 'Menu' : 'Configurações'}</h3>
  <h4>Velocidade</h4><div class="cfgVel">${Object.entries(VEL).map(([k, v]) => `<button class="${k === va ? 'pri' : ''}" ${conv || Aula.on ? 'disabled' : ''} onclick="mudarVel('${k}');telaMenu()">${v[2]}</button>`).join('')}</div>
  <p class="sub">${Aula.on ? 'Na aula a velocidade é sempre a normal.' : conv ? 'Na sala online vale a velocidade do anfitrião.' : on ? 'Você é o anfitrião: vale para todos da sala.' : 'Tempo dos bots, das cenas e dos avisos.'}</p>
  ${animMenu()}
  ${Dado.menu()}
  <h4>Som</h4>${barra('musica', '🎵 Música', Som.mudo || Som.musicaOff)}${barra('efeitos', '🎺 Efeitos', Som.mudo)}
  <div class="op"><button onclick="alternarMusica()">${Som.musicaOff ? 'Ligar música' : 'Desligar música'}</button><button onclick="alternarSom()">${Som.mudo ? 'Ligar todo o som' : 'Silenciar tudo'}</button>${Celular.botoes()}</div>
    ${E ? `<h4>Partida</h4><div class="op"><button onclick="alternarLog();fechar()">📜 ${log ? 'Esconder registro' : 'Mostrar registro'}</button><button onclick="mostrarRegras()">📖 Regras</button></div>` : ''}
  <div class="op cfgFim"><button class="pri" onclick="voltarDoMenu()">${E ? 'Voltar ao jogo' : 'Voltar'}</button>${E || on ? `<button class="perigo" onclick="confirmarSaida()">${on ? 'Sair da sala' : 'Sair da partida'}</button>` : ''}</div></div>`);
}
function voltarDoMenu() { if (E) fechar(); else if (typeof ON !== 'undefined' && ON) desenharSala(); else telaInicio(); }
function confirmarSaida() {
  const on = typeof ON !== 'undefined' && ON;
  abrir(`<h3>${on ? 'Sair da sala?' : 'Sair da partida?'}</h3><p class="sub">${on ? (E && !E.fim ? 'Um bot joga no seu lugar. Dá para voltar pelo mesmo código da sala.' : 'Você volta para a tela inicial.') : 'A partida contra os bots não fica salva.'}</p>
  <div class="op"><button class="pri" onclick="telaMenu()">Ficar</button><button class="perigo" onclick="${on ? 'sairOnline()' : 'telaInicio()'}">Sair</button></div>`);
}
addEventListener('click', e => { if (e.target.closest && e.target.closest('button')) som('clique'); }, true);
addEventListener('resize', () => { clearTimeout(arrumarLeque.t); arrumarLeque.t = setTimeout(() => { arrumarLeque(); tutorial(); }, 120); });

// ===== Menu e fim =====
// modos de jogo: ícone, nome e resumo
const MODOS = { '': ['⚔️', 'Clássico', 'Cada um por si: vence quem chegar ao nível 10.'], duplas: ['🤝', 'Duplas', 'Times de 2: vence a dupla que juntar 18 níveis.'], trio: ['🛡️', 'Trio', 'Times de 3 (6 na mesa): vence o trio que juntar 27 níveis.'], coop: ['👑', 'Todos Juntos', 'A turma inteira contra a Masmorra e o Chefão dela.'] };
const guardado = (k, padrao) => { try { return localStorage.getItem('masmorrada.' + k) || padrao; } catch (e) { return padrao; } };
const modoGuardado = () => MODOS[guardado('modo', '')] ? guardado('modo', '') : '';
const botoesModo = (atual, fn) => `<div class="modos">${Object.entries(MODOS).map(([k, v]) => `<button class="${k === atual ? 'pri' : ''}" onclick="${fn}('${k}')"><span>${v[0]}</span><b>${v[1]}</b><small>${v[2]}</small></button>`).join('')}</div>`;
const txtCurta = modo => (modo === 'coop' ? 'o Chefão chega antes e mais fraco' : modo === 'duplas' ? 'a dupla vence com 14 níveis' : modo === 'trio' ? 'o trio vence com 21 níveis' : 'vence no nível 8') + '; todos podem ter 2 raças e 2 classes';
function escolherModo(k) {
  guardarPerfil(); localStorage.setItem('masmorrada.modo', k); localStorage.setItem('masmorrada.curta', $('nCurta').checked ? '1' : '0');
  if ($('nTuto').checked && tutoVistos.pular) tutoVistos = {}; else if (!$('nTuto').checked) tutoVistos.pular = 1;
  telaInicio();
}
function telaInicio() {
  Aula.desligar(); E = null; fimMostrado = false; ultimoN = -1; desenhar(); $('msg').textContent = '';
  const nome = localStorage.getItem('masmorrada.nome') || 'Você', sx = localStorage.getItem('masmorrada.sexo') || 'm', curta = localStorage.getItem('masmorrada.curta') === '1';
  // duplas: 4 ou 6 na mesa, então 3 ou 5 bots; trio: sempre 6 na mesa
  const modo = modoGuardado(), dif = guardado('dif', 'normal'), opBots = modo === 'trio' ? [5] : modo === 'duplas' ? [3, 5] : [1, 2, 3, 4, 5], nb = opBots.includes(+guardado('bots', 3)) ? +guardado('bots', 3) : opBots.includes(3) ? 3 : 5;
  if (Movel.on) { abrir(Movel.inicio({ nome, sx, curta, modo, dif, opBots, nb })); return; }
  abrir(`<div class="inicio"><h2 class="logo">MASMORRADA</h2><p class="sub">Uma masmorra cheia de monstros ridículos. Arrume equipamento, encare o que sair de cada porta, fuja quando precisar e seja o primeiro a chegar ao nível máximo.</p>
  ${botoesModo(modo, 'escolherModo')}
  <div class="form"><label>Seu nome <input id="nNome" value="${esc(nome)}" maxlength="14" size="12"></label>
  <label>Herói <select id="nSexo"><option value="m" ${sx === 'm' ? 'selected' : ''}>♂ Homem</option><option value="f" ${sx === 'f' ? 'selected' : ''}>♀ Mulher</option></select></label>
  <label>${modo === 'coop' ? 'Companheiros' : modo === 'duplas' || modo === 'trio' ? 'Bots na mesa' : 'Adversários'} <select id="nBots">${opBots.map(i => `<option ${i === nb ? 'selected' : ''}>${i}</option>`).join('')}</select></label>
  ${modo === 'coop' ? `<label>Dificuldade <select id="nDif">${Object.entries(DIF_NOME).map(([k, v]) => `<option value="${k}" ${k === dif ? 'selected' : ''}>${v}</option>`).join('')}</select></label>` : ''}
  <label>Velocidade <select id="nVel" onchange="mudarVel(this.value)">${Object.entries(VEL).map(([k, v]) => `<option value="${k}" ${k === vel ? 'selected' : ''}>${v[2]}</option>`).join('')}</select></label>
  <label class="chk"><input type="checkbox" id="nCurta" ${curta ? 'checked' : ''}> Partida curta (${txtCurta(modo)})</label>
  <label class="chk"><input type="checkbox" id="nTuto" ${tutoVistos.pular ? '' : 'checked'}> Dicas de tutorial</label></div>
  ${Celular.dica()}<div class="op"><button class="pri grande" onclick="iniciar()">${modo === 'coop' ? '👑 Jogar com bots' : modo === 'duplas' ? '🤝 Jogar em dupla com um bot' : modo === 'trio' ? '🛡️ Jogar em trio com dois bots' : '⚔️ Jogar contra bots'}</button><button onclick="telaOnline()">🌐 Online</button><button class="${Aula.feita() ? '' : 'pri '}bAula" onclick="Aula.comecar()">🎓 Aprender a jogar</button><button onclick="telaConquistas()">🏅 Conquistas</button>${Apoio.botao('', '❤️ Apoiar')}<button onclick="guardarPerfil();telaMenu()">⚙️ Configurações</button><button onclick="mostrarRegras(true)">📖 Regras</button><a class="botao" href="cartas/" target="_blank" rel="noopener">🃏 Cartas</a>${Celular.botoes()}</div></div>`);
}
const NOMES_BOT = ['Brutus', 'Dona Zica', 'Tobias', 'Maga Lu', 'Seu Juca', 'Pipoca'];
function guardarPerfil() { const n = ($('nNome').value.trim() || 'Você').slice(0, 14); localStorage.setItem('masmorrada.nome', n === 'Você' ? '' : n); localStorage.setItem('masmorrada.sexo', $('nSexo').value); return { nome: n, sexo: $('nSexo').value }; }
function iniciar() {
  const eu_ = guardarPerfil(), n = +$('nBots').value, curta = $('nCurta').checked;
  localStorage.setItem('masmorrada.curta', curta ? '1' : '0');
  if ($('nTuto').checked && tutoVistos.pular) tutoVistos = {}; else if (!$('nTuto').checked) tutoVistos.pular = 1;
  guardarTuto();
  const bots = [...NOMES_BOT].sort(() => Math.random() - .5).slice(0, n).map(nome => ({ nome, bot: true }));
  const modo = modoGuardado(), dif = $('nDif') ? $('nDif').value : 'normal', cfg = [{ ...eu_, bot: false }, ...bots];
  if (modo !== 'trio') localStorage.setItem('masmorrada.bots', n); if ($('nDif')) localStorage.setItem('masmorrada.dif', dif);
  // times: você e os primeiros bots são o time Azul
  if (modo === 'duplas' || modo === 'trio') cfg.forEach((c, i) => { c.time = Math.floor(i / (modo === 'trio' ? 3 : 2)); });
  E = R.novoEstado(cfg, modo === 'coop' ? { modo, dif, curta } : modo === 'duplas' ? { modo, curta, alvo: curta ? 14 : 18 } : modo === 'trio' ? { modo, curta, alvo: curta ? 21 : 27 } : curta ? { curta, meta: 8 } : undefined); fimMostrado = false; ultimoN = -1; fechar(); desenhar();
  som('embaralhar');
}
// quem abriu o apoio no fim da partida volta para o resultado
const voltarTela = () => E && E.fim ? mostrarFim() : telaInicio();
function mostrarFim() {
  fimMostrado = true; const V_ = vencedores(), dp = duplas(), ord = E.jog.map((p, i) => [p, i]).sort((a, b) => V_.includes(b[1]) - V_.includes(a[1]) || (dp ? R.somaTime(E, b[1]) - R.somaTime(E, a[1]) || a[0].time - b[0].time : 0) || b[0].nivel - a[0].nivel);
  const on = typeof ON !== 'undefined' && ON;
  const sub = coop() ? `<p class="sub">${E.derrota ? `A turma ficou sem vidas${E.chefeAberto ? ` diante de ${esc(E.chefe.nome)}` : ' antes de achar o Chefão'}.` : `Sobraram ${E.vidas} de ${E.vidasMax} vidas.`} Dificuldade ${DIF_NOME[E.dif] || 'Normal'} · ${E.turnos} turnos · Fúria +${E.furia}.</p>`
    : dp ? `<p class="sub">${Array.from({ length: nTimes() }, (_, t) => `${nomeTime(t)}: ${R.somaTime(E, E.jog.findIndex(p => p.time === t))}`).join(' · ')} (meta ${E.alvo})</p>` : '';
  abrir(`<h2 class="fimT">${E.derrota ? '☠️' : '🏆'} ${txtVenceu()}</h2>${Apoio.opiniao()}${sub}${Trofeus.html()}${Revanche.html()}<div class="placares">${ord.map(([p, i], k) => `<div class="placar ${i === meu() ? 'eu' : ''} ${dp ? 'tm' + p.time : ''}"><span>${E.modo ? (dp ? '<i class="tmB"></i> ' : '') : (V_.includes(i) ? 1 : k + 1) + 'º '}${avatarHTML(p, 'p')} ${esc(p.nome)}</span><b>nível ${p.nivel}</b><small class="hist">${esc(historia(i))}</small></div>`).join('')}</div>
  <div class="op"><button onclick="${on ? 'sairOnline()' : 'telaInicio()'}">${on ? 'Sair da sala' : 'Mudar a mesa'}</button><button onclick="fechar()">Ver mesa</button></div>`);
}
function mostrarRegras(voltar) {
  const mt = meta();
  abrir(`<h3>Regras</h3><div id="regras">
  ${E ? '' : '<div class="op"><button class="pri" onclick="Aula.comecar()">🎓 Aprender jogando</button></div>'}
  <p>Todos começam no <b>nível 1</b> com 4 cartas de Porta e 4 de Tesouro. ${coop() ? 'Neste modo a turma vence junta, derrotando o Chefão (veja <b>Modos de jogo</b> abaixo).' : duplas() ? `Vence ${deTime('a dupla', 'o trio')} que juntar <b>${E.alvo} níveis</b> — e o último nível só vem derrotando um monstro.` : `Vence quem chegar ao <b>nível ${E ? mt : 10}</b>${E ? '' : ' (8 na partida curta)'} — e o último nível só vem derrotando um monstro.`}</p>
  <h4>Seu turno</h4><ol><li><b>Abra a porta</b>: a carta vira para cima. Monstro = luta. Maldição = pega você. Outra carta vai para a sua mão.</li>
  <li>Se não apareceu monstro: jogue um monstro da mão para <b>procurar encrenca</b>, ou <b>saqueie a sala</b> (pega 1 porta escondida).</li>
  <li><b>Troca</b>: a qualquer hora, até no meio da luta (menos para quem está fugindo), toque num jogador e proponha trocar (uma ou várias cartas de cada lado) ou dar de presente. Entra qualquer carta da mão (até as de subir nível) e os itens equipados; quem recebe vê as cartas antes de aceitar.</li>
  <li><b>Caridade</b>: no fim do turno, se tiver mais de 5 cartas (6 para Anão, e mais 2 na Churrascada Gaúcha), doe o excesso para quem está <b>pior na partida</b> e ainda tem espaço na mão. No seu turno também dá para doar antes disso, mas não dá para jogar carta fora à toa: carta só vai para o descarte quando você usa.</li></ol>
  <h4>Ficou para trás?</h4><p>Quem está mal ganha uma força (menos no Todos Juntos):</p><ul><li>🧺 <b>Cesta Básica</b>: quem está em último, longe do primeiro, ganha <b>1 tesouro</b> no começo do turno. O 🧺 no jogador mostra quem vai ganhar; toque nele para ver a conta. O que mais conta é o <b>nível</b>: cada 5 de força dos itens vale como 1 nível. A diferença precisa ser de 2 níveis ou mais. Nas <b>Duplas</b> e no <b>Trio</b>, vale o time: se o seu está em último, 2 níveis ou mais por pessoa atrás do primeiro, quem ganha é o mais fraco dele.</li>
  <li>😡 <b>Sangue nos Olhos</b>: cada luta sua que termina em fuga, escapando ou não, dá <b>+2 de força</b> na sua próxima luta, até +6. Vencer zera.</li></ul>
  <p><b>Online:</b> quem perde a conexão tem <b>1 minuto</b> para voltar antes de um bot assumir. Quem fica 1 minuto e meio parado quando é a vez de agir também ganha um bot jogando no lugar, até a pessoa voltar e mexer no jogo. Se fechar a página, é só abrir de novo: você volta direto para a mesa.</p>
  <p><b>A qualquer hora</b>, na sua vez ou não, e até no meio da luta: <b>vestir itens</b>, <b>vender itens</b> (1000 de ouro = 1 nível), assumir ou largar classe e raça, trocar cartas e usar cartas de nível. Quem já está <b>fugindo</b> não pode mais. Na sua luta (ou ajudando alguém), dá para vestir um item da mão ou trocar pelo que está no lugar dele, e a força muda na hora. Só não dá para <b>tirar um item sem pôr outro</b>. Se a força mudar na última chance, é preciso tocar em <b>Lutar!</b> de novo.</p>
  <h4>Combate</h4><p>Sua força = nível + itens. Precisa ser <b>maior</b> que a do monstro (empate é do monstro, menos para o Guerreiro). Vencendo, sobe 1 nível por monstro (2 nos grandes) e pega os tesouros. Antes do golpe final, os outros têm um tempo para atrapalhar ou oferecer ajuda.</p>
  <p>Perdendo, você pode <b>vestir um item</b> da mão, <b>pedir ajuda</b> (os outros oferecem ajuda em troca de tesouros; você aceita, recusa ou faz contraoferta) ou <b>fugir</b>: role um dado para cada monstro, na ordem que quiser; 5 ou 6 escapa. Se um dado falhar, dá para usar uma carta de fuga (Pó de Fumaça, Dado Viciado…) ou deixar o seu capanga no lugar; sem isso, você sofre a <b>coisa ruim</b> dele. Quem ajudou corre depois de você.</p>
  <p>Se a luta mudar (força do monstro ou de alguém), as ofertas de ajuda feitas antes <b>expiram</b> e precisam ser refeitas.</p>
  <p>Qualquer um pode jogar poções a favor de qualquer lado, reforçar o monstro, soltar um Monstro Errante e amaldiçoar alguém a qualquer hora.</p>
  <h4>Itens</h4><p>1 na cabeça, 1 armadura, 1 nos pés, até 2 mãos, 1 montaria, 1 capanga, acessórios sem limite e só 1 item grande (Anão pode mais). Item com requisito só conta para quem cumpre. O <b>Jeitinho</b> fica preso a um item e libera tudo isso para ele, até o item ser descartado, vendido, trocado ou roubado.</p>
  <h4>Masmorras</h4><p>Quando uma carta de <b>Masmorra</b> aparece, a mesa inteira muda de lugar e a regra dela vale para <b>todo mundo</b>, até outra masmorra entrar. Se ela sair da porta, o turno segue como se não houvesse monstro. Da mão, você joga no seu turno, fora das lutas. Toque na placa com o nome do lugar para reler a regra.</p>
  <h4>Classes e raças</h4><p>${Object.values(R.CLASSES).map(k => `<b>${mini({ nome: k[0], e: k[1] })} ${k[0]}</b>: ${k[2]}`).join('<br>')}</p><p>${Object.values(R.RACAS).map(k => `<b>${mini({ nome: k[0], e: k[1] })} ${k[0]}</b>: ${k[2]}`).join('<br>')}</p>
  <p>Super-Herói permite duas classes; Mestiço, duas raças (entram a qualquer hora fora da luta e ficam na mesa, mesmo que você ainda não tenha classe ou raça). Na <b>partida curta</b>, em qualquer modo, todo mundo já pode ter <b>2 raças e 2 classes</b>, e essas duas cartas ficam fora do baralho. Morrer tira a mão e os itens, mas você mantém nível, classe e raça.</p>
  <h4>Modos de jogo</h4><p><b>🤝 Duplas</b> (4 ou 6 na mesa): vence a dupla que juntar <b>18 níveis</b> (14 na partida curta); o último nível da dupla só vem derrotando um monstro. O parceiro entra na sua luta <b>de graça</b> e quem venceu divide os tesouros como quiser; com os dois na luta, o monstro ganha <b>+25% do nível dele</b> (arredondado para cima), sem dar tesouro a mais. Para a dupla <b>👹 na mira</b>, são <b>+50%</b>: os monstros têm raiva de quem tem a maior média (nível, mais 1 a cada 5 de força dos itens), conferida no começo de cada turno. Entre parceiros, dar itens é na hora, a caridade vai para o parceiro e ninguém amaldiçoa, rouba nem apunhala o outro.</p>
  <p><b>🛡️ Trio</b> (6 na mesa): igual às Duplas, mas são <b>dois times de 3</b>. Vence o trio que juntar <b>27 níveis</b> (21 na partida curta). Os dois parceiros podem entrar na mesma luta: com 2 na luta o monstro ganha <b>+25%</b> do nível dele e com os 3, <b>+50%</b>, sem tesouro a mais. Para o trio <b>👹 na mira</b>, são <b>+50%</b> e <b>+100%</b>.</p>
  <p><b>👑 Todos Juntos</b> (2 a 6): todo mundo no mesmo time. As cartas que só atrapalham (maldições, reforços de monstro, Monstro Errante) saem das portas e viram o <b>baralho da Masmorra</b>: ela joga uma no começo de cada luta (duas ou três com a Fúria alta), ou cochila. A turma divide as <b>vidas</b>: monstro que pega alguém tira 1 (2 se matar). Em cada luta <b>entra quem quiser</b>, de graça, e quem abriu a porta divide os tesouros; do segundo ajudante em diante, cada um deixa os monstros com <b>+3</b>, e se der errado todos os que entraram correm. A <b>Fúria</b> sobe com os turnos e dá bônus a todo monstro. Juntando os níveis pedidos, abre a <b>porta do Chefão</b>: quem está na vez escolhe quando enfrentar, a turma inteira luta junto e recuar custa 2 vidas. Derrotou o Chefão, a turma vence; sem vidas, a Masmorra vence. O Ladrão apunhala o monstro (−2) e o Companheiro Carioca pega um nível de um amigo.</p>
  <h4>Controles</h4><p>Toque no seu personagem para ver a sua ficha e, nela, toque nele de novo para ampliar. Toque num jogador e depois num item dele para ler, propor troca ou, se você for Ladrão, tentar roubar. Arraste uma carta da mão até onde quer jogar (monstro, lado dos heróis, seu boneco, o descarte ou o botão Vender). Solte em cima de um jogador para escolher: <b>usar</b> nele, <b>dar</b>, <b>trocar</b> ou só mostrar. Tocar numa carta abre as opções dela; em <b>Mostrar carta</b>, você escolhe se ela aparece para todos ou só para uma pessoa.</p>
  <h4>Créditos</h4><p class="creditos">Ilustrações: geradas com IA (Thrixel). Ícones: game-icons.net (CC BY 3.0). Sons e músicas: Kenney.nl, rubberduck, RandomMind (CC0).</p></div>
  <div class="op"><button onclick="${voltar || !E ? 'telaInicio()' : 'fechar()'}">Voltar</button></div>`);
}

// ----- começo -----
$('topo').innerHTML = ic($('topo').innerHTML); document.querySelector('.logT').innerHTML = ic(document.querySelector('.logT').innerHTML);
try { const l = localStorage.getItem('masmorrada.log'); document.body.classList.add(l === '0' ? 'log-fechado' : 'log-aberto'); } catch (e) { document.body.classList.add('log-aberto'); }
if (innerWidth <= 700 || Celular.celular) { document.body.classList.remove('log-aberto'); document.body.classList.add('log-fechado'); }
const p0 = new URLSearchParams(location.search).get('sala') || localStorage.getItem('masmorrada.sala');
if (p0 && /^[A-Z0-9]{1,8}$/.test(p0)) { telaInicio(); if (localStorage.getItem('masmorrada.sala') === p0) voltarSozinho(p0); else perguntarSala(p0); }
else telaInicio();
// ilustrações pintadas: baixa tudo aos poucos depois que a página abriu
if (Arte.baixarPinturas) setTimeout(Arte.baixarPinturas, 1500);
