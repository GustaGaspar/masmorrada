// Celular: tela em pé com largura fixa de desenho, tela cheia, instalar como aplicativo e tela sempre acesa. Carrega no <head>, antes de tudo.
(function (G) {
'use strict';
const D = document, H = D.documentElement, mq = q => matchMedia(q).matches;
// no computador o jogo roda num quadro: tela cheia e instalação são da janela de fora
const F = G.self !== G.top && /[?&]dentro=1/.test(location.search) ? G.parent : G, FD = F.document, mqF = q => F.matchMedia(q).matches;
const toque = mq('(pointer:coarse)'), curto = Math.min(screen.width, screen.height);
// ?cel=1 mostra a tela de celular em qualquer aparelho (para conferir no computador, numa janela de 400 de largura)
const celular = /[?&]cel=1/.test(location.search) || toque && curto <= 600;
const instalado = () => mqF('(display-mode:standalone)') || mqF('(display-mode:fullscreen)') && !FD.fullscreenElement || navigator.standalone === true;
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || /Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1;
G.LEVE = celular; // imagens menores e menos efeitos
if (celular) H.classList.add('leve', 'cel');

// em pé: a página é desenhada com 400 de largura e o navegador ajusta ao tamanho real, então cabe igual em todo aparelho
const LARG = 400, meta = D.querySelector('meta[name=viewport]'); let agora = '';
function deitado() {
  const o = screen.orientation && screen.orientation.type;
  if (o) return o.startsWith('landscape');
  if (typeof G.orientation === 'number') return Math.abs(G.orientation) === 90;
  return mq('(orientation:landscape)');
}
function ajustar() {
  if (!celular || !meta) return;
  const d = toque && deitado();
  H.classList.toggle('virar', d);
  const c = d ? 'width=device-width,initial-scale=1,viewport-fit=cover' : `width=${LARG},viewport-fit=cover,user-scalable=no`;
  if (c !== agora) { agora = c; meta.content = c; }
}
ajustar();
// instalado como aplicativo: trava em pé (no navegador comum isso não é permitido e o aviso de virar resolve)
if (celular && toque && instalado() && screen.orientation && screen.orientation.lock) screen.orientation.lock('portrait').catch(() => {});
const depois = () => { clearTimeout(depois.t); depois.t = setTimeout(ajustar, 80); };
addEventListener('resize', depois); addEventListener('orientationchange', depois);
if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener('change', depois);

// tela cheia, com o celular travado em pé
const podeCheia = () => !!(H.requestFullscreen || H.webkitRequestFullscreen) && FD.fullscreenEnabled !== false && !instalado();
async function telaCheia() {
  try {
    const R = FD.documentElement;
    if (FD.fullscreenElement) { await FD.exitFullscreen(); return; }
    await (R.requestFullscreen ? R.requestFullscreen({ navigationUI: 'hide' }) : R.webkitRequestFullscreen());
    if (celular && screen.orientation && screen.orientation.lock) await screen.orientation.lock('portrait');
  } catch (e) { /* o navegador não deixou */ }
}
FD.addEventListener('fullscreenchange', () => D.querySelectorAll('[data-cheia]').forEach(b => { b.textContent = rotCheia(); }));
const rotCheia = () => FD.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia';

// instalar
let convite = F.convite || null;
const mostraInstalar = () => { const v = !instalado() && (celular || !!convite); D.querySelectorAll('[data-instalar]').forEach(b => { b.hidden = !v; }); return v; };
F.addEventListener('beforeinstallprompt', e => { e.preventDefault(); F.convite = convite = e; mostraInstalar(); });
F.addEventListener('appinstalled', () => { F.convite = convite = null; mostraInstalar(); if (G.aviso) aviso('Jogo instalado! Abra pelo ícone.'); });
async function instalar() {
  if (convite) { const c = convite; F.convite = convite = null; c.prompt(); await c.userChoice.catch(() => {}); mostraInstalar(); return; }
  const passos = ios ? ['Abra esta página no <b>Safari</b>.', 'Toque em <b>Compartilhar</b> (o quadrado com a seta para cima).', 'Escolha <b>Adicionar à Tela de Início</b> e confirme.']
    : ['Abra esta página no <b>Chrome</b>.', 'Toque no menu <b>⋮</b>, no canto de cima.', 'Escolha <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.'];
  if (G.guardarPerfil && D.getElementById('nNome')) guardarPerfil();
  abrir(`<h3>Instalar o jogo</h3><ol class="passos">${passos.map(p => `<li>${p}</li>`).join('')}</ol><p class="sub">Depois é só abrir pelo ícone: o jogo ocupa a tela toda, sem a barra do navegador.</p><div class="op"><button class="pri" onclick="voltarDoMenu()">Entendi</button></div>`);
}
const botoes = () => `<button data-instalar ${mostraInstalar() ? '' : 'hidden'} onclick="Celular.instalar()">Instalar o jogo</button>${podeCheia() ? `<button data-cheia onclick="Celular.telaCheia()">${rotCheia()}</button>` : ''}`;

// a tela não apaga durante a partida
let trava = null;
async function acordado() {
  if (!toque || !navigator.wakeLock || D.hidden || trava || !D.body.classList.contains('jogando')) return;
  try { trava = await navigator.wakeLock.request('screen'); trava.addEventListener('release', () => { trava = null; }); } catch (e) { trava = null; }
}
addEventListener('pointerup', acordado); D.addEventListener('visibilitychange', acordado);

if ('serviceWorker' in navigator && location.protocol !== 'file:') addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
G.Celular = { celular, instalar, telaCheia, botoes, dica: () => '', instalado };
})(window);
