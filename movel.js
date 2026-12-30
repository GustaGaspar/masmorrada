// Tela de celular (em pé): as peças que têm desenho próprio no celular. Não muda regra nenhuma.
(function (G) {
'use strict';
const on = !!(G.Celular && Celular.celular);

// adversário: retrato redondo com nível, força e cartas na mão; tocar abre a ficha
function outro(p, i) {
  const c = E.combate, luta = c && R.emCombate(E, i), vez = i === E.vez && !E.fim, n = p.mao.length;
  const ids = [...p.classes, ...p.racas, ...(p.super ? [p.super] : []), ...(p.mestico ? [p.mestico] : [])].map(k => mini(k)).join('');
  const mal = Object.keys(MARCAS).filter(k => p[k]).map(k => MARCAS[k][0]).join('');
  return `<div class="mop ${naMira(i) ? 'mira' : ''} ${vez ? 'vez' : ''} ${luta ? 'luta' : ''} ${p.ausente || p.caiu ? 'ausente' : ''} ${duplas() ? 'tm' + p.time : ''}" id="op${i}" data-solta="jog:${i}" onclick="verJogador(${i})">${Apoio.moldura(p)}
    <div class="mopA">${avatarHTML(p)}<b class="nvg" data-nv="${i}">${p.nivel}</b>${luta ? '<i class="mopL">⚔️</i>' : ''}${naMira(i) ? '<i class="mopM">👹</i>' : naCesta(i) ? '<i class="mopM">🧺</i>' : ''}</div>
    <div class="mopT"><b class="${Apoio.cl(p)}">${esc(p.nome)}</b><span class="mopN"><span class="forca" title="${esc(contaForca(i))}">💪 ${R.forcaJog(E, i)}</span><span class="mleque" title="${n} ${n === 1 ? 'carta' : 'cartas'} na mão"><i></i><b>${n}</b></span></span>
      <span class="mopI">${ids}${mal ? `<em>${mal}</em>` : ''}${!E.fim && R.quaseVence(E, i) ? '<em class="quase">⚠️</em>' : ''}${p.ausente ? '<em>💤</em>' : p.caiu ? '<em>📡</em>' : ''}</span></div></div>`;
}

// minha barra: retrato, nível, força, fuga e cartas na mão; ao lado, classe, raça e o que estou vestindo
function eu(m, ac) {
  const p = E.jog[m], minhas = [...p.classes.map(k => ['classe', k]), ...p.racas.map(k => ['raca', k])], lim = R.limiteMao(p), f = R.bonusFuga(E, m);
  const livre = !E.fim && !E.combate && !E.partilha, v = E.jog[E.vez];
  const troca = podeTrocar(m) ? '<button class="bTroca" onclick="escolherTroca()" title="Trocar ou dar itens para outro jogador">🔄 <span>Trocar</span></button>' : '';
  // fora da minha vez, o lugar do botão grande mostra de quem é a vez
  const fz = { inicio: 'vai abrir a porta', porta2: 'já abriu a porta', depois: 'está terminando o turno', caridade: 'está doando cartas' }[E.fase] || 'está jogando';
  const vez = livre && E.vez !== m && v ? `<span class="vezDe">${avatarHTML(v)}<span><b>${esc(v.nome)}</b> ${fz}</span></span>` : '';
  // cartas demais: o lugar do botão grande diz quantas faltam doar
  const sobra = p.mao.length - lim, doar = livre && E.vez === m && E.fase === 'caridade' && sobra > 0 ? `<span class="vezDe eu"><span>Toque em <b>${sobra}</b> ${sobra > 1 ? 'cartas' : 'carta'} da mão para doar</span></span>` : '';
  return `<div class="acoes" id="acoes">${vez}${doar}${ac}${troca}${botoesTroca(m)}</div>
    <div class="meuB" data-solta="jog:${m}" onclick="Movel.heroi()">${Apoio.moldura(p)}${avatarHTML(p)}<b class="nvg" data-nv="${m}">${p.nivel}</b>
      <span class="meuT"><b class="${Apoio.cl(p)}">${esc(p.nome)}</b><span class="meuN"><span class="forca" title="${esc(contaForca(m))}">💪 ${R.forcaJog(E, m)}</span><span title="Bônus no dado da fuga">🏃 ${f < 0 ? '−' : '+'}${Math.abs(f)}</span><span class="${p.mao.length > lim ? 'mal' : ''}" title="Cartas na mão e o limite">🃏 ${p.mao.length}/${lim}</span></span></span></div>
    <div class="meuId">${duplaHTML(p)}${minhas.map(([q, k]) => `<button class="chip cl" title="${esc(k.nome)}" onclick="menuIdentidade('${q}','${k.id}')">${mini(k)}</button>`).join('')}${marcasHTML(p)}</div>
    <div class="trocasV">${htmlTrocas(m)}</div>`;
}
// botão da mochila: miniaturas do que está equipado
function equip(p) {
  const n = p.equip.length;
  return `<button class="meuEq" onclick="Movel.heroi()" title="Seu herói e seus itens">${n ? p.equip.slice(0, 3).map(k => miniItem(k, p)).join('') + (n > 3 ? `<b class="mais">+${n - 3}</b>` : '') : '🎒'}</button>`;
}
// folha do meu herói: o boneco vestido, os lugares de item, a conta da força, classe e raça
function heroi() {
  const m = meu(); if (m < 0 || !E) return;
  const p = E.jog[m], minhas = [...p.classes.map(k => ['classe', k]), ...p.racas.map(k => ['raca', k])];
  abrir(`<div class="meuH"><h3>${esc(p.nome)} — nível ${p.nivel}</h3>${htmlBoneco(p)}
    <p class="conta">💪 ${esc(contaForca(m) || 'Força ' + R.forcaJog(E, m))}</p>
    <div class="op-id">${duplaHTML(p)}${minhas.map(([q, k]) => `<span class="clic" onclick="menuIdentidade('${q}','${k.id}')">${mini(k)} ${esc(k.nome)}</span>`).join('') || (p.super || p.mestico ? '' : '<span class="vazio">sem classe nem raça</span>')}${marcasHTML(p)}</div>
    <p class="sub">Toque num item para ver, tirar ou vender. Para vestir, toque numa carta da mão.</p>
    <div class="op"><button class="pri" onclick="fechar()">Fechar</button></div></div>`);
}

// palco da exploração: quem está na vez fica parado ao lado da porta
function palco(carta) {
  const i = E.vez, p = E.jog[i];
  return `<div class="palco">${p && !E.fim ? `<div class="palcoF" onclick="${i === meu() ? 'Movel.heroi()' : `verJogador(${i})`}">${figHTML(p, i)}<span><b class="${Apoio.cl(p)}">${esc(p.nome)}</b></span></div>` : ''}${carta}</div>`;
}

// tela de início: logo, perfil, modo, opções e o botão grande de jogar
function inicio(o) {
  const M = MODOS[o.modo];
  const sub = o.modo === 'coop' ? 'com bots, contra a Masmorra' : o.modo === 'duplas' ? 'em dupla com um bot' : o.modo === 'trio' ? 'em trio com dois bots' : 'contra bots';
  return `<div class="inicio hm"><div class="hmTopo"><button class="hmR" onclick="guardarPerfil();telaMenu()" title="Configurações">⚙️</button><button class="hmR" onclick="guardarPerfil();telaConquistas()" title="Conquistas">🏅</button>${Apoio.botao('hmR', '❤️')}</div>
    <h2 class="logo">MASMORRADA</h2>
    <div class="hmCorpo">
      <div class="hmPerfil"><input id="nNome" value="${esc(o.nome)}" maxlength="14" aria-label="Seu nome" placeholder="Seu nome"><input type="hidden" id="nSexo" value="${o.sx}">
        <div class="hmSexo">${[['m', '♂', 'Herói homem'], ['f', '♀', 'Heroína mulher']].map(([k, s, t]) => `<button class="${k === o.sx ? 'pri' : ''}" data-sx="${k}" onclick="Movel.sexo('${k}')" title="${t}">${s}</button>`).join('')}</div></div>
      <div class="hmModos">${Object.entries(MODOS).map(([k, v]) => `<button class="${k === o.modo ? 'pri' : ''}" onclick="escolherModo('${k}')"><span>${v[0]}</span><b>${v[1]}</b></button>`).join('')}</div>
      <p class="hmDesc">${M[2]}</p>
      <div class="hmOpc"><div class="hmPasso"><small>Bots</small><button onclick="Movel.bots(-1)" ${o.opBots.length < 2 ? 'disabled' : ''}>−</button><b id="hmBots">${o.nb}</b><button onclick="Movel.bots(1)" ${o.opBots.length < 2 ? 'disabled' : ''}>+</button><input type="hidden" id="nBots" value="${o.nb}" data-op="${o.opBots.join()}"></div>
        ${o.modo === 'coop' ? `<label class="hmDif"><small>Dificuldade</small><select id="nDif">${Object.entries(DIF_NOME).map(([k, v]) => `<option value="${k}" ${k === o.dif ? 'selected' : ''}>${v}</option>`).join('')}</select></label>` : ''}
        <label class="hmChk" title="${esc(txtCurta(o.modo))}"><input type="checkbox" id="nCurta" ${o.curta ? 'checked' : ''}><span>Partida curta</span></label>
        <label class="hmChk"><input type="checkbox" id="nTuto" ${tutoVistos.pular ? '' : 'checked'}><span>Dicas</span></label></div>
      <button class="pri hmJogar" onclick="iniciar()">${M[0]}<span><b>Jogar</b><small>${sub}</small></span></button>
      <button class="hmOnline" onclick="telaOnline()">🌐<span><b>Jogar online</b><small>com amigos ou partida rápida</small></span></button>
      <button class="${Aula.feita() ? '' : 'pri '}bAula" onclick="Aula.comecar()">🎓 Aprender a jogar</button>
      <div class="hmNav"><button onclick="mostrarRegras(true)">📖 Regras</button><a class="botao" href="cartas/" target="_blank" rel="noopener">🃏 Cartas</a>${Celular.botoes()}</div>
    </div></div>`;
}
function sexo(k) { $('nSexo').value = k; document.querySelectorAll('.hmSexo button').forEach(b => b.classList.toggle('pri', b.dataset.sx === k)); guardarPerfil(); }
function bots(d) {
  const el = $('nBots'), L = el.dataset.op.split(',').map(Number), i = Math.max(0, Math.min(L.length - 1, L.indexOf(+el.value) + d));
  el.value = L[i]; $('hmBots').textContent = L[i];
}

// mão: a carta debaixo do dedo levanta e cresce para dar para ler
function espiar(el) {
  document.querySelectorAll('#leque .carta.espia').forEach(x => { if (x !== el) x.classList.remove('espia'); });
  if (!el) return;
  // perto da borda a carta crescida entraria para fora da tela
  const r = $('leque').getBoundingClientRect(), x = r.left + r.width / 2 + parseFloat(el.style.getPropertyValue('--x') || 0), meia = cartaLarg() * .8 + 4;
  el.style.setProperty('--ex', Math.max(meia - x, Math.min(0, innerWidth - meia - x)).toFixed(1) + 'px');
  el.classList.add('espia');
}
// carta da mão na direção do dedo; nada se o dedo já subiu para fora da mão
function naMao(x, y) {
  const lq = $('leque'), r = lq.getBoundingClientRect(); if (y < r.top - 34) return null;
  const w = cartaLarg(), L = [...lq.querySelectorAll('.carta[data-cid]')]; let a = L[0];
  for (const c of L) if (r.left + r.width / 2 + parseFloat(c.style.getPropertyValue('--x') || 0) - w / 2 <= x) a = c;
  return a || null;
}

// ===== Usar uma carta da mão: tocar levanta e mostra o que ela faz agora; arrastar para cima joga =====
let sel = null;
const nomeC = k => esc(k.nome), menu = k => () => { largar(); menuMao(k.id); };
// o que dá para fazer com a carta agora: b = botões [texto, cor, ação]; alvo = ação ao tocar num adversário; motivo = por que não dá
function jogadas(m, k) {
  const p = E.jog[m], c = E.combate, minha = E.vez === m, part = !!c && R.emCombate(E, m), id = k.id, b = [], r = { b, motivo: '', alvo: null, dica: '' };
  const sn = n => (n > 0 ? '+' : '') + n, no = t => { r.motivo = t; return r; }, por = (rot, cls, a) => { b.push([rot, cls, a]); return r; };
  if (E.fim) return no('A partida acabou.');
  if (E.labir || E.ressus || (E.perdas || []).length) return no('Espere a escolha que está na mesa terminar.');
  if (E.fase === 'caridade' && minha && !c) { const a = R.alvoCaridade(E, m); return por(a == null ? '🗑️ Descartar' : '🎁 Doar para ' + esc(E.jog[a].nome), 'pri', { t: 'dar', id }); }
  switch (k.tipo) {
    case 'item': {
      const nao = R.podeEquipar(p, k), jt = !k.jeitinho && p.mao.find(x => x.ef === 'jeitinho');
      if (R.fugindo(E, m)) return no('A luta já virou fuga.');
      if (!nao) return por('✔ Equipar', 'pri', { t: 'equipar', id });
      if (R.trocasPara(p, k).length) return por('🔄 Equipar', 'pri', () => { largar(); telaTrocaItem(id); });
      if (jt) por('🤞 Equipar com Jeitinho', 'pri', { t: 'jogar', id: jt.id, item: id });
      return no(frase(nao));
    }
    case 'classe': case 'raca': {
      const cl = k.tipo === 'classe', L = cl ? p.classes : p.racas;
      if (R.fugindo(E, m)) return no('A luta já virou fuga.');
      if (cl ? R.temCl(p, k.cl) : R.temRa(p, k.ra)) return no('Você já é ' + nomeC(k) + '.');
      if (duasCheias(p, k)) return por('Virar ' + nomeC(k) + '…', 'pri', menu(k));
      r.perde = L.length >= (cl ? R.maxClasses(p) : R.maxRacas(p));
      return por('Virar ' + nomeC(k) + (r.perde ? ' <small>e largar ' + nomeC(L[0]) + '</small>' : ''), 'pri', { t: 'jogar', id });
    }
    case 'masmorra': return minha && !c && !E.partilha ? por('Levar todo mundo para lá', 'pri', { t: 'jogar', id }) : no('Só no seu turno, fora das lutas.');
    case 'nivel': { const nao = R.naoSobe(E, m, 'Carta de nível não serve para chegar ao nível'); return nao ? no(frase(nao)) : por('⬆ Subir 1 nível', 'pri', { t: 'jogar', id }); }
    case 'maldicao':
      if (k.mal.dev) return por('💻 Amaldiçoar a mesa toda', 'perigo', { t: 'jogar', id });
      r.dica = 'Toque em quem vai ser amaldiçoado'; r.alvo = i => i !== m && !R.aliados(E, m, i) ? { t: 'jogar', id, alvo: i } : null; return r;
    case 'monstro':
      if (minha && E.fase === 'porta2' && !c) return por('⚔️ Procurar encrenca', 'pri', { t: 'jogar', id });
      if (part && !testar({ t: 'ilusao', id })) return por('🎭 Ilusão (+' + k.nivel + ')', 'pri', { t: 'ilusao', id });
      if (c && !c.fuga) { const er = p.mao.find(x => x.tipo === 'errante'); if (er) return por('Mandar para a luta com ' + nomeC(er), 'perigo', { t: 'jogar', id: er.id, id2: id }); }
      return no('Serve para procurar encrenca no seu turno, depois da porta, ou junto com Monstro Errante.');
    case 'errante': { const ms = p.mao.filter(x => x.tipo === 'monstro'); if (!c) return no('Só serve durante um combate.'); if (!ms.length) return no('Você precisa de um monstro na mão.');
      return ms.length > 1 ? por('Escolher o monstro…', 'perigo', menu(k)) : por('Mandar ' + nomeC(ms[0]), 'perigo', { t: 'jogar', id, id2: ms[0].id }); }
    case 'reforco': if (!c) return no('Só serve durante um combate.');
      c.monstros.forEach((x, i) => por(sn(k.bonus) + ' em ' + nomeC(x.carta), k.bonus < 0 ? 'pri' : 'perigo', { t: 'jogar', id, alvo: i, mid: x.carta.id })); return r;
    case 'especial':
      if (k.ef === 'jeitinho') return [...(R.fugindo(E, m) ? [] : p.mao), ...p.equip].some(x => x.tipo === 'item' && !x.jeitinho) ? por('🤞 Escolher o item…', 'pri', menu(k)) : no('Você não tem item para prender o Jeitinho.');
      if (k.ef === 'super' || k.ef === 'mestico') { if (R.fugindo(E, m)) return no('A luta já virou fuga.'); if (p[k.ef]) return no('Você já tem essa carta na mesa.'); }
      return por('Jogar', 'pri', { t: 'jogar', id });
    case 'uso':
      if (k.ef === 'anel') return no('Age sozinha: cancela a próxima maldição. Deixe na mão.');
      if (k.ef === 'dado' || k.ef === 'fumaca') { const s = c && R.saidasFuga(E, m); return s ? por('Escapar de ' + nomeC(s.m.carta), 'pri', { t: 'fugaUsa', id }) : no('Guarde: serve quando o dado da fuga falhar.'); }
      if (k.ef === 'bau') return por('Abrir', 'pri', { t: 'jogar', id });
      if (k.ef === 'roubaNivel') {
        const nao = R.naoSobe(E, m, 'Não serve para chegar ao nível'); if (nao) return no(frase(nao));
        const pode = i => i !== m && E.jog[i].nivel > 1 && !(duplas() && R.aliados(E, m, i)); if (!E.jog.some((q, i) => pode(i))) return no('Ninguém tem nível para perder.');
        if (coop()) return por('Escolher de quem…', 'pri', menu(k));
        r.dica = 'Toque em quem vai perder o nível'; r.alvo = i => pode(i) ? { t: 'jogar', id, alvo: i } : null; return r;
      }
      if (!c) return no('Só serve durante um combate.');
      if (c.chefe && ['amizade', 'lampada', 'polimorfo'].includes(k.ef)) return no('O Chefão não cai nessa.');
      if (c.fuga && !['amizade', 'lampada', 'polimorfo'].includes(k.ef)) return no('A luta já virou fuga: esta carta não serve mais.');
      if (k.ef === 'duplicador') return part ? por('Usar', 'pri', { t: 'jogar', id }) : no('Só quem está lutando pode usar.');
      if (k.ef === 'amizade') return por('Acabar com a luta', 'pri', { t: 'jogar', id });
      if (k.ef === 'lampada' || k.ef === 'polimorfo') { c.monstros.forEach((x, i) => por('Sumir com ' + nomeC(x.carta), 'pri', { t: 'jogar', id, alvo: i, mid: x.carta.id })); return r; }
      por('🛡️ Ajudar heróis +' + k.bonus, 'pri', { t: 'jogar', id, lado: 'her' }); if (!coop()) por('😈 Ajudar monstro +' + k.bonus, 'perigo', { t: 'jogar', id, lado: 'mon' });
      return r;
  }
  return r;
}
// poderes de classe e raça que gastam a carta na minha luta
function poderes(m, id) {
  const p = E.jog[m], c = E.combate; if (!c || !R.emCombate(E, m)) return [];
  return [[R.temCl(p, 'barbaro'), '🪓 Fúria +1', 'furia'], [R.temRa(p, 'draconato'), '🐲 Baforada +' + R.valorBafo(E), 'baforada'], [R.temCl(p, 'feiticeiro'), '🔮 Voo +1', 'voo'], [R.temCl(p, 'clerigo'), '✨ Expulsar +3', 'expulsar']]
    .filter(x => x[0] && !testar({ t: x[2], id })).map(x => [x[1], '', { t: x[2], id }]);
}
// cartas que servem agora ficam acesas, as outras apagadas
function classeMao(m, k) { if (E.fim) return ''; const J = jogadas(m, k); return J.b.length || J.alvo ? 'brilha' : 'apag'; }
const naMinhaMao = id => { const m = meu(); return m >= 0 && E ? E.jog[m].mao.find(x => x.id === id) : null; };
const fazer = a => { if (typeof a === 'function') return a(); largar(); executar(a); };

let botoesJ = [];
function escolher(id) {
  if (sel === id) { largar(); return menuMao(id); } // segundo toque: todas as opções
  if (!naMinhaMao(id)) return largar();
  sel = id; painel();
}
function painel() {
  const k = naMinhaMao(sel), el = $('jogada'); if (!k) return largar();
  const m = meu(), J = jogadas(m, k); botoesJ = [...J.b, ...poderes(m, sel)];
  const txt = k.tipo === 'monstro' ? 'Monstro de nível ' + k.nivel : esc(k.txt || '');
  const h = '<p class="jT">' + (txt ? '<span>' + txt + '</span>' : '') + (J.motivo ? '<em>' + J.motivo + '</em>' : J.dica ? '<b>' + J.dica + '</b>' : '') + '</p><div class="jB">'
    + botoesJ.map((x, i) => '<button class="' + x[1] + '" onclick="Movel.apertar(' + i + ')">' + x[0] + '</button>').join('') + '<button class="jMais" onclick="Movel.mais()">Mais…</button></div>';
  if (el._h !== h) { el._h = h; el.innerHTML = ic(h); }
  el.className = 'on';
  document.querySelectorAll('#outros .mop').forEach(x => x.classList.toggle('alvoC', !!(J.alvo && J.alvo(+x.id.slice(2)))));
  const c = $('leque').querySelector('.carta[data-cid="' + sel + '"]'); if (c) espiar(c);
}
const apertar = i => { const x = botoesJ[i]; if (x) fazer(x[2]); };
const mais = () => { const id = sel; largar(); menuMao(id); };
function largar() {
  sel = null; espiar(null); $('jogada').className = '';
  document.querySelectorAll('.alvoC').forEach(x => x.classList.remove('alvoC'));
}
// a mesa foi redesenhada: a carta escolhida continua levantada, se ainda estiver na mão
function refazer() { if (sel) painel(); }
// ao arrastar, a faixa diz o que acontece quando soltar
function avisarSolta(k) {
  const J = jogadas(meu(), k), el = $('jogada');
  const t = J.b.length === 1 && !J.perde ? 'Solte para: ' + J.b[0][0] : J.alvo ? 'Solte em quem vai receber' : J.b.length ? 'Solte para escolher' : J.motivo;
  el._h = ''; el.innerHTML = ic('<p class="jT"><b>' + t + '</b><small>' + (J.alvo ? 'Dá para usar, dar ou trocar' : 'Em cima de um jogador: dar ou trocar') + '</small></p>'); el.className = 'on arr';
}
function soltar(a, x, y) {
  $('jogada').className = '';
  if (y > $('leque').getBoundingClientRect().top - 6) return devolver(a);
  const k = a.k, z = zonaEm(x, y), ch = z ? z.dataset.solta : '', m = meu(), J = jogadas(m, k);
  let f = null;
  if (ch === 'descarte' && !(E.fase === 'caridade' && E.vez === m)) f = () => menuMao(k.id);
  else if (ch === 'vender' && jogadaSolta(k, ch) === 'venda') f = () => telaVenda(k.id);
  else if (ch.startsWith('jog:') && +ch.slice(4) !== m) f = () => menuSoltar(k.id, +ch.slice(4));
  else if ((ch === 'mon' || ch === 'monstro' || ch.startsWith('monstro:')) && (k.tipo === 'reforco' || k.ef === 'lampada' || k.ef === 'polimorfo')) { const j = jogadaSolta(k, ch, z.dataset.mid); if (j && typeof j === 'object' && !validar(j)) f = () => executar(j); }
  if (!f && J.b.length === 1 && !J.alvo && !J.perde) f = () => fazer(J.b[0][2]);
  if (!f && (J.b.length || J.alvo)) f = () => { sel = null; escolher(k.id); };
  if (!f) { aviso((J.motivo || 'essa carta não serve agora').replace(/<[^>]+>/g, '')); return devolver(a); }
  limparArrasto(a);
  a.g.animate([{ opacity: 1 }, { opacity: 0, transform: a.g.style.transform + ' scale(.7)' }], { duration: 200, fill: 'both' }).onfinish = () => a.g.remove();
  f();
}
if (on) {
  // tocar fora só abaixa a carta; no adversário aceso, joga nele
  document.addEventListener('click', e => {
    if (!sel || e.target.closest('#jogada,#leque,#fundo,#desfaz')) return;
    const op = e.target.closest('.mop'), k = naMinhaMao(sel), J = k && jogadas(meu(), k), a = op && J && J.alvo && J.alvo(+op.id.slice(2));
    if (!e.target.closest('#topo')) { e.stopPropagation(); e.preventDefault(); }
    largar(); if (a) executar(a);
  }, true);
}

G.Movel = { on, outro, eu, equip, heroi, palco, espiar, naMao, inicio, sexo, bots, classeMao, escolher, apertar, mais, largar, refazer, avisarSolta, soltar, jogadas };
})(window);
