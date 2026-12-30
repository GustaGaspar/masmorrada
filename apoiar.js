// Tela "Apoiar o jogo": doação por Pix. O servidor (servidor/pix.js) cria a cobrança no Mercado Pago e libera quando cai
(function (G) {
'use strict';
const MIN = 100, RAIZ = 'masmorradaApoio/';
const real = c => 'R$ ' + (c / 100).toFixed(2).replace('.', ',');
// ===== QR Code (modo byte, correção M, versões 1 a 16) =====
const ECC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28], BLO = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10], TOT = [0, 26, 44, 70, 100, 134, 172, 196, 242, 292, 346, 404, 466, 532, 581, 655, 733];
const ALIN = [0, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50], [6, 30, 54], [6, 32, 58], [6, 34, 62], [6, 26, 46, 66], [6, 26, 48, 70], [6, 26, 50, 74]];
const mul = (a, b) => { let r = 0; for (let i = 7; i >= 0; i--) { r = r << 1 ^ (r >> 7) * 0x11D; r ^= (b >> i & 1) * a; } return r; };
function correcao(D, n) {
  const g = Array(n).fill(0); g[n - 1] = 1; let raiz = 1;
  for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) { g[j] = mul(g[j], raiz); if (j + 1 < n) g[j] ^= g[j + 1]; } raiz = mul(raiz, 2); }
  const r = Array(n).fill(0);
  for (const b of D) { const k = b ^ r.shift(); r.push(0); g.forEach((c, i) => { r[i] ^= mul(c, k); }); }
  return r;
}
function qr(txt, mascara) {
  const B = [...new TextEncoder().encode(txt)]; let v = 1; while (v < 17 && TOT[v] - ECC[v] * BLO[v] < B.length + (v > 9 ? 3 : 2)) v++; if (v > 16) throw Error('texto grande demais');
  const cap = TOT[v] - ECC[v] * BLO[v], bits = []; const poe = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push(x >> i & 1); };
  poe(4, 4); poe(B.length, v > 9 ? 16 : 8); B.forEach(b => poe(b, 8)); poe(0, Math.min(4, cap * 8 - bits.length)); while (bits.length % 8) bits.push(0);
  const D = []; for (let i = 0; i < bits.length; i += 8) D.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let p = 0xEC; D.length < cap; p ^= 0xEC ^ 0x11) D.push(p);
  // blocos intercalados
  const nb = BLO[v], curto = Math.floor(cap / nb), longos = cap % nb, bl = []; let k = 0;
  for (let i = 0; i < nb; i++) { const n = curto + (i >= nb - longos ? 1 : 0), d = D.slice(k, k + n); k += n; bl.push([d, correcao(d, ECC[v])]); }
  const T = []; for (let i = 0; i <= curto; i++) bl.forEach(([d]) => { if (i < d.length) T.push(d[i]); }); for (let i = 0; i < ECC[v]; i++) bl.forEach(([, e]) => T.push(e[i]));
  // desenho fixo
  const n = 17 + 4 * v, M = Array.from({ length: n }, () => Array(n).fill(0)), F = Array.from({ length: n }, () => Array(n).fill(false)), s = (x, y, c) => { if (x >= 0 && y >= 0 && x < n && y < n) { M[y][x] = c ? 1 : 0; F[y][x] = true; } };
  for (let i = 0; i < n; i++) { s(6, i, i % 2 === 0); s(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [n - 4, 3], [3, n - 4]]) for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const d = Math.max(Math.abs(x), Math.abs(y)); s(cx + x, cy + y, d !== 2 && d !== 4); }
  const A = ALIN[v]; A.forEach((y, i) => A.forEach((x, j) => { if (i === 0 && j === 0 || i === 0 && j === A.length - 1 || i === A.length - 1 && j === 0) return; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) s(x + a, y + b, Math.max(Math.abs(a), Math.abs(b)) !== 1); }));
  const formato = m => { let r = m; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >> 9) * 0x537; const b = (m << 10 | r) ^ 0x5412, q = i => b >> i & 1;
    for (let i = 0; i <= 5; i++) s(8, i, q(i)); s(8, 7, q(6)); s(8, 8, q(7)); s(7, 8, q(8)); for (let i = 9; i < 15; i++) s(14 - i, 8, q(i));
    for (let i = 0; i < 8; i++) s(n - 1 - i, 8, q(i)); for (let i = 8; i < 15; i++) s(8, n - 15 + i, q(i)); s(8, n - 8, 1); };
  formato(0);
  if (v >= 7) { let r = v; for (let i = 0; i < 12; i++) r = r << 1 ^ (r >> 11) * 0x1F25; const b = v << 12 | r; for (let i = 0; i < 18; i++) { const a = n - 11 + i % 3, c = Math.floor(i / 3); s(a, c, b >> i & 1); s(c, a, b >> i & 1); } }
  let i = 0;
  for (let d = n - 1; d >= 1; d -= 2) { if (d === 6) d = 5; for (let w = 0; w < n; w++) for (let j = 0; j < 2; j++) { const x = d - j, y = (d + 1 & 2) === 0 ? n - 1 - w : w; if (!F[y][x] && i < T.length * 8) { M[y][x] = T[i >> 3] >> 7 - (i & 7) & 1; i++; } } }
  const MA = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2], ma = mascara == null ? 3 : mascara;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!F[y][x] && MA[ma](x, y) === 0) M[y][x] ^= 1;
  formato(ma); return M;
}
const qrSVG = t => { const M = qr(t), n = M.length; return `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="QR Code do Pix"><path fill="#000" d="${M.map((L, y) => L.map((c, x) => c ? `M${x} ${y}h1v1h-1z` : '').join('')).join('')}"/></svg>`; };

