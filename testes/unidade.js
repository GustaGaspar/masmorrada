// Testes pontuais das regras novas (Halfling, contraoferta, joelheiras, meta, detalhe de força)
if (process.env.ESPERA) globalThis.MASM_ESPERA = true; // liga os itens que esperam pintura
const R = require('../regras.js');
let falhas = 0;
const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHOU:', msg); } };
const rnd = Math.random;
const dados = seq => { let i = 0; Math.random = () => i < seq.length ? seq[i++] : rnd(); };

// partida com 2 jogadores e o monstro escolhido no topo das portas
// tira uma carta de onde estiver (monte, descarte ou mão de alguém)
function pegar(E, f) {
  for (const l of [E.portas, E.tesouros, E.descPorta, E.descTes, ...E.jog.map(p => p.mao)]) { const i = l.findIndex(f); if (i >= 0) return l.splice(i, 1)[0]; }
}
function luta(nomeMonstro, opcoes) {
  const E = R.novoEstado([{ nome: 'A', sexo: 'm' }, { nome: 'B', sexo: 'm' }], opcoes);
  E.vez = 0; E.fase = 'inicio';
  for (const p of E.jog) for (const k of p.mao.filter(k => k.ef === 'dado' || k.ef === 'anel')) { p.mao.splice(p.mao.indexOf(k), 1); E.descTes.push(k); }
  E.portas.unshift(pegar(E, k => k.nome === nomeMonstro));
  return E;
}
function virar(E, j, tipo, chave) { // tira a carta do baralho e põe no jogador
  const k = pegar(E, k => k.tipo === tipo && (k.ra || k.cl) === chave); (tipo === 'raca' ? E.jog[j].racas : E.jog[j].classes).push(k);
}

// fuga: o dado falhou e o Halfling escolhe a carta para rolar de novo
{
  const E = luta('Troll do Comentário'); virar(E, 0, 'raca', 'gnomo');
  const p = E.jog[0]; p.nivel = 5;
  ok(R.aplicar(E, { t: 'porta', j: 0 }, 0) === '', 'abrir porta');
  const alvo = p.mao[0], n = p.mao.length;
  dados([0]);
  ok(R.aplicar(E, { t: 'fugir', j: 0 }, 0) === '' && E.combate && E.combate.fuga.pend && p.nivel === 5, 'dado falhou: espera a decisão');
  ok(R.aplicar(E, { t: 'fugir', j: 0 }, 0) !== '' && R.aplicar(E, { t: 'lutar', j: 0 }, 0) !== '', 'não rola de novo nem luta antes de decidir');
  ok(R.aplicar(E, { t: 'fugaUsa', j: 0, id: 'nao-existe', halfling: true }, 0) !== '' && R.aplicar(E, { t: 'fugaUsa', j: 1, id: alvo.id, halfling: true }, 0) !== '', 'descarte inválido não rola de novo');
  dados([0.99]);
  ok(R.aplicar(E, { t: 'fugaUsa', j: 0, id: alvo.id, halfling: true }, 0) === '', 'Halfling rola de novo');
  Math.random = rnd;
  ok(!p.mao.includes(alvo) && p.mao.length === n - 1, 'descartou a carta escolhida');
  ok(E.descPorta.includes(alvo) || E.descTes.includes(alvo), 'carta foi para o descarte');
  ok(p.nivel === 5 && !E.combate, 'escapou na segunda rolagem');
}
{
  const E = luta('Troll do Comentário'); virar(E, 0, 'raca', 'gnomo');
  const p = E.jog[0]; p.nivel = 5;
  R.aplicar(E, { t: 'porta', j: 0 }, 0);
  const n = p.mao.length;
  dados([0]); R.aplicar(E, { t: 'fugir', j: 0 }, 0); Math.random = rnd;
  ok(R.aplicar(E, { t: 'fugaAceita', j: 0 }, 0) === '' && p.mao.length === n && p.nivel === 3 && !E.combate, 'aceitar: sofre a coisa ruim sem descartar');
}
// sem carta nem poder de fuga: a coisa ruim vem na hora
{
  const E = luta('Troll do Comentário'), p = E.jog[0]; p.nivel = 5; p.racas = []; p.classes = []; p.mao = p.mao.filter(k => k.ef !== 'fumaca');
  R.aplicar(E, { t: 'porta', j: 0 }, 0);
  dados([0]); R.aplicar(E, { t: 'fugir', j: 0 }, 0); Math.random = rnd;
  ok(!E.combate && p.nivel === 3, 'sem saída: pego na hora');
}
// Pó de Fumaça e Dado Viciado: quem corre decide em qual monstro gasta
{
  const E = luta('Troll do Comentário'), p = E.jog[0]; p.nivel = 5; p.racas = []; p.classes = [];
  const fum = pegar(E, k => k.ef === 'fumaca'), dv = pegar(E, k => k.ef === 'dado'), m2 = pegar(E, k => k.nome === 'Rato Contador'), er = pegar(E, k => k.tipo === 'errante');
  p.mao = [fum, dv]; E.jog[1].mao = [er, m2];
  R.aplicar(E, { t: 'porta', j: 0 }, 0);
  ok(R.aplicar(E, { t: 'jogar', j: 0, id: fum.id }, 0) !== '' && p.mao.includes(fum), 'fumaça não se joga antes da fuga');
  ok(R.aplicar(E, { t: 'jogar', j: 1, id: er.id, id2: m2.id }, 0) === '' && E.combate.monstros.length === 2, 'segundo monstro na luta');
  const [a, b] = E.combate.monstros.map(x => x.carta.id);
  dados([0]);
  ok(R.aplicar(E, { t: 'fugir', j: 0, mid: b }, 0) === '' && E.combate.fuga.pend.mid === b, 'escolheu de qual monstro fugir primeiro');
  const d1 = E.dado.n;
  ok(R.aplicar(E, { t: 'fugaUsa', j: 0, id: fum.id }, 0) === '' && !p.mao.includes(fum) && E.combate && E.combate.fuga.feito.includes(b) && p.nivel === 5, 'fumaça salva de um monstro só');
  ok(E.log.some(l => l.startsWith('💨') && l.includes('escapou de')), 'fumaça aparece no registro');
  dados([0]);
  ok(R.aplicar(E, { t: 'fugir', j: 0 }, 0) === '' && E.combate.fuga.pend.mid === a && E.dado.n !== d1, 'um dado para cada monstro');
  ok(R.aplicar(E, { t: 'fugaUsa', j: 0, id: dv.id }, 0) === '' && E.dado.v === 6 && E.dado.ok && !E.combate && p.nivel === 5, 'dado viciado vira 6');
  Math.random = rnd;
}
// quem ajuda também corre, depois de quem luta; na fuga ninguém reforça o monstro
{
  const E = R.novoEstado([{ nome: 'A' }, { nome: 'B' }, { nome: 'C' }]);
  E.vez = 0; E.fase = 'inicio'; E.jog.forEach(p => { p.nivel = 5; E.descPorta.push(...p.mao); p.equip = []; p.classes = []; p.racas = []; p.mao = []; });
  E.portas.unshift(pegar(E, k => k.nome === 'Troll do Comentário'));
  const rf = pegar(E, k => k.tipo === 'reforco' && k.bonus > 0); E.jog[2].mao = [rf];
  R.aplicar(E, { t: 'porta', j: 0 }, 0); E.combate.ajudantes = [1]; E.combate.acordo = { 1: { pede: 0 } }; E.combate.mon = 99;
  dados([0.99]);
  ok(R.aplicar(E, { t: 'fugir', j: 1 }, 0) !== '', 'só quem luta começa a fuga');
  ok(R.aplicar(E, { t: 'fugir', j: 0 }, 0) === '' && E.combate && R.quemCorre(E.combate) === 1, 'depois corre quem ajuda');
  ok(R.aplicar(E, { t: 'jogar', j: 2, id: rf.id, alvo: 0 }, 0) !== '' && R.aplicar(E, { t: 'fugir', j: 0 }, 0) !== '', 'na fuga ninguém mexe na luta');
  ok(R.botAgir(E, 0) === null, 'bot não age na vez de humano correr');
  dados([0]);
  ok(R.aplicar(E, { t: 'fugir', j: 1 }, 0) === '' && !E.combate && E.jog[1].nivel === 3 && E.jog[0].nivel === 5, 'ajudante foi pego, quem lutou escapou');
  Math.random = rnd;
}
// proteção só é gasta se a maldição for afetar
{
  const E = R.novoEstado([{ nome: 'A' }, { nome: 'B' }]), [A, B] = E.jog;
  const anel = pegar(E, k => k.ef === 'anel'), fer = pegar(E, k => k.tipo === 'maldicao' && k.mal.slot === 'armadura'), arm = pegar(E, k => k.tipo === 'item' && k.slot === 'armadura');
  B.equip = []; B.mao = [anel]; A.mao = [fer];
  ok(fer && R.aplicar(E, { t: 'jogar', j: 0, id: fer.id, alvo: 1 }, 0) === '' && B.mao.includes(anel), 'maldição sem efeito não gasta a proteção');
  ok(E.log[E.log.length - 1].includes('Não aconteceu nada'), 'e avisa que nada aconteceu');
  A.mao = [pegar(E, k => k === fer)]; B.equip = [arm];
  ok(R.aplicar(E, { t: 'jogar', j: 0, id: fer.id, alvo: 1 }, 0) === '' && !B.mao.includes(anel) && B.equip.includes(arm), 'maldição que afeta gasta a proteção e é cancelada');
}
// oferta de ajuda cai quando a luta muda
{
  const E = R.novoEstado([{ nome: 'A' }, { nome: 'B' }, { nome: 'C' }]);
  const troll = pegar(E, k => k.nome === 'Troll do Comentário'), rf0 = pegar(E, k => k.tipo === 'reforco' && k.bonus > 0), nv0 = pegar(E, k => k.tipo === 'nivel');
  E.vez = 0; E.fase = 'inicio'; E.jog.forEach(p => { p.nivel = 2; E.descPorta.push(...p.mao); p.equip = []; p.classes = []; p.racas = []; p.mao = []; });
  E.descPorta.push(rf0); E.descTes.push(nv0); E.portas.unshift(troll);
  const rf = pegar(E, k => k.tipo === 'reforco' && k.bonus > 0), nv = pegar(E, k => k.tipo === 'nivel'); E.jog[2].mao = [rf]; E.jog[1].mao = [nv];
  R.aplicar(E, { t: 'porta', j: 0 }, 0);
  R.aplicar(E, { t: 'ajuda', j: 1, pede: 1 }, 0); R.aplicar(E, { t: 'semAjuda', j: 2 }, 0);
  ok(E.combate.ofertas[1] === 1, 'oferta feita');
  ok(R.aplicar(E, { t: 'jogar', j: 2, id: rf.id, alvo: 0 }, 0) === '' && E.combate.ofertas[1] == null && E.combate.expirou[1], 'monstro mudou: a oferta expirou');
  ok(R.faltaVotar(E).includes(1) && E.log.some(l => l.startsWith('⌛')), 'quem ofereceu responde de novo');
  R.aplicar(E, { t: 'ajuda', j: 1, pede: 2 }, 0);
  ok(E.combate.ofertas[1] === 2 && !E.combate.expirou[1], 'oferta nova vale');
  ok(R.aplicar(E, { t: 'jogar', j: 1, id: nv.id }, 0) === '' && E.combate.ofertas[1] == null, 'força de quem ofereceu mudou: expirou');
}
// doar e trocar cartas de classe e raça da mão
{
  const E = R.novoEstado([{ nome: 'A' }, { nome: 'B' }]), [A, B] = E.jog;
  const cl = pegar(E, k => k.tipo === 'classe'), ra = pegar(E, k => k.tipo === 'raca'), it = pegar(E, k => k.tipo === 'item');
  A.mao = [cl, ra]; B.equip = [it]; B.mao = [];
  ok(R.aplicar(E, { t: 'propor', j: 0, alvo: 1, dou: [cl.id], presente: true }, 0) === '', 'classe pode ser dada de presente');
  ok(R.aplicar(E, { t: 'aceitarTroca', j: 1, id: E.trocas[0].id }, 0) === '' && B.mao.includes(cl) && !A.mao.includes(cl), 'classe mudou de mão');
  ok(R.aplicar(E, { t: 'propor', j: 0, alvo: 1, dou: [ra.id], quero: [it.id] }, 0) === '' && R.aplicar(E, { t: 'aceitarTroca', j: 1, id: E.trocas[0].id }, 0) === '' && B.mao.includes(ra) && A.mao.includes(it), 'raça trocada por item');
}
// Mestiço: entra mesmo sem raça e fica pronto para receber duas
{
  const E = R.novoEstado([{ nome: 'A' }, { nome: 'B' }]), p = E.jog[0], me = pegar(E, k => k.ef === 'mestico');
  p.racas = []; p.mao = [me];
  ok(R.aplicar(E, { t: 'jogar', j: 0, id: me.id }, 0) === '' && p.mestico === me && R.maxRacas(p) === 2, 'Mestiço entra sem raça');
  virar(E, 0, 'raca', 'elfo');
  const an = pegar(E, k => k.ra === 'anao'); p.mao.push(an);
  ok(R.aplicar(E, { t: 'jogar', j: 0, id: an.id }, 0) === '' && p.racas.length === 2, 'segunda raça com o Mestiço');
  p.racas.slice().forEach(k => R.aplicar(E, { t: 'abandonar', j: 0, qual: 'raca', id: k.id }, 0));
  ok(!p.racas.length && p.mestico === me, 'Mestiço continua na mesa sem raça');
}
// proposta de troca parada não trava os bots numa luta
{
  const E = R.novoEstado([{ nome: 'A' }, { nome: 'B', bot: true }]), a = pegar(E, k => k.tipo === 'item');
  E.jog[0].mao.push(a); E.vez = 0; E.fase = 'inicio'; E.portas.unshift(pegar(E, k => k.nome === 'Troll do Comentário'));
  R.aplicar(E, { t: 'propor', j: 0, alvo: 1, dou: a.id, presente: true }, 0); R.aplicar(E, { t: 'porta', j: 0 }, 0);
  const x = R.botAgir(E, 0);
  ok(x && x.t === 'aceitarTroca' && R.aplicar(E, x, 0) === '' && E.jog[1].mao.includes(a), 'bot aceita presente no meio da luta');
}
// vender, mudar de classe e trocar valem a qualquer hora, até no meio da luta; na fuga não
{
  const nova = () => {
    const E = R.novoEstado(['A', 'B', 'C'].map(nome => ({ nome }))); E.masm = null; E.vez = 0; E.fase = 'inicio';
    E.jog.forEach(p => { p.mao = []; p.equip = []; p.classes = []; p.racas = []; p.duas = false; p.nivel = 1; });
    return E;
  };
  const it = (i, valor, bonus = 0) => ({ id: 'vq' + i, tipo: 'item', nome: 'Item ' + i, bonus, valor, fugaB: 0, slot: 'pes', maos: 0 }), cl = c => R.baralhos().portas.find(k => k.cl === c);
  const luta = (E, nivel) => { const k = pegar(E, k => k.tipo === 'monstro' && !R.reacoes(k).length && !k.regra && !k.poupa && !k.mal.morte); k.nivel = nivel; E.portas.unshift(k); R.aplicar(E, { t: 'porta', j: 0 }, 0); return E.combate; };
  let E = nova(), B = E.jog[1]; B.mao = [it(1, 1000)];
  ok(R.aplicar(E, { t: 'vender', j: 1, ids: ['vq1'] }, 0) === '' && B.nivel === 2, 'venda fora da própria vez');
  E = nova(); let A = E.jog[0], c = luta(E, 3); A.equip = [it(2, 600, 2)]; A.mao = [it(3, 1400), cl('barbaro'), cl('ladino')];
  ok(!!c && R.forcaHerois(E) === 3 && R.aplicar(E, { t: 'vender', j: 0, ids: ['vq3', 'vq2'] }, 0) === '' && A.nivel === 3 && !A.equip.length && R.forcaHerois(E) === 3, 'venda na luta: sobe nível e o item vestido deixa de contar');
  ok(R.aplicar(E, { t: 'lutar', j: 0 }, 0) !== '' && R.aplicar(E, { t: 'jogar', j: 0, id: A.mao.find(k => k.cl === 'barbaro').id }, 0) === '' && R.aplicar(E, { t: 'lutar', j: 0 }, 0) === '', 'virar Guerreiro no meio da luta vence o empate');
  ok(E.combate.janela && R.aplicar(E, { t: 'abandonar', j: 0, qual: 'classe', id: A.classes[0].id }, 0) === '' && !E.combate.janela && !A.classes.length, 'largar a classe reabre a luta');
  ok(R.aplicar(E, { t: 'jogar', j: 0, id: A.mao.find(k => k.cl === 'ladino').id }, 0) === '' && R.temCl(A, 'ladino'), 'assume outra classe na luta');
  B = E.jog[1]; B.equip = [it(4, 100, 1)]; A.mao.push(it(5, 100));
  ok(R.aplicar(E, { t: 'propor', j: 0, alvo: 1, dou: ['vq5'], quero: ['vq4'] }, 0) === '' && R.aplicar(E, { t: 'aceitarTroca', j: 1, id: E.trocas[0].id }, 0) === '' && A.mao.some(k => k.id === 'vq4'), 'troca no meio da luta');
  ok(R.aplicar(E, { t: 'equipar', j: 0, id: 'vq4' }, 0) === '' && A.equip.some(k => k.id === 'vq4'), 'veste na luta o item que ganhou na troca');
  // na fuga nada disso vale
  A.mao.push(it(6, 1000), cl('barbaro')); R.aplicar(E, { t: 'propor', j: 1, alvo: 0, dou: ['vq5'], presente: true }, 0);
  E.combate.fuga = { ordem: [0], k: 0, feito: [], pend: { mid: E.combate.monstros[0].carta.id, d: 1 } };
  const n = A.nivel, t = E.trocas[0].id;
  ok([{ t: 'vender', ids: ['vq6'] }, { t: 'abandonar', qual: 'classe', id: A.classes[0].id }, { t: 'jogar', id: A.mao.find(k => k.cl === 'barbaro').id }, { t: 'propor', alvo: 1, dou: ['vq6'], presente: true }, { t: 'aceitarTroca', id: t }].every(a => /fuga/.test(R.aplicar(E, { ...a, j: 0 }, 0))) && A.nivel === n && E.trocas.length === 1, 'fugindo não vende, não troca e não muda de classe');
  // último nível continua só com monstro
  E = nova(); luta(E, 20); E.jog[0].nivel = E.meta ? E.meta - 1 : 9; E.jog[0].mao = [it(7, 5000)]; ok(R.aplicar(E, { t: 'vender', j: 0, ids: ['vq7'] }, 0) !== '', 'vender na luta não dá o último nível');
  // Halfling: dobro uma vez por rodada, não a cada vez dos outros
  E = nova(); A = E.jog[0]; A.racas = [R.baralhos().portas.find(k => k.ra === 'gnomo')]; A.mao = [it(8, 500), it(9, 500)];
  ok(R.aplicar(E, { t: 'vender', j: 0, ids: ['vq8'] }, 0) === '', 'Halfling vende pelo dobro'); E.fase = 'depois'; R.aplicar(E, { t: 'fimTurno', j: 0 }, 0);
  ok(E.vez === 1 && R.aplicar(E, { t: 'vender', j: 0, ids: ['vq9'] }, 0) !== '', 'Halfling: o dobro não volta na vez dos outros'); E.vez = 2; E.fase = 'depois'; R.aplicar(E, { t: 'fimTurno', j: 2 }, 0);
  ok(E.vez === 0 && R.aplicar(E, { t: 'vender', j: 0, ids: ['vq9'] }, 0) === '', 'Halfling: o dobro volta na vez dele');
  // bot vende ou vira Guerreiro para virar a luta
  E = nova(); E.jog[0].bot = true; c = luta(E, 1); E.jog[0].mao = [it(10, 1000)]; let x = R.botAgir(E, 1e6); ok(x && x.t === 'vender', 'bot vende na luta para vencer');
  E.jog[0].mao = [cl('barbaro')]; x = R.botAgir(E, 1e6); ok(x && x.t === 'jogar' && R.aplicar(E, x, 1e6) === '' && R.temCl(E.jog[0], 'barbaro'), 'bot vira Guerreiro para vencer o empate');
}

