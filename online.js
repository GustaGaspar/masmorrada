// ===== Online (Firebase do projeto hexastra) =====
// opc = { modo: '' | 'duplas' | 'trio' | 'coop', dif, curta } e times = { UID ou b0..b5: nº da dupla }, os dois escritos só pelo anfitrião
// masmorrada/COD = { host, nome, pub, rapida, esperam, bots, t, at, ini, lugares/UID {nome,sexo,t,on}, estado, acoes, chat, res/UID, pago/UID }
// masmorradaSalas (lista pública), masmorradaFila (partida rápida)
// o anfitrião roda as regras e os bots; os outros mandam ações para masmorrada/COD/acoes
const BANCO = 'https://hexastra-9b819-default-rtdb.firebaseio.com';
const H3 = 3 * 3600000;
let ON = null, db = null, eu = null, ultimoTxt = '', recebendo = false, offset = 0, conectando = null;
const MENU = { aba: 'rap', ref: null, fila: null };
const TS = () => firebase.database.ServerValue.TIMESTAMP;
const agoraServ = () => Date.now() + offset;
const carregar = s => new Promise((ok, er) => { const e = document.createElement('script'); e.src = s; e.onload = ok; e.onerror = er; document.head.appendChild(e); });
const novoCodigo = () => Array.from({ length: 5 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random() * 32 | 0]).join('');
function conectar() {
  return conectando = conectando || (async () => {
    const b = 'https://www.gstatic.com/firebasejs/10.12.2/';
    if (typeof firebase === 'undefined') { await carregar(b + 'firebase-app-compat.js'); await carregar(b + 'firebase-database-compat.js'); await carregar(b + 'firebase-auth-compat.js'); }
    if (!firebase.apps.length) firebase.initializeApp({ apiKey: 'AIzaSyAGnGDWjsBAe4B2L8UyX42WECaWkbm1NxE', authDomain: 'hexastra-9b819.firebaseapp.com', projectId: 'hexastra-9b819', databaseURL: BANCO });
    db = firebase.database();
    db.ref('.info/serverTimeOffset').on('value', s => { offset = s.val() || 0; });
    eu = await new Promise(ok => { const d = firebase.auth().onAuthStateChanged(u => { d(); ok(u); }); });
    if (eu) Apoio.conta();
  })().catch(e => { conectando = null; throw e; });
}
// login só com clique (popup precisa de gesto do usuário)
async function garantirLogin() {
  await conectar();
  if (!eu) { await firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider()); eu = firebase.auth().currentUser; if (eu) Apoio.conta(); }
}
async function entrarGoogle() { try { await garantirLogin(); desenharMenu(); } catch (e) { erroOn(e); } }

const limparNome = n => String(n || '').replace(/[<>]/g, '').trim().slice(0, 14);
// "Você" e "Jogador" não são nome de ninguém: na mesa com outras pessoas confundem
const semNome = n => !n || /^(voc[eê]|jogador)$/i.test(n);
function perfil() {
  const p = $('nNome') ? guardarPerfil() : { nome: localStorage.getItem('masmorrada.nome'), sexo: localStorage.getItem('masmorrada.sexo') || 'm' }, n = limparNome(p.nome);
  return { nome: semNome(n) ? limparNome(eu && (eu.displayName || '').split(' ')[0]) || 'Jogador' : n, sexo: p.sexo };
}
function salvarNome() { perfil(); }
const erroOn = e => {
  let t = (e && e.message) || String(e);
  if (/permission|PERMISSION/.test(t)) t = 'sem permissão no banco (as regras novas ainda não foram aplicadas?)';
  if (/popup/i.test(t)) t = 'o login foi cancelado ou bloqueado pelo navegador';
  const p = $('oErro'); t = 'Erro: ' + t;
  if (p) p.textContent = t; else abrir(`<p>${esc(t)}</p><div class="op"><button onclick="telaOnline()">Voltar</button></div>`);
};

// ===== Menu online: partida rápida e salas =====
function telaOnline(aba) {
  if (typeof aba === 'string') MENU.aba = aba;
  const pf = perfil();
  abrir(`<div id="menuOn"><h3>🌐 Jogar online</h3>
  <div class="mo-perfil"><span class="mo-av" id="moAv">${esc(pf.nome[0] || '?').toUpperCase()}</span>
    <label>Seu nome<input id="nNome" value="${esc(pf.nome)}" maxlength="14" oninput="$('moAv').textContent=(this.value.trim()[0]||'?').toUpperCase()" onchange="salvarNome()"></label>
    <label>Herói<select id="nSexo" onchange="perfil()"><option value="m" ${pf.sexo === 'm' ? 'selected' : ''}>♂ Homem</option><option value="f" ${pf.sexo === 'f' ? 'selected' : ''}>♀ Mulher</option></select></label>
    <div id="conta" class="mo-conta"></div></div>
  <div class="mo-abas">${[['rap', '⚡', 'Partida rápida', 'Acha gente na hora'], ['salas', '🏰', 'Salas', 'Crie ou entre numa mesa']].map(([k, i, t, d]) => `<button data-a="${k}" onclick="trocarAba('${k}')"><span>${i}</span><b>${t}</b><small>${d}</small></button>`).join('')}</div>
  <div id="aba" class="mo-aba"></div><p id="oErro" class="erro"></p>
  <div class="op"><button onclick="sairMenu()">← Voltar</button></div></div>`);
  desenharMenu();
  // a conta chegou depois: o campo sem nome ganha o da conta
  conectar().then(() => { const c = $('menuOn') && $('nNome'); if (c && semNome(limparNome(c.value)) && document.activeElement !== c) { c.value = perfil().nome; $('moAv').textContent = c.value[0].toUpperCase(); } desenharMenu(); }).catch(erroOn);
}
function sairMenu() { pararAba(); sairFila(); telaInicio(); }
function trocarAba(k) { pararAba(); MENU.aba = k; desenharMenu(); }
function pararAba() { if (MENU.ref) { MENU.ref.off(); MENU.ref = null; } }
function desenharConta() {
  const c = $('conta'); if (!c) return;
  if (!db) { c.innerHTML = '<small>Conectando…</small>'; return; }
  c.innerHTML = eu ? '<small class="mo-ok">● conectado</small>' : '<button class="pri" onclick="entrarGoogle()">Entrar com Google</button>';
}
function desenharMenu() {
  if (!$('menuOn')) return;
  desenharConta();
  document.querySelectorAll('.mo-abas button').forEach(b => b.classList.toggle('on', b.dataset.a === MENU.aba));
  pararAba();
  const a = $('aba'), ok = eu ? '' : 'disabled';
  if (!eu && db) { a.innerHTML = '<p class="mo-vazia">Entre com sua conta Google para jogar online.</p>'; return; }
  if (MENU.aba === 'rap') {
    if (MENU.fila) return mostrarFila();
    a.innerHTML = `<div class="mo-card mo-centro"><div class="mo-big">${icone('raio')}</div><p>Mesa de 3 ou 4 jogadores, partida curta: vence quem chegar ao <b>nível 8</b>, e todos podem ter <b>2 raças e 2 classes</b>.</p>
    <button class="pri grande" ${ok} onclick="entrarFila()">Procurar partida</button></div>`;
  } else {
    a.innerHTML = `<div class="mo-salas">
    <div class="mo-card"><h4>Salas abertas</h4><div id="lista" class="mo-lista"><p class="mo-vazia">Carregando…</p></div>
      <div class="mo-cod"><input id="oCod" maxlength="5" placeholder="CÓDIGO" onkeydown="if(event.key==='Enter')entrarSala(this.value)"><button ${ok} onclick="entrarSala($('oCod').value)">Entrar com código</button></div></div>
    <div class="mo-card"><h4>Criar sala</h4>
      <label class="mo-campo">Nome da sala<input id="sNome" maxlength="24" value="${esc('Sala de ' + perfil().nome)}"></label>
      <div class="mo-tipo"><label><input type="radio" name="sTipo" id="sPub" checked><span>${icone('globo')} Pública<small>aparece na lista</small></span></label>
      <label><input type="radio" name="sTipo"><span>${icone('cadeado')} Privada<small>só com o código</small></span></label></div>
      <button class="pri" ${ok} onclick="criarSala()">Criar sala</button></div></div>`;
    if (db && !MENU.ref) { MENU.ref = db.ref('masmorradaSalas').orderByChild('at').limitToLast(40); MENU.ref.on('value', s => listarSalas(s.val() || {}), () => listarSalas(null)); }
  }
}
function listarSalas(salas) {
  const l = $('lista'); if (!l) return;
  if (!salas) { l.innerHTML = '<p class="mo-vazia">Não deu para carregar as salas.</p>'; return; }
  const limite = agoraServ() - H3, ids = Object.keys(salas).filter(id => salas[id] && salas[id].at > limite).sort((a, b) => salas[b].at - salas[a].at);
  // limpa salas abandonadas (a regra só deixa apagar se passou de 3 h)
  Object.keys(salas).filter(id => !ids.includes(id)).forEach(id => { db.ref('masmorradaSalas/' + id).remove().catch(() => { }); db.ref('masmorrada/' + id).remove().catch(() => { }); });
  l.innerHTML = ids.length ? ids.map(id => { const s = salas[id], n = s.dentro || 1, v = s.vagas || 6, cheia = n >= v; return `<div class="mo-sala"><b>${esc(s.nome)}<small><span class="mo-vagas">${'<i class="on"></i>'.repeat(Math.min(n, v))}${'<i></i>'.repeat(Math.max(0, v - n))}</span> ${n}/${v}</small></b><button class="${cheia ? '' : 'pri'}" ${eu && !cheia ? '' : 'disabled'} onclick="entrarSala('${id}')">${cheia ? 'Cheia' : 'Entrar'}</button></div>`; }).join('')
    : '<p class="mo-vazia">Nenhuma sala aberta agora.<br>Crie uma ao lado!</p>';
}

