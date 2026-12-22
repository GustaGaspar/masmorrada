// Monta o bloco de ícones dentro de ../arte.js (rode com node quando mudar o mapa de cartas)
// Uso: node arte/montar-icones.js <pasta 1x1 do game-icons.net (svg branco, transparente)>
// Os ícones são de https://game-icons.net (CC BY 3.0) — crédito em arte/LICENCAS.txt
const fs = require('fs'), path = require('path');
const pasta = process.argv[2];
if (!pasta) { console.log('Informe a pasta dos ícones'); process.exit(1); }
const ARTE = path.join(__dirname, '..', 'arte.js');
let src = fs.readFileSync(ARTE, 'utf8');

// nomes de ícone usados: tudo entre aspas simples logo após '[' ou ',' dentro dos blocos marcados
const blocos = src.split('// <MAPA>').slice(1).map(s => s.split('// </MAPA>')[0]).join('\n');
const usados = new Set();
for (const m of blocos.matchAll(/\bi:\s*'([a-z0-9\/-]+)'|\bx:\s*'([a-z0-9\/-]+)'/g)) usados.add(m[1] || m[2]);

// procura o arquivo do ícone (autor preferido primeiro)
const AUTORES = ['lorc', 'delapouite', 'skoll', 'cathelineau', 'john-redman', 'lucasms', 'sbed'];
const todos = fs.readdirSync(pasta);
function achar(nome) {
  if (nome.includes('/')) return path.join(pasta, nome + '.svg');
  for (const a of [...AUTORES, ...todos]) { const f = path.join(pasta, a, nome + '.svg'); if (fs.existsSync(f)) return f; }
  return null;
}

// converte o path para coordenadas absolutas inteiras (menor e sem erro acumulado)
function absoluto(d) {
  const tk = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g);
  let i = 0, cx = 0, cy = 0, sx = 0, sy = 0, cmd = '', out = [];
  const n = () => parseFloat(tk[i++]), r = v => Math.round(v);
  const N = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
  while (i < tk.length) {
    if (/[a-zA-Z]/.test(tk[i])) cmd = tk[i++];
    const C = cmd.toUpperCase(), rel = cmd !== C;
    if (C === 'Z') { out.push('Z'); cx = sx; cy = sy; continue; }
    const ox = rel ? cx : 0, oy = rel ? cy : 0;
    if (C === 'M' || C === 'L' || C === 'T') { const x = n() + ox, y = n() + oy; out.push(C + r(x) + ' ' + r(y)); cx = x; cy = y; if (C === 'M') { sx = x; sy = y; cmd = rel ? 'l' : 'L'; } }
    else if (C === 'H') { cx = n() + ox; out.push('L' + r(cx) + ' ' + r(cy)); }
    else if (C === 'V') { cy = n() + oy; out.push('L' + r(cx) + ' ' + r(cy)); }
    else if (C === 'C') { const a = [n() + ox, n() + oy, n() + ox, n() + oy, n() + ox, n() + oy]; out.push('C' + a.map(r).join(' ')); cx = a[4]; cy = a[5]; }
    else if (C === 'S' || C === 'Q') { const a = [n() + ox, n() + oy, n() + ox, n() + oy]; out.push(C + a.map(r).join(' ')); cx = a[2]; cy = a[3]; }
    else if (C === 'A') { const a = [n(), n(), n(), n(), n(), n() + ox, n() + oy]; out.push('A' + [r(a[0]), r(a[1]), r(a[2]), a[3], a[4], r(a[5]), r(a[6])].join(' ')); cx = a[5]; cy = a[6]; }
    else i++;
    void N;
  }
  return out.join('').replace(/ -/g, '-');
}

const linhas = [], faltando = [];
for (const nome of [...usados].sort()) {
  const f = achar(nome);
  if (!f || !fs.existsSync(f)) { faltando.push(nome); continue; }
  const svg = fs.readFileSync(f, 'utf8');
  const ds = [...svg.matchAll(/<path[^>]*\sd="([^"]+)"/g)].map(m => m[1]).filter(d => !/^M0 0h512v512H0z$/i.test(d));
  linhas.push(`  '${nome}': '${ds.map(absoluto).join('')}',`);
}
const bloco = '// <ICONES>\nconst ICONES = {\n' + linhas.join('\n') + '\n};\n// </ICONES>';
src = src.replace(/\/\/ <ICONES>[\s\S]*?\/\/ <\/ICONES>/, bloco);
fs.writeFileSync(ARTE, src);
console.log('ícones:', linhas.length, 'faltando:', faltando.join(', ') || 'nenhum');
