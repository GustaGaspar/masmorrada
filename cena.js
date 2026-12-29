// Visual pintado: ícones no lugar dos emojis, quadro do monstro, porta abrindo e entrada de cada monstro (só visual)
const EMO = {
  '💰': 'bau', '🪙': 'moeda', '🏆': 'trofeu', '🔄': 'troca', '🤝': 'aperto', '🎁': 'presente', '🔮': 'cristal', '💀': 'caveira', '☠': 'caveira', '🎲': 'dado', '⚔': 'espadas', '🚪': 'porta',
  '▶': 'sino', '✋': 'luva', '🙌': 'manoplas', '⬆': 'sobe', '⏰': 'relogio', '⚠': 'sino', '💪': 'forca', '🗡': 'adaga', '💥': 'explosao', '🏃': 'bota', '🔍': 'lupa', '😈': 'diabo', '👹': 'diabo',
  '⏳': 'ampulheta', '🗑': 'cartas', '🃏': 'cartas', '🪖': 'elmo', '🦺': 'peitoral', '👢': 'bota', '🎒': 'mochila', '🦸': 'capa', '🧬': 'pocao', '🐓': 'galinha', '🐔': 'galinha', '🦆': 'galinha', '🪞': 'espelho',
  '🍅': 'tomate', '👯': 'espelho', '🆘': 'sino', '🙅': 'pare', '🦶': 'bota', '🫴': 'luva', '🤖': 'robo', '✔': 'certo', '💫': 'anjo', '🙏': 'anjo', '😇': 'anjo', '✨': 'anjo', '🪓': 'espadas', '🔇': 'corneta', '🔊': 'corneta',
  '🎵': 'nota', '📜': 'pergaminho', '📖': 'livro', '🌐': 'globo', '🌍': 'globo', '🏅': 'medalha', '🎉': 'medalha', '🧂': 'sal', '😂': 'rindo', '😱': 'medo', '❤': 'coracao', '👏': 'palmas', '👍': 'palmas', '🎭': 'mascaras',
  '💨': 'vento', '🌧': 'nuvem', '🐲': 'dragao', '⚡': 'raio', '🔒': 'cadeado', '📋': 'prancheta', '💬': 'balao', '🏰': 'castelo', '👑': 'coroa', '😡': 'raiva', '🧠': 'cerebro', '🐢': 'tartaruga', '🐇': 'lebre',
  '🤞': 'dado', '🧰': 'bau', '🍵': 'pocao', '🪔': 'cristal', '🛡': 'escudo', '🧙': 'chapeu', '↕': 'troca', '🔔': 'sino', '🧺': 'presente',
};
const icone = (n, cls = '') => { const i = PintUI.ICONES.indexOf(n); return i < 0 ? '' : `<i class="ico ${cls}" style="--i:${i % 8};--j:${i >> 3}"></i>`; };
// troca emoji por ícone pintado só no texto, nunca dentro das tags
const RE_EMO = /<option[\s\S]*?<\/option>|<[^>]*>|(\p{Extended_Pictographic})\uFE0F?/gu;
const ic = h => String(h).replace(RE_EMO, (t, e) => e && EMO[e] ? icone(EMO[e]) : t);
// miniatura redonda da pintura da carta, para usar ao lado do nome
const mini = k => { const u = Arte.pintura && Arte.pintura(k); return u ? `<i class="mico" style="background-image:url('${u}')"></i>` : k.e || ''; };

// ===== Heróis pintados =====
const NOVATO = { 'Brutus': 3, 'Dona Zica': 2, 'Tobias': 1, 'Maga Lu': 1, 'Seu Juca': 2, 'Pipoca': 4 };
// com duas classes o visual é um só, tanto faz qual entrou primeiro
const ORDEM_CL = ['bardo', 'clerigo', 'barbaro', 'ladino', 'feiticeiro'];
const classesVis = p => (p.classes || []).map(k => k.cl).sort((a, b) => ORDEM_CL.indexOf(a) - ORDEM_CL.indexOf(b));
function figNome(p) {
  const [c, c2] = classesVis(p), r = (p.racas || [])[0], s = p.sexo === 'f' ? 'f' : 'm';
  // duas classes: corpo pintado com a roupa das duas
  if (c2) { const n = `${c}x${c2}-${(p.racas || []).map(k => k.ra).sort().join('_') || 'humano'}-${s}`; if (typeof PECAS === 'undefined' || PECAS.corpos[n]) return n; }
  // duas raças: corpo próprio da mistura, pintado com cada classe
  if (p.racas && p.racas[1]) { const n = `${c || 'novato'}-${p.racas.map(k => k.ra).sort().join('_')}-${s}`; if (typeof PECAS === 'undefined' || PECAS.corpos[n]) return n; }
  if (c || r) {
    const cl = c || 'novato', n = `${cl}-${r ? r.ra : 'humano'}-${s}`;
    // raça sem corpo pintado usa o de humano
    return r && typeof PECAS !== 'undefined' && !PECAS.corpos[n] ? (c ? `${cl}-humano-${s}` : `novato-humano1-${s}`) : n;
  }
  let h = 0; for (const ch of p.nome) h = (h * 31 + ch.charCodeAt(0)) % 997;
  return `novato-humano${NOVATO[p.nome] || 1 + h % 4}-${s}`;
}

