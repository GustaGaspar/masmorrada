// Imersão: salas, porta em tela cheia, cenas de luta, narrador, reações, prêmios e conquistas (só visual, não muda regras)
const LER = (k, p) => { try { const v = JSON.parse(localStorage.getItem('masmorrada.' + k)); return v == null ? p : v; } catch (e) { return p; } };
const GUARDAR = (k, v) => { try { localStorage.setItem('masmorrada.' + k, JSON.stringify(v)); } catch (e) { /* sem armazenamento */ } };
const CALMO = matchMedia('(prefers-reduced-motion:reduce)');
const ritmo = () => Math.min(1.35, fator());
function vibrar(p) { try { if (navigator.vibrate && !(typeof Som !== 'undefined' && Som.mudo)) navigator.vibrate(p); } catch (e) { /* sem vibração */ } }

// ===== Desenhos do herói e do monstro =====
function figUrl(p) { return Vestir.fig(p); }
// chifres que passariam do quadro: o Draconato sempre, o Minotauro só com chapéu ou mola
const ALTAS = p => (p.racas || []).some(r => r.ra === 'draconato' || r.ra === 'minotauro' && (p.equip || []).some(k => k.slot === 'cabeca' || k.nome === 'Botas de Mola'));
function figHTML(p, i, cls = '') { const u = figUrl(p); return `<img class="fig ${/Elmo de Chifre|Chapéu Pontudo|Coroa|Capa da Sombra/.test((p.equip || []).map(k => k.nome).join()) || p.galinha || ALTAS(p) ? 'alto ' : ''}${p.visual ? 'aura-' + p.visual : ''} ${cls}" data-fig="${i}" data-veste="${esc(Vestir.chave(p))}" src="${u}" alt="" draggable="false">`; }
function monUrl(c) { try { return (Arte.pintura && Arte.pintura(c)) || Arte.monstro(c); } catch (e) { return ''; } }
function retrato(p) { return `background-image:url('${Vestir.retrato(p)}'),radial-gradient(circle at 50% 35%,#6b5a48,#241810);background-size:cover;background-position:50% 50%`; }
// reação do herói: anima todos os desenhos dele na tela
const REAG = {
  feliz: [[{ transform: 'none' }, { transform: 'translateY(-16%) rotate(-5deg)' }, { transform: 'none' }, { transform: 'translateY(-12%) rotate(5deg)' }, { transform: 'none' }], 900],
  dor: [[{ transform: 'none', filter: 'none' }, { transform: 'translateX(-9%) rotate(-9deg)', filter: 'brightness(1.7) sepia(1) hue-rotate(-40deg) saturate(4)' }, { transform: 'translateX(8%) rotate(7deg)' }, { transform: 'translateX(-4%)' }, { transform: 'none', filter: 'none' }], 700],
  esquiva: [[{ transform: 'none' }, { transform: 'translateX(-14%) rotate(-7deg)', offset: .4 }, { transform: 'none' }], 600],
  fantasma: [[{ transform: 'none', opacity: 1, filter: 'none' }, { transform: 'translateY(-10%)', opacity: .45, filter: 'grayscale(1) brightness(1.8)', offset: .25 }, { transform: 'translateY(-26%) rotate(4deg)', opacity: .35, filter: 'grayscale(1) brightness(1.8)', offset: .75 }, { transform: 'none', opacity: 1, filter: 'none' }], 2800],
  ataca: [[{ transform: 'none' }, { transform: 'translateX(-10%) rotate(-6deg)', offset: .3 }, { transform: 'translateX(26%) rotate(10deg)', offset: .5 }, { transform: 'none' }], 650],
};
function reagir(i, tipo) {
  const r = REAG[tipo]; if (!r || CALMO.matches) return;
  document.querySelectorAll(`[data-fig="${i}"]`).forEach(el => el.animate(r[0], { duration: r[1], easing: 'ease-in-out' }));
}

// escapou de um monstro, mas ainda falta outro: só desvia
function esquivar(i) { const c = E.combate; if (c && c.fuga && R.quemCorre(c) === i && R.faltaFugir(c).length) reagir(i, 'esquiva'); }