// ===== Partida rápida: masmorradaFila/UID = { nome, sexo, t, v, sala } (sala = código que montaram para mim; 'eu' = estou montando) =====
async function entrarFila() {
  try { perfil(); await garantirLogin(); } catch (e) { return erroOn(e); }
  sairFila();
  const f = MENU.fila = { ref: db.ref('masmorradaFila/' + eu.uid), t0: Date.now(), relogio: 0, ocupado: false };
  mostrarFila();
  try {
    const pf = perfil();
    f.ref.onDisconnect().remove();
    await f.ref.set({ nome: pf.nome, sexo: pf.sexo, t: TS(), v: TS() });
  } catch (e) { if (MENU.fila === f) { sairFila(); desenharMenu(); erroOn(e); } return; }
  if (MENU.fila !== f) return;
  f.ref.child('sala').on('value', s => { const v = s.val(); if (MENU.fila !== f || !v || v === 'eu') return; sairFila(); entrarSala(v); });
  f.relogio = setInterval(() => {
    if (MENU.fila !== f) return;
    const seg = Math.floor((Date.now() - f.t0) / 1000), t = $('filaTempo');
    if (t) t.textContent = Math.floor(seg / 60) + ':' + String(seg % 60).padStart(2, '0');
    if (seg >= 30 && $('filaBot')) $('filaBot').classList.add('on');
    if (seg % 10 === 0) f.ref.child('v').set(TS()).catch(() => { });
    if (seg % 2 === 0) procurarGrupo(f);
  }, 1000);
}
function mostrarFila() {
  const a = $('aba'); if (!a || MENU.aba !== 'rap') return;
  a.innerHTML = `<div class="mo-card mo-centro"><div class="mo-big mo-gira">${icone('espadas')}</div><p>Procurando jogadores… <b id="filaTempo">0:00</b></p>
  <p class="sub" id="filaN"></p>
  <div class="op"><button onclick="sairFila();desenharMenu()">Cancelar</button><button id="filaBot" class="mo-some" onclick="sairFila();jogarComBots()">Completar com bots</button></div></div>`;
}
function sairFila() {
  const f = MENU.fila; if (!f) return; MENU.fila = null;
  clearInterval(f.relogio); f.ref.child('sala').off(); f.ref.onDisconnect().cancel(); f.ref.remove().catch(() => { });
}
// ninguém apareceu: partida curta local contra 3 bots
function jogarComBots() {
  const pf = perfil(), nb = [...NOMES_BOT].sort(() => Math.random() - .5).slice(0, 3);
  pararAba(); E = R.novoEstado([{ ...pf, bot: false }, ...nb.map(nome => ({ nome, bot: true }))], { curta: true, meta: 8 });
  fimMostrado = false; ultimoN = -1; fechar(); desenhar();
}
// o mais antigo da fila monta a mesa: 4 juntos, ou 2+ depois de 30 s
async function procurarGrupo(f) {
  if (f.ocupado) return; f.ocupado = true;
  try {
    const todos = (await db.ref('masmorradaFila').once('value')).val() || {}, meu = todos[eu.uid];
    if (MENU.fila !== f || !meu || meu.sala) return;
    const agora = agoraServ();
    const vivos = Object.keys(todos).filter(id => { const x = todos[id]; return x && !x.sala && agora - (x.v || x.t) < 30000; })
      .sort((a, b) => todos[a].t - todos[b].t || (a < b ? -1 : 1));
    if ($('filaN')) $('filaN').textContent = vivos.length > 1 ? `${vivos.length} na fila` : '';
    if (vivos[0] !== eu.uid || vivos.length < 2 || (vivos.length < 4 && agora - meu.t < 30000)) return;
    const tranca = await f.ref.child('sala').transaction(v => (v ? undefined : 'eu'));
    if (MENU.fila !== f || !tranca.committed) return;
    const cod = novoCodigo();
    await criarSalaBanco(cod, { rapida: true, nome: 'Partida rápida' });
    let n = 0;
    for (const id of vivos.slice(1, 4)) {
      try { const r = await db.ref('masmorradaFila/' + id + '/sala').transaction(v => (v ? undefined : cod)); if (r.committed) n++; } catch (e) { }
    }
    if (!n) { db.ref('masmorrada/' + cod).remove().catch(() => { }); if (MENU.fila === f) f.ref.child('sala').set(null).catch(() => { }); return; }
    await db.ref('masmorrada/' + cod + '/esperam').set(n);
    sairFila(); abrirSala(cod);
  } catch (e) { /* tenta de novo no próximo giro */ }
  finally { f.ocupado = false; }
}

