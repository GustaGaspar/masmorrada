// Tela, bots e online da Masmorrada (as regras ficam em regras.js)
const $ = id => document.getElementById(id);
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const TIPO = { monstro: 'Monstro', maldicao: 'Maldição', classe: 'Classe', raca: 'Raça', reforco: 'Reforço', errante: 'Porta', especial: 'Porta', item: 'Item', uso: 'Uso único', nivel: 'Nível' };
const ehTes = c => ['item', 'uso', 'nivel'].includes(c.tipo);

let E = null, ultimoN = -1, ultimoDado = -1, ultimaVez = -1, ultimoLog = '', ultBot = 0, abertoMenu = null;

// ===== Cartas =====
function cartaHTML(c, cls = '', extra = '') {
  let info = '';
  if (c.tipo === 'monstro') info = `Nível ${c.nivel} · ${c.tes} ${c.tes > 1 ? 'tesouros' : 'tesouro'}${c.nv > 1 ? ` · +${c.nv} níveis` : ''}`;
  else if (c.tipo === 'item') info = (c.bonus ? `+${c.bonus} de força` : '') + (c.fugaB && !c.bonus ? `+${c.fugaB} na fuga` : '');
  else if (c.tipo === 'uso' && c.bonus) info = `+${c.bonus}`;
  const txt = c.tipo === 'monstro' ? `${c.esp ? '<b>' + esc(c.esp) + '</b> ' : ''}<i>Coisa ruim:</i> ${esc(c.txt)}` : esc(c.txt || '');
  return `<div class="carta ${ehTes(c) ? 'tes' : 'porta'} t-${c.tipo} ${cls}" ${extra} title="${esc(c.nome)}">
    <div class="ctp">${TIPO[c.tipo]}</div><div class="cn">${esc(c.nome)}</div><div class="ce">${c.e}</div>
    ${info ? `<div class="ci">${info}</div>` : ''}<div class="ct">${txt}</div>${c.valor ? `<div class="cv">${c.valor} 🪙</div>` : ''}</div>`;
}

// ===== Quem sou eu =====
function meu() { if (!E) return -1; return ON ? E.jog.findIndex(p => p.uid === eu.uid) : E.jog.findIndex(p => !p.bot); }
const souHost = () => !ON || ON.host;

// ===== Executar ações =====
function executar(a) {
  a.j = meu(); if (a.j < 0 || !E) return;
  fechar();
  if (souHost()) {
    const r = R.aplicar(E, a, Date.now());
    if (r) return aviso(r);
    desenhar();
  } else {
    // confere numa cópia antes de mandar para o anfitrião
    const copia = JSON.parse(JSON.stringify(E)), r = R.aplicar(copia, a, Date.now());
    if (r) return aviso(r);
    ON.ref.child('acoes').push({ ...a, uid: eu.uid }).catch(e => aviso('Falha ao enviar: ' + e.message));
  }
}
function aviso(t) { const el = $('aviso'); el.textContent = t[0].toUpperCase() + t.slice(1); el.classList.add('on'); clearTimeout(aviso.t); aviso.t = setTimeout(() => el.classList.remove('on'), 2600); }

// laço do anfitrião: tempo da última chance e jogadas dos bots
function passo() {
  if (!E || E.fim || !souHost()) { if (E && E.combate && E.combate.janela) desenharRelogio(); return; }
  const agora = Date.now(); let mudou = R.tique(E, agora);
  // "deixar passar" dos bots é na hora; as outras jogadas têm um intervalo para dar tempo de ver
  for (let i = 0; i < 12; i++) {
    const a = R.botAgir(E, agora); if (!a) break;
    if (a.t !== 'ok' && agora - ultBot < 1100) break;
    if (R.aplicar(E, a, agora)) break;
    mudou = true; if (a.t !== 'ok') { ultBot = agora; break; }
  }
  if (R.tique(E, agora)) mudou = true;
  if (mudou) desenhar(); else desenharRelogio();
}
setInterval(passo, 250);

