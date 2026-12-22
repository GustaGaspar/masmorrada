// Sons do jogo: arquivos CC0 em sons/ (ver sons/LICENCAS.txt), com bipes sintéticos de reserva
const Som = (() => {
  const PASTA = 'sons/';
  // nome lógico -> variações (arquivos .ogg)
  const LISTA = {
    carta: ['carta1', 'carta2', 'carta3', 'carta4'],
    embaralhar: ['embaralhar1', 'embaralhar2'],
    porta: ['porta1', 'porta2'], rangido: ['rangido1', 'rangido2'],
    monstro: ['monstro1', 'monstro2', 'monstro3', 'monstro4'],
    lamina: ['lamina1', 'lamina2'], golpe: ['golpe1', 'golpe2', 'golpe3'],
    dado: ['dado1', 'dado2', 'dado3'],
    moedas: ['moedas1', 'moedas2'], trinco: ['trinco'],
    nivel: ['nivel1', 'nivel2'], vitoria: ['vitoria'],
    ruim: ['ruim1', 'ruim2'], maldicao: ['maldicao1', 'maldicao2'],
    morte: ['morte'], queda: ['queda'], vez: ['vez'],
    clique: ['clique1', 'clique2'], msg: ['msg1', 'msg2'], alerta: ['alerta1', 'alerta2']
  };
  const MUSICAS = ['musica_taverna', 'musica_exploracao'];
  const VOL_MUSICA = .13;

  let ctx = null, saida = null, liberado = false, mudo = false, musicaOff = false;
  try {
    mudo = localStorage.getItem('masmorrada.mudo') === '1';
    musicaOff = localStorage.getItem('masmorrada.musica') === '0';
  } catch (e) { /* sem armazenamento */ }

  const brutos = {}, buffers = {}, ultimo = {}, ultimaVez = {};

  // baixa os arquivos sem travar a página; decodifica quando o áudio for liberado
  function precarregar() {
    if (location.protocol === 'file:') return;
    Object.values(LISTA).flat().forEach(n => {
      brutos[n] = fetch(PASTA + n + '.ogg').then(r => r.ok ? r.arrayBuffer() : null).catch(() => null);
    });
  }
  function decodificar() {
    Object.keys(brutos).forEach(n => brutos[n].then(ab => {
      if (!ab || !ctx) return;
      ctx.decodeAudioData(ab).then(b => { buffers[n] = b; }, () => { /* formato não suportado: fica o sintético */ });
    }));
  }
  (window.requestIdleCallback || (f => setTimeout(f, 200)))(precarregar);

  function liberar() {
    if (liberado) return;
    liberado = true;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      // compressor leve evita estouro quando vários sons tocam juntos
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14; comp.ratio.value = 4;
      saida = ctx.createGain(); saida.gain.value = .9;
      saida.connect(comp); comp.connect(ctx.destination);
      decodificar();
    } catch (e) { ctx = null; }
    tocarMusica();
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, liberar, { once: true, capture: true }));

  function audio() {
    if (mudo || !liberado || !ctx) return null;
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  // toca uma variação aleatória (sem repetir a anterior) com leve mudança de tom
  function tocar(nome, vol = 1, atraso = 0, tom = .06) {
    const a = audio(); if (!a) return true;
    const vars = LISTA[nome].filter(n => buffers[n]);
    if (!vars.length) return false;
    let n = vars[Math.random() * vars.length | 0];
    if (vars.length > 1 && n === ultimo[nome]) n = vars[(vars.indexOf(n) + 1) % vars.length];
    ultimo[nome] = n;
    const s = a.createBufferSource(), g = a.createGain();
    s.buffer = buffers[n];
    s.playbackRate.value = 1 + (Math.random() * 2 - 1) * tom;
    g.gain.value = vol * (.9 + Math.random() * .1);
    s.connect(g); g.connect(saida); s.start(a.currentTime + atraso);
    return true;
  }
  // evita metralhadora do mesmo som quando chegam várias mensagens juntas
  function pode(chave, ms = 90) {
    const t = performance.now();
    if (t - (ultimaVez[chave] || 0) < ms) return false;
    ultimaVez[chave] = t; return true;
  }

  // ---- sintéticos de reserva (file:// ou navegador sem ogg) ----
  function ruido(dur, freq, q, vol, atraso = 0) {
    const a = audio(); if (!a) return;
    const n = a.sampleRate * dur | 0, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(saida); s.start(a.currentTime + atraso);
  }
  function nota(freq, dur, vol, atraso = 0, tipo = 'sine', ate) {
    const a = audio(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + atraso;
    o.type = tipo; o.frequency.setValueAtTime(freq, t); if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(saida); o.start(t); o.stop(t + dur + .05);
  }
  const reserva = {
    carta: () => ruido(.15, 1100, .8, .2),
    embaralhar: () => { for (let i = 0; i < 10; i++) ruido(.05, 1500, .8, .15, i * .05); },
    porta: () => { nota(90, .5, .18, 0, 'sawtooth', 60); ruido(.4, 300, 1, .25); },
    monstro: () => { nota(110, .7, .14, 0, 'sawtooth', 70); nota(147, .7, .08, .05, 'square', 90); },
    golpe: () => { ruido(.12, 800, 1, .4); nota(160, .2, .12, 0, 'square', 60); },
    dado: () => { for (let i = 0; i < 7; i++) ruido(.03, 2400, 3, .2, i * .07); },
    moedas: () => { for (let i = 0; i < 5; i++) nota(2200 + Math.random() * 900, .12, .04, i * .05, 'triangle'); },
    nivel: () => [523, 659, 784].forEach((f, i) => nota(f, .4, .07, i * .08, 'triangle')),
    vitoria: () => [523, 659, 784, 1047, 1319].forEach((f, i) => nota(f, .8, .08, i * .13, 'triangle')),
    ruim: () => [330, 262, 196].forEach((f, i) => nota(f, .5, .07, i * .14, 'triangle')),
    maldicao: () => { nota(220, .9, .08, 0, 'sawtooth', 110); nota(233, .9, .06, 0, 'sawtooth', 116); },
    morte: () => [392, 330, 262, 196].forEach((f, i) => nota(f, .6, .08, i * .2, 'triangle')),
    vez: () => { nota(660, .15, .05); nota(990, .2, .04, .08); },
    clique: () => nota(1200, .04, .03, 0, 'square'),
    msg: () => nota(880, .12, .04, 0, 'sine', 1320),
    alerta: () => { nota(523, .5, .07, 0, 'triangle'); nota(784, .5, .05, .02, 'triangle'); }
  };
  function som(nome, vol, atraso, tom) {
    if (!tocar(nome, vol, atraso, tom) && reserva[nome]) reserva[nome]();
  }

  // ---- música de fundo: alterna as faixas, baixinha, com fade ----
  let faixa = null, idxMusica = Math.random() * MUSICAS.length | 0, fadeT = null, abaixada = 1;
  function volumeAlvo() { return VOL_MUSICA * abaixada; }
  function fade(el, alvo, ms, fim) {
    clearInterval(fadeT);
    const ini = el.volume, passos = Math.max(1, ms / 50 | 0); let i = 0;
    fadeT = setInterval(() => {
      i++; el.volume = Math.max(0, Math.min(1, ini + (alvo - ini) * i / passos));
      if (i >= passos) { clearInterval(fadeT); if (fim) fim(); }
    }, 50);
  }
  function proximaFaixa() {
    if (faixa) { faixa.pause(); faixa.removeAttribute('src'); faixa.load(); }
    idxMusica = (idxMusica + 1) % MUSICAS.length;
    faixa = null; tocarMusica();
  }
  function tocarMusica() {
    if (!liberado || mudo || musicaOff || location.protocol === 'file:' || document.hidden) return;
    if (!faixa) {
      faixa = new Audio(PASTA + MUSICAS[idxMusica] + '.ogg');
      faixa.preload = 'auto'; faixa.volume = 0;
      faixa.addEventListener('ended', proximaFaixa);
      faixa.addEventListener('error', () => { faixa = null; });
    }
    const p = faixa.play(); if (p && p.catch) p.catch(() => { /* bloqueado ou sem suporte */ });
    fade(faixa, volumeAlvo(), 2500);
  }
  function pararMusica(ms = 800) {
    if (!faixa) return;
    const f = faixa; fade(f, 0, ms, () => f.pause());
  }
  // baixa a música enquanto toca um jingle importante
  function abaixar(seg) {
    if (!faixa || faixa.paused) return;
    abaixada = .25; fade(faixa, volumeAlvo(), 200);
    clearTimeout(abaixar.t);
    abaixar.t = setTimeout(() => { abaixada = 1; if (faixa && !faixa.paused) fade(faixa, volumeAlvo(), 1500); }, seg * 1000);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pararMusica(300); else tocarMusica();
  });

  return {
    carta() { if (pode('carta', 70)) som('carta', .7); },
    embaralhar() { if (pode('embaralhar', 400)) som('embaralhar', .6, 0, .03); },
    porta() {
      if (!pode('porta', 300)) return;
      som('porta', .85, 0, .04);
      tocar('rangido', .35, .08, .1);
    },
    monstro() {
      if (!pode('monstro', 300)) return;
      tocar('porta', .6, 0, .04);
      som('monstro', .8, .18, .1);
    },
    golpe() {
      if (!pode('golpe', 150)) return;
      tocar('lamina', .55, 0, .08);
      som('golpe', .9, .09, .08);
    },
    dado() { if (pode('dado', 200)) som('dado', .85, 0, .08); },
    moedas() { if (pode('moedas', 150)) som('moedas', .7, 0, .08); },
    tesouro() {
      if (!pode('tesouro', 300)) return;
      if (tocar('trinco', .6, 0, .05)) tocar('moedas', .7, .14, .06); else reserva.moedas();
    },
    nivel() { if (pode('nivel', 300)) { abaixar(1.2); som('nivel', .7, 0, .02); } },
    ruim() { if (pode('ruim', 250)) som('ruim', .6, 0, .02); },
    maldicao() { if (pode('maldicao', 300)) { abaixar(1.4); som('maldicao', .65, 0, .03); } },
    morte() {
      if (!pode('morte', 500)) return;
      abaixar(2.2);
      tocar('queda', .8, 0, .05);
      som('morte', .75, .15, 0);
    },
    vez() { if (pode('vez', 500)) som('vez', .5, 0, 0); },
    vitoria() { if (pode('vitoria', 1500)) { abaixar(3); som('vitoria', .85, 0, 0); } },
    clique() { if (pode('clique', 40)) som('clique', .45, 0, .08); },
    msg() { if (pode('msg', 200)) som('msg', .5, 0, .05); },
    alerta() { if (pode('alerta', 400)) som('alerta', .55, 0, .03); },
    alternar() {
      mudo = !mudo; try { localStorage.setItem('masmorrada.mudo', mudo ? '1' : '0'); } catch (e) { /* sem armazenamento */ }
      if (mudo) pararMusica(); else tocarMusica();
      return mudo;
    },
    alternarMusica() {
      musicaOff = !musicaOff; try { localStorage.setItem('masmorrada.musica', musicaOff ? '0' : '1'); } catch (e) { /* sem armazenamento */ }
      if (musicaOff) pararMusica(); else tocarMusica();
      return musicaOff;
    },
    get mudo() { return mudo; },
    get musicaOff() { return musicaOff; }
  };
})();
