// Simula partidas só com bots para achar travas e erros
if (process.env.ESPERA) globalThis.MASM_ESPERA = true; // liga os itens que esperam pintura
const R = require('../regras.js');
const b0 = R.baralhos(), TOTAL = b0.portas.length + b0.tes.length;
const N = +process.argv[2] || 400;
let fins = 0, acoesTot = 0, maxAcoes = 0;
const conta = {}, porMeta = { 8: [0, 0], 10: [0, 0] };
for (let g = 0; g < N; g++) {
  const n = 2 + g % 5, meta = g % 2 ? 8 : 10;
  const E = R.novoEstado(Array.from({ length: n }, (_, i) => ({ nome: 'B' + i, bot: true })), { meta, curta: meta === 8 });
  if (E.meta !== meta) { console.log('META ERRADA', E.meta); process.exit(1); }
  let t = 0, parado = 0, acoes = 0;
  while (!E.fim && t < 20000000) {
    t += 1000;
    R.tique(E, t);
    const a = R.botAgir(E, t);
    if (!a) { if (++parado > 30) { console.log('TRAVOU', E.fase, JSON.stringify(E.combate && E.combate.janela)); process.exit(1); } continue; }
    parado = 0; acoes++;
    const k = a.t + (a.t === 'jogar' && a.lado === 'mon' ? ':mon' : '') + (a.descarte ? ':descarte' : '');
    conta[k] = (conta[k] || 0) + 1;
    const r = R.aplicar(E, a, t);
    if (r) { console.log('ERRO', a, r, E.fase); process.exit(1); }
    if (E.combate) { // a soma do detalhe tem que bater com a força
      const c = E.combate;
      for (const j of R.participantes(c)) if (R.detalheForca(E, j).reduce((s, x) => s + x.valor, 0) !== R.forcaJog(E, j)) { console.log('DETALHE FORÇA', j); process.exit(1); }
      c.monstros.forEach((m, i) => { if (R.detalheMonstro(E, i).reduce((s, x) => s + x.valor, 0) !== R.forcaMonstro(E, m)) { console.log('DETALHE MONSTRO'); process.exit(1); } });
      if (R.detalheHerois(E).reduce((s, x) => s + x.valor, 0) !== R.forcaHerois(E)) { console.log('DETALHE HERÓIS'); process.exit(1); }
      if (R.detalheMonstros(E).reduce((s, x) => s + x.valor, 0) !== R.forcaMonstros(E)) { console.log('DETALHE MONSTROS'); process.exit(1); }
    }
  }
  const total = E.portas.length + E.tesouros.length + E.descPorta.length + E.descTes.length + E.jog.reduce((s, p) => s + p.mao.length + p.equip.length + [...p.mao, ...p.equip].filter(k => k.jeitinho).length + p.classes.length + p.racas.length + !!p.super + !!p.mestico, 0) + !!E.masm + (E.combate ? 99 : 0);
  if (E.fim) { fins++; porMeta[meta][0]++; porMeta[meta][1] += acoes; if (E.jog[E.venceu].nivel !== meta) { console.log('VENCEU FORA DA META'); process.exit(1); } }
  acoesTot += acoes; maxAcoes = Math.max(maxAcoes, acoes);
  if (total !== TOTAL - (meta === 8 ? 2 : 0)) { console.log('CARTAS SUMIRAM', total, TOTAL); process.exit(1); }
}
console.log(`${TOTAL} cartas · terminaram ${fins}/${N} · média ${(acoesTot / N) | 0} ações (máx ${maxAcoes})`);
console.log(`meta 10: média ${(porMeta[10][1] / porMeta[10][0]) | 0} ações · meta 8: média ${(porMeta[8][1] / porMeta[8][0]) | 0} ações`);
console.log(Object.entries(conta).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}=${v}`).join(' '));
if (fins < N) process.exit(1);