// ===== Sala da masmorra =====
let salaAtual = '', camada = 0;
function tipoSala() {
  const c = E.combate, x = c ? c.monstros[0] && c.monstros[0].carta : E.aberta && E.aberta.c;
  if (x && x.tipo === 'monstro') { if (x.nivel >= 14) return 'covil'; const s = Sabor.casa(x.nome); if (s) return s; }
  if (!E.aberta) return 'corredor';
  const L = ['corredor', 'cripta', 'cozinha', 'biblioteca', 'esgoto', 'tesouraria'];
  return L[(E.aberta.n * 7 + String(x && x.nome).length) % L.length];
}
// masmorra em jogo: a pintura dela vira o fundo da mesa
const fundoSala = () => { const t = tipoSala(); return E.masm ? urlsDe(E.masm) : `url('${(Arte.salaPintada && Arte.salaPintada(t)) || Arte.sala(t)}')`; };
const CURTO_MASM = { fuga: v => `${v > 0 ? '+' : '−'}${Math.abs(v)} na fuga`, mon: v => `monstros ${v > 0 ? '+' : '−'}${Math.abs(v)}`, tes: v => `+${v} tesouro`, dupla: v => `dupla +${v}`, blinda: () => 'maldição não pega', venda: v => `venda +${v}`, mao: v => `mão +${v}` };
function verMasm() { if (E && E.masm) verCartaId(E.masm.id); }
function andar() { return Math.max(1, ...E.jog.map(p => p.nivel)); }
function montarCena() {
  if ($('cenario')) return;
  const el = document.createElement('div'); el.id = 'cenario';
  el.innerHTML = `<div class="sala"></div><div class="sala"></div><div class="nevoa"></div><div class="nevoa n2"></div><div class="po">${Array.from({ length: 16 }, () => `<i style="left:${Math.random() * 100 | 0}%;top:${20 + Math.random() * 75 | 0}%;animation-delay:-${(Math.random() * 14).toFixed(1)}s;animation-duration:${(9 + Math.random() * 9).toFixed(1)}s"></i>`).join('')}</div><div class="luzT"></div><div class="fundura"></div>`;
  $('meio').insertBefore(el, $('meio').firstChild);
  const p = document.createElement('div'); p.id = 'placaSala'; (Movel.on ? $('topo') : $('meio')).appendChild(p);
}
function atualizarSala() {
  montarCena(); document.body.classList.toggle('em-luta', !!E.combate);
  const t = tipoSala(), a = andar(), S = Arte.SALAS[t];
  const lugar = E.masm ? E.masm.nome : t;
  if (lugar !== salaAtual) {
    salaAtual = lugar; camada = 1 - camada;
    const L = document.querySelectorAll('#cenario .sala');
    L[camada].style.backgroundImage = fundoSala();
    L[camada].classList.add('on'); L[1 - camada].classList.remove('on');
    $('cenario').style.setProperty('--luz', S.luz);
    if (typeof Som !== 'undefined' && Som.ambiente) Som.ambiente(t);
  }
  const f = (a - 1) / Math.max(1, meta() - 1);
  document.querySelector('#cenario .fundura').style.opacity = (f * .55).toFixed(2);
  document.querySelector('#cenario .nevoa').style.opacity = (.25 + f * .5).toFixed(2);
  $('placaSala').classList.toggle('lugar', !!E.masm);
  set($('placaSala'), E.masm ? `<button onclick="verMasm()" title="${esc(E.masm.txt)}"><b>${esc(E.masm.nome)}</b> <span>${Object.entries(E.masm.regra).map(([k, v]) => CURTO_MASM[k](v)).join(' · ')}</span></button>` : `<b>${S.nome}</b> · ${a}º andar`);
  // música conforme a situação
  const c = E.combate, chefe = c && c.monstros.some(x => Sabor.grau(x.carta) > 2);
  // monstro forte ganha tambores; chefe, tambores e coro
  if (typeof Som !== 'undefined' && Som.clima) { const fz = c ? R.forcaMonstros(E) : 0; Som.clima(c && !E.fim ? 'luta' : 'explora', chefe || fz >= 18 ? 2 : fz >= 10 ? 1 : 0); }
}

