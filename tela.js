// Computador: em tela grande o jogo fica no tamanho natural; em tela menor que o desenho, tudo é reduzido junto, sem mudar a arrumação.
// A página de fora só segura um quadro (iframe) com o jogo; ?solto=1 abre sem isso (testes).
(function (G) {
'use strict';
const ALT = 900, LARG = 1400, MENOR = .62, q = new URLSearchParams(location.search);
const dentro = G.self !== G.top && q.has('dentro');
// janela de fora: é dela a tela cheia, a instalação e o endereço
const fora = dentro ? G.parent : G;
function endereco(busca) {
  fora.history.replaceState(null, '', location.pathname + busca);
  if (dentro) history.replaceState(null, '', location.pathname + (busca ? busca + '&' : '?') + 'dentro=1');
}
G.Tela = { dentro, fora, endereco };
if (G.self !== G.top || q.has('solto') || Celular.celular) return;

// daqui para baixo é só a página de fora
const D = document; q.set('dentro', '1');
// o resto da página cai dentro de um <template> e não roda aqui
D.write(`<title>Masmorrada</title><link rel="manifest" href="app.webmanifest"><link rel="icon" type="image/png" href="img/app/icone-192.png"><meta name="theme-color" content="#140d08"><style>html,body{margin:0;height:100%;overflow:hidden;background:#0b0705}iframe{position:absolute;left:0;top:0;border:0;transform-origin:0 0}</style></head><body><iframe id="jogo" title="Masmorrada" allow="autoplay; fullscreen; clipboard-write; screen-wake-lock"></iframe><template>`);
const f = D.getElementById('jogo');
function medir() {
  const L = innerWidth, A = innerHeight; if (!L || !A) return;
  // janela bem estreita usa o desenho próprio dela, sem reduzir
  const e = L < 760 ? 1 : Math.max(MENOR, Math.min(1, A / ALT, L / LARG));
  Object.assign(f.style, { width: Math.ceil(L / e) + 'px', height: Math.ceil(A / e) + 'px', transform: e === 1 ? 'none' : `scale(${e})` });
}
medir(); addEventListener('resize', medir);
const focar = () => { try { f.contentWindow.focus(); } catch (e) { /* ainda abrindo */ } };
f.addEventListener('load', focar); addEventListener('focus', () => setTimeout(focar, 0));
f.src = location.pathname + '?' + q;
})(window);
