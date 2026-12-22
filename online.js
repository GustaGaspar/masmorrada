// ===== Online (Firebase do projeto hexastra, caminho masmorrada/CODIGO) =====
// o anfitrião roda as regras e os bots; os outros mandam ações para masmorrada/CODIGO/acoes
const BANCO = 'https://hexastra-9b819-default-rtdb.firebaseio.com';
let ON = null, db = null, eu = null, ultimoTxt = '', recebendo = false;
const carregar = s => new Promise((ok, er) => { const e = document.createElement('script'); e.src = s; e.onload = ok; e.onerror = er; document.head.appendChild(e); });
async function conectar() {
  if (db) return;
  const b = 'https://www.gstatic.com/firebasejs/10.12.2/';
  await carregar(b + 'firebase-app-compat.js'); await carregar(b + 'firebase-database-compat.js'); await carregar(b + 'firebase-auth-compat.js');
  firebase.initializeApp({ apiKey: 'AIzaSyAGnGDWjsBAe4B2L8UyX42WECaWkbm1NxE', authDomain: 'hexastra-9b819.firebaseapp.com', projectId: 'hexastra-9b819', databaseURL: BANCO });
  db = firebase.database();
  eu = await new Promise(ok => { const d = firebase.auth().onAuthStateChanged(u => { d(); ok(u); }); });
  if (!eu) { await firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider()); eu = firebase.auth().currentUser; }
}
function telaOnline() {
  const nome = localStorage.getItem('masmorrada.nome') || '', sx = localStorage.getItem('masmorrada.sexo') || 'm';
  abrir(`<h3>Jogar online</h3><p class="sub">Entre com sua conta Google. De 2 a 6 jogadores (pode completar com bots).</p>
  <label>Seu nome: <input id="nNome" value="${esc(nome)}" maxlength="14" size="12"></label>
  <label>Herói: <select id="nSexo"><option value="m" ${sx === 'm' ? 'selected' : ''}>♂ Homem</option><option value="f" ${sx === 'f' ? 'selected' : ''}>♀ Mulher</option></select></label>
  <div class="op"><button class="pri" onclick="criarSala()">Criar sala</button></div>
  <label>Código: <input id="oCod" size="6" maxlength="5" style="text-transform:uppercase"></label>
  <div class="op"><button onclick="entrarSala(document.getElementById('oCod').value)">Entrar</button><button onclick="telaInicio()">Voltar</button></div><p id="oErro" class="erro"></p>`);
}
const erroOn = e => { const p = $('oErro'), t = 'Erro: ' + (e.message || e); if (p) p.textContent = t; else abrir(`<p>${esc(t)}</p><div class="op"><button onclick="telaInicio()">Voltar</button></div>`); };
function perfil() {
  if ($('nNome')) return guardarPerfil();
  return { nome: localStorage.getItem('masmorrada.nome') || (eu.displayName || 'Jogador').slice(0, 14), sexo: localStorage.getItem('masmorrada.sexo') || 'm' };
}
async function criarSala() {
  try {
    const pf = perfil(); await conectar();
    const cod = Array.from({ length: 5 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random() * 32 | 0]).join('');
    await db.ref('masmorrada/' + cod).set({ host: eu.uid, bots: 0, t: firebase.database.ServerValue.TIMESTAMP, lugares: { [eu.uid]: { ...pf, t: Date.now() } } });
    abrirSala(cod);
  } catch (e) { erroOn(e); }
}
async function entrarSala(cod) {
  try {
    cod = (cod || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!cod) return;
    const pf = perfil(); await conectar();
    const s = (await db.ref('masmorrada/' + cod).get()).val();
    if (!s) throw new Error('sala não existe');
    const jaNoJogo = s.estado && JSON.parse(s.estado).jog.some(p => p.uid === eu.uid);
    if (s.estado && !jaNoJogo) throw new Error('a partida já começou');
    if (!jaNoJogo) {
      const n = Object.keys(s.lugares || {}).length;
      if (!(s.lugares && s.lugares[eu.uid]) && n + (s.bots || 0) >= 6) throw new Error('sala cheia');
      await db.ref(`masmorrada/${cod}/lugares/${eu.uid}`).set({ ...pf, t: Date.now() });
    }
    abrirSala(cod);
  } catch (e) { erroOn(e); }
}
function abrirSala(cod) {
  ON = { cod, ref: db.ref('masmorrada/' + cod), host: false }; fimMostrado = false; ultimoN = -1;
  localStorage.setItem('masmorrada.sala', cod); history.replaceState(null, '', '?sala=' + cod);
  ON.ref.on('value', sn => {
    const s = sn.val(); if (!s || !ON) return;
    ON.host = s.host === eu.uid; ON.sala = s;
    if (!s.estado) return desenharSala();
    if (s.estado === ultimoTxt) return;
    ultimoTxt = s.estado; recebendo = true; E = JSON.parse(s.estado);
    if ($('lobby')) fechar();
    desenhar(); recebendo = false;
  });
  // só o anfitrião aplica as ações que chegam
  ON.ref.child('acoes').on('child_added', sn => {
    if (!ON || !ON.host || !E) return;
    const a = sn.val(); sn.ref.remove();
    const j = E.jog.findIndex(p => p.uid === a.uid); if (j < 0) return;
    delete a.uid; a.j = j;
    if (!R.aplicar(E, a, Date.now())) { desenhar(); passo(); }
  });
}
function desenharSala() {
  const s = ON.sala, lug = Object.entries(s.lugares || {}).sort((a, b) => a[1].t - b[1].t), bots = s.bots || 0;
  const link = location.origin + location.pathname + '?sala=' + ON.cod;
  abrir(`<div id="lobby"><h3>Sala ${ON.cod}</h3><p class="sub">Mande o código ou o link:<br><input value="${link}" size="34" onclick="this.select()" readonly></p>
  ${lug.map(([u, l]) => `<div class="placar"><span>${l.sexo === 'f' ? '♀' : '♂'} ${esc(l.nome)}</span><small>${u === s.host ? 'anfitrião' : ''}</small></div>`).join('')}${'<div class="placar"><span>🤖 Bot</span></div>'.repeat(bots)}
  ${ON.host ? `<div class="op"><button ${lug.length + bots >= 6 ? 'disabled' : ''} onclick="ON.ref.child('bots').set(${bots + 1})">+ Bot</button><button ${bots ? '' : 'disabled'} onclick="ON.ref.child('bots').set(${bots - 1})">− Bot</button>
  <button class="pri" ${lug.length + bots >= 2 ? '' : 'disabled'} onclick="iniciarOnline()">Iniciar</button></div>` : '<p>Esperando o anfitrião iniciar…</p>'}
  <div class="op"><button onclick="sairOnline()">Sair</button></div></div>`);
}
function iniciarOnline() {
  const s = ON.sala, lug = Object.entries(s.lugares || {}).sort((a, b) => a[1].t - b[1].t);
  const nb = [...NOMES_BOT].sort(() => Math.random() - .5);
  const cfg = lug.map(([u, l]) => ({ nome: l.nome, sexo: l.sexo, bot: false, uid: u })).concat(Array.from({ length: s.bots || 0 }, (_, i) => ({ nome: nb[i] + ' 🤖', bot: true })));
  E = R.novoEstado(cfg); fechar(); desenhar();
}
function sairOnline() {
  if (ON) { ON.ref.off(); ON.ref.child('acoes').off(); if (!E || E.fim || !(ON.sala && ON.sala.estado)) ON.ref.child('lugares/' + eu.uid).remove().catch(() => { }); }
  ON = null; ultimoTxt = ''; localStorage.removeItem('masmorrada.sala'); history.replaceState(null, '', location.pathname); telaInicio();
}
// só o anfitrião grava o estado
function enviar() {
  if (!ON || !ON.host || recebendo || !E) return;
  const t = JSON.stringify(E); if (t === ultimoTxt) return;
  ultimoTxt = t; ON.ref.child('estado').set(t).catch(e => aviso('Falha ao enviar: ' + e.message));
}