// ===== Jeito de cada monstro: [movimento, efeito, cor] =====
const CENAS = {
  'Lesma de Meia Usada': ['rasteja', 'gosma', '#a8d84a'], 'Rato Contador': ['espreita', 'moedas', '#ffcf5a'], 'Pombo Rabugento': ['voa', 'penas', '#c8d0e0'], 'Sapo Fofoqueiro': ['salta', 'gotas', '#7ad86a'],
  'Carapanã de Rondônia': ['voa', 'faiscas', '#ffc93a'], 'Goblin Estagiário': ['salta', 'papeis', '#a8d84a'], 'Cogumelo Mal-Humorado': ['cresce', 'esporos', '#ffb07a'], 'Morcego Insone': ['voa', 'fumaca', '#8a7ad0'],
  'Esqueleto Dançarino': ['danca', 'notas', '#f0e0b0'], 'Fantasma do Wi-Fi': ['assombra', 'raios', '#7ad0ff'], 'Galinha Ninja': ['gira', 'penas', '#ffffff'], 'Cobra de Brasília': ['rasteja', 'papeis', '#7ad87a'],
  'Armário Mímico': ['abocanha', 'poeira', '#e8b060'], 'Troll do Comentário': ['abocanha', 'papeis', '#8ac88a'], 'Zumbi de Escritório': ['levanta', 'papeis', '#a8d08a'], 'Polvo Burocrata': ['emerge', 'papeis', '#e08ab8'],
  'Bruxa da Planilha': ['assombra', 'papeis', '#a0f07a'], 'Ogro Cozinheiro': ['cai', 'fogo', '#ff9a4a'], 'Lobisomem de Pijama': ['investe', 'garras', '#a8c0ff'], 'Minotauro Perdido': ['investe', 'poeira', '#e8b080'],
  'Múmia Despenteada': ['levanta', 'poeira', '#e8dcb0'], 'Gárgula Fofoqueira': ['cai', 'pedras', '#a8b0c0'], 'Vampiro Vegano': ['assombra', 'fumaca', '#e0303a'], 'Golem da Burocracia': ['cai', 'papeis', '#d8c090'],
  'Hidra de Três Opiniões': ['cresce', 'fogo', '#7af06a'], 'Kraken de Banheira': ['emerge', 'bolhas', '#a8e8ff'], 'Dragão de Estimação': ['investe', 'fogo', '#ff7a2a'], 'Lich Aposentado': ['assombra', 'raios', '#7affc0'],
  'Titã do Trânsito': ['cai', 'fumaca', '#ffb03a'], 'Meia Perdida Viva': ['gira', 'faiscas', '#ffd0e0'], 'Barata Fujona': ['espreita', 'poeira', '#d8a060'], 'Ganso de Guarda': ['investe', 'penas', '#ffffff'],
  'Caranguejo de Aracaju': ['espreita', 'moedas', '#ff9a6a'], 'Corvo Agourento': ['voa', 'penas', '#50506e'], 'Gelatina Faminta': ['cresce', 'gosma', '#6af0a0'], 'Fantasma da Sogra': ['assombra', 'fumaca', '#d0e0ff'],
  'Capivara de Curitiba': ['investe', 'poeira', '#d8a878'], 'Aranha Tricoteira': ['desce', 'teia', '#f0f0ff'], 'Cavaleiro Desmiolado': ['levanta', 'faiscas', '#a8d0ff'], 'Urso de Pelúcia Possuído': ['abocanha', 'fumaca', '#c02040'],
  'Banshee Desafinada': ['assombra', 'notas', '#b0f0ff'], 'Tubarão de Boa Viagem': ['emerge', 'gotas', '#7ad0ff'], 'Esfinge Charadista': ['levanta', 'poeira', '#ffd88a'], 'Ciclope Míope': ['cai', 'pedras', '#d8b088'],
  'Dinossauro do Acre': ['investe', 'pedras', '#a8d06a'], 'ET de Varginha': ['desce', 'raios', '#9affa0'], 'Jacaré do Pantanal': ['abocanha', 'gotas', '#8ac86a'], 'Boto Galanteador': ['emerge', 'notas', '#ffa8c8'],
  'Mula sem Cabeça': ['investe', 'fogo', '#ff7a2a'], 'Golem do Monte Roraima': ['levanta', 'pedras', '#a8c0a0'],
  'Extintor Possuído': ['salta', 'fumaca', '#f0f4ff'], 'Jorge da Moto': ['investe', 'fumaca', '#ff8a5a'], 'Vaca do Vizinho': ['cresce', 'notas', '#ffa8c8'], 'Toureiro de Araque': ['espreita', 'poeira', '#ff5a4a'], 'Anão de Jardim Invejoso': ['cai', 'pedras', '#8ac0ff'],
  'Carnaval de Salvador': ['cresce', 'notas', '#ff7ad0'], 'São João de Campina Grande': ['cresce', 'fogo', '#ff9a3a'], 'Lençóis Maranhenses': ['cresce', 'poeira', '#f0e0b0'], 'Floresta Amazônica': ['cresce', 'esporos', '#8af07a'],
  'Pizzaria de Brasília': ['cresce', 'fumaca', '#ffc070'], 'Feira de Caruaru': ['cresce', 'moedas', '#ffd45a'], 'Geada de São Joaquim': ['cresce', 'esporos', '#d8f0ff'], 'Churrascada Gaúcha': ['cresce', 'fumaca', '#ff9a5a'],
};
// chefões do Todos Juntos
Object.assign(CENAS, { 'Golem do Cartório': ['cai', 'papeis', '#e8c880'], 'Sogra Ancestral': ['assombra', 'raios', '#9ff0ff'], 'Dragão do Pedágio': ['investe', 'moedas', '#ffb02a'], 'Rei do Engarrafamento': ['cai', 'fumaca', '#ff8a3a'] });
const cenaDe = c => CENAS[c.nome] || (c.tipo === 'maldicao' ? ['assombra', 'fumaca', '#a04af0'] : c.tipo === 'monstro' ? ['investe', 'poeira', '#ffb060'] : ['cresce', 'faiscas', '#ffd45a']);
// como a figura entra: começa fora do lugar e termina parada
const MOVE = {
  salta: [{ transform: 'translateY(75%) scale(.5,.8)' }, { transform: 'translateY(-20%) scale(.94,1.14)', offset: .34 }, { transform: 'translateY(4%) scale(1.14,.84)', offset: .5 }, { transform: 'translateY(-9%) scale(.97,1.05)', offset: .66 }, { transform: 'translateY(1%) scale(1.04,.96)', offset: .82 }, { transform: 'none' }],
  emerge: [{ transform: 'translateY(95%) rotate(5deg)' }, { transform: 'translateY(46%) rotate(-5deg)', offset: .28 }, { transform: 'translateY(56%) rotate(3deg)', offset: .42 }, { transform: 'translateY(-9%) scale(1.13)', offset: .72 }, { transform: 'none' }],
  voa: [{ transform: 'translate(-85%,-60%) scale(.25) rotate(-26deg)' }, { transform: 'translate(48%,-26%) scale(.6) rotate(20deg)', offset: .32 }, { transform: 'translate(-24%,12%) scale(1.24) rotate(-10deg)', offset: .62 }, { transform: 'translateY(-5%) scale(.98) rotate(3deg)', offset: .82 }, { transform: 'none' }],
  investe: [{ transform: 'scale(.14)' }, { transform: 'scale(.24) translateX(-6%)', offset: .24 }, { transform: 'scale(.2) translateX(4%)', offset: .38 }, { transform: 'scale(1.6)', offset: .62 }, { transform: 'scale(.95)', offset: .78 }, { transform: 'none' }],
  espreita: [{ transform: 'translateX(85%)' }, { transform: 'translateX(40%) rotate(-8deg)', offset: .22 }, { transform: 'translateX(44%) rotate(-5deg)', offset: .42 }, { transform: 'translateX(80%)', offset: .54 }, { transform: 'translateX(-12%) scale(1.06) rotate(5deg)', offset: .78 }, { transform: 'none' }],
  cai: [{ transform: 'translateY(-130%)' }, { transform: 'translateY(0) scale(1.18,.74)', offset: .36, easing: 'ease-out' }, { transform: 'translateY(-11%) scale(.95,1.07)', offset: .54, easing: 'ease-in' }, { transform: 'translateY(0) scale(1.07,.92)', offset: .7 }, { transform: 'none' }],
  desce: [{ transform: 'translateY(-120%) rotate(180deg)' }, { transform: 'translateY(-34%) rotate(174deg)', offset: .4 }, { transform: 'translateY(-44%) rotate(188deg)', offset: .54 }, { transform: 'translateY(4%) rotate(-6deg)', offset: .82 }, { transform: 'none' }],
  assombra: [{ transform: 'scale(1.5) skewX(14deg)', opacity: 0 }, { transform: 'translateX(-14%) scale(1.2)', opacity: .5, offset: .2 }, { transform: 'translateX(16%) scale(.9)', opacity: .05, offset: .36 }, { transform: 'translateX(9%) scale(1.12) skewX(-7deg)', opacity: .75, offset: .52 }, { transform: 'scale(1.3)', opacity: .12, offset: .66 }, { transform: 'none', opacity: 1 }],
  rasteja: [{ transform: 'translateX(-90%) scale(1.14,.86)' }, { transform: 'translateX(-60%) scale(.9,1.06)', offset: .22 }, { transform: 'translateX(-40%) scale(1.14,.88)', offset: .42 }, { transform: 'translateX(-16%) scale(.93,1.05)', offset: .64 }, { transform: 'translateX(4%) scale(1.07,.94)', offset: .84 }, { transform: 'none' }],
  danca: [{ transform: 'translateX(-75%) rotate(-20deg)' }, { transform: 'translate(-40%,-12%) rotate(16deg)', offset: .22 }, { transform: 'translate(-18%,0) rotate(-16deg)', offset: .4 }, { transform: 'translate(7%,-13%) rotate(15deg)', offset: .58 }, { transform: 'translate(0,0) rotate(-10deg)', offset: .74 }, { transform: 'translate(0,-6%) rotate(6deg)', offset: .88 }, { transform: 'none' }],
  gira: [{ transform: 'translate(75%,-55%) rotate(-900deg) scale(.1)' }, { transform: 'rotate(14deg) scale(1.22)', offset: .62 }, { transform: 'rotate(-8deg) scale(.95)', offset: .8 }, { transform: 'none' }],
  abocanha: [{ transform: 'scale(.72) translateY(12%)' }, { transform: 'scale(.74) translateY(11%) rotate(-1.6deg)', offset: .3 }, { transform: 'scale(.74) translateY(11%) rotate(1.6deg)', offset: .4 }, { transform: 'scale(1.75) translateY(-3%)', offset: .56 }, { transform: 'scale(.94)', offset: .74 }, { transform: 'none' }],
  levanta: [{ transform: 'translateY(62%) rotate(16deg) scale(.9)' }, { transform: 'translateY(50%) rotate(-12deg) scale(.92)', offset: .24 }, { transform: 'translateY(32%) rotate(9deg)', offset: .46 }, { transform: 'translateY(11%) rotate(-6deg) scale(1.05)', offset: .7 }, { transform: 'translateY(-3%) rotate(2deg) scale(1.05)', offset: .86 }, { transform: 'none' }],
  cresce: [{ transform: 'scale(.04)' }, { transform: 'scale(.55,.4)', offset: .24 }, { transform: 'scale(.46,.6)', offset: .38 }, { transform: 'scale(1.32,1.14)', offset: .62 }, { transform: 'scale(.92,1.05)', offset: .78 }, { transform: 'none' }],
};
const BATE = { cai: .36, investe: .6, abocanha: .55, salta: .48, emerge: .7, gira: .6, cresce: .6 }; // hora do baque
const JEITO = { voa: 'flutua', assombra: 'flutua', desce: 'flutua', rasteja: 'ondula', emerge: 'ondula', danca: 'danca', gira: 'danca', salta: 'pula', espreita: 'pula' };
// partículas: [sentido, quantas, menor, maior]
const PART = {
  bolhas: ['sobe', 20, 10, 44], fogo: ['sobe', 34, 10, 34], fumaca: ['sobe', 14, 90, 210], esporos: ['sobe', 26, 5, 13], notas: ['sobe', 11, 26, 54], gosma: ['cai', 14, 12, 34], papeis: ['cai', 17, 22, 46],
  penas: ['cai', 20, 18, 42], pedras: ['cai', 17, 12, 38], moedas: ['cai', 17, 24, 46], gotas: ['explode', 26, 8, 24], faiscas: ['explode', 30, 4, 12], raios: ['explode', 8, 40, 90], poeira: ['explode', 16, 60, 150],
};
const urlsDe = c => [Arte.pinturaGrande && Arte.pinturaGrande(c), Arte.pintura && Arte.pintura(c)].filter((u, i, L) => u && L.indexOf(u) === i).map(u => `url('${u}')`).join(',') || `url('${monUrl(c)}')`;

