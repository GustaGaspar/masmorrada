// ===== Menos interrupção: leitura protegida, avisos no canto e quantidade de animações =====
const ANIM = { todas: ['Completas', 'Tudo vira cena, como antes.'], importantes: ['Importantes', 'Cena só para monstro, maldição, derrota e lutas. O resto vira um aviso no canto.'], minimas: ['Mínimas', 'Quase sem cenas: só o que acontece com você.'] };
let anim = (() => { try { const v = localStorage.getItem('masmorrada.anim'); return ANIM[v] ? v : 'importantes'; } catch (e) { return 'importantes'; } })();
function mudarAnim(v) { anim = ANIM[v] ? v : 'importantes'; try { localStorage.setItem('masmorrada.anim', anim); } catch (e) { /* sem armazenamento */ } }
const animMenu = () => `<h4>Animações</h4><div class="cfgVel cfgAnim">${Object.entries(ANIM).map(([k, v]) => `<button class="${k === anim ? 'pri' : ''}" onclick="mudarAnim('${k}');telaMenu()">${v[0]}</button>`).join('')}</div><p class="sub">${ANIM[anim][1]} Vale só para você.</p>`;
const naSala = () => typeof ON !== 'undefined' && !!ON;

// ===== Leitura: 2 = janela aberta, 1 = olhando ou arrastando uma carta da mão, 0 = livre =====
let olha = '', olhaT = 0;
function lendo() {
  const S = V || E; if (!E || !S || S.fim) return 0;
  if ($('fundo').classList.contains('on')) return 2;
  const el = document.querySelector('#leque .carta.espia') || (!Movel.on && document.querySelector('#leque .carta:hover')), k = arr && arr.ativo ? 'arrasta' : el ? el.dataset.cid : '';
  if (k !== olha) { olha = k; olhaT = Date.now(); }
  // carta esquecida debaixo do mouse não segura a mesa para sempre
  return k && Date.now() - olhaT < (Movel.on || k === 'arrasta' ? 15000 : 6000) ? 1 : 0;
}

// ===== Cena grande espera a leitura acabar =====
let seg = null, segDesde = 0;
const segurando = () => !!seg && Date.now() < seg.ate;
// no online a mesa não para: espera no máximo 20 s
function segurar(txt, urg) {
  const ag = Date.now(); if (!segDesde) segDesde = ag;
  if (naSala() && ag - segDesde > 20000) { seg = null; return false; }
  seg = { txt, urg, ate: ag + 700 }; pintarChama(); return true;
}
// a próxima mudança tem cena que cobriria a leitura?
function esperaLeitura(it) {
  const l = ant ? lendo() : 0; if (!l || (l === 1 && it.meu)) return false;
  if (it.ver === undefined) it.ver = precisaVer(it.s);
  const v = it.ver; if (!v || (l === 2 && !v.segura)) return false;
  return segurar(v.txt, v.urg);
}
function precisaVer(s) {
  const real = E; E = s;
  try {
    const m = meu(), ev = eventos(ant, m); if (!ev) return null;
    reduzir(ev, m);
    const de = i => i === m ? 'Você' : E.jog[i].nome, c = E.combate, minha = !!c && m >= 0 && R.emCombate(E, m), r = (txt, urg) => ({ txt, urg, segura: true });
    if (ev.fim) return r('A partida acabou!', true);
    if (ev.maldicao) return r('Jogaram uma maldição em você!', true);
    if (ev.morri || ev.dano) return r('Aconteceu algo com você!', true);
    if (ev.mostra) return r(ev.mostra.j === m ? 'Sua carta está sendo mostrada' : `${E.jog[ev.mostra.j].nome} quer mostrar uma carta`, true);
    if (ev.dado && ev.dado.j === m) return r('Hora do seu dado!', true);
    if (minha && (ev.lances.length || ev.combateNovo)) return r(ev.combateNovo ? 'Sua luta começou!' : 'Mexeram na sua luta!', true);
    if (ev.cenaPorta && ev.porta.c.tipo === 'monstro') return r(`${de(E.vez)} achou ${ev.porta.c.nome}!`, E.vez === m);
    if (ev.cenaLuta) return r(`${de(c.quem)} foi lutar contra ${c.monstros[0].carta.nome}!`, false);
    if (ev.cenaPorta || ev.maldicoes.length || ev.cenas.length || ev.linhas.some(l => /não escapou/.test(l))) return { txt: 'Tem uma cena esperando', urg: false, segura: false };
    return null;
  } catch (e) { return null; } finally { E = real; }
}
// cena já marcada para daqui a pouco: anda junto com a leitura
function adiarCena(ms) {
  cenaAte += ms; mostrandoAte += ms; palcoAte += ms;
  for (const p of malPend) { clearTimeout(p.timer); p.quando += ms; p.timer = setTimeout(p.fn, Math.max(0, p.quando - Date.now())); }
}
function esperaLer() {
  if (lendo() !== 2 || !segurar('Tem uma cena esperando', true)) return false;
  adiarCena(300); return true;
}

