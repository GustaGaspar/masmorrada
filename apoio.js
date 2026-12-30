// Apoiadores: selo, nome dourado e auras animadas. Só enfeite; quem apoiou fica anotado no banco (masmorradaApoio)
(function (G) {
'use strict';
const AURAS = { chama: ['🔥', 'Fogo Vivo'], negra: ['🖤', 'Fogo Negro'], arcano: ['🔮', 'Círculo Arcano'], trovao: ['⚡', 'Anel do Trovão'] };
const DONO = 'nKQp8Hh0AThsFzpDE86p32W2xUG2';
const niv = { [DONO]: 2 }, pedindo = new Set();
const guarda = (k, v) => { try { v ? localStorage.setItem('masmorrada.' + k, v) : localStorage.removeItem('masmorrada.' + k); } catch (e) { } };
const meuNivel = () => eu ? niv[eu.uid] || 0 : +localStorage.getItem('masmorrada.apoio') || 0;
// 0 = nada, 1 = selo, 2 = selo e auras; online quem diz é o banco, não a partida
function nivel(p) {
  if (!p) return 0; if (p.previa) return 2; if (p.uid) return niv[p.uid] || 0;
  return !p.bot && E && !ON ? meuNivel() : 0; // contra os bots, a única pessoa sou eu
}
// a da platina é de quem fez todas as conquistas; as outras, de quem apoiou
const fundo = p => p && (p.visual === 'platina' || AURAS[p.visual] && nivel(p) > 1) ? `<i class="apo apo-${p.visual}" data-k="apo-${p.visual}" data-vivo><u></u><s></s><b></b></i>` : '';
const cl = p => nivel(p) ? 'nAp' : '';
const selo = p => nivel(p) ? '<i class="selAp" title="Apoiador do Masmorrada"></i>' : '';
// põe cada aura atrás do seu herói, no tamanho dele
function por() {
  document.querySelectorAll('.apo').forEach(el => {
    const f = el.nextElementSibling, pai = el.offsetParent; if (!f || !pai) return;
    const h = f.offsetHeight; if (!h) return;
    const r = f.getBoundingClientRect(), q = pai.getBoundingClientRect(), z = q.width / pai.offsetWidth || 1, a = r.height / z * 1.25, l = a * 250 / 300;
    el.style.cssText = `width:${l.toFixed(1)}px;height:${a.toFixed(1)}px;left:${((r.left + r.width / 2 - q.left) / z - pai.clientLeft - l / 2).toFixed(1)}px;top:${((r.bottom - q.top) / z - pai.clientTop - a * .985).toFixed(1)}px`;
    el.classList.toggle('gr', a * (devicePixelRatio || 1) > 340 && (!Movel.on || !!el.closest('.skinG'))); el.classList.add('on');
  });
}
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
// a minha conta: quando o apoio é liberado, chega na hora
let ouvindo = null;
function conta() {
  if (!eu || ouvindo === eu.uid) return; ouvindo = eu.uid; let antes = +localStorage.getItem('masmorrada.apoio') || 0;
  db.ref('masmorradaApoio/apoiadores/' + eu.uid + '/nivel').on('value', s => {
    const v = eu.uid === DONO ? 2 : s.val() || 0; niv[eu.uid] = v; guarda('apoio', v || '');
    const pagando = $('telaPix') || $('telaOk'); // a tela do Pix já agradece
    if (v > antes && !pagando) { anunciar('❤️ Valeu pelo apoio!', v > 1 ? 'Liberou o selo e as 4 auras. Escolha a sua em Conquistas, na tela inicial.' : 'Liberou o selo e o nome dourado.', 'bom'); }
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
const abrirTela = () => (carga = carga || carregar('apoiar.js?v=2')).then(() => Apoiar.tela(), () => { carga = null; aviso('Sem internet para abrir o apoio.'); });
G.Apoio = { AURAS, DONO, niv, nivel, meuNivel, fundo, cl, selo, por, logo, olhar, conta, botao, lerCfg, guarda, abrir: abrirTela, get conf() { return conf; } };
})(window);