// contraoferta
{
  const E = luta('Dragão de Estimação');
  R.aplicar(E, { t: 'porta', j: 0 }, 0);
  ok(R.aplicar(E, { t: 'contra', j: 0, de: 1, pede: 1 }, 0) !== '', 'sem oferta não há contra');
  ok(R.aplicar(E, { t: 'ajuda', j: 1, pede: 3 }, 0) === '', 'oferta');
  ok(R.aplicar(E, { t: 'contra', j: 1, de: 1, pede: 1 }, 0) !== '', 'só quem luta faz contra');
  if (R.faltaVotar(E).length) {
    ok(R.aplicar(E, { t: 'contra', j: 0, de: 1, pede: 1 }, 0) !== '' && R.aplicar(E, { t: 'aceitar', j: 0, de: 1 }, 0) !== '', 'espera todos responderem');
    R.faltaVotar(E).forEach(i => R.aplicar(E, { t: 'semAjuda', j: i }, 0));
  }
  ok(R.faltaVotar(E).length === 0, 'todos responderam');
  ok(R.aplicar(E, { t: 'contra', j: 0, de: 1, pede: 1 }, 0) === '' && E.combate.contras[1] === 1, 'contra guardada');
  ok(R.aplicar(E, { t: 'recusarContra', j: 1 }, 0) === '' && E.combate.contras[1] == null && E.combate.ofertas[1] === 3, 'recusar mantém a oferta original');
  R.aplicar(E, { t: 'contra', j: 0, de: 1, pede: 2 }, 0);
  ok(R.aplicar(E, { t: 'aceitarContra', j: 1 }, 0) === '', 'aceitar contra');
  ok(E.combate.ajudantes[0] === 1 && E.combate.acordo[1].pede === 2, 'vira ajudante pelo valor novo');
  ok(R.aplicar(E, { t: 'aceitarContra', j: 1 }, 0) !== '', 'não aceita duas vezes');
}
// joelheiras forçam 0 também na contra
{
  const E = luta('Dragão de Estimação');
  E.jog[0].equip.push(pegar(E, k => k.joelheira));
  R.aplicar(E, { t: 'porta', j: 0 }, 0);
  R.aplicar(E, { t: 'ajuda', j: 1, pede: 3 }, 0);
  ok(E.combate.ofertas[1] === 0, 'joelheira zera oferta');
  ok(!E.log.some(t => /de graça/.test(t)), 'o registro não entrega a joelheira antes');
  R.faltaVotar(E).forEach(i => R.aplicar(E, { t: 'semAjuda', j: i }, 0));
  R.aplicar(E, { t: 'contra', j: 0, de: 1, pede: 2 }, 0);
  ok(E.combate.contras[1] === 0, 'joelheira zera contra');
  ok(R.aplicar(E, { t: 'aceitar', j: 0, de: 1 }, 0) === '' && E.combate.acordo[1].pede === 0 && /caiu no carisma/.test(E.log[E.log.length - 1]), 'aceita a ajuda: o registro conta que caiu no carisma');
}

// partida curta: 2 raças e 2 classes sem carta, em todos os modos; a normal não muda
for (const [n, op] of [[3, { meta: 8 }], [4, { modo: 'duplas', alvo: 14 }], [6, { modo: 'trio', alvo: 21 }], [4, { modo: 'coop' }]]) for (const curta of [true, false]) {
  const E = R.novoEstado(Array.from({ length: n }, (_, i) => ({ nome: 'J' + i })), { ...op, curta }), p = E.jog[0], q = [...E.portas, ...E.tesouros, ...E.jog.flatMap(x => x.mao)].some(k => k.ef === 'super' || k.ef === 'mestico');
  ok(q === !curta, 'Super-Herói e Mestiço só fora da curta'); E.fase = 'inicio';
  for (const [tipo, lista, ks] of [['raca', 'racas', ['elfo', 'orc', 'anao']], ['classe', 'classes', ['bardo', 'ladino', 'clerigo']]]) {
    const C = ks.map(c => pegar(E, k => k.tipo === tipo && (k.ra || k.cl) === c)); p.mao = C.slice();
    C.slice(0, 2).forEach(k => R.aplicar(E, { t: 'jogar', j: 0, id: k.id }, 0)); ok(p[lista].length === (curta ? 2 : 1), lista + ' na partida ' + (curta ? 'curta' : 'normal'));
    if (curta) { ok(R.aplicar(E, { t: 'jogar', j: 0, id: C[2].id }, 0) !== '', 'a terceira pede qual sai'); ok(R.aplicar(E, { t: 'jogar', j: 0, id: C[2].id, troca: C[0].id }, 0) === '' && p[lista].length === 2, 'troca uma das duas'); }
  }
}
// partida curta
{
  const E = R.novoEstado([{ nome: 'A' }, { nome: 'B' }], { meta: 8 });
  ok(E.meta === 8, 'meta 8');
  const E2 = R.novoEstado([{ nome: 'A' }, { nome: 'B' }]);
  ok(E2.meta === 10, 'meta padrão 10');
  const p = E.jog[0]; E.vez = 0; E.fase = 'inicio'; p.nivel = 7;
  const nv = pegar(E, k => k.tipo === 'nivel'); p.mao.push(nv);
  ok(R.aplicar(E, { t: 'jogar', j: 0, id: nv.id }, 0) !== '', 'carta de nível não leva ao 8');
  p.nivel = 6; ok(R.aplicar(E, { t: 'jogar', j: 0, id: nv.id }, 0) === '' && p.nivel === 7 && !E.fim, 'carta de nível leva ao 7');
}
{
  const E = luta('Lesma de Meia Usada', { meta: 8 });
  const p = E.jog[0]; p.nivel = 7;
  R.aplicar(E, { t: 'porta', j: 0 }, 0);
  ok(R.aplicar(E, { t: 'lutar', j: 0 }, 0) === '', 'lutar');
  R.aplicar(E, { t: 'ok', j: 1 }, 0); R.tique(E, 99999);
  ok(E.fim && E.venceu === 0 && p.nivel === 8, 'vence no nível 8');
}

// detalhe da força
{
  const E = luta('Rato Contador'); virar(E, 0, 'raca', 'elfo');
  const p = E.jog[0]; p.nivel = 4; p.galinha = true;
  const mach = pegar(E, k => k.nome === 'Machado Enorme'); p.equip.push(mach);
  R.aplicar(E, { t: 'porta', j: 0 }, 0);
  const d = R.detalheForca(E, 0);
  ok(JSON.stringify(d) === JSON.stringify([{ rotulo: 'Nível', valor: 4 }, { rotulo: 'Machado Enorme', valor: 4 }, { rotulo: 'Galinha na cabeça', valor: -1 }]), 'detalheForca ' + JSON.stringify(d));
  const dm = R.detalheMonstro(E, 0);
  ok(dm.some(x => x.rotulo === 'Contra Elfo' && x.valor === 2) && dm.reduce((s, x) => s + x.valor, 0) === R.forcaMonstro(E, E.combate.monstros[0]), 'detalheMonstro com bônus contra');
  ok(R.detalheHerois(E).reduce((s, x) => s + x.valor, 0) === R.forcaHerois(E), 'detalheHerois soma');
}

// caridade: não dá para fugir dela descartando
{
  const E = R.novoEstado([{ nome: 'A' }, { nome: 'B' }]);
  const p = E.jog[0]; E.vez = 0; E.fase = 'depois';
  while (p.mao.length < 7) p.mao.push(E.portas.shift());
  ok(R.aplicar(E, { t: 'fimTurno', j: 0 }, 0) === '' && E.fase === 'caridade', 'entra na caridade');
  ok(R.aplicar(E, { t: 'descartar', j: 0, id: p.mao[0].id }, 0) !== '', 'não existe descarte à toa');
  ok(R.aplicar(E, { t: 'dar', j: 0, id: p.mao[0].id }, 0) === '', 'dar funciona na caridade');
}
// doar no próprio turno: não passa a vez, e não dá fora dele nem em luta
{
  const E = R.novoEstado([{ nome: 'A' }, { nome: 'B' }]); const [a, b] = E.jog; E.vez = 0; E.fase = 'inicio'; b.mao = b.mao.slice(0, 2); a.mao = a.mao.slice(0, 4);
  ok(R.aplicar(E, { t: 'dar', j: 0, id: a.mao[0].id }, 0) === '' && E.vez === 0 && E.fase === 'inicio' && a.mao.length === 3 && b.mao.length === 3, 'doa no turno sem passar a vez');
  ok(R.aplicar(E, { t: 'dar', j: 1, id: b.mao[0].id }, 0) !== '', 'fora do turno não doa');
  while (b.mao.length < 6) b.mao.push(E.portas.pop());
  ok(R.aplicar(E, { t: 'dar', j: 0, id: a.mao[0].id }, 0) !== '' && a.mao.length === 3, 'sem espaço em ninguém, a carta fica');
}
// Cesta Básica: 1 tesouro para o último que está longe, menos no Todos Juntos
{
  const vira = (niv, op, n = 3) => { const E = R.novoEstado(Array.from({ length: n }, (_, i) => ({ nome: 'J' + i })), op); E.jog.forEach((p, i) => { p.nivel = niv[i]; p.mao = p.mao.slice(0, 3); }); E.vez = 0; E.fase = 'depois'; R.aplicar(E, { t: 'fimTurno', j: 0 }, 0); return E.jog[1].mao.length; };
  ok(vira([4, 1, 4]) === 4 && vira([3, 1, 3]) === 4, 'último 2 ou mais atrás ganha 1'); ok(vira([2, 1, 2]) === 3, 'perto do líder não ganha'); ok(vira([4, 4, 1]) === 3, 'quem não é o último não ganha');
  ok(vira([4, 1, 4], { modo: 'coop' }) === 3 && vira([6, 1, 6, 1], { modo: 'duplas' }, 4) === 4, 'Todos Juntos não tem cesta; Duplas tem');
}
// Sangue nos Olhos: +2 por fuga (escapando ou não), até +6; vencer zera
{
  const E = luta('Troll do Comentário'), p = E.jog[0], volta = () => { E.fase = 'inicio'; E.vez = 0; p.mao = []; p.equip = []; p.classes = []; p.racas = []; p.nivel = 1; E.portas.unshift(pegar(E, k => k.nome === 'Troll do Comentário')); R.aplicar(E, { t: 'porta', j: 0 }, 0); };
  E.jog[1].mao = []; const r = [];
  for (const d of [6, 1, 6, 6]) { volta(); E.dados = [d]; ok(R.detalheForca(E, 0).reduce((s, x) => s + x.valor, 0) === R.forcaJog(E, 0), 'raiva no detalhe'); r.push(R.forcaJog(E, 0)); R.aplicar(E, { t: 'fugir', j: 0, mid: E.combate.monstros[0].carta.id }, 0); }
  ok(!E.combate && r.join() === '1,3,5,7' && p.raiva === 6, 'raiva sobe até 6: ' + r + ' ' + p.raiva);
  volta(); p.nivel = 9; E.meta = 20; E.combate.her = 50; ok(R.aplicar(E, { t: 'lutar', j: 0 }, 0) === '', 'luta'); R.tique(E, 1e9); ok(!E.combate && !p.raiva, 'vencer zera');
}
// Milagre: sobe antes de vencer no log; maldição sem efeito avisa
{
  const E = R.novoEstado([{ nome: 'A' }, { nome: 'B' }]);
  const p = E.jog[0]; E.vez = 0; E.fase = 'inicio'; p.nivel = 9; virar(E, 0, 'classe', 'clerigo');
  const mil = R.baralhos().portas.find(k => k.ef === 'milagre'); mil.id = 'milteste'; p.mao.push(mil); // carta extra só neste teste
  R.aplicar(E, { t: 'jogar', j: 0, id: p.mao[p.mao.length - 1].id }, 0);
  const iS = E.log.findIndex(l => l.includes('(Clérigo) subiu')), iV = E.log.findIndex(l => l.includes('venceu'));
  ok(E.fim && iS >= 0 && iS < iV, 'milagre: subiu antes de venceu');
}
{
  const E = R.novoEstado([{ nome: 'A' }, { nome: 'B' }]);
  const p = E.jog[1]; p.equip = []; for (const k of p.mao.filter(k => k.ef === 'anel')) { p.mao.splice(p.mao.indexOf(k), 1); E.descTes.push(k); }
  E.jog[0].mao.push(pegar(E, k => k.nome === 'Calor de Cuiabá'));
  R.aplicar(E, { t: 'jogar', j: 0, id: E.jog[0].mao[E.jog[0].mao.length - 1].id, alvo: 1 }, 0);
  ok(E.log[E.log.length - 1].includes('Não aconteceu nada'), 'maldição sem efeito avisa');
}

