// Sons do jogo: arquivos CC0 em sons/ (ver sons/LICENCAS.txt), com bipes sintéticos de reserva
const Som = (() => {
  const PASTA = new URL('sons/', document.currentScript.src).href, EXT = (() => { try { return new Audio().canPlayType('audio/ogg; codecs="vorbis"') ? '.ogg' : '.m4a'; } catch (e) { return '.ogg'; } })(); // iPhone antigo não toca ogg
  const seq = (n, q) => Array.from({ length: q }, (_, i) => n + (i + 1));
  // nome lógico -> variações
  const LISTA = {
    carta: seq('carta', 4), embaralhar: seq('embaralhar', 2), porta: seq('porta', 2), rangido: seq('rangido', 2),
    golpe: seq('golpe', 3), dado: seq('dado', 3), moedas: seq('moedas', 2), trinco: ['trinco'],
    nivel: seq('nivel', 2), nivel_b: ['nivel_b'], nivel_c: ['nivel_c'], ruim: seq('ruim', 2), morte: ['morte'], queda: ['queda'], vez: ['vez'],
    clique: seq('clique', 2), msg: seq('msg', 2), alerta: seq('alerta', 2),
    // vozes dos monstros e entradas
    fera: seq('fera', 3), gigante: seq('gigante', 3), morto: seq('morto', 3), fantasma: seq('fantasma', 3), gosma: seq('gosma', 3), voador: seq('voador', 3), pequeno: seq('pequeno', 3),
    ent_fraco: ['ent_fraco'], ent_medio: seq('ent_medio', 2), ent_forte: ['ent_forte'], ent_chefe: ['ent_chefe'], tremor: ['tremor'],
    // armas
    corte: seq('corte', 3), pancada: seq('pancada', 3), flecha: seq('flecha', 2), magia: seq('magia', 2), golpefinal: ['golpefinal'], peso: ['peso'], vulto: ['vulto'],
    // vestir
    eq_espada: seq('eq_espada', 2), eq_armadura: seq('eq_armadura', 2), eq_pano: ['eq_pano1'], eq_bota: ['eq_bota1'], eq_elmo: ['eq_elmo1'], eq_madeira: ['eq_madeira1'], eq_metal: ['eq_metal1'], eq_magico: ['eq_magico1'], eq_montaria: ['eq_montaria1'],
    ...Object.fromEntries('fogo gelo raio agua vento veneno explosao confete bebida comida sagrado cura magia pedra torta escorrega clone furia apito ronco'.split(' ').map(n => ['c_' + n, ['c_' + n]])),
    reforco: ['reforco'], traicao: ['traicao'], vit_fraca: ['vit_fraca'], vit_media: ['vit_media'], vit_forte: ['vit_forte'], vit_epica: ['vit_epica'], derrota_luta: ['derrota_luta'], vit_jogo: ['vit_jogo'],
  };
  // arquivo regravado ganha versão nova aqui: o aparelho guarda os sons pelo endereço
  const VER = { musica_explora: 2 };
  const url = (n, v = VER[n]) => PASTA + n + EXT + (v ? '?v=' + v : '');
  // sem internet, serve a cópia antiga que já estava guardada
  const baixar = n => fetch(url(n)).catch(e => VER[n] ? fetch(url(n, 0)) : Promise.reject(e)).then(r => r.ok ? r.arrayBuffer() : Promise.reject());
  // acerto medido por arquivo: [volume em dB, segundos de silêncio pulados no começo]
  const ACERTO = {
    carta1: [0, .05], carta2: [4.5, .09], carta3: [4.5, .34], carta4: [0, .03], embaralhar1: [4, .1], embaralhar2: [-1, .05], moedas1: [1, .07], trinco: [3, .02], golpe3: [3, .03],
    dado1: [5, .02], dado2: [5, 0], dado3: [2, .02], alerta1: [3, 0], alerta2: [3, 0], nivel1: [-3, 0], ruim1: [-3, 0], morte: [-2, 0], fera2: [0, .09], c_agua: [0, .2], c_vento: [0, .15], c_apito: [-1, 0],
  };
  const vol = { efeitos: .45, musica: .6 };
  try { const v = JSON.parse(localStorage.getItem('masmorrada.vol') || '{}'); for (const k in vol) if (v[k] >= 0 && v[k] <= 1) vol[k] = v[k]; } catch (e) { /* sem armazenamento */ }

  const VM = .75; // volume máximo da música
  let ctx = null, fim = null, saida = null, saidaM = null, liberado = false, mudo = false, musicaOff = false;
  try {
    mudo = localStorage.getItem('masmorrada.mudo') === '1';
    musicaOff = localStorage.getItem('masmorrada.musica') === '0';
  } catch (e) { /* sem armazenamento */ }

  const brutos = {}, buffers = {}, ultimo = {}, ultimaVez = {};

  // baixa os arquivos sem travar a página; decodifica quando o áudio for liberado
  function precarregar() {
    if (location.protocol === 'file:') return;
    Object.values(LISTA).flat().forEach(n => {
      brutos[n] = baixar(n).catch(() => null);
    });
    if (ctx) decodificar();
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
      // limite final: impacto forte por cima da música não estoura
      fim = ctx.createDynamicsCompressor(); fim.threshold.value = -5; fim.knee.value = 3; fim.ratio.value = 20; fim.attack.value = .002; fim.release.value = .15;
      saida = ctx.createGain(); saida.gain.value = vol.efeitos;
      // a música vai direto, sem o compressor dos efeitos
      saidaM = ctx.createGain(); saidaM.gain.value = vol.musica * VM; saidaM.connect(fim);
      saida.connect(comp); comp.connect(fim); fim.connect(ctx.destination);
      decodificar();
    } catch (e) { ctx = null; }
    tocarMusica(); carregarLuta(); aplicarJa();
    if (salaS) { const s = salaS; salaS = ''; mudarSala(s); }
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, liberar, { once: true, capture: true }));
  // celular pode barrar a música no primeiro toque: tenta de novo nos próximos
  addEventListener('click', () => { if (liberado && faixa && faixa.paused) tocarMusica(); }, true);

  // com a aba escondida só toca o que chama o jogador
  let chamando = false;
  const chamar = f => { chamando = true; try { f(); } finally { chamando = false; } };
  function audio() {
    if (mudo || !liberado || !ctx || (document.hidden && !chamando)) return null;
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  // toca uma variação aleatória (sem repetir a anterior) com leve mudança de tom
  // o: { taxa: altura, cai: termina mais grave, ate: some nesse tempo, pula: começa mais adiante, via: passa por esse filtro, grupo: 'monstro' ou 'vinheta', para calar depois }
  function tocar(nome, vol = 1, atraso = 0, tom = .06, o = {}) {
    const a = audio(); if (!a) return true;
    const vars = (LISTA[nome] || []).filter(n => buffers[n]);
    if (!vars.length) return false;
    let n = vars[Math.random() * vars.length | 0];
    if (vars.length > 1 && n === ultimo[nome]) n = vars[(vars.indexOf(n) + 1) % vars.length];
    ultimo[nome] = n; const [db, corta] = ACERTO[n] || [0, 0];
    const s = a.createBufferSource(), g = a.createGain(), t = a.currentTime + atraso, r = (o.taxa || 1) * (1 + (Math.random() * 2 - 1) * tom), v = vol * (.9 + Math.random() * .1) * 10 ** (db / 20);
    s.buffer = buffers[n]; s.playbackRate.setValueAtTime(r, t);
    if (o.cai) s.playbackRate.exponentialRampToValueAtTime(r * .5, t + o.cai);
    g.gain.setValueAtTime(v, t);
    if (o.ate) { g.gain.setValueAtTime(v, t + o.ate * .6); g.gain.linearRampToValueAtTime(0, t + o.ate); }
    let fora = g; if (o.grupo) { fora = a.createGain(); g.connect(fora); const x = { s, g: fora, t }, L = vozes[o.grupo]; L.push(x); s.onended = () => { const i = L.indexOf(x); if (i >= 0) L.splice(i, 1); }; }
    s.connect(g); fora.connect(o.via || saida); s.start(t, (o.pula || 0) + corta); if (o.ate) s.stop(t + o.ate + .05);
    return true;
  }
  // sons compridos que param quando a cena muda: o que não começou é cancelado, o resto some aos poucos
  const vozes = { monstro: [], vinheta: [] };
  function calar(grupo, seg) {
    if (!ctx) return; const t = ctx.currentTime;
    vozes[grupo].splice(0).forEach(x => { try { if (x.t > t) { x.s.disconnect(); x.s.stop(); } else { rampa(x.g, 0, seg); x.s.stop(t + seg + .05); } } catch (e) { /* já parou */ } });
    baixas = baixas.filter(b => b[2] !== grupo); if (gAbaixa) acertarBaixa();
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
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.56, t + .04); g.gain.setValueAtTime(.56, t + d * .6); g.gain.linearRampToValueAtTime(0, t + d);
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
  // corda de alaúde; escorrega: a nota desafina até essa fração
  const cordas = {};
  function corda(f, vol, atraso = 0, escorrega = 0) {
    const a = audio(); if (!a) return; const sr = a.sampleRate;
    if (!cordas[f]) {
      const n = sr * 1.1 | 0, b = cordas[f] = a.createBuffer(1, n, sr), d = b.getChannelData(0), p = Math.round(sr / f - .5); let y = 0, m = 0;
      for (let i = 0; i < p; i++) { y += .55 * (Math.random() * 2 - 1 - y); d[i] = y; m += y / p; }
      for (let i = 0; i < p; i++) d[i] -= m;
      for (let i = p; i < n; i++) d[i] = .498 * (d[i - p] + d[i - p + 1]);
      m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); for (let i = 0; i < n; i++) d[i] *= Math.min(1, (n - i) / (sr * .15)) / m;
    }
    const s = a.createBufferSource(), g = a.createGain(), t = a.currentTime + atraso; s.buffer = cordas[f]; g.gain.value = vol * 1.45;
    if (escorrega) { s.playbackRate.setValueAtTime(1, t + .12); s.playbackRate.exponentialRampToValueAtTime(escorrega, t + .75); }
    s.connect(g); g.connect(saida); s.start(t);
  }
  const acorde = (L, vol, atraso, passo = .022) => L.forEach((f, i) => corda(f, vol, atraso + i * passo));
  // serenata: floreio enquanto o dado rola; o final espera o resultado. ok: true conquistou, false falhou
  function serenataS(ok, espera) {
    acorde([196, 247, 294, 392], .34, 0); [494, 587, 554, 587, 659, 587, 494, 440].forEach((f, i) => corda(f, .5, .3 + i * .115));
    if (ok) { acorde([262, 330, 392, 523], .42, espera, .03); [659, 784, 1047].forEach((f, i) => corda(f, .55, espera + .16 + i * .09)); }
    else if (ok === false) { corda(392, .6, espera); corda(370, .6, espera + .17, .5); nota(1500, .1, .14, espera + .72, 'triangle', 260); corda(98, .7, espera + .8, .8); }
    else acorde([220, 294, 370, 440], .4, espera, .03);
  }
  // sino claro, com o brilho desafinado de metal
  function sino(f, vol, atraso) { nota(f, 1, vol, atraso); nota(f * 2.76, .45, vol * .4, atraso); nota(f * 5.4, .18, vol * .2, atraso); }
  // Clérigo: brilho que sobe e as cartas voltando do descarte
  function ressurreicaoS(n) {
    tocar('c_sagrado', .5, 0, 0, { ate: 1.2 }); [587, 740, 880, 1175].forEach((f, i) => sino(f, .13, i * .09));
    for (let i = 0; i < n; i++) tocar('carta', .6, .42 + i * .13);
    sino(1480, .15, .42 + n * .13);
  }
  // rugido oco e distante, para a ilusão do Gnomo
  let caverna = null;
  function longe() {
    if (caverna) return caverna; const f = caverna = ctx.createBiquadFilter(), g = ctx.createBiquadFilter(), e = ctx.createDelay(.5), r = ctx.createGain();
    f.type = 'highpass'; f.frequency.value = 220; g.type = 'lowpass'; g.frequency.value = 1300; e.delayTime.value = .17; r.gain.value = .45;
    f.connect(g); g.connect(saida); g.connect(e); e.connect(r); r.connect(e); r.connect(saida); return f;
  }
  function som(nome, vol, atraso, tom) {
    if (!tocar(nome, vol, atraso, tom) && reserva[nome]) reserva[nome]();
  }
  const som2 = (n, r, v) => { if (!tocar(n, v, 0, 0) && reserva[r]) reserva[r](); };
  // ---- música: uma só para o jogo e uma para a luta, que ganha tambores e coro contra monstro forte ----
  const LUTA = 92.0798, BORDA = .3, FL = 1.15, EXP = .62; // tamanho do laço, sobra nas pontas, volume da música de luta e do resto do jogo
  let faixa = null, gExp = null, gLuta = null, gTam = null, gCoro = null, gAbaixa = null, fontes = null, bLuta = null, bForte = null, carregou = false;
  let modo = 'explora', forca = 0, salaS = '', barrA = null, fontesA = [], relA = null, seguraLuta = 0, vezLuta = 0, suspense = 0, entrou = false, tPara = 0, tEntra = 0, comecou = 0;
  const podeFundo = () => !window.SEM_MUSICA && liberado && ctx && !mudo && !musicaOff && vol.musica > 0 && !document.hidden;
  // guarda a curva de cada volume: assim uma mudança no meio de outra continua de onde estava, sem pulo
  const curvas = new WeakMap();
  function rampa(g, v, s, em = 0) {
    const t = ctx.currentTime, c = curvas.get(g), at = !c ? g.gain.value : t <= c.t0 ? c.a : t >= c.t1 ? c.b : c.a + (c.b - c.a) * (t - c.t0) / (c.t1 - c.t0);
    if (c && c.b === v && c.t1 <= t + em + s) return;
    g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(at, t); if (em > 0) g.gain.setValueAtTime(at, t + em);
    g.gain.linearRampToValueAtTime(v, t + em + s); curvas.set(g, { a: at, b: v, t0: t + em, t1: t + em + s });
  }
  function canais() {
    if (gAbaixa) return; const n = v => { const g = ctx.createGain(); g.gain.value = v; return g; };
    gAbaixa = n(1); gAbaixa.connect(saidaM); gExp = n(0); gExp.connect(gAbaixa); gLuta = n(0); gLuta.connect(gAbaixa); gTam = n(0); gTam.connect(gLuta); gCoro = n(0); gCoro.connect(gLuta);
  }
  function tocarMusica() {
    if (window.SEM_MUSICA || !liberado || !ctx || mudo || musicaOff || !vol.musica || location.protocol === 'file:' || document.hidden) return;
    canais();
    if (!faixa) {
      faixa = new Audio(url('musica_explora')); faixa.loop = true; faixa.preload = 'auto';
      ctx.createMediaElementSource(faixa).connect(gExp);
      faixa.addEventListener('error', () => { faixa = null; });
    }
    const p = faixa.play(); if (p && p.catch) p.catch(() => { /* bloqueado: tenta no próximo toque */ });
  }
  // a música de luta fica inteira na memória para o laço não ter emenda
  function carregarLuta() {
    if (window.SEM_MUSICA || carregou || !ctx || mudo || musicaOff || !vol.musica || location.protocol === 'file:') return; carregou = true;
    const baixa = n => baixar(n).then(b => new Promise((ok, no) => ctx.decodeAudioData(b, ok, no)));
    baixa('musica_luta').then(b => { bLuta = b; aplicar(); return baixa('musica_forte'); }).then(b => { bForte = b; }).catch(() => { if (!bLuta) carregou = false; });
  }
  function comecarLuta() {
    // cada luta começa em um trecho diferente, sempre no início de uma frase
    const ini = BORDA + .081 + [0, .5, .25, .75][vezLuta++ % 4] * (LUTA - .0001), t = ctx.currentTime + .03; fontes = []; comecou = t;
    const nova = b => { const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = BORDA * .5; s.loopEnd = BORDA * .5 + LUTA; s.start(t, ini); fontes.push(s); return s; };
    nova(bLuta).connect(gLuta);
    if (bForte) { const c = ctx.createChannelSplitter(2); nova(bForte).connect(c); c.connect(gTam, 0); c.connect(gCoro, 1); }
  }
  let tAplicar = 0;
  function aplicar() { clearTimeout(tAplicar); tAplicar = setTimeout(aplicarJa, 60); }
  function aplicarJa() {
    if (!ctx || !liberado) return; canais(); clearTimeout(tAplicar);
    const ok = podeFundo(), luta = modo === 'luta', t = ctx.currentTime, em = Math.max(0, seguraLuta - t);
    if (faixa && !ok) { const f = faixa; setTimeout(() => { if (!podeFundo()) f.pause(); }, 400); } else if (ok && (!faixa || faixa.paused)) tocarMusica();
    clearTimeout(tEntra);
    if (luta) {
      // nova luta com a música anterior ainda sumindo: ela mesma volta, em vez de começar outra por cima
      if (tPara) { clearTimeout(tPara); tPara = 0; }
      if (ok && bLuta && !fontes) { if (em > .05) tEntra = setTimeout(aplicarJa, em * 1000 + 10); else comecarLuta(); }
      if (fontes) rampa(gLuta, ok ? FL : 0, ok ? .7 : .3);
    } else if (fontes && !tPara) {
      const some = t - comecou < 1 ? .7 : t - comecou < 5 ? 1.8 : 1.1; rampa(gLuta, 0, some);
      tPara = setTimeout(() => { tPara = 0; if (fontes) fontes.forEach(s => { try { s.stop(); } catch (e) { /* já parou */ } }); fontes = null; }, some * 1000 + 200);
    }
    rampa(gTam, luta && forca > 0 ? .72 : 0, 1.4); rampa(gCoro, luta && forca > 1 ? .5 : 0, 2);
    // antes de a luta engrenar, a música comum só recua; contra monstro forte ela some
    if (!ok) rampa(gExp, 0, .3); else if (!luta) rampa(gExp, EXP, 1.8); else if (!bLuta) rampa(gExp, EXP * .7, .8); else rampa(gExp, fontes || suspense > 1 ? 0 : EXP * .5, fontes ? 1 : .6);
    if (barrA) rampa(barrA, ok ? 1.1 : 0, ok ? 1.5 : .3);
  }
  // baixa a música enquanto toca algo importante
  // pedidos juntos: vale o mais baixo até ele vencer
  let baixas = [], baixaV = 1, tBaixa = 0;
  function abaixar(seg, quanto = .3, grupo = '', desce = .15) {
    if (!podeFundo()) return; canais(); baixas.push([ctx.currentTime + seg, quanto, grupo]); acertarBaixa(desce);
  }
  function acertarBaixa(desce = .15) {
    clearTimeout(tBaixa); const t = ctx.currentTime; baixas = baixas.filter(b => b[0] > t + .02); const v = Math.min(1, ...baixas.map(b => b[1]));
    if (v !== baixaV) { rampa(gAbaixa, v, v < baixaV ? desce : 1.3); baixaV = v; }
    if (baixas.length) tBaixa = setTimeout(acertarBaixa, (Math.min(...baixas.map(b => b[0])) - t) * 1000 + 30);
  }
  document.addEventListener('visibilitychange', () => { tocarMusica(); aplicarJa(); });
  // m: 'explora' ou 'luta'; f: 0 comum, 1 monstro forte (tambores), 2 chefe (tambores e coro)
  function mudarClima(m, f = 0) {
    if (m !== 'luta') { m = 'explora'; f = 0; } if (m === modo && f === forca) return;
    if (m !== modo && m !== 'luta') { suspense = seguraLuta = 0; entrou = false; calar('monstro', .45); }
    modo = m; forca = f; if (m === 'luta') carregarLuta(); aplicar();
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
  // cada sala tem um fundo: vento, goteira, fogo, relógio…
  const FUNDOS = { corredor: [260, .5], cripta: [420, .75], cozinha: [180, .5], biblioteca: [150, .22], esgoto: [620, .7], covil: [90, 1.6], tesouraria: [300, .25] };
  function mudarSala(s) {
    salaS = s; if (!liberado || !ctx) return;
    if (!barrA) { barrA = ctx.createGain(); barrA.gain.value = 0; barrA.connect(saidaM); aplicar(); }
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
  // voz do monstro por família; o.morre: o grito vai caindo
  function fera(fam, o = {}) {
    if (!LISTA[fam] || !buffers[fam + '1']) fam = 'fera';
    if (!buffers[fam + '1']) { if (audio()) reserva.monstro(); return; }
    const v = (o.v || 1) * 1.15, at = o.atraso || 0;
    if (o.morre) { tocar(fam, v, at, .08, { taxa: 1.12, cai: 1.1, ate: 1.4, grupo: 'vinheta' }); tocar('queda', .9 * (o.v || 1), at + .75, .05, { grupo: 'vinheta' }); }
    else tocar(fam, v, at, .07, { ate: o.ate, grupo: o.grupo || 'monstro' });
  }
  // o monstro vem aí: a música some e o chão treme até ele aparecer. grau: 0 fraco, 1 médio, 2 forte, 3 chefe
  function entrada(grau, ms) {
    entrou = true; if (!ctx || !liberado) return; const s = ms / 1000; suspense = grau; calar('vinheta', .6);
    seguraLuta = ctx.currentTime + s + [1.8, 1.7, 1.5, 1.9][grau];
    if (grau > 1 && s > .5) { const d = Math.min(1.75, s - .05); tocar('tremor', grau > 2 ? 1.5 : 1.2, Math.max(0, s - 1.75), 0, { pula: 1.75 - d, grupo: 'monstro' }); }
    aplicar();
  }
  function impacto(grau, fam) {
    if (!entrou || !pode('impacto', 300)) return; // a luta já acabou
    const v = [.75, 1.1, 1.7, 2.1][grau]; abaixar([.6, .8, 1.4, 2.4][grau], grau > 1 ? .4 : .6, 'monstro');
    if (!tocar(['ent_fraco', 'ent_medio', 'ent_forte', 'ent_chefe'][grau], v, 0, 0, { grupo: 'monstro' }) && audio()) reserva.golpe();
    fera(fam, { v: [.75, 1, 1.35, 1.5][grau], atraso: [.55, .16, .3, .5][grau] });
  }
  // 0 fraca, 1 média, 2 forte, 3 épica. O grau é o do monstro; prêmio grande sobe a vinheta
  const degrau = (grau, { nv = 1, tes = 0 } = {}) => Math.min(3, Math.max(grau, nv > 2 || tes > 4 ? 3 : nv > 1 || tes > 3 ? 2 : tes > 2 ? 1 : 0));
  // golpe com a arma; peso de 0 a 1 conforme a força
  function ataque(tipo, peso = 0, atraso = 0) {
    if (!tocar(LISTA[tipo] ? tipo : 'pancada', 1 + peso * .4, atraso, .07, { taxa: 1.08 - peso * .16 }) && audio()) { reserva.golpe(); return; }
    if (peso > .35) tocar('peso', .5 + peso * .8, atraso + .08, .04);
  }

  return {
    carta() { if (pode('carta', 70)) som('carta', .7); },
    embaralhar() { if (pode('embaralhar', 400)) som('embaralhar', .6, 0, .03); },
    porta() {
      if (!pode('porta', 300)) return;
      som('porta', .85, 0, .04);
      tocar('rangido', .35, .08, .1);
    },
    golpe() { if (pode('golpe', 150)) som('golpe', 1, 0, .08); },
    // qualquer som pelo nome
    fx(nome, v = 1, atraso = 0) { if (LISTA[nome] && pode('fx' + nome, 120)) return tocar(nome, v, atraso, .04); },
    ataque, impacto, entrada,
    // luta vencida: golpes, o grito e a vinheta. golpes: [[arma, peso]]; quanto: 1 se é a minha luta
    // premio: { nv: níveis, tes: tesouros }; a vinheta cresce com o monstro e com o prêmio
    venceuLuta(golpes, grau, fams, quanto, semVinheta, premio = {}) {
      if (!pode('venceuLuta', 400)) return; const d = degrau(grau, premio), v = quanto === 1 ? 1 : .45, novaLuta = modo === 'luta';
      calar('vinheta', .3); golpes.slice(0, quanto === 1 ? 3 : 1).forEach(([a, p], i) => ataque(a, p * v, i * .13)); const t = Math.min(quanto === 1 ? 3 : 1, golpes.length) * .13 + .05;
      if (d) tocar('golpefinal', (.7 + d * .25) * v, t, .03, { grupo: 'vinheta' });
      fams.slice(0, d > 1 ? 2 : 1).forEach((f, i) => fera(f, { morre: true, v: (.7 + d * .15) * v, atraso: t + .12 + i * .25 }));
      if (semVinheta || novaLuta) return;
      const dur = [1.5, 2.2, 4.6, 6.2][d] * (quanto === 1 || !d ? 1 : .6), at = t + [.45, .6, .75, .75][d];
      abaixar(at + dur - .6, .08, 'vinheta', .7); if (!tocar(['vit_fraca', 'vit_media', 'vit_forte', 'vit_epica'][d], [.8, .9, 1.25, 1.5][d] * v, at, 0, { ate: quanto === 1 ? 0 : dur, grupo: 'vinheta' })) reserva.nivel();
    },
    degrau,
    perdeuLuta(fam, quanto) {
      if (!pode('perdeuLuta', 400)) return; const dur = quanto === 1 ? 5 : 3;
      ataque('pancada', .9); fera(fam, { v: .9, atraso: .05, ate: 1.8, grupo: 'vinheta' }); tocar('derrota_luta', quanto === 1 ? .7 : .4, .35, 0, { ate: dur, grupo: 'vinheta' });
      abaixar(dur - .4, .08, 'vinheta', .5);
    },
    reforco() { if (pode('reforco', 500)) { abaixar(1.2, .5); if (!tocar('reforco', 1, 0, 0)) reserva.alerta(); } },
    // acorde curto do golpe do Bardo
    acorde() { if (pode('acorde', 150) && audio()) [392, 494, 587, 784].forEach((n, i) => nota(n, .5, .09, i * .07, 'triangle')); },
    // alaúde do Bardo
    // ok: true ou false conforme o dado; espera: segundos até o resultado aparecer
    serenata(ok, espera = 1.3) { if (pode('serenata', 800)) { abaixar(espera + 1.3, .35); serenataS(ok, espera); } },
    // n: quantas cartas voltaram
    ressurreicao(n = 1) { if (pode('ressurreicao', 500)) { abaixar(1.3, .45); ressurreicaoS(Math.max(1, Math.min(3, n | 0))); } },
    // ilusão do Gnomo: magia curta e o rugido oco da família do monstro
    ilusao(fam) {
      if (!pode('ilusao', 500) || !audio()) return; if (!LISTA[fam] || !buffers[fam + '1']) fam = 'fera';
      abaixar(2, .4); tocar('magia', .75, 0, .04, { taxa: 1.15, ate: .8 }); nota(740, .5, .06, .05, 'sine', 370); if (!tocar(fam, fam === 'gigante' ? 1.6 : 1.1, .4, .03, { taxa: .8, ate: 2.2, via: longe() })) reserva.monstro();
    },
    traicao(atraso = 0) { if (pode('traicao', 500)) { abaixar(1.4, .5); tocar('traicao', .95, atraso, 0); } },
    dado() { if (pode('dado', 200)) som('dado', .85, 0, .08); },
    moedas() { if (pode('moedas', 150)) som('moedas', .7, 0, .08); },
    tesouro() {
      if (!pode('tesouro', 300)) return;
      if (tocar('trinco', .6, 0, .05)) tocar('moedas', .7, .14, .06); else reserva.moedas();
    },
    // quanto mais perto de ganhar o jogo (0 a 1), mais grandioso
    nivel(perto = 0) { if (!pode('nivel', 300)) return; const n = perto >= .8 ? 'nivel_c' : perto >= .5 ? 'nivel_b' : 'nivel'; abaixar(n === 'nivel_c' ? 3 : 1.2); if (n === 'nivel' || !tocar(n, .95, 0, 0, { grupo: 'vinheta' })) som('nivel', .7, 0, .02); },
    ruim() { if (pode('ruim', 250)) som('ruim', .6, 0, .02); },
    maldicao() { if (pode('maldicao', 300)) { abaixar(2.8); trombone(); } },
    furia() { if (pode('furia', 300) && !tocar('c_furia', .9, 0, .02)) furiaS(); },
    fraqueza() { if (pode('fraqueza', 300)) fraquezaS(); },
    fumaca() { if (pode('fumaca', 300)) fumacaS(); },
    morte() {
      if (!pode('morte', 500)) return;
      abaixar(2.2);
      tocar('queda', .8, 0, .05);
      som('morte', .75, .15, 0);
    },
    vez() { if (pode('vez', 500)) chamar(() => som('vez', .5, 0, 0)); },
    vitoria() { if (pode('vitoria', 1500)) { abaixar(10, .05); som2('vit_jogo', 'vitoria', 1.8); } },
    derrota() { if (pode('derrota', 1500)) { abaixar(4.6, .1); som2('derrota_luta', 'ruim', .9); } },
    clique() { if (pode('clique', 40)) som('clique', .45, 0, .08); },
    msg() { if (pode('msg', 200)) chamar(() => som('msg', .5, 0, .05)); },
    alerta() { if (pode('alerta', 400)) chamar(() => som('alerta', .55, 0, .03)); },
    alternar() {
      mudo = !mudo; try { localStorage.setItem('masmorrada.mudo', mudo ? '1' : '0'); } catch (e) { /* sem armazenamento */ }
      tocarMusica(); carregarLuta(); aplicarJa(); return mudo;
    },
    alternarMusica() {
      musicaOff = !musicaOff; try { localStorage.setItem('masmorrada.musica', musicaOff ? '0' : '1'); } catch (e) { /* sem armazenamento */ }
      tocarMusica(); carregarLuta(); aplicarJa(); return musicaOff;
    },
    // volume de 'efeitos' ou 'musica', de 0 a 1
    volume(k, v) {
      if (v == null) return vol[k];
      vol[k] = Math.max(0, Math.min(1, v)); try { localStorage.setItem('masmorrada.vol', JSON.stringify(vol)); } catch (e) { /* sem armazenamento */ }
      if (ctx) { if (k === 'efeitos') saida.gain.setTargetAtTime(vol.efeitos, ctx.currentTime, .03); else saidaM.gain.setTargetAtTime(vol.musica * VM, ctx.currentTime, .03); }
      if (k === 'musica') { tocarMusica(); carregarLuta(); aplicar(); }
      return vol[k];
    },
    clima: mudarClima, ambiente: mudarSala, fera,
    get _teste() { return { ctx, fim, saida, saidaM, modo, forca, faixa, fontes, gExp, gLuta, gTam, gCoro, gAbaixa, buffers, bLuta, bForte, LISTA }; },
    get mudo() { return mudo; },
    get musicaOff() { return musicaOff; }
  };
})();