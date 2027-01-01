// Aprender a jogar: partida guiada, com as cartas já arrumadas. Cada passo explica uma regra e espera a jogada certa.
(function (G) {
'use strict';
const EU = 0, ZICA = 1, BRUTUS = 2;
const cel = () => Movel.on;
let on = false, i = 0, laco = 0, alvoAntes = '';

// ----- mesa arrumada -----
function montar(perfil) {
  const S = R.novoEstado([{ ...perfil, bot: false }, { nome: 'Dona Zica', sexo: 'f', bot: true }, { nome: 'Brutus', sexo: 'm', bot: true }]);
  // devolve as mãos sorteadas e escolhe carta por carta
  for (const p of S.jog) { for (const k of p.mao) (['item', 'uso', 'nivel'].includes(k.tipo) ? S.tesouros : S.portas).push(k); p.mao = []; }
  const pega = n => { for (const L of [S.portas, S.tesouros]) { const x = L.findIndex(k => k.nome === n); if (x >= 0) return L.splice(x, 1)[0]; } throw Error('sem a carta ' + n); };
  const [a, z, b] = S.jog;
  a.mao = ['Frigideira de Combate', 'Capacete de Panela', 'Poção de Fogo', 'Diploma Duvidoso', 'Guerreiro', 'Ladrão', 'Monstro Bravo', 'Lobisomem de Pijama'].map(pega);
  z.mao = ['Mago', 'Anão', 'Coroa de Papelão'].map(pega); z.equip = [pega('Lança Comprida')]; z.nivel = 2;
  b.mao = ['Clérigo', 'Orc', 'Halfling', 'Botas de Mola'].map(pega); b.equip = [pega('Machado Enorme')]; b.nivel = 3;
  S.portas.unshift(...['Esqueleto Dançarino', 'Goblin Estagiário', 'Churrascada Gaúcha', 'Bardo', 'Chapéu Encantado', 'Elfo', 'Gárgula Fofoqueira', 'Lich Aposentado'].map(pega));
  S.tesouros.unshift(...['Cajado de Vassoura', 'Chapéu Pontudo', 'Botas de Pisar Forte', 'Vó Mineira', 'Caldinho de Sururu'].map(pega));
  S.dados = [2, 4]; // fuga da Dona Zica (falha) e a sua (escapa)
  S.aula = 1; S.vez = EU; S.log = ['🎓 Partida de treino: siga as dicas da Vó Mineira.'];
  return S;
}
// os bots já jogaram: volta para você sem repetir o que a aula mostrou
function pularBots() { E.log.push('Dona Zica e Brutus jogaram a vez deles.', `Vez de ${E.jog[EU].nome}.`); E.vez = EU; E.fase = 'inicio'; E.n++; desenhar(); }

// ----- roteiro -----
const eu = () => E.jog[EU], naMao = n => eu().mao.find(k => k.nome === n), idDe = n => (naMao(n) || {}).id;
const carta = n => () => naMao(n) ? `#leque .carta[data-cid="${idDe(n)}"]` : '';
const usa = (t, ...nomes) => a => a.t === t && nomes.some(n => idDe(n) === a.id);
const toque = (o, bt) => cel() ? `<b>Toque</b> ${o} e depois em <b>${bt}</b>.` : `<b>Arraste</b> ${o} até o seu boneco, ou toque nela e escolha <b>${bt}</b>.`;
const FORCA = () => cel() ? '.meuB' : '#euFicha';
// { txt, alvo } = explicação com Continuar; com pode/ok = espera a jogada; { ate } = deixa os bots jogarem
const PASSOS = [
  { txt: () => `Oi, meu bem! Eu sou a <b>Vó Mineira</b> e vou te ensinar a jogar. É uma partida de treino: faça o que eu disser e não tem erro.` },
  { txt: 'O objetivo é chegar no <b>nível 10</b> antes dos outros. Todo mundo começa no nível 1, e o jeito principal de subir é <b>matar monstro</b>.', alvo: FORCA },
  { txt: 'Esta é a sua <b>mão</b>. Você começa com 4 cartas de <b>Porta</b> (monstros, classes, maldições) e 4 de <b>Tesouro</b> (itens e poções).', alvo: '#leque' },
  { txt: () => `Itens dão <b>força</b>. Vista os dois: a frigideira e o capacete. ${toque(cel() ? 'na carta' : 'a carta', 'Equipar')}`, alvo: () => (carta('Frigideira de Combate')() || carta('Capacete de Panela')()), pode: usa('equipar', 'Frigideira de Combate', 'Capacete de Panela'), ok: () => eu().equip.length >= 2, diz: 'vista a frigideira e o capacete' },
  { txt: () => `Sua força é o <b>nível + itens</b>: agora você tem <b>${R.forcaJog(E, EU)}</b>. Só cabe 1 item na cabeça, 1 armadura, 1 nos pés, 2 mãos e 1 item grande.`, alvo: FORCA },
  { txt: () => `Você pode ter uma <b>classe</b>, que dá poderes. O Guerreiro vence até empate! ${cel() ? '<b>Toque</b> na carta e depois em <b>Virar Guerreiro</b>.' : '<b>Arraste</b> a carta até o seu boneco.'}`, alvo: carta('Guerreiro'), pode: usa('jogar', 'Guerreiro'), ok: () => eu().classes.length > 0, diz: 'jogue a carta Guerreiro' },
  { txt: () => `Esta carta sobe <b>1 nível</b> na hora, sem lutar. ${cel() ? '<b>Toque</b> nela e depois em <b>Subir 1 nível</b>.' : '<b>Arraste</b> até o seu boneco.'}`, alvo: carta('Diploma Duvidoso'), pode: usa('jogar', 'Diploma Duvidoso'), ok: () => eu().nivel >= 2, diz: 'use o Diploma Duvidoso' },
  { txt: 'Tudo pronto! Todo turno começa <b>abrindo uma porta</b>. Toque nela.', alvo: '.portao', pode: a => a.t === 'porta', ok: () => !!E.combate, diz: 'abra a porta' },
  { txt: 'Saiu um monstro, então é <b>luta</b>! O número da esquerda é a sua força, e o da direita é a do monstro. Para vencer, a sua precisa ser <b>maior</b>.', alvo: '.cabo', lados: 36 },
  { txt: 'Você está mais forte. <b>Lutar!</b>', alvo: '.barra .pri', pode: a => a.t === 'lutar', ok: () => !E.combate || !!E.combate.janela, diz: 'toque em Lutar!' },
  { ate: () => !E.combate },
  { txt: () => `Venceu! Subiu para o <b>nível ${eu().nivel}</b> e pegou <b>2 tesouros</b>. Cada monstro mostra na carta quantos tesouros e níveis ele dá.`, alvo: '#leque' },
  { txt: 'Agora <b>encerre o turno</b>.', alvo: '#acoes .pri', pode: a => a.t === 'fimTurno', ok: () => E.fase === 'caridade', diz: 'encerre o turno' },
  { txt: () => `O limite da mão é <b>5 cartas</b>. O que passa é doado para quem está pior entre os outros: é a <b>caridade</b>. Doe o <b>Ladrão</b>, já que você é Guerreiro. ${cel() ? 'Toque nele e em <b>Doar</b>.' : 'Toque nele e escolha doar, ou arraste até o descarte.'}`, alvo: carta('Ladrão'), pode: usa('dar', 'Ladrão'), ok: () => E.vez !== EU, diz: 'doe a carta Ladrão' },
  { ate: () => E.combate && E.combate.quem === ZICA && E.combate.janela },
  { txt: () => `A Dona Zica vai vencer… mas você pode <b>atrapalhar</b>! O <b>Monstro Bravo</b> dá +5 para o monstro. ${cel() ? 'Toque na carta e em <b>+5 em Goblin</b>.' : '<b>Arraste</b> a carta até o monstro.'}`, alvo: carta('Monstro Bravo'), pode: usa('jogar', 'Monstro Bravo'), ok: () => !naMao('Monstro Bravo'), diz: 'jogue o Monstro Bravo no monstro' },
  { txt: 'Agora ela está perdendo. Você poderia <b>ajudar</b> em troca de tesouros, mas hoje não. Toque em <b>Não vou ajudar</b>.', alvo: '.barra .perigo', pode: a => a.t === 'semAjuda', ok: () => !E.combate || !!(E.combate.voto || {})[EU], diz: 'toque em Não vou ajudar' },
  { ate: () => E.vez === ZICA && !E.combate && E.fase !== 'inicio' || E.vez === BRUTUS },
  { txt: 'Sem força para vencer, ela tentou <b>fugir</b> no dado e não conseguiu. Aí sofreu a <b>coisa ruim</b> do monstro: perdeu 1 nível. Toda carta de monstro diz qual é a dela.', alvo: '#op1' },
  { ate: () => E.vez === BRUTUS && E.fase === 'porta2' },
  { txt: 'O Brutus achou uma <b>Masmorra</b>! Ela muda o lugar e cria uma regra para <b>todo mundo</b>, até sair outra. Esta aumenta o limite da mão.', alvo: '.aberta' },
  { ate: () => E.vez === EU && E.fase === 'inicio' },
  { txt: 'Sua vez de novo. Abra a porta!', alvo: '.portao', pode: a => a.t === 'porta', ok: () => E.fase === 'porta2', diz: 'abra a porta' },
  { txt: 'Eita, uma <b>maldição</b>! Ela pega na hora: lá se foi o seu capacete. Se a maldição vier para a sua mão, você pode jogar ela <b>nos outros</b>.', alvo: '.aberta' },
  { txt: () => `Não saiu monstro, então você escolhe: <b>procurar encrenca</b> com um monstro da mão, ou <b>saquear a sala</b>. O seu Lobisomem tem nível 9, forte demais por enquanto. <b>Saqueie!</b>`, alvo: '#acoes .pri', pode: a => a.t === 'saquear', ok: () => E.fase === 'depois', diz: 'saqueie a sala' },
  { txt: () => `Veio uma <b>raça</b>: Elfo, que foge melhor. Dá para ter uma classe e uma raça juntas. ${cel() ? 'Toque na carta e em <b>Virar Elfo</b>.' : 'Arraste até o seu boneco.'}`, alvo: carta('Elfo'), pode: usa('jogar', 'Elfo'), ok: () => eu().racas.length > 0, diz: 'jogue a carta Elfo' },
  { txt: 'O cajado e o chapéu são <b>só para Mago</b>. Para você servem de dinheiro: <b>1000 de ouro = 1 nível</b>. Toque em <b>Vender</b>, marque os dois e confirme.', alvo: '#bVender', pode: a => a.t === 'vender' && ['Cajado de Vassoura', 'Chapéu Pontudo'].every(n => a.ids.includes(idDe(n))) && a.ids.length === 2, ok: () => !naMao('Cajado de Vassoura'), diz: 'venda só o Cajado de Vassoura e o Chapéu Pontudo' },
  { txt: () => `Nível <b>${eu().nivel}</b>! Só não dá para vender no caminho do último nível: o <b>nível 10</b> tem que ser matando monstro. Encerre o turno.`, alvo: '#acoes .pri', pode: a => a.t === 'fimTurno', ok: () => E.vez !== EU, faz: pularBots, diz: 'encerre o turno' },
  { txt: 'Os outros já jogaram. Abra a porta!', alvo: '.portao', pode: a => a.t === 'porta', ok: () => !!E.combate, diz: 'abra a porta' },
  { txt: () => `Esse é mais forte que você! Primeiro, use a <b>Poção de Fogo</b>: +3 nesta luta, e depois ela é gasta. ${cel() ? 'Toque na carta e em <b>Ajudar heróis</b>.' : '<b>Arraste</b> até o seu herói na luta.'}`, alvo: carta('Poção de Fogo'), pode: a => usa('jogar', 'Poção de Fogo')(a) && a.lado === 'her', ok: () => !naMao('Poção de Fogo'), diz: 'use a Poção de Fogo a favor do seu herói' },
  { ate: () => E.combate && E.combate.ofertas[BRUTUS] != null && !R.faltaVotar(E).length },
  { txt: 'Ainda falta, mas o Brutus ofereceu <b>ajuda</b> em troca de <b>1 tesouro</b>. A força dele soma com a sua. Só dá para ter 1 ajudante. <b>Aceite!</b>', alvo: '.oferta .pri', pode: a => a.t === 'aceitar', ok: () => E.combate && R.participantes(E.combate).length > 1, diz: 'aceite a ajuda do Brutus' },
  { txt: 'Agora vocês passam o monstro. <b>Lutar!</b>', alvo: '.barra .pri', pode: a => a.t === 'lutar', ok: () => !E.combate || !!E.combate.janela, diz: 'toque em Lutar!' },
  { ate: () => !!E.partilha || !E.combate },
  { txt: 'Trato é trato: escolha <b>1 tesouro</b> para o Brutus e toque em <b>Entregar</b>. O nível é só seu.', alvo: '.partilha .grade', pode: a => a.t === 'partilhar', ok: () => !E.partilha, diz: 'escolha o tesouro do Brutus' },
  { txt: 'Pode vestir o que ganhou depois. Encerre o turno e vamos para a última lição.', alvo: '#acoes .pri', pode: a => a.t === 'fimTurno', ok: () => E.vez !== EU, faz: pularBots, diz: 'encerre o turno' },
  { txt: 'Abra a porta. Coragem!', alvo: '.portao', pode: a => a.t === 'porta', ok: () => !!E.combate, diz: 'abra a porta' },
  { ate: () => E.combate && !R.faltaVotar(E).length },
  { txt: 'Virgem Maria, nível 18! Ninguém quis ajudar, e se ele te pegar você <b>morre</b>: perde a mão e os itens, mas fica com nível, classe e raça.', alvo: '.mon .quadro' },
  { txt: 'Para fugir, tire <b>5 ou 6</b> no dado. Como você é Elfo, 4 também serve. <b>Fuja!</b>', alvo: '.barra .perigo', pode: a => a.t === 'fugir', ok: () => !E.combate || !!E.combate.fuga, diz: 'toque em Fugir' },
  { ate: () => !E.combate },
  { txt: 'Ufa, escapou! Quem foge não ganha tesouro, mas fica com <b>sangue nos olhos</b>: +2 de força na próxima luta. Pronto, meu bem: <b>você já sabe jogar</b>!' },
];
const N = PASSOS.filter(p => p.txt).length;

// ----- bots com papel decorado -----
function bot(S) {
  const c = S.combate, v = S.vez, mudo = j => !R.emCombate(S, j) && !(c.voto || {})[j];
  if (S.partilha) return null;
  if (c) {
    if (c.quem === EU) {
      if (c.janela || c.fuga || R.vence(S) || R.participantes(c).length > 1) return null;
      if (mudo(ZICA)) return { t: 'semAjuda', j: ZICA };
      return mudo(BRUTUS) ? (c.monstros[0].carta.nivel < 15 ? { t: 'ajuda', j: BRUTUS, pede: 1 } : { t: 'semAjuda', j: BRUTUS }) : null;
    }
    if (c.fuga) return { t: 'fugir', j: v };
    if (c.janela) return null;
    if (R.vence(S)) return { t: 'lutar', j: v };
    if (mudo(BRUTUS)) return { t: 'semAjuda', j: BRUTUS };
    return mudo(EU) ? null : { t: 'fugir', j: v };
  }
  if (v === EU) return null;
  return { t: { inicio: 'porta', porta2: 'saquear', depois: 'fimTurno' }[S.fase], j: v };
}

// ----- andamento -----
const atual = () => on ? PASSOS[i] : null;
const parado = () => ocioso() && Date.now() >= cenaAte && (!V || V.n === E.n);
// passo que espera você (ou que já chegou onde queria): os bots e os relógios param
const trava = () => { const p = atual(); return !!p && (!p.ate || !!p.ate()); };
function veta(a) {
  const p = atual(); if (!p) return '';
  if (p.pode && p.pode(a)) return '';
  return p.pode ? 'Na aula, uma coisa de cada vez: ' + p.diz : p.ate ? 'Espere um pouquinho' : 'Leia o recado da Vó e toque em Continuar';
}
function andar() {
  if (!on) return;
  if (!E) return desligar();
  const p = atual(), feito = p.ate || p.ok;
  if (feito && feito() && (p.ok || parado())) { i++; if (p.faz) p.faz(); }
  mostrarPasso();
}
function continuar() { const p = atual(); if (!p || p.ate || p.pode) return; if (++i >= PASSOS.length) return fim(); mostrarPasso(); }

const some = () => { $('tuto').classList.remove('on'); $('foco').classList.remove('on'); };
function mostrarPasso() {
  const p = atual(); if (!p || p.ate || !parado() || $('fundo').classList.contains('on') || (typeof arr !== 'undefined' && arr && arr.ativo)) return some();
  const el = $('tuto'), k = 'aula' + i;
  if (el.dataset.k !== k) {
    el.dataset.k = k; const n = PASSOS.slice(0, i + 1).filter(x => x.txt).length, ret = arte('ilustracao', { nome: 'Vó Mineira', tipo: 'item', e: '👵' });
    el.innerHTML = ic(`<div class="aulaT">${ret ? `<i style="background-image:url('${ret}')"></i>` : ''}<p>${typeof p.txt === 'function' ? p.txt() : p.txt}</p></div><div class="aulaB"><u><s style="width:${Math.round(100 * n / N)}%"></s></u><button class="mini" onclick="Aula.sair()">Sair</button>${p.pode ? '' : `<button class="mini pri" onclick="Aula.continuar()">Continuar</button>`}</div>`);
  }
  // no celular, com a carta levantada, a luz vai para os botões dela
  const s = typeof p.alvo === 'function' ? p.alvo() : p.alvo, j = cel() && p.pode && $('jogada').classList.contains('on') ? $('jogada') : null, alvo = j || (s ? document.querySelector(s) : null);
  let r = alvo && alvo.getClientRects().length ? alvo.getBoundingClientRect() : null;
  if (r && p.lados) r = new DOMRect(r.left - p.lados, r.top, r.width + 2 * p.lados, r.height);
  colocar(el, r, !!p.pode);
  el.classList.add('on', 'aula');
}
// lugar do balão: perto do alvo, sem cobrir ele nem o que precisa ser tocado
const cruza = (a, b) => Math.max(0, Math.min(a.r, b.right) - Math.max(a.l, b.left)) * Math.max(0, Math.min(a.b, b.bottom) - Math.max(a.t, b.top));
function colocar(el, r, acao) {
  const W = innerWidth, H = innerHeight, w = Math.min(cel() ? 480 : W > 1900 ? 460 : 380, W - 16), f = $('foco'); el.style.width = w + 'px';
  const h = el.offsetHeight, topo = 52, lim = (x, a, b) => Math.max(a, Math.min(b, x));
  let x = (W - w) / 2, y = (H - h) / 2;
  if (r) {
    const cx = lim(r.left + r.width / 2 - w / 2, 8, W - w - 8), cy = lim(r.top + r.height / 2 - h / 2, topo, H - h - 8);
    const evita = ['#jogada.on', '.cabo', '.cmb-acoes', '#acoes', '.partilha .pri', '.partilha .dica'].map(q => document.querySelector(q)).filter(Boolean).map(e => e.getBoundingClientRect());
    const op = [[cx, r.top - h - 16], [cx, r.bottom + 16], [r.right + 18, cy], [r.left - w - 18, cy], [cx, topo]].map(([a, b], n) => {
      const X = lim(a, 8, W - w - 8), Y = lim(b, topo, H - h - 8), q = { l: X, t: Y, r: X + w, b: Y + h };
      return [X, Y, cruza(q, r) * 50 + evita.reduce((s, e) => s + cruza(q, e), 0) + n];
    }).sort((a, b) => a[2] - b[2])[0];
    [x, y] = op;
  }
  Object.assign(el.style, { left: Math.round(x) + 'px', top: Math.round(y) + 'px' });
  f.classList.toggle('on', !!r); f.classList.toggle('acao', acao);
  if (r) Object.assign(f.style, { left: r.left - 6 + 'px', top: r.top - 6 + 'px', width: r.width + 12 + 'px', height: r.height + 12 + 'px' });
}

function comecar() {
  if ($('nNome')) guardarPerfil();
  const perfil = { nome: localStorage.getItem('masmorrada.nome') || 'Você', sexo: localStorage.getItem('masmorrada.sexo') || 'm' };
  desligar(); E = null; desenhar();
  E = montar(perfil); on = true; i = 0; fimMostrado = false; ultimoN = -1; $('tuto').dataset.k = '';
  fechar(); desenhar(); som('embaralhar'); laco = setInterval(andar, 200);
}
function desligar() { if (!on) return; on = false; clearInterval(laco); some(); $('tuto').classList.remove('aula'); $('tuto').dataset.k = ''; }
function sair() { abrir('<h3>Sair da aula?</h3><p class="sub">Você pode recomeçar quando quiser, na tela inicial.</p><div class="op"><button class="pri" onclick="fechar()">Continuar a aula</button><button class="perigo" onclick="telaInicio()">Sair</button></div>'); }
function fim() {
  desligar(); if (E) delete E.aula; try { localStorage.setItem('masmorrada.aula', '1'); } catch (e) { /* sem armazenamento */ }
  // o que a aula já ensinou não volta como dica
  ['porta', 'lutar', 'equipar', 'porta2', 'vender', 'caridade', 'fim', 'ultima', 'ajudar'].forEach(k => { tutoVistos[k] = 1; }); guardarTuto(); som('vitoria', 'nivel');
  abrir(`<div class="aulaFim"><h2 class="fimT">🎓 Você já sabe jogar!</h2><ul>
    <li><b>Seu turno:</b> abra a porta. Monstro é luta; sem monstro, saqueie ou procure encrenca.</li>
    <li><b>Luta:</b> sua força precisa ser maior. Use poções, aceite ajuda ou fuja com 5 ou 6.</li>
    <li><b>Subir de nível:</b> matando monstro, com cartas de nível ou vendendo 1000 de ouro.</li>
    <li><b>Ficou para trás?</b> Quem está em último e longe do primeiro ganha 1 tesouro por turno, e cada fuga dá +2 na luta seguinte.</li>
    <li><b>Vestir, trocar e vender:</b> a qualquer hora, até no meio da luta, dá para vestir itens, trocar cartas com qualquer jogador e vender itens para subir de nível.</li>
    <li><b>Outros modos:</b> Duplas, Trio e Todos Juntos, na tela inicial.</li></ul>
    <div class="op"><button class="pri grande" onclick="telaInicio()">⚔️ Jogar de verdade</button><button onclick="fechar()">Continuar esta partida</button><button onclick="mostrarRegras()">📖 Regras completas</button></div></div>`);
}
const feita = () => { try { return localStorage.getItem('masmorrada.aula') === '1'; } catch (e) { return true; } };
G.Aula = { get on() { return on; }, get passo() { return i; }, PASSOS, montar, bot, trava, veta, andar, continuar, comecar, desligar, sair, feita };
})(window);