// ===== Botão piscando em cima da carta: precisam de você =====
let chamaBase = '';
const textoAgora = () => { try { return comV(precisoAgir); } catch (e) { return ''; } };
function pintarChama() {
  let el = $('chama'); const l = lendo(), s = segurando() ? seg : null; let txt = '', urg = false;
  if (s && l) { txt = s.txt; urg = s.urg; }
  else if (l === 2) { const t = textoAgora(); if (!t) chamaBase = ''; else if (t !== chamaBase) { txt = t; urg = true; } }
  if (!txt) { if (el) el.classList.remove('on'); return; }
  if (!el) { el = document.createElement('button'); el.id = 'chama'; el.onclick = atenderChama; document.body.appendChild(el); void el.offsetWidth; }
  const h = ic(`<span>${esc(txt)}</span><small>${l === 2 ? 'Fechar e ver' : 'Ver agora'}</small>`);
  if (el._t !== h) { el._t = h; el.innerHTML = h; if (urg) som('alerta', 'vez'); }
  el.classList.toggle('urg', urg); el.classList.add('on');
}
function atenderChama() {
  const m = meu(), t = !segurando() && E && !E.combate && (E.trocas || []).find(x => x.para === m);
  if (Movel.on) Movel.largar(); olhaT = 0; fechar(); vigiaLer(); if (t) verTroca(t.id);
}
let lia = 0;
function vigiaLer() {
  if (!E) { seg = null; segDesde = 0; lia = 0; if ($('chama')) $('chama').classList.remove('on'); limparNotas(); return; }
  const l = lendo();
  if (!l) { segDesde = 0; if (lia) { seg = null; lia = 0; tocarFila(); } }
  lia = l; pintarChama(); andaNotas();
}
// proposta de troca abre sozinha só com a tela livre; com carta aberta, o botão chama
function abrirTroca(id, n = 0) {
  if (!E || !(E.trocas || []).some(t => t.id === id)) return;
  const l = lendo(); if (l === 2) return;
  if (l === 1 && n < 40) return setTimeout(abrirTroca, 400, id, n + 1);
  calarNarra(); verTroca(id);
}

