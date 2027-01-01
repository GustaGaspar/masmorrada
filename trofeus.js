// Prêmios zoeiros do fim: um por jogador, e a imagem para mandar aos amigos
const Trofeus = (() => {
  const v = (n, um, mais) => n === 1 ? um : mais.replace('#', n);
  // [ícone, título (homem|mulher), conta, quanto é normal, frase, só para quem tem mais]
  const LISTA = [
    ['😈', 'Maior Traidor|Maior Traidora', 'traiu', 1.5, n => v(n, 'sacaneou a mesa e dormiu bem', 'sacaneou a mesa # vezes e dormiu bem'), 1],
    ['🏃', 'Fujão da Rodada|Fujona da Rodada', 'fugiu', .8, n => v(n, 'viu o monstro e lembrou de um compromisso', 'viu o monstro e lembrou de # compromissos')],
    ['🙅', 'Mão de Vaca', 'recusou', 5, n => v(n, 'pediram ajuda e fingiu que não ouviu', 'negou ajuda # vezes sem nem piscar')],
    ['🎒', 'Carregado nas Costas|Carregada nas Costas', 'carregado', 1.6, n => v(n, 'precisou de babá para vencer uma luta', 'precisou de babá para vencer # lutas')],
    ['🤝', 'Babá da Mesa', 'ajudou', 1.7, n => v(n, 'salvou a pele de um coitado', 'salvou a pele dos outros # vezes')],
    ['📜', 'Ajuda com Boleto', 'cobrou', 1.8, n => v(n, 'ajudou, mas cobrou 1 tesouro', 'ajudou, mas cobrou # tesouros')],
    ['🌧️', 'Para-Raio de Desgraça', 'mal', 3.2, n => v(n, 'levou uma maldição na testa', 'levou # maldições na testa')],
    ['💥', 'Saco de Pancada', 'pego', .7, n => v(n, 'apanhou de um monstro na frente de todo mundo', 'apanhou de # monstros na frente de todo mundo')],
    ['💀', 'Freguês do Cemitério|Freguesa do Cemitério', 'morreu', .3, n => v(n, 'morreu e voltou só para reclamar', 'morreu # vezes, já tem vaga cativa')],
    ['🛝', 'Ladeira Abaixo', 'caiu', 2.2, n => v(n, 'perdeu 1 nível pelo caminho', 'perdeu # níveis pelo caminho')],
    ['🩲', 'Só de Meia', 'perdeu', 1.5, n => v(n, 'perdeu 1 item e a dignidade', 'perdeu # itens e a dignidade')],
    ['💰', 'Camelô da Masmorra', 'vendeu', 8, n => v(n, 'vendeu 1 item, sem nota', 'vendeu # itens, tudo sem nota')],
    ['🛋️', 'Mérito Zero', 'semLuta', 5.5, n => v(n, 'ganhou 1 nível sem encostar em monstro', 'ganhou # níveis sem encostar em monstro')],
    ['🧤', 'Mão Leve', 'roubou', .8, n => v(n, 'pegou emprestado e não devolve', 'pegou # coisas emprestadas e não devolve')],
    ['🚨', 'Ladrão de Galinha|Ladra de Galinha', 'flagrado', .6, n => v(n, 'foi roubar e todo mundo viu', 'foi roubar # vezes e todo mundo viu')],
    ['🎵', 'Lábia de Pagode', 'serenata', .7, n => v(n, 'cantou e um trouxa caiu', 'cantou e # trouxas caíram')],
    ['🎭', 'Crise de Identidade', 'mudou', 3.4, n => v(n, 'mudou de vida e não adiantou', 'mudou de vida # vezes e não adiantou')],
    ['🎁', 'Papai Noel à Força', 'doou', 2.6, n => v(n, 'doou 1 carta porque foi obrigado', 'doou # cartas, todas de má vontade')],
    ['🧺', 'Cliente da Cesta Básica', 'cesta', 3.2, n => v(n, 'comeu de graça uma vez', 'comeu de graça # vezes')],
    ['🎲', 'Dedo Podre', 'um', .6, n => v(n, 'precisava de 5 no dado e tirou 1', 'tirou 1 no dado # vezes')],
    ['🔄', 'Rolo na Feira', 'trocou', 1.6, n => v(n, 'fez um rolo e jura que saiu ganhando', 'fez # rolos e jura que saiu ganhando')],
    ['⚔️', 'Exército de Um Só', 'sozinho', 4.5, n => v(n, 'venceu uma luta sem pedir ajuda', 'venceu # lutas porque ninguém quis ajudar')],
  ];
  const FRACO = [['🪴', 'Planta da Mesa', 'enfeitou a sala e não incomodou ninguém'], ['🎬', 'Figurante', 'aparece nos créditos, bem no fim'], ['🍕', 'Veio pela Pizza', 'achou que ia ter comida'], ['💤', 'Sono Profundo', 'jogou de olho fechado'], ['👻', 'Ninguém Viu', 'há boatos de que estava na mesa'], ['🪑', 'Só Esquentou a Cadeira', 'a cadeira agradece']];
  // um prêmio por pessoa, sem repetir: primeiro o que cada um fez de mais fora do comum
  function premios(E) {
    const conta = (p, k) => (p.fez || {})[k] || 0, out = [], usado = new Set();
    const todos = LISTA.flatMap((t, q) => { const mx = Math.max(...E.jog.map(p => conta(p, t[2]))); return E.jog.map((p, i) => ({ i, q, n: conta(p, t[2]), top: conta(p, t[2]) === mx })); }).filter(x => x.n > 0 && (x.top || !LISTA[x.q][5]));
    todos.sort((a, b) => b.top - a.top || b.n / LISTA[b.q][3] - a.n / LISTA[a.q][3] || a.q - b.q || a.i - b.i);
    for (const x of todos) if (!out[x.i] && !usado.has(x.q)) { usado.add(x.q); const [e, t, , , f] = LISTA[x.q], T = t.split('|'); out[x.i] = { i: x.i, e, t: T[E.jog[x.i].sexo === 'f' && T[1] ? 1 : 0], d: f(x.n) }; }
    E.jog.forEach((p, i) => { if (!out[i]) { const [e, t, d] = FRACO[i % FRACO.length]; out[i] = { i, e, t, d }; } });
    return out;
  }
  const html = () => `<div class="premios q${E.jog.length}">${premios(E).map(x => `<div class="premio">${figHTML(E.jog[x.i], x.i)}<b>${x.e} ${x.t}</b><span>${esc(E.jog[x.i].nome)}</span><small>${x.d}</small></div>`).join('')}</div><div class="op"><button class="pri" onclick="Trofeus.tela()">📸 Mandar no WhatsApp</button></div>`;

  // ----- imagem -----
  const TIT = 'Skranji,"Trebuchet MS",sans-serif', TXT = '"Alegreya Sans","Segoe UI",sans-serif';
  const abre = u => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = u; });
  // quebra o texto em linhas de tamanho parecido
  function linhas(x, t, larg) { let L = quebra(x, t, larg), l = larg; while (L.length > 1 && (l -= 12) > larg * .5) { const M = quebra(x, t, l); if (M.length > L.length || M.some(s => x.measureText(s).width > l)) break; L = M; } return L; }
  // onde o desenho começa e acaba dentro da figura
  function miolo(im) {
    const k = 110 / im.width, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 110; c.height = Math.round(im.height * k); x.drawImage(im, 0, 0, c.width, c.height);
    const D = x.getImageData(0, 0, c.width, c.height).data; let a = c.width, b = c.height, d = 0, e = 0;
    for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) if (D[(j * c.width + i) * 4 + 3] > 40) { a = Math.min(a, i); d = Math.max(d, i + 1); b = Math.min(b, j); e = Math.max(e, j + 1); }
    return d ? { x: a / k, y: b / k, w: (d - a) / k, h: (e - b) / k } : { x: 0, y: 0, w: im.width, h: im.height };
  }
  function quebra(x, t, larg) { const L = ['']; for (const w of t.split(' ')) { const s = (L[L.length - 1] + ' ' + w).trim(); if (x.measureText(s).width > larg && L[L.length - 1]) L.push(w); else L[L.length - 1] = s; } return L; }
  function cabe(x, t, larg, px, f) { do x.font = `${px}px ${f}`; while (x.measureText(t).width > larg && --px > 18); }
  async function pintar() {
    const P = premios(E), V_ = vencedores(), n = P.length, cols = n === 2 || n === 4 ? 2 : 3, filas = Math.ceil(n / cols);
    const W = 1080, cw = (W - 60 - (cols - 1) * 20) / cols, ch = 575, topo = 250, H = topo + filas * (ch + 20) + 70;
    await Promise.all([document.fonts.load(`40px Skranji`), document.fonts.load(`700 30px "Alegreya Sans"`), document.fonts.load(`500 30px "Alegreya Sans"`), Vestir.esperar()].map(q => Promise.resolve(q).catch(() => { })));
    const [fundo, ...figs] = await Promise.all([abre((fundoSala().match(/url\(['"]?([^'")]+)/) || [])[1] || ''), ...E.jog.map(p => abre(Vestir.fig(p)))]);
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H;
    x.fillStyle = '#1c110a'; x.fillRect(0, 0, W, H);
    if (fundo) { const k = Math.max(W / fundo.width, H / fundo.height); x.drawImage(fundo, (W - fundo.width * k) / 2, (H - fundo.height * k) / 2, fundo.width * k, fundo.height * k); }
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(14,7,3,.88)'); g.addColorStop(.3, 'rgba(14,7,3,.45)'); g.addColorStop(1, 'rgba(14,7,3,.8)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.textAlign = 'center'; x.lineJoin = 'round';
    const txt = (t, a, b, cor, borda = 8) => { if (borda) { x.lineWidth = borda; x.strokeStyle = '#160b05'; x.strokeText(t, a, b); } x.fillStyle = cor; x.fillText(t, a, b); };
    x.font = `92px ${TIT}`; txt('MASMORRADA', W / 2, 112, '#ffcf5a', 14);
    const s = document.createElement('i'); s.innerHTML = txtVenceu(); cabe(x, s.textContent, W - 80, 50, TIT); txt(s.textContent, W / 2, 196, '#fff0cf', 10);
    // todos na mesma escala: o Anão continua baixinho
    const B = figs.map(i => i && miolo(i)), esc_ = Math.min(...B.filter(Boolean).map(b => Math.min(296 / b.h, (cw - 36) / b.w)));
    P.forEach((r, k) => {
      const f = k / cols | 0, naFila = Math.min(cols, n - f * cols), x0 = (W - naFila * cw - (naFila - 1) * 20) / 2 + (k % cols) * (cw + 20), y0 = topo + f * (ch + 20), m = x0 + cw / 2, p = E.jog[r.i], win = V_.includes(r.i);
      x.beginPath(); x.roundRect(x0, y0, cw, ch, 24); x.fillStyle = 'rgba(38,21,10,.86)'; x.fill(); x.lineWidth = win ? 8 : 4; x.strokeStyle = win ? '#ffcf5a' : '#a97a2c'; x.stroke();
      const im = figs[r.i], b = B[r.i]; if (im) x.drawImage(im, b.x, b.y, b.w, b.h, m - b.w * esc_ / 2, y0 + 312 - b.h * esc_, b.w * esc_, b.h * esc_);
      cabe(x, p.nome, cw - 40, 38, TIT); txt(p.nome, m, y0 + 356, '#fff0cf');
      x.font = `700 25px ${TXT}`; txt(win ? `Venceu no nível ${p.nivel}` : `Nível ${p.nivel}`, m, y0 + 388, win ? '#ffcf5a' : '#d8c3a0', 5);
      let px = 40, L; do { x.font = `${px}px ${TIT}`; L = linhas(x, r.t, cw - 36); } while ((L.length > 2 || L.some(t => x.measureText(t).width > cw - 36)) && --px > 24);
      const alto = px * 1.05; let y = y0 + 388 + (L.length > 1 ? alto + 4 : alto * 1.35); L.forEach((t, j) => txt(t, m, y + j * alto, '#ffb347')); y += (L.length - 1) * alto + 36;
      x.font = `500 27px ${TXT}`; linhas(x, r.d, cw - 36).slice(0, 3).forEach((t, j) => txt(t, m, y + j * 28, '#f6e6c8', 5));
    });
    x.font = `700 32px ${TXT}`; txt('Jogue de graça: gustagaspar.github.io/masmorrada', W / 2, H - 32, '#ffe28a', 8);
    return c;
  }
  let pronta = null, url = '';
  const nome = 'masmorrada.jpg', blob = (c, t) => new Promise(ok => c.toBlob(ok, t, .92));
  async function tela() {
    pronta = null;
    abrir(`<h3>📸 Foto da partida</h3><div id="foto" class="foto"><p class="sub">Revelando a foto…</p></div><div class="op" id="fotoOp"><button onclick="mostrarFim()">Voltar</button></div>`);
    $('caixa').classList.add('larga');
    try {
      const c = await pintar(), [jpg, png] = await Promise.all([blob(c, 'image/jpeg'), blob(c, 'image/png')]); if (!$('foto')) return;
      pronta = { png, arq: new File([jpg], nome, { type: 'image/jpeg' }) }; URL.revokeObjectURL(url); url = URL.createObjectURL(jpg);
      const manda = navigator.canShare && navigator.canShare({ files: [pronta.arq] }) && matchMedia('(pointer:coarse)').matches, copia = navigator.clipboard && navigator.clipboard.write && typeof ClipboardItem !== 'undefined';
      $('foto').innerHTML = `<img src="${url}" alt="Foto da partida com os prêmios">${!manda && copia ? `<p class="sub">Copie e cole na conversa do WhatsApp${matchMedia('(pointer:coarse)').matches ? '' : ' (Ctrl+V)'}.</p>` : ''}`;
      $('fotoOp').innerHTML = ic(`${manda ? '<button class="pri" onclick="Trofeus.mandar()">📤 Mandar</button>' : copia ? '<button class="pri" onclick="Trofeus.copiar(this)">📋 Copiar imagem</button>' : ''}<button onclick="Trofeus.baixar()">💾 Salvar</button><button onclick="mostrarFim()">Voltar</button>`);
    } catch (e) { if ($('foto')) $('foto').innerHTML = '<p class="sub">Não deu para montar a foto neste aparelho.</p>'; }
  }
  const mandar = () => navigator.share({ files: [pronta.arq] }).catch(e => { if (e.name !== 'AbortError') baixar(); });
  const copiar = b => navigator.clipboard.write([new ClipboardItem({ 'image/png': pronta.png })]).then(() => { b.innerHTML = ic('✔ Copiada!'); setTimeout(() => { if (b.isConnected) b.innerHTML = ic('📋 Copiar imagem'); }, 1800); }, baixar);
  function baixar() { const a = document.createElement('a'); a.href = url; a.download = nome; a.click(); aviso('Foto salva nos seus downloads.'); }
  return { premios, html, tela, pintar, mandar, copiar, baixar, LISTA };
})();
if (typeof module !== 'undefined') module.exports = Trofeus;