// caridade: vai para o pior colocado, nunca para o descarte
{
  const E = R.novoEstado([{ nome: 'A' }, { nome: 'B' }, { nome: 'C' }]);
  E.descTes.push(...E.jog[1].mao.splice(4), ...E.jog[2].mao.splice(2)); E.jog[0].nivel = 1; E.jog[1].nivel = 3; E.jog[2].nivel = 3;
  ok(R.alvoCaridade(E, 0) === 2, 'empate na colocação: menos cartas na mão');
  E.jog[2].nivel = 5; ok(R.alvoCaridade(E, 0) === 1, 'caridade vai para o pior colocado');
  // mesmo nível mais alto, mas muito mais fraco: a força pesa na média
  E.jog[1].equip.push(pegar(E, k => k.nome === 'Machado Enorme'), pegar(E, k => k.nome === 'Botas de Mola')); E.jog[1].equip[0].bonus = 9;
  E.jog[2].nivel = 4; ok(R.colocacao(E, 1) > R.colocacao(E, 2) && R.alvoCaridade(E, 0) === 2, 'itens contam um pouco');
  E.jog[2].nivel = 6; ok(R.alvoCaridade(E, 0) === 1, 'nível pesa bem mais que item'); E.jog[2].nivel = 4;
  R.aplicar(E, { t: 'desequipar', j: 1, id: E.jog[1].equip[0].id }, 0); ok(R.alvoCaridade(E, 0) === 2, 'guardar item forte não engana a colocação');
  E.descTes.push(...E.jog[1].equip.splice(0)); E.jog[1].mao = E.jog[1].mao.slice(0, 2); E.jog[2].nivel = 6;
  E.vez = 0; E.fase = 'caridade'; while (E.jog[0].mao.length < 8) E.jog[0].mao.push(E.tesouros.pop());
  const d0 = E.descPorta.length + E.descTes.length, n1 = E.jog[1].mao.length;
  R.aplicar(E, { t: 'dar', j: 0, id: E.jog[0].mao[0].id }, 0);
  ok(E.descPorta.length + E.descTes.length === d0 && E.jog[1].mao.length === n1 + 1, 'doação não vai para o descarte');
}
// partilha: quem venceu escolhe os tesouros do ajudante
{
  const E = luta('Dragão de Estimação');
  R.aplicar(E, { t: 'porta', j: 0 }, 0);
  const c = E.combate; c.ajudantes = [1]; c.acordo = { 1: { pede: 1 } }; c.her = 99;
  R.aplicar(E, { t: 'lutar', j: 0 }, 0); R.tique(E, 1e9);
  const P = E.partilha;
  ok(P && P.de === 0 && P.para === 1 && P.n === 1, 'abre a partilha');
  if (P) {
    ok(R.aplicar(E, { t: 'fimTurno', j: 0 }, 0) !== '', 'trava o resto até dividir');
    ok(R.aplicar(E, { t: 'partilhar', j: 1, ids: [P.cartas[0].id] }, 0) !== '', 'só quem venceu divide');
    ok(R.aplicar(E, { t: 'partilhar', j: 0, ids: [] }, 0) !== '', 'precisa escolher a quantidade certa');
    const id = P.cartas[P.cartas.length - 1].id, n0 = E.jog[0].mao.length, tot = P.cartas.length;
    ok(R.aplicar(E, { t: 'partilhar', j: 0, ids: [id] }, 0) === '' && E.jog[1].mao.some(k => k.id === id) && E.jog[0].mao.length === n0 + tot - 1 && !E.partilha, 'divide como escolhido');
  }
}
// só um ajudante por luta
{
  const E = R.novoEstado([{ nome: 'A' }, { nome: 'B' }, { nome: 'C' }]);
  E.vez = 0; E.fase = 'inicio'; E.jog.forEach(p => { p.nivel = 1; p.equip = []; p.classes = []; p.racas = []; });
  E.portas.unshift(pegar(E, k => k.nome === 'Dragão de Estimação'));
  R.aplicar(E, { t: 'porta', j: 0 }, 0);
  R.aplicar(E, { t: 'ajuda', j: 1, pede: 1 }, 0); R.aplicar(E, { t: 'ajuda', j: 2, pede: 1 }, 0);
  ok(R.aplicar(E, { t: 'aceitar', j: 0, de: 1 }, 0) === '', 'aceita um ajudante');
  ok(R.aplicar(E, { t: 'aceitar', j: 0, de: 2 }, 0) !== '' && R.aplicar(E, { t: 'ajuda', j: 2, pede: 0 }, 0) !== '', 'não entra um segundo');
}
// perda com mais de uma opção: quem perde escolhe; o jogo espera
{
  const E = R.novoEstado([{ nome: 'A' }, { nome: 'B' }]), [A, B] = E.jog;
  const it = () => pegar(E, k => k.tipo === 'item' && !k.grande), a = it(), b = it(), mal = pegar(E, k => k.tipo === 'maldicao' && k.mal.pequeno);
  B.racas = []; E.portas.push(...B.mao); B.mao = []; B.equip = [a, b]; A.mao.push(mal); E.masm = null;
  ok(R.aplicar(E, { t: 'jogar', j: 0, id: mal.id, alvo: 1 }, 0) === '' && B.equip.length === 2 && E.perdas.length === 1, 'pergunta qual item pequeno');
  ok(R.aplicar(E, { t: 'porta', j: E.vez }, 0) !== '', 'o jogo espera a escolha');
  ok(R.aplicar(E, { t: 'perder', j: 0, ids: [a.id] }, 0) !== '' && R.aplicar(E, { t: 'perder', j: 1, ids: [] }, 0) !== '' && R.aplicar(E, { t: 'perder', j: 1, ids: [a.id, b.id] }, 0) !== '', 'só quem perde escolhe, e só uma');
  ok(R.aplicar(E, { t: 'perder', j: 1, ids: [b.id] }, 0) === '' && B.equip.length === 1 && B.equip[0] === a && !E.perdas.length, 'perdeu o escolhido');
  const m2 = pegar(E, k => k.tipo === 'maldicao' && k.mal.melhor); A.mao.push(m2);
  ok(R.aplicar(E, { t: 'jogar', j: 0, id: m2.id, alvo: 1 }, 0) === '' && !B.equip.length && !E.perdas.length, 'uma opção só: perde direto');
  const m3 = pegar(E, k => k.tipo === 'maldicao' && k.mal.cartas); A.mao.push(m3); B.mao = [it(), it(), it()];
  ok(R.aplicar(E, { t: 'jogar', j: 0, id: m3.id, alvo: 1 }, 0) === '' && B.mao.length === 1 && !E.perdas.length, 'ao acaso continua sorteio');
}
// com duas classes, a pessoa diz qual sai
{
  const E = R.novoEstado([{ nome: 'A' }, { nome: 'B' }]), p = E.jog[0], c = n => pegar(E, k => k.tipo === 'classe' && k.cl === n);
  const x = c('ladino'), y = c('bardo'), z = c('clerigo'); p.super = pegar(E, k => k.ef === 'super'); p.classes = [x, y]; p.mao = [z];
  ok(R.aplicar(E, { t: 'jogar', j: 0, id: z.id }, 0) !== '' && p.mao.length === 1, 'pergunta qual classe sai');
  ok(R.aplicar(E, { t: 'jogar', j: 0, id: z.id, troca: y.id }, 0) === '' && p.classes.includes(x) && p.classes.includes(z) && !p.classes.includes(y), 'saiu a escolhida');
}
// carta de subir nível entra na troca
{
  const E = R.novoEstado([{ nome: 'A' }, { nome: 'B' }]), n = pegar(E, k => k.tipo === 'nivel'), i = pegar(E, k => k.tipo === 'item'); E.jog[0].mao = [n]; E.jog[1].equip = [i];
  ok(R.aplicar(E, { t: 'propor', j: 0, alvo: 1, dou: [n.id], quero: [i.id] }, 0) === '' && R.aplicar(E, { t: 'aceitarTroca', j: 1, id: E.trocas[0].id }, 0) === '' && E.jog[1].mao.includes(n), 'carta de nível trocada');
}
// troca de itens
{
  const E = R.novoEstado([{ nome: 'A' }, { nome: 'B', bot: true }]);
  const a = pegar(E, k => k.tipo === 'item'), b = pegar(E, k => k.tipo === 'item');
  E.jog[0].mao.push(a); E.jog[1].equip.push(b);
  ok(R.aplicar(E, { t: 'propor', j: 0, alvo: 1, dou: a.id, quero: b.id }, 0) === '' && E.trocas.length === 1, 'proposta guardada');
  ok(R.aplicar(E, { t: 'propor', j: 0, alvo: 1, dou: a.id, quero: b.id }, 0) !== '', 'uma proposta por vez');
  ok(R.aplicar(E, { t: 'aceitarTroca', j: 0, id: E.trocas[0].id }, 0) !== '', 'quem propôs não aceita');
  ok(R.aplicar(E, { t: 'aceitarTroca', j: 1, id: E.trocas[0].id }, 0) === '' && E.jog[1].mao.includes(a) && E.jog[0].mao.includes(b) && !E.trocas.length, 'troca feita');
  const x = pegar(E, k => k.tipo === 'monstro'); E.jog[0].mao.push(x);
  ok(R.aplicar(E, { t: 'propor', j: 0, alvo: 1, dou: x.id, presente: true }, 0) === '', 'qualquer carta da mão pode ser dada'); R.aplicar(E, { t: 'cancelarTroca', j: 0, id: E.trocas[0].id }, 0);
  ok(R.aplicar(E, { t: 'propor', j: 0, alvo: 1, dou: b.id, presente: true }, 0) === '', 'presente');
  ok(R.botAgir(E, 0).t === 'aceitarTroca', 'bot aceita presente');
}
// troca de um por vários
{
  const E = R.novoEstado([{ nome: 'A' }, { nome: 'B' }]), it = () => pegar(E, k => k.tipo === 'item'), [A, B] = E.jog; A.equip = []; B.equip = [];
  const a = it(), a2 = it(), b = it(), b2 = it(), b3 = it(); A.mao.push(a, a2); B.equip.push(b, b2); B.mao.push(b3);
  ok(R.aplicar(E, { t: 'propor', j: 0, alvo: 1, dou: [], quero: [b.id] }, 0) !== '', 'precisa dar algo');
  ok(R.aplicar(E, { t: 'propor', j: 0, alvo: 1, dou: [a.id], quero: [b.id, a2.id] }, 0) !== '', 'só pede o que é do outro');
  ok(R.aplicar(E, { t: 'propor', j: 0, alvo: 1, dou: [a.id, a.id], quero: [b.id, b2.id, b3.id] }, 0) === '' && E.trocas[0].dou.length === 1, 'um por três, sem repetir');
  const n = A.mao.length + B.mao.length + B.equip.length;
  ok(R.aplicar(E, { t: 'aceitarTroca', j: 1, id: E.trocas[0].id }, 0) === '' && [b, b2, b3].every(k => A.mao.includes(k)) && B.mao.includes(a) && !B.equip.length && A.mao.length + B.mao.length === n, 'um por três trocado sem perder carta');
  ok(R.aplicar(E, { t: 'propor', j: 0, alvo: 1, dou: [b.id, b2.id], quero: [a.id] }, 0) === '', 'dois por um');
  E.descTes.push(E.jog[0].mao.splice(E.jog[0].mao.indexOf(b2), 1)[0]); R.aplicar(E, { t: 'mostrar', j: 0, id: b.id }, 0); ok(!E.trocas.length, 'some quando um dos itens sai');
}
// punhalada: uma vez em cada um que luta
{
  const E = R.novoEstado([{ nome: 'A' }, { nome: 'B' }, { nome: 'C' }]);
  E.vez = 0; E.fase = 'inicio'; E.portas.unshift(pegar(E, k => k.tipo === 'monstro'));
  R.aplicar(E, { t: 'porta', j: 0 }, 0); const c = E.combate; c.ajudantes = [1];
  E.jog[2].classes = [pegar(E, k => k.tipo === 'classe' && k.cl === 'ladino')];
  while (E.jog[2].mao.length < 4) E.jog[2].mao.push(E.portas.pop());
  ok(R.aplicar(E, { t: 'punhalada', j: 2, id: E.jog[2].mao[0].id, alvo: 0 }, 0) === '', 'apunhala quem luta');
  ok(R.aplicar(E, { t: 'punhalada', j: 2, id: E.jog[2].mao[0].id, alvo: 0 }, 0) !== '', 'não repete na mesma vítima');
  ok(R.aplicar(E, { t: 'punhalada', j: 2, id: E.jog[2].mao[0].id, alvo: 1 }, 0) === '', 'apunhala o ajudante também');
  ok(R.alvosPunhal(E, 2).length === 0, 'sem mais vítimas');
}

// empate: quem luta e o ajudante Elfo chegam juntos ao último nível
{
  const E = luta('Dragão de Estimação');
  E.jog[0].nivel = 9; E.jog[1].nivel = 9; E.jog[1].racas = [pegar(E, k => k.tipo === 'raca' && k.ra === 'elfo')];
  R.aplicar(E, { t: 'porta', j: 0 }, 0);
  const c = E.combate; c.ajudantes = [1]; c.acordo = { 1: { pede: 1 } }; c.her = 99;
  R.aplicar(E, { t: 'lutar', j: 0 }, 0); R.tique(E, 1e9);
  ok(E.fim && E.jog[0].nivel === 10 && E.jog[1].nivel === 10, 'os dois chegam ao nível 10');
  ok(E.vencedores && E.vencedores.length === 2 && E.vencedores.includes(0) && E.vencedores.includes(1), 'os dois vencem (empate)');
  ok(E.log.some(l => l.includes('Empate')), 'registro fala do empate');
  ok(!E.partilha, 'não sobra partilha pendente no fim');
}
// sem Elfo não há empate: só quem lutou vence
{
  const E = luta('Dragão de Estimação');
  E.jog[0].nivel = 9; E.jog[1].nivel = 9; E.jog[1].racas = [];
  R.aplicar(E, { t: 'porta', j: 0 }, 0);
  const c = E.combate; c.ajudantes = [1]; c.acordo = { 1: { pede: 0 } }; c.her = 99;
  R.aplicar(E, { t: 'lutar', j: 0 }, 0); R.tique(E, 1e9);
  ok(E.fim && E.vencedores.length === 1 && E.venceu === 0 && E.jog[1].nivel === 9, 'ajudante que não é Elfo não vence junto');
}

// Jeitinho: fica preso ao item, ignora requisito e limite, sai junto com ele
{
  const E = luta('Dragão de Estimação'), p = E.jog[0], jt = pegar(E, k => k.ef === 'jeitinho'), jt2 = pegar(E, k => k.ef === 'jeitinho');
  p.mao = [jt, jt2]; p.equip = []; p.classes = []; p.racas = [];
  const cab = [0, 1].map(() => pegar(E, k => k.slot === 'cabeca')), duas = pegar(E, k => k.maos === 2 && !k.req), req = pegar(E, k => k.req && k.req.classe && k.bonus);
  cab[0].req = cab[1].req = null; p.equip.push(cab[0], duas); p.mao.push(cab[1], req);
  ok(R.podeEquipar(p, cab[1]) !== '', 'segundo capacete é barrado sem Jeitinho');
  ok(R.aplicar(E, { t: 'jogar', j: 0, id: jt.id, item: jt2.id }, 0) !== '', 'Jeitinho só prende em item');
  ok(R.aplicar(E, { t: 'jogar', j: 0, id: jt.id, item: cab[1].id }, 0) === '' && p.equip.includes(cab[1]) && !p.mao.includes(jt), 'Jeitinho equipa o segundo capacete');
  ok(!E.descPorta.includes(jt) && cab[1].jeitinho === jt, 'a carta fica presa ao item');
  R.aplicar(E, { t: 'porta', j: 0 }, 0); const f = R.forcaJog(E, 0);
  ok(E.combate && R.aplicar(E, { t: 'jogar', j: 0, id: jt2.id, item: req.id }, 0) === '', 'Jeitinho vale no meio da luta');
  ok(R.forcaJog(E, 0) === f + req.bonus, 'soma o bônus uma vez só');
  ok(R.aplicar(E, { t: 'jogar', j: 0, id: jt2.id, item: cab[1].id }, 0) !== '', 'não muda de item depois de baixado');
  E.combate = null; E.fase = 'depois';
  // roubo: o item vai embora sem o Jeitinho
  virar(E, 1, 'classe', 'ladino'); const alvo = [cab[1], req].find(k => !k.grande), cj = alvo.jeitinho; dados([0.99]);
  ok(R.aplicar(E, { t: 'roubar', j: 1, id: E.jog[1].mao[0].id, alvo: 0, item: alvo.id }, 0) === '', 'roubar'); Math.random = rnd;
  ok(E.jog[1].mao.includes(alvo) && !alvo.jeitinho && E.descPorta.includes(cj), 'roubado: Jeitinho no descarte');
}

// Casal de Monstros: entra outro igual; cada um tem força, tesouro, nível e dado próprios
{
  const E = luta('Troll do Comentário'); E.jog.forEach(p => { p.mao.forEach(k => (R.ehTesouro ? R.ehTesouro(k) : ['item', 'uso', 'nivel'].includes(k.tipo)) ? E.descTes.push(k) : E.descPorta.push(k)); p.mao = []; });
  const p = E.jog[0], q = E.jog[1]; p.nivel = 5;
  const total = () => E.portas.length + E.descPorta.length + E.tesouros.length + E.descTes.length + p.mao.length + q.mao.length;
  const T = total(), bravo = pegar(E, k => k.nome === 'Monstro Bravo'), casal = pegar(E, k => k.dobra); q.mao.push(bravo, casal);
  R.aplicar(E, { t: 'porta', j: 0 }, 0); const c = E.combate;
  R.aplicar(E, { t: 'jogar', j: 1, id: bravo.id, alvo: 0 }, 0); const f = R.forcaMonstros(E), t = c.monstros[0].carta.tes + bravo.tes;
  ok(R.aplicar(E, { t: 'jogar', j: 1, id: casal.id, alvo: 0 }, 0) === '', 'jogar o Casal');
  ok(c.monstros.length === 2 && c.monstros[1].carta.nome === 'Troll do Comentário' && c.monstros[0].carta.id !== c.monstros[1].carta.id, 'Casal: dois monstros iguais');
  ok(R.forcaMonstros(E) === f * 2 && c.monstros[1].ref.length === 1, 'Casal: o par vem com os reforços');
  const G = JSON.parse(JSON.stringify(E)); // para testar a vitória
  dados([0, 0]); R.aplicar(E, { t: 'fugir', j: 0, mid: c.monstros[1].carta.id }, 0);
  ok(E.combate && E.combate.fuga.feito.length === 1 && p.nivel === 3, 'Casal: um dado por monstro');
  R.aplicar(E, { t: 'fugir', j: 0 }, 0); Math.random = rnd;
  ok(!E.combate && p.nivel === 1, 'Casal: a segunda fuga também vale');
  ok(total() === T && !E.descPorta.some(k => k.copia), 'Casal: a cópia não vai para o baralho');
  G.combate.her = 99; R.aplicar(G, { t: 'lutar', j: 0 }, 0); for (let s = 0; s < 200 && G.combate; s++) R.tique(G, s * 1000);
  ok(!G.combate && G.jog[0].nivel === 5 + 2 && G.jog[0].mao.length === t * 2, 'Casal: vencer vale os dois monstros ' + G.jog[0].nivel + ' ' + G.jog[0].mao.length);
}