// ===== O que vira cena e o que vira aviso pequeno =====
const CENA_PEQ = ['virou', 'nivel', 'jeito', 'duplo', 'bau', 'milagre'];
const LINHA_PEQ = / equipou | agora é | vendeu | descartou | doou | largou | saqueou a sala| subiu 1 nível| recusou a troca| tem cartas demais|: agora pode ter duas | usou .+ e subiu para o nível /;
function reduzir(ev, m) {
  const p = ev.porta && ev.porta.c, minha = E.vez === m, poucas = anim === 'minimas', luta = !!E.combate, meuI = x => x.i === m || x.q === m;
  ev.minis = [];
  if (ev.quieto) { ev.cenaPorta = ev.cenaLuta = false; ev.maldicoes = []; ev.cenas = []; ev.lances = []; ev.jogadas = []; ev.mostra = null; ev.pequeno = true; return; }
  const chefao = luta && E.combate.chefe;
  ev.cenaPorta = !!p && (anim === 'todas' || (poucas ? !!p.chefe : p.tipo === 'monstro' || p.tipo === 'masmorra' || minha));
  ev.cenaLuta = !!ev.combateNovo && !ev.porta && (!poucas || !!chefao);
  if (anim === 'todas') { ev.tela = temTela(ev); return; }
  ev.cenas = ev.cenas.filter(x => {
    const peq = CENA_PEQ.includes(x.tipo) || (poucas ? !meuI(x) : x.tipo === 'nivelDe' && !meuI(x));
    if (peq && x.k) ev.minis.push({ i: x.i, k: x.k, sm: CENA_CARTA[x.tipo][2] });
    return !peq;
  });
  ev.jogadas.forEach(j => ev.minis.push({ i: j.i, k: j.k })); ev.jogadas = [];
  if (poucas) { ev.maldicoes = ev.maldicoes.filter(x => x.alvo === m || x.todos); ev.lances.calmo = true; ev.minis = []; }
  ev.tela = temTela(ev);
  ev.pequeno = !ev.tela && !ev.combateNovo && !ev.combateFim && !ev.dado && !ev.fim && !ev.dano && !ev.mostra && (!luta || (ev.linhas.length > 0 && ev.linhas.every(l => LINHA_PEQ.test(l))));
}
const temTela = ev => !!(ev.cenaPorta || ev.cenaLuta || ev.maldicoes.length || ev.cenas.length || (ev.lances.length && !ev.lances.calmo));
// a carta aparece pequena em cima do jogador e entra nele
function miniCarta(x, atraso) {
  setTimeout(() => {
    if (!E || !E.jog[x.i]) return;
    const eu_ = x.i === meu(), sc = Sabor.somCarta(x.k); if (x.sm) som(sc ? 'fx:' + sc : x.sm, 'carta');
    const a = eu_ ? (Movel.on ? document.querySelector('.palcoF') || document.querySelector(`[data-nv="${x.i}"]`) : $('euFicha')) : $('op' + x.i), r = a && a.getBoundingClientRect();
    if (!r || !r.width || lendo() === 2) return;
    const el = document.createElement('div'); el.className = 'miniC'; el.innerHTML = ic(cartaHTML(x.k, 'p')); $('fx').appendChild(el);
    const w = el.offsetWidth, h = el.offsetHeight, T = 1000 * Math.min(1.5, Math.max(.8, fator()));
    Object.assign(el.style, { left: Math.max(4, Math.min(innerWidth - w - 4, r.left + r.width / 2 - w / 2)) + 'px', top: Math.max(4, Math.min(innerHeight - h - 4, r.top + r.height / 2 - h / 2)) + 'px' });
    el.animate(CALMO.matches ? [{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .8 }, { opacity: 0 }] : [{ opacity: 0, transform: 'translateY(14px) scale(.7)' }, { opacity: 1, transform: 'none', offset: .22 }, { opacity: 1, transform: 'none', offset: .68 }, { opacity: 0, transform: 'scale(.25)' }], { duration: T, easing: 'ease-in-out', fill: 'both' }).onfinish = () => el.remove();
    if (!CALMO.matches) a.animate([{ transform: 'none' }, { transform: 'scale(1.03)', offset: .4 }, { transform: 'none' }], { duration: 420, delay: T * .8 });
  }, atraso);
}