// ===== Salas =====
async function criarSalaBanco(cod, o) {
  const pf = perfil(), nome = String(o.nome || 'Sala de ' + pf.nome).replace(/[<>]/g, '').trim().slice(0, 24);
  const sala = { host: eu.uid, nome, bots: 0, t: TS(), at: TS(), lugares: { [eu.uid]: { nome: pf.nome, sexo: pf.sexo, t: TS(), on: true } } };
  if (o.rapida) sala.rapida = true;
  if (o.pub) sala.pub = true;
  await db.ref('masmorrada/' + cod).set(sala);
  if (o.pub) { const r = db.ref('masmorradaSalas/' + cod); r.onDisconnect().remove(); await r.set({ nome, uid: eu.uid, at: TS(), dentro: 1, vagas: 6 }); }
}
async function criarSala() {
  try {
    perfil(); await garantirLogin();
    const cod = novoCodigo(), pub = !$('sPub') || $('sPub').checked;
    await criarSalaBanco(cod, { pub, nome: $('sNome') && $('sNome').value });
    abrirSala(cod);
  } catch (e) { erroOn(e); }
}
const lotacao = s => s.rapida ? 4 : 6;
const ordemLugares = l => Object.entries(l || {}).sort((a, b) => (a[1].t || 0) - (b[1].t || 0) || (a[0] < b[0] ? -1 : 1));
async function entrarSala(cod) {
  try {
    cod = (cod || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!cod) return;
    if ($('nNome')) perfil();
    await garantirLogin();
    const s = (await db.ref('masmorrada/' + cod).once('value')).val();
    if (!s || !s.host) throw new Error('essa sala não existe mais');
    if (agoraServ() - (s.at || s.t || 0) > H3) throw new Error('essa sala expirou');
    const jaNoJogo = s.estado && JSON.parse(s.estado).jog.some(p => p.uid === eu.uid), dentro = s.lugares && s.lugares[eu.uid];
    if (s.estado && !jaNoJogo) throw new Error('a partida dessa sala já começou');
    if (!jaNoJogo && !dentro && Object.keys(s.lugares || {}).length + (s.bots || 0) >= lotacao(s)) throw new Error('sala cheia');
    const pf = perfil();
    await db.ref(`masmorrada/${cod}/lugares/${eu.uid}`).update(dentro ? { on: true } : { nome: pf.nome, sexo: pf.sexo, t: TS(), on: true });
    // duas pessoas na última vaga: quem gravou depois sai
    if (!jaNoJogo && !dentro) {
      const d = (await db.ref('masmorrada/' + cod).once('value')).val() || {}, L = ordemLugares(d.lugares).map(([u]) => u);
      if (L.indexOf(eu.uid) >= lotacao(d) - (d.bots || 0)) { await db.ref(`masmorrada/${cod}/lugares/${eu.uid}`).remove(); throw new Error('sala cheia'); }
    }
    abrirSala(cod);
  } catch (e) { erroOn(e); }
}
// reabriu a página no meio de uma partida: volta sozinho para a mesa
const VOLTA = { cod: null, t: 0 };
async function voltarSozinho(cod) {
  VOLTA.cod = cod; clearTimeout(VOLTA.t);
  abrir(`<div id="voltando"><h3><span class="mo-gira">⚔️</span> Voltando para a mesa…</h3><p class="sub">Sala ${esc(cod)}</p><div class="op"><button onclick="VOLTA.cod=null;sairOnline()">Cancelar</button></div></div>`);
  const segue = () => VOLTA.cod === cod && !ON;
  let s;
  try {
    await conectar(); if (!segue()) return;
    if (!eu) { VOLTA.cod = null; return perguntarSala(cod); }
    s = (await db.ref('masmorrada/' + cod).once('value')).val();
  } catch (e) { if (segue()) VOLTA.t = setTimeout(() => segue() && voltarSozinho(cod), 3000); return; }
  if (!segue()) return;
  VOLTA.cod = null;
  const meu_ = s && s.host && ((s.lugares && s.lugares[eu.uid]) || (s.estado && JSON.parse(s.estado).jog.some(p => p.uid === eu.uid)));
  if (meu_ && agoraServ() - (s.at || s.t || 0) <= H3) return entrarSala(cod);
  sairOnline(); aviso('A mesa em que você estava já acabou.');
}
function perguntarSala(cod) {
  abrir(`<h3>Entrar na sala ${esc(cod)}?</h3><div class="op"><button class="pri" onclick="entrarSala('${esc(cod)}')">Entrar</button><button onclick="sairOnline()">Não</button></div><p id="oErro" class="erro"></p>`);
}
// ficou parado e um bot assumiu: mexer no jogo ou voltar para a aba já devolve o lugar
let voltouT = 0;
function voltarSeParado() {
  if (!ON || !E || E.fim || !eu || document.hidden || ON.vivo === false || Date.now() - voltouT < 3000) return;
  const p = E.jog.find(q => q.uid === eu.uid); if (!p || !p.parado) return;
  voltouT = Date.now(); voltarAJogar();
}
['pointerdown', 'pointermove', 'keydown'].forEach(k => document.addEventListener(k, voltarSeParado, { passive: true }));
addEventListener('focus', voltarSeParado);
document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (ON && ON.vivo === false && db && db.goOnline) db.goOnline(); voltarSeParado(); });
function abrirSala(cod) {
  pararAba(); sairFila();
  if (ON) desligarSala();
  ON = { cod, ref: db.ref('masmorrada/' + cod), host: false, hostUid: null, sala: { lugares: null, bots: 0 }, ouv: [], feitos: new Set(), offDesde: {}, criado: Date.now(), jogo: false };
  fimMostrado = false; ultimoN = -1; ultimoTxt = '';
  localStorage.setItem('masmorrada.sala', cod); Tela.endereco('?sala=' + cod);
  const ouvir = (k, fn, ev) => { const r = k === '.info/connected' ? db.ref(k) : ON.ref.child(k); r.on(ev || 'value', fn, () => { }); ON.ouv.push(r); };
  // presença: on = false quando a conexão cai
  ON.on = ON.ref.child('lugares/' + eu.uid + '/on');
  ouvir('.info/connected', s => {
    if (!ON || ON.cod !== cod) return;
    const v = !!s.val(), era = ON.vivo; ON.vivo = v;
    if (v) { ON.on.onDisconnect().set(false); ON.on.set(true).catch(() => { }); ON.voltouEm = Date.now(); if (era === false && ON.jogo) aviso('Conexão de volta!'); }
    else if (era && ON.jogo) aviso('Sem conexão. Tentando voltar…');
  });
  const campo = k => s => { if (!ON) return; ON.sala[k] = s.val(); mudouSala(); };
  ['nome', 'pub', 'rapida', 'esperam', 'bots', 'ini', 'opc', 'times'].forEach(k => ouvir(k, campo(k)));
  ouvir('host', s => {
    if (!ON) return;
    const antes = ON.hostUid; ON.hostUid = s.val(); ON.andou = Date.now(); const era = ON.host; ON.host = ON.hostUid === eu.uid;
    if (ON.host && !era) { if (antes) aviso('Você agora é o anfitrião da mesa.'); drenarAcoes(); }
    mudouSala();
  });
  ouvir('nicks', s => { if (!ON) return; ON.sala.nicks = s.val(); mudouSala(); });
  ouvir('lugares', s => { if (!ON) return; const l = s.val() || {}; presenca(ON.sala.lugares, l); ON.sala.lugares = l; mudouSala(); });
  ouvir('estado', s => {
    const t = s.val(); if (!ON || !t) return;
    const primeiro = !ON.jogo;
    // a mesa começou sem mim (sobrou gente na sala)
    if (primeiro && !JSON.parse(t).jog.some(p => p.uid === eu.uid)) { sairOnline(); return aviso('A mesa encheu e a partida começou sem você.'); }
    ON.jogo = true;
    if (t === ultimoTxt) return;
    const velho = E; ultimoTxt = t; ON.andou = Date.now(); recebendo = true; E = JSON.parse(t);
    if (velho && velho.fim && !E.fim && !E.jog.some(p => p.uid === eu.uid)) { recebendo = false; sairOnline(); return aviso('A revanche começou sem você.'); }
    Revanche.chegou(velho, E);
    if (primeiro || $('lobby')) fechar();
    desenhar(); recebendo = false;
    if (primeiro) drenarAcoes();
  });
  ouvir('acoes', acaoChegou, 'child_added');
  Chat.ligar(cod);
}
function desligarSala() {
  if (!ON) return;
  ON.ouv.forEach(r => r.off()); ON.on.onDisconnect().cancel();
  Chat.desligar();
}
// só o anfitrião aplica as ações que chegam
function acaoChegou(sn) {
  if (ON && ON.host && !E && !ON.jogo) {
    const a = sn.val(); if (!a || a.t !== 'time' || ON.feitos.has(sn.key)) return;
    ON.feitos.add(sn.key); sn.ref.remove().catch(() => { });
    if ((ON.sala.lugares || {})[a.uid]) moverTime(a.uid);
    return;
  }
  if (!ON || !ON.host || !E || ON.feitos.has(sn.key)) return;
  // com o relógio desta página parado (aba escondida), a sonda fica sem resposta e outro assume
  if ((sn.val() || {}).t === 'sonda' && Date.now() - (ON.tique || 0) > 4000) return;
  if (acordou()) return;
  ON.feitos.add(sn.key);
  const a = sn.val(); sn.ref.remove().catch(() => { });
  if (!a || a.t === 'sonda') return;
  const j = E.jog.findIndex(p => p.uid === a.uid); if (j < 0) return;
  delete a.uid; a.j = j;
  const voltou = !!E.jog[j].ausente; if (voltou) voltouHumano(j);
  if (a.t === 'revanche') { Revanche.aceitou(E.jog[j].uid); return; }
  if (a.t === 'visual') { E.jog[j].visual = typeof a.v === 'string' && (a.v === 'platina' || Apoio.AURAS[a.v]) ? a.v : ''; desenhar(); return; }
  // jogada estragada de um convidado não pode deixar a mesa pela metade
  const antes = JSON.stringify(E); let erro = 'só voltou';
  if (a.t !== 'voltei') try { erro = R.aplicar(E, a, agoraServ()); } catch (e) { E = JSON.parse(antes); erro = 'jogada inválida'; }
  if (!erro || voltou) { desenhar(); passo(); }
}
function drenarAcoes() { if (ON && ON.host && E) ON.ref.child('acoes').once('value').then(s => s.forEach(acaoChegou)).catch(() => { }); }
// avisos de quem caiu ou voltou
function presenca(antes, depois) {
  const ligado = l => !!l && l.on !== false;
  Object.keys({ ...(antes || {}), ...depois }).forEach(u => {
    if (u === eu.uid) return;
    const a = antes && ligado(antes[u]), d = ligado(depois[u]), nome = (depois[u] || (antes && antes[u]) || {}).nome || 'Alguém';
    if (!d && ON.offDesde[u] == null) ON.offDesde[u] = Date.now();
    if (d) delete ON.offDesde[u];
    if (!antes) return;
    if (a && !d) aviso(`${nome} saiu`);
    else if (!a && d && antes[u]) aviso(`${nome} voltou`);
  });
}
const ESPERA_VOLTA = 60000;
// sem internet (ou acabou de voltar): espera saber quem é o anfitrião antes de mexer no jogo
const semRede = () => !!ON && (ON.vivo === false || Date.now() - (ON.voltouEm || 0) < 1500 || acordou());
const ler = r => Promise.race([r.get ? r.get() : r.once('value'), new Promise((_, nao) => setTimeout(() => nao(Error('demorou')), 6000))]);
// a página do anfitrião ficou congelada (celular bloqueado): antes de mexer no jogo, confere no banco se a mesa ainda é dele
function acordou() {
  const t = Date.now(), gelou = ON.tique && t - ON.tique > 10000; ON.tique = t;
  if (gelou && ON.host && ON.jogo && !ON.confere) { ON.confere = true; conferirMesa(ON); }
  return !!ON.confere;
}
function conferirMesa(on) {
  ler(on.ref.child('host')).then(s => {
    if (ON !== on) return;
    on.confere = false; on.tique = Date.now();
    if (s.val() === eu.uid) { drenarAcoes(); passo(); } else on.host = false;
  }).catch(() => setTimeout(() => ON === on && conferirMesa(on), 1500));
}
// a mesa está quieta: manda uma sonda que todo anfitrião acordado apaga na hora; se ela ficar lá, ele congelou e eu assumo
async function sondar() {
  const on = ON, velho = on.hostUid, andou = on.andou, p = eu.uid + Date.now(); on.sonda = true;
  try {
    await on.ref.child('acoes').push({ t: 'sonda', uid: eu.uid, p });
    await new Promise(r => setTimeout(r, 8000));
    const s = (await ler(on.ref.child('acoes'))).val() || {};
    if (ON === on && !semRede() && on.hostUid === velho && on.andou === andou && Object.values(s).some(x => x.p === p)) await on.ref.child('host').transaction(v => (v === velho ? eu.uid : undefined));
  } catch (e) { /* sem rede: tenta de novo depois */ }
  on.sondou = Date.now(); on.sonda = false;
}
function voltouHumano(j) { const p = E.jog[j]; p.bot = false; delete p.ausente; delete p.parado; delete p.caiu; E.log.push(`${p.nome} voltou para a mesa.`); }
function mudouSala() {
  if (!ON || ON.jogo || !ON.sala.lugares) return;
  const lug = ON.sala.lugares, n = Object.keys(lug).length;
  if (ON.host && ON.sala.pub) db.ref('masmorradaSalas/' + ON.cod).update({ dentro: n + (ON.sala.bots || 0), at: TS() }).catch(() => { });
  // não fecha a troca de nome nem as configurações quando alguém entra ou sai
  if (ON.viu && !$('lobby') && $('fundo').classList.contains('on')) return;
  desenharSala();
}
// nome posto pelo anfitrião vale até a pessoa trocar o próprio nome
function nomeSala(u) {
  const l = (ON.sala.lugares || {})[u] || {}, k = (ON.sala.nicks || {})[u];
  return String(k && k.n && k.de === l.nome ? k.n : l.nome || '').trim();
}
// troca o nome dentro da sala, antes de a partida começar (o anfitrião troca o de qualquer um)
function trocarNome(u = eu.uid) {
  if (!ON || ON.jogo || (u !== eu.uid && !ON.host)) return;
  const meuNome = u === eu.uid, atual = nomeSala(u);
  abrir(`<div id="trocaNome"><h3>✏️ ${meuNome ? 'Trocar nome' : 'Trocar nome de ' + esc(atual)}</h3><form onsubmit="event.preventDefault();salvarNomeSala('${esc(u)}')"><input id="nNovo" value="${esc(atual || (meuNome ? perfil().nome : ''))}" maxlength="14" autocomplete="off" aria-label="${meuNome ? 'Seu nome' : 'Novo nome'}"><p id="oErro" class="erro"></p>
  <div class="op"><button type="submit" class="pri">Salvar</button><button type="button" onclick="desenharSala()">Cancelar</button></div></form></div>`);
  $('nNovo').focus(); $('nNovo').select();
}
async function salvarNomeSala(u = eu.uid) {
  if (!ON || ON.jogo) return;
  const n = limparNome($('nNovo').value); if (semNome(n)) { $('oErro').textContent = n ? 'Escolha outro nome.' : 'Digite um nome.'; return; }
  try {
    const l = (ON.sala.lugares || {})[u];
    if (u !== eu.uid) { if (l && ON.host) await ON.ref.child('nicks/' + u).set({ n, de: l.nome }); }
    else {
      // o espaço no fim marca a troca quando a pessoa volta ao nome que já tinha
      if (n !== nomeSala(u)) await ON.ref.child('lugares/' + u + '/nome').set(l && l.nome === n ? n + ' ' : n);
      localStorage.setItem('masmorrada.nome', n);
    }
    if (ON && !ON.jogo) desenharSala();
  } catch (e) { erroOn(e); }
}
// ===== Modo da sala: o anfitrião escolhe; nas duplas cada um troca de time =====
const opcSala = () => { const o = (ON && ON.sala.opc) || {}; return { modo: !ON.sala.rapida && MODOS[o.modo] ? o.modo : '', dif: DIF_NOME[o.dif] ? o.dif : 'normal', curta: !!o.curta }; };
function mudarOpc(k, v) { if (!ON || !ON.host || ON.jogo) return; ON.ref.child('opc').set({ ...opcSala(), [k]: v }).catch(erroOn); }
function modoSala(k) { mudarOpc('modo', k); }
// quem joga: os ligados, por ordem de chegada, até lotar
const naMesa = () => ordemLugares(ON.sala.lugares).filter(([, l]) => l.on !== false).slice(0, lotacao(ON.sala));
// lugares na ordem da mesa: gente ligada e depois os bots (b0, b1…)
function chavesSala() {
  const s = ON.sala, gente = naMesa().map(([u]) => u);
  return [...gente, ...Array.from({ length: Math.min(s.bots || 0, lotacao(s) - gente.length) }, (_, i) => 'b' + i)];
}
// a dupla de cada lugar: vale o que foi escolhido; quem sobra completa as duplas
const tamSala = () => ({ duplas: 2, trio: 3 })[opcSala().modo] || 0;
function timesSala(ch) {
  const tam = tamSala() || 2, nt = Math.max(2, Math.ceil(ch.length / tam)), T = Array.from({ length: nt }, () => []), pref = ON.sala.times || {}, sem = [], r = {};
  ch.forEach(k => { const t = pref[k]; if (t != null && t >= 0 && t < nt && T[t].length < tam) { T[t].push(k); r[k] = t; } else sem.push(k); });
  T.forEach((L, t) => { while (L.length < tam && sem.length) { const k = sem.shift(); L.push(k); r[k] = t; } });
  return r;
}
// passa o lugar para a próxima dupla, trocando com alguém de lá (de preferência um bot)
function moverTime(k) {
  if (!ON || !ON.host || ON.jogo) return;
  const ch = chavesSala(), at = timesSala(ch), tam = tamSala() || 2, nt = Math.max(2, Math.ceil(ch.length / tam)); if (at[k] == null) return;
  const de = at[k], para = (de + 1) % nt, la = ch.filter(x => at[x] === para), troca = la.find(x => x.length < 4) || la[la.length - 1];
  at[k] = para; if (troca && la.length >= tam) at[troca] = de;
  ON.ref.child('times').set(at).catch(erroOn);
}
function trocarTime(k) {
  if (!ON || ON.jogo) return;
  if (ON.host) moverTime(k);
  else if (k === eu.uid) ON.ref.child('acoes').push({ t: 'time', uid: eu.uid }).catch(erroOn);
}
function desenharSala() {
  ON.viu = true;
  const s = ON.sala, lug = Object.entries(s.lugares || {}).sort((a, b) => (a[1].t || 0) - (b[1].t || 0)), bots = s.bots || 0;
  const on = lug.filter(([, l]) => l.on !== false).length;
  const opc = opcSala(), chs = chavesSala(), tam = tamSala(), tms = tam ? timesSala(chs) : {}, corT = t => tam === 3 && t === 1 ? 'Vermelho' : TIMES[t][0];
  // nas duplas, a etiqueta do lugar troca de dupla (a sua, ou qualquer uma se você é o anfitrião)
  const fita = k => tms[k] == null ? '' : `<button class="mini tmE tm${tms[k]}" ${k === eu.uid || ON.host ? `onclick="trocarTime('${esc(k)}')" title="Trocar de time"` : 'disabled'}><i></i>${corT(tms[k])}</button>`;
  const vaga = (ic, nome, tag, cls, bt) => `<div class="mo-lugar ${cls || ''}"><span class="mo-av">${ic}</span><b>${nome}</b><small>${tag || ''}</small>${bt || ''}</div>`;
  Apoio.olhar(lug.map(([u]) => u));
  const pessoas = lug.map(([u, l]) => vaga(l.sexo === 'f' ? '♀' : '♂', `<span class="${Apoio.cl({ uid: u })}">${esc(nomeSala(u))}</span>${Apoio.selo({ uid: u })}`, [u === ON.hostUid && !s.rapida ? '👑 anfitrião' : '', u === eu.uid ? 'você' : '', l.on === false ? 'caiu' : ''].filter(Boolean).join(' · '), (l.on === false ? 'off' : '') + (u === eu.uid ? ' eu' : ''), fita(u) + ((u === eu.uid || ON.host) && !s.rapida ? `<button class="mini mo-lapis" onclick="trocarNome('${esc(u)}')" title="Trocar nome">✏️<span> Trocar nome</span></button>` : '')));
  if (s.rapida) {
    const total = 1 + (s.esperam || 0);
    abrir(`<div id="lobby"><h3>⚡ Partida rápida</h3><p class="sub"><span class="mo-gira">⚔️</span> Preparando a mesa… ${on} de ${total}</p>
    <div class="mo-mesa">${pessoas.join('')}${vaga('…', 'chegando', '', 'vazio').repeat(Math.max(0, total - lug.length))}</div>
    <div class="op"><button onclick="sairOnline()">Cancelar</button></div></div>`);
    return;
  }
  const link = location.origin + location.pathname + '?sala=' + ON.cod, cheio = lug.length + bots >= 6, mesa = chs.length, M = MODOS[opc.modo];
  const falta = mesa < 2 ? 'Precisa de pelo menos 2 na mesa (ponha um bot ou chame alguém).' : opc.modo === 'duplas' && mesa !== 4 && mesa !== 6 ? `Duplas precisa de 4 ou 6 na mesa (tem ${mesa}): ponha ou tire um bot.` : opc.modo === 'trio' && mesa !== 6 ? `Trio precisa de 6 na mesa (tem ${mesa}): complete com bots.` : '';
  // o anfitrião escolhe o modo; os outros só veem
  const escolha = ON.host ? `${botoesModo(opc.modo, 'modoSala')}<div class="mo-opc">${opc.modo === 'coop' ? `<label>Dificuldade <select onchange="mudarOpc('dif',this.value)">${Object.entries(DIF_NOME).map(([k, v]) => `<option value="${k}" ${k === opc.dif ? 'selected' : ''}>${v}</option>`).join('')}</select></label>` : ''}<label class="chk"><input type="checkbox" ${opc.curta ? 'checked' : ''} onchange="mudarOpc('curta',this.checked)"> Partida curta (${txtCurta(opc.modo)})</label></div>`
    : `<p class="mo-modo"><b>${M[0]} ${M[1]}</b>${opc.modo === 'coop' ? ' · ' + DIF_NOME[opc.dif] : ''}${opc.curta ? ' · partida curta' : ''}<br><small>${M[2]}${tam ? ' Toque na sua etiqueta para trocar de time.' : ''}</small></p>`;
  // no celular o botão de iniciar fica no rodapé, sempre à vista
  const noCel = !!(window.Movel && Movel.on), bIniciar = `<button class="pri grande" ${falta ? 'disabled' : ''} onclick="iniciarOnline()">⚔️ Iniciar partida</button>`;
  abrir(`<div id="lobby"><h3>${esc(s.nome || 'Sala ' + ON.cod)}</h3>
  <div class="mo-convite"><div><small>${s.pub ? '🌍 sala pública' : '🔒 sala privada'} · código</small><b class="mo-codigo">${ON.cod}</b></div>
  <button onclick="copiarLink('${esc(link)}',this)">📋 Copiar convite</button></div>
  ${escolha}
  <div class="mo-mesa">${pessoas.join('')}${Array.from({ length: bots }, (_, i) => vaga('🤖', 'Bot', fita('b' + i) + (ON.host ? `<button class="mini" onclick="ON.ref.child('bots').set(${bots - 1})">tirar</button>` : ''), 'bot')).join('')}
  ${cheio ? '' : ON.host ? `<button class="mo-lugar vazio mo-add" onclick="ON.ref.child('bots').set(${bots + 1})"><span class="mo-av">+</span><b>Pôr bot</b><small>vaga livre</small></button>` + vaga('', 'vaga livre', '', 'vazio').repeat(Math.max(0, 5 - lug.length - bots)) : vaga('', 'vaga livre', '', 'vazio').repeat(6 - lug.length - bots)}</div>
  ${ON.host ? `${noCel ? '' : `<div class="op">${bIniciar}</div>`}${falta ? `<p class="sub">${falta}</p>` : ''}` : '<p class="sub"><span class="mo-gira">⏳</span> Esperando o anfitrião iniciar…</p>'}
  <div class="op">${noCel && ON.host ? bIniciar : ''}<button onclick="telaMenu()">⚙️ Configurações</button><button onclick="sairOnline()">Sair da sala</button></div></div>`);
}
function copiarLink(t, b) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { b.innerHTML = ic('✔ Copiado!'); setTimeout(() => { if (b.isConnected) b.innerHTML = ic('📋 Copiar convite'); }, 1800); }, () => prompt('Copie o link:', t)); }
function iniciarOnline(deNovo) {
  if (!ON || !ON.host || ON.jogo) return;
  const s = ON.sala, lug = naMesa();
  const nb = [...new Set([...(deNovo || []), ...[...NOMES_BOT].sort(() => Math.random() - .5)])], nBots = s.rapida ? 4 - lug.length : Math.min(s.bots || 0, 6 - lug.length);
  const cfg = lug.map(([u, l]) => ({ nome: nomeSala(u), sexo: l.sexo, bot: false, uid: u })).concat(Array.from({ length: nBots }, (_, i) => ({ nome: nb[i % nb.length] + ' 🤖', bot: true })));
  // nome repetido ganha um número: o registro e as reações acham a pessoa pelo nome
  cfg.forEach((c, i) => { const n = c.nome; for (let k = 2; cfg.slice(0, i).some(q => q.nome === c.nome); k++) c.nome = n + ' ' + k; });
  const opc = opcSala();
  if (tamSala()) { if (cfg.length !== 6 && (cfg.length !== 4 || opc.modo === 'trio')) return; const ch = chavesSala(), at = timesSala(ch); cfg.forEach((c, i) => { c.time = at[ch[i]]; }); }
  E = s.rapida ? R.novoEstado(cfg, { curta: true, meta: 8 }) : opc.modo === 'coop' ? R.novoEstado(cfg, { modo: 'coop', dif: opc.dif, curta: opc.curta }) : opc.modo === 'duplas' ? R.novoEstado(cfg, { modo: 'duplas', curta: opc.curta, alvo: opc.curta ? 14 : 18 }) : opc.modo === 'trio' ? R.novoEstado(cfg, { modo: 'trio', curta: opc.curta, alvo: opc.curta ? 21 : 27 }) : R.novoEstado(cfg, opc.curta ? { curta: true, meta: 8 } : undefined);
  ON.jogo = true;
  ON.ref.update(deNovo ? { at: TS() } : { ini: TS(), at: TS() }).catch(() => { });
  if (s.pub) db.ref('masmorradaSalas/' + ON.cod).remove().catch(() => { });
  fechar(); desenhar();
}
function sairOnline() {
  pararAba(); sairFila();
  if (ON) {
    const emJogo = ON.jogo && E && !E.fim;
    ON.on.onDisconnect().cancel();
    if (emJogo) ON.on.set(false).catch(() => { });
    else if (!ON.jogo && ON.host && Object.keys(ON.sala.lugares || {}).length <= 1) { ON.ref.remove().catch(() => { }); db.ref('masmorradaSalas/' + ON.cod).remove().catch(() => { }); }
    else {
      ON.ref.child('lugares/' + eu.uid).remove().catch(() => { });
      if (!ON.jogo && ON.host && ON.sala.pub) db.ref('masmorradaSalas/' + ON.cod).remove().catch(() => { });
    }
    desligarSala();
  }
  ON = null; ultimoTxt = ''; localStorage.removeItem('masmorrada.sala'); Tela.endereco(''); telaInicio();
}
// só o anfitrião grava o estado
function enviar() {
  if (!ON || !E) return;
  if (ON.host && !recebendo && !semRede()) {
    const t = JSON.stringify(E);
    if (t !== ultimoTxt) {
      ultimoTxt = t; ON.ref.child('estado').set(t).catch(e => aviso('Falha ao enviar: ' + e.message));
      if (Date.now() - (ON.atT || 0) > 60000) { ON.atT = Date.now(); ON.ref.child('at').set(TS()).catch(() => { }); }
    }
  }
}

