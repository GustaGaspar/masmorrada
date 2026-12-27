// Tela de celular (em pé): as peças que têm desenho próprio no celular. Não muda regra nenhuma.
(function (G) {
'use strict';
const on = !!(G.Celular && Celular.celular);

// adversário: retrato redondo com nível, força e cartas na mão; tocar abre a ficha
function outro(p, i) {
  const c = E.combate, luta = c && R.emCombate(E, i), vez = i === E.vez && !E.fim, n = p.mao.length;
  const ids = [...p.classes, ...p.racas, ...(p.super ? [p.super] : []), ...(p.mestico ? [p.mestico] : [])].map(k => mini(k)).join('');
  const mal = Object.keys(MARCAS).filter(k => p[k]).map(k => MARCAS[k][0]).join('');
  return `<div class="mop ${vez ? 'vez' : ''} ${luta ? 'luta' : ''} ${p.ausente || p.caiu ? 'ausente' : ''} ${duplas() ? 'tm' + p.time : ''}" id="op${i}" data-solta="jog:${i}" onclick="verJogador(${i})">
    <div class="mopA">${avatarHTML(p)}<b class="nvg" data-nv="${i}">${p.nivel}</b>${luta ? '<i class="mopL">⚔️</i>' : ''}</div>
    <div class="mopT"><b>${esc(p.nome)}</b><span class="mopN"><span class="forca" title="${esc(contaForca(i))}">💪 ${R.forcaJog(E, i)}</span><span class="mleque" title="${n} ${n === 1 ? 'carta' : 'cartas'} na mão"><i></i><b>${n}</b></span></span>
      <span class="mopI">${ids}${mal ? `<em>${mal}</em>` : ''}${!E.fim && R.quaseVence(E, i) ? '<em class="quase">⚠️</em>' : ''}${p.ausente ? '<em>💤</em>' : p.caiu ? '<em>📡</em>' : ''}</span></div></div>`;
}

// minha barra: retrato, nível, força, fuga e cartas na mão; ao lado, classe, raça e o que estou vestindo
function eu(m, ac) {
  const p = E.jog[m], minhas = [...p.classes.map(k => ['classe', k]), ...p.racas.map(k => ['raca', k])], lim = R.limiteMao(p), f = R.bonusFuga(E, m);
  const livre = !E.fim && !E.combate && !E.partilha, v = E.jog[E.vez];
  const troca = livre ? '<button class="bTroca" onclick="escolherTroca()" title="Trocar ou dar itens para outro jogador">🔄 <span>Trocar</span></button>' : '';
  // fora da minha vez, o lugar do botão grande mostra de quem é a vez
  const fz = { inicio: 'vai abrir a porta', porta2: 'já abriu a porta', depois: 'está terminando o turno', caridade: 'está doando cartas' }[E.fase] || 'está jogando';
  const vez = livre && E.vez !== m && v ? `<span class="vezDe">${avatarHTML(v)}<span><b>${esc(v.nome)}</b> ${fz}</span></span>` : '';
  // cartas demais: o lugar do botão grande diz quantas faltam doar
  const sobra = p.mao.length - lim, doar = livre && E.vez === m && E.fase === 'caridade' && sobra > 0 ? `<span class="vezDe eu"><span>Toque em <b>${sobra}</b> ${sobra > 1 ? 'cartas' : 'carta'} da mão para doar</span></span>` : '';
  return `<div class="acoes" id="acoes">${vez}${doar}${ac}${troca}</div>
    <div class="meuB" data-solta="jog:${m}" onclick="Movel.heroi()">${avatarHTML(p)}<b class="nvg" data-nv="${m}">${p.nivel}</b>
      <span class="meuT"><b>${esc(p.nome)}</b><span class="meuN"><span class="forca" title="${esc(contaForca(m))}">💪 ${R.forcaJog(E, m)}</span><span title="Bônus no dado da fuga">🏃 ${f < 0 ? '−' : '+'}${Math.abs(f)}</span><span class="${p.mao.length > lim ? 'mal' : ''}" title="Cartas na mão e o limite">🃏 ${p.mao.length}/${lim}</span></span></span></div>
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
  return `<div class="palco">${p && !E.fim ? `<div class="palcoF" onclick="${i === meu() ? 'Movel.heroi()' : `verJogador(${i})`}">${figHTML(p, i)}<span><b>${esc(p.nome)}</b></span></div>` : ''}${carta}</div>`;
}

// tela de início: logo, perfil, modo, opções e o botão grande de jogar
function inicio(o) {
  const M = MODOS[o.modo];
  const sub = o.modo === 'coop' ? 'com bots, contra a Masmorra' : o.modo === 'duplas' ? 'em dupla com um bot' : o.modo === 'trio' ? 'em trio com dois bots' : 'contra bots';
  return `<div class="inicio hm"><div class="hmTopo"><button class="hmR" onclick="guardarPerfil();telaMenu()" title="Configurações">⚙️</button><button class="hmR" onclick="guardarPerfil();telaConquistas()" title="Conquistas">🏅</button></div>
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

G.Movel = { on, outro, eu, equip, heroi, palco, espiar, naMao, inicio, sexo, bots };
})(window);
