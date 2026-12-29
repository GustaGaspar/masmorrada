// Simula partidas de bots nos modos Duplas e Todos Juntos: acha travas e mede o equilíbrio
// uso: node testes/modos.js [partidas] [duplas|coop] [dificuldade] [jogadores]
if (process.env.ESPERA) globalThis.MASM_ESPERA = true; // liga os itens que esperam pintura
const R = require('../regras.js');
const b0 = R.baralhos(), TOTAL = b0.portas.length + b0.tes.length;
const N = +process.argv[2] || 200, SO = process.argv[3] || '', DIF = process.argv[4] || '', NJ = +process.argv[5] || 0;
const sair = (...a) => { console.log(...a); process.exit(1); };
function partida(modo, n, op) {
  const E = R.novoEstado(Array.from({ length: n }, (_, i) => ({ nome: 'B' + i, bot: true })), { modo, ...op });
  if (E.modo !== (modo === 'trio' ? 'duplas' : modo)) sair('MODO ERRADO', E.modo, modo, n);
  let t = 0, parado = 0, acoes = 0, turnos = 0, vez = E.vez;
  while (!E.fim && t < 30000000) {
    t += 1000; R.tique(E, t);
    const a = R.botAgir(E, t);
    if (!a) { if (++parado > 40) sair('TRAVOU', modo, E.fase, JSON.stringify(E.combate && { j: E.combate.janela, m: E.combate.maldades, f: E.combate.fuga, ch: E.combate.chefe }), JSON.stringify(E.partilha)); continue; }
    parado = 0; acoes++;
    const r = R.aplicar(E, a, t); if (r) sair('ERRO', modo, a, r, E.fase);
    if (E.vez !== vez) { vez = E.vez; turnos++; }
    if (E.combate) {
      const c = E.combate;
      for (const j of R.participantes(c)) if (R.detalheForca(E, j).reduce((s, x) => s + x.valor, 0) !== R.forcaJog(E, j)) sair('DETALHE FORÇA', j);
      c.monstros.forEach((m, i) => { if (R.detalheMonstro(E, i).reduce((s, x) => s + x.valor, 0) !== R.forcaMonstro(E, m)) sair('DETALHE MONSTRO', m.carta.nome); });
    }
    for (const p of E.jog) if (p.nivel < 1 || p.nivel > 10) sair('NÍVEL FORA', p.nivel);
  }
  if (!E.fim) sair('NÃO ACABOU', modo, n, E.fase, turnos);
  const cochilos = modo === 'coop' ? R.DIFS[E.dif].cochilos : 0;
  const total = E.portas.length + E.tesouros.length + E.descPorta.length + E.descTes.length + (E.maldades || []).length + (E.descMald || []).length
    + E.jog.reduce((s, p) => s + p.mao.length + p.equip.length + [...p.mao, ...p.equip].filter(k => k.jeitinho).length + p.classes.length + p.racas.length + !!p.super + !!p.mestico, 0) + !!E.masm;
  const fora = op.curta ? [...b0.portas, ...b0.tes].filter(k => k.ef === 'super' || k.ef === 'mestico').length : 0;
  if (total !== TOTAL + cochilos - fora) sair('CARTAS SUMIRAM', modo, total, TOTAL + cochilos - fora);
  if (E.jog.some(p => p.classes.length > 2 || p.racas.length > 2 || (op.curta && (p.super || p.mestico)))) sair('RAÇAS OU CLASSES DEMAIS');
  if (modo === 'coop' && E.jog.some(p => p.mao.concat(p.equip).some(R.hostil))) sair('CARTA DA MASMORRA NA MÃO');
  return { E, acoes, turnos };
}
const media = (L, f) => L.length ? (L.reduce((s, x) => s + f(x), 0) / L.length) : 0;
if (!SO || SO === 'duplas') for (const n of NJ ? [NJ] : [4, 6]) for (const alvo of [18, 14]) {
  const L = Array.from({ length: N }, () => partida('duplas', n, { alvo, curta: alvo === 14 }));
  for (const { E } of L) {
    const v = E.vencedores; if (v.length !== 2 || E.jog[v[0]].time !== E.jog[v[1]].time) sair('VENCEDORES ERRADOS', v);
    if (E.jog[v[0]].nivel + E.jog[v[1]].nivel !== alvo) sair('SOMA ERRADA', E.jog[v[0]].nivel + E.jog[v[1]].nivel, alvo);
    for (let i = 0; i < n; i++) if (E.jog[i].time !== i % (n / 2)) sair('LUGARES ERRADOS');
  }
  console.log(`duplas ${n} jog · soma ${alvo}: ${L.length} partidas · ${media(L, x => x.turnos).toFixed(0)} turnos · ${media(L, x => x.acoes).toFixed(0)} ações · dif. de nível no fim ${media(L, x => Math.abs(x.E.jog[x.E.vencedores[0]].nivel - x.E.jog[x.E.vencedores[1]].nivel)).toFixed(1)}`);
}
if (!SO || SO === 'trio') for (const alvo of [27, 21]) {
  const L = Array.from({ length: N }, () => partida('trio', 6, { alvo, curta: alvo === 21 }));
  for (const { E } of L) if (E.vencedores.length !== 3 || E.vencedores.reduce((s, j) => s + E.jog[j].nivel, 0) !== alvo || new Set(E.vencedores.map(j => E.jog[j].time)).size !== 1) sair('TRIO ERRADO', E.vencedores);
  console.log(`trio 6 jog · soma ${alvo}: ${L.length} partidas · ${media(L, x => x.turnos).toFixed(0)} turnos · ${media(L, x => x.acoes).toFixed(0)} ações`);
}
if (!SO || SO === 'coop') for (const dif of DIF ? [DIF] : ['facil', 'normal', 'dificil']) for (const n of NJ ? [NJ] : [2, 3, 4, 6]) {
  const L = Array.from({ length: N }, () => partida('coop', n, { dif, curta: !!process.env.CURTA, difX: process.env.DIFX ? JSON.parse(process.env.DIFX) : null }));
  const V = L.filter(x => !x.E.derrota);
  for (const { E } of L) if (E.derrota ? E.vidas !== 0 || E.vencedores.length : E.vencedores.length !== n) sair('FIM ERRADO');
  const porChefe = R.CHEFES.map(c => { const T = L.filter(x => x.E.chefe.nome === c[0]); return `${c[0].split(' ')[0]} ${(100 * T.filter(x => !x.E.derrota).length / Math.max(1, T.length)).toFixed(0)}%`; }).join(' · ');
  console.log(`coop ${dif} ${n} jog: vitória ${(100 * V.length / L.length).toFixed(0)}% · ${media(L, x => x.turnos / n).toFixed(1)} voltas · chegou no chefão ${(100 * L.filter(x => x.E.chefeAberto).length / L.length).toFixed(0)}% · vidas no fim (vitória) ${media(V, x => x.E.vidas).toFixed(1)} · fúria ${media(L, x => x.E.furia).toFixed(1)} · ${porChefe}`);
}
console.log('modos: tudo certo');
