// Apoiadores: cada valor doado libera brindes (selo, nome, dado, moldura e auras). Só enfeite; quem apoiou fica anotado no banco (masmorradaApoio)
(function (G) {
'use strict';
// a partir de quantos reais (somando as doações) vem cada brinde; a lista é a mesma do servidor/pix.js
const BRINDES = [[1, 'selo', 'Selo de apoiador'], [5, 'nome', 'Nome dourado'], [10, 'chama', 'Aura Fogo Vivo'], [15, 'dado', 'Dado de ouro'], [20, 'negra', 'Aura Fogo Negro'], [25, 'alma', 'Aura Fogo Fantasma'], [30, 'arcano', 'Aura Círculo Arcano'], [35, 'moldura', 'Moldura de ouro'], [40, 'trovao', 'Aura Anel do Trovão'], [50, 'prisma', 'Aura Prisma e nome arco-íris']];
const MAX = 50, AURAS = { chama: ['🔥', 'Fogo Vivo', 10], negra: ['🖤', 'Fogo Negro', 20], alma: ['👻', 'Fogo Fantasma', 25], arcano: ['🔮', 'Círculo Arcano', 30], trovao: ['⚡', 'Anel do Trovão', 40], prisma: ['🌈', 'Prisma', 50] };
const DONO = 'nKQp8Hh0AThsFzpDE86p32W2xUG2';
const niv = { [DONO]: MAX }, pedindo = new Set();
const guarda = (k, v) => { try { v ? localStorage.setItem('masmorrada.' + k, v) : localStorage.removeItem('masmorrada.' + k); } catch (e) { } };
const meuNivel = () => eu ? niv[eu.uid] || 0 : +localStorage.getItem('masmorrada.apoio') || 0;
// nível = o maior degrau de brinde alcançado, em reais (0 = nada); online quem diz é o banco, não a partida
function nivel(p) {
  if (!p) return 0; if (p.previa) return MAX; if (p.uid) return niv[p.uid] || 0;
  return !p.bot && E && !ON ? meuNivel() : 0; // contra os bots, a única pessoa sou eu
}
// a da platina é de quem fez todas as conquistas; as outras, de quem apoiou
const fundo = p => p && (p.visual === 'platina' || AURAS[p.visual] && nivel(p) >= AURAS[p.visual][2]) ? `<i class="apo apo-${p.visual}" data-k="apo-${p.visual}" data-aura="${p.visual}" data-vivo><u></u><s></s><canvas></canvas></i>` : '';
const cl = p => { const n = nivel(p); return n >= 50 ? 'nAp nArc' : n >= 5 ? 'nAp' : ''; };
const moldura = p => nivel(p) >= 35 ? '<i class="molAp" data-k="molAp"></i>' : '';
const dado = p => nivel(p) >= 15 ? ' dOuro' : '';
const selo = p => nivel(p) ? '<i class="selAp" title="Apoiador do Masmorrada"></i>' : '';
// põe cada aura atrás do seu herói, no tamanho dele
function por() {
  document.querySelectorAll('.apo').forEach(el => {
    const f = el.nextElementSibling, pai = el.offsetParent; if (!f || !pai) return;
    const h = f.offsetHeight; if (!h) return;
    const r = f.getBoundingClientRect(), q = pai.getBoundingClientRect(), z = q.width / pai.offsetWidth || 1, a = r.height / z * 1.25, l = a * 250 / 300;
    el.style.cssText = `width:${l.toFixed(1)}px;height:${a.toFixed(1)}px;left:${((r.left + r.width / 2 - q.left) / z - pai.clientLeft - l / 2).toFixed(1)}px;top:${((r.bottom - q.top) / z - pai.clientTop - a * .985).toFixed(1)}px`;
    // a aura não passa da borda do quadro onde o herói está
    const Q = el.closest('.boneco,.op-j,.conq,.apC,.perfilJ,#caixa');
    if (Q) { const b = Q.getBoundingClientRect(), e = el.getBoundingClientRect(), m = 2 * z, c = v => Math.max(0, v / z).toFixed(1) + 'px'; el.style.clipPath = `inset(${c(b.top + m - e.top)} ${c(e.right - b.right + m)} ${c(e.bottom - b.bottom + m)} ${c(b.left + m - e.left)} round 8px)`; }
    el.classList.toggle('gr', a * (devicePixelRatio || 1) > 340 && (!Movel.on || !!el.closest('.skinG'))); el.classList.add('on');
  });
  if (!rodando && document.querySelector('.apo')) { rodando = true; requestAnimationFrame(anda); }
}
// ===== Animação: um desenho pequeno por aura, com os quadros guardados uma vez só (bem mais leve que mover a tira inteira) =====
const N = 32, fitas = {}, CALMA = matchMedia('(prefers-reduced-motion:reduce)');
let rodando = false, passo = 50, ult = 0, antesT = 0, soma = 0, qtd = 0, lentos = 0, volta = 0;
async function abrirFita(k) {
  const f = fitas[k] = { Q: null, uso: performance.now() };
  try {
    const im = await createImageBitmap(await (await fetch('img/apoio/' + k + '.webp')).blob()), w = im.width / N, h = im.height, op = window.LEVE && h > 400 ? { resizeWidth: 360, resizeHeight: 432 } : undefined, Q = [];
    for (let i = 0; i < N; i++) { Q.push(op ? await createImageBitmap(im, Math.round(i * w), 0, Math.round(w), h, op) : await createImageBitmap(im, Math.round(i * w), 0, Math.round(w), h)); if (window.LEVE && i % 4 === 3) await new Promise(r => setTimeout(r)); }
    im.close(); f.Q = Q; f.uso = performance.now();
  } catch (e) { setTimeout(() => { delete fitas[k]; }, 15000); }
}
function anda(t) {
  const L = document.getElementsByClassName('apo'); if (!L.length) { rodando = false; antesT = 0; limparFitas(t, 0); return; }
  requestAnimationFrame(anda); if (document.hidden) { antesT = 0; return; }
  // celular sofrendo: primeiro metade dos quadros, depois a aura fica parada
  if (window.LEVE && passo < 1e9) { const d = t - antesT; if (antesT && d < 400) { soma += d; qtd++; } if (qtd >= 90) { lentos = soma / qtd > 40 ? lentos + 1 : 0; soma = qtd = 0; if (lentos >= 2) { lentos = 0; passo = passo < 100 ? 100 : 1e9; if (passo > 100) document.documentElement.classList.add('auraParada'); } } antesT = t; }
  if (t - ult < 46) return; ult = t; volta++;
  const parada = CALMA.matches || passo > 100, q = parada ? 8 : Math.floor(t / passo) * (passo / 50) % N;
  for (const el of L) {
    if (!el.classList.contains('on')) continue;
    if (el._v == null || volta % 8 === 0) { const r = el.getBoundingClientRect(); el._v = r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; } if (!el._v) continue;
    const k = el.dataset.aura === 'platina' ? 'prata' : el.dataset.aura; let c = k + (el.classList.contains('gr') ? '-g' : ''); if (!fitas[c]) abrirFita(c); if (!fitas[c].Q && c !== k && fitas[k] && fitas[k].Q) c = k;
    const f = fitas[c]; if (!f.Q) continue; f.uso = t; const b = f.Q[q], v = el.lastElementChild, x = v.getContext('2d'); if (el._q === c + q) continue; el._q = c + q;
    if (v.width !== b.width) { v.width = b.width; v.height = b.height; } else x.clearRect(0, 0, v.width, v.height); x.drawImage(b, 0, 0);
  }
  if (volta % 100 === 0) limparFitas(t, window.LEVE ? 8000 : 40000);
}
function limparFitas(t, mais) { for (const k in fitas) if (fitas[k].Q && t - fitas[k].uso > (mais || 8000)) { fitas[k].Q.forEach(b => b.close()); delete fitas[k]; } }
// junta os pedidos e acerta antes de a tela aparecer
let vez = false; const logo = () => { if (!vez) { vez = true; queueMicrotask(() => { vez = false; por(); }); } };
addEventListener('resize', por); document.addEventListener('load', e => { if (e.target.classList && e.target.classList.contains('fig')) por(); }, true);
// pergunta ao banco quem da mesa é apoiador
function olhar(uids) {
  if (!db) return;
  uids.filter(u => u && niv[u] == null && !pedindo.has(u)).forEach(u => {
    pedindo.add(u);
    db.ref('masmorradaApoio/apoiadores/' + u + '/nivel').once('value').then(s => { niv[u] = s.val() || 0; if (niv[u]) mudou(); }).catch(() => { setTimeout(() => pedindo.delete(u), 60000); });
  });
}
function mudou() { if (E) { ultimoTxtFila = ''; desenhar(); } else if ($('lobby')) desenharSala(); }
const novos = (de, ate) => BRINDES.filter(b => b[0] > de && b[0] <= ate).map(b => b[2]).join(', ');
// a minha conta: quando o apoio é liberado, chega na hora
let ouvindo = null;
function conta() {
  if (!eu || ouvindo === eu.uid) return; ouvindo = eu.uid; let antes = +localStorage.getItem('masmorrada.apoio') || 0;
  db.ref('masmorradaApoio/apoiadores/' + eu.uid + '/nivel').on('value', s => {
    const v = eu.uid === DONO ? MAX : s.val() || 0; niv[eu.uid] = v; guarda('apoio', v || '');
    const pagando = $('telaPix') || $('telaOk'); // a tela do Pix já agradece
    if (v > antes && !pagando) { anunciar('❤️ Valeu pelo apoio!', 'Liberou: ' + novos(antes, v) + '.' + (v >= 10 ? ' As auras você escolhe em Conquistas.' : ''), 'bom'); }
    antes = v; mudou(); if ($('telaAp') && !pagando) Apoio.abrir();
  }, () => { ouvindo = null; });
}
// o botão só aparece com o servidor do Pix ligado (o dono sempre vê)
let conf = null; try { conf = JSON.parse(localStorage.getItem('masmorrada.apoioCfg') || 'null'); } catch (e) { }
const aberto = () => !!(conf && Math.abs(Date.now() - conf.vivo) < 864e5);
const mostra = () => aberto() || R.ehDev({ nome: localStorage.getItem('masmorrada.nome') || '' });
const botao = (cls, rot) => `<button data-apoiar class="${cls}" ${mostra() ? '' : 'hidden'} onclick="guardarPerfil();Apoio.abrir()" title="Apoiar o jogo">${rot}</button>`;
const lerCfg = () => fetch(BANCO + '/masmorradaApoio/config.json').then(r => r.ok ? r.json() : null).then(c => { conf = c; guarda('apoioCfg', c ? JSON.stringify(c) : ''); document.querySelectorAll('[data-apoiar]').forEach(b => { b.hidden = !mostra(); }); return c; });
addEventListener('load', () => setTimeout(() => {
  lerCfg().catch(() => { });
  if (localStorage.getItem('masmorrada.apoioPed')) conectar().catch(() => { }); // doou antes: vê se já foi liberado
}, 1500));
// a tela de apoio e o painel só carregam quando alguém abre
let carga = null;
const abrirTela = () => (carga = carga || carregar('apoiar.js?v=4')).then(() => Apoiar.tela(), () => { carga = null; aviso('Sem internet para abrir o apoio.'); });
// de vez em quando, no fim da partida, pergunta se a pessoa está gostando
const DIA = 864e5; let ask = '';
function contaPartida() {
  ask = ''; if (Aula.on) return;
  let o = {}; try { o = JSON.parse(localStorage.getItem('masmorrada.opiniao')) || {}; } catch (e) { }
  if (Date.now() - (o.t || 0) < 12e4) return; // recarregou a mesma partida
  o.n = (o.n || 0) + 1; o.t = Date.now();
  if (aberto() && !meuNivel() && o.n >= (o.prox || 2) && Date.now() >= (o.dia || 0)) { ask = 'gosta'; o.prox = o.n + 5; o.dia = Date.now() + 3 * DIA; }
  guarda('opiniao', JSON.stringify(o));
}
function responde(r) {
  ask = r; const o = JSON.parse(localStorage.getItem('masmorrada.opiniao') || '{}');
  if (r !== 'sim') { o.prox = o.n + 15; o.dia = Date.now() + 14 * DIA; guarda('opiniao', JSON.stringify(o)); }
  const e = $('opin'); if (e) e.outerHTML = ic(opiniao());
}
const PEDE = {
  sim: ['Que bom!', 'O jogo é de graça. Se quiser, ajude com qualquer valor a partir de R$ 1 e ganhe brindes.'],
  nao: ['Valeu pela sinceridade!', 'O jogo ainda está melhorando. Se quiser ajudar nisso, doe qualquer valor a partir de R$ 1 e ganhe brindes.'],
};
const opiniao = () => !ask ? '' : `<div id="opin" class="opin ${ask}">${ask === 'gosta' ? '<b>Está gostando do jogo?</b><div><button onclick="Apoio.responde(\'sim\')">👍 Estou</button><button onclick="Apoio.responde(\'nao\')">👎 Ainda não</button></div>'
  : PEDE[ask] ? `<b>${PEDE[ask][0]}</b><small>${PEDE[ask][1]}</small><div><button class="pri" onclick="Apoio.abrir()">❤️ Ajudar doando</button><button onclick="Apoio.responde('depois')">Agora não</button></div>`
  : '<b>Sem problema. Bom jogo!</b>'}</div>`;
G.Apoio = { contaPartida, responde, opiniao, AURAS, BRINDES, MAX, DONO, moldura, dado, novos, fitas, niv, nivel, meuNivel, fundo, cl, selo, por, logo, olhar, conta, botao, lerCfg, guarda, abrir: abrirTela, get conf() { return conf; } };
})(window);