// ===== Relógio do online: bots no lugar de quem caiu, troca de anfitrião, partida rápida =====
setInterval(() => {
  if (!ON || !ON.sala.lugares) return;
  const lug = ON.sala.lugares, ligado = u => lug[u] && lug[u].on !== false, agora = Date.now();
  // a queda antiga chegou atrasada ao banco, mas eu já estou aqui
  if (ON.vivo && lug[eu.uid] && lug[eu.uid].on === false) ON.on.set(true).catch(() => { });
  // anfitrião: quem caiu tem 1 minuto para voltar antes de virar bot; quem voltou volta a ser humano
  if (ON.host && E && !semRede()) enviar();
  if (ON.host && E && ON.jogo && !E.fim && !semRede()) {
    let mudou = false;
    E.jog.forEach((p, j) => {
      if (!p.uid || p.uid === eu.uid) return;
      const fora = ligado(p.uid) ? 0 : agora - (ON.offDesde[p.uid] || agora);
      // sem conexão: avisa a mesa e espera; só depois do prazo o bot assume
      if (!p.bot && fora >= 4000 && !p.caiu) { p.caiu = agora - fora + ESPERA_VOLTA; E.log.push(`${p.nome} perdeu a conexão: tem 1 minuto para voltar antes de um bot assumir.`); mudou = true; }
      else if (!p.bot && p.caiu && !fora) { delete p.caiu; E.log.push(`${p.nome} voltou a tempo.`); mudou = true; }
      if (!ligado(p.uid) && !p.bot && fora >= ESPERA_VOLTA) { p.bot = true; p.ausente = true; delete p.caiu; E.log.push(`${p.nome} não voltou: um bot joga no lugar até voltar.`); mudou = true; }
      else if (ligado(p.uid) && p.ausente && !p.parado) { voltouHumano(j); mudou = true; }
    });
    // humano parado segurando o jogo: depois do prazo um bot joga por ele até voltar
    const tj = quemTrava(E), tk = tj + ':' + E.n;
    if (tj < 0 || E.jog[tj].bot || !E.jog[tj].uid) ON.trava = null;
    else if (!ON.trava || ON.trava.k !== tk) ON.trava = { k: tk, desde: agora };
    else if (agora - ON.trava.desde >= PARADO_MS) {
      const p = E.jog[tj]; p.bot = true; p.ausente = true; p.parado = true; ON.trava = null;
      E.log.push(`${p.nome} ficou parado: um bot joga no lugar até voltar.`); mudou = true;
    }
    if (mudou) desenhar();
  }
  // anfitrião caiu há 10 s: o humano ligado mais antigo assume
  if (!ON.host && ON.hostUid) {
    const cand = Object.keys(lug).filter(u => u !== ON.hostUid && ligado(u) && (!E || E.jog.some(p => p.uid === u))).sort((a, b) => (lug[a].t || 0) - (lug[b].t || 0));
    // o próximo da fila só age se o primeiro também não responder
    const vez = cand.indexOf(eu.uid), extra = vez * 12000;
    if (vez < 0) { /* não estou na partida */ }
    else if (ligado(ON.hostUid)) { if (ON.jogo && E && !E.fim && !ON.sonda && !document.hidden && !semRede() && agora - Math.max(ON.andou || agora, ON.sondou || 0) >= 15000 + extra) sondar(); }
    else if (agora - (ON.offDesde[ON.hostUid] || agora) >= 10000 + extra && !(agora - (ON.tomou || 0) < 5000)) {
      ON.tomou = agora; const velho = ON.hostUid;
      ON.ref.child('host').transaction(v => (v === velho ? eu.uid : undefined)).catch(() => { });
    }
  }
  // partida rápida começa quando todos chegarem (ou depois de 25 s com quem veio)
  if (ON.host && ON.sala.rapida && !ON.jogo) {
    const n = Object.keys(lug).filter(ligado).length;
    if ((ON.sala.esperam != null && n >= 1 + ON.sala.esperam) || agora - ON.criado > 25000) iniciarOnline();
  }
}, 1000);