// última chance: dá para oferecer, negociar e aceitar ajuda sem parar o relógio
{
  const E = R.novoEstado([{ nome: 'A', sexo: 'm' }, { nome: 'B', sexo: 'm' }, { nome: 'C', sexo: 'm' }]);
  E.vez = 0; E.fase = 'inicio'; E.portas.unshift(pegar(E, k => k.nome === 'Troll do Comentário'));
  R.aplicar(E, { t: 'porta', j: 0 }, 0); const c = E.combate; c.her = 99; E.jog.forEach(p => { p.mao = []; p.racas = []; });
  ok(R.aplicar(E, { t: 'lutar', j: 0 }, 0) === '' && c.janela, 'abre a última chance');
  ok(R.aplicar(E, { t: 'ajuda', j: 1, pede: 1 }, 100) === '', 'oferece na última chance');
  ok(!R.tique(E, 200) && E.combate, 'a luta espera a resposta');
  ok(R.aplicar(E, { t: 'contra', j: 0, de: 1, pede: 0 }, 300) === '' && !R.tique(E, 400), 'contraoferta na última chance');
  ok(R.aplicar(E, { t: 'aceitarContra', j: 1 }, 500) === '' && c.ajudantes[0] === 1 && c.janela, 'entra e o relógio continua');
  ok(R.aplicar(E, { t: 'ajuda', j: 2, pede: 0 }, 600) !== '', 'segundo ajudante não entra');
  ok(R.tique(E, 700) && !E.combate, 'sem ninguém para atrapalhar, vence');
}
{
  const E = R.novoEstado([{ nome: 'A', sexo: 'm' }, { nome: 'B', sexo: 'm' }]);
  E.vez = 0; E.fase = 'inicio'; E.portas.unshift(pegar(E, k => k.nome === 'Troll do Comentário'));
  R.aplicar(E, { t: 'porta', j: 0 }, 0); E.combate.her = 99; E.jog.forEach(p => { p.mao = []; p.racas = []; });
  R.aplicar(E, { t: 'lutar', j: 0 }, 0); R.aplicar(E, { t: 'ajuda', j: 1, pede: 1 }, 0);
  ok(R.tique(E, 9001) && !E.combate, 'sem resposta, o tempo acaba e a luta termina');
  const F = R.novoEstado([{ nome: 'A', sexo: 'm', bot: true }, { nome: 'B', sexo: 'm' }]);
  F.vez = 0; F.fase = 'inicio'; F.portas.unshift(pegar(F, k => k.nome === 'Troll do Comentário'));
  R.aplicar(F, { t: 'porta', j: 0 }, 0); F.combate.her = 99; F.jog.forEach(p => { p.mao = []; p.racas = []; p.nivel = 1; });
  R.aplicar(F, { t: 'lutar', j: 0 }, 0); R.aplicar(F, { t: 'ajuda', j: 1, pede: 1 }, 0);
  const a = R.botAgir(F, 0); ok(a && a.t === 'recusar' && R.aplicar(F, a, 0) === '' && F.combate.ofertas[1] == null, 'bot vencendo dispensa ajuda paga');
  R.aplicar(F, { t: 'ajuda', j: 1, pede: 0 }, 0); const b = R.botAgir(F, 0); ok(b && b.t === 'aceitar' && R.aplicar(F, b, 0) === '', 'bot aceita de graça');
}

const limpa = E => E.jog.forEach(p => { E.descPorta.push(...p.mao); p.mao = []; });
// Orc: +2 sozinho e casca grossa contra maldição
{
  const E = luta('Troll do Comentário'); virar(E, 0, 'raca', 'orc'); limpa(E);
  const f0 = R.forcaJog(E, 0); R.aplicar(E, { t: 'porta', j: 0 }, 0);
  ok(R.forcaJog(E, 0) === f0 + 2, 'Orc sozinho +2');
  E.combate.ajudantes = [1]; ok(R.forcaJog(E, 0) === f0, 'Orc com ajudante não ganha');
}
for (const [d, segura] of [[.99, true], [0, false]]) {
  const E = luta('Azar Supremo'); E.portas.shift(); E.portas.unshift(pegar(E, k => k.nome === 'Ladeira de Ouro Preto')); virar(E, 0, 'raca', 'orc'); limpa(E); E.jog[0].nivel = 5;
  dados([d]); R.aplicar(E, { t: 'porta', j: 0 }, 0); Math.random = rnd;
  ok(E.jog[0].nivel === (segura ? 5 : 4), 'casca grossa com dado ' + (segura ? 'alto' : 'baixo'));
}
// Bardo: serenata (3+) e tesouro a mais quando vence sozinho
for (const [d, deu] of [[2, false], [3, true]]) {
  const E = luta('Troll do Comentário'), rnd = Math.random; virar(E, 0, 'classe', 'bardo'); R.aplicar(E, { t: 'porta', j: 0 }, 0); limpa(E);
  const p = E.jog[0], c = E.combate; p.mao.push(E.portas.pop(), E.portas.pop());
  dados([(d - .5) / 6]); ok(R.aplicar(E, { t: 'serenata', j: 0, id: p.mao[0].id, alvo: 1 }, 0) === '', 'serenata canta'); Math.random = rnd;
  ok(R.emCombate(E, 1) === deu && p.mao.length === 1, 'serenata com dado ' + d);
  if (deu) { ok(R.aplicar(E, { t: 'serenata', j: 0, id: p.mao[0].id, alvo: 2 }, 0) !== '', 'serenata: um ajudante só'); c.her = 99; const t = R.tesourosCombate(E), n = p.mao.length; R.aplicar(E, { t: 'lutar', j: 0 }, 0); if (E.combate) R.tique(E, 1e9); ok(!E.combate && !E.partilha && p.mao.length === n + t && !E.jog[1].mao.length, 'serenata: ajuda de graça e sem show solo'); }
  else { c.her = 99; const t = R.tesourosCombate(E); R.aplicar(E, { t: 'lutar', j: 0 }, 0); if (E.combate) R.tique(E, 1e9); ok(!E.combate && p.mao.length === 1 + t + 1, 'show solo: 1 tesouro a mais'); }
}
// Clérigo: ressuscita a porta e os tesouros da luta com ajuda
{
  const E = luta('Troll do Comentário'); limpa(E); const p = E.jog[0], n = E.portas.length; p.mao.push(E.tesouros.pop()); const x = pegar(E, k => k.tipo === 'raca'), paga = p.mao[0]; E.descPorta.push(x);
  ok(R.aplicar(E, { t: 'porta', j: 0, ress: true, id: paga.id }, 0) !== '', 'só o Clérigo ressuscita');
  virar(E, 0, 'classe', 'clerigo'); E.descPorta = E.descPorta.filter(k => k !== x); E.descPorta.push(x);
  ok(R.aplicar(E, { t: 'porta', j: 0, ress: true, id: paga.id, carta: 'nada' }, 0) !== '' && p.mao.includes(paga), 'topo mudou: não gasta a carta');
  ok(R.aplicar(E, { t: 'porta', j: 0, ress: true, id: paga.id, carta: x.id }, 0) === '' && p.mao.length === 1 && p.mao[0] === x && E.fase === 'porta2' && E.descTes.includes(paga), 'ressuscita a porta');
}
for (const n of [0, 1]) {
  const E = luta('Troll do Comentário'); virar(E, 0, 'classe', 'clerigo'); R.aplicar(E, { t: 'porta', j: 0 }, 0); limpa(E); const p = E.jog[0], c = E.combate;
  p.mao.push(E.portas.pop()); const paga = p.mao[0], y = E.tesouros.pop(); E.descTes.push(y);
  R.aplicar(E, { t: 'ajuda', j: 1, pede: 0 }, 0); R.aplicar(E, { t: 'aceitar', j: 0, de: 1 }, 0); c.her = 99; const t = R.tesourosCombate(E);
  R.aplicar(E, { t: 'lutar', j: 0 }, 0); if (!E.ressus) R.tique(E, 1e9); ok(!!E.ressus && !!E.combate, 'clérigo escolhe antes dos tesouros');
  ok(R.aplicar(E, { t: 'ressuscitar', j: 0, n: 1, ids: [] }, 0) !== '' && R.aplicar(E, { t: 'fugir', j: 0 }, 0) !== '', 'ressuscitar cobra a carta');
  ok(R.aplicar(E, { t: 'ressuscitar', j: 0, n, ids: n ? [paga.id] : [] }, 0) === '' && !E.combate && !E.ressus, 'ressuscitou ' + n);
  ok(p.mao.includes(y) === !!n && p.mao.includes(paga) === !n && p.mao.length === t + 1 - n, 'tesouros certos com ' + n);
}
// montaria e capanga: um de cada, e o capanga salva na fuga
{
  const E = luta('Troll do Comentário'), p = E.jog[0]; limpa(E); p.nivel = 5;
  for (const n of ['Jegue Turbinado', 'Vaqueiro do Sertão', 'Buggy das Dunas', 'Vó Mineira']) p.mao.push(pegar(E, k => k.nome === n));
  const eq = n => R.aplicar(E, { t: 'equipar', j: 0, id: p.mao.find(k => k.nome === n).id }, 0);
  ok(eq('Jegue Turbinado') === '' && eq('Buggy das Dunas') !== '', 'só uma montaria'); ok(eq('Vaqueiro do Sertão') === '' && eq('Vó Mineira') !== '', 'só um capanga');
  ok(R.forcaJog(E, 0) === 9, 'montaria e capanga somam força');
  R.aplicar(E, { t: 'porta', j: 0 }, 0); dados([0]); R.aplicar(E, { t: 'fugir', j: 0 }, 0); Math.random = rnd;
  const s = R.saidasFuga(E, 0), k = s && s.cartas.find(x => x.slot === 'capanga'); ok(k, 'capanga aparece na fuga');
  ok(k && R.aplicar(E, { t: 'fugaUsa', j: 0, id: k.id }, 0) === '' && !E.combate && p.nivel === 5 && !p.equip.includes(k) && E.descTes.includes(k), 'capanga fica no lugar');
}
// masmorras: valem para todos e a nova descarta a antiga
{
  const E = luta('Troll do Comentário'), p = E.jog[0], poe = n => { const k = pegar(E, x => x.nome === n); p.mao.push(k); return R.aplicar(E, { t: 'jogar', j: 0, id: k.id }, 0); };
  limpa(E); p.nivel = 5; const lim = R.limiteMao(E.jog[1]);
  ok(poe('Churrascada Gaúcha') === '' && R.limiteMao(E.jog[1]) === lim + 2, 'Churrascada +2 na mão');
  ok(poe('Feira de Caruaru') === '' && R.limiteMao(E.jog[1]) === lim && E.descPorta.some(k => k.nome === 'Churrascada Gaúcha'), 'troca de masmorra');
  const it = pegar(E, k => k.valor === 700); ok(R.totalVenda(p, [it]) === 1000, 'Feira +300');
  ok(poe('Pizzaria de Brasília') === '' && poe('Ladeira de Ouro Preto') !== undefined && p.nivel === 5, 'Pizzaria segura maldição');
  poe('Floresta Amazônica'); R.aplicar(E, { t: 'porta', j: 0 }, 0); const m = E.combate.monstros[0];
  ok(R.forcaMonstro(E, m) === m.carta.nivel + 2 && R.tesourosCombate(E) === m.carta.tes + 1, 'Floresta: monstro +2 e tesouro +1');
  ok(poe('Geada de São Joaquim') !== '', 'não muda de lugar na luta');
  E.masm = p.mao.find(k => k.nome === 'Geada de São Joaquim'); ok(R.forcaMonstro(E, m) === m.carta.nivel - 2, 'Geada −2');
  const h = R.forcaHerois(E); E.masm = pegar(E, k => k.nome === 'São João de Campina Grande'); E.combate.ajudantes = [1]; ok(R.forcaHerois(E) === h + R.forcaJog(E, 1) + 2, 'São João +2 em dupla');
  E.combate.ajudantes = []; const b = R.bonusFuga(E, 0, m); E.masm = pegar(E, k => k.nome === 'Lençóis Maranhenses'); ok(R.bonusFuga(E, 0, m) === b + 1, 'Lençóis +1 na fuga');
  const F = luta('Troll do Comentário'); F.portas.unshift(pegar(F, k => k.nome === 'Carnaval de Salvador')); R.aplicar(F, { t: 'porta', j: 0 }, 0);
  ok(F.masm && F.masm.nome === 'Carnaval de Salvador' && F.fase === 'porta2', 'masmorra aberta na porta');
}

