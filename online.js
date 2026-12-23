// ===== Online (Firebase do projeto hexastra) =====
// masmorrada/COD = { host, nome, pub, rapida, esperam, bots, t, at, ini, lugares/UID {nome,sexo,t,on}, estado, acoes, chat, res/UID, pago/UID }
// masmorradaSalas (lista pública), masmorradaFila (partida rápida), masmorradaRank (pontos)
// o anfitrião roda as regras e os bots; os outros mandam ações para masmorrada/COD/acoes
const BANCO = 'https://hexastra-9b819-default-rtdb.firebaseio.com';
const H3 = 3 * 3600000, MIN_RANK = 120000, PONTOS = [0, 30, 10, -5, -10];
let ON = null, db = null, eu = null, ultimoTxt = '', recebendo = false, offset = 0, conectando = null;
const CONTA = { perfil: null, ref: null };
const MENU = { aba: 'rap', ref: null, fila: null };
const TS = () => firebase.database.ServerValue.TIMESTAMP;
const agoraServ = () => Date.now() + offset;
const carregar = s => new Promise((ok, er) => { const e = document.createElement('script'); e.src = s; e.onload = ok; e.onerror = er; document.head.appendChild(e); });
const novoCodigo = () => Array.from({ length: 5 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random() * 32 | 0]).join('');
const LIGAS = [[1400, 'Lenda', '#ffd76a'], [1250, 'Herói', '#c9a2ff'], [1100, 'Aventureiro', '#6ec6ff'], [950, 'Novato', '#8fd18f'], [-1e9, 'Rato de Masmorra', '#b9a48a']];
const liga = pts => { const l = LIGAS.find(x => (pts == null ? 1000 : pts) >= x[0]); return `<span class="mo-liga" style="--cor:${l[2]}">${l[1]}</span>`; };

function conectar() {
  return conectando = conectando || (async () => {
    const b = 'https://www.gstatic.com/firebasejs/10.12.2/';
    if (typeof firebase === 'undefined') { await carregar(b + 'firebase-app-compat.js'); await carregar(b + 'firebase-database-compat.js'); await carregar(b + 'firebase-auth-compat.js'); }
    if (!firebase.apps.length) firebase.initializeApp({ apiKey: 'AIzaSyAGnGDWjsBAe4B2L8UyX42WECaWkbm1NxE', authDomain: 'hexastra-9b819.firebaseapp.com', projectId: 'hexastra-9b819', databaseURL: BANCO });
    db = firebase.database();
    db.ref('.info/serverTimeOffset').on('value', s => { offset = s.val() || 0; });
    eu = await new Promise(ok => { const d = firebase.auth().onAuthStateChanged(u => { d(); ok(u); }); });
    if (eu) abrirConta();
  })().catch(e => { conectando = null; throw e; });
}
// login só com clique (popup precisa de gesto do usuário)
async function garantirLogin() {
  await conectar();
  if (!eu) { await firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider()); eu = firebase.auth().currentUser; abrirConta(); }
}
async function entrarGoogle() { try { await garantirLogin(); desenharMenu(); } catch (e) { erroOn(e); } }