// a coisa ruim acontecendo
function cenaRuim(j, mon, txt, atraso) {
  setTimeout(() => {
    if (!E || !E.jog[j]) return;
    const el = document.createElement('div'), T = 1900 * ritmo(); el.className = 'ruimG';
    const bg = urlsDe(mon);
    el.innerHTML = `<div class="qf" style="background-image:${bg}"></div><div class="qm" style="background-image:${bg}"></div><i class="rverm"></i><img class="rh" src="${rolarAntes.fig || figUrl(E.jog[j])}" alt=""><b>${esc(mon.nome)} pegou ${j === meu() ? 'você' : esc(E.jog[j].nome)}!</b><span>${esc(txt)}</span>`;
    const pj = rolarAntes.p && rolarAntes.p.nome === E.jog[j].nome ? rolarAntes.p : E.jog[j], rh = el.querySelector('.rh'), poe = (c, t) => Vestir.careta(pj, c).then(u => u && setTimeout(() => { rh.src = u; }, Math.max(0, t - (Date.now() - t0)))), t0 = Date.now(); poe('medo', 0); poe('dor', T * .4); poe('choro', T * .68);
    document.body.appendChild(el);
    el.animate([{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .85 }, { opacity: 0 }], { duration: T, fill: 'both' }).onfinish = () => el.remove();
    el.querySelector('.qm').animate([{ transform: 'none' }, { transform: 'scale(.94) translateY(2%)', offset: .26 }, { transform: 'scale(1.5) translate(-7%,3%) rotate(-4deg)', offset: .4 }, { transform: 'scale(1.06)', offset: .62 }, { transform: 'none' }], { duration: T, easing: 'ease-in-out' });
    el.querySelector('.rverm').animate([{ opacity: 0 }, { opacity: 0, offset: .37 }, { opacity: .85, offset: .41 }, { opacity: 0, offset: .7 }, { opacity: 0 }], { duration: T, fill: 'both' });
    el.querySelector('.rh').animate([{ transform: 'none', filter: 'none', offset: .36 }, { transform: 'translateX(-24%) rotate(-24deg)', filter: 'brightness(2) sepia(1) hue-rotate(-40deg) saturate(4)', offset: .46 }, { transform: 'translate(-20%,8%) rotate(-70deg)', filter: 'none', offset: .7 }, { transform: 'translate(-20%,8%) rotate(-74deg)' }], { duration: T, fill: 'forwards' });
    setTimeout(() => { if (typeof Som !== 'undefined' && Som.perdeuLuta) Som.perdeuLuta(Sabor.vozDe(mon), j === meu() ? 1 : 0); if (j === meu()) { tremor(); vibrar([120, 50, 80]); } }, T * .4);
  }, atraso);
}
// carta de fuga: o herói some numa nuvem na frente do monstro
const TEMPO_FUMACA = () => 2600 * ritmo();
function cenaFumaca(j, mon, nome, atraso) {
  setTimeout(() => {
    if (!E || !E.jog[j]) return;
    const el = document.createElement('div'), T = TEMPO_FUMACA(), k = [...E.descTes].reverse().find(c => c.nome === nome), eu_ = j === meu(); el.className = 'fumG';
    const pufs = Array.from({ length: 11 }, (_, n) => `<u style="--x:${20 + (n * 37) % 62}%;--y:${24 + (n * 53) % 60}%;--s:${42 + (n * 29) % 40}%"></u>`).join('');
    el.innerHTML = ic(`<div class="fumP">${k ? cartaHTML(k, 'p') : ''}<div class="fumH"><img src="${figUrl(E.jog[j])}" alt="">${pufs}</div><i class="mq" style="background-image:${urlsDe(mon)}"></i></div><b>💨 ${eu_ ? 'Você sumiu' : esc(E.jog[j].nome) + ' sumiu'} na fumaça!</b><span>${esc(nome)}: escapou de ${esc(mon.nome)} mesmo com o dado ruim.</span>`);
    document.body.appendChild(el);
    el.animate([{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .86 }, { opacity: 0 }], { duration: T, fill: 'both' }).onfinish = () => el.remove();
    if (CALMO.matches) return;
    el.querySelector('.fumH img').animate([{ opacity: 1, transform: 'none' }, { opacity: 1, transform: 'translateY(-4%)', offset: .3 }, { opacity: 0, transform: 'translate(-30%,-4%) scale(.9)', offset: .5 }, { opacity: 0, transform: 'translate(-30%,-4%) scale(.9)' }], { duration: T, fill: 'both' });
    el.querySelectorAll('.fumH u').forEach((u, n) => u.animate([{ opacity: 0, transform: 'scale(.2)' }, { opacity: .96, transform: 'scale(1)', offset: .35 }, { opacity: .8, transform: 'scale(1.25) translateY(-8%)', offset: .7 }, { opacity: 0, transform: 'scale(1.6) translateY(-22%)' }], { duration: T * .62, delay: T * .22 + n * 45, fill: 'both', easing: 'ease-out' }));
    el.querySelector('.mq').animate([{ transform: 'none' }, { transform: 'none', offset: .45 }, { transform: 'rotate(-7deg) translateX(-4%)', offset: .58 }, { transform: 'rotate(7deg) translateX(4%)', offset: .72 }, { transform: 'none' }], { duration: T, easing: 'ease-in-out' });
    setTimeout(() => { som('fumaca', 'fraqueza'); som('fx:' + (Sabor.somCarta(k) || 'c_vento')); if (eu_) vibrar([40, 40, 120]); }, T * .22);
  }, atraso);
}
// maldições nas linhas novas do registro: quem jogou, em quem, qual carta e o que aconteceu
function acharMaldicoes(linhas) {
  const L = [];
  linhas.forEach((l, n) => {
    const porta = l.match(/ abriu a porta e caiu numa maldição: (.+)\.$/), toda = !porta && l.match(/ jogou (.+) na mesa toda!$/), jogou = !porta && (!!toda || / jogou .+ em .+!$/.test(l)), masm = jogou && l.includes(' A Masmorra jogou ');
    if (!porta && !jogou) return;
    const alvo = E.jog.findIndex(p => porta ? l.includes(` ${p.nome} abriu a porta`) : toda ? masm || l.includes(` ${p.nome} jogou `) : l.endsWith(` em ${p.nome}!`)), de = porta ? -1 : masm ? -2 : E.jog.findIndex(p => l.includes(` ${p.nome} jogou `));
    if (alvo < 0 || (!porta && !masm && de < 0)) return;
    const nome = porta ? porta[1] : toda ? toda[1] : l.slice(l.indexOf(' jogou ') + 7, l.length - (` em ${E.jog[alvo].nome}!`).length), k = [...E.descPorta, ...(E.descMald || [])].find(c => c.tipo === 'maldicao' && c.nome === nome); if (!k) return;
    // Dev Maldito: conta o que aconteceu com cada um da mesa
    const todos = !!k.mal.dev, res = []; for (const x of linhas.slice(n + 1)) { if (todos) { if (/ jogou | abriu a porta|^Vez de|^🏆/.test(x) || res.length > 8) break; res.push(x); continue; } if (!x.includes(E.jog[alvo].nome) || / jogou | abriu a porta|^Vez de/.test(x) || res.length > 2) break; res.push(x); }
    L.push({ de, alvo, k, res, todos });
  });
  return L;
}
// a carta grande, quem jogou em quem e o que mudou; tocar pula
const malPend = new Set();
function cenaMaldicao(x, atraso) {
  // casca grossa do Orc: o dado rola aqui, para todos verem, e só depois sai o resultado
  const orc = !x.todos && x.res.map(l => l.match(/tirou (\d): a casca grossa/)).find(Boolean), dV = orc && +orc[1], segurou = dV >= 5, resto = x.res.filter(l => x.todos ? !/não segurou\.$/.test(l) : !/a casca grossa/.test(l)), rola = orc ? 1500 : 0, espera = orc ? 900 : 0;
  const T = 5600 * Math.max(.75, Math.min(1.5, fator())) + rola + espera, m = meu(), p = E.jog[x.alvo], nm = i => i === m ? 'você' : esc(E.jog[i].nome), mai = t => t[0].toUpperCase() + t.slice(1);
  const quem = x.todos ? (x.de === -2 ? 'A Masmorra amaldiçoou a mesa toda' : x.de < 0 ? `${mai(nm(x.alvo))} abriu a porta e amaldiçoou a mesa toda` : `${mai(nm(x.de))} amaldiçoou a mesa toda`) : x.de === -2 ? `A Masmorra amaldiçoou ${nm(x.alvo)}` : x.de < 0 ? `${mai(nm(x.alvo))} abriu a porta e caiu numa maldição` : x.de === x.alvo ? `${mai(nm(x.de))} jogou a maldição em si` : `${mai(nm(x.de))} amaldiçoou ${nm(x.alvo)}`;
  const html = `<div class="malQ">${cartaHTML(x.k, 'g')}<div class="malT"><small>🔮 Maldição!</small><b>${quem}</b><p><i>O que ela faz</i>${esc(x.k.txt)}</p>${orc ? `<div class="orcD"><div class="dpalco"><div class="cubo3d"></div></div><span><b>👊 Casca grossa de Orc</b><em>Com 5 ou 6, a maldição não faz nada…</em></span></div>` : ''}<p class="malR"><i>O que aconteceu</i>${resto.map(l => esc(l.replace(/^[^\p{L}\p{N}]+/u, ''))).join('<br>') || 'Nada mudou.'}</p></div>${figHTML(p, x.alvo, 'malF')}</div><em>Toque para pular</em><span class="malBarra"><i></i></span>`;
  const pend = { quando: Date.now() + atraso, fn: () => {
    if (esperaLer()) return; malPend.delete(pend); if (!E) return; som('maldicao', 'ruim'); if (x.alvo === m || x.todos) { tremor(); vibrar([120, 60, 120, 60, 260]); }
    const el = document.createElement('div'); el.className = 'malG'; el.innerHTML = ic(html); document.body.appendChild(el);
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: 'both' });
    const c = el.querySelector('.carta'); if (c && !CALMO.matches) c.animate([{ transform: 'rotateY(180deg) scale(.4)' }, { transform: 'rotateY(0) scale(1)' }], { duration: 700, easing: 'cubic-bezier(.2,1.2,.4,1)', fill: 'backwards' });
    el.querySelector('.malBarra i').animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: T, fill: 'both' });
    let foi = false; const nasceu = Date.now(), sair = () => { if (foi) return; foi = true; clearTimeout(fim); el.style.pointerEvents = 'none'; el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).onfinish = () => el.remove(); };
    const fim = setTimeout(sair, T); el.onclick = () => { const passou = Date.now() - nasceu; if (foi || passou < 400) return; sair(); pularCena(T - passou); };
    if (orc) {
      const d = el.querySelector('.orcD'), res = el.querySelector('.malR'), vivo = fn => () => { if (el.isConnected && !foi) fn(); };
      res.style.opacity = 0; montarCubo(d.querySelector('.cubo3d'));
      setTimeout(vivo(() => { som('dado'); d.classList.add('rolando'); girarCubo(d.querySelector('.cubo3d'), dV); }), espera);
      setTimeout(vivo(() => {
        d.classList.remove('rolando'); d.classList.add(segurou ? 'ok' : 'nao'); d.querySelector('em').textContent = segurou ? `Tirou ${dV}: segurou a maldição!` : `Tirou ${dV}: não segurou.`;
        som(segurou ? 'fx:eq_metal' : 'golpe'); res.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, fill: 'forwards' });
      }), espera + rola);
    }
  } };
  malPend.add(pend); pend.timer = setTimeout(pend.fn, atraso);
  return T + 350;
}
// alguém mostra uma carta para a mesa: o verso sai do herói, cresce e vira; tocar pula
function cenaMostrar(x, atraso) {
  const T = 5000 * Math.max(.75, Math.min(1.4, fator())), minha = x.j === meu(), p = E.jog[x.j];
  const html = `<div class="malQ">${figHTML(p, x.j, 'malF')}<div class="mosC">${cartaHTML(x.c, 'g')}${versoHTML(ehTes(x.c) ? 'tes' : 'porta')}</div><div class="malT"><small>👁️ Olha só!</small><b>${minha ? 'Você está mostrando a carta' : `${esc(p.nome)} está mostrando a carta`}${x.para == null ? '' : minha ? ` só para ${esc(E.jog[x.para].nome)}` : ' só para você'}</b><strong>${esc(x.c.nome)}</strong></div></div><em>Toque para pular</em><span class="malBarra"><i></i></span>`;
  const pend = { quando: Date.now() + atraso, fn: () => {
    if (esperaLer()) return; malPend.delete(pend); if (!E) return; som('carta');
    const el = document.createElement('div'); el.className = 'malG mosG'; el.innerHTML = ic(html); document.body.appendChild(el);
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: 'both' });
    const c = el.querySelector('.carta'), v = el.querySelector('.verso');
    if (CALMO.matches) v.remove();
    else {
      const ida = 620, vira = 260;
      v.animate([{ transform: 'translate(-85%,18%) rotate(-24deg) scale(.25)', opacity: 0 }, { opacity: 1, offset: .25 }, { transform: 'none', opacity: 1 }], { duration: ida, easing: 'cubic-bezier(.2,1.1,.4,1)', fill: 'backwards' });
      v.animate([{ transform: 'perspective(900px) rotateY(0)' }, { transform: 'perspective(900px) rotateY(90deg)' }], { duration: vira, delay: ida, easing: 'ease-in', fill: 'forwards' });
      c.animate([{ transform: 'perspective(900px) rotateY(-90deg)', visibility: 'hidden' }, { transform: 'perspective(900px) rotateY(-90deg)', visibility: 'visible', offset: .01 }, { transform: 'perspective(900px) rotateY(8deg) scale(1.06)', visibility: 'visible', offset: .7 }, { transform: 'none', visibility: 'visible' }], { duration: 520, delay: ida + vira, easing: 'ease-out', fill: 'backwards' });
      el.querySelector('.malF').animate([{ transform: 'translateX(-40%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'ease-out', fill: 'backwards' });
      el.querySelector('.malT').animate([{ transform: 'translateY(16px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 400, delay: 250, easing: 'ease-out', fill: 'backwards' });
    }
    setTimeout(() => { if (el.isConnected && !foi) som('alerta', 'vez'); }, 880);
    el.querySelector('.malBarra i').animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: T, fill: 'both' });
    let foi = false; const nasceu = Date.now(), sair = () => { if (foi) return; foi = true; clearTimeout(fim); el.style.pointerEvents = 'none'; el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).onfinish = () => el.remove(); };
    const fim = setTimeout(sair, T); el.onclick = () => { const passou = Date.now() - nasceu; if (foi || passou < 400) return; sair(); pularCena(T - passou); };
  } };
  malPend.add(pend); pend.timer = setTimeout(pend.fn, atraso);
  return T + 350;
}
// perseguição enquanto o dado rola
function perseguicao(j, mon, ok) {
  let el = $('fuga'); if (el) el.remove();
  if (!mon || CALMO.matches) return;
  el = document.createElement('div'); el.id = 'fuga';
  el.innerHTML = `<img src="${figUrl(E.jog[j])}" alt=""><i class="mq" style="background-image:${urlsDe(mon)}"></i>`;
  $('dado').insertBefore(el, $('dado').firstChild);
  const [h, m] = el.children, T = 1300, pulo = n => Array.from({ length: 9 }, (_, i) => ({ transform: `translate(${n(i / 8)}%,${i % 2 ? -9 : 0}%) rotate(${i % 2 ? -5 : 4}deg)` }));
  h.animate(pulo(q => 30 - q * 30), { duration: T, fill: 'forwards' }); m.animate(pulo(q => 50 - q * 60), { duration: T, fill: 'forwards' });
  setTimeout(() => {
    if (!el.isConnected) return;
    if (ok) { h.animate([{ transform: 'none' }, { transform: 'translate(-190%,-6%) rotate(-10deg)', opacity: 0 }], { duration: 700, fill: 'forwards', easing: 'ease-in' }); m.animate([{ transform: 'translate(-10%,0)' }, { transform: 'translate(0,6%) rotate(12deg)' }], { duration: 500, fill: 'forwards' }); }
    else m.animate([{ transform: 'translate(-10%,0)' }, { transform: 'translate(-75%,-4%) scale(1.15)' }], { duration: 400, fill: 'forwards', easing: 'ease-in' });
  }, T);
  setTimeout(() => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).onfinish = () => el.remove(), 2500);
}
function acharMonstro(nome) {
  const L = [E.chefe ? [E.chefe] : [], E.descPorta, E.combate ? E.combate.monstros.map(x => x.carta) : [], ...E.jog.map(p => p.mao)];
  for (const l of L) { const k = l.find(x => x.nome === nome && x.tipo === 'monstro'); if (k) return k; }
  return { nome, tipo: 'monstro', nivel: 1, e: '👹' };
}