// ===== Trio: duplas com times de 3 =====
{
  const E = R.novoEstado('ABCDEF'.split('').map((nome, i) => ({ nome, sexo: 'm', time: i < 3 ? 0 : 1 })), { modo: 'trio' });
  ok(E.modo === 'duplas' && E.tam === 3 && E.alvo === 27 && E.jog.map(p => p.nome).join('') === 'ADBECF', 'trio: 27 níveis e lugares alternados');
  ok(R.timeDe(E, 0).join() === '0,2,4' && !R.aliados(E, 0, 1), 'trio: times de 3');
  ok(!R.novoEstado([1, 2, 3, 4].map(n => ({ nome: 'J' + n })), { modo: 'trio' }).modo, 'trio com 4 vira clássico');
  E.masm = null; for (const p of E.jog) { E.portas.push(...p.mao); p.mao = []; p.equip = []; p.classes = []; p.racas = []; }
  E.vez = 0; E.jog[0].nivel = E.jog[2].nivel = 9; E.jog[4].nivel = 8; ok(R.teto(E, 0, false) === 9 && R.quaseVence(E, 4), 'trio: o último nível só com monstro'); E.mira = R.miraTime(E); ok(E.mira === 0, 'trio: na mira pela média');
  E.portas.unshift(pegar(E, k => k.tipo === 'monstro' && k.nivel === 1 && !R.reacoes(k).length)); R.aplicar(E, { t: 'porta', j: 0 }, 0);
  ok(R.aplicar(E, { t: 'ajuda', j: 1 }, 0) !== '' && R.aplicar(E, { t: 'ajuda', j: 2 }, 0) === '' , 'trio: só o trio ajuda');
  { const c = E.combate, x = c.monstros[0].carta, n0 = x.nivel, t = R.tesourosCombate(E); x.nivel = 5;
    ok(R.forcaMonstros(E) === 8, 'trio: 2 na luta, monstro +50% (para cima)');
    ok(R.aplicar(E, { t: 'ajuda', j: 4 }, 0) === '' && R.forcaMonstros(E) === 10 && R.tesourosCombate(E) === t, 'trio: 3 na luta, +100% e nenhum tesouro a mais');
    { const f = c.naFrente; x.nivel = 8; c.naFrente = false; ok(R.forcaMonstros(E) === 12, 'trio atrás: 3 na luta, +50%'); c.ajudantes = [2]; ok(R.forcaMonstros(E) === 10, 'trio atrás: 2 na luta, +25%'); c.ajudantes = [2, 4]; c.naFrente = f; x.nivel = 5; }
    ok(R.detalheMonstro(E, 0).reduce((s, l) => s + l.valor, 0) === 10 && !R.temVaga(E), 'trio: conta bate e não cabe mais ninguém'); x.nivel = n0;
    // adversário chamado pelo Bardo não conta como parceiro e fecha a vaga
    c.ajudantes = [1]; ok(R.bonusTime(E, c.monstros[0]) === 0 && !R.temVaga(E), 'trio: rival encantado não dá bônus'); c.ajudantes = [2, 4]; }
  E.combate.her = 50; R.aplicar(E, { t: 'lutar', j: 0 }, 0); R.tique(E, 9e9);
  ok(E.fim && E.vencedores.join() === '0,2,4', 'trio: os três vencem');
}
// Cesta Básica e Sangue nos Olhos por time
for (const [modo, n] of [['duplas', 4], ['duplas', 6], ['trio', 6]]) {
  const E = R.novoEstado(Array.from({ length: n }, (_, i) => ({ nome: 'J' + i })), { modo }), nt = n / E.tam;
  E.jog.forEach((p, i) => { p.equip = []; E.portas.push(...p.mao.filter(k => k.tipo !== 'item')); p.mao = []; p.nivel = p.time === 0 ? 7 : p.time === 1 ? (i === 1 ? 2 : 3) : 5; });
  ok(E.jog.map((_, i) => R.temCesta(E, i) ? i : '').join('') === '1', modo + n + ': só o mais fraco do time em último ganha a cesta');
  E.jog.forEach(p => { if (p.time === 0) p.nivel = 4; if (p.time === 2) p.nivel = 4; }); ok(!E.jog.some((_, i) => R.temCesta(E, i)), modo + n + ': times perto, sem cesta');
  E.vez = 1; E.fase = 'inicio'; E.jog[1].nivel = 4; E.masm = null; E.portas.unshift(pegar(E, k => k.nome === 'Troll do Comentário')); R.aplicar(E, { t: 'porta', j: 1 }, 0);
  E.jog.forEach((_, i) => { if (R.aliados(E, i, 1)) R.aplicar(E, { t: 'semAjuda', j: i }, 0); }); E.dados = [6]; R.aplicar(E, { t: 'fugir', j: 1, mid: E.combate.monstros[0].carta.id }, 0); R.tique(E, 1e9);
  ok(!E.combate && E.jog[1].raiva === 2, modo + n + ': fugiu, ficou com sangue nos olhos');
}
// na mira: vale a média com os itens, não só os níveis somados, e avisa quando muda
{
  const E = R.novoEstado(['A', 'B', 'C', 'D'].map(nome => ({ nome })), { modo: 'duplas' }), it = i => ({ id: 'mm' + i, tipo: 'item', nome: 'X' + i, bonus: 10, valor: 0, fugaB: 0, slot: 'pes', maos: 0 });
  E.jog.forEach(p => { p.equip = []; p.mao = []; }); [5, 4, 4, 4].forEach((n, i) => { E.jog[i].nivel = n; }); E.jog[1].equip = [it(1)]; E.jog[3].equip = [it(3)];
  ok(R.somaTime(E, 0) > R.somaTime(E, 1) && R.miraTime(E) === 1, 'mira: itens pesam na média'); E.vez = 0; E.fase = 'depois'; R.aplicar(E, { t: 'fimTurno', j: 0 }, 0);
  ok(E.mira === 1 && R.naFrente(E, 1) && R.naFrente(E, 3) && !R.naFrente(E, 0) && E.log.some(l => /^👹 Os monstros estão com raiva de C e D/.test(l)), 'mira: avisa e marca os dois');
}
// ===== Duplas =====
{
  const nomes = ['A', 'B', 'C', 'D'], E = R.novoEstado(nomes.map((nome, i) => ({ nome, sexo: 'm', time: i < 2 ? 0 : 1 })), { modo: 'duplas' });
  ok(E.modo === 'duplas' && E.alvo === 18 && E.meta === 10, 'duplas: soma 18 e nível máximo 10');
  ok(E.jog.map(p => p.nome).join('') === 'ACBD' && E.jog.map(p => p.time).join('') === '0101', 'duplas: parceiros sentam alternados');
  ok(R.aliados(E, 0, 2) && !R.aliados(E, 0, 1) && !R.aliados(E, 0, 0), 'duplas: quem é aliado');
  ok(!R.novoEstado([{ nome: 'A' }, { nome: 'B' }, { nome: 'C' }], { modo: 'duplas' }).modo, 'duplas com 3 jogadores vira clássico');
  for (const p of E.jog) { for (const k of p.mao.filter(k => k.ef === 'anel')) { p.mao.splice(p.mao.indexOf(k), 1); E.descTes.push(k); } }
  E.vez = 0; E.fase = 'inicio';
  // teto: o último nível da dupla só vem de monstro
  E.jog[0].nivel = 9; E.jog[2].nivel = 8;
  ok(R.teto(E, 0, false) === 9 && R.teto(E, 0, true) === 10 && R.teto(E, 2, true) === 9, 'duplas: teto pela soma');
  ok(R.quaseVence(E, 0) && R.quaseVence(E, 2) && !R.quaseVence(E, 1), 'duplas: quase vence pela soma');
  const nv = pegar(E, k => k.tipo === 'nivel'); E.jog[0].mao.push(nv);
  ok(R.aplicar(E, { t: 'jogar', j: 0, id: nv.id }, 0) !== '' && E.jog[0].nivel === 9, 'duplas: carta de nível não dá o último nível');
  // maldição e punhalada: não no parceiro
  const mal = pegar(E, k => k.tipo === 'maldicao' && !k.mal.dev); E.jog[0].mao.push(mal);
  ok(R.aplicar(E, { t: 'jogar', j: 0, id: mal.id, alvo: 2 }, 0) !== '', 'duplas: não amaldiçoa o parceiro');
  // presente para o parceiro entra na hora; para adversário vira proposta
  const it = pegar(E, k => k.nome === 'Espada de Isopor'), it2 = pegar(E, k => k.nome === 'Capacete de Panela'); E.jog[0].mao.push(it, it2);
  ok(R.aplicar(E, { t: 'propor', j: 0, alvo: 2, dou: [it.id], quero: [], presente: true }, 0) === '' && E.jog[2].mao.includes(it) && !(E.trocas || []).length, 'duplas: presente para o parceiro é na hora');
  ok(R.aplicar(E, { t: 'propor', j: 0, alvo: 1, dou: [it2.id], quero: [], presente: true }, 0) === '' && E.trocas.length === 1 && E.jog[0].mao.includes(it2), 'duplas: presente para adversário espera resposta');
  E.trocas = [];
  // caridade: só o parceiro recebe
  E.jog[2].mao.splice(0).forEach(k => (k.tipo === 'item' || k.tipo === 'uso' || k.tipo === 'nivel' ? E.descTes : E.descPorta).push(k));
  ok(R.alvoCaridade(E, 0) === 2, 'duplas: caridade vai para o parceiro');
  E.jog[2].mao = Array.from({ length: 5 }, () => pegar(E, k => k.tipo === 'uso')); ok(R.alvoCaridade(E, 0) == null, 'duplas: parceiro sem espaço = descarte');
  E.jog[2].mao = [];
  // luta: adversário não ajuda; parceiro entra direto e a divisão é livre
  E.jog[0].nivel = 2; E.jog[2].nivel = 3; E.jog[0].equip = []; E.jog[2].equip = []; E.mira = R.miraTime(E);
  E.portas.unshift(pegar(E, k => k.nome === 'Goblin Estagiário'));
  ok(R.aplicar(E, { t: 'porta', j: 0 }, 0) === '' && !!E.combate, 'duplas: abriu a porta');
  ok(R.faltaVotar(E).join() === '2', 'duplas: só o parceiro responde se ajuda');
  ok(R.aplicar(E, { t: 'ajuda', j: 1, pede: 0 }, 0) !== '', 'duplas: adversário não ajuda');
  ok(R.aplicar(E, { t: 'ajuda', j: 2 }, 0) === '' && E.combate.ajudantes.join() === '2', 'duplas: parceiro entra direto');
  ok(R.podeInterferir(E, 2) === false, 'duplas: aliado não segura a última chance');
  ok(E.combate.naFrente && R.forcaMonstros(E) === 5 && R.aplicar(E, { t: 'lutar', j: 0 }, 0) !== '', 'duplas: ganhando com o parceiro na luta, monstro 3 vira 5'); E.combate.her = 3;
  E.combate.naFrente = false; ok(R.forcaMonstros(E) === 4 && R.detalheMonstro(E, 0).reduce((s, l) => s + l.valor, 0) === 4, 'duplas: sem estar ganhando, monstro 3 vira 4 (+25%)'); E.combate.naFrente = true;
  { const a = E.jog[1].nivel, f = R.naFrente(E, 0); E.jog[1].nivel = R.somaTime(E, 0) - E.jog[3].nivel; ok(f && R.naFrente(E, 0), 'duplas: a mira só muda no começo do turno'); E.jog.forEach(p => { p.nivel = 3; p.equip = []; p.mao.forEach(k => { delete k.guardou; }); }); ok(R.miraTime(E) === null, 'duplas: empate não irrita ninguém'); E.jog[0].nivel = 2; E.jog[2].nivel = 3; E.jog[1].nivel = a; }
  ok(R.aplicar(E, { t: 'lutar', j: 0 }, 0) === '', 'duplas: lutar');
  E.combate.janela.ate = 0; R.tique(E, 1);
  ok(!E.combate && E.partilha && E.partilha.livre && E.partilha.de === 0 && E.partilha.para === 2 && E.jog[0].nivel === 3, 'duplas: venceu e divide livre');
  const dar = E.partilha.cartas.map(k => k.id), n0 = E.jog[2].mao.length;
  ok(R.aplicar(E, { t: 'partilhar', j: 0, ids: dar }, 0) === '' && !E.partilha && E.jog[2].mao.length === n0 + dar.length, 'duplas: pode dar tudo ao parceiro');
  // vitória: a soma chegou a 18 derrotando monstro
  E.vez = 0; E.fase = 'inicio'; E.jog[0].nivel = 9; E.jog[2].nivel = 8;
  E.portas.unshift(pegar(E, k => k.nome === 'Goblin Estagiário'));
  R.aplicar(E, { t: 'porta', j: 0 }, 0); ok(R.lutaDecisiva(E), 'duplas: luta decisiva pela soma');
  R.aplicar(E, { t: 'lutar', j: 0 }, 0); E.combate.janela.ate = 0; R.tique(E, 1);
  ok(E.fim && E.vencedores.join() === '0,2' && E.jog[0].nivel === 10, 'duplas: a dupla vence junta');
}
// ===== Todos Juntos =====
{
  const novo = (n, op) => { const E = R.novoEstado(Array.from({ length: n }, (_, i) => ({ nome: 'H' + i, sexo: 'm' })), { modo: 'coop', ...op }); E.vez = 0; E.fase = 'inicio'; for (const p of E.jog) { for (const k of p.mao.filter(k => k.ef === 'anel' || k.ef === 'dado' || k.ef === 'fumaca')) { p.mao.splice(p.mao.indexOf(k), 1); E.descTes.push(k); } } return E; };
  const E = novo(3, { chefe: 'Golem do Cartório' });
  ok(E.modo === 'coop' && E.vidas === 5 && E.chefeAlvo === 21 && E.chefe.nome === 'Golem do Cartório' && E.chefe.nivel === 54, 'coop: vidas, alvo e chefão');
  ok(!E.portas.some(R.hostil) && !E.jog.some(p => p.mao.some(R.hostil)) && E.maldades.length === 35 + R.DIFS.normal.cochilos, 'coop: cartas ruins viram o baralho da Masmorra');
  ok(R.aliados(E, 0, 2) && R.teto(E, 0, false) === 10 && !R.quaseVence(E, 0), 'coop: todos aliados, nível máximo 10');
  // a Masmorra joga antes de a luta andar
  const poe = nome => { const i = E.maldades.findIndex(k => k.nome === nome); E.maldades.unshift(E.maldades.splice(i, 1)[0]); };
  E.jog[0].nivel = 6; E.jog[0].equip = []; poe('Monstro Bravo');
  E.portas.unshift(pegar(E, k => k.nome === 'Goblin Estagiário'));
  ok(R.aplicar(E, { t: 'porta', j: 0 }, 0) === '' && E.combate.maldades === 1, 'coop: luta começa com maldade pendente');
  ok(R.aplicar(E, { t: 'lutar', j: 0 }, 0) !== '' && R.aplicar(E, { t: 'fugir', j: 0 }, 0) !== '', 'coop: espera a Masmorra jogar');
  ok(R.botAgir(E, 0).t === 'maldade' && R.aplicar(E, { t: 'maldade', j: 0 }, 0) === '' && E.combate.maldades === 0, 'coop: a Masmorra jogou');
  ok(R.forcaMonstros(E) === 3 + 5 && E.combate.monstros[0].ref[0].nome === 'Monstro Bravo', 'coop: reforço da Masmorra no monstro');
  E.furia = 3; ok(R.forcaMonstros(E) === 3 + 5 + 3 && R.detalheMonstro(E, 0).reduce((s, x) => s + x.valor, 0) === 11, 'coop: Fúria soma no monstro');
  E.furia = 0;
  // perdeu a fuga: a turma perde uma vida
  E.jog[0].nivel = 1; dados([0]);
  R.aplicar(E, { t: 'fugir', j: 0 }, 0); Math.random = rnd;
  if (E.combate && E.combate.fuga && E.combate.fuga.pend) R.aplicar(E, { t: 'fugaAceita', j: 0 }, 0);
  ok(!E.combate && E.vidas === 4, 'coop: monstro pegou = −1 vida');
  ok(E.descMald.some(k => k.nome === 'Monstro Bravo') && !E.descPorta.some(R.hostil), 'coop: carta da Masmorra volta para o descarte dela');
  // maldição da Masmorra cai em quem luta
  E.vez = 0; E.fase = 'inicio'; E.jog[0].nivel = 5; poe('Sono Profundo');
  E.portas.unshift(pegar(E, k => k.nome === 'Lesma de Meia Usada')); R.aplicar(E, { t: 'porta', j: 0 }, 0); R.aplicar(E, { t: 'maldade', j: 0 }, 0);
  ok(E.jog[0].nivel === 4 && E.log.some(l => l.includes('A Masmorra jogou Sono Profundo em H0!')), 'coop: maldição em quem luta');
  // aliado entra de graça e a luta fecha sem esperar ninguém
  ok(R.aplicar(E, { t: 'ajuda', j: 1 }, 0) === '' && E.combate.ajudantes.join() === '1', 'coop: aliado entra direto');
  ok(R.aplicar(E, { t: 'lutar', j: 0 }, 0) === '' && R.tique(E, 1) && !E.combate && E.partilha && E.partilha.livre, 'coop: venceu na hora e divide livre');
  R.aplicar(E, { t: 'partilhar', j: 0, ids: [] }, 0);
  // porta do Chefão: abre com a soma, e quem está na vez escolhe
  ok(R.aplicar(E, { t: 'porta', j: 0, chefe: true }, 0) !== '', 'coop: porta do Chefão fechada antes da soma');
  E.jog.forEach(p => { p.nivel = 7; }); E.fase = 'depois'; R.aplicar(E, { t: 'fimTurno', j: 0 }, 0);
  while (E.fase === 'caridade') R.aplicar(E, { t: 'dar', j: 0, id: E.jog[0].mao[0].id }, 0);
  ok(E.chefeAberto && R.chefeLivre(E) && E.vez === 1, 'coop: a porta do Chefão abriu');
  poe('Cochilo da Masmorra');
  ok(R.aplicar(E, { t: 'porta', j: 1, chefe: true }, 0) === '' && E.combate.chefe && R.participantes(E.combate).length === 3, 'coop: todos entram na luta do Chefão');
  R.aplicar(E, { t: 'maldade', j: 1 }, 0);
  ok(R.aplicar(E, { t: 'fugir', j: 0 }, 0) !== '', 'coop: só quem abriu manda recuar');
  const v0 = E.vidas; ok(R.aplicar(E, { t: 'fugir', j: 1 }, 0) === '' && !E.combate && E.vidas === v0 - 2 && !R.chefeLivre(E), 'coop: recuar custa 2 vidas e o Chefão some por uma volta');
  // Dragão: duas vitórias
  E.turnos = E.chefeEm; E.vez = 0; E.fase = 'inicio'; E.jog.forEach(p => { p.nivel = 10; p.equip = [{ id: 'x' + p.nome, tipo: 'item', nome: 'Teste', bonus: 20, valor: 0, fugaB: 0 }]; });
  poe('Cochilo da Masmorra'); R.aplicar(E, { t: 'porta', j: 0, chefe: true }, 0); R.aplicar(E, { t: 'maldade', j: 0 }, 0);
  ok(R.vence(E) && R.aplicar(E, { t: 'lutar', j: 0 }, 0) === '' && R.tique(E, 1) && !E.fim && E.chefeFases === 1 && E.chefeJa, 'coop: Dragão pede a segunda vitória');
  R.aplicar(E, { t: 'fimTurno', j: 0 }, 0); while (E.fase === 'caridade') R.aplicar(E, { t: 'dar', j: 0, id: E.jog[0].mao[0].id }, 0);
  poe('Cochilo da Masmorra'); ok(R.aplicar(E, { t: 'porta', j: 1 }, 0) === '' && E.combate && E.combate.chefe, 'coop: a segunda luta do Dragão é obrigatória');
  R.aplicar(E, { t: 'maldade', j: 1 }, 0); R.aplicar(E, { t: 'lutar', j: 1 }, 0); R.tique(E, 1);
  ok(E.fim && !E.derrota && E.vencedores.length === 3, 'coop: a turma inteira vence');
  E.jog.forEach(p => { p.equip = []; });
  // derrota: sem vidas
  const F = novo(2, { chefe: 'Dragão do Pedágio', dif: 'dificil' }); ok(F.vidas === 4, 'coop difícil: 4 vidas');
  F.vidas = 1; F.jog[0].nivel = 3; const i = F.maldades.findIndex(k => k.tipo === 'cochilo'); F.maldades.unshift(F.maldades.splice(i, 1)[0]);
  F.portas.unshift(pegar(F, k => k.nome === 'Troll do Comentário')); R.aplicar(F, { t: 'porta', j: 0 }, 0); R.aplicar(F, { t: 'maldade', j: 0 }, 0);
  dados([0]); R.aplicar(F, { t: 'fugir', j: 0 }, 0); Math.random = rnd; if (F.combate && F.combate.fuga && F.combate.fuga.pend) R.aplicar(F, { t: 'fugaAceita', j: 0 }, 0);
  ok(F.fim && F.derrota && F.vidas === 0 && !F.combate && F.fase === 'fim' && !F.vencedores.length, 'coop: sem vidas, a Masmorra vence');
  // Síndico: o melhor item não conta; Sogra: herói sem classe e sem raça
  const S = novo(2, { chefe: 'Dragão do Pedágio' }); S.chefeAberto = true; S.jog[0].equip = [{ id: 'a', tipo: 'item', nome: 'A', bonus: 4 }, { id: 'b', tipo: 'item', nome: 'B', bonus: 2 }];
  const f0 = R.forcaJog(S, 0); R.aplicar(S, { t: 'porta', j: 0, chefe: true }, 0);
  ok(R.forcaJog(S, 0) === f0 - 4 && R.detalheForca(S, 0).reduce((s, x) => s + x.valor, 0) === f0 - 4 && R.forcaTurma(S) === R.forcaJog(S, 0) + R.forcaJog(S, 1), 'coop: taxa do Síndico');
  const G = novo(2, { chefe: 'Sogra Ancestral' }); G.jog.forEach(p => { p.classes = []; p.racas = []; });
  ok(R.forcaChefe(G) === G.chefe.nivel + 8, 'coop: Sogra +2 por classe e raça que falta');
  // Ladrão: a punhalada acerta o monstro
  const L = novo(2); virar(L, 1, 'classe', 'ladino'); L.jog[0].nivel = 9; const z = L.maldades.findIndex(k => k.tipo === 'cochilo'); L.maldades.unshift(L.maldades.splice(z, 1)[0]);
  L.portas.unshift(pegar(L, k => k.nome === 'Troll do Comentário')); R.aplicar(L, { t: 'porta', j: 0 }, 0); R.aplicar(L, { t: 'maldade', j: 0 }, 0);
  const m0 = R.forcaMonstros(L); ok(R.aplicar(L, { t: 'punhalada', j: 1, id: L.jog[1].mao[0].id }, 0) === '' && R.forcaMonstros(L) === m0 - 2 && R.aplicar(L, { t: 'punhalada', j: 1, id: L.jog[1].mao[0].id }, 0) !== '', 'coop: punhalada no monstro, uma vez por luta');
}