// quadro grande com a pintura e os dados por cima (luta e última porta)
function quadroHTML(c, o = {}) {
  const mo = moldura(c.tipo), mon = c.tipo === 'monstro', [mv, fx, cor] = cenaDe(c), bg = urlsDe(c), fr = mon ? Sabor.frase(c.nome) : '';
  const tags = c.chefe ? ['👑 Chefão', typeof E !== 'undefined' && E && E.chefeFases > 1 ? '📜 cai 2 vezes' : ''] : mon ? [`💰 ${c.tes} ${c.tes > 1 ? 'tesouros' : 'tesouro'}`, `⬆ ${c.nv > 1 ? c.nv + ' níveis' : '1 nível'}`, c.mv ? '💀 morto-vivo' : ''] : [TIPO[c.tipo] || '', c.valor ? `${c.valor} 🪙` : ''];
  return `<div class="quadro t-${c.tipo} ${mon && c.nivel >= 14 ? 'chefe' : ''} ${c.chefe ? 'chefao' : ''} ${o.cls || ''}" data-cid="${c.id}" style="--borda:${mo.borda};--faixa:${mo.faixa};--cor:${cor}" ${o.extra || ''}>
    <div class="qf" style="background-image:${bg}"></div>${mon ? `<div class="qm j-${JEITO[mv] || 'respira'}" style="background-image:${bg}"></div><div class="qfx">${'<i></i>'.repeat(7)}</div>` : ''}
    <div class="qi"><div class="qn">${mon ? `<b class="qnv" title="Nível do monstro">${c.nivel}</b>` : c.bonus ? `<b class="qnv">${c.bonus > 0 ? '+' : ''}${c.bonus}</b>` : ''}<b class="qnome">${esc(c.nome)}</b><span class="qtags">${tags.filter(Boolean).map(t => `<span>${t}</span>`).join('')}</span></div>
      ${c.esp ? `<div class="qesp">${esc(c.esp)}</div>` : ''}<div class="qtx">${mon && !c.chefe ? '<b>Coisa ruim:</b> ' : ''}${esc(c.txt || '')}</div>${fr && o.frase ? `<div class="qfr">${esc(Sabor.aspas(fr))}</div>` : ''}${o.baixo || ''}</div></div>`;
}

