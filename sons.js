// Sons gerados por código (nada baixado)
const Som = (() => {
  let ctx = null, liberado = false, mudo = false, amb = null;
  try { mudo = localStorage.getItem('masmorrada.mudo') === '1'; } catch (e) { /* sem armazenamento */ }
  // o navegador só deixa tocar depois de um toque do jogador
  addEventListener('pointerdown', () => { liberado = true; ambiente(); }, { once: true });
  function audio() {
    if (mudo || !liberado) return null;
    try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch (e) { return null; }
    return ctx;
  }
  function ruido(dur, freq, q, vol, atraso = 0) {
    const a = audio(); if (!a) return;
    const n = a.sampleRate * dur | 0, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(a.destination); s.start(a.currentTime + atraso);
  }
  function nota(freq, dur, vol, atraso = 0, tipo = 'sine', ate) {
    const a = audio(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + atraso;
    o.type = tipo; o.frequency.setValueAtTime(freq, t); if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + .05);
  }
  // fundo de masmorra: vento grave e gotas de vez em quando
  function ambiente() {
    const a = audio(); if (!a || amb) return;
    const n = a.sampleRate * 4, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    let u = 0; for (let i = 0; i < n; i++) { u = (u + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = u * 3.5; }
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = b; s.loop = true; f.type = 'lowpass'; f.frequency.value = 260; g.gain.value = 0;
    g.gain.linearRampToValueAtTime(.06, a.currentTime + 3);
    s.connect(f); f.connect(g); g.connect(a.destination); s.start();
    const gota = setInterval(() => { if (!mudo && Math.random() < .3) nota(1400 + Math.random() * 900, .15, .025, 0, 'sine', 700); }, 1500);
    amb = { s, g, gota };
  }
  function pararAmbiente() {
    if (!amb) return;
    const { s, g, gota } = amb; amb = null; clearInterval(gota);
    try { g.gain.linearRampToValueAtTime(0, ctx.currentTime + .6); s.stop(ctx.currentTime + .7); } catch (e) { /* já parou */ }
  }
  return {
    carta() { ruido(.15, 1100, .8, .2); },
    porta() { nota(90, .5, .18, 0, 'sawtooth', 60); ruido(.4, 300, 1, .25); nota(220, .35, .05, .1, 'triangle', 140); },
    monstro() { nota(110, .7, .14, 0, 'sawtooth', 70); nota(147, .7, .08, .05, 'square', 90); },
    golpe() { ruido(.12, 800, 1, .4); nota(160, .2, .12, 0, 'square', 60); },
    dado() { for (let i = 0; i < 7; i++) ruido(.03, 2400, 3, .2, i * .07); },
    nivel() { [523, 659, 784].forEach((f, i) => nota(f, .4, .07, i * .08, 'triangle')); },
    ruim() { [330, 262, 196].forEach((f, i) => nota(f, .5, .07, i * .14, 'triangle')); },
    vez() { nota(660, .15, .05); nota(990, .2, .04, .08); },
    vitoria() { [523, 659, 784, 1047, 1319].forEach((f, i) => nota(f, .8, .08, i * .13, 'triangle')); },
    alternar() {
      mudo = !mudo; try { localStorage.setItem('masmorrada.mudo', mudo ? '1' : '0'); } catch (e) { /* sem armazenamento */ }
      if (mudo) pararAmbiente(); else ambiente();
      return mudo;
    },
    get mudo() { return mudo; }
  };
})();