// Todos Juntos: entra quem quiser na luta comum
{
  const E = R.novoEstado(Array.from({ length: 4 }, (_, i) => ({ nome: 'H' + i, sexo: 'm' })), { modo: 'coop' }); E.vez = 0; E.fase = 'inicio';
  E.jog.forEach(p => { p.nivel = 5; p.classes = []; p.racas = []; p.equip = []; }); E.portas.unshift(pegar(E, k => k.nome === 'Rato Contador')); E.maldades.unshift(E.maldades.splice(E.maldades.findIndex(k => k.tipo === 'cochilo'), 1)[0]);
  R.aplicar(E, { t: 'porta', j: 0 }, 0); R.aplicar(E, { t: 'maldade', j: 0 }, 0);
  const h0 = R.forcaHerois(E), m0 = R.forcaMonstros(E);
  ok(R.aplicar(E, { t: 'ajuda', j: 1 }, 0) === '' && R.forcaMonstros(E) === m0, 'coop: o primeiro ajudante não irrita o monstro');
  ok(R.aplicar(E, { t: 'ajuda', j: 2 }, 0) === '' && R.aplicar(E, { t: 'ajuda', j: 3 }, 0) === '' && R.participantes(E.combate).length === 4, 'coop: os quatro na luta');
  ok(R.forcaHerois(E) === h0 + 15 && R.forcaMonstros(E) === m0 + 6 && R.detalheMonstros(E).reduce((s, x) => s + x.valor, 0) === m0 + 6, 'coop: +3 por ajudante extra');
  ok(R.aplicar(E, { t: 'ajuda', j: 3 }, 0) !== '', 'coop: ninguém entra duas vezes');
  E.combate.monstros[0].carta.tes = 3; R.aplicar(E, { t: 'lutar', j: 0 }, 0); R.tique(E, 1);
  const P = E.partilha; ok(P && P.paras.join() === '1,2,3' && P.cartas.length === 3, 'coop: divide com os três');
  const [a, b, c] = P.cartas.map(k => k.id), tem = (j, id) => E.jog[j].mao.some(k => k.id === id);
  ok(R.aplicar(E, { t: 'partilhar', j: 0, ids: [a], para: { [a]: 0 } }, 0) !== '', 'coop: só quem ajudou recebe');
  ok(R.aplicar(E, { t: 'partilhar', j: 0, ids: [a, b], para: { [a]: 2, [b]: 3 } }, 0) === '' && tem(2, a) && tem(3, b) && tem(0, c) && !E.partilha, 'coop: cada tesouro para quem foi escolhido');
}
// promessa ao ajudante vale mesmo se o Mago encantar um monstro
for (const caso of ['um', 'ultimo', 'escolhe', 'lampada']) {
  const E = R.novoEstado([{ nome: 'A' }, { nome: 'B' }]), p = E.jog[0], q = E.jog[1], P = E.portas, tira = f => P.splice(P.findIndex(f), 1)[0];
  E.vez = 0; p.classes = [tira(k => k.cl === 'feiticeiro')]; q.racas = []; const m1 = tira(k => k.tipo === 'monstro' && k.nivel === 1 && k.tes === 1), m2 = tira(k => k.tipo === 'monstro' && k.tes === 4);
  p.mao = [m2]; E.fase = 'porta2'; R.aplicar(E, { t: 'jogar', j: 0, id: m2.id }, 1000); const c = E.combate; if (caso === 'um') c.monstros.push({ carta: m1, ref: [] });
  c.ajudantes = [1]; c.acordo[1] = { pede: 3, escolhe: caso === 'escolhe' }; q.mao = [];
  p.mao = E.tesouros.splice(0, 3); let r;
  if (caso === 'lampada') { const l = R.baralhos().tes.find(k => k.ef === 'lampada'); p.mao = [l]; r = R.aplicar(E, { t: 'jogar', j: 0, id: l.id, alvo: 0 }, 2000); }
  else r = R.aplicar(E, { t: 'encantar', j: 0, alvo: 0, mid: m2.id }, 2000);
  if (caso === 'um') { ok(r === '' && p.mao.length === 2 && E.combate.guarda === 2 && R.tesourosCombate(E) === 3, 'promessa: o que falta fica guardado na luta'); c.her = 50; R.aplicar(E, { t: 'lutar', j: 0 }, 3000); for (let i = 1; i < 9 && E.combate; i++) R.tique(E, 3000 + i * 60000); }
  else ok(r === '' && !E.combate, 'promessa: a luta acabou (' + caso + ')');
  if (E.partilha) { ok(E.partilha.de === (caso === 'escolhe' ? 1 : 0) && E.partilha.n === 3, 'promessa: divide 3 (' + caso + ')'); ok(R.aplicar(E, { t: 'partilhar', j: E.partilha.de, ids: E.partilha.cartas.slice(0, 3).map(k => k.id) }, 9e5) === '', 'promessa: partilhar'); }
  ok(q.mao.length === 3, 'promessa: o ajudante levou os 3 (' + caso + '): ' + q.mao.length);
}
// bot vende para subir antes de doar, e não vende quando não sobe
{
  const E = R.novoEstado([{ nome: 'A', bot: true }, { nome: 'B', bot: true }]), p = E.jog[0], it = (n, valor, bonus) => ({ id: 'v' + n, tipo: 'item', nome: 'V' + n, valor, bonus, fugaB: 0, slot: 'pes', maos: 0, req: { classe: 'bardo' } });
  E.vez = 0; E.fase = 'depois'; p.classes = []; p.racas = []; p.equip = []; p.mao = [it(1, 500, 3), it(2, 300, 2), it(3, 300, 1)];
  const a = R.botAgir(E, 1e6); ok(a.t === 'vender' && a.ids.length === 3, 'bot vende o que não usa');
  p.nivel = 9; ok(R.botAgir(E, 1e6).t !== 'vender', 'bot no nível 9 não tenta vender');
  p.nivel = 1; p.mao = [it(1, 500, 3), it(2, 300, 2)]; p.equip = [{ ...it(4, 300, 1), req: null }]; ok(R.botAgir(E, 1e6).t === 'vender', 'bot completa o ouro com item fraco equipado');
  p.equip = [{ ...it(4, 300, 5), req: null }]; ok(R.botAgir(E, 1e6).t !== 'vender', 'bot não vende o item bom');
}
// Draconato e Minotauro
{
  const mesa = (n, op) => { const E = R.novoEstado(n.map(nome => ({ nome })), op); E.jog.forEach(p => { p.nivel = 3; p.racas = []; p.classes = []; p.mao = []; p.equip = []; p.sexo = 'm'; }); E.masm = null; E.vez = 0; E.fase = 'inicio'; return E; };
  const raca = (E, i, ra) => { E.jog[i].racas = [{ ...R.baralhos().portas.find(k => k.ra === ra), id: 'ra' + i }]; };
  const T = R.baralhos(), carta = (nome, id) => ({ ...[...T.portas, ...T.tes].find(k => k.nome === nome), id }), mon = (E, nv, tes) => { E.portas.unshift({ ...T.portas.find(k => k.tipo === 'monstro' && !k.contra && !k.fuga && !k.poupa), id: 'mm', nivel: nv, tes, mal: {} }); };
  const faz = (E, j, a) => R.aplicar(E, { j, ...a }, 0);
  { // ganância, fuga, baforada e orgulho
    const E = mesa(['D', 'B', 'C']); raca(E, 0, 'draconato'); const p = E.jog[0];
    p.equip = ['Capacete de Panela', 'Amuleto da Sorte', 'Unhas de Gel', 'Pochete de Ouro'].map((n, i) => carta(n, 'e' + i));
    const itens = p.equip.reduce((s, k) => s + k.bonus, 0); ok(R.forcaJog(E, 0) === 3 + itens + 3, 'ganância para em +3: ' + R.forcaJog(E, 0));
    ok(R.bonusFuga(E, 0) === p.equip.reduce((s, k) => s + k.fugaB, 0) - 1, 'dragão foge pior');
    p.mao = [1, 2, 3].map(i => carta('Pedra Afiada', 'l' + i)); mon(E, 30, 3); faz(E, 0, { t: 'porta' }); const h = R.forcaHerois(E);
    ok(!faz(E, 0, { t: 'baforada', id: 'l1' }) && !faz(E, 0, { t: 'baforada', id: 'l2' }) && faz(E, 0, { t: 'baforada', id: 'l3' }) !== '' && R.forcaHerois(E) === h + 4, 'baforada: 2 cartas, +4');
    faz(E, 1, { t: 'ajuda', pede: 0 }); faz(E, 2, { t: 'semAjuda' }); ok(!faz(E, 0, { t: 'aceitar', de: 1 }) && R.forcaHerois(E) === h + 4 + 3 - 2, 'orgulho ferido: ' + R.forcaHerois(E));
    ok(R.detalheForca(E, 0).reduce((s, x) => s + x.valor, 0) === R.forcaJog(E, 0), 'detalhe do dragão');
  }
  for (const [tes, preco] of [[1, 1], [2, 2], [3, 2], [4, 3], [5, 3]]) { // cobra metade mais 1 e não negocia
    const E = mesa(['A', 'D', 'C']); raca(E, 1, 'draconato'); mon(E, 30, tes); faz(E, 0, { t: 'porta' });
    ok(!faz(E, 1, { t: 'ajuda', pede: 0 }) && E.combate.ofertas[1] === preco, `dragão cobra ${E.combate.ofertas[1]} de ${tes}`); faz(E, 2, { t: 'semAjuda' });
    ok(faz(E, 0, { t: 'contra', de: 1, pede: 0 }) !== '', 'dragão não negocia');
  }
  { // viu vermelho: só carta de adversário contra ele, sem limite
    const E = mesa(['M', 'B', 'C']); raca(E, 0, 'minotauro'); mon(E, 5, 1); E.jog[0].mao = []; faz(E, 0, { t: 'porta' }); const h = R.forcaHerois(E);
    E.jog[1].mao = [carta('Monstro Bravo', 'r1'), carta('Monstro Gigante', 'r2'), carta('Filhote', 'r3'), carta('Poção de Fogo', 'u1'), carta('Poção de Fogo', 'u2')];
    faz(E, 1, { t: 'jogar', id: 'r1' }); ok(R.forcaHerois(E) === h + 2, 'viu vermelho'); faz(E, 1, { t: 'jogar', id: 'r2' }); faz(E, 1, { t: 'jogar', id: 'u1', lado: 'mon' }); ok(R.forcaHerois(E) === h + 6, 'viu vermelho não tem limite');
    faz(E, 1, { t: 'jogar', id: 'r3' }); ok(R.forcaHerois(E) === h + 6, 'enfraquecer o monstro não provoca'); const b = T.tes.find(k => k.nome === 'Poção de Fogo').bonus; faz(E, 1, { t: 'jogar', id: 'u2', lado: 'her' }); ok(R.forcaHerois(E) === h + 6 + b, 'ajudar não provoca');
  }
  { // maldição provoca o alvo; contra outro jogador não
    const E = mesa(['M', 'B', 'C']); raca(E, 0, 'minotauro'); mon(E, 5, 1); faz(E, 0, { t: 'porta' }); E.jog[1].mao = [carta('Segunda-Feira', 's1'), carta('Segunda-Feira', 's2')]; const n0 = E.combate.her;
    faz(E, 1, { t: 'jogar', id: 's1', alvo: 2 }); ok(E.combate.her === n0, 'maldição em outro não provoca'); if ((E.perdas || []).length) E.perdas = []; faz(E, 1, { t: 'jogar', id: 's2', alvo: 0 }); ok(E.combate.her === n0 + 2, 'maldição provoca');
  }
  { // chifre: nada na cabeça, menos com Jeitinho
    const E = mesa(['M', 'B']); raca(E, 0, 'minotauro'); const p = E.jog[0], k = carta('Capacete de Panela', 'cp'); p.mao = [k];
    ok(faz(E, 0, { t: 'equipar', id: 'cp' }) !== '', 'chifre não deixa'); p.equip = [k]; ok(R.forcaJog(E, 0) === 3, 'na cabeça não conta'); k.jeitinho = { id: 'jj' }; ok(R.forcaJog(E, 0) === 3 + k.bonus, 'com jeitinho conta');
  }
  { // labirinto: troca uma vez, a porta vai para o fundo; ou fica com ela
    const E = mesa(['M', 'B']); raca(E, 0, 'minotauro'); E.jog[0].mao = [carta('Pedra Afiada', 'x1')]; mon(E, 9, 1); E.portas.splice(1, 0, carta('Elfo', 'elf')); const n = E.portas.length;
    ok(!faz(E, 0, { t: 'porta' }) && E.labir && !E.combate && faz(E, 1, { t: 'mostrar' }) !== '', 'labirinto espera a escolha');
    ok(!faz(E, 0, { t: 'labirinto', id: 'x1' }) && !E.labir && E.portas[E.portas.length - 1].id === 'mm' && E.portas.length === n - 1 && E.fase === 'porta2' && E.jog[0].mao[0].id === 'elf', 'labirinto troca a porta');
    const F = mesa(['M', 'B']); raca(F, 0, 'minotauro'); F.jog[0].mao = [carta('Pedra Afiada', 'x1')]; mon(F, 9, 1); faz(F, 0, { t: 'porta' }); ok(!faz(F, 0, { t: 'labirinto' }) && F.combate && F.jog[0].mao.length === 1, 'labirinto fica com a porta');
    const G = mesa(['M', 'B']); raca(G, 0, 'minotauro'); mon(G, 9, 1); faz(G, 0, { t: 'porta' }); ok(!G.labir && G.combate, 'sem carta na mão não tem escolha');
  }
}
// Dev Maldito: todos perdem 1, o dev sobe 1 e pode vencer
{
  const nova = (n, op) => { const E = R.novoEstado(n.map((nome, i) => ({ nome, time: i % 2 })), op), k = R.baralhos().portas.find(x => x.nome === 'Dev Maldito'); E.jog.forEach(p => { p.nivel = 5; p.racas = []; p.mao = p.mao.filter(x => x.ef !== 'anel'); }); E.masm = null; E.vez = 0; E.jog[0].mao.push(k); return [E, k]; };
  { const [E, k] = nova(['A', 'kirito ', 'C']); E.jog[2].nivel = 1; ok(R.aplicar(E, { t: 'jogar', j: 0, id: k.id }, 0) === '' && E.jog.map(p => p.nivel).join() === '4,6,1' && !E.fim, 'dev maldito: ' + E.jog.map(p => p.nivel)); }
  { const [E, k] = nova(['A', 'Kirito']); E.jog[1].nivel = 9; R.aplicar(E, { t: 'jogar', j: 0, id: k.id }, 0); ok(E.fim && E.venceu === 1 && E.fase === 'fim', 'dev maldito dá a vitória'); }
  { const [E, k] = nova(['Kirito', 'B']); E.jog[0].nivel = 9; E.jog[0].mao.pop(); E.fase = 'inicio'; E.portas.unshift(k); R.aplicar(E, { t: 'porta', j: 0 }, 0); ok(E.fim && E.fase === 'fim' && E.venceu === 0, 'dev maldito pela porta: ' + E.fase); }
  { const [E, k] = nova(['A', 'B', 'C']); R.aplicar(E, { t: 'jogar', j: 0, id: k.id }, 0); ok(E.jog.every(p => p.nivel === 4), 'dev maldito sem dev na mesa'); }
  { const [E, k] = nova(['Kirito', 'B', 'C', 'D'], { modo: 'duplas', alvo: 18 }); E.jog[0].nivel = 8; E.jog[2].nivel = 8; R.aplicar(E, { t: 'jogar', j: 0, id: k.id }, 0); ok(!E.fim && E.jog[0].nivel === 9 && E.jog[2].nivel === 7, 'dev maldito nas duplas: o parceiro também perde'); }
}
// mostrar uma carta: todos veem, ela não sai da mão, e não dá para repetir sem parar
{
  const E = R.novoEstado(Array.from({ length: 3 }, (_, i) => ({ nome: 'H' + i, sexo: 'm' }))), k = E.jog[1].mao[0], n = E.jog[1].mao.length, q = E.jog[2].mao[0];
  ok(R.aplicar(E, { t: 'mostrar', j: 1, id: k.id }, 1000) === '' && E.mostra.j === 1 && E.mostra.c.nome === k.nome && E.jog[1].mao.length === n, 'mostrar: a carta aparece e fica na mão');
  ok(R.aplicar(E, { t: 'mostrar', j: 1, id: q.id }, 90000) !== '', 'mostrar: só carta sua');
  { const F = JSON.parse(JSON.stringify(E)); ok(R.aplicar(F, { t: 'mostrar', j: 1, id: k.id, para: 1 }, 90000) !== '' && R.aplicar(F, { t: 'mostrar', j: 1, id: k.id, para: 0 }, 90000) === '' && F.mostra.para === 0 && !F.log[F.log.length - 1].includes(k.nome), 'mostrar só para uma pessoa: o registro não diz qual carta'); }
  ok(R.aplicar(E, { t: 'mostrar', j: 2, id: q.id }, 3000) !== '' && R.aplicar(E, { t: 'mostrar', j: 2, id: q.id }, 7000) === '', 'mostrar: uma de cada vez');
}
// Mago encanta um monstro mesmo com outros na luta, e a luta continua
{
  const E = R.novoEstado([{ nome: 'A' }, { nome: 'B' }]), p = E.jog[0], P = E.portas, tira = f => P.splice(P.findIndex(f), 1)[0];
  E.vez = 0; p.classes = [tira(k => k.cl === 'feiticeiro')]; const m1 = tira(k => k.tipo === 'monstro' && k.nivel === 1), m2 = tira(k => k.tipo === 'monstro' && k.nivel === 10);
  p.mao = [m1, ...E.tesouros.splice(0, 3)]; E.fase = 'porta2'; R.aplicar(E, { t: 'jogar', j: 0, id: m1.id }, 1000); E.combate.monstros.push({ carta: m2, ref: [] });
  ok(R.aplicar(E, { t: 'encantar', j: 0 }, 2000) !== '', 'encantar: com dois monstros, precisa dizer qual');
  ok(R.aplicar(E, { t: 'encantar', j: 1, alvo: 1 }, 2000) !== '', 'encantar: só na sua luta');
  const n = p.nivel; ok(R.aplicar(E, { t: 'encantar', j: 0, alvo: 1 }, 2000) === '' && E.combate && E.combate.monstros.length === 1 && E.combate.monstros[0].carta.id === m1.id && p.mao.length === m2.tes && p.nivel === n, 'encantar: sai só o escolhido, fica o tesouro dele');
  p.mao = E.tesouros.splice(0, 2); ok(R.aplicar(E, { t: 'encantar', j: 0 }, 3000) !== '', 'encantar: precisa de 3 cartas');
  p.mao.push(...E.tesouros.splice(0, 1)); ok(R.aplicar(E, { t: 'encantar', j: 0 }, 3000) === '' && !E.combate && p.nivel === n, 'encantar: o último monstro acaba com a luta');
}
// Gnomo: ilusão de monstro (compra porta) ou até 2 cópias, uma coisa ou outra por luta
for (const comAjuda of [false, true]) {
  const monta = () => { const E = luta('Troll do Comentário'); virar(E, 0, 'raca', 'gnome'); R.aplicar(E, { t: 'porta', j: 0 }, 0); limpa(E); if (comAjuda) E.combate.ajudantes = [1]; return E; };
  const faz = (E, k, j = 0) => R.aplicar(E, { t: 'ilusao', j, id: k.id }, 0);
  let E = monta(), p = E.jog[0], h = R.forcaHerois(E); const m1 = pegar(E, k => k.nome === 'Titã do Trânsito'), m2 = pegar(E, k => k.nome === 'Rato Contador'), its = E.tesouros.splice(0, 3), topo = E.portas[0]; p.mao.push(m1, m2, ...its);
  ok(faz(E, m1) === '' && R.forcaHerois(E) === h + 20 && E.descPorta.includes(m1) && p.mao.includes(topo) && p.mao.length === 5, 'ilusão soma o nível e compra porta');
  ok(faz(E, m2) !== '' && faz(E, its[0]) !== '' && p.mao.length === 5, 'depois do monstro não faz mais nada');
  E = monta(); p = E.jog[0]; h = R.forcaHerois(E); const x = E.tesouros.splice(0, 3), m = pegar(E, k => k.nome === 'Rato Contador'); p.mao.push(...x, m);
  ok(faz(E, x[0]) === '' && R.forcaHerois(E) === h + 2 && faz(E, m) !== '' && faz(E, x[1]) === '' && R.forcaHerois(E) === h + 4 && faz(E, x[2]) !== '' && p.mao.length === 2, 'duas cópias, +4 no total');
  E.jog[1].mao.push(E.tesouros.pop()); ok(faz(E, E.jog[1].mao[0], 1) !== '', 'só na própria luta');
  E = monta(); E.combate.chefe = true; p = E.jog[0]; p.mao.push(E.tesouros.pop()); ok(faz(E, p.mao[0]) !== '', 'não vale no Chefão');
}
for (const [nome, br] of [['Troll do Comentário', 0], ['Mula sem Cabeça', 2]]) {
  const E = luta(nome); virar(E, 0, 'raca', 'gnome'); limpa(E); const f = R.forcaJog(E, 0); R.aplicar(E, { t: 'porta', j: 0 }, 0);
  ok(R.forcaJog(E, 0) === f + br && R.forcaJog(E, 1) === E.jog[1].nivel, 'gnomo contra ' + nome);
  if (!br) { E.combate.monstros[0].ref.push(pegar(E, k => k.nome === 'Monstro Baiano')); ok(R.forcaJog(E, 0) === f + 2, 'reforço de estado deixa o monstro brasileiro'); }
}
{
  const S = require('../sabor.js'), B = R.baralhos().portas.filter(k => k.tipo === 'monstro' || k.tipo === 'reforco');
  ok(B.every(k => !!S.estado(k.nome) === R.BRASIL.has(k.nome)), 'todo monstro com estado é brasileiro: ' + B.filter(k => !!S.estado(k.nome) !== R.BRASIL.has(k.nome)).map(k => k.nome));
}
// ressuscitar o Milagre não deixa ele no topo do descarte, seja qual for a carta paga
for (const paga of ['item', 'masmorra']) {
  const E = luta('Troll do Comentário'); virar(E, 0, 'classe', 'clerigo'); const mil = pegar(E, k => k.ef === 'milagre'), x = pegar(E, k => k.tipo === paga), p = E.jog[0]; p.mao = [x];
  E.descPorta.push(pegar(E, k => k.tipo === 'monstro'), mil);
  ok(R.aplicar(E, { t: 'porta', j: 0, ress: true, id: x.id }, 0) === '' && p.nivel === 2 && E.descPorta[0] === mil && E.descPorta.length > 1, 'milagre vai para o fundo, pago com ' + paga);
  p.mao = [pegar(E, k => k.tipo === 'item')]; E.vez = 0; E.fase = 'inicio'; E.descPorta = [mil];
  ok(R.aplicar(E, { t: 'porta', j: 0, ress: true, id: p.mao[0].id }, 0) === '' && !E.descPorta.includes(mil) && E.portas[E.portas.length - 1] === mil, 'milagre sozinho no descarte volta para o monte');
}
// a mesma carta não vende duas vezes, e lista estragada não derruba
{
  const E = luta('Troll do Comentário'), x = pegar(E, k => k.valor === 700); E.jog[0].mao.push(x);
  ok(R.aplicar(E, { t: 'vender', j: 0, ids: [x.id, x.id] }, 0) !== '' && E.jog[0].nivel === 1 && E.jog[0].mao.includes(x), 'venda repetida');
  ok(R.aplicar(E, { t: 'vender', j: 0, ids: 5 }, 0) !== '', 'venda com lista estragada');
}
// alvo que não é número inteiro é recusado sem mexer em nada
{
  const E = R.novoEstado([{ nome: 'A' }, { nome: 'B' }, { nome: 'C' }]); E.vez = 0; virar(E, 0, 'classe', 'bardo'); E.portas.unshift(pegar(E, k => k.nome === 'Troll do Comentário')); R.aplicar(E, { t: 'porta', j: 0 }, 0);
  const id = E.jog[0].mao[0].id, foto = JSON.stringify(E);
  for (const alvo of ['0', '1', 'length', -1, 1.5, [1], {}]) for (const a of [{ t: 'serenata', id, alvo }, { t: 'aceitar', de: alvo }, { t: 'mostrar', id, para: alvo }, { t: 'propor', alvo, dou: [id] }]) { ok(R.aplicar(E, { ...a, j: 0 }, 0) === 'alvo inválido', a.t + ' com alvo ' + JSON.stringify(alvo)); }
  ok(JSON.stringify(E) === foto, 'alvo inválido não muda o jogo');
}
// o monstro escolhido vale pelo id: se a lista mudou, não pega outro
{
  const E = luta('Dragão de Estimação'); virar(E, 0, 'classe', 'feiticeiro'); R.aplicar(E, { t: 'porta', j: 0 }, 0);
  const c = E.combate, dr = c.monstros[0].carta, ls = pegar(E, k => k.nome === 'Lesma de Meia Usada'), n = E.jog[0].mao.length; c.monstros.unshift({ carta: ls, ref: [] });
  ok(R.aplicar(E, { t: 'encantar', j: 0, alvo: 0, mid: 'saiu' }, 0) !== '' && E.jog[0].mao.length === n, 'encantar monstro que já saiu');
  const rf = pegar(E, k => k.tipo === 'reforco' && !k.dobra), la = pegar(E, k => k.ef === 'polimorfo'); E.jog[1].mao.push(rf, la);
  ok(R.aplicar(E, { t: 'jogar', j: 1, id: rf.id, alvo: 0, mid: dr.id }, 0) === '' && c.monstros[1].ref.includes(rf), 'reforço pelo id');
  ok(R.aplicar(E, { t: 'jogar', j: 1, id: la.id, alvo: 0, mid: 'saiu' }, 0) !== '' && E.jog[1].mao.includes(la), 'pato em monstro que já saiu');
  ok(R.aplicar(E, { t: 'encantar', j: 0, alvo: 0, mid: dr.id }, 0) === '' && c.monstros.length === 1 && c.monstros[0].carta === ls, 'encantar pelo id');
}
// fugir duas vezes do mesmo monstro não rola o dado contra outro
{
  const E = luta('Troll do Comentário'); R.aplicar(E, { t: 'porta', j: 0 }, 0); const c = E.combate, a = c.monstros[0].carta.id; c.monstros.push({ carta: pegar(E, k => k.nome === 'Esqueleto Dançarino'), ref: [] });
  dados([.99]); ok(R.aplicar(E, { t: 'fugir', j: 0, mid: a }, 0) === '', 'foge do primeiro'); Math.random = rnd;
  ok(R.aplicar(E, { t: 'fugir', j: 0, mid: a }, 0) !== '' && c.fuga.feito.length === 1, 'toque repetido na fuga');
}
// duplas: bot Bardo não canta para o Elfo rival que fecharia a soma, e rival encantado não gasta cartas pelo inimigo
{
  const E = R.novoEstado(Array.from({ length: 4 }, (_, i) => ({ nome: 'H' + i, sexo: 'm', bot: true })), { modo: 'duplas' }); E.vez = 0; virar(E, 0, 'classe', 'bardo'); virar(E, 1, 'raca', 'elfo'); const troll = pegar(E, k => k.nome === 'Troll do Comentário');
  E.jog.forEach((p, i) => { p.nivel = [1, 9, 1, 8][i]; p.mao = i ? [] : [pegar(E, k => k.tipo === 'monstro')]; });
  E.portas.unshift(troll); R.aplicar(E, { t: 'porta', j: 0 }, 0); let alvo;
  for (let t = 1000; t < 60000 && alvo == null && E.combate && !E.combate.fuga; t += 1000) { const a = R.botAgir(E, t); if (!a) continue; if (a.t === 'serenata') alvo = a.alvo; else R.aplicar(E, a, t); }
  ok(alvo === 3, 'serenata do bot em duplas: ' + alvo);
  E.combate.ajudantes = [3]; E.combate.fuga = null; E.combate.voto = { 1: 1, 2: 1 }; E.combate.monstros[0].carta.nivel = 12; E.jog[3].mao.push(pegar(E, k => k.nome && k.tipo === 'uso' && !k.ef && k.bonus >= 3));
  const a = R.botAgir(E, 60000); ok(!a || a.j !== 3, 'rival encantado guarda as cartas');
}
// monstros que reagem às raças
{
  const T = R.baralhos(), M = n => ({ ...T.portas.find(k => k.nome === n), id: 'mr' }), ra = k => ({ ...T.portas.find(x => x.ra === k), id: 'r' + k });
  const cena = (nome, raca, classe) => { const E = R.novoEstado([{ nome: 'A' }, { nome: 'B' }, { nome: 'C' }], { meta: 10 }); E.vez = 0; E.jog.forEach(p => { p.mao = []; p.racas = []; p.classes = []; p.nivel = 5; }); if (raca) E.jog[0].racas = [ra(raca)]; if (classe) E.jog[0].classes = [{ ...T.portas.find(x => x.cl === classe), id: 'cx' }]; E.combate = { quem: 0, monstros: [{ carta: M(nome), ref: [] }], her: 0, mon: 0, inicio: 0, ajudantes: [], ofertas: {}, voto: {}, gasto: {}, acordo: {}, dobro: {} }; return E; };
  for (const [nome, raca, v] of [['Extintor Possuído', 'draconato', 3], ['Jorge da Moto', 'draconato', 4], ['Dragão de Estimação', 'draconato', -4], ['Vaca do Vizinho', 'minotauro', -3], ['Toureiro de Araque', 'minotauro', 4], ['Minotauro Perdido', 'minotauro', -3], ['Anão de Jardim Invejoso', 'gnome', 3], ['Cogumelo Mal-Humorado', 'gnome', -2], ['Troll do Comentário', 'orc', 3]]) {
    const n = M(nome).nivel, E = cena(nome, raca), D = R.detalheMonstro(E, 0);
    ok(R.forcaMonstros(cena(nome)) === n && R.forcaMonstros(E) === n + v, nome + ' reage a ' + raca + ': ' + R.forcaMonstros(E));
    ok(D.reduce((t, x) => t + x.valor, 0) === n + v && D.some(x => /^Contra /.test(x.rotulo)), nome + ' explica a conta');
    ok(M(nome).esp.includes((v > 0 ? '+' : '') + v + ' contra ' + R.RACAS[raca][0]), nome + ' diz na carta');
  }
  ok(R.forcaMonstros(cena('Minotauro Perdido', '', 'barbaro')) === 13 && R.forcaMonstros(cena('Minotauro Perdido', 'minotauro', 'barbaro')) === 10, 'Minotauro Perdido soma as duas reações');
  const f = (n, r) => { const E = cena(n, r); return R.bonusFuga(E, 0, E.combate.monstros[0]); };
  ok(f('Toureiro de Araque', 'minotauro') === -1 && f('Toureiro de Araque') === 0 && f('Vaca do Vizinho', 'minotauro') === 0, 'só o Minotauro foge pior do Toureiro');
  for (const [nome, v] of [['Extintor Possuído', 1], ['Jorge da Moto', 2]]) { const E = cena(nome, 'draconato'), h = R.forcaHerois(E); E.jog[0].mao = [{ ...M('Rato Contador'), id: 'q1' }]; const r = R.aplicar(E, { t: 'baforada', j: 0, id: 'q1' }, 0); ok(!r && R.forcaHerois(E) === h + v, 'baforada contra ' + nome + ' vale ' + v + ' ' + r); }
}
// itens exclusivos equilibrados: 3 por classe (somando de 7 a 10), 2 por raça (4 a 6) e 2 por gênero
{
  const I = R.baralhos().tes.filter(k => k.tipo === 'item' && k.req), soma = {}, n = {}; I.forEach(k => { const [t, v] = Object.entries(k.req)[0], q = t + ' ' + v; n[q] = (n[q] || 0) + 1; soma[q] = (soma[q] || 0) + k.bonus; });
  if (process.env.ESPERA || R.LIGAR_ESPERA) {
    for (const q of [...Object.keys(R.CLASSES).map(k => 'classe ' + k), ...Object.keys(R.RACAS).map(k => 'raca ' + k)]) { const ra = q.startsWith('raca'); ok(n[q] === (ra ? 2 : 3), `${q}: ${n[q]} itens`); ok(ra ? soma[q] >= 4 && soma[q] <= 6 : soma[q] >= 7 && soma[q] <= 10, `soma ${q}: ${soma[q]}`); }
    for (const q of ['sexo m', 'sexo f']) ok(n[q] === 2, `${q}: ${n[q]} itens`);
  }
}
// todo som citado existe nos dois formatos, e todo nome do mapa é de uma carta de verdade
{
  const fs = require('fs'), S = require('../sabor.js'), B = R.baralhos(), cartas = Object.values(B).filter(Array.isArray).flat(), nomes = new Set(cartas.map(c => c.nome));
  const arq = n => ['.ogg', '.m4a'].every(x => [n, n + '1'].some(k => fs.existsSync(__dirname + '/../sons/' + k + x)));
  const vazio = { equip: [], classes: [] }, usados = new Set(['corte', 'pancada', 'flecha', 'magia', 'peso', 'golpefinal', 'tremor', 'vulto', 'ent_fraco', 'ent_medio', 'ent_forte', 'ent_chefe', 'reforco', 'traicao', 'nivel_b', 'nivel_c', 'vit_fraca', 'vit_media', 'vit_forte', 'vit_epica', 'derrota_luta', 'vit_jogo', 'musica_explora', 'musica_luta', 'musica_forte', S.somArma(vazio)]);
  for (const c of cartas) { if (S.somCarta(c)) usados.add(S.somCarta(c)); if (c.tipo === 'monstro') usados.add(S.vozDe(c)); if (c.tipo === 'item') { usados.add(S.somVeste(c)); usados.add(S.somArma({ equip: [c], classes: [] })); } }
  const faltam = [...usados].filter(n => !arq(n)); ok(!faltam.length, 'arquivos de som: ' + faltam);
  const orfaos = S.mapaSom().filter(n => !nomes.has(n) && !/^[a-z]+$/.test(n)); ok(!orfaos.length, 'som para carta que não existe: ' + orfaos);
  ok(cartas.filter(c => c.tipo === 'uso').every(c => S.somCarta(c) || ['dado', 'roubaNivel', 'bau'].includes(c.ef)), 'toda carta de uso na luta tem som');
}
// trocar de item de uma vez e desfazer
{
  const E = luta('Troll do Comentário'), p = E.jog[0]; limpa(E);
  const it = (id, slot, maos, x) => ({ id, nome: 'I' + id, tipo: 'item', slot, maos: maos || 0, bonus: 1, fugaB: 0, ...x });
  const vai = a => R.aplicar(E, { j: 0, ...a }, 0), tem = () => p.equip.map(k => k.id).sort().join();
  p.equip = [it('a', 'mao', 1), it('b', 'mao', 1), it('c', 'cabeca')]; p.mao = [it('d', 'mao', 2), it('e', 'mao', 1), it('f', 'cabeca'), it('g', 'pes')];
  const T = i => R.trocasPara(p, p.mao.find(k => k.id === i)).map(L => L.map(k => k.id).join('+')).sort().join();
  ok(T('d') === 'a+b' && T('e') === 'a,b' && T('f') === 'c' && T('g') === '', 'opções de troca');
  ok(vai({ t: 'equipar', id: 'd', tira: ['a'] }) !== '' && tem() === 'a,b,c' && p.mao.length === 4, 'troca que não cabe não mexe em nada');
  ok(vai({ t: 'equipar', id: 'd', tira: ['zz'] }) !== '' && tem() === 'a,b,c', 'não tira o que não está vestido');
  ok(vai({ t: 'equipar', id: 'd', tira: ['a', 'b'] }) === '' && tem() === 'c,d' && p.mao.length === 5, 'trocou de uma vez');
  ok(vai({ t: 'desequipar', id: 'd', volta: ['a', 'f'] }) !== '' && tem() === 'c,d' && p.mao.length === 5, 'desfazer inválido não mexe em nada');
  ok(vai({ t: 'desequipar', id: 'd', volta: ['a', 'b'] }) === '' && tem() === 'a,b,c' && p.mao.length === 4, 'desfez a troca');
}
// aula: dado combinado é usado uma vez só, e testar numa cópia não gasta
{
  const E = luta('Lich Aposentado'); E.jog[0].nivel = 5; E.dados = [5];
  R.aplicar(E, { t: 'porta', j: 0 }, 0);
  const copia = JSON.parse(JSON.stringify(E));
  R.aplicar(copia, { t: 'fugir', j: 0 }, 0);
  ok(copia.dado.v === 5 && E.dados.length === 1, 'a cópia não gasta o dado da aula');
  R.aplicar(E, { t: 'fugir', j: 0 }, 0);
  ok(E.dado.v === 5 && !E.dados.length && !E.combate, 'dado combinado da aula');
}
// equipar no meio da luta
{
  const it = (id, slot, bonus, x) => ({ id, nome: 'I' + id, tipo: 'item', slot, maos: 0, bonus, fugaB: 0, valor: 100, ...x });
  const arma = (modo, nivel = 5, n = 3) => {
    const E = R.novoEstado(Array.from({ length: modo === 'duplas' ? 4 : n }, (_, i) => ({ nome: 'J' + i })), { modo }); E.masm = null; E.vez = 0; E.fase = 'inicio';
    E.jog.forEach(p => { p.mao = []; p.equip = []; p.classes = []; p.racas = []; p.nivel = 1; });
    const k = pegar(E, k => k.tipo === 'monstro' && !R.reacoes(k).length && !k.regra && !k.poupa && !k.mal.morte && !k.apaga); k.nivel = nivel; E.portas.unshift(k);
    R.aplicar(E, { t: 'porta', j: 0 }, 0); if (E.combate) E.combate.maldades = 0; return E;
  };
  const faz = (E, j, a) => R.aplicar(E, { j, ...a }, 1000), tem = p => p.equip.map(k => k.id).sort().join();
  for (const modo of [undefined, 'duplas', 'coop']) {
    const E = arma(modo, 20), A = E.jog[0], h = R.forcaHerois(E), m = String(modo); A.mao = [it('a', 'pes', 3)];
    ok(E.combate && faz(E, 0, { t: 'equipar', id: 'a' }) === '' && R.forcaHerois(E) === h + 3 && !A.mao.length, 'veste na luta e a força muda na hora: ' + m);
    ok(faz(E, 0, { t: 'desequipar', id: 'a' }) !== '' && tem(A) === 'a', 'só tirar continua proibido: ' + m);
    const p = E.jog[1]; p.mao = [it('z', 'pes', 1)]; ok(faz(E, 1, { t: 'equipar', id: 'z' }) === '' && faz(E, 1, { t: 'desequipar', id: 'z' }) === '', 'quem está fora veste e tira: ' + m);
  }
  // troca: só sai o que ocupa o lugar
  let E = arma(undefined, 20), A = E.jog[0]; A.equip = [it('a', 'pes', 3), it('b', 'cabeca', 4), it('m1', 'mao', 1, { maos: 1 }), it('m2', 'mao', 1, { maos: 1 })]; A.mao = [it('c', 'pes', 1), it('d', 'mao', 5, { maos: 2 }), it('g', null, 0)];
  ok(faz(E, 0, { t: 'equipar', id: 'c', tira: ['a', 'b'] }) !== '' && faz(E, 0, { t: 'equipar', id: 'g', tira: ['b'] }) !== '' && tem(A) === 'a,b,m1,m2' && A.mao.length === 3, 'não esconde item junto com a troca');
  ok(faz(E, 0, { t: 'equipar', id: 'c' }) !== '' && faz(E, 0, { t: 'equipar', id: 'c', tira: ['a'] }) === '' && tem(A) === 'b,c,m1,m2' && A.mao.some(k => k.id === 'a'), 'troca na luta');
  ok(faz(E, 0, { t: 'desequipar', id: 'c', volta: ['a'] }) !== '' && tem(A) === 'b,c,m1,m2', 'desfazer não vale na luta');
  ok(faz(E, 0, { t: 'equipar', id: 'd', tira: ['m1', 'm2'] }) === '' && tem(A) === 'b,c,d', 'duas mãos no lugar de duas armas');
  // fuga
  A.mao.push({ id: 'jj', tipo: 'especial', ef: 'jeitinho', nome: 'Jeitinho', e: '' }); E.combate.fuga = { ordem: [0], k: 0, feito: [], pend: { mid: E.combate.monstros[0].carta.id, d: 1 } };
  ok(/fuga/.test(faz(E, 0, { t: 'equipar', id: 'a', tira: ['c'] })) && /fuga/.test(faz(E, 0, { t: 'desequipar', id: 'c' })) && /fuga/.test(faz(E, 0, { t: 'jogar', id: 'jj', item: 'a' })) && tem(A) === 'b,c,d', 'fugindo não veste nem com Jeitinho');
  E.jog[1].mao = [it('z', 'pes', 1)]; ok(faz(E, 1, { t: 'equipar', id: 'z' }) === '', 'fuga dos outros não impede');
  // última chance
  const janela = eq => { E = arma(undefined, 5); A = E.jog[0]; A.equip = [it('f', 'pes', 6), ...eq]; ok(faz(E, 0, { t: 'lutar' }) === '' && !!E.combate.janela, 'abriu a última chance'); };
  janela([]); A.mao = [it('h', 'cabeca', 2)]; ok(faz(E, 0, { t: 'equipar', id: 'h' }) === '' && !E.combate.janela && R.vence(E) && faz(E, 0, { t: 'lutar' }) === '', 'força mudou: os outros podem reagir de novo');
  janela([]); A.mao = [it('n', 'cabeca', 0)]; ok(faz(E, 0, { t: 'equipar', id: 'n' }) === '' && !!E.combate.janela, 'item sem força não mexe na última chance');
  janela([]); A.mao = [it('r', 'pes', 1)]; E.combate.voto = { 1: 1 }; ok(faz(E, 0, { t: 'equipar', id: 'r', tira: ['f'] }) === '' && !E.combate.janela && !R.vence(E) && faz(E, 0, { t: 'lutar' }) !== '' && !E.combate.voto[1], 'troca ruim: volta para a luta e todos respondem de novo');
  janela([]); A.espelho = true; A.nivel = 7; A.mao = [it('h', 'cabeca', 2)]; ok(faz(E, 0, { t: 'equipar', id: 'h' }) === '' && !!E.combate.janela && R.forcaJog(E, 0) === 7, 'Espelho: veste mas não conta');
  // clone dobra o item novo
  E = arma(undefined, 20); A = E.jog[0]; E.combate.dobro[0] = 1; A.mao = [it('h', 'cabeca', 2)]; ok(faz(E, 0, { t: 'equipar', id: 'h' }) === '' && R.forcaJog(E, 0) === 6, 'clone dobra o item novo');
  // dois monstros
  E = arma(undefined, 5); A = E.jog[0]; const seg = pegar(E, k => k.tipo === 'monstro' && !R.reacoes(k).length && !k.regra); seg.nivel = 3; E.combate.monstros.push({ carta: seg, ref: [] }); A.mao = [it('h', 'cabeca', 8)];
  ok(faz(E, 0, { t: 'equipar', id: 'h' }) === '' && R.vence(E) && faz(E, 0, { t: 'lutar' }) === '', 'dois monstros: vale contra a soma');
  // oferta pendente cai quando a força muda; ajudante também veste
  E = arma(undefined, 20); A = E.jog[0]; A.mao = [it('h', 'cabeca', 2)]; faz(E, 1, { t: 'ajuda', pede: 1 }); faz(E, 2, { t: 'semAjuda' }); ok(E.combate.ofertas[1] === 1 && faz(E, 0, { t: 'equipar', id: 'h' }) === '' && E.combate.ofertas[1] == null, 'oferta expira');
  faz(E, 1, { t: 'ajuda', pede: 1 }); ok(faz(E, 0, { t: 'aceitar', de: 1 }) === '', 'aceitou'); const h0 = R.forcaHerois(E); E.jog[1].mao = [it('y', 'pes', 4)];
  ok(faz(E, 1, { t: 'equipar', id: 'y' }) === '' && R.forcaHerois(E) === h0 + 4 && faz(E, 1, { t: 'desequipar', id: 'y' }) !== '' && E.combate.acordo[1].pede === 1, 'ajudante veste e o combinado continua');
  E.perdas = [{ n0: 1, j: 0, q: 'melhor', n: 1 }]; E.jog[1].mao = [it('w', 'cabeca', 4)]; ok(faz(E, 1, { t: 'equipar', id: 'w' }) !== '', 'com perda pendente ninguém veste'); delete E.perdas;
  // Chefão: a turma toda está na luta
  E = R.novoEstado([{ nome: 'A' }, { nome: 'B' }], { modo: 'coop' }); E.chefeAberto = true; E.chefeEm = 0; E.turnos = 5; E.vez = 0; E.fase = 'inicio'; E.masm = null; E.jog.forEach(p => { p.mao = []; p.equip = []; p.classes = []; p.racas = []; });
  ok(faz(E, 0, { t: 'porta', chefe: true }) === '' && E.combate.chefe, 'porta do Chefão'); const hc = R.forcaHerois(E), tx = E.combate.taxa; E.jog[1].mao = [it('q', 'pes', 3)];
  ok(faz(E, 1, { t: 'equipar', id: 'q' }) === '' && R.forcaHerois(E) === hc + (tx ? 0 : 3), 'Chefão: veste na luta');
  // bots: vestem o que vence; não pioram; não repetem
  const bot = (eq, mao, nivel) => { E = arma(undefined, nivel); A = E.jog[0]; E.jog.forEach(p => { p.bot = true; }); A.equip = eq; A.mao = mao; E.combate.voto = { 1: 1, 2: 1 }; };
  bot([it('a', 'pes', 1)], [it('b', 'pes', 6), it('c', 'cabeca', 1)], 5); let x = R.botAgir(E, 60000);
  ok(x.t === 'equipar' && x.id === 'b' && x.tira[0] === 'a' && R.aplicar(E, x, 60000) === '' && R.botAgir(E, 60000).t === 'lutar', 'bot troca de item e vence');
  bot([it('a', 'pes', 3, { fugaB: 2 })], [it('b', 'pes', 4), it('c', 'cabeca', 1), it('d', 'cabeca', 2)], 20); const v = []; for (let i = 0; i < 10; i++) { x = R.botAgir(E, 60000); if (!x || x.t !== 'equipar') break; v.push(x.id); R.aplicar(E, x, 60000); }
  ok(v.join() === 'd', 'bot perdendo veste o que ajuda, não piora a fuga e não fica trocando: ' + v);
}