// ===== Partículas da entrada =====
function particulas(cx, fx, cor, T, atraso = 0) {
  const W = cx.clientWidth, H = cx.clientHeight, e = Math.min(1.2, Math.max(.45, Math.min(W, H) / 620)), al = (a, b) => a + Math.random() * (b - a);
  if (fx === 'garras' || fx === 'teia') {
    const g = document.createElement('div'); g.className = 'pt-' + fx; g.innerHTML = fx === 'garras' ? '<i></i><i></i><i></i>' : ''; cx.appendChild(g);
    if (fx === 'teia') g.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: .85, transform: 'scale(1)', offset: .4 }, { opacity: 0, transform: 'scale(1.15)' }], { duration: T, delay: atraso, fill: 'both' });
    else [...g.children].forEach((i, k) => i.animate([{ clipPath: 'inset(0 0 100% 0)', opacity: 1 }, { clipPath: 'inset(0 0 0 0)', opacity: 1, offset: .25 }, { clipPath: 'inset(0 0 0 0)', opacity: 0 }], { duration: 750, delay: atraso + T * .55 + k * 70, fill: 'both' }));
    return;
  }
  const [dir, nT, a, b] = PART[fx] || PART.faiscas, n = window.LEVE ? Math.ceil(nT * .45) : nT;
  for (let k = 0; k < n; k++) {
    const i = document.createElement('i'), s = al(a, b) * e; i.className = 'pt pt-' + fx; i.style.width = i.style.height = s + 'px';
    if (fx === 'notas' || fx === 'moedas' || fx === 'raios') i.innerHTML = icone({ notas: 'nota', moedas: 'moeda', raios: 'raio' }[fx]);
    cx.appendChild(i);
    let q; const g = al(-360, 360);
    if (dir === 'sobe') { const x = al(0, W); q = [{ transform: `translate(${x}px,${H + s}px) scale(.5)`, opacity: 0 }, { opacity: fx === 'fumaca' ? .45 : .95, offset: .2 }, { transform: `translate(${x + al(-90, 90)}px,${al(-.1, .45) * H}px) scale(1.15) rotate(${fx === 'notas' ? g / 9 : g}deg)`, opacity: 0 }]; }
    else if (dir === 'cai') { const x = al(0, W); q = [{ transform: `translate(${x}px,${-s * 2}px) rotate(0deg)`, opacity: 1 }, { transform: `translate(${x + al(-60, 60)}px,${H * .5}px) rotate(${g / 2}deg)`, opacity: 1, offset: .55 }, { transform: `translate(${x + al(-120, 120)}px,${H * al(.8, 1.05)}px) rotate(${g}deg)`, opacity: 0 }]; }
    else { const an = al(0, Math.PI * 2), d = al(.2, .62) * Math.max(W, H), x = W / 2, y = H * (fx === 'poeira' ? .84 : .5), Y = fx === 'poeira' ? -Math.abs(Math.sin(an)) * d * .3 : Math.sin(an) * d * .7; q = [{ transform: `translate(${x}px,${y}px) scale(.2)`, opacity: 0 }, { opacity: fx === 'poeira' ? .5 : 1, offset: .15 }, { transform: `translate(${x + Math.cos(an) * d}px,${y + Y}px) scale(1) rotate(${fx === 'raios' ? g / 8 : g}deg)`, opacity: 0 }]; }
    i.animate(q, { duration: al(.55, 1) * T, delay: atraso + (dir === 'explode' ? T * .42 : al(0, T * .5)), easing: dir === 'explode' ? 'cubic-bezier(.1,.7,.3,1)' : 'linear', fill: 'both' });
  }
}