// ===== Desenho =====
function desenhar() {
  if (!E) { ['outros', 'montes', 'arena', 'log', 'eu'].forEach(k => $(k).innerHTML = ''); return; }
  const m = meu(), eu_ = E.jog[m];
  sons();
  // outros jogadores
  $('outros').innerHTML = E.jog.map((p, i) => i === m ? '' : `<div class="op-j ${i === E.vez && !E.fim ? 'vez' : ''} ${E.combate && R.emCombate(E, i) ? 'luta' : ''}" onclick="verJogador(${i})">
    <div class="lin"><div class="nv">${p.nivel}<small>NÍVEL</small></div><b>${esc(p.nome)} ${p.sexo === 'f' ? '♀' : '♂'}${p.bot ? ' <small class="tag">bot</small>' : ''}</b><span class="tag" title="Força">💪${R.forcaJog(E, i)}</span><span class="tag" title="Cartas na mão">🂠${p.mao.length}</span></div>
    <div class="chips">${chipsJog(p)}</div></div>`).join('');
  // montes
  const minhaVez = E.vez === m && !E.fim;
  $('montes').innerHTML = `<div class="monte ${minhaVez && E.fase === 'inicio' ? 'clic' : ''}" onclick="${minhaVez && E.fase === 'inicio' ? "executar({t:'porta'})" : ''}" title="Portas"><div class="verso porta"><span>🚪</span>PORTAS<i>${E.portas.length}</i></div></div>
    <div class="monte" title="Tesouros"><div class="verso tes"><span>💰</span>TESOUROS<i>${E.tesouros.length}</i></div></div>`;
  $('arena').innerHTML = E.combate ? htmlCombate(m) : htmlMesa(m);
  // registro
  const lg = $('log'); lg.innerHTML = E.log.slice(-40).map(t => `<div>${esc(t)}</div>`).join(''); lg.scrollTop = lg.scrollHeight;
  $('msg').textContent = E.fim ? `${E.jog[E.venceu].nome} venceu!` : E.log[E.log.length - 1] || '';
  // eu
  $('eu').className = minhaVez ? 'vez' : '';
  $('eu').innerHTML = m < 0 ? '' : htmlEu(m, eu_);
  if (E.fim && !fimMostrado) mostrarFim();
  enviar();
}
function chipsJog(p) {
  return [...p.classes, ...p.racas].map(k => `<span class="chip cl">${k.e} ${esc(k.nome)}</span>`).join('') +
    (p.super ? '<span class="chip cl" title="Pode ter 2 classes">🦸</span>' : '') + (p.mestico ? '<span class="chip cl" title="Pode ter 2 raças">🧬</span>' : '') +
    p.equip.map(k => `<span class="chip ${R.reqOk(p, k) ? '' : 'inativo'}" title="${esc(k.nome)} (+${k.bonus})">${k.e}</span>`).join('') +
    (p.galinha ? '<span class="chip mal" title="Galinha na cabeça: −1">🐓</span>' : '') + (p.espelho ? '<span class="chip mal" title="Próxima luta só conta o nível">🪞</span>' : '') + (p.penal ? `<span class="chip mal" title="Próxima luta">${p.penal}</span>` : '');
}
function htmlMesa(m) {
  const p = E.jog[E.vez];
  let h = E.aberta ? cartaHTML(E.aberta.c, 'inativo') : '';
  if (E.fim) return h + `<div class="estado bom">🏆 ${esc(E.jog[E.venceu].nome)} venceu!</div>`;
  if (E.vez !== m) return h + `<div class="dica">Vez de <b>${esc(p.nome)}</b>${{ inicio: '', porta2: ': a porta já foi aberta', depois: ': terminando o turno', caridade: ': doando cartas' }[E.fase]}.</div>`;
  const dica = {
    inicio: 'Sua vez! Abra a porta (clique no monte de portas). Antes disso você pode equipar itens, assumir classe e raça ou vender itens.',
    porta2: 'Nenhum monstro apareceu. Jogue um monstro da sua mão para <b>procurar encrenca</b>, ou <b>saqueie a sala</b> (pega 1 porta escondida).',
    depois: 'Arrume seus itens e encerre o turno.',
    caridade: `Você tem cartas demais (limite ${R.limiteMao(E.jog[m])}). Clique nas cartas da mão para doar ao jogador de nível mais baixo.`,
  }[E.fase];
  return h + `<div class="dica">${dica}</div>`;
}
function htmlCombate(m) {
  const c = E.combate, H = R.forcaHerois(E), M = R.forcaMonstros(E), v = R.vence(E), part = R.emCombate(E, m), quem = E.jog[c.quem];
  const her = R.participantes(c).map(j => `<div>${esc(E.jog[j].nome)} <b>${R.forcaJog(E, j)}</b>${c.dobro[j] ? ' 👯' : ''}</div>`).join('') + (c.her ? `<div class="tag">efeitos ${c.her > 0 ? '+' : ''}${c.her}</div>` : '');
  const mons = c.monstros.map((x, i) => `<div>${cartaHTML(x.carta, 'clic', `onclick="verCarta(this)" data-c='${esc(JSON.stringify(x.carta))}'`).replace('</div>', `</div><div class="forca">${R.forcaMonstro(E, x)}</div>`)}
    ${x.ref.length ? `<div class="refs">${x.ref.map(r => r.e + ' ' + esc(r.nome)).join(', ')}</div>` : ''}</div>`).join('');
  let barra = '';
  if (c.janela) {
    const falta = Math.max(0, c.janela.ate - Date.now());
    barra += `<div style="width:260px"><div class="dica">${esc(quem.nome)} vai atacar! Última chance de atrapalhar.</div><div class="relogio" id="relogio" style="width:${falta / 90}%"></div></div>`;
    if (!part && m >= 0 && !c.janela.ok[m]) barra += `<button onclick="executar({t:'ok'})">Deixar passar</button>`;
  } else if (c.quem === m) {
    barra += `<button class="pri" ${v ? '' : 'disabled'} onclick="executar({t:'lutar'})">⚔️ Lutar!</button><button class="perigo" onclick="executar({t:'fugir'})">🏃 Fugir (dado 5+)</button>`;
    if (R.temCl(E.jog[m], 'feiticeiro') && c.monstros.length === 1) barra += `<button ${E.jog[m].mao.length >= 3 ? '' : 'disabled'} onclick="confirmarEncanto()">🔮 Encantar</button>`;
  }
  if (!part && m >= 0 && c.ajudante == null && !c.janela) {
    const t = R.tesourosCombate(E);
    barra += c.ofertas[m] != null ? `<span class="tag">Você ofereceu ajuda.</span>` :
      `<span class="oferta">🤝 Ajudar por <select id="pede">${Array.from({ length: t + 1 }, (_, i) => `<option>${i}</option>`).join('')}</select> tesouros <button class="mini" onclick="executar({t:'ajuda',pede:+$('pede').value})">Oferecer</button></span>`;
  }
  const ofertas = c.quem === m ? Object.keys(c.ofertas).map(k => `<div class="oferta">🤝 ${esc(E.jog[k].nome)} (força ${R.forcaJog(E, +k)}) ajuda por ${c.ofertas[k]} ${c.ofertas[k] === 1 ? 'tesouro' : 'tesouros'}
     <button class="mini pri" onclick="executar({t:'aceitar',de:${k}})">Aceitar</button><button class="mini" onclick="executar({t:'recusar',de:${k}})">Recusar</button></div>`).join('') : '';
  const estado = v ? `<div class="estado bom">Os heróis estão vencendo (${c.monstros.length > 1 ? c.monstros.length + ' monstros, ' : ''}${R.tesourosCombate(E)} tesouros em jogo)</div>` : `<div class="estado ruim">Os monstros estão vencendo</div>`;
  return `<div class="combate"><div class="lado her"><h4>HERÓIS</h4><div class="total">${H}</div><div class="herois">${her}</div></div>
    <div class="vs">×</div><div class="lado mon"><h4>MONSTROS</h4><div class="total">${M}</div><div class="mons">${mons}</div>${c.mon ? `<div class="tag">efeitos +${c.mon}</div>` : ''}</div></div>
    ${estado}${ofertas}<div class="barra">${barra}</div>
    <div class="dica">${part ? 'Use cartas da mão para se fortalecer, peça ajuda ou fuja.' : 'Clique nas cartas da sua mão para ajudar ou atrapalhar.'}</div>`;
}
function confirmarEncanto() {
  abrir(`<h3>🔮 Encantar o monstro?</h3><p class="sub">Você descarta a mão inteira, o monstro vai embora e você fica com os tesouros dele (sem ganhar nível).</p><div class="op">${botao('Encantar', { t: 'encantar' }, 'pri')}<button onclick="fechar()">Cancelar</button></div>`);
}
function desenharRelogio() { const el = $('relogio'), c = E && E.combate; if (el && c && c.janela) el.style.width = Math.max(0, c.janela.ate - Date.now()) / 90 + '%'; }
function htmlEu(m, p) {
  const minhaVez = E.vez === m && !E.fim, foraLuta = !E.combate || !R.emCombate(E, m);
  let ac = '';
  if (minhaVez && !E.combate) {
    if (E.fase === 'inicio') ac += `<button class="pri" onclick="executar({t:'porta'})">🚪 Abrir a porta</button>`;
    if (E.fase === 'porta2') ac += `<button class="pri" onclick="executar({t:'saquear'})">🔍 Saquear a sala</button>`;
    if (E.fase === 'depois') ac += `<button class="pri" onclick="executar({t:'fimTurno'})">Encerrar turno</button>`;
    if (['inicio', 'porta2', 'depois'].includes(E.fase) && p.nivel < 9) ac += `<button onclick="telaVenda()">💰 Vender itens</button>`;
  }
  const minhas = [...p.classes.map(k => ['classe', k]), ...p.racas.map(k => ['raca', k])];
  return `<div class="ficha"><div class="lin"><div class="nv">${p.nivel}<small>NÍVEL</small></div><div><b>${esc(p.nome)} ${p.sexo === 'f' ? '♀' : '♂'}</b><div class="tag">💪 Força ${R.forcaJog(E, m)} · Fuga +${R.bonusFuga(E, m)}</div></div></div>
    <div class="chips">${minhas.map(([q, k]) => `<span class="chip cl" style="cursor:pointer" onclick="menuIdentidade('${q}','${k.id}')">${k.e} ${esc(k.nome)}</span>`).join('') || '<span class="tag">Sem classe nem raça</span>'}
    ${p.super ? '<span class="chip cl">🦸</span>' : ''}${p.mestico ? '<span class="chip cl">🧬</span>' : ''}${p.galinha ? '<span class="chip mal">🐓 −1</span>' : ''}${p.espelho ? '<span class="chip mal">🪞</span>' : ''}${p.penal ? `<span class="chip mal">${p.penal}</span>` : ''}</div>
    <div class="acoes">${ac}</div></div>
    <div class="bloco"><small>Equipado</small><div class="linhaCartas">${p.equip.map(k => cartaHTML(k, 'p clic ' + (R.reqOk(p, k) ? '' : 'inativo'), `onclick="menuEquip('${k.id}')"`)).join('') || '<span class="tag">Nada equipado</span>'}</div></div>
    <div class="bloco mao"><small>Mão (${p.mao.length}/${R.limiteMao(p)})</small><div class="linhaCartas">${p.mao.map(k => cartaHTML(k, 'p clic ' + (destaque(m, p, k) ? 'brilha' : ''), `onclick="menuMao('${k.id}')"`)).join('') || '<span class="tag">Mão vazia</span>'}</div></div>`;
}
// cartas que dá para usar agora ganham brilho
function destaque(m, p, k) {
  const c = E.combate, minha = E.vez === m;
  if (E.fase === 'caridade' && minha) return true;
  if (k.tipo === 'item') return !R.podeEquipar(p, k) && !R.emCombate(E, m);
  if (k.tipo === 'classe' || k.tipo === 'raca') return !R.emCombate(E, m) && (k.tipo === 'classe' ? !R.temCl(p, k.cl) : !R.temRa(p, k.ra));
  if (k.tipo === 'nivel') return p.nivel < 9;
  if (k.tipo === 'monstro') return minha && E.fase === 'porta2';
  if (c && ['reforco', 'errante'].includes(k.tipo)) return true;
  if (c && k.tipo === 'uso' && !['anel', 'dado', 'bau', 'roubaNivel'].includes(k.ef)) return true;
  return false;
}
function sons() {
  if (typeof Som === 'undefined') return;
  if (E.n === ultimoN) return;
  const novo = E.log.slice(E.log.lastIndexOf(ultimoLog) + 1).join(' ');
  if (ultimoN >= 0) {
    if (/venceu a Masmorrada/.test(novo)) Som.vitoria();
    else if (/abriu a porta: .*\(nível/.test(novo) || /procurar encrenca|errante/.test(novo)) Som.monstro();
    else if (/abriu a porta/.test(novo)) Som.porta();
    else if (/derrotou|derrotaram/.test(novo)) Som.golpe();
    else if (/perdeu|morreu|maldição|jogou .* em /.test(novo)) Som.ruim();
    else if (/subiu|sobe/.test(novo)) Som.nivel();
    else Som.carta();
  }
  if (E.vez !== ultimaVez && E.vez === meu() && ultimoN >= 0) setTimeout(() => Som.vez(), 300);
  if (E.dado && E.dado.n !== ultimoDado && ultimoN >= 0) mostrarDado(E.dado);
  ultimoN = E.n; ultimaVez = E.vez; ultimoLog = E.log[E.log.length - 1]; if (E.dado) ultimoDado = E.dado.n;
}
function mostrarDado(d) {
  const el = $('dado'); Som.dado();
  el.className = ''; void el.offsetWidth; el.textContent = d.v; el.className = 'on ' + (d.ok ? 'ok' : 'nao');
  clearTimeout(mostrarDado.t); mostrarDado.t = setTimeout(() => el.className = '', 1800);
}

// ===== Menus de carta =====
function verCarta(el) { const c = JSON.parse(el.dataset.c); abrir(cartaHTML(c, 'g') + `<div class="op"><button onclick="fechar()">Fechar</button></div>`); }
function verJogador(i) {
  const p = E.jog[i];
  abrir(`<h3>${esc(p.nome)} ${p.sexo === 'f' ? '♀' : '♂'} — nível ${p.nivel}</h3><p class="sub">Força ${R.forcaJog(E, i)} · ${p.mao.length} cartas na mão</p>
  <div class="grade">${[...p.classes, ...p.racas, ...(p.super ? [p.super] : []), ...(p.mestico ? [p.mestico] : []), ...p.equip].map(k => cartaHTML(k, R.reqOk(p, k) ? '' : 'inativo')).join('') || '<p class="tag">Nada na mesa.</p>'}</div>
  <div class="op"><button onclick="fechar()">Fechar</button></div>`);
}
function botao(rotulo, acao, cls = '') { return `<button class="${cls}" onclick='executar(${JSON.stringify(acao)})'>${rotulo}</button>`; }
function menuMao(id) {
  const m = meu(), p = E.jog[m], k = p.mao.find(x => x.id === id); if (!k) return;
  const c = E.combate, minha = E.vez === m, part = c && R.emCombate(E, m), outros = E.jog.map((q, i) => i).filter(i => i !== m);
  let b = '', motivo = '';
  if (E.fase === 'caridade' && minha) b += botao('Doar / descartar', { t: 'dar', id }, 'pri');
  switch (k.tipo) {
    case 'item': { const r = R.podeEquipar(p, k); if (part) motivo = 'Não dá para trocar de item no meio da luta.'; else if (r) motivo = 'Não dá para equipar: ' + r + '.'; else b += botao('Equipar', { t: 'equipar', id }, 'pri'); break; }
    case 'classe': case 'raca': b += botao('Assumir', { t: 'jogar', id }, 'pri'); break;
    case 'nivel': b += botao('Subir 1 nível', { t: 'jogar', id }, 'pri'); break;
    case 'maldicao': b += `<p class="sub">Amaldiçoar quem?</p>` + E.jog.map((q, i) => botao(esc(q.nome) + (i === m ? ' (você)' : ''), { t: 'jogar', id, alvo: i }, i === m ? '' : 'perigo')).join(''); break;
    case 'monstro': if (minha && E.fase === 'porta2') b += botao('Procurar encrenca', { t: 'jogar', id }, 'pri'); else motivo = 'Monstros da mão servem para procurar encrenca no seu turno ou para jogar com Monstro Errante.'; break;
    case 'errante': if (c) { const ms = p.mao.filter(x => x.tipo === 'monstro'); b += ms.length ? '<p class="sub">Qual monstro entra na luta?</p>' + ms.map(x => botao(`${x.e} ${esc(x.nome)} (${x.nivel})`, { t: 'jogar', id, id2: x.id }, 'perigo')).join('') : ''; if (!ms.length) motivo = 'Você precisa de um monstro na mão.'; } else motivo = 'Só serve durante um combate.'; break;
    case 'reforco': if (c) b += c.monstros.map((x, i) => botao(`Jogar em ${esc(x.carta.nome)}`, { t: 'jogar', id, alvo: i }, 'perigo')).join(''); else motivo = 'Só serve durante um combate.'; break;
    case 'especial':
      if (k.ef === 'jeitinho') { const its = [...p.mao, ...p.equip].filter(x => x.tipo === 'item' && x.req && !R.reqOk(p, x)); b += its.map(x => botao(`${x.e} ${esc(x.nome)}`, { t: 'jogar', id, item: x.id }, 'pri')).join(''); if (!its.length) motivo = 'Nenhum item seu precisa de jeitinho agora.'; }
      else b += botao('Jogar', { t: 'jogar', id }, 'pri');
      break;
    case 'uso':
      if (k.ef === 'anel' || k.ef === 'dado') motivo = 'Essa carta age sozinha quando precisar. Deixe na mão.';
      else if (k.ef === 'bau') b += botao('Abrir', { t: 'jogar', id }, 'pri');
      else if (k.ef === 'roubaNivel') b += outros.map(i => botao(`Tirar de ${esc(E.jog[i].nome)} (${E.jog[i].nivel})`, { t: 'jogar', id, alvo: i }, 'pri')).join('');
      else if (!c) motivo = 'Só serve durante um combate.';
      else if (k.ef === 'fumaca' || k.ef === 'duplicador') { if (part) b += botao('Usar', { t: 'jogar', id }, 'pri'); else motivo = 'Só quem está lutando pode usar.'; }
      else if (k.ef === 'amizade') b += botao('Acabar com a luta', { t: 'jogar', id }, 'pri');
      else if (k.ef === 'lampada' || k.ef === 'polimorfo') b += c.monstros.map((x, i) => botao(`Sumir com ${esc(x.carta.nome)}`, { t: 'jogar', id, alvo: i }, 'pri')).join('');
      else b += botao(`+${k.bonus} para os heróis`, { t: 'jogar', id, lado: 'her' }, 'pri') + botao(`+${k.bonus} para os monstros`, { t: 'jogar', id, lado: 'mon' }, 'perigo');
      break;
  }
  // poderes de classe gastam cartas da mão
  if (c && part) {
    if (R.temCl(p, 'barbaro')) b += botao('🪓 Descartar para Fúria (+1)', { t: 'furia', id });
    if (R.temCl(p, 'feiticeiro')) b += botao('🔮 Descartar para Voo (+1 na fuga)', { t: 'voo', id });
    if (R.temCl(p, 'clerigo') && c.monstros.some(x => x.carta.mv)) b += botao('✨ Descartar para Expulsar (+3)', { t: 'expulsar', id });
  }
  if (c && !part && R.temCl(p, 'ladino') && !c.punhal[m]) b += botao('🗡️ Descartar para Punhalada (−2 nos heróis)', { t: 'punhalada', id });
  if (R.temCl(p, 'ladino') && !part) b += `<button onclick="menuRoubo('${id}')">🗡️ Descartar para tentar roubar</button>`;
  b += botao('Descartar', { t: 'descartar', id });
  abrir(cartaHTML(k, 'g') + (motivo ? `<p class="motivo">${motivo}</p>` : '') + `<div class="op">${b}<button onclick="fechar()">Cancelar</button></div>`);
}
function menuRoubo(id) {
  const m = meu(), alvos = E.jog.map((q, i) => [q, i]).filter(([q, i]) => i !== m && q.equip.some(k => !k.grande));
  abrir(`<h3>Roubar o quê?</h3><p class="sub">Role 4+ para roubar; se falhar, perde 1 nível. A carta escolhida é descartada.</p>
  ${alvos.map(([q, i]) => `<p><b>${esc(q.nome)}</b></p><div class="op">${q.equip.filter(k => !k.grande).map(k => botao(`${k.e} ${esc(k.nome)}`, { t: 'roubar', id, alvo: i, item: k.id })).join('')}</div>`).join('') || '<p>Ninguém tem item pequeno.</p>'}
  <div class="op"><button onclick="fechar()">Cancelar</button></div>`);
}
function menuEquip(id) {
  const p = E.jog[meu()], k = p.equip.find(x => x.id === id); if (!k) return;
  abrir(cartaHTML(k, 'g') + (R.reqOk(p, k) ? '' : '<p class="motivo">Você não cumpre o requisito: este item não conta.</p>') + `<div class="op">${botao('Guardar na mão', { t: 'desequipar', id })}<button onclick="fechar()">Fechar</button></div>`);
}
function menuIdentidade(qual, id) {
  const p = E.jog[meu()], k = (qual === 'raca' ? p.racas : p.classes).find(x => x.id === id); if (!k) return;
  abrir(cartaHTML(k, 'g') + `<div class="op">${botao('Largar ' + (qual === 'raca' ? 'raça' : 'classe'), { t: 'abandonar', qual, id }, 'perigo')}<button onclick="fechar()">Fechar</button></div>`);
}
let vendaSel = new Set();
function telaVenda() {
  const p = E.jog[meu()]; vendaSel = new Set();
  const itens = [...p.mao, ...p.equip].filter(k => k.valor > 0);
  abrir(`<h3>Vender itens</h3><p class="sub">Cada 1000 de ouro = 1 nível (não leva ao nível 10).${R.temRa(p, 'gnomo') && !p.vendeu ? ' Halfling: o item mais caro vale o dobro.' : ''}</p>
  <div class="venda">${itens.map(k => cartaHTML(k, 'p', `data-id="${k.id}" onclick="marcarVenda(this)"`)).join('') || '<p>Nenhum item com valor.</p>'}</div>
  <p id="vTotal" class="sub">Total: 0 de ouro</p><div class="op"><button class="pri" id="bVender" disabled onclick="executar({t:'vender',ids:[...vendaSel]})">Vender</button><button onclick="fechar()">Cancelar</button></div>`);
}
function marcarVenda(el) {
  const id = el.dataset.id; vendaSel.has(id) ? vendaSel.delete(id) : vendaSel.add(id); el.classList.toggle('marc');
  const p = E.jog[meu()], cartas = [...p.mao, ...p.equip].filter(k => vendaSel.has(k.id)), t = R.totalVenda(p, cartas);
  $('vTotal').textContent = `Total: ${t} de ouro = ${Math.floor(t / 1000)} ${Math.floor(t / 1000) === 1 ? 'nível' : 'níveis'}`; $('bVender').disabled = t < 1000;
}

function abrir(h) { $('caixa').innerHTML = h; $('fundo').classList.add('on'); }
function fechar() { $('fundo').classList.remove('on'); }
$('fundo').addEventListener('click', e => { if (e.target === $('fundo') && E) fechar(); });
function alternarSom() { $('bSom').textContent = Som.alternar() ? 'Som: não' : 'Som: sim'; }

// ===== Menu e fim =====
let fimMostrado = false;
function telaInicio() {
  E = null; fimMostrado = false; ultimoN = -1; desenhar(); $('msg').textContent = '';
  const nome = localStorage.getItem('masmorrada.nome') || 'Você', sx = localStorage.getItem('masmorrada.sexo') || 'm';
  abrir(`<h2 class="logo">MASMORRADA</h2><p class="sub">Uma masmorra cheia de monstros ridículos. Arrume equipamento, encare o que sair de cada porta, fuja quando precisar e seja o primeiro no nível 10.</p>
  <label>Seu nome: <input id="nNome" value="${esc(nome)}" maxlength="14" size="12"></label>
  <label>Herói: <select id="nSexo"><option value="m" ${sx === 'm' ? 'selected' : ''}>♂ Homem</option><option value="f" ${sx === 'f' ? 'selected' : ''}>♀ Mulher</option></select></label>
  <label>Adversários (bots): <select id="nBots">${[1, 2, 3, 4, 5].map(i => `<option ${i === 3 ? 'selected' : ''}>${i}</option>`).join('')}</select></label>
  <div class="op"><button class="pri" onclick="iniciar()">Jogar contra bots</button><button onclick="telaOnline()">Online com amigos</button><button onclick="mostrarRegras(true)">Regras</button></div>`);
}
const NOMES_BOT = ['Brutus', 'Dona Zica', 'Tobias', 'Maga Lu', 'Seu Juca', 'Pipoca'];
function guardarPerfil() { const n = ($('nNome').value.trim() || 'Você').slice(0, 14); localStorage.setItem('masmorrada.nome', n); localStorage.setItem('masmorrada.sexo', $('nSexo').value); return { nome: n, sexo: $('nSexo').value }; }
function iniciar() {
  const eu_ = guardarPerfil(), n = +$('nBots').value;
  const bots = [...NOMES_BOT].sort(() => Math.random() - .5).slice(0, n).map(nome => ({ nome, bot: true }));
  E = R.novoEstado([{ ...eu_, bot: false }, ...bots]); fimMostrado = false; ultimoN = -1; fechar(); desenhar();
}
function mostrarFim() {
  fimMostrado = true; const ord = E.jog.map((p, i) => [p, i]).sort((a, b) => b[0].nivel - a[0].nivel);
  if (E.venceu === meu()) Som.vitoria();
  abrir(`<h2>🏆 ${esc(E.jog[E.venceu].nome)} venceu!</h2>${ord.map(([p], i) => `<div class="placar"><span>${i + 1}º ${esc(p.nome)}</span><b>nível ${p.nivel}</b></div>`).join('')}
  <div class="op"><button class="pri" onclick="ON?sairOnline():telaInicio()">${ON ? 'Sair da sala' : 'Jogar de novo'}</button><button onclick="fechar()">Ver mesa</button></div>`);
}
function mostrarRegras(voltar) {
  abrir(`<h3>Regras</h3><div id="regras">
  <p>Todos começam no <b>nível 1</b> com 4 cartas de Porta e 4 de Tesouro. Vence quem chegar ao <b>nível 10</b> — e o último nível só vem derrotando um monstro.</p>
  <h4>Seu turno</h4><ol><li><b>Abra a porta</b>: a carta vira para cima. Monstro = luta. Maldição = pega você. Outra carta vai para a sua mão.</li>
  <li>Se não apareceu monstro: jogue um monstro da mão para <b>procurar encrenca</b>, ou <b>saqueie a sala</b> (pega 1 porta escondida).</li>
  <li><b>Caridade</b>: no fim do turno, se tiver mais de 5 cartas (6 para Anão), doe o excesso para quem tiver o menor nível (se for você, descarte).</li></ol>
  <p>Fora de combate você pode equipar itens, assumir classe e raça, usar cartas de nível e <b>vender itens</b> (1000 de ouro = 1 nível) no seu turno.</p>
  <h4>Combate</h4><p>Sua força = nível + itens. Precisa ser <b>maior</b> que a do monstro (empate é do monstro, menos para o Guerreiro). Vencendo, sobe 1 nível por monstro (2 nos grandes) e pega os tesouros. Antes do golpe final, os outros têm uns segundos para atrapalhar.</p>
  <p>Perdendo, você pode <b>pedir ajuda</b> (alguém oferece ajuda em troca de tesouros e você aceita) ou <b>fugir</b>: role o dado, 5 ou 6 escapa. Quem não escapa sofre a <b>coisa ruim</b> do monstro.</p>
  <p>Qualquer um pode jogar poções a favor de qualquer lado, reforçar o monstro, soltar um Monstro Errante e amaldiçoar alguém a qualquer hora.</p>
  <h4>Itens</h4><p>1 na cabeça, 1 armadura, 1 nos pés, até 2 mãos, e só 1 item grande (Anão pode mais). Item com requisito só conta para quem cumpre.</p>
  <h4>Classes e raças</h4><p>${Object.values(R.CLASSES).map(k => `<b>${k[1]} ${k[0]}</b>: ${k[2]}`).join('<br>')}</p><p>${Object.values(R.RACAS).map(k => `<b>${k[1]} ${k[0]}</b>: ${k[2]}`).join('<br>')}</p>
  <p>Super-Herói permite duas classes; Mestiço, duas raças. Morrer tira a mão e os itens, mas você mantém nível, classe e raça.</p></div>
  <div class="op"><button onclick="${voltar || !E ? 'telaInicio()' : 'fechar()'}">Voltar</button></div>`);
}

// ===== Online (Firebase do projeto hexastra, caminho masmorrada/CODIGO) =====
// o anfitrião roda as regras e os bots; os outros mandam ações para masmorrada/CODIGO/acoes
const BANCO = 'https://hexastra-9b819-default-rtdb.firebaseio.com';
let ON = null, db = null, eu = null, ultimoTxt = '', recebendo = false;
const carregar = s => new Promise((ok, er) => { const e = document.createElement('script'); e.src = s; e.onload = ok; e.onerror = er; document.head.appendChild(e); });
async function conectar() {
  if (db) return;
  const b = 'https://www.gstatic.com/firebasejs/10.12.2/';
  await carregar(b + 'firebase-app-compat.js'); await carregar(b + 'firebase-database-compat.js'); await carregar(b + 'firebase-auth-compat.js');
  firebase.initializeApp({ apiKey: 'AIzaSyAGnGDWjsBAe4B2L8UyX42WECaWkbm1NxE', authDomain: 'hexastra-9b819.firebaseapp.com', projectId: 'hexastra-9b819', databaseURL: BANCO });
  db = firebase.database();
  eu = await new Promise(ok => { const d = firebase.auth().onAuthStateChanged(u => { d(); ok(u); }); });
  if (!eu) { await firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider()); eu = firebase.auth().currentUser; }
}
function telaOnline() {
  const nome = localStorage.getItem('masmorrada.nome') || '', sx = localStorage.getItem('masmorrada.sexo') || 'm';
  abrir(`<h3>Jogar online</h3><p class="sub">Entre com sua conta Google. De 2 a 6 jogadores (pode completar com bots).</p>
  <label>Seu nome: <input id="nNome" value="${esc(nome)}" maxlength="14" size="12"></label>
  <label>Herói: <select id="nSexo"><option value="m" ${sx === 'm' ? 'selected' : ''}>♂ Homem</option><option value="f" ${sx === 'f' ? 'selected' : ''}>♀ Mulher</option></select></label>
  <div class="op"><button class="pri" onclick="criarSala()">Criar sala</button></div>
  <label>Código: <input id="oCod" size="6" maxlength="5" style="text-transform:uppercase"></label>
  <div class="op"><button onclick="entrarSala(document.getElementById('oCod').value)">Entrar</button><button onclick="telaInicio()">Voltar</button></div><p id="oErro" class="erro"></p>`);
}
const erroOn = e => { const p = $('oErro'), t = 'Erro: ' + (e.message || e); if (p) p.textContent = t; else abrir(`<p>${esc(t)}</p><div class="op"><button onclick="telaInicio()">Voltar</button></div>`); };
function perfil() {
  if ($('nNome')) return guardarPerfil();
  return { nome: localStorage.getItem('masmorrada.nome') || (eu.displayName || 'Jogador').slice(0, 14), sexo: localStorage.getItem('masmorrada.sexo') || 'm' };
}
async function criarSala() {
  try {
    const pf = perfil(); await conectar();
    const cod = Array.from({ length: 5 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random() * 32 | 0]).join('');
    await db.ref('masmorrada/' + cod).set({ host: eu.uid, bots: 0, t: firebase.database.ServerValue.TIMESTAMP, lugares: { [eu.uid]: { ...pf, t: Date.now() } } });
    abrirSala(cod);
  } catch (e) { erroOn(e); }
}
async function entrarSala(cod) {
  try {
    cod = (cod || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!cod) return;
    const pf = perfil(); await conectar();
    const s = (await db.ref('masmorrada/' + cod).get()).val();
    if (!s) throw new Error('sala não existe');
    const jaNoJogo = s.estado && JSON.parse(s.estado).jog.some(p => p.uid === eu.uid);
    if (s.estado && !jaNoJogo) throw new Error('a partida já começou');
    if (!jaNoJogo) {
      const n = Object.keys(s.lugares || {}).length;
      if (!(s.lugares && s.lugares[eu.uid]) && n + (s.bots || 0) >= 6) throw new Error('sala cheia');
      await db.ref(`masmorrada/${cod}/lugares/${eu.uid}`).set({ ...pf, t: Date.now() });
    }
    abrirSala(cod);
  } catch (e) { erroOn(e); }
}
function abrirSala(cod) {
  ON = { cod, ref: db.ref('masmorrada/' + cod), host: false }; fimMostrado = false; ultimoN = -1;
  localStorage.setItem('masmorrada.sala', cod); history.replaceState(null, '', '?sala=' + cod);
  ON.ref.on('value', sn => {
    const s = sn.val(); if (!s || !ON) return;
    ON.host = s.host === eu.uid; ON.sala = s;
    if (!s.estado) return desenharSala();
    if (s.estado === ultimoTxt) return;
    ultimoTxt = s.estado; recebendo = true; E = JSON.parse(s.estado);
    if ($('lobby')) fechar();
    desenhar(); recebendo = false;
  });
  // só o anfitrião aplica as ações que chegam
  ON.ref.child('acoes').on('child_added', sn => {
    if (!ON || !ON.host || !E) return;
    const a = sn.val(); sn.ref.remove();
    const j = E.jog.findIndex(p => p.uid === a.uid); if (j < 0) return;
    delete a.uid; a.j = j;
    if (!R.aplicar(E, a, Date.now())) { desenhar(); passo(); }
  });
}
function desenharSala() {
  const s = ON.sala, lug = Object.entries(s.lugares || {}).sort((a, b) => a[1].t - b[1].t), bots = s.bots || 0;
  const link = location.origin + location.pathname + '?sala=' + ON.cod;
  abrir(`<div id="lobby"><h3>Sala ${ON.cod}</h3><p class="sub">Mande o código ou o link:<br><input value="${link}" size="34" onclick="this.select()" readonly></p>
  ${lug.map(([u, l]) => `<div class="placar"><span>${l.sexo === 'f' ? '♀' : '♂'} ${esc(l.nome)}</span><small>${u === s.host ? 'anfitrião' : ''}</small></div>`).join('')}${'<div class="placar"><span>🤖 Bot</span></div>'.repeat(bots)}
  ${ON.host ? `<div class="op"><button ${lug.length + bots >= 6 ? 'disabled' : ''} onclick="ON.ref.child('bots').set(${bots + 1})">+ Bot</button><button ${bots ? '' : 'disabled'} onclick="ON.ref.child('bots').set(${bots - 1})">− Bot</button>
  <button class="pri" ${lug.length + bots >= 2 ? '' : 'disabled'} onclick="iniciarOnline()">Iniciar</button></div>` : '<p>Esperando o anfitrião iniciar…</p>'}
  <div class="op"><button onclick="sairOnline()">Sair</button></div></div>`);
}
function iniciarOnline() {
  const s = ON.sala, lug = Object.entries(s.lugares || {}).sort((a, b) => a[1].t - b[1].t);
  const nb = [...NOMES_BOT].sort(() => Math.random() - .5);
  const cfg = lug.map(([u, l]) => ({ nome: l.nome, sexo: l.sexo, bot: false, uid: u })).concat(Array.from({ length: s.bots || 0 }, (_, i) => ({ nome: nb[i] + ' 🤖', bot: true })));
  E = R.novoEstado(cfg); fechar(); desenhar();
}
function sairOnline() {
  if (ON) { ON.ref.off(); ON.ref.child('acoes').off(); if (!E || E.fim || !(ON.sala && ON.sala.estado)) ON.ref.child('lugares/' + eu.uid).remove().catch(() => { }); }
  ON = null; ultimoTxt = ''; localStorage.removeItem('masmorrada.sala'); history.replaceState(null, '', location.pathname); telaInicio();
}
// só o anfitrião grava o estado
function enviar() {
  if (!ON || !ON.host || recebendo || !E) return;
  const t = JSON.stringify(E); if (t === ultimoTxt) return;
  ultimoTxt = t; ON.ref.child('estado').set(t).catch(e => aviso('Falha ao enviar: ' + e.message));
}

// ----- começo -----
if (typeof Som !== 'undefined') $('bSom').textContent = Som.mudo ? 'Som: não' : 'Som: sim';
const p0 = new URLSearchParams(location.search).get('sala') || localStorage.getItem('masmorrada.sala');
if (p0 && /^[A-Z0-9]{1,8}$/.test(p0)) { telaInicio(); abrir(`<h3>Voltar para a sala ${p0}?</h3><div class="op"><button class="pri" onclick="entrarSala('${p0}')">Entrar</button><button onclick="sairOnline()">Não</button></div><p id="oErro" class="erro"></p>`); }
else telaInicio();
