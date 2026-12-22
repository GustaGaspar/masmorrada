// Simula partidas só com bots para achar travas e erros
const R = require('../regras.js');
let fins = 0, turnosTot = 0;
for (let g = 0; g < 300; g++) {
  const n = 2 + g % 5;
  const E = R.novoEstado(Array.from({ length: n }, (_, i) => ({ nome: 'B' + i, bot: true })));
  let t = 0, parado = 0;
  while (!E.fim && t < 20000000) {
    t += 1000;
    R.tique(E, t);
    const a = R.botAgir(E, t);
    if (!a) { if (++parado > 30) { console.log('TRAVOU', E.fase, JSON.stringify(E.combate && E.combate.janela)); process.exit(1); } continue; }
    parado = 0;
    const r = R.aplicar(E, a, t);
    if (r) { console.log('ERRO', a, r, E.fase); process.exit(1); }
  }
  const total = E.portas.length + E.tesouros.length + E.descPorta.length + E.descTes.length + E.jog.reduce((s, p) => s + p.mao.length + p.equip.length + p.classes.length + p.racas.length + !!p.super + !!p.mestico, 0) + (E.combate ? 99 : 0);
  if (E.fim) fins++; turnosTot += t / 1000;
  if (total !== 138) { console.log('CARTAS SUMIRAM', total); process.exit(1); }
}
console.log(`terminaram ${fins}/300, média ${(turnosTot / 300) | 0} ações`);