// ===== Porta abrindo e entrada =====
// tempos da cena: abre a porta, entra na sala, mostra, encaixa na mesa
// a cena é igual para todos, seja quem for que abriu
function temposCena(c, porta) {
  if (CALMO.matches) return { abre: 0, entra: 0, fim: 0, total: 0 };
  const f = ritmo(), mon = c.tipo === 'monstro', entra = porta ? 1750 * f : 40, mostra = (mon ? (c.nivel >= 14 ? 2700 : 2150) : c.tipo === 'masmorra' ? 3300 : 1350) * f;
  return { f, abre: 880 * f, entra, mostra, fim: entra + mostra, total: entra + mostra + 430 * f };
}
let cenaAtual = null;
function cenaPorta(c, { porta = true, minha = true, alvo } = {}) {
  const mon = c.tipo === 'monstro', ruim = c.tipo === 'maldicao', t = temposCena(c, porta), grau = mon ? Sabor.grau(c) : 0, temSom = typeof Som !== 'undefined' && Som.impacto,
    rugido = () => { if (mon) { if (temSom) Som.impacto(grau, Sabor.vozDe(c)); } else if (!ruim) som(['masmorra', 'classe', 'raca', 'especial'].includes(c.tipo) ? 'fx:' + (Sabor.somCarta(c) || 'eq_magico') : 'nivel'); };
  if (mon && temSom) Som.entrada(grau, t.total ? Math.max(0, t.entra - (porta ? 60 : 0)) : 0);
  if (!t.total) { if (porta) som('porta'); rugido(); return 0; }
  if (cenaAtual) cenaAtual();
  const r = { left: 0, top: 0, width: innerWidth, height: innerHeight }, W = r.width, H = r.height, f = t.f, chefe = mon && c.nivel >= 14;
  const [mv, fx, cor] = cenaDe(c), bg = urlsDe(c), bw = Math.min(H * 1.7, W * 2.05), bh = bw / 1.4906, el = document.createElement('div'), T = [], ui = PintUI.ui;
  el.className = `cenaG ${mon ? 'temM' : ruim ? 'temR' : 'temB'} ${c.chefe ? 'doChefao' : ''}`;
  Object.assign(el.style, { left: r.left + 'px', top: r.top + 'px', width: W + 'px', height: H + 'px' }); el.style.setProperty('--cor', cor); el.style.setProperty('--e', Math.min(1, Math.max(.42, Math.min(W / 900, H / 620))));
  el.innerHTML = `<div class="cFundo"></div>
    ${porta ? `<div class="cCam" style="width:${bw}px;height:${bh}px;left:${(W - bw) / 2}px;top:${(H - bh) / 2}px"><div class="cVao"><div class="cDentro" style="background-image:${bg}"></div><div class="cLuz"></div></div>
      <div class="cFolha e"><img src="${ui('folha-e')}" alt=""></div><div class="cFolha d"><img src="${ui('folha-d')}" alt=""></div><div class="cFresta"></div><img class="cMold" src="${ui('moldura')}" alt=""><i class="cFogo e"></i><i class="cFogo d"></i></div>` : ''}
    <div class="cRaios"></div>
    <div class="cRev"><div class="qf" style="background-image:${bg}"></div><div class="qm" style="background-image:${bg}"></div><div class="cPart"></div><div class="cClarao"></div></div>
    <div class="cNome"><small>${mon ? (c.chefe ? '👑 Chefão da Masmorra · força ' : chefe ? 'Chefão · nível ' : 'Nível ') + c.nivel : TIPO[c.tipo] || ''}</small><b>${esc(c.nome)}</b>${c.tipo === 'masmorra' ? `<span>${esc(c.txt)}</span>` : Sabor.frase(c.nome) ? `<span>“${esc(Sabor.frase(c.nome))}”</span>` : ''}</div>`;
  document.body.appendChild(el);
  const $e = s => el.querySelector(s), em = (ms, fn) => T.push(setTimeout(() => el.isConnected && fn(), ms)), an = (s, q, ms, o = {}) => { const n = $e(s); return n && n.animate(q, { duration: ms, fill: 'both', easing: 'ease-out', ...o }); };
  // celular: escurecer e desfocar a tela inteira a cada quadro trava; no lugar, só transparência e movimento
  const leve = !!window.LEVE, sf = q => leve ? q.map(({ filter, ...k }) => k) : q;
  let saiu = false;
  const sair = (ms = 240) => { if (saiu) return; saiu = true; T.forEach(clearTimeout); if (cenaAtual === sair) cenaAtual = null; el.style.pointerEvents = 'none'; el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, fill: 'forwards' }).onfinish = () => el.remove(); };
  cenaAtual = sair;
  // só a cena de monstro não pode ser pulada
  const nasceu = Date.now(); if (!mon) el.onclick = () => { const passou = Date.now() - nasceu; if (saiu || passou < 400) return; sair(); pularCena(t.total - passou); };
  an('.cFundo', [{ opacity: 0 }, { opacity: 1 }], 200);
  if (porta) {
    an('.cCam', [{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'scale(1)' }], 260);
    // alguém bate do lado de dentro
    const soco = (ms, k) => em(ms, () => {
      an('.cCam', [{ transform: 'none' }, { transform: `translate(${4 * k}px,${-3 * k}px) scale(${1 + .012 * k})`, offset: .3 }, { transform: `translate(${-3 * k}px,2px)`, offset: .6 }, { transform: 'none' }], 230);
      for (const [s, g] of [['.cFolha.e', 1], ['.cFolha.d', -1]]) an(s, [{ transform: 'none' }, { transform: `rotateY(${-g * 5 * k}deg)`, offset: .3 }, { transform: 'none' }], 260);
      an('.cFresta', [{ opacity: 0 }, { opacity: 1, offset: .3 }, { opacity: .35 }], 300);
      if (minha) vibrar(mon ? 35 : 15); if (mon) som(grau > 1 ? 'fx:peso' : 'golpe', 'golpe');
    });
    if (!ruim) { soco(300 * f, mon ? 1 : .5); soco(580 * f, mon ? 1.6 : .6); } else an('.cFresta', [{ opacity: 0 }, { opacity: 1 }], 700 * f);
    em(t.abre, () => {
      som('porta'); const o = { easing: 'cubic-bezier(.5,.05,.25,1)' };
      an('.cFolha.e', sf([{ transform: 'none', filter: 'brightness(1)' }, { transform: 'rotateY(84deg)', filter: 'brightness(.35)' }]), 820 * f, o); an('.cFolha.d', sf([{ transform: 'none', filter: 'brightness(1)' }, { transform: 'rotateY(-84deg)', filter: 'brightness(.35)' }]), 820 * f, o);
      an('.cFresta', [{ opacity: .8 }, { opacity: 0 }], 260); an('.cLuz', [{ opacity: 1 }, { opacity: .25 }], 900 * f); an('.cDentro', leve ? [{ opacity: .1, transform: 'scale(1.3)' }, { opacity: .75, transform: 'scale(1.05)' }] : [{ filter: 'brightness(.1) blur(5px)', transform: 'scale(1.3)' }, { filter: 'brightness(.75) blur(1px)', transform: 'scale(1.05)' }], 850 * f);
      an('.cRaios', [{ opacity: 0, transform: 'scale(.5) rotate(0deg)' }, { opacity: .9, offset: .4 }, { opacity: 0, transform: 'scale(1.5) rotate(24deg)' }], 1100 * f);
    });
    // a câmera atravessa a porta
    em(t.entra - 420 * f, () => an('.cCam', [{ transform: 'none', opacity: 1 }, { opacity: 1, offset: .55 }, { transform: 'scale(3)', opacity: 0 }], 640 * f, { easing: 'cubic-bezier(.6,0,.8,.6)' }));
  }
  em(t.entra - (porta ? 60 : 0), () => {
    const D = t.mostra * .62, h = BATE[mv] || .5; rugido(); if (minha) vibrar(chefe ? [60, 40, 140] : [30, 40, 60]);
    an('.cRev', [{ opacity: 0 }, { opacity: 1 }], 240 * f);
    an('.cRev .qf', leve ? [{ opacity: .1, transform: 'scale(1.22)' }, { opacity: .25, transform: 'scale(1.15)', offset: .5 }, { opacity: 1, transform: 'none' }] : [{ filter: 'brightness(.16) blur(16px)', transform: 'scale(1.22)' }, { filter: 'brightness(.3) blur(12px)', transform: 'scale(1.15)', offset: .5 }, { filter: 'brightness(1) blur(0)', transform: 'none' }], D * 1.15, { easing: 'ease-in-out' });
    an('.cRev .qm', MOVE[mv], D, { easing: 'ease-in-out' });
    an('.cRev .qm', leve ? [{ opacity: 0 }, { opacity: .15, offset: .3 }, { opacity: 1, offset: h }, { opacity: 1 }] : [{ filter: 'brightness(0)' }, { filter: 'brightness(.15)', offset: .3 }, { filter: 'brightness(1.5)', offset: h }, { filter: 'brightness(1)' }], D);
    particulas($e('.cPart'), fx, cor, t.mostra * .8);
    em(D * h, () => { an('.cClarao', [{ opacity: .75 }, { opacity: 0 }], 420); if (BATE[mv] && grau < 2) an('.cRev', [{ transform: 'none' }, { transform: 'translate(-12px,9px)' }, { transform: 'translate(10px,-7px)' }, { transform: 'translate(-6px,4px)' }, { transform: 'none' }], 340); });
    // monstro forte: a tela treme junto com o estrondo, do mais forte ao mais fraco
    if (grau > 1) an('.cRev', Array.from({ length: 14 }, (_, i) => { const k = (grau > 2 ? 15 : 10) * (1 - i / 13) ** 1.4; return { transform: `translate(${(i % 2 ? -1 : 1) * k}px,${(i % 3 - 1) * k * .8}px)` }; }), grau > 2 ? 1100 : 750, { easing: 'linear' });
    an('.cNome', [{ opacity: 0, transform: 'translateY(40px) scale(1.5)' }, { opacity: 1, transform: 'none' }], 330 * f, { delay: D * .55, easing: 'cubic-bezier(.2,1.5,.5,1)' });
  });
  // encaixa o quadro no lugar dele na mesa
  em(t.fim, () => {
    const a = alvo && alvo(), q = a && a.getBoundingClientRect(); if (!q || !q.width) return sair();
    an('.cNome', [{ opacity: 1 }, { opacity: 0 }], 200 * f); an('.cFundo', [{ opacity: 1 }, { opacity: 0 }], 400 * f); an('.cPart', [{ opacity: 1 }, { opacity: 0 }], 200);
    if (leve) { // encolhe até o lugar dele sem refazer o tamanho da pintura
      const k = Math.max(q.width / W, q.height / H), dx = q.left - r.left + q.width / 2 - W / 2, dy = q.top - r.top + q.height / 2 - H / 2;
      an('.cRev', [{ transform: 'none', opacity: 1 }, { opacity: 1, offset: .5 }, { transform: `translate(${dx}px,${dy}px) scale(${k})`, opacity: 0 }], 430 * f, { easing: 'cubic-bezier(.4,0,.2,1)' });
      em(430 * f, () => sair(120)); return;
    }
    $e('.cRev').classList.add('encaixa');
    an('.cRev', [{ left: 0, top: 0, width: W + 'px', height: H + 'px', borderRadius: '0' }, { left: q.left - r.left + 'px', top: q.top - r.top + 'px', width: q.width + 'px', height: q.height + 'px', borderRadius: '14px' }], 430 * f, { easing: 'cubic-bezier(.4,0,.2,1)' });
    em(430 * f, () => sair(260));
  });
  return t.total;
}
// baixa a pintura grande da próxima porta antes de ela abrir
function preverPorta() {
  const c = E && E.portas && E.portas[0]; if (!c || !Arte.pinturaGrande || preverPorta.n === c.nome) return;
  preverPorta.n = c.nome; const u = Arte.pinturaGrande(c); if (u) new Image().src = u;
}