// ===== Narrador =====
function comentar(txt, espera = 0) {
  if (!txt) return; clearTimeout(comentar.e);
  comentar.e = setTimeout(() => {
    const el = $('narrador'); if (!el) return;
    el.innerHTML = ic(`<i>🎭</i><span>${esc(txt)}</span>`); el.classList.add('on'); document.body.classList.add('comentando');
    clearTimeout(comentar.t); comentar.t = setTimeout(() => { el.classList.remove('on'); document.body.classList.remove('comentando'); }, 6500);
  }, espera);
}
function falaBot(i, s, espera = 1100) {
  const p = E.jog[i]; if (!p || !p.bot || i === meu() || Math.random() < .35) return;
  const t = Sabor.falar(R.personalidade(p), s); if (t) setTimeout(() => { if (E && E.jog[i] && !lendo() && anim !== 'minimas') balao(i, '“' + t + '”', 2400); }, espera);
}

// ===== Contas da partida (para os prêmios) =====
let conta = {}; // nome -> números
const ZERO = () => ({ venceu: 0, ajudou: 0, traiu: 0, fugiu: 0, pego: 0, mal: 0, morreu: 0, vendeu: 0, recusou: 0, roubou: 0, maior: null });
function zerarConta() { conta = {}; salaAtual = ''; }
const c_ = i => conta[E.jog[i].nome + i] = conta[E.jog[i].nome + i] || ZERO();
// lê as linhas novas do registro: conta, comenta e anima
function clima(ev, m) {
  const quem = l => acharAtor([l]), nm = i => i === m ? E.jog[i].nome : E.jog[i].nome;
  let fala = null; const diz = (k, d, peso) => { if (!fala || peso > fala[2]) fala = [k, d, peso]; };
  let ruimEm = -1, mal = null, fum = null;
  for (const l of ev.linhas) {
    const i = quem(l), N = i >= 0 ? nm(i) : ''; let x;
    if ((x = l.match(/abriu a porta: (.+) \(nível (\d+)\)!$/)) && i >= 0) diz(+x[2] >= 14 ? 'chefe' : 'portaMonstro', { p: N, m: x[1] }, +x[2] >= 14 ? 6 : 2);
    else if (/caiu numa maldição/.test(l) && i >= 0) { c_(i).mal++; diz('maldicao', { p: N }, 4); setTimeout(() => reagir(i, 'dor'), 700); falaBot(i, 'apanhou', 2000); }
    else if ((x = l.match(/^⚔️ (.+) derrot(?:ou|aram) (.+)!$/))) {
      const nomes = x[1], L = E.jog.map((p, k) => k).filter(k => (' ' + nomes.replace(/,/g, ' ') + ' ').includes(' ' + E.jog[k].nome + ' '));
      const pr = L.find(k => nomes.startsWith(E.jog[k].nome)), q = pr == null ? L[0] : pr;
      const ms = x[2].split(' e ').map(acharMonstro).sort((a, b) => b.nivel - a.nivel)[0];
      L.forEach(k => { const c = c_(k); if (k === q) { c.venceu++; if (!c.maior || ms.nivel > c.maior.nivel) c.maior = { nome: ms.nome, nivel: ms.nivel }; } else c.ajudou++; setTimeout(() => reagir(k, 'feliz'), 500); });
      if (q != null) { diz(L.length > 1 ? 'ajudou' : 'vitoria', { p: nm(q), a: L.length > 1 ? nm(L.find(k => k !== q)) : '', m: x[2] }, 3); falaBot(q, 'venceu'); }
      if (L.includes(m)) { vibrar([30, 30, 60]); if (m === q) conquista('monstros', 1, ms.nivel); else conquista('ajudas', 1); }
    }
    else if ((x = l.match(/^🎲 .+ contra (.+): (não )?escapou[!.]$/) || l.match(/^😵 .+ não escapou de (.+)\.$/)) && i >= 0) {
      if (x[2] || l.startsWith('😵')) { c_(i).pego++; ruimEm = i; mal = acharMonstro(x[1]); diz('pego', { p: N, m: x[1] }, 5); falaBot(i, 'apanhou', 2900); }
      else { c_(i).fugiu++; diz('escapou', { p: N, m: x[1] }, 4); esquivar(i); falaBot(i, 'fugiu', 1100); if (i === m) conquista('fugas', 1); }
    }
    else if ((x = l.match(/^💨 .+ usou (.+) e escapou de (.+)!$/)) && i >= 0) { c_(i).fugiu++; diz('escapou', { p: N, m: x[2] }, 4); falaBot(i, 'fugiu', 2400); if (i === m) conquista('fugas', 1); fum = { i, mon: acharMonstro(x[2]), nome: x[1] }; }
    else if ((x = l.match(/^🔮 .+ voou e escapou de (.+)!$/)) && i >= 0) { c_(i).fugiu++; diz('escapou', { p: N, m: x[1] }, 4); esquivar(i); if (i === m) conquista('fugas', 1); }
    else if ((x = l.match(/^🫡 .+ deixou .+ no lugar e escapou de (.+)!$/)) && i >= 0) { c_(i).fugiu++; diz('escapou', { p: N, m: x[1] }, 4); if (i === m) conquista('fugas', 1); }
    else if (/💀 .+ morreu!/.test(l) && i >= 0) { c_(i).morreu++; diz('morte', { p: N }, 8); setTimeout(() => reagir(i, 'fantasma'), ruimEm >= 0 ? 2700 : 300); }
    else if ((x = l.match(/ A Masmorra jogou .+ em (.+)!$/))) { const alvo = E.jog.findIndex(p => p.nome === x[1]); if (alvo >= 0) { c_(alvo).mal++; setTimeout(() => reagir(alvo, 'dor'), 900); } }
    else if (/punhalada nas costas|soltou um monstro errante|a favor do monstro/.test(l) && i >= 0) trair(i);
    else if ((x = l.match(/ jogou (.+) em (.+)[!.]$/)) && i >= 0) {
      const alvo = E.jog.findIndex(p => p.nome === x[2]);
      if (alvo >= 0) { if (alvo !== i) { c_(alvo).mal++; trair(i); setTimeout(() => reagir(alvo, 'dor'), 900); } }
      else if (E.combate && E.combate.quem !== i && !/Filhote|Baiano|Mineiro/.test(x[1])) trair(i);
    }
    else if (/não vai ajudar\.$/.test(l) && i >= 0) {
      c_(i).recusou++;
      // o narrador comenta só a primeira recusa de cada luta
      const lt = E.combate && E.combate.inicio; if (lt != null && clima.recusa !== lt) { clima.recusa = lt; diz('recusa', { p: N }, 3); }
    }
    else if ((x = l.match(/^🎲 (.+) tirou \d+: a serenata conquistou (.+), que vai ajudar de graça!$/))) diz('serenataSim', { p: x[1], a: x[2] }, 4);
    else if ((x = l.match(/^🎲 (.+) tirou \d+: (.+) não ligou para a serenata\.$/))) diz('serenataNao', { p: x[1], a: x[2] }, 4);
    else if ((x = l.match(/^✨ (.+) descartou .+ e ressuscitou .+ do descarte\.$/))) diz('ressurreicao', { p: x[1] }, 3);
    else if ((x = l.match(/^🎭 (.+) fez uma ilusão de (.+) \(\+\d+\)!$/))) diz('ilusao', { p: x[1], m: x[2] }, 4);
    else if ((x = l.match(/^🐲 (.+) soltou uma baforada/))) diz('baforada', { p: x[1] }, 3);
    else if ((x = l.match(/^🐂 (.+) viu vermelho/))) diz('vermelho', { p: x[1] }, 5);
    else if ((x = l.match(/^🐂 (.+) descartou .+ e deu meia-volta no labirinto: (.+) foi para o fundo/))) diz('labirinto', { p: x[1], m: x[2] }, 4);
    else if (/^💰 .+ vendeu/.test(l) && i >= 0) { c_(i).vendeu++; diz('venda', { p: N }, 2); reagir(i, 'feliz'); }
    else if (/saqueou a sala/.test(l) && i >= 0) { if (Math.random() < .4) diz('saque', { p: N }, 1); }
    else if (/ e roubou .+ de /.test(l) && i >= 0) { c_(i).roubou++; diz('roubo', { p: N }, 5); }
  }
  function trair(i) { c_(i).traiu++; diz('traicao', { p: nm(i) }, 4); falaBot(i, 'traiu', 2000); if (i === m) conquista('traicoes', 1); }
  ev.niv.forEach(([i, d]) => { if (d > 0) setTimeout(() => reagir(i, 'feliz'), 200); else if (ruimEm < 0) reagir(i, 'dor'); if (d > 0 && !E.modo && E.jog[i].nivel === meta() - 1) diz('quase', { p: nm(i) }, 7); });
  // cena da derrota: durante a leitura ou com animações mínimas, só a minha
  const verRuim = j => j === m || (!ev.quieto && anim !== 'minimas'); if (ruimEm >= 0 && !verRuim(ruimEm)) ruimEm = -2; if (fum && !verRuim(fum.i)) fum = null;
  if (ruimEm >= 0) { const l = ev.linhas.find(t => t.startsWith(mal.nome + ': ')); cenaRuim(ruimEm, mal, l ? l.slice(mal.nome.length + 2) : mal.txt || '', ev.dado ? 700 : 200); }
  if (fum) cenaFumaca(fum.i, fum.mon, fum.nome, 150);
  if (ev.dano && ruimEm < 0) vibrar(120);
  if (ev.fim) { const V_ = vencedores(); V_.forEach(i => setTimeout(() => reagir(i, 'feliz'), 600)); if (V_.includes(m)) conquista('vitorias', 1); }
  if (fala && (fala[2] > 2 || Math.random() < .6)) comentar(Sabor.narrar(fala[0], fala[1]), ruimEm >= 0 ? 2700 : ev.porta ? temposCena(ev.porta.c, true).total : ev.combateNovo ? 2300 * ritmo() : 700);
  return { ruim: ruimEm >= 0, fumaca: !!fum };
}