// ===== Tela =====
let antesNv = 0, total = 0, valor = 30, px = null, ouvePx = null, carregou = false, pedindo = '', relogio = 0;
const eu_ = () => ({ nome: localStorage.getItem('masmorrada.nome') || 'Você', sexo: localStorage.getItem('masmorrada.sexo') || 'm' });
const pinta = h => { clearInterval(relogio); abrir(`<div id="telaAp">${h}</div>`); $('caixa').classList.add('larga'); };
const VOLTAR = '<button onclick="telaInicio()">← Voltar</button>', dono = () => !!eu && eu.uid === Apoio.DONO;
const aberto = () => !!(Apoio.conf && agoraServ() - Apoio.conf.vivo < 15 * 60e3); // o servidor dá sinal a cada 4 min
async function tela() {
  if (!carregou) {
    pinta('<h3>❤️ Apoiar o jogo</h3><p class="sub">Carregando…</p>');
    try { await conectar(); carregou = true; } catch (e) { return pinta(`<h3>❤️ Apoiar o jogo</h3><p class="motivo">Não deu para conectar. Confira a internet e tente de novo.</p><div class="op"><button class="pri" onclick="Apoiar.tela()">Tentar de novo</button>${VOLTAR}</div>`); }
  }
  try { await Apoio.lerCfg(); } catch (e) { }
  if (eu) { Apoio.conta(); await ouvir(); }
  if (!$('telaAp') || $('telaOk')) return;
  if (px && px.estado === 'esperando' && px.ate > agoraServ()) return telaPix();
  const n = Apoio.meuNivel(), ab = aberto();
  pinta(`<h3>❤️ Apoiar o jogo</h3>
  <p class="sub">O Masmorrada é de graça e vai continuar sendo. Se quiser ajudar por Pix, <b>você escolhe o valor</b> e ganha na hora todos os brindes até ele. As doações somam. <b>Não dá nenhuma vantagem no jogo.</b></p>
  <div class="apBox"><div class="apVs">${[5, 10, 20, 30, 50].map(v => `<button data-v="${v}" onclick="Apoiar.mexe(${v})">R$ ${v}</button>`).join('')}<label class="apIn">R$ <input id="apV" type="text" inputmode="decimal" maxlength="6" aria-label="Outro valor" oninput="Apoiar.mexe(this.value,1)"></label></div>
  <p id="apDiz"></p><button class="pri" id="apVai" onclick="Apoiar.doar()">Doar</button></div>
  ${ab ? '' : '<p class="motivo">As doações estão fora do ar agora. Tente mais tarde.</p>'}
  <div class="apBr">${Apoio.BRINDES.map(([m, k, nome]) => `<div class="apC" data-min="${m}" onclick="Apoiar.mexe(Math.max(1,${m}-Apoiar.total/100))"><span class="apP">R$ ${m}</span><div class="apA">${amostra(k)}</div><small>${nome}</small></div>`).join('')}</div>
  <p class="sub">É preciso entrar com a conta Google, para os brindes ficarem guardados nela. O Pix é feito pelo Mercado Pago, que recebe o e-mail dessa conta. Menor de 18 anos: peça a um responsável.</p>
  <div class="op">${n >= 10 ? '<button onclick="telaConquistas()">Escolher minha aura</button>' : ''}${dono() ? '<button onclick="Apoiar.painel()">🔧 Apoiadores</button>' : ''}${VOLTAR}</div>`);
  mexe(valor);
}
// desenho de cada brinde na lista
function amostra(k) {
  const p = { ...eu_(), previa: true };
  if (k === 'selo') return '<i class="selAp"></i>'; if (k === 'nome') return `<b class="nAp">${esc(p.nome)}</b>`;
  if (k === 'dado') return `<i class="dadoM">${pips(5)}</i>`; if (k === 'moldura') return '<span class="molM"><i class="molAp"></i>⚔️ 🛡️</span>';
  return figHTML({ ...p, visual: k }, 'x') + (k === 'prisma' ? `<b class="nAp nArc">${esc(p.nome)}</b>` : '');
}
// a pessoa mexe no valor e a lista acende o que ela vai ganhar
function mexe(v, campo) {
  valor = Math.round((typeof v === 'number' ? v : parseFloat(String(v).replace(',', '.'))) * 100) / 100 || 0;
  const n = Apoio.meuNivel(), vai = Math.floor(total / 100 + valor + 1e-6), pode = valor >= 1 && valor <= 500; if (!campo) $('apV').value = String(valor).replace('.', ',');
  document.querySelectorAll('#telaAp [data-min]').forEach(e => { const m = +e.dataset.min; e.classList.toggle('tem', m <= n); e.classList.toggle('vem', m > n && pode && m <= vai); });
  document.querySelectorAll('#telaAp [data-v]').forEach(b => b.classList.toggle('on', +b.dataset.v === valor));
  const g = pode ? Apoio.BRINDES.filter(b => b[0] > n && b[0] <= vai).length : 0, prox = Apoio.BRINDES.find(b => b[0] > Math.max(n, vai));
  $('apDiz').innerHTML = !pode ? 'Escolha um valor de R$ 1 a R$ 500.' : (g ? `Você ganha <b>${g} brinde${g > 1 ? 's' : ''}</b>.` : n >= Apoio.MAX ? 'Você já tem todos os brindes. Obrigado de coração!' : 'Ajuda o jogo e conta para o próximo brinde.') + (prox ? ` Com mais ${real(prox[0] * 100 - total - Math.round(valor * 100))}: ${prox[2]}.` : '');
  const b = $('apVai'); b.textContent = pode ? 'Doar ' + real(Math.round(valor * 100)) : 'Doar'; b.disabled = !pode || !aberto();
}
// acompanha o meu Pix: o servidor escreve o código e, quando cai, avisa aqui
function ouvir() {
  if (ouvePx === eu.uid) return Promise.resolve(); ouvePx = eu.uid;
  db.ref(RAIZ + 'recibos/' + eu.uid).on('value', s => { total = Object.values(s.val() || {}).reduce((t, r) => t + r.centavos, 0); if ($('apVai')) mexe(valor); }, () => { });
  return new Promise(ok => db.ref(RAIZ + 'pix/' + eu.uid).on('value', s => { px = s.val(); Apoio.guarda('apoioPed', px && px.estado === 'esperando' ? '1' : ''); ok(); mudouPix(); }, () => { ouvePx = null; ok(); }));
}
const limpa = () => { px = null; db.ref(RAIZ + 'pix/' + eu.uid).remove().catch(() => { }); };
function mudouPix() {
  if (px && px.estado === 'pago') { limpa(); pedindo = ''; if ($('telaPix')) setTimeout(() => { if ($('telaPix')) obrigado(); }, 400); return; }
  if (px && px.cod === pedindo && $('telaPix')) {
    if (px.estado === 'esperando') { pedindo = ''; telaPix(); }
    else { const m = px.estado === 'muitos' ? 'Foram pedidos demais em pouco tempo. Tente de novo daqui a uma hora.' : 'O Mercado Pago não aceitou o pedido. Tente de novo mais tarde.'; limpa(); falhou(m); }
  }
}
const falhou = m => { pedindo = ''; pinta(`<h3>❤️ Doação por Pix</h3><p class="motivo">${m}</p><p class="sub">Nada foi cobrado.</p><div class="op"><button class="pri" onclick="Apoiar.tela()">Voltar</button></div>`); };
function obrigado() {
  const n = Apoio.meuNivel(), g = Apoio.novos(antesNv, n);
  pinta(`<h3 id="telaOk">❤️ Valeu pelo apoio!</h3><p>O Pix caiu${g ? ' e os seus brindes já estão na conta:' : '. Muito obrigado!'}</p>${g ? `<p class="apEsp"><b>${g}</b></p>` : ''}<div class="apNome"><span class="${n >= 50 ? 'nAp nArc' : n >= 5 ? 'nAp' : ''}">${esc(eu_().nome)}</span><i class="selAp"></i></div><div class="op">${n >= 10 ? '<button class="pri" onclick="telaConquistas()">Escolher minha aura</button>' : ''}${VOLTAR}</div>`);
}
async function pedir(c) {
  if (!(c >= MIN && c <= 50000)) return aviso('Escolha um valor entre R$ 1 e R$ 500.');
  if (pedindo) return; pedindo = 'abrindo';
  try {
    await garantirLogin(); Apoio.conta(); await ouvir();
    const cod = 'MSM' + novoCodigo(); pedindo = cod; antesNv = Apoio.meuNivel();
    pinta(`<div id="telaPix"><h3>❤️ Doação por Pix</h3><p class="apVal" style="text-align:center">${real(c)}</p><p class="sub">Criando o seu Pix…</p></div>`);
    await db.ref(RAIZ + 'pedidos/' + eu.uid).set({ cod, nome: limparNome(perfil().nome).slice(0, 14) || 'Jogador', centavos: c, email: eu.email, t: TS() });
    setTimeout(() => { if (pedindo === cod) { db.ref(RAIZ + 'pedidos/' + eu.uid).remove().catch(() => { }); if ($('telaPix')) falhou('O servidor do Pix demorou para responder. Tente de novo em alguns minutos.'); pedindo = ''; } }, 25000);
  } catch (e) { pedindo = ''; tela(); aviso(/popup|cancel/i.test(e.message + e.code) ? 'O login foi cancelado.' : 'Não deu para criar o Pix. Tente de novo.'); }
}
function telaPix() {
  const falta = () => { const s = Math.max(0, Math.round((px.ate - agoraServ()) / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  pinta(`<div id="telaPix"><h3>❤️ Doação por Pix</h3><div class="apPix"><div class="apQr">${qrSVG(px.codigo)}</div><div><p class="apVal">${real(px.centavos)}</p>
  <ol><li>Abra o app do seu banco e escolha <b>Pix</b>.</li><li>Leia o QR Code ou use o <b>copia e cola</b>.</li><li>Pagou? O brinde chega aqui em alguns segundos.</li></ol>
  <button class="pri" onclick="Apoiar.copiar(this)">📋 Copiar o código do Pix</button></div></div>
  <p class="apEsp">⏳ Esperando o pagamento… este código vale por <b id="apFalta">${falta()}</b>. Pode fechar o jogo: o brinde chega na sua conta do mesmo jeito.</p>
  <div class="op"><button onclick="Apoiar.desistir()">Desistir</button>${VOLTAR}</div></div>`);
  relogio = setInterval(() => { const e = $('apFalta'); if (!e || !px) return clearInterval(relogio); if (px.ate <= agoraServ()) { limpa(); return tela(); } e.textContent = falta(); }, 1000);
}
function copiar(b) {
  const t = px.codigo;
  (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { b.textContent = '✔ Copiado!'; setTimeout(() => { if (b.isConnected) b.innerHTML = ic('📋 Copiar o código do Pix'); }, 1800); }, () => prompt('Copie o código:', t));
}
// só esquece o código na tela: se a pessoa já pagou, o servidor libera assim mesmo
const desistir = () => { limpa(); tela(); };

// ===== Lista de apoiadores (só o dono) =====
let P = null;
async function painel() {
  if (!dono()) return; pinta('<h3>🔧 Apoiadores</h3><p class="sub">Carregando…</p>');
  try { const [b, c] = await Promise.all(['apoiadores', 'recibos'].map(k => db.ref(RAIZ + k).once('value'))); P = { apo: b.val() || {}, rec: c.val() || {} }; } catch (e) { return pinta(`<h3>🔧 Apoiadores</h3><p class="motivo">O banco recusou. As regras novas já foram publicadas?</p><div class="op">${VOLTAR}</div>`); }
  const A = Object.entries(P.apo).sort((a, b) => b[1].desde - a[1].desde), soma = u => Object.values(P.rec[u] || {}).reduce((s, r) => s + r.centavos, 0), total = Object.keys(P.rec).reduce((s, u) => s + soma(u), 0);
  pinta(`<h3>🔧 Apoiadores</h3><p class="sub">Servidor do Pix: <b>${aberto() ? '✔ no ar' : '✖ fora do ar'}</b> · ${A.length} apoiador${A.length === 1 ? '' : 'es'} · recebido <b>${real(total)}</b></p>
  <div class="apL">${A.map(([u, p]) => `<div><b class="v">${real(soma(u))}</b><span>${esc(p.nome)}<small>brindes até R$ ${p.nivel} · desde ${new Date(p.desde).toLocaleDateString('pt-BR')}</small></span><button class="mini" onclick="Apoiar.tirar('${esc(u)}',this)">Tirar brinde</button></div>`).join('') || '<p class="tag">Ninguém ainda.</p>'}</div>
  <div class="op"><button onclick="Apoiar.painel()">🔄 Atualizar</button><button onclick="Apoiar.tela()">Voltar</button></div>`);
}
// primeiro toque pergunta, o segundo confirma
async function tirar(u, b) {
  if (!b.dataset.sim) { b.dataset.sim = 1; b.textContent = 'Tirar mesmo?'; setTimeout(() => { if (b.isConnected && !b.disabled) { delete b.dataset.sim; b.textContent = 'Tirar brinde'; } }, 3500); return; }
  b.disabled = true; try { await db.ref(RAIZ + 'apoiadores/' + u).remove(); painel(); } catch (e) { aviso('O banco recusou: ' + e.message); painel(); }
}
G.Apoiar = { tela, mexe, doar: () => pedir(Math.round(valor * 100)), pedir, copiar, desistir, painel, tirar, qr, get total() { return total; } };
})(window);
