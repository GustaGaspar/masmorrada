// Revanche: outra partida com a mesma turma e as mesmas opções, sem passar pela sala
const Revanche = (() => {
  const naSalaOn = () => typeof ON !== 'undefined' && !!ON;
  // quem ainda está aqui e jogou esta partida
  const gente = () => naMesa().filter(([u]) => E.jog.some(p => p.uid === u)).map(([u]) => u);
  const quer = u => !!(E.revanche || {})[u];
  let visto = '';
  function corpo() {
    if (!naSalaOn()) return `<button class="pri grande" onclick="Revanche.deNovo()">🔁 Revanche</button>`;
    const g = gente(), n = g.filter(quer).length, eu_ = quer(eu.uid), falta = g.filter(u => !quer(u)).map(u => esc((E.jog.find(p => p.uid === u) || {}).nome || ''));
    return `<button class="pri grande" ${eu_ ? 'disabled' : ''} onclick="Revanche.pedir()">${eu_ ? '✅ Você quer revanche' : '🔁 Revanche'}</button>
      ${g.length > 1 ? `<p>${n ? `<b>${n} de ${g.length}</b> ${n > 1 ? 'querem' : 'quer'} jogar de novo.${eu_ && falta.length ? ` Falta ${falta.join(', ')}.` : ''}` : 'Começa quando todo mundo aceitar.'}</p>` : ''}
      ${eu_ && ON.host && falta.length ? '<button onclick="Revanche.comecar()">Começar já</button>' : ''}`;
  }
  const html = () => `<div id="revanche">${ic(visto = corpo())}</div>`;
  function pedir() {
    if (!E || !E.fim || !naSalaOn() || quer(eu.uid)) return;
    if (ON.vivo === false) return aviso('Sem conexão: esperando a internet voltar…');
    if (ON.host) aceitou(eu.uid);
    else { ON.ref.child('acoes').push({ t: 'revanche', uid: eu.uid }).catch(e => aviso('Falha ao enviar: ' + e.message)); (E.revanche = E.revanche || {})[eu.uid] = 1; }
    som('clique'); olhar();
  }
  // só no anfitrião
  function aceitou(u) { if (!E || !E.fim) return; (E.revanche = E.revanche || {})[u] = 1; desenhar(); }
  function olhar() {
    if (!E || !E.fim || !naSalaOn() || !ON.sala.lugares) return;
    const el = document.getElementById('revanche'), h = corpo(); if (el && h !== visto) { visto = h; el.innerHTML = ic(h); }
    const g = gente(); if (ON.host && !semRede() && g.length && g.includes(eu.uid) && g.every(quer)) comecar();
  }
  function comecar() {
    if (!E || !E.fim || !ON || !ON.host) return;
    const s = ON.sala, g = gente().length, nomes = E.jog.filter(p => !p.uid).map(p => p.nome.replace(/ 🤖$/, '')), bots = nomes.length;
    // times continuam do mesmo tamanho; nas outras mesas, um bot só entra se sobrar pouca gente
    s.bots = Math.max(0, (tamSala() ? E.jog.length : Math.max(g + bots, Math.min(3, E.jog.length))) - g);
    const velho = E; ON.jogo = false; nova(); iniciarOnline(nomes);
    if (!ON.jogo) { ON.jogo = true; E = velho; fimMostrado = true; aviso('Não deu para montar a mesa de novo.'); }
  }
  function nova() { fimMostrado = false; ultimoN = -1; visto = ''; Provoca.calar(); }
  // o estado que chegou já é de outra partida
  function chegou(antes, agora) { if (antes && antes.fim && !agora.fim) { nova(); fechar(); aviso('🔁 Revanche! Boa sorte.'); } }
  // contra os bots: a mesma mesa, com o herói como era no começo
  function deNovo() {
    if (!E) return; const curta = !!E.jog[0].duas, trio = E.tam === 3;
    const cfg = E.jog.map(p => ({ nome: p.nome, bot: !!p.bot, sexo: p.bot ? p.sexo : localStorage.getItem('masmorrada.sexo') || p.sexo, time: p.time }));
    const op = E.modo === 'coop' ? { modo: 'coop', dif: E.dif, curta } : E.modo === 'duplas' ? { modo: trio ? 'trio' : 'duplas', curta, alvo: E.alvo } : curta ? { curta, meta: E.meta } : undefined;
    E = R.novoEstado(cfg, op); nova(); fechar(); desenhar(); som('embaralhar');
  }
  if (typeof setInterval === 'function') setInterval(olhar, 700);
  return { html, pedir, aceitou, comecar, chegou, deNovo };
})();