// perfil do ranking: começa com 1000 pontos
async function abrirConta() {
  try {
    CONTA.ref = db.ref('masmorradaRank/' + eu.uid);
    let p = (await CONTA.ref.once('value')).val();
    if (!p || p.pontos == null) { p = { nome: perfil().nome, pontos: 1000, vitorias: 0, partidas: 0 }; await CONTA.ref.set(p); }
    CONTA.perfil = p;
    CONTA.ref.on('value', s => { CONTA.perfil = s.val(); desenharConta(); }, () => { });
    const pend = localStorage.getItem('masmorrada.pend'); if (pend) registrar(pend);
  } catch (e) { /* regras do ranking ainda não aplicadas: segue sem ranking */ }
  desenharConta();
}
const limparNome = n => String(n || '').replace(/[<>]/g, '').trim().slice(0, 14);
function perfil() {
  if ($('nNome')) return guardarPerfil();
  const n = limparNome(localStorage.getItem('masmorrada.nome')) || limparNome(CONTA.perfil && CONTA.perfil.nome) || limparNome(eu && (eu.displayName || '').split(' ')[0]) || 'Jogador';
  return { nome: n, sexo: localStorage.getItem('masmorrada.sexo') || 'm' };
}
// nome novo também vai para o ranking
function salvarNome() {
  const pf = perfil();
  if (CONTA.ref && CONTA.perfil && CONTA.perfil.nome !== pf.nome) CONTA.ref.child('nome').set(pf.nome).catch(() => { });
}
const erroOn = e => {
  let t = (e && e.message) || String(e);
  if (/permission|PERMISSION/.test(t)) t = 'sem permissão no banco (as regras novas ainda não foram aplicadas?)';
  if (/popup/i.test(t)) t = 'o login foi cancelado ou bloqueado pelo navegador';
  const p = $('oErro'); t = 'Erro: ' + t;
  if (p) p.textContent = t; else abrir(`<p>${esc(t)}</p><div class="op"><button onclick="telaOnline()">Voltar</button></div>`);
};

