// Você joga o dado: segura para chacoalhar e solta para rolar. O número continua sorteado pelas regras, a sorte é a mesma
const Dado = (() => {
  const TIPOS = ['fugir', 'roubar', 'serenata', 'fugaUsa'], ESPERA = 10000;
  let pend = null, seg = null, giro = { x: 20, y: 30, vx: 40, vy: 60 }, quadro = 0, antes = 0, tAuto = 0, tFim = 0, tSom = 0;
  const manual = () => localStorage.getItem('masmorrada.dado') !== 'auto';
  const menu = () => `<h4>Jogar o dado</h4><div class="cfgVel cfgDado">${[['mao', 'Eu mesmo'], ['auto', 'Sozinho']].map(([k, r]) => `<button class="${(k === 'mao') === manual() ? 'pri' : ''}" onclick="Dado.mudar('${k}');telaMenu()">${r}</button>`).join('')}</div>`;
  const mudar = k => localStorage.setItem('masmorrada.dado', k);
  // só interessa a jogada que vai mesmo rolar um dado: testa numa cópia
  function rola(a) { const S = JSON.parse(JSON.stringify(E)), n = S.dado && S.dado.n; try { return !R.aplicar(S, { ...a }, horaJogo()) && !!S.dado && S.dado.n !== n && S.dado.j === a.j; } catch (e) { return false; } }
  // devolve true quando a jogada fica esperando a mão do jogador
  function pegar(a) {
    largar(); if (!TIPOS.includes(a.t) || !manual() || Aula.on || !rola(a)) return false;
    const el = $('dado'), p = E.jog[a.j]; clearTimeout(mostrarDado.t); clearTimeout(mostrarDado.f);
    pend = { a }; montarCubo($('cubo')); el.style.translate = '';
    el.className = 'on mao' + Apoio.dado(p); $('dtxt').innerHTML = `<b>Segure para chacoalhar</b><span>e solte para rolar</span><button onclick="Dado.largar()">Cancelar</button>`;
    giro = { x: -24, y: 32, vx: 0, vy: 26 }; gira(); tAuto = setTimeout(soltar, ESPERA); return true;
  }
  let tVale = 0;
  function gira() {
    cancelAnimationFrame(quadro); antes = performance.now(); const c = $('cubo'), el = $('dado'); c.style.transition = 'none';
    quadro = requestAnimationFrame(function passo(t) {
      if (!el.classList.contains('mao')) return;
      const d = Math.min(50, t - antes) / 1000; antes = t;
      giro.x += giro.vx * d; giro.y += giro.vy * d; c.style.transform = `rotateX(${giro.x}deg) rotateY(${giro.y}deg)`;
      quadro = requestAnimationFrame(passo);
    });
    // a luta mudou e a jogada não vale mais: guarda o dado
    clearInterval(tVale); tVale = setInterval(() => { if (!pend) clearInterval(tVale); else if (validar(pend.a)) largar(); }, 700);
  }
  function segurar(x, y) {
    if (!pend || seg) return; clearTimeout(tAuto); tAuto = setTimeout(soltar, ESPERA);
    seg = { x, y }; $('dado').classList.add('firme'); giro.vx = 620; giro.vy = 840; chacoalha();
    tSom = setInterval(chacoalha, 260);
  }
  function chacoalha() { som('dado'); vibrar(18); }
  function mover(x, y) { if (!seg) return; const lim = (v, m) => Math.max(-m, Math.min(m, v)), f = Movel.on ? 90 : 170; $('dado').style.translate = `${lim(x - seg.x, f)}px ${lim(y - seg.y, f)}px`; }
  function soltar() {
    if (!pend) return; const a = pend.a; pend = null; seg = null; clearTimeout(tAuto); clearInterval(tSom);
    const el = $('dado'); el.classList.remove('firme'); el.classList.add('voou'); el.style.translate = ''; $('dtxt').textContent = 'Rolando…'; giro.vx = 760; giro.vy = 980;
    // se o resultado não vier (internet, jogada que deixou de valer), o dado some sozinho
    clearTimeout(tFim); tFim = setTimeout(some, 5000); executar(a, true);
  }
  function some() { const el = $('dado'); if (!el.classList.contains('mao')) return; el.classList.remove('on'); setTimeout(() => { if (!pend && !el.classList.contains('on')) { el.className = ''; cancelAnimationFrame(quadro); } }, 320); }
  function largar() { if (!pend) return; pend = null; seg = null; clearTimeout(tAuto); clearInterval(tSom); $('dado').style.translate = ''; some(); }
  // o dado de verdade assumiu: nada mais a esconder
  const chegou = () => { clearTimeout(tFim); clearTimeout(tAuto); clearInterval(tSom); cancelAnimationFrame(quadro); pend = null; seg = null; $('dado').style.translate = ''; };
  if (typeof document !== 'undefined') {
    const d = document.getElementById('dado');
    d.addEventListener('pointerdown', e => { if (!pend || e.target.closest('button')) return; e.preventDefault(); try { d.setPointerCapture(e.pointerId); } catch (x) { /* toque já acabou */ } segurar(e.clientX, e.clientY); });
    addEventListener('pointermove', e => mover(e.clientX, e.clientY));
    addEventListener('pointerup', () => seg && soltar()); addEventListener('pointercancel', () => seg && soltar());
    d.addEventListener('contextmenu', e => pend && e.preventDefault());
    addEventListener('keydown', e => { if (!pend || /INPUT|TEXTAREA/.test((e.target || {}).tagName)) return; if (e.key === ' ') { e.preventDefault(); if (!e.repeat) segurar(0, 0); } else if (e.key === 'Escape') largar(); });
    addEventListener('keyup', e => { if (e.key === ' ' && seg) { e.preventDefault(); soltar(); } });
  }
  return { pegar, largar, chegou, menu, mudar, get esperando() { return !!pend; } };
})();