// ===== Recados na barra de cima: nunca cobrem a mesa =====
const notas = [], pend = [];
const narraOn = () => $('narra').classList.contains('on');
// quantos recados cabem lado a lado
const cabem = () => Math.max(1, Math.min(3, Math.floor($('faixa').clientWidth / 380))) - (narraOn() ? 1 : 0);
function limparNotas() { pend.length = 0; while (notas.length) tirarNota(notas[0]); }
function tirarNota(n) {
  const k = notas.indexOf(n); if (k < 0) return; notas.splice(k, 1); clearTimeout(n.t);
  Object.assign(n.el.style, { left: n.el.offsetLeft + 'px', width: n.el.offsetWidth + 'px', position: 'absolute' });
  n.el.classList.remove('on'); setTimeout(() => n.el.remove(), 300); faixaOn();
}
const faixaOn = () => document.body.classList.toggle('naFaixa', notas.length > 0 || narraOn());
const ficaNota = n => { clearTimeout(n.t); n.t = setTimeout(() => tirarNota(n), (n.forte ? 5000 : 3000) + 900 * fator()); };
// g = { t: tipo, n: quantos, varios: texto quando junta, forte: alerta }: jogadas seguidas iguais viram um recado só
function nota(i, html, g = {}) {
  const v = g.t && [...notas, ...pend].find(n => n.i === i && n.g === g.t);
  if (v) { v.n += g.n || 1; v.html = g.varios ? g.varios(v.n) : html; if (v.el) { v.el.querySelector('span:last-child').innerHTML = ic(v.html); caber(v.el); ficaNota(v); } return; }
  // a vez de jogar só interessa enquanto é a atual
  if (g.t === 'vez') { notas.filter(n => n.g === 'vez').forEach(tirarNota); const k = pend.findIndex(n => n.g === 'vez'); if (k >= 0) pend.splice(k, 1); }
  pend.push({ i, html, g: g.t || '', n: g.n || 1, forte: !!g.forte });
  if (pend.length > 4) pend.splice(Math.max(0, pend.findIndex(n => !n.forte)), 1);
  andaNotas();
}
// texto comprido: letra menor para caber inteiro
function caber(el) { el.classList.remove('longa'); const s = el.querySelector('span:last-child'); if (s && s.scrollHeight > s.clientHeight + 3) el.classList.add('longa'); }
// mostra os que estão esperando; cada um fica um tempo mínimo na tela
function andaNotas() {
  while (pend.length && !document.querySelector('#chama.on')) {
    const max = cabem(); if (max < 1) return;
    if (notas.length >= max) { if (Date.now() - notas[0].em < (notas[0].forte ? 2600 : 1300)) return; tirarNota(notas[0]); continue; }
    const n = pend.shift(), p = n.i >= 0 && E && E.jog[n.i], el = document.createElement('div');
    el.className = 'nota' + (n.forte ? ' forte' : ''); el.innerHTML = `${p ? avatarHTML(p, 'p') : ''}<span>${ic(n.html)}</span>`;
    $('notas').appendChild(el); caber(el); void el.offsetWidth; el.classList.add('on');
    n.el = el; n.em = Date.now(); notas.push(n); ficaNota(n); faixaOn();
  }
}
function notaLinha(l) {
  const i = acharAtor([l]), p = E.jog[i]; if (!p) return nota(-1, esc(semIcone(l)));
  const N = esc(p.nome), so = (t, varios) => nota(i, esc(semIcone(l)), { t, varios });
  if (l.startsWith(p.nome + ' equipou ')) return nota(i, `${N} equipou ${esc(l.slice(p.nome.length + 9).replace(/ e guardou .+$|\.$/, ''))}`, { t: 'equip', varios: n => `${N} equipou ${n} itens` });
  if (/ descartou .+\.$/.test(l) && !/ressuscitou|labirinto|ao acaso|a mão/.test(l)) return so('desc', n => `${N} descartou ${n} cartas`);
  if (/ doou uma carta para /.test(l)) return so('doa', n => `${N} doou ${n} cartas`);
  if (/ largou .+\.$/.test(l)) return so('larga', n => `${N} largou ${n} cartas`);
  so('');
}