// ===== Menu online: partida rápida, salas e ranking =====
function telaOnline(aba) {
  if (typeof aba === 'string') MENU.aba = aba;
  const pf = perfil();
  abrir(`<div id="menuOn"><h3>Jogar online</h3><div id="conta" class="mo-conta"></div>
  <div class="mo-perfil"><label>Seu nome: <input id="nNome" value="${esc(pf.nome)}" maxlength="14" size="12" onchange="salvarNome()"></label>
  <label>Herói: <select id="nSexo" onchange="perfil()"><option value="m" ${pf.sexo === 'm' ? 'selected' : ''}>♂ Homem</option><option value="f" ${pf.sexo === 'f' ? 'selected' : ''}>♀ Mulher</option></select></label></div>
  <div class="mo-abas">${[['rap', 'Partida rápida'], ['salas', 'Salas'], ['rank', 'Ranking']].map(([k, t]) => `<button data-a="${k}" onclick="trocarAba('${k}')">${t}</button>`).join('')}</div>
  <div id="aba" class="mo-aba"></div><p id="oErro" class="erro"></p>
  <div class="op"><button onclick="sairMenu()">Voltar</button></div></div>`);
  desenharMenu();
  conectar().then(desenharMenu).catch(erroOn);
}
function sairMenu() { pararAba(); sairFila(); telaInicio(); }
function trocarAba(k) { pararAba(); MENU.aba = k; desenharMenu(); }
function pararAba() { if (MENU.ref) { MENU.ref.off(); MENU.ref = null; } }
function desenharConta() {
  const c = $('conta'); if (!c) return;
  if (!db) { c.innerHTML = '<small>Conectando…</small>'; return; }
  if (!eu) { c.innerHTML = '<button class="pri" onclick="entrarGoogle()">Entrar com Google</button><small>Precisa entrar para jogar online e aparecer no ranking.</small>'; return; }
  const p = CONTA.perfil;
  c.innerHTML = p ? `<b>${esc(p.nome || perfil().nome)}</b>${liga(p.pontos)}<span class="mo-pts">${p.pontos} pts</span><small>${p.vitorias || 0} vitórias em ${p.partidas || 0} partidas</small>`
    : `<b>${esc(perfil().nome)}</b><small>conectado</small>`;
}
function desenharMenu() {
  if (!$('menuOn')) return;
  desenharConta();
  document.querySelectorAll('.mo-abas button').forEach(b => b.classList.toggle('on', b.dataset.a === MENU.aba));
  const a = $('aba'), ok = eu ? '' : 'disabled';
  if (MENU.aba === 'rap') {
    if (MENU.fila) return mostrarFila();
    a.innerHTML = `<p class="sub">Mesa de 3 ou 4 jogadores, partida curta (vence quem chegar ao <b>nível 8</b>).<br>Vale pontos no ranking quando houver 2 ou mais pessoas.</p>
    <div class="op"><button class="pri" ${ok} onclick="entrarFila()">Procurar partida</button></div>`;
  } else if (MENU.aba === 'salas') {
    a.innerHTML = `<div id="lista" class="mo-lista"><p class="mo-vazia">Carregando…</p></div>
    <details class="mo-criar"><summary>Criar sala</summary>
      <label>Nome da sala: <input id="sNome" maxlength="24" size="16" value="${esc('Sala de ' + perfil().nome)}"></label>
      <label><input type="checkbox" id="sPub" checked> Aparecer na lista (pública)</label>
      <div class="op"><button class="pri" ${ok} onclick="criarSala()">Criar</button></div><small>Sala privada: só entra quem tiver o código.</small></details>
    <label>Tenho um código: <input id="oCod" size="6" maxlength="5" style="text-transform:uppercase"> <button ${ok} onclick="entrarSala($('oCod').value)">Entrar</button></label>`;
    if (db && !MENU.ref) { MENU.ref = db.ref('masmorradaSalas').orderByChild('at').limitToLast(40); MENU.ref.on('value', s => listarSalas(s.val() || {}), () => listarSalas(null)); }
  } else {
    a.innerHTML = '<div id="rank" class="mo-lista"><p class="mo-vazia">Carregando…</p></div>';
    if (db) abrirRanking();
  }
}
function listarSalas(salas) {
  const l = $('lista'); if (!l) return;
  if (!salas) { l.innerHTML = '<p class="mo-vazia">Não deu para carregar as salas.</p>'; return; }
  const limite = agoraServ() - H3, ids = Object.keys(salas).filter(id => salas[id] && salas[id].at > limite).sort((a, b) => salas[b].at - salas[a].at);
  // limpa salas abandonadas (a regra só deixa apagar se passou de 3 h)
  Object.keys(salas).filter(id => !ids.includes(id)).forEach(id => { db.ref('masmorradaSalas/' + id).remove().catch(() => { }); db.ref('masmorrada/' + id).remove().catch(() => { }); });
  l.innerHTML = ids.length ? ids.map(id => { const s = salas[id], cheia = (s.dentro || 1) >= (s.vagas || 6); return `<div class="mo-sala"><b>${esc(s.nome)}<small>${s.dentro || 1}/${s.vagas || 6} na mesa</small></b><button ${eu && !cheia ? '' : 'disabled'} onclick="entrarSala('${id}')">Entrar</button></div>`; }).join('')
    : '<p class="mo-vazia">Nenhuma sala aberta agora. Crie uma!</p>';
}
async function abrirRanking() {
  let d;
  try { d = (await db.ref('masmorradaRank').orderByChild('pontos').limitToLast(100).once('value')).val() || {}; }
  catch (e) { if ($('rank')) $('rank').innerHTML = '<p class="mo-vazia">Não deu para carregar o ranking.</p>'; return; }
  if (!$('rank')) return;
  const ids = Object.keys(d).filter(id => d[id].partidas > 0).sort((a, b) => d[b].pontos - d[a].pontos).slice(0, 50);
  $('rank').innerHTML = ids.length ? ids.map((id, i) => { const p = d[id]; return `<div class="mo-rk ${eu && id === eu.uid ? 'eu' : ''}"><span>${i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1 + 'º'}</span><b>${esc(p.nome || 'Jogador')} ${liga(p.pontos)}<small>${p.vitorias || 0} vitórias · ${p.partidas} partidas</small></b><span class="mo-pts">${p.pontos}</span></div>`; }).join('')
    : '<p class="mo-vazia">Ninguém pontuou ainda. Seja o primeiro!</p>';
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
  a.innerHTML = `<p class="sub"><span class="mo-gira">⚔️</span> Procurando jogadores… <b id="filaTempo">0:00</b></p>
  <p class="sub" id="filaN"></p>
  <div class="op"><button onclick="sairFila();desenharMenu()">Cancelar</button><button id="filaBot" class="mo-some" onclick="sairFila();jogarComBots()">Completar com bots</button></div>`;
}
function sairFila() {
  const f = MENU.fila; if (!f) return; MENU.fila = null;
  clearInterval(f.relogio); f.ref.child('sala').off(); f.ref.onDisconnect().cancel(); f.ref.remove().catch(() => { });
}
// ninguém apareceu: partida curta local contra 3 bots (não vale ranking)
function jogarComBots() {
  const pf = perfil(), nb = [...NOMES_BOT].sort(() => Math.random() - .5).slice(0, 3);
  pararAba(); E = R.novoEstado([{ ...pf, bot: false }, ...nb.map(nome => ({ nome, bot: true }))], { meta: 8 });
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
    if (!jaNoJogo && !dentro && Object.keys(s.lugares || {}).length + (s.bots || 0) >= (s.rapida ? 4 : 6)) throw new Error('sala cheia');
    const pf = perfil();
    await db.ref(`masmorrada/${cod}/lugares/${eu.uid}`).update(dentro ? { on: true } : { nome: pf.nome, sexo: pf.sexo, t: TS(), on: true });
    abrirSala(cod);
  } catch (e) { erroOn(e); }
}
function abrirSala(cod) {
  pararAba(); sairFila();
  if (ON) desligarSala();
  ON = { cod, ref: db.ref('masmorrada/' + cod), host: false, hostUid: null, sala: { lugares: null, bots: 0 }, ouv: [], feitos: new Set(), offDesde: {}, criado: Date.now(), jogo: false };
  fimMostrado = false; ultimoN = -1; ultimoTxt = '';
  localStorage.setItem('masmorrada.sala', cod); history.replaceState(null, '', '?sala=' + cod);
  const ouvir = (k, fn, ev) => { const r = k === '.info/connected' ? db.ref(k) : ON.ref.child(k); r.on(ev || 'value', fn, () => { }); ON.ouv.push(r); };
  // presença: on = false quando a conexão cai
  ON.on = ON.ref.child('lugares/' + eu.uid + '/on');
  ouvir('.info/connected', s => { if (s.val() && ON && ON.cod === cod) { ON.on.onDisconnect().set(false); ON.on.set(true).catch(() => { }); } });
  const campo = k => s => { if (!ON) return; ON.sala[k] = s.val(); mudouSala(); };
  ['nome', 'pub', 'rapida', 'esperam', 'bots', 'ini', 'res'].forEach(k => ouvir(k, campo(k)));
  ouvir('host', s => {
    if (!ON) return;
    const antes = ON.hostUid; ON.hostUid = s.val(); const era = ON.host; ON.host = ON.hostUid === eu.uid;
    if (ON.host && !era) { if (antes) aviso('Você agora é o anfitrião da mesa.'); drenarAcoes(); }
    mudouSala();
  });
  ouvir('lugares', s => { if (!ON) return; const l = s.val() || {}; presenca(ON.sala.lugares, l); ON.sala.lugares = l; mudouSala(); });
  ouvir('estado', s => {
    const t = s.val(); if (!ON || !t) return;
    const primeiro = !ON.jogo; ON.jogo = true;
    if (t === ultimoTxt) return;
    ultimoTxt = t; recebendo = true; E = JSON.parse(t);
    if ($('lobby')) fechar();
    desenhar(); recebendo = false;
    if (primeiro) drenarAcoes();
    verFim();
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
  if (!ON || !ON.host || !E || ON.feitos.has(sn.key)) return;
  ON.feitos.add(sn.key);
  const a = sn.val(); sn.ref.remove().catch(() => { });
  if (!a) return;
  const j = E.jog.findIndex(p => p.uid === a.uid); if (j < 0) return;
  delete a.uid; a.j = j;
  const voltou = !!E.jog[j].ausente; if (voltou) voltouHumano(j);
  const erro = a.t === 'voltei' ? 'só voltou' : R.aplicar(E, a, Date.now());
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
function voltouHumano(j) { const p = E.jog[j]; p.bot = false; delete p.ausente; delete p.parado; E.log.push(`${p.nome} voltou para a mesa.`); }
function mudouSala() {
  if (!ON || ON.jogo || !ON.sala.lugares) return;
  const lug = ON.sala.lugares, n = Object.keys(lug).length;
  if (ON.host && ON.sala.pub) db.ref('masmorradaSalas/' + ON.cod).update({ dentro: n + (ON.sala.bots || 0), at: TS() }).catch(() => { });
  desenharSala();
}
function desenharSala() {
  const s = ON.sala, lug = Object.entries(s.lugares || {}).sort((a, b) => (a[1].t || 0) - (b[1].t || 0)), bots = s.bots || 0;
  const on = lug.filter(([, l]) => l.on !== false).length;
  if (s.rapida) {
    abrir(`<div id="lobby"><h3>Partida rápida</h3><p class="sub"><span class="mo-gira">⚔️</span> Preparando a mesa… (${on} de ${1 + (s.esperam || 0)})</p>
    ${lug.map(([u, l]) => `<div class="placar"><span>${l.on === false ? '⚪' : '🟢'} ${l.sexo === 'f' ? '♀' : '♂'} ${esc(l.nome)}</span><small>${u === eu.uid ? 'você' : ''}</small></div>`).join('')}
    <div class="op"><button onclick="sairOnline()">Cancelar</button></div></div>`);
    return;
  }
  const link = location.origin + location.pathname + '?sala=' + ON.cod;
  abrir(`<div id="lobby"><h3>${esc(s.nome || 'Sala ' + ON.cod)}</h3><p class="sub">Código <b>${ON.cod}</b> · ${s.pub ? 'sala pública' : 'sala privada'} · mande o link:<br><input value="${esc(link)}" size="34" onclick="this.select()" readonly></p>
  ${lug.map(([u, l]) => `<div class="placar"><span>${l.on === false ? '⚪' : '🟢'} ${l.sexo === 'f' ? '♀' : '♂'} ${esc(l.nome)}</span><small>${[u === ON.hostUid ? 'anfitrião' : '', u === eu.uid ? 'você' : ''].filter(Boolean).join(' · ')}</small></div>`).join('')}${'<div class="placar"><span>🤖 Bot</span></div>'.repeat(bots)}
  ${ON.host ? `<div class="op"><button ${lug.length + bots >= 6 ? 'disabled' : ''} onclick="ON.ref.child('bots').set(${bots + 1})">+ Bot</button><button ${bots ? '' : 'disabled'} onclick="ON.ref.child('bots').set(${bots - 1})">− Bot</button>
  <button class="pri" ${on + bots >= 2 ? '' : 'disabled'} onclick="iniciarOnline()">Iniciar</button></div>` : '<p>Esperando o anfitrião iniciar…</p>'}
  <div class="op"><button onclick="sairOnline()">Sair</button></div></div>`);
}
function iniciarOnline() {
  if (!ON || !ON.host || ON.jogo) return;
  const s = ON.sala, lug = Object.entries(s.lugares || {}).filter(([, l]) => l.on !== false).sort((a, b) => (a[1].t || 0) - (b[1].t || 0));
  const nb = [...NOMES_BOT].sort(() => Math.random() - .5), nBots = s.rapida ? Math.max(0, 4 - lug.length) : (s.bots || 0);
  const cfg = lug.map(([u, l]) => ({ nome: l.nome, sexo: l.sexo, bot: false, uid: u })).concat(Array.from({ length: nBots }, (_, i) => ({ nome: nb[i % nb.length] + ' 🤖', bot: true })));
  E = s.rapida ? R.novoEstado(cfg, { meta: 8 }) : R.novoEstado(cfg);
  ON.jogo = true;
  ON.ref.update({ ini: TS(), at: TS() }).catch(() => { });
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
  ON = null; ultimoTxt = ''; localStorage.removeItem('masmorrada.sala'); history.replaceState(null, '', location.pathname); telaInicio();
}
// só o anfitrião grava o estado
function enviar() {
  if (!ON || !E) return;
  if (ON.host && !recebendo) {
    const t = JSON.stringify(E);
    if (t !== ultimoTxt) {
      ultimoTxt = t; ON.ref.child('estado').set(t).catch(e => aviso('Falha ao enviar: ' + e.message));
      if (Date.now() - (ON.atT || 0) > 60000) { ON.atT = Date.now(); ON.ref.child('at').set(TS()).catch(() => { }); }
    }
  }
  verFim();
}

// ===== Relógio do online: bots no lugar de quem caiu, troca de anfitrião, partida rápida =====
setInterval(() => {
  if (!ON || !ON.sala.lugares) return;
  const lug = ON.sala.lugares, ligado = u => lug[u] && lug[u].on !== false, agora = Date.now();
  // anfitrião: quem caiu há 6 s vira bot; quem voltou volta a ser humano
  if (ON.host && E && ON.jogo && !E.fim) {
    let mudou = false;
    E.jog.forEach((p, j) => {
      if (!p.uid || p.uid === eu.uid) return;
      if (!ligado(p.uid) && !p.bot && agora - (ON.offDesde[p.uid] || agora) >= 6000) { p.bot = true; p.ausente = true; E.log.push(`${p.nome} caiu: um bot joga no lugar até voltar.`); mudou = true; }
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
  if (!ON.host && ON.hostUid && !ligado(ON.hostUid) && agora - (ON.offDesde[ON.hostUid] || agora) >= 10000 && !(agora - (ON.tomou || 0) < 5000)) {
    const cand = Object.keys(lug).filter(u => u !== ON.hostUid && ligado(u) && (!E || E.jog.some(p => p.uid === u))).sort((a, b) => (lug[a].t || 0) - (lug[b].t || 0));
    if (cand[0] === eu.uid) {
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

// ===== Ranking: o anfitrião grava a colocação (res) e cada um grava os próprios pontos =====
function colocacoes(Ef) {
  const V_ = Ef.vencedores && Ef.vencedores.length ? Ef.vencedores : [Ef.venceu];
  const ord = Ef.jog.map((p, i) => i).sort((a, b) => V_.includes(b) - V_.includes(a) || Ef.jog[b].nivel - Ef.jog[a].nivel || a - b), pos = [];
  ord.forEach((j, k) => { pos[j] = V_.includes(j) ? 1 : k + 1; }); return pos;
}
const pontosPos = pos => PONTOS[Math.min(pos, 4)];
function verFim() {
  if (!ON || !E || !E.fim || ON.fimFeito) return;
  ON.fimFeito = true;
  if (E.jog.filter(p => p.uid).length < 2) return;
  if (E.jog.some(p => p.uid === eu.uid)) localStorage.setItem('masmorrada.pend', ON.cod);
  if (ON.host && !ON.sala.res) {
    if (!ON.sala.ini || agoraServ() - ON.sala.ini < MIN_RANK) aviso('Partida curta demais: não vale ranking.');
    else { const pos = colocacoes(E), up = {}; E.jog.forEach((p, i) => { if (p.uid) up[p.uid] = pos[i]; }); ON.ref.child('res').update(up).catch(() => { }); }
  }
  const cod = ON.cod, r = ON.ref.child('res/' + eu.uid);
  r.on('value', s => { if (s.val() == null) return; r.off(); registrar(cod); }, () => { });
  ON.ouv.push(r);
}
async function registrar(cod) {
  if (!eu || !db || registrar.ocupado) return; registrar.ocupado = true;
  const tirar = () => { if (localStorage.getItem('masmorrada.pend') === cod) localStorage.removeItem('masmorrada.pend'); };
  try {
    const sr = db.ref('masmorrada/' + cod), [res, pago, est] = await Promise.all(['res', 'pago/' + eu.uid, 'estado'].map(k => sr.child(k).once('value').then(s => s.val())));
    if (pago || !est) return tirar();
    if (!res || res[eu.uid] == null) return tirar();
    const Ef = JSON.parse(est), j = Ef.jog.findIndex(p => p.uid === eu.uid);
    if (!Ef.fim || j < 0) return;
    const pos = colocacoes(Ef)[j];
    if (pos !== res[eu.uid]) { tirar(); return aviso('O resultado gravado não confere: a partida não valeu ranking.'); }
    const par = Object.keys(res).find(u => u !== eu.uid); if (!par) return tirar();
    let p = CONTA.perfil || (await db.ref('masmorradaRank/' + eu.uid).once('value')).val();
    if (!p) { p = { nome: perfil().nome, pontos: 1000, vitorias: 0, partidas: 0 }; await db.ref('masmorradaRank/' + eu.uid).set(p); }
    const d = pontosPos(pos);
    await db.ref().update({
      ['masmorradaRank/' + eu.uid]: { nome: limparNome(p.nome) || 'Jogador', pontos: p.pontos + d, vitorias: (p.vitorias || 0) + (pos === 1 ? 1 : 0), partidas: (p.partidas || 0) + 1, ultima: cod, par },
      ['masmorrada/' + cod + '/pago/' + eu.uid]: true,
    });
    tirar();
    aviso(`Ranking: ${pos}º lugar, ${d > 0 ? '+' : '−'}${Math.abs(d)} pontos (${p.pontos + d})`);
  } catch (e) { /* fica pendente para a próxima vez */ }
  finally { registrar.ocupado = false; }
}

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
#mChatBt{position:relative;width:42px;height:42px;border-radius:50%;padding:0;font-size:20px;background:rgba(36,26,18,.92);box-shadow:0 4px 14px rgba(0,0,0,.5)}
#mChatBt i{position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;border-radius:9px;background:#c0392b;color:#fff;font:700 11px/18px sans-serif;font-style:normal;opacity:0;transition:opacity .3s}
#mChatBt i.on{opacity:1}
#mChatP{width:min(320px,calc(100vw - 20px));height:min(380px,55vh);display:flex;flex-direction:column;background:rgba(28,20,14,.96);border:1px solid #5b4630;border-radius:12px;box-shadow:0 10px 40px rgba(0,0,0,.7);opacity:0;transform:translateY(-6px);pointer-events:none;transition:opacity .25s,transform .25s}
#mChat.aberto #mChatP{opacity:1;transform:none;pointer-events:auto}
#mChatL{flex:1;overflow-y:auto;padding:8px 10px;display:flex;flex-direction:column;gap:4px;text-align:left}
#mChatL div{animation:mcFade .3s;word-wrap:break-word}#mChatL b{color:#f0b93c}#mChatL .eu b{color:#8fd18f}#mChatL .big{font-size:22px}
#mChatR{display:flex;flex-wrap:wrap;gap:4px;padding:6px 8px;border-top:1px solid rgba(255,255,255,.08)}
#mChatR button{padding:3px 8px;font-size:13px;border-radius:14px}
#mChatF{display:flex;gap:6px;padding:6px 8px 8px}#mChatF input{flex:1;min-width:0}#mChatF button{padding:5px 12px}
#mChatT{max-width:min(260px,70vw);background:rgba(28,20,14,.94);border:1px solid #5b4630;border-radius:10px;padding:6px 10px;opacity:0;transition:opacity .4s;pointer-events:none;text-align:left}
#mChatT.on{opacity:1}#mChatT b{color:#f0b93c}
@keyframes mcFade{from{opacity:0}to{opacity:1}}
.mo-conta{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;margin:4px 0 8px}.mo-conta small{color:var(--sub,#bba78c);width:100%}
.mo-perfil{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-bottom:8px}
.mo-abas{display:flex;gap:4px;justify-content:center;margin:6px 0}.mo-abas button{border-radius:9px 9px 0 0;opacity:.7}.mo-abas button.on{opacity:1;background:#5e4630;border-color:#f0b93c}
.mo-aba{min-height:120px;border-top:1px solid #5b4630;padding-top:8px}
.mo-lista{max-height:42vh;overflow-y:auto;text-align:left;margin-bottom:8px}.mo-vazia{color:var(--sub,#bba78c);text-align:center}
.mo-sala,.mo-rk{display:flex;align-items:center;gap:10px;padding:6px 8px;border-bottom:1px solid rgba(255,255,255,.07)}
.mo-sala b,.mo-rk b{flex:1;display:flex;flex-direction:column}.mo-sala small,.mo-rk small{color:var(--sub,#bba78c);font-weight:400}
.mo-rk.eu{background:rgba(240,185,60,.12);border-radius:8px}.mo-rk>span:first-child{width:34px;text-align:center}
.mo-pts{color:#f0b93c;font-weight:700}
.mo-liga{display:inline-block;margin-left:6px;padding:1px 7px;border-radius:9px;font-size:11px;font-weight:700;color:#1a120c;background:var(--cor);vertical-align:middle;width:max-content}
.mo-criar{margin:8px 0;text-align:left}.mo-criar summary{cursor:pointer;color:#f0b93c}.mo-criar label{display:block;margin:6px 0}
.mo-gira{display:inline-block;animation:mcGira 1.4s linear infinite}@keyframes mcGira{to{transform:rotate(360deg)}}
.mo-some{opacity:0;pointer-events:none;transition:opacity .4s}.mo-some.on{opacity:1;pointer-events:auto}`;
    document.head.appendChild(st);
    el = document.createElement('div'); el.id = 'mChat';
    el.innerHTML = `<button id="mChatBt" title="Chat" onclick="Chat.alternar()">💬<i id="mChatN"></i></button><div id="mChatT"></div>
    <div id="mChatP"><div id="mChatL"></div><div id="mChatR">${RAPIDAS.map(t => `<button>${t}</button>`).join('')}</div>
    <form id="mChatF"><input id="mChatI" maxlength="120" placeholder="Mensagem…" autocomplete="off"><button class="pri">➤</button></form></div>`;
    document.body.appendChild(el);
    el.querySelectorAll('#mChatR button').forEach(b => b.onclick = () => mandar(b.textContent));
    el.querySelector('#mChatF').onsubmit = ev => { ev.preventDefault(); const i = el.querySelector('#mChatI'); if (mandar(i.value)) i.value = ''; };
  }
  function mandar(txt) {
    txt = String(txt || '').replace(/\s+/g, ' ').trim().slice(0, 120);
    if (!txt || !ref || !eu) return false;
    if (Date.now() - ultimoEnvio < 1200) { aviso('Calma, espere um pouco para mandar outra.'); return false; }
    ultimoEnvio = Date.now();
    ref.push({ uid: eu.uid, nome: perfil().nome, txt: filtrar(txt), t: TS() }).catch(e => aviso('Chat: ' + e.message));
    return true;
  }
  function chegou(sn) {
    const m = sn.val(); if (!m || !m.txt) return;
    const minha = eu && m.uid === eu.uid, txt = filtrar(String(m.txt).slice(0, 120)), so = /^\p{Extended_Pictographic}+$/u.test(txt);
    const l = $('mChatL'), d = document.createElement('div');
    d.className = minha ? 'eu' : ''; d.innerHTML = `<b>${esc(m.nome || '?')}:</b> <span class="${so ? 'big' : ''}">${esc(txt)}</span>`;
    l.appendChild(d); while (l.children.length > 60) l.firstChild.remove(); l.scrollTop = l.scrollHeight;
    if (minha || (m.t && m.t < inicio)) return;
    if (typeof Som !== 'undefined' && Som.msg) Som.msg();
    if (!aberto) {
      naoLidas++; const n = $('mChatN'); n.textContent = naoLidas; n.classList.add('on');
      const t = $('mChatT'); t.innerHTML = `<b>${esc(m.nome || '?')}:</b> ${esc(txt)}`; t.classList.add('on');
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
      el.classList.remove('on', 'aberto'); aberto = false; $('mChatL').innerHTML = ''; $('mChatN').classList.remove('on'); $('mChatT').classList.remove('on');
    },
    alternar() {
      if (!el || !ref) return;
      aberto = !aberto; el.classList.toggle('aberto', aberto);
      if (aberto) { naoLidas = 0; $('mChatN').classList.remove('on'); $('mChatT').classList.remove('on'); const l = $('mChatL'); l.scrollTop = l.scrollHeight; }
    },
    mandar,
    // botão para pôr em qualquer lugar da tela (opcional; o flutuante já existe)
    html: () => `<button onclick="Chat.alternar()" title="Chat">💬</button>`,
    montar,
  };
})();
Chat.montar();