// ===== Prêmios e história do fim =====
function premios() {
  const L = [
    ['😈', 'Maior Traidor', 'traiu', n => `atrapalhou ${n} ${n > 1 ? 'vezes' : 'vez'}`], ['🤝', 'Melhor Amigo', 'ajudou', n => `ajudou em ${n} ${n > 1 ? 'lutas' : 'luta'}`],
    ['🌧️', 'Mais Azarado', 'azar', n => `${n} ${n > 1 ? 'desgraças' : 'desgraça'}`], ['🏃', 'Pernas de Ouro', 'fugiu', n => `fugiu ${n} ${n > 1 ? 'vezes' : 'vez'}`],
    ['⚔️', 'Caça-Monstros', 'venceu', n => `venceu ${n} ${n > 1 ? 'lutas' : 'luta'}`], ['💰', 'Rei da Feira', 'vendeu', n => `vendeu itens ${n} ${n > 1 ? 'vezes' : 'vez'}`], ['🙅', 'Ocupado Demais', 'recusou', n => `negou ajuda ${n} ${n > 1 ? 'vezes' : 'vez'}`],
  ];
  const tem = new Set(), out = [];
  for (const [e, t, k, f] of L) {
    const v = E.jog.map((p, i) => { const c = c_(i); return [i, k === 'azar' ? c.pego + c.mal + c.morreu : c[k]]; }).filter(x => x[1] > 0 && !tem.has(x[0])).sort((a, b) => b[1] - a[1])[0];
    if (v) { tem.add(v[0]); out.push({ i: v[0], e, t, d: f(v[1]) }); }
  }
  return out;
}
function historia(i) {
  const c = c_(i), P = [];
  if (c.maior) P.push(`derrubou ${c.maior.nome} (nível ${c.maior.nivel})`);
  if (c.traiu) P.push(c.traiu > 1 ? `apunhalou os amigos ${c.traiu} vezes` : 'traiu um amigo');
  if (c.morreu) P.push(c.morreu > 1 ? `morreu ${c.morreu} vezes` : 'morreu e voltou');
  if (c.pego && P.length < 3) P.push(c.pego > 1 ? `foi pego por ${c.pego} monstros` : 'foi pego na fuga');
  if (c.ajudou && P.length < 3) P.push('ajudou quem precisava');
  if (c.fugiu && P.length < 3) P.push('fugiu com elegância');
  if (!P.length) return 'Passou pela masmorra sem ninguém notar.';
  const s = P.length > 1 ? P.slice(0, -1).join(', ') + ' e ' + P[P.length - 1] : P[0];
  return s[0].toUpperCase() + s.slice(1) + '.';
}
function htmlFimExtra() {
  const pr = premios();
  return pr.length ? `<div class="premios">${pr.map(x => `<div class="premio">${figHTML(E.jog[x.i], x.i)}<b>${x.e} ${x.t}</b><span>${esc(E.jog[x.i].nome)}</span><small>${x.d}</small></div>`).join('')}</div>` : '';
}