// ===== Chat da sala: masmorrada/COD/chat (push {uid, nome, txt, t}) =====
const Chat = (() => {
  const RAPIDAS = ['😂', '😱', '👍', '😡', '🎉', '💀', 'Socorro!', 'Me ajuda?', 'Nem pensar!', 'Boa!', 'Traidor!', 'GG'];
  const FEIAS = ['porra', 'caralho', 'merda', 'puta', 'puto', 'fdp', 'foda', 'fode', 'foder', 'fudido', 'cu', 'buceta', 'viado', 'arrombado', 'arrombada', 'vsf', 'pqp', 'cacete', 'bosta', 'desgraçado', 'desgraçada', 'otario', 'otário', 'corno', 'piranha', 'vagabundo', 'vagabunda', 'babaca', 'retardado', 'fuck', 'shit'];
  const reFeia = new RegExp('(^|[^\\p{L}])(' + FEIAS.join('|') + ')(?=$|[^\\p{L}])', 'giu');
  const filtrar = t => t.replace(reFeia, (m, a, w) => a + w[0] + '*'.repeat(w.length - 1));
  let ref = null, aberto = false, naoLidas = 0, ultimoEnvio = 0, el = null, tToast = 0, inicio = 0;
  function montar() {
    if (el) return;
    const st = document.createElement('style');
    st.textContent = `#mChat{position:fixed;right:10px;top:54px;z-index:20;display:flex;flex-direction:column;align-items:flex-end;gap:6px;opacity:0;pointer-events:none;transition:opacity .3s;font-size:14px}
#mChat.on{opacity:1}#mChat.on>#mChatBt{pointer-events:auto}
#mChatBt{position:relative;display:flex;align-items:center;justify-content:center;min-width:44px;height:44px;min-height:0;border-radius:22px;padding:0 10px;font-size:20px;border:2px solid #f0b93c;background:rgba(36,26,18,.96);box-shadow:0 4px 14px rgba(0,0,0,.6);transition:background .25s,border-color .25s}
#mChatBt span{display:inline-flex;align-items:center;justify-content:center;overflow:hidden;white-space:nowrap;max-width:28px;transition:max-width .25s,opacity .25s}
#mChatBt .mcX{max-width:0;opacity:0;font:800 16px/1 sans-serif;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.6)}
#mChat.aberto #mChatBt{background:#c0281c;border-color:#fff;filter:none}#mChat.aberto .mcA{max-width:0;opacity:0}#mChat.aberto .mcX{max-width:150px;opacity:1}
#mChatBt .ico{margin:0;width:26px;height:26px;display:block}
#mChatN{position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;border-radius:9px;background:#c0392b;color:#fff;font:700 11px/18px sans-serif;font-style:normal;opacity:0;transition:opacity .3s}
#mChatN.on{opacity:1}
#mChatP{width:min(320px,calc(100vw - 20px));height:min(380px,55vh);display:flex;flex-direction:column;background:rgba(28,20,14,.96);border:1px solid #5b4630;border-radius:12px;box-shadow:0 10px 40px rgba(0,0,0,.7);opacity:0;transform:translateY(-6px);pointer-events:none;transition:opacity .25s,transform .25s}
#mChat.aberto #mChatP{opacity:1;transform:none;pointer-events:auto}
#mChatL{flex:1;overflow-y:auto;padding:8px 10px;display:flex;flex-direction:column;gap:4px;text-align:left}
#mChatL div{animation:mcFade .3s;word-wrap:break-word}#mChatL b{color:#f0b93c}#mChatL .eu b{color:#8fd18f}#mChatL .big{font-size:22px}
#mChatR{display:flex;flex-wrap:wrap;gap:4px;padding:6px 8px;border-top:1px solid rgba(255,255,255,.08)}
#mChatR button{padding:3px 8px;font-size:13px;border-radius:14px}
#mChatF{display:flex;gap:6px;padding:6px 8px 8px}#mChatF input{flex:1;min-width:0}#mChatF button{padding:5px 12px}
#mChatT{max-width:min(260px,70vw);background:rgba(28,20,14,.94);border:1px solid #5b4630;border-radius:10px;padding:6px 10px;opacity:0;transition:opacity .4s;pointer-events:none;text-align:left}
#mChatT.on{opacity:1}#mChatT b{color:#f0b93c}
@media (max-width:700px){#mChat{top:3px;right:52px}#mChatP{margin-right:-42px}body:has(#mChat.on) #narrador{right:106px}}
@keyframes mcFade{from{opacity:0}to{opacity:1}}
#menuOn,#lobby{width:min(640px,88vw)}
.mo-perfil{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;justify-content:center;margin:6px 0 12px;padding:10px;border-radius:12px;background:rgba(0,0,0,.22)}
.mo-perfil label{display:flex;flex-direction:column;gap:3px;text-align:left;font-size:12px;color:var(--sub,#bba78c)}.mo-perfil input{width:130px}
.mo-av{display:grid;place-items:center;flex:none;width:40px;height:40px;border-radius:50%;background:linear-gradient(180deg,#f6cc5a,#c98a1c);color:#2a1a00;font-weight:800;font-size:18px;box-shadow:0 2px 6px rgba(0,0,0,.4)}
.mo-conta{display:flex;align-items:center;min-height:40px}.mo-ok{color:#8fd18f}
.mo-abas{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 10px}
.mo-abas button{display:grid;grid-template-columns:auto 1fr;column-gap:10px;align-items:center;text-align:left;padding:10px 12px;opacity:.65;border-radius:12px}
.mo-abas button span{grid-row:span 2;font-size:24px}.mo-abas button small{color:var(--sub,#bba78c);font-size:12px}
.mo-abas button.on{opacity:1;border-color:#f0b93c;box-shadow:0 0 0 2px rgba(240,185,60,.35)}
.mo-aba{min-height:150px;animation:mcFade .3s}
.mo-card{background:rgba(0,0,0,.22);border:1px solid rgba(255,255,255,.07);border-radius:12px;padding:12px;text-align:left}.mo-card h4{margin:0 0 8px;color:#f0b93c}
.mo-centro{text-align:center;display:flex;flex-direction:column;align-items:center;gap:6px}.mo-big{font-size:40px;line-height:1}
.mo-salas{display:grid;grid-template-columns:1.3fr 1fr;gap:10px}@media(max-width:600px){.mo-salas{grid-template-columns:1fr}.mo-abas button small{display:none}}
.mo-lista{max-height:34vh;overflow-y:auto;margin-bottom:8px}.mo-vazia{color:var(--sub,#bba78c);text-align:center;padding:14px 0}
.mo-sala{display:flex;align-items:center;gap:10px;padding:8px;border-radius:9px;transition:background .2s}.mo-sala:hover{background:rgba(255,255,255,.05)}
.mo-sala b{flex:1;display:flex;flex-direction:column;gap:3px}.mo-sala small{color:var(--sub,#bba78c);font-weight:400;display:flex;align-items:center;gap:6px}
.mo-vagas{display:inline-flex;gap:3px}.mo-vagas i{width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.15)}.mo-vagas i.on{background:#8fd18f}
.mo-cod{display:flex;gap:6px}.mo-centro .pri{width:auto;padding:10px 32px}.mo-cod input{width:120px;text-transform:uppercase;letter-spacing:3px;text-align:center;font-weight:700}
.mo-campo{display:flex;flex-direction:column;gap:3px;font-size:12px;color:var(--sub,#bba78c);margin-bottom:8px}
.mo-tipo{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:10px}.mo-tipo input{display:none}
.mo-tipo span{display:flex;flex-direction:column;padding:8px;border-radius:9px;border:1px solid rgba(255,255,255,.12);cursor:pointer;transition:border-color .2s,background .2s}
.mo-tipo small{color:var(--sub,#bba78c);font-size:11px}.mo-tipo input:checked+span{border-color:#f0b93c;background:rgba(240,185,60,.12)}
.mo-card>.pri{width:100%}
.mo-convite{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;margin:6px 0 12px;border-radius:12px;background:rgba(0,0,0,.25);border:1px dashed #f0b93c;text-align:left}
.mo-convite small{color:var(--sub,#bba78c);display:block}.mo-codigo{font-size:28px;letter-spacing:6px;color:#f0b93c}
.mo-mesa{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin-bottom:12px}
.mo-lugar{display:grid;grid-template-columns:auto 1fr;column-gap:8px;align-items:center;text-align:left;padding:8px 10px;border-radius:11px;background:rgba(0,0,0,.22);border:1px solid rgba(255,255,255,.08);animation:mcFade .35s;font:inherit;color:inherit}
.mo-lugar .mo-av{grid-row:span 2;width:34px;height:34px;font-size:15px}.mo-lugar small{color:var(--sub,#bba78c);font-size:11px}
.mo-lugar small .mini{padding:1px 8px;font-size:11px;box-shadow:none}.mo-lugar.eu{border-color:#f0b93c}.mo-lugar.off{opacity:.5}.mo-lugar.bot .mo-av{background:#5d6b7a;color:#fff}
.mo-lapis{grid-column:1/-1;margin-top:6px;padding:4px 8px;font-size:13px}#trocaNome{width:min(340px,80vw)}#nNovo{width:100%;box-sizing:border-box;text-align:center;font-size:20px;margin-top:8px}
.mo-lugar.vazio{border-style:dashed;background:none;opacity:.55}.mo-lugar.vazio .mo-av{background:none;border:1px dashed rgba(255,255,255,.25);box-shadow:none;color:var(--sub,#bba78c)}
.mo-add{cursor:pointer;opacity:.85;box-shadow:none}.mo-add:hover{opacity:1;border-color:#f0b93c}
.mo-gira{display:inline-block;animation:mcGira 1.4s linear infinite}@keyframes mcGira{to{transform:rotate(360deg)}}
.mo-some{opacity:0;pointer-events:none;transition:opacity .4s}.mo-some.on{opacity:1;pointer-events:auto}`;
    document.head.appendChild(st);
    el = document.createElement('div'); el.id = 'mChat';
    el.innerHTML = `<button id="mChatBt" title="Chat" onclick="Chat.alternar()"><span class="mcA">${icone('balao')}</span><span class="mcX">✕&nbsp; Fechar chat</span><i id="mChatN"></i></button><div id="mChatT"></div>
    <div id="mChatP"><div id="mChatL"></div><div id="mChatR">${RAPIDAS.map((t, i) => `<button data-i="${i}">${ic(t)}</button>`).join('')}</div>
    <form id="mChatF"><input id="mChatI" maxlength="120" placeholder="Mensagem…" autocomplete="off"><button class="pri">➤</button></form></div>`;
    document.body.appendChild(el);
    el.querySelectorAll('#mChatR button').forEach(b => b.onclick = () => mandar(RAPIDAS[+b.dataset.i]));
    el.querySelector('#mChatF').onsubmit = ev => { ev.preventDefault(); const i = el.querySelector('#mChatI'); if (mandar(i.value)) i.value = ''; };
  }
  function mandar(txt) {
    txt = String(txt || '').replace(/\s+/g, ' ').trim().slice(0, 120);
    if (!txt || !ref || !eu) return false;
    if (Date.now() - ultimoEnvio < 1200) { aviso('Calma, espere um pouco para mandar outra.'); return false; }
    ultimoEnvio = Date.now();
    ref.push({ uid: eu.uid, nome: (ON && nomeSala(eu.uid)) || perfil().nome, txt: filtrar(txt), t: TS() }).catch(e => aviso('Chat: ' + e.message));
    return true;
  }
  function chegou(sn) {
    const m = sn.val(); if (!m || !m.txt) return;
    const minha = eu && m.uid === eu.uid, txt = filtrar(String(m.txt).slice(0, 120)), so = /^\p{Extended_Pictographic}+$/u.test(txt);
    const l = $('mChatL'), d = document.createElement('div');
    d.className = minha ? 'eu' : ''; d.innerHTML = `<b><span class="${Apoio.cl({ uid: m.uid })}">${esc(m.nome || '?')}</span>${Apoio.selo({ uid: m.uid })}:</b> <span class="${so ? 'big' : ''}">${ic(esc(txt))}</span>`;
    l.appendChild(d); while (l.children.length > 60) l.firstChild.remove(); l.scrollTop = l.scrollHeight;
    if (minha || (m.t && m.t < inicio)) return;
    reacaoDoChat(m.uid, String(m.txt));
    if (typeof Som !== 'undefined' && Som.msg) Som.msg();
    if (!aberto) {
      naoLidas++; const n = $('mChatN'); n.textContent = naoLidas; n.classList.add('on');
      const t = $('mChatT'); t.innerHTML = `<b>${esc(m.nome || '?')}:</b> ${ic(esc(txt))}`; t.classList.add('on');
      clearTimeout(tToast); tToast = setTimeout(() => t.classList.remove('on'), 4000);
    }
  }
  return {
    ligar(cod) {
      montar(); this.desligar();
      inicio = agoraServ() - 2000;
      ref = db.ref('masmorrada/' + cod + '/chat');
      ref.limitToLast(40).on('child_added', chegou, () => { });
      el.classList.add('on');
    },
    desligar() {
      if (ref) ref.off(); ref = null; naoLidas = 0;
      if (!el) return;
      el.classList.remove('on', 'aberto'); aberto = false; $('mChatBt').title = 'Chat'; $('mChatL').innerHTML = ''; $('mChatN').classList.remove('on'); $('mChatT').classList.remove('on');
    },
    alternar() {
      if (!el || !ref) return;
      aberto = !aberto; el.classList.toggle('aberto', aberto); $('mChatBt').title = aberto ? 'Fechar chat' : 'Chat';
      if (aberto) { naoLidas = 0; $('mChatN').classList.remove('on'); $('mChatT').classList.remove('on'); const l = $('mChatL'); l.scrollTop = l.scrollHeight; }
    },
    mandar,
    // botão para pôr em qualquer lugar da tela (opcional; o flutuante já existe)
    html: () => `<button onclick="Chat.alternar()" title="Chat">💬</button>`,
    montar,
  };
})();
Chat.montar();
