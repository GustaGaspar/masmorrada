// Música de cada carta de masmorra: composições próprias, tocadas nota por nota (sem arquivo de áudio)
const Temas = (() => {
  let C = null, R1 = null, D = null, K = 1; // contexto, ruído, saída da vez e volume do tema
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);
  function ruido() {
    if (R1) return R1; const n = C.sampleRate * 2, b = C.createBuffer(1, n, C.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return R1 = b;
  }
  // volume que sobe rápido e some
  function env(t, v, d, at = .006) { const g = C.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v * K, t + at); g.gain.exponentialRampToValueAtTime(.0001, t + d); return g; }
  // volume que sobe, segura e solta
  function seg(t, v, d, at, so) { const g = C.createGain(), f = Math.max(t + at, t + d - so); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * K, t + at); g.gain.setValueAtTime(v * K * .85, f); g.gain.linearRampToValueAtTime(0, f + so); return [g, f + so]; }
  function osc(tipo, f, t, fim, para) { const o = C.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(f, t); o.connect(para); o.start(t); o.stop(fim + .03); return o; }
  function filtro(tipo, f, q, para) { const x = C.createBiquadFilter(); x.type = tipo; x.frequency.value = f; x.Q.value = q; x.connect(para); return x; }

  // ---- percussão ----
  function chi(t, f, d, v, tipo = 'bandpass', q = 1) { const g = env(t, v, d, .002), x = filtro(tipo, f, q, g), s = C.createBufferSource(); s.buffer = ruido(); s.connect(x); g.connect(D); s.start(t, Math.random() * 1.5); s.stop(t + d + .02); }
  function tum(t, f, v, d = .28, cai = .45) { const g = env(t, v, d, .003), o = osc('sine', f, t, t + d, g); o.frequency.exponentialRampToValueAtTime(f * cai, t + d * .8); g.connect(D); }
  const chocalho = (t, v) => chi(t, 7500, .05, v, 'highpass');
  const caixa = (t, v) => { chi(t, 2300, .13, v, 'bandpass', .7); tum(t, 210, v * .5, .09); };
  const tamborim = (t, v) => { chi(t, 2600, .04, v, 'bandpass', 3); tum(t, 620, v * .5, .05, .8); };
  const conga = (t, f, v) => { tum(t, f, v, .2, .8); chi(t, f * 5, .02, v * .4); };
  function ferro(t, v, aberto) { const d = aberto ? .32 : .05; for (const [f, k] of [[4150, 1], [6230, .7], [8900, .4]]) { const g = env(t, v * k, d, .001); osc('sine', f, t, t + d, g); g.connect(D); } }
  function agogo(t, agudo, v) { const g = env(t, v, .16, .001), x = filtro('bandpass', agudo ? 1250 : 840, 5, g); osc('square', agudo ? 1180 : 790, t, t + .16, x); g.connect(D); }

  // ---- instrumentos ----
  function baixo(t, n, d, v) { const g = env(t, v, d, .008), x = filtro('lowpass', 520, 1, g); osc('triangle', hz(n), t, t + d, x); osc('sawtooth', hz(n), t, t + d, filtro('lowpass', 260, 1, g)); g.connect(D); }
  // corda dedilhada (violão, bandolim)
  function corda(t, n, d, v, brilho = 2600) { const g = env(t, v, d, .003), x = filtro('lowpass', brilho, .8, g); x.frequency.setValueAtTime(brilho, t); x.frequency.exponentialRampToValueAtTime(brilho * .25, t + d); osc('sawtooth', hz(n), t, t + d, x); osc('triangle', hz(n) * 1.002, t, t + d, x); g.connect(D); }
  // sanfona: duas palhetas um pouco desafinadas
  function sanfona(t, n, d, v) { const [g, f] = seg(t, v, d, .025, .06), x = filtro('lowpass', 2600, .6, g); osc('sawtooth', hz(n) * .996, t, f, x); osc('square', hz(n) * 1.004, t, f, x); g.connect(D); }
  function flauta(t, n, d, v, vib = 4) {
    const [g, f] = seg(t, v, d, .05, .09), o = osc('sine', hz(n), t, f, g), k = C.createGain(); k.gain.value = .22; k.connect(g); osc('triangle', hz(n) * 2, t, f, k);
    if (d > .3) { const l = C.createGain(); l.gain.setValueAtTime(0, t); l.gain.linearRampToValueAtTime(vib, t + .3); l.connect(o.frequency); osc('sine', 5.2, t, f, l); }
    g.connect(D); chi(t, hz(n) * 2, .07, v * .5, 'bandpass', 2);
  }
  function metal(t, n, d, v) { const [g, f] = seg(t, v, d, .03, .06), x = filtro('lowpass', 500, 1, g); x.frequency.setValueAtTime(500, t); x.frequency.linearRampToValueAtTime(2900, t + .06); x.frequency.linearRampToValueAtTime(1500, t + d); osc('sawtooth', hz(n), t, f, x); osc('sawtooth', hz(n) * 1.005, t, f, x); g.connect(D); }
  function sino(t, n, d, v) { for (const [m, k, q] of [[1, 1, 1], [2.76, .28, .45], [5.4, .1, .2]]) { const g = env(t, v * k, d * q, .002); osc('sine', hz(n) * m, t, t + d * q, g); g.connect(D); } }
  function orgao(t, L, d, v) { for (const n of L) { const [g, f] = seg(t, v, d, .008, .03), x = filtro('lowpass', 1800, .7, g); osc('square', hz(n), t, f, x); g.connect(D); } }
  function cama(t, L, d, v) { for (const n of L) { const [g, f] = seg(t, v, d, d * .3, d * .3), x = filtro('lowpass', 900, .5, g); osc('sawtooth', hz(n) * .997, t, f, x); osc('triangle', hz(n) * 1.003, t, f, x); g.connect(D); } }

  // acordes: baixo e três notas
  const AC = { G: [43, 59, 62, 67], Em: [40, 59, 64, 67], C: [36, 60, 64, 67], D: [38, 57, 62, 66], Am: [45, 57, 60, 64], F: [41, 57, 60, 65], A: [45, 57, 61, 64], E: [40, 56, 59, 64], Dm: [38, 57, 62, 65], B: [47, 59, 63, 66] };
  // melodia escrita como "nota/passos" (r = pausa), um texto por compasso
  const partitura = L => L.map(c => { const o = {}; let p = 0; for (const x of c.split(' ')) { const [n, d] = x.split('/'); if (n !== 'r') o[p] = [+n, +d]; p += +d; } o.fim = p; return o; });
  const SOL = [7, 9, 11, 0, 2, 4, 5]; // sol mixolídio: a segunda flauta vai uma terça abaixo
  const terca = n => { const i = SOL.indexOf(n % 12); if (i < 0) return n - 3; let k = n - 1; while (k % 12 !== SOL[(i + 5) % 7]) k--; return k; };

  // passo = segundos por passo; n = passos no compasso; toca(q, t, s): q = passo, s = { ac, m, d, volta, comp }
  const T = {
    // trio elétrico: metais, surdo e tamborim
    'Carnaval de Salvador': { passo: 60 / 126 / 4, n: 16, ac: 'G Em C D G Em Am D',
      mel: ['71/2 71/2 74/3 71/3 r/2 67/2 69/2', '71/3 67/3 r/2 64/2 67/2 71/4', '72/2 72/2 76/3 72/3 r/2 67/2 69/2', '74/3 72/3 r/2 69/2 72/2 74/4', '79/3 78/3 74/2 71/2 74/2 r/4', '76/3 74/3 71/2 67/2 71/2 r/4', '72/2 71/2 69/2 72/2 r/2 76/2 74/2 72/2', '74/4 r/2 69/2 72/2 71/2 69/2 r/2'],
      toca(q, t, s) {
        if (q === 4 || q === 12) tum(t, 78, .55, .34); if (q === 0 || q === 8) tum(t, 98, .3, .22); if (q === 14 && s.comp % 2) tum(t, 98, .3, .16);
        chocalho(t, q % 4 === 0 ? .1 : .055); if ([0, 2, 5, 7, 10, 11, 13].includes(q)) tamborim(t, .13); if ([3, 6, 10, 15].includes(q)) caixa(t, .1);
        if ([0, 3, 6, 10, 12].includes(q)) agogo(t, q % 4 !== 2, .035);
        if ([0, 6, 8, 14].includes(q)) baixo(t, s.ac[0] + (q === 6 ? 7 : 0), s.d * 3, .3);
        if ([2, 5, 8, 11, 14].includes(q)) s.ac.slice(1).forEach(n => corda(t, n + 12, .13, .035, 3400));
        if (s.m) { metal(t, s.m[0], s.m[1] * s.d * .85, .1); if (s.volta % 2) metal(t, s.m[0] - 12, s.m[1] * s.d * .85, .06); }
      } },
    // forró pé de serra: sanfona, zabumba e triângulo
    'São João de Campina Grande': { passo: 60 / 108 / 4, n: 16, ac: 'D D G C D G A D',
      mel: ['74/2 74/1 72/1 69/2 66/2 69/2 72/2 74/4', '78/2 76/1 74/1 72/2 69/2 72/2 69/2 66/4', '67/2 67/1 69/1 71/2 74/2 71/2 69/2 67/4', '72/2 72/1 71/1 72/2 76/2 74/2 72/2 69/4', '74/2 78/2 81/2 78/2 76/2 74/2 72/2 69/2', '71/2 74/2 79/2 74/2 71/2 69/2 67/4', '69/2 73/2 76/2 73/2 71/2 69/2 64/2 r/2', '66/2 69/2 74/2 72/2 74/4 r/4'],
      toca(q, t, s) {
        const z = q % 8; if (z === 0 || z === 3) tum(t, 74, z ? .4 : .55, .3); if (z === 6) { chi(t, 1900, .04, .16); tum(t, 240, .1, .05); }
        ferro(t, q % 4 === 2 ? .035 : .018, q % 4 === 2);
        if (z === 0 || z === 3 || z === 6) baixo(t, s.ac[0] + (z === 6 ? 7 : 0), s.d * 2.6, .28);
        if (q % 4 === 2) s.ac.slice(1).forEach(n => sanfona(t, n, s.d * 1.2, .022));
        if (s.m) { sanfona(t, s.m[0], s.m[1] * s.d * .92, .075); if (s.volta % 2) sanfona(t, s.m[0] + 12, s.m[1] * s.d * .92, .03); }
      } },
    // reggae do Maranhão: baixo redondo, guitarra no contratempo, flauta e vento
    'Lençóis Maranhenses': { passo: 60 / 74 / 4, n: 16, ac: 'Am F C G Am F G Am',
      mel: ['76/6 74/2 72/4 r/4', '69/6 72/2 r/8', '67/4 72/4 76/6 r/2', '74/8 71/4 r/4', '76/4 79/4 76/2 74/2 72/4', '69/4 72/4 77/4 76/4', '74/6 72/2 71/4 74/4', '72/4 69/8 r/4'],
      toca(q, t, s) {
        if (q === 8) { tum(t, 70, .55, .34); chi(t, 2600, .05, .12); } if (q % 2 === 0) chocalho(t, q % 4 ? .06 : .035);
        if (q === 4 || q === 12) { orgao(t, s.ac.slice(1), .11, .035); s.ac.slice(1).forEach(n => corda(t, n + 12, .1, .03, 3000)); } if (q === 6 || q === 14) orgao(t, s.ac.slice(1), .07, .016);
        const b = { 0: 0, 3: 0, 6: 7, 10: 12, 13: 7 }[q]; if (b != null) baixo(t, s.ac[0] + (s.ac[0] > 42 && b === 12 ? 0 : b), s.d * 3, .38);
        if (q === 0 && s.comp % 2 === 0) chi(t, 700, 5, .035, 'bandpass', .6);
        if (s.m) flauta(t, s.m[0], s.m[1] * s.d * .95, .1);
      } },
    // mata fechada: tambores, maracá, flauta grave e bichos
    'Floresta Amazônica': { passo: 60 / 96 / 4, n: 16, ac: 'Em Em G Em Am Em D Em',
      mel: ['64/4 67/2 69/2 71/6 r/2', '69/2 67/2 64/8 r/4', '67/4 71/2 74/2 71/4 69/4', '67/2 69/2 64/8 r/4', '69/4 72/4 76/4 74/2 72/2', '71/6 69/2 67/4 r/4', '69/2 74/2 69/2 66/2 62/4 r/4', '64/10 r/6'],
      toca(q, t, s) {
        if ([0, 3, 8, 11].includes(q)) tum(t, q % 8 ? 88 : 66, .5, .38, .6); if ([2, 5, 10, 13, 14].includes(q)) conga(t, q > 12 ? 260 : 195, .2);
        if (q % 2 === 0) chi(t, 5200, .07, q % 4 ? .05 : .09, 'highpass');
        if (q === 0) { baixo(t, s.ac[0], s.d * 12, .22); cama(t, [s.ac[0] + 12, s.ac[0] + 19], s.d * 17, .025); }
        if (s.m) flauta(t, s.m[0], s.m[1] * s.d * .95, .14, 5);
        if (Math.random() < .035) passaro(t);
      } },
    // tarantela em 6 por 8, com bandolim e pandeiro
    'Pizzaria de Brasília': { vol: 1.25, passo: 60 / 138 / 3, n: 12, ac: 'Am Am E Am Dm Am E Am',
      mel: ['76/1 77/1 76/1 72/2 69/1 72/1 74/1 72/1 69/3', '76/1 77/1 76/1 81/2 76/1 74/1 76/1 74/1 72/3', '71/1 72/1 71/1 68/2 64/1 68/1 71/1 74/1 76/3', '72/2 71/1 69/2 68/1 69/3 r/3', '77/1 76/1 74/1 74/2 69/1 74/1 76/1 77/1 81/3', '76/1 74/1 72/1 72/2 69/1 72/1 74/1 76/1 81/3', '80/1 81/1 80/1 76/2 74/1 71/1 72/1 74/1 71/3', '72/1 71/1 69/1 68/1 69/1 71/1 69/3 r/3'],
      toca(q, t, s) {
        chi(t, 6800, q % 3 ? .04 : .09, q % 3 ? .05 : .11, 'highpass'); if (q % 6 === 0) tum(t, 95, .4, .2);
        if (q % 6 === 0) baixo(t, s.ac[0] + (q ? 7 : 0) - (s.ac[0] + (q ? 7 : 0) > 47 ? 12 : 0), s.d * 2.4, .32); if (q % 6 === 3 || q % 6 === 5) s.ac.slice(1).forEach(n => corda(t, n, .16, .05, 2400));
        if (s.m) {
          const [n, d] = s.m; if (d < 3) corda(t, n, .28, .16, 4200); else for (let i = 0; i < d * 2; i++) corda(t + i * s.d / 2, n, .16, .11, 4200); // tremolo do bandolim
          if (s.volta % 2) sanfona(t, n - 12, d * s.d * .9, .035);
        }
      } },
    // banda de pífanos: duas flautas, caixa, zabumba e pratos
    'Feira de Caruaru': { passo: 60 / 116 / 4, n: 16, ac: 'G G F G C G D G',
      mel: ['79/2 79/2 77/1 79/1 74/2 77/2 74/2 71/4', '74/2 74/2 77/2 74/2 71/2 69/2 67/4', '69/2 72/2 77/2 72/2 69/1 72/1 69/2 65/4', '67/2 71/2 74/2 77/2 79/4 r/4', '76/2 79/2 76/1 74/1 72/2 76/2 72/2 67/4', '74/2 77/2 74/1 72/1 71/2 74/2 71/2 67/4', '69/2 74/2 78/2 74/2 72/2 69/2 66/4', '67/2 69/2 71/2 74/2 67/4 r/4'],
      toca(q, t, s) {
        const z = q % 8; if (z === 0 || z === 3 || z === 6) tum(t, z === 0 ? 70 : 84, z === 0 ? .55 : .35, .26);
        caixa(t, [0, 3, 6, 8, 11, 14].includes(q) ? .11 : .035); if (q % 4 === 2) chi(t, 5600, .16, .06, 'highpass');
        if (z === 0 || z === 3) baixo(t, s.ac[0], s.d * 2.6, .2);
        if (s.m) { const d = s.m[1] * s.d * .85; flauta(t, s.m[0], d, .11, 3); flauta(t, terca(s.m[0]), d, .075, 3); }
      } },
    // valsa gelada: caixinha de música e vento da serra
    'Geada de São Joaquim': { vol: 1.35, passo: 60 / 88 / 4, n: 12, ac: 'Em C G B Am Em B Em',
      mel: ['83/6 79/2 76/4', '84/6 79/2 76/4', '83/4 86/4 83/4', '78/8 r/4', '81/6 84/2 88/4', '83/6 79/2 76/4', '78/4 81/4 75/4', '76/8 r/4'],
      toca(q, t, s) {
        if (q === 0) { baixo(t, s.ac[0], s.d * 9, .26); cama(t, s.ac.slice(1), s.d * 13, .022); } if (q === 4 || q === 8) s.ac.slice(1).forEach(n => corda(t, n, .5, .035, 1500));
        if (q % 2 === 0) sino(t, s.ac[1 + [0, 1, 2, 1, 2, 1][q / 2]] + 12, .9, .035);
        if (q === 0 && s.comp % 2 === 0) chi(t, 1300, 4.5, .03, 'bandpass', 1.5); if (q === 4 || q === 8) chi(t, 8500, .12, .025, 'highpass');
        if (s.m) { sino(t, s.m[0], 1.8, .15); if (s.volta % 2) flauta(t, s.m[0] - 12, s.m[1] * s.d * .95, .05); }
      } },
    // vanerão: sanfona ligeira, violão e a brasa estalando
    'Churrascada Gaúcha': { passo: 60 / 122 / 4, n: 16, ac: 'C F G C Am Dm G C',
      mel: ['76/2 79/1 76/1 72/2 76/1 72/1 67/2 72/2 76/4', '77/2 81/1 77/1 72/2 77/1 72/1 69/2 72/2 77/4', '79/2 77/1 76/1 74/2 71/2 74/2 77/2 74/4', '76/2 74/1 72/1 71/1 72/1 74/2 72/4 r/4', '81/2 84/1 81/1 76/2 72/2 76/2 81/2 76/4', '77/2 81/1 77/1 74/2 69/2 74/2 77/2 74/4', '79/1 81/1 79/1 77/1 76/2 74/2 71/2 74/2 77/2 79/2', '84/2 79/2 76/2 79/2 72/4 r/4'],
      toca(q, t, s) {
        if (q % 4 === 0) { tum(t, 72, q % 8 ? .32 : .48, .22); baixo(t, s.ac[0] + (q % 8 ? 7 : 0) - (q % 8 && s.ac[0] > 40 ? 12 : 0), s.d * 3.2, .32); }
        if (q % 4 === 2) { s.ac.slice(1).forEach(n => corda(t, n, .15, .055, 2600)); chi(t, 1500, .05, .09); } if (q % 4 === 3) chocalho(t, .05);
        if (Math.random() < .16) chi(t + Math.random() * s.d, 1800 + Math.random() * 2600, .02, .1);
        if (s.m) { sanfona(t, s.m[0], s.m[1] * s.d * .85, .075); if (s.volta % 2) sanfona(t, s.m[0] - 12, s.m[1] * s.d * .85, .035); }
      } },
  };
  function passaro(t) { const f = 1700 + Math.random() * 1800, k = 2 + Math.random() * 3 | 0; for (let i = 0; i < k; i++) { const a = t + i * .11, g = env(a, .03, .09, .01), o = osc('sine', f, a, a + .09, g); o.frequency.exponentialRampToValueAtTime(f * (Math.random() < .5 ? 1.4 : .75), a + .08); g.connect(D); } }
  for (const x of Object.values(T)) { x.ac = x.ac.split(' ').map(k => AC[k]); x.mel = partitura(x.mel); }

  // toca o passo p do tema; na luta entram tambores de guerra por cima
  function tocar(nome, ctx, destino, p, t, luta) {
    const x = T[nome]; if (!x) return .2;
    if (C !== ctx) { C = ctx; R1 = null; } D = destino; K = x.vol || 1;
    const q = p % x.n, comp = (p / x.n | 0) % x.ac.length, volta = p / (x.n * x.ac.length) | 0, d = x.passo / (luta ? 1.1 : 1);
    // de quatro em quatro voltas a melodia descansa meio trecho, para não cansar
    const pausa = volta % 4 === 3 && comp < 4;
    x.toca(q, t, { ac: x.ac[comp], m: pausa ? null : x.mel[comp][q], d, volta, comp });
    if (luta) { const m = x.n / 2; if (q === 0 || q === m) tum(t, 58, .5, .3); if (q === m - 2 || q === x.n - 2 || q === x.n - 1) tum(t, 105, .28, .16); }
    return d;
  }
  return { tem: n => !!T[n], nomes: Object.keys(T), tocar, _T: T };
})();
if (typeof module !== 'undefined') module.exports = Temas;