// prêmios do fim: conta a luta vencida e dá um para cada um, sem repetir
{
  const T = require('../trofeus.js'), E = luta('Troll do Comentário'); E.jog[0].nivel = 9; E.jog[0].raiva = 6; E.combate = null;
  R.aplicar(E, { t: 'porta', j: 0 }, 0); E.combate.her += 30; R.aplicar(E, { t: 'lutar', j: 0 }, 0);
  for (let t = 1e3; E.combate && t < 6e4; t += 1e3) R.tique(E, t);
  const f = E.jog[0].fez || {}; ok(f.venceu === 1 && f.sozinho === 1 && f.maior.nome === 'Troll do Comentário', 'prêmios: contou a vitória');
  const P = T.premios(E); ok(P.length === 2 && P[0].t !== P[1].t && P.every((x, i) => x.i === i && x.t && x.d), 'prêmios: um para cada');
  E.jog[1].fez = { traiu: 3 }; E.jog[1].sexo = 'f'; ok(T.premios(E)[1].t === 'Maior Traidora', 'prêmios: título no feminino');
}

// provocações: todo monstro tem a sua, a mesa inteira lê a mesma e nenhuma sobra com chave aberta
{
  const P = require('../provoca.js'), B = R.baralhos(), ms = [...B.portas.filter(k => k.tipo === 'monstro'), ...R.CHEFES.map(c => ({ nome: c[0], nivel: 20, chefe: true }))];
  ok(ms.every(m => (P.PROPRIA[m.nome] || []).length), 'provocação: monstro sem fala');
  ok(Object.keys(P.ITEM).every(n => B.tes.some(k => k.nome === n)), 'provocação: item que não existe');
  let ruim = 0; const E = luta('Troll do Comentário'), p = E.jog[0]; p.racas = [{ ra: 'orc' }]; p.classes = [{ cl: 'bardo' }];
  for (const sexo of ['m', 'f']) for (const k of B.tes.filter(k => k.tipo === 'item')) { p.sexo = sexo; p.equip = [k]; for (const m of ms) for (let n = 1; n < 10; n += 4) { p.nivel = n; const f = P.frase(E, 0, m); if (!f || /[{}|]|undefined/.test(f) || f !== P.frase(JSON.parse(JSON.stringify(E)), 0, m)) ruim++; } }
  ok(!ruim, 'provocação: frase quebrada');
}

console.log(falhas ? `${falhas} falha(s)` : 'unidade: tudo certo');
process.exit(falhas ? 1 : 0);
