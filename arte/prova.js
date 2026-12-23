// Tira uma foto da página de prova para conferir os desenhos.
// Uso: node arte/prova.js <arquivos de desenhos/, sem .js, separados por vírgula> [filtro regex] [largura da ilustração]
// Ex.: node arte/prova.js monstros1            -> <pasta>/prova_monstros1.png
//      node arte/prova.js monstros1 "Rato|Ogro" 460   -> só esses, maiores
const path = require('path'), fs = require('fs');
// PLAYWRIGHT: caminho do pacote playwright; PROVA_DIR: pasta de saída (padrão: pasta temporária)
const PW = process.env.PLAYWRIGHT || 'playwright';
const SAIDA = process.env.PROVA_DIR || require('os').tmpdir();
(async () => {
  const [arq, filtro, larg] = process.argv.slice(2);
  if (!arq) { console.log('faltou o nome do arquivo'); process.exit(1); }
  const { chromium } = require(PW);
  const b = await chromium.launch({ headless: true });
  try {
    const pg = await b.newPage({ viewport: { width: 1500, height: 900 } });
    const erros = []; pg.on('pageerror', e => erros.push(e.message)); pg.on('console', m => { if (m.type() === 'error') erros.push(m.text()); });
    const url = 'file:///' + path.resolve(__dirname, 'prova.html').replace(/\\/g, '/') + '?arq=' + encodeURIComponent(arq) + (filtro ? '&f=' + encodeURIComponent(filtro) : '') + (larg ? '&t=' + larg : '');
    await pg.goto(url); await pg.waitForFunction(() => window.PROVA && PROVA.pronto, null, { timeout: 20000 }); await pg.waitForTimeout(300);
    const P = await pg.evaluate(() => PROVA);
    const nome = 'prova_' + arq.replace(/[^a-z0-9]+/gi, '_') + (filtro ? '_f' : '') + '.png', f = path.join(SAIDA, nome);
    await pg.screenshot({ path: f, fullPage: true });
    console.log('desenhos: ' + P.nomes.length + ' -> ' + f);
    if (P.fora.length) console.log('NOME ERRADO (não existe no baralho): ' + P.fora.join(', '));
    const todos = [...new Set([...erros, ...P.erros])]; if (todos.length) console.log('ERROS:\n' + todos.join('\n'));
  } finally { await b.close(); }
})();
