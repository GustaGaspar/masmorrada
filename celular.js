// Celular: tela deitada, tela cheia, instalar como aplicativo e tela sempre acesa. Carrega no <head>, antes de tudo.
(function (G) {
'use strict';
const D = document, H = D.documentElement, mq = q => matchMedia(q).matches;
const toque = mq('(pointer:coarse)'), curto = Math.min(screen.width, screen.height);
const celular = toque && curto <= 600, instalado = () => mq('(display-mode:standalone)') || mq('(display-mode:fullscreen)') && !D.fullscreenElement || navigator.standalone === true;
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || /Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1;
G.LEVE = celular; // imagens menores e menos efeitos
if (celular) H.classList.add('leve');

// deitado: a página é desenhada com 430 de altura e o navegador ajusta ao tamanho real, então cabe igual em todo aparelho
const ALTO = 430, meta = D.querySelector('meta[name=viewport]'); let agora = '', larguraAtual = 0;
function ajustar() {
  if (!celular || !meta) return;
  const f = D.activeElement; if (f && /INPUT|TEXTAREA/.test(f.tagName) && !/checkbox|range/.test(f.type)) return; // teclado aberto
  const deitado = mq('(orientation:landscape)'), larg = Math.max(screen.width, screen.height), prop = innerWidth / innerHeight;
  H.classList.toggle('deitado', deitado);
  // o ajuste muda um pouco a própria medida: diferença pequena não conta, senão a tela fica crescendo e encolhendo sem parar
  let w = deitado && larg / prop < (larguraAtual ? 545 : 520) ? Math.max(720, Math.round(ALTO * prop / 8) * 8) : 0;
  if (w && larguraAtual && Math.abs(w - larguraAtual) <= 16) w = larguraAtual;
  larguraAtual = w;
  const c = w ? `width=${w},viewport-fit=cover,user-scalable=no` : 'width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover';
  if (c !== agora) { agora = c; meta.content = c; }
}
ajustar();
const depois = () => { clearTimeout(depois.t); depois.t = setTimeout(ajustar, 80); };
addEventListener('resize', depois); addEventListener('orientationchange', depois); addEventListener('focusout', () => setTimeout(ajustar, 350));

// tela cheia, com o celular travado deitado
const podeCheia = () => !!(H.requestFullscreen || H.webkitRequestFullscreen) && D.fullscreenEnabled !== false && !instalado();
async function telaCheia() {
  try {
    if (D.fullscreenElement) { await D.exitFullscreen(); return; }
    await (H.requestFullscreen ? H.requestFullscreen({ navigationUI: 'hide' }) : H.webkitRequestFullscreen());
    if (celular && screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape');
  } catch (e) { /* o navegador não deixou */ }
}
D.addEventListener('fullscreenchange', () => D.querySelectorAll('[data-cheia]').forEach(b => { b.textContent = rotCheia(); }));
const rotCheia = () => D.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia';

// instalar
let convite = null;
const mostraInstalar = () => { const v = !instalado() && (celular || !!convite); D.querySelectorAll('[data-instalar]').forEach(b => { b.hidden = !v; }); return v; };
addEventListener('beforeinstallprompt', e => { e.preventDefault(); convite = e; mostraInstalar(); });
addEventListener('appinstalled', () => { convite = null; mostraInstalar(); if (G.aviso) aviso('Jogo instalado! Abra pelo ícone.'); });
async function instalar() {
  if (convite) { const c = convite; convite = null; c.prompt(); await c.userChoice.catch(() => {}); mostraInstalar(); return; }
  const passos = ios ? ['Abra esta página no <b>Safari</b>.', 'Toque em <b>Compartilhar</b> (o quadrado com a seta para cima).', 'Escolha <b>Adicionar à Tela de Início</b> e confirme.']
    : ['Abra esta página no <b>Chrome</b>.', 'Toque no menu <b>⋮</b>, no canto de cima.', 'Escolha <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.'];
  if (G.guardarPerfil && D.getElementById('nNome')) guardarPerfil();
  abrir(`<h3>Instalar o jogo</h3><ol class="passos">${passos.map(p => `<li>${p}</li>`).join('')}</ol><p class="sub">Depois é só abrir pelo ícone: o jogo ocupa a tela toda, sem a barra do navegador.</p><div class="op"><button class="pri" onclick="voltarDoMenu()">Entendi</button></div>`);
}
const botoes = () => `<button data-instalar ${mostraInstalar() ? '' : 'hidden'} onclick="Celular.instalar()">Instalar o jogo</button>${podeCheia() ? `<button data-cheia onclick="Celular.telaCheia()">${rotCheia()}</button>` : ''}`;
const dica = () => celular ? '<p class="sub vire">Vire o celular de lado para ver a mesa maior.</p>' : '';

// a tela não apaga durante a partida
let trava = null;
async function acordado() {
  if (!toque || !navigator.wakeLock || D.hidden || trava || !D.body.classList.contains('jogando')) return;
  try { trava = await navigator.wakeLock.request('screen'); trava.addEventListener('release', () => { trava = null; }); } catch (e) { trava = null; }
}
addEventListener('pointerup', acordado); D.addEventListener('visibilitychange', acordado);

if ('serviceWorker' in navigator && location.protocol !== 'file:') addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
G.Celular = { celular, instalar, telaCheia, botoes, dica, instalado };
})(window);