// ===== Conquistas e auras =====
const CONQ = [
  ['ouro', '🏆', 'Campeão', 'Vença 1 partida', 'vitorias', 1], ['fogo', '🐲', 'Mata-Chefe', 'Derrote um monstro de nível 14 ou mais', 'chefes', 1],
  ['gelo', '🏃', 'Fujão Profissional', 'Fuja 10 vezes', 'fugas', 10], ['sombra', '😈', 'Amigo da Onça', 'Atrapalhe 10 vezes', 'traicoes', 10], ['trevo', '🤝', 'Mão Amiga', 'Ajude em 5 lutas', 'ajudas', 5],
  ['platina', '👑', 'Platina', 'Desbloqueie todas as outras conquistas', 'todas', 5],
];
// quanto já fez de uma conquista; a platina conta as outras prontas
const feito = (T, c) => c[4] === 'todas' ? CONQ.filter(o => o[4] !== 'todas' && (T[o[4]] || 0) >= o[5]).length : T[c[4]] || 0;
const NOME_AURA = { ouro: 'Aura de ouro', fogo: 'Aura de fogo', gelo: 'Aura de gelo', sombra: 'Aura das sombras', trevo: 'Aura da sorte', platina: 'Aura arco-íris' };
function conquista(k, n, nivel) {
  if (Aula.on) return;
  const T = LER('feitos', {}), antes = CONQ.filter(c => feito(T, c) >= c[5]);
  T[k] = (T[k] || 0) + n; if (nivel >= 14) T.chefes = (T.chefes || 0) + 1;
  GUARDAR('feitos', T);
  const novas = CONQ.filter(c => feito(T, c) >= c[5] && !antes.includes(c)), plat = novas.some(c => c[0] === 'platina');
  novas.filter(c => c[0] !== 'platina').forEach(c => anunciar(`🏅 ${c[2]}`, `Conquista nova! Liberou: ${NOME_AURA[c[0]]}. Use em Conquistas, na tela inicial.`, 'bom'));
  if (plat) anunciar('👑 Platina!', 'Você completou todas as conquistas! Liberou: Aura arco-íris. Use em Conquistas, na tela inicial.', 'bom');
}
const temAura = v => { const c = CONQ.find(x => x[0] === v); return !!c && feito(LER('feitos', {}), c) >= c[5]; };
const minhaAura = () => { const v = LER('aura', ''); return temAura(v) ? v : ''; };
function telaConquistas() {
  const T = LER('feitos', {}), at = minhaAura(), eu_ = { nome: localStorage.getItem('masmorrada.nome') || 'Você', sexo: localStorage.getItem('masmorrada.sexo') || 'm' };
  abrir(`<h3>🏅 Conquistas</h3><p class="sub">Cada conquista libera uma aura para o seu herói. É só enfeite, não dá vantagem.</p><div class="conqs">
  <button class="conq ${at ? '' : 'on'}" onclick="usarAura('')">${figHTML(eu_, 'x')}<b>Sem aura</b></button>
  ${CONQ.map(([v, e, t, d, k, n]) => { const q = Math.min(n, feito(T, [v, e, t, d, k, n])), ok = q >= n; return `<button class="conq ${v === 'platina' ? 'plat' : ''} ${at === v ? 'on' : ''}" ${ok ? '' : 'disabled'} onclick="usarAura('${v}')">${figHTML({ ...eu_, visual: v }, 'x')}<b>${e} ${t}</b><small>${d}</small><small>${ok ? NOME_AURA[v] : `${q} de ${n}`}</small></button>`; }).join('')}</div>
  <div class="op"><button onclick="telaInicio()">Voltar</button></div>`);
  $('caixa').classList.add('larga');
}
function usarAura(v) { GUARDAR('aura', v); telaConquistas(); }
// leva a aura escolhida para a partida
function levarAura() {
  const m = meu(), v = minhaAura(); if (!E || E.fim || m < 0 || (E.jog[m].visual || '') === v) return;
  if (souHost()) { E.jog[m].visual = v; desenhar(); }
  else if (ON && ON.aura !== v) { ON.aura = v; ON.ref.child('acoes').push({ t: 'visual', v, uid: eu.uid }).catch(() => { }); }
}

