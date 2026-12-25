// Sons do jogo: arquivos CC0 em sons/ (ver sons/LICENCAS.txt), com bipes sintéticos de reserva
const Som = (() => {
  const PASTA = 'sons/', EXT = (() => { try { return new Audio().canPlayType('audio/ogg; codecs="vorbis"') ? '.ogg' : '.m4a'; } catch (e) { return '.ogg'; } })(); // iPhone antigo não toca ogg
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
    ruim: ['ruim1', 'ruim2'],
    morte: ['morte'], queda: ['queda'], vez: ['vez'],
    clique: ['clique1', 'clique2'], msg: ['msg1', 'msg2'], alerta: ['alerta1', 'alerta2']
  };
  const MUSICAS = ['musica_taverna', 'musica_exploracao'];
  // volumes de 0 a 1, guardados no navegador
  const vol = { efeitos: .45, musica: .6 };
  try { const v = JSON.parse(localStorage.getItem('masmorrada.vol') || '{}'); for (const k in vol) if (v[k] >= 0 && v[k] <= 1) vol[k] = v[k]; } catch (e) { /* sem armazenamento */ }

  let ctx = null, saida = null, saidaM = null, liberado = false, mudo = false, musicaOff = false;
  try {
    mudo = localStorage.getItem('masmorrada.mudo') === '1';
    musicaOff = localStorage.getItem('masmorrada.musica') === '0';
  } catch (e) { /* sem armazenamento */ }

  const brutos = {}, buffers = {}, ultimo = {}, ultimaVez = {};

  // baixa os arquivos sem travar a página; decodifica quando o áudio for liberado
  function precarregar() {
    if (location.protocol === 'file:') return;
    Object.values(LISTA).flat().forEach(n => {
      brutos[n] = fetch(PASTA + n + EXT).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null);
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
      saida = ctx.createGain(); saida.gain.value = vol.efeitos;
      saidaM = ctx.createGain(); saidaM.gain.value = vol.musica * 1.5; saidaM.connect(comp);
      saida.connect(comp); comp.connect(ctx.destination);
      decodificar();
    } catch (e) { ctx = null; }
    tocarMusica();
    const tm = tema; if (tm) { tema = ''; mudarTema(tm); }
    const m = modo, s = salaS; if (m !== 'explora') { modo = 'explora'; mudarClima(m); } if (s) mudarSala(s);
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
    morte: () => [392, 330, 262, 196].forEach((f, i) => nota(f, .6, .08, i * .2, 'triangle')),
    vez: () => { nota(660, .15, .05); nota(990, .2, .04, .08); },
    clique: () => nota(1200, .04, .03, 0, 'square'),
    msg: () => nota(880, .12, .04, 0, 'sine', 1320),
    alerta: () => { nota(523, .5, .07, 0, 'triangle'); nota(784, .5, .05, .02, 'triangle'); }
  };
  // maldição: trombone triste de comédia, "uã, uã, uã, uããã"
  function trombone() {
    const a = audio(); if (!a) return; const t0 = a.currentTime + .05;
    [[293.7, 0, .34], [277.2, .38, .34], [261.6, .76, .34], [246.9, 1.14, 1.5]].forEach(([f, ini, d], i) => {
      const t = t0 + ini, g = a.createGain(), q = a.createBiquadFilter(), fim = i === 3;
      q.type = 'lowpass'; q.Q.value = 5;
      // a surdina abre e fecha: é o "uã"
      q.frequency.setValueAtTime(380, t); q.frequency.linearRampToValueAtTime(1500, t + d * (fim ? .16 : .45)); q.frequency.linearRampToValueAtTime(fim ? 320 : 480, t + d);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.34, t + .04); g.gain.setValueAtTime(.34, t + d * .6); g.gain.linearRampToValueAtTime(0, t + d);
      q.connect(g); g.connect(saida);
      for (const [m, v] of [[1, 1], [1.004, .5]]) {
        const o = a.createOscillator(), k = a.createGain(); o.type = 'sawtooth'; k.gain.value = v * .5;
        o.frequency.setValueAtTime(f * m * .96, t); o.frequency.linearRampToValueAtTime(f * m, t + .06);
        if (fim) {
          o.frequency.setValueAtTime(f * m, t + .7); o.frequency.exponentialRampToValueAtTime(f * m * .72, t + d);
          const l = a.createOscillator(), lg = a.createGain(); l.frequency.value = 5.5; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(9, t + .5); l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + d);
        }
        o.connect(k); k.connect(q); o.start(t); o.stop(t + d + .05);
      }
    });
  }
  // carta de força: tambor e corneta subindo
  function furiaS() {
    nota(85, .5, .5, 0, 'sine', 38); ruido(.5, 420, .8, .35);
    [[147, 0], [196, .1], [294, .2]].forEach(([f, t]) => { nota(f, t === .2 ? .75 : .2, .1, t, 'sawtooth'); nota(f * 1.5, t === .2 ? .7 : .18, .05, t, 'square'); });
  }
  // carta de fraqueza: apito escorregando para baixo e um "puf"
  function fraquezaS() {
    nota(880, .75, .13, 0, 'triangle', 170); nota(890, .75, .06, .02, 'sine', 176); nota(150, .25, .14, .78, 'triangle', 90); ruido(.3, 500, .7, .22, .78);
  }
  // carta de fuga: um "puf" de fumaça e um apito subindo
  function fumacaS() { ruido(.9, 420, .5, .5); ruido(.5, 1500, .7, .2, .05); nota(240, .3, .1, 0, 'sine', 80); nota(420, .32, .07, .28, 'triangle', 1250); }
  function som(nome, vol, atraso, tom) {
    if (!tocar(nome, vol, atraso, tom) && reserva[nome]) reserva[nome]();
  }

  // ---- música de fundo: alterna as faixas, baixinha, com fade ----
  let faixa = null, idxMusica = Math.random() * MUSICAS.length | 0, fadeT = null, abaixada = 1;
  let fundoMus = 1;
  function volumeAlvo() { return Math.min(1, vol.musica * .45 * abaixada * (temaVivo() ? 0 : fundoMus)); }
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
      faixa = new Audio(PASTA + MUSICAS[idxMusica] + EXT);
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
    if (!barrT && (!faixa || faixa.paused)) return;
    const nivelar = (ms) => { if (faixa && !faixa.paused) fade(faixa, volumeAlvo(), ms); if (barrT) rampa(barrT, volTema(), ms / 1000); };
    abaixada = .25; nivelar(200);
    clearTimeout(abaixar.t);
    abaixar.t = setTimeout(() => { abaixada = 1; nivelar(1500); }, seg * 1000);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pararMusica(300); else tocarMusica();
    ajustarBarr();
  });

  // ---- música de luta, chefe e tensão (tocada nota por nota) e som de fundo da sala ----
  let modo = 'explora', salaS = '', passoM = 0, proxM = 0, relM = null, barrM = null, barrA = null, fontesA = [], relA = null;
  const podeFundo = () => liberado && ctx && !mudo && !musicaOff && !document.hidden;
  function barramento() { const g = ctx.createGain(); g.gain.value = 0; g.connect(saidaM); return g; }
  function rampa(g, v, s) { const t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(v, t + s); }
  function ajustarBarr() {
    if (!ctx) return; const ok = podeFundo();
    if (barrT) rampa(barrT, volTema(), ok ? 1 : .3);
    if (barrM) rampa(barrM, ok && !temaVivo() && modo !== 'explora' ? (modo === 'tensao' ? .5 : .62) : 0, ok ? 1 : .3);
    if (barrA) rampa(barrA, ok ? .5 : 0, ok ? 1.5 : .3);
  }
  function tomM(f, t, d, v, tipo, corte) {
    const o = ctx.createOscillator(), g = ctx.createGain(), q = ctx.createBiquadFilter();
    o.type = tipo; o.frequency.value = f; q.type = 'lowpass'; q.frequency.value = corte || 900;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.03, d * .2)); g.gain.exponentialRampToValueAtTime(.0008, t + d);
    o.connect(q); q.connect(g); g.connect(barrM); o.start(t); o.stop(t + d + .05);
  }
  function tambor(t, f, v) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .4, t + .22);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .3); o.connect(g); g.connect(barrM); o.start(t); o.stop(t + .35);
  }
  // tema da carta de masmorra: toca no lugar da música comum, menos contra chefe
  let tema = '', barrT = null, passoT = 0, proxT = 0;
  const temaVivo = () => !!tema && modo !== 'chefe' && !!ctx;
  const volTema = () => podeFundo() && temaVivo() ? .5 * abaixada : 0;
  function mudarTema(n) {
    n = typeof Temas !== 'undefined' && Temas.tem(n) ? n : ''; if (n === tema) return;
    const v = barrT; tema = n; passoT = 0; proxT = 0; barrT = null;
    if (!liberado || !ctx) return;
    if (v) { rampa(v, 0, 1.2); setTimeout(() => v.disconnect(), 6000); }
    if (n) { barrT = barramento(); proxT = ctx.currentTime + (v ? .9 : .4); if (!relM) relM = setInterval(girarMusica, 120); }
    ajustarBarr(); if (faixa && !faixa.paused) fade(faixa, volumeAlvo(), 1200);
  }
  function girarTema() {
    if (!barrT || !temaVivo() || !podeFundo()) { proxT = 0; return; }
    if (proxT < ctx.currentTime) proxT = ctx.currentTime + .08;
    while (proxT < ctx.currentTime + .35) proxT += Temas.tocar(tema, ctx, barrT, passoT++, proxT, modo === 'luta');
  }
  let bRuido = null;
  function ruidoLongo() {
    if (bRuido) return bRuido; const n = ctx.sampleRate * 4, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let u = 0;
    for (let i = 0; i < n; i++) { u = u * .97 + (Math.random() * 2 - 1) * .03; d[i] = u * 5; } return bRuido = b;
  }
  function chiado(t, f, d, v, destino) {
    const s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = ruidoLongo(); q.type = 'bandpass'; q.frequency.value = f; q.Q.value = 1;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(q); q.connect(g); g.connect(destino); s.start(t, Math.random() * 3); s.stop(t + d + .02);
  }
  const N = n => 440 * Math.pow(2, (n - 69) / 12);
  const ACORDES = { luta: [[50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 64], [45, 52, 57, 61]], chefe: [[38, 50, 53, 57], [39, 51, 55, 58], [38, 50, 53, 57], [36, 48, 51, 55]] };
  function tocarPasso(p, t) {
    if (modo === 'tensao') { if (p % 8 === 0) tambor(t, 62, .5); if (p % 8 === 1) tambor(t, 54, .34); if (p % 32 === 0) [62, 63].forEach(n => tomM(N(n + 12), t, 3.4, .018, 'triangle', 1400)); return; }
    const A = ACORDES[modo][(p / 16 | 0) % 4], q = p % 16;
    if (modo === 'luta') {
      if ([0, 6, 8, 14].includes(q)) tambor(t, 105, .55); if ([4, 12].includes(q)) chiado(t, 1700, .14, .5, barrM); if (q % 2 === 0) chiado(t, 6000, .04, .22, barrM);
      if (q % 2 === 0) tomM(N(A[0] - 12 + (q === 6 ? 7 : q === 14 ? 10 : 0)), t, .2, .16, 'sawtooth', 480);
      if ([0, 3, 6, 10].includes(q)) tomM(N(A[1 + (q % 3)] + 12), t, .26, .05, 'square', 1500);
      if (q === 0) A.forEach(n => tomM(N(n), t, 1.9, .03, 'triangle', 1200));
    } else {
      if ([0, 3, 8].includes(q)) tambor(t, 78, .75); if (q === 12) { tambor(t, 95, .5); chiado(t, 900, .3, .5, barrM); }
      if (q % 2 === 0) tomM(N(A[0]), t, .3, .2, 'sawtooth', 340);
      if (q === 0) A.slice(1).forEach(n => { tomM(N(n), t, 2.6, .055, 'sawtooth', 700); tomM(N(n) * 1.006, t, 2.6, .04, 'triangle', 900); });
      if (q === 8) tomM(N(A[3] + 12), t, .9, .035, 'square', 1100);
    }
  }
  function girarMusica() {
    girarTema();
    if (!ctx || modo === 'explora' || temaVivo() || !podeFundo()) { proxM = 0; return; }
    const dur = modo === 'luta' ? 60 / 118 / 4 : modo === 'chefe' ? 60 / 92 / 4 : .125;
    if (proxM < ctx.currentTime) proxM = ctx.currentTime + .08;
    while (proxM < ctx.currentTime + .35) { tocarPasso(passoM++, proxM); proxM += dur; }
  }
  function mudarClima(m) {
    if (m === modo) return; modo = m; passoM = 0; fundoMus = m === 'explora' ? 1 : m === 'tensao' ? .45 : 0;
    if (faixa && !faixa.paused) fade(faixa, volumeAlvo(), m === 'explora' ? 2500 : 700);
    if (!liberado || !ctx) return;
    if (!barrM) barrM = barramento(); if (!relM) relM = setInterval(girarMusica, 120);
    ajustarBarr();
  }
  // cada sala tem um fundo: vento, goteira, fogo, relógio…
  const FUNDOS = { corredor: [260, .5], cripta: [420, .75], cozinha: [180, .5], biblioteca: [150, .22], esgoto: [620, .7], covil: [90, 1.6], tesouraria: [300, .25] };
  function mudarSala(s) {
    salaS = s; if (!liberado || !ctx) return;
    if (!barrA) { barrA = barramento(); ajustarBarr(); }
    fontesA.forEach(([o, g]) => { rampa(g, 0, 1.2); o.stop(ctx.currentTime + 1.4); }); fontesA = [];
    const [f, v] = FUNDOS[s] || FUNDOS.corredor, o = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
    o.buffer = ruidoLongo(); o.loop = true; q.type = 'lowpass'; q.frequency.value = f; l.frequency.value = .13; lg.gain.value = f * .4; l.connect(lg); lg.connect(q.frequency); l.start(); o.onended = () => l.stop();
    g.gain.value = 0; o.connect(q); q.connect(g); g.connect(barrA); o.start(); rampa(g, v * .16, 2); fontesA.push([o, g]);
    if (!relA) relA = setInterval(detalheSala, 1000);
  }
  function gota(f, v) { const t = ctx.currentTime + Math.random() * .6, o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.8, t + .06); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + .16); o.connect(g); g.connect(barrA); o.start(t); o.stop(t + .2); }
  function detalheSala() {
    if (!podeFundo() || !barrA) return; const t = ctx.currentTime, r = Math.random();
    if (salaS === 'esgoto' && r < .7) gota(500 + r * 700, .09);
    else if (salaS === 'cripta' && r < .22) gota(320 + r * 900, .07);
    else if (salaS === 'cozinha' || salaS === 'covil') for (let i = 0; i < 4; i++) chiado(t + Math.random(), 1200 + Math.random() * 2600, .03, .28, barrA);
    else if (salaS === 'biblioteca') chiado(t, 2400, .02, .3, barrA);
    else if (salaS === 'tesouraria' && r < .3) gota(2400 + r * 3000, .025);
  }
  // rugido por família: o mesmo arquivo em outra altura, com um toque próprio
  const FAMILIAS = { pequeno: 1.75, voador: 1.5, fera: 1, morto: .72, fantasma: .85, gosma: .9, gigante: .55 };
  function fera(fam) {
    const a = audio(); if (!a) return; const vars = LISTA.monstro.filter(n => buffers[n]); if (!vars.length) { reserva.monstro(); return; }
    const s = a.createBufferSource(), g = a.createGain(), q = a.createBiquadFilter(); s.buffer = buffers[vars[Math.random() * vars.length | 0]];
    s.playbackRate.value = (FAMILIAS[fam] || 1) * (.94 + Math.random() * .12); q.type = fam === 'fantasma' ? 'highpass' : 'lowpass'; q.frequency.value = fam === 'fantasma' ? 700 : fam === 'morto' ? 1100 : 9000;
    g.gain.value = fam === 'gigante' ? 1 : .8; s.connect(q); q.connect(g); g.connect(saida); s.start();
    if (fam === 'gigante') { nota(55, 1.1, .3, 0, 'sine', 32); ruido(.7, 120, .8, .4); }
    if (fam === 'fantasma') { nota(620, 1.2, .05, .05, 'sine', 330); nota(930, 1.1, .025, .15, 'sine', 480); }
    if (fam === 'gosma') for (let i = 0; i < 5; i++) nota(160 + Math.random() * 160, .12, .1, i * .09, 'sine', 420);
    if (fam === 'voador') for (let i = 0; i < 4; i++) ruido(.06, 900, 1, .25, i * .09);
  }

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
    maldicao() { if (pode('maldicao', 300)) { abaixar(2.8); trombone(); } },
    furia() { if (pode('furia', 300)) furiaS(); },
    fraqueza() { if (pode('fraqueza', 300)) fraquezaS(); },
    fumaca() { if (pode('fumaca', 300)) fumacaS(); },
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
      ajustarBarr(); return mudo;
    },
    alternarMusica() {
      musicaOff = !musicaOff; try { localStorage.setItem('masmorrada.musica', musicaOff ? '0' : '1'); } catch (e) { /* sem armazenamento */ }
      if (musicaOff) pararMusica(); else tocarMusica();
      ajustarBarr(); return musicaOff;
    },
    // volume de 'efeitos' ou 'musica', de 0 a 1
    volume(k, v) {
      if (v == null) return vol[k];
      vol[k] = Math.max(0, Math.min(1, v)); try { localStorage.setItem('masmorrada.vol', JSON.stringify(vol)); } catch (e) { /* sem armazenamento */ }
      if (ctx) { if (k === 'efeitos') saida.gain.setTargetAtTime(vol.efeitos, ctx.currentTime, .03); else saidaM.gain.setTargetAtTime(vol.musica * 1.5, ctx.currentTime, .03); }
      if (k === 'musica' && faixa && !faixa.paused) { clearInterval(fadeT); faixa.volume = volumeAlvo(); }
      return vol[k];
    },
    clima: mudarClima, tema: mudarTema, ambiente: mudarSala, fera,
    get _teste() { return { ctx, saida, modo, barrM, barrA, tema, barrT, faixa }; },
    get mudo() { return mudo; },
    get musicaOff() { return musicaOff; }
  };
})();
