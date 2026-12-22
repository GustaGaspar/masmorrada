// Testes pontuais das regras novas (Halfling, contraoferta, joelheiras, meta, detalhe de força)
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

// Halfling escolhe a carta e rola de novo
{
  const E = luta('Troll do Comentário'); virar(E, 0, 'raca', 'gnomo');
  const p = E.jog[0]; p.nivel = 5;
  ok(R.aplicar(E, { t: 'porta', j: 0 }, 0) === '', 'abrir porta');
  const alvo = p.mao[0], n = p.mao.length;
  dados([0, 0.99]);
  ok(R.aplicar(E, { t: 'fugir', j: 0, descarte: alvo.id }, 0) === '', 'fugir com descarte');
  Math.random = rnd;
  ok(!p.mao.includes(alvo) && p.mao.length === n - 1, 'descartou a carta escolhida');
  ok(E.descPorta.includes(alvo) || E.descTes.includes(alvo), 'carta foi para o descarte');
  ok(p.nivel === 5, 'escapou na segunda rolagem');
}
{
  const E = luta('Troll do Comentário'); virar(E, 0, 'raca', 'gnomo');
  const p = E.jog[0]; p.nivel = 5;
  R.aplicar(E, { t: 'porta', j: 0 }, 0);
  const n = p.mao.length;
  dados([0, 0.99]);
  R.aplicar(E, { t: 'fugir', j: 0 }, 0);
  Math.random = rnd;
  ok(p.mao.length === n && p.nivel === 3, 'sem descarte não rola de novo');
}
{
  const E = luta('Troll do Comentário'); virar(E, 0, 'raca', 'gnomo');
  const p = E.jog[0]; p.nivel = 5;
  R.aplicar(E, { t: 'porta', j: 0 }, 0);
  const n = p.mao.length;
  dados([0, 0.99]);
  R.aplicar(E, { t: 'fugir', j: 0, descarte: 'nao-existe' }, 0);
  Math.random = rnd;
  ok(p.mao.length === n && p.nivel === 3, 'descarte inválido não rola de novo');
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
  ok(E.combate.ajudante === 1 && E.combate.pede === 2, 'vira ajudante pelo valor novo');
  ok(R.aplicar(E, { t: 'aceitarContra', j: 1 }, 0) !== '', 'não aceita duas vezes');
}
// joelheiras forçam 0 também na contra
{
  const E = luta('Dragão de Estimação');
  E.jog[0].equip.push(pegar(E, k => k.joelheira));
  R.aplicar(E, { t: 'porta', j: 0 }, 0);
  R.aplicar(E, { t: 'ajuda', j: 1, pede: 3 }, 0);
  ok(E.combate.ofertas[1] === 0, 'joelheira zera oferta');
  R.faltaVotar(E).forEach(i => R.aplicar(E, { t: 'semAjuda', j: i }, 0));
  R.aplicar(E, { t: 'contra', j: 0, de: 1, pede: 2 }, 0);
  ok(E.combate.contras[1] === 0, 'joelheira zera contra');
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
  ok(R.aplicar(E, { t: 'descartar', j: 0, id: p.mao[0].id }, 0) !== '', 'descartar bloqueado na caridade');
  ok(R.aplicar(E, { t: 'dar', j: 0, id: p.mao[0].id }, 0) === '', 'dar funciona na caridade');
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
  E.jog[0].mao.push(pegar(E, k => k.nome === 'Ferrugem Repentina'));
  R.aplicar(E, { t: 'jogar', j: 0, id: E.jog[0].mao[E.jog[0].mao.length - 1].id, alvo: 1 }, 0);
  ok(E.log[E.log.length - 1].includes('Não aconteceu nada'), 'maldição sem efeito avisa');
}

console.log(falhas ? `${falhas} falha(s)` : 'unidade: tudo certo');
process.exit(falhas ? 1 : 0);