// ===== Reações em cima dos heróis =====
const REACOES = ['🍅', '👏', '😂', '😱', '❤️', '🧂'];
function menuReacao(i, ev) {
  if (ev) ev.stopPropagation();
  abrir(`<h3>Reagir com ${esc(E.jog[i].nome)}</h3><div class="reacs">${REACOES.map(r => `<button onclick="reagirCom('${r}',${i})">${r}</button>`).join('')}</div><div class="op"><button onclick="fechar()">Fechar</button></div>`);
}
function reagirCom(r, i) {
  const m = meu(); fechar(); if (m < 0 || Date.now() - (reagirCom.t || 0) < 1300) return; reagirCom.t = Date.now();
  mostrarReacao(r, m, i);
  if (typeof ON !== 'undefined' && ON) Chat.mandar(`${r} → ${E.jog[i].nome}`);
  else if (E.jog[i].bot && Math.random() < .6) setTimeout(() => { if (E && E.jog[i]) mostrarReacao(r === '🍅' || r === '🧂' ? '🍅' : ['❤️', '😂'][Math.random() * 2 | 0], i, m); }, 1500);
}
// mensagem do chat no formato "🍅 → Nome" vira animação
function reacaoDoChat(uid, txt) {
  const x = String(txt).match(/^(\S+) → (.+)$/); if (!x || !REACOES.includes(x[1]) || !E) return;
  const de = E.jog.findIndex(p => p.uid === uid), para = E.jog.findIndex(p => p.nome === x[2]); if (de >= 0 && para >= 0) mostrarReacao(x[1], de, para);
}
function mostrarReacao(r, de, para) {
  const alvo = i => [...document.querySelectorAll(`[data-fig="${i}"]`)].find(e => e.getClientRects().length) || $(i === meu() ? 'euFicha' : 'op' + i);
  const a = alvo(de), b = alvo(para); if (!a || !b) return;
  const p = a.getBoundingClientRect(), q = b.getBoundingClientRect(), x0 = p.left + p.width / 2, y0 = p.top + p.height / 2, x1 = q.left + q.width / 2, y1 = q.top + q.height * .35, el = document.createElement('div');
  el.className = 'reac'; el.innerHTML = ic(r); $('fx').appendChild(el);
  const T = v => `translate(${v[0]}px,${v[1]}px) translate(-50%,-50%) rotate(${v[2]}deg) scale(${v[3]})`;
  el.animate([{ transform: T([x0, y0, 0, .5]), opacity: 0 }, { opacity: 1, offset: .1 }, { transform: T([(x0 + x1) / 2, Math.min(y0, y1) - 60, 200, 1.2]), offset: .5 }, { transform: T([x1, y1, 360, 1]), opacity: 1 }], { duration: 750, easing: 'ease-in' }).onfinish = () => {
    if (r === '🍅') { el.innerHTML = ic('💥'); som('ruim'); }
    el.animate([{ transform: T([x1, y1, 0, 1.1]), opacity: 1 }, { transform: T([x1, y1 - 14, 0, 1.6]), opacity: 1, offset: .4 }, { transform: T([x1, y1 - 40, 0, 1.3]), opacity: 0 }], { duration: 900 }).onfinish = () => el.remove();
    reagir(para, r === '🍅' || r === '🧂' ? 'dor' : 'feliz');
  };
}
