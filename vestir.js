// Herói pintado vestindo o que equipou: monta as peças por cima do corpo numa tela e guarda a figura pronta
const Vestir = (() => {
  // medidas por raça, em partes da altura: queixo, largura da cabeça, ombro, cintura, barba
  const MED = { humano: [.808, .125, .785, .46], elfo: [.825, .115, .795, .47], anao: [.76, .17, .735, .37, .6], gnomo: [.695, .235, .675, .36] };
  // chapéus: largura (cabeças), quanto da peça fica acima da testa, desvio para o lado
  const CABECA = { 'Capacete de Panela': [1.95, .7, .3], 'Bandana do Valentão': [1.4, .42, .13], 'Coroa de Papelão': [1.2, .86, 0], 'Chapéu Pontudo': [2.1, .87, 0], 'Elmo de Chifre': [2.25, .86, 0], 'Peruca Mágica': [1.95, .33, 0], 'Tiara de Princesa': [1.15, .85, 0] };
  // tronco: largura (ombros), topo acima do ombro, até onde desce
  const TRONCO = { 'Armadura de Papelão': [1.1, .035, .4], 'Cota de Tampinhas': [1.14, .03, .4], 'Armadura Brilhante': [1.14, .04, .43], 'Moletom do Herói': [1.02, .05, .4], 'Vestido de Gala Blindado': [1.5, .035, .06], 'Túnica Sagrada': [1.05, .035, .16], 'Colete de Couro Velho': [.84, .025, .4] };
  // armas: altura, ponto da pegada (0 = topo) e giro
  const ARMAS = { 'Espada de Isopor': [190, .86, 12], 'Frigideira de Combate': [165, .84, 14], 'Escudo de Tampa de Lixo': [150, .5, 0], 'Varinha Rachada': [170, .8, 14], 'Adaga Sorrateira': [150, .82, 14], 'Martelo de Forja': [170, .8, 12], 'Estilingue de Bolso': [120, .78, 6], 'Vela Abençoada': [135, .86, 0], 'Bengala do Cavalheiro': [170, .08, 4], 'Rolo de Macarrão': [160, .9, 14], 'Guarda-Chuva Pontudo': [190, .87, 12], 'Bumerangue': [130, .82, 8],
    'Arco de Folhas': [290, .5, 0], 'Machado Enorme': [330, .6, 6], 'Lança Comprida': [385, .58, 4], 'Taco de Golfe': [270, .72, 8], 'Cajado de Vassoura': [345, .58, 4], 'Marreta de Obra': [320, .6, 7] };
  const GRANDES = { 'Escada Dobrável': [185, 0], 'Pônei de Guerra': [175, 0], 'Canhão de Confete': [140, 0], 'Carrinho de Mão Blindado': [125, 0] };
  const V = '.webp?v=' + PECAS.V, base = (n, r) => PintUI.BASE + 'img/herois/' + n + (r ? '-r' : '') + V;
  const imgs = new Map(), prontos = new Map(), fazendo = new Map(), ultimo = new Map();
  const img = u => { if (!imgs.has(u)) imgs.set(u, new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; })); return imgs.get(u); };
  const peca = n => { const p = PECAS.pecas[n]; return p ? img(PintUI.BASE + 'img/vestir/' + p[0] + V) : Promise.resolve(null); };
  const chave = p => [figNome(p), ...(p.equip || []).map(k => k.nome), p.galinha ? 'galinha' : ''].join('|');

  async function montar(p) {
    const nome = figNome(p), M = PECAS.corpos[nome], h = M.h, raca = /elfo|anao|gnomo/.exec(nome), [queixo, lc, ombro, cint, barba] = MED[raca ? raca[0] : 'humano'];
    const eq = p.equip || [], corpo = await img(base(nome)), P = {}; await Promise.all([...eq.map(k => k.nome), ...(p.galinha ? ['Galinha'] : [])].map(async n => { P[n] = await peca(n).catch(() => null); }));
    const c = document.createElement('canvas'); c.width = PECAS.L; c.height = PECAS.A; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
    const cx = PECAS.L / 2, chao = PECAS.CHAO, tam = Math.pow(h / 330, .6), tem = n => eq.some(k => k.nome === n) && P[n], de = s => eq.filter(k => k.slot === s && P[k.nome]).map(k => k.nome);
    const mola = tem('Botas de Mola'), sobe = mola ? h * .075 : 0, Y = f => chao - sobe - h * f; // altura em partes do corpo
    const poe = (n, x0, y0, w, a) => x.drawImage(P[n], x0, y0, w, a), prop = n => P[n].height / P[n].width;
    const larg = f => M.lg[Math.round(f * 20)] || h * .3;
    // sombra no chão
    x.fillStyle = 'rgba(0,0,0,.38)'; x.beginPath(); x.ellipse(cx, chao - 2, M.pe * .62, 8, 0, 0, 7); x.fill();
    // atrás do corpo: capa, trambolhos e arma que não coube nas mãos
    const ombros = Math.max(larg(.7), larg(.65), larg(.75));
    if (tem('Capa da Sombra')) { const w = ombros * 1.5; poe('Capa da Sombra', cx - w / 2, Y(1.05), w, h * 1.03); }
    Object.keys(GRANDES).filter(tem).forEach((n, i) => { const a = GRANDES[n][0], w = a / prop(n), l = i % 2 ? 1 : -1, px = cx + l * (74 + w * .3); poe(n, Math.max(0, Math.min(PECAS.L - w, px - w / 2)), chao - a + 2 - (i > 1 ? 60 : 0), w, a); });
    const arma = (n, m, l, solta) => {
      const [a0, g, gi] = ARMAS[n] || [160, .8, 8], a = a0 * tam, w = a / prop(n), [mx, my] = m;
      x.save(); x.translate(cx + mx, chao - sobe + my); x.rotate((solta ? 38 : gi) * l * Math.PI / 180); if (l > 0 && n !== 'Arco de Folhas') x.scale(-1, 1);
      poe(n, -w / 2, -a * g, w, a); x.restore();
      if (solta || n === 'Escudo de Tampa de Lixo') return;
      // os dedos passam por cima do cabo
      x.save(); x.beginPath(); x.ellipse(cx + mx, chao - sobe + my, h * .046, h * .036, 0, 0, 7); x.clip(); x.drawImage(corpo, 0, -sobe); x.restore();
    };
    const maos = eq.filter(k => k.slot === 'mao' && P[k.nome]).sort((a, b) => !!a.jeitinho - !!b.jeitinho), segura = [], costas = [];
    let livres = 2; for (const k of maos) { if (k.maos <= livres) { livres -= k.maos; segura.push(k.nome); } else if (livres === 1 && k.maos === 2) { livres = 0; segura.push(k.nome); } else costas.push(k.nome); }
    costas.forEach((n, i) => arma(n, [0, -h * .55], i % 2 ? 1 : -1, true));
    x.drawImage(corpo, 0, -sobe);
    if (tem('Joelheiras do Carisma')) { const w = M.pe * .78; poe('Joelheiras do Carisma', cx - w / 2, Y(.29), w, w * prop('Joelheiras do Carisma') * .8); }
    for (const n of de('pes')) { const w = M.pe * (n === 'Chinelo Veloz' ? 1.35 : 1.06), a = w * prop(n) * ({ 'Chinelo Veloz': .5, 'Pantufa de Dragão': .72 }[n] || .8); poe(n, cx - w / 2, chao - a + 4, w, a); }
    for (const n of de('armadura')) { const [l, t, f] = TRONCO[n], w = ombros * l, y = Y(ombro + t), fim = f > .3 ? cint - .02 : f; poe(n, cx - w / 2, y, w, Y(fim) - y); }
    if (tem('Amuleto da Sorte')) { const w = h * lc * 1.05; poe('Amuleto da Sorte', cx - w / 2, Y(ombro + .01), w, w * prop('Amuleto da Sorte')); }
    // cabeça e barba voltam para a frente da roupa
    if (de('armadura').length || tem('Amuleto da Sorte')) {
      x.save(); x.beginPath(); x.ellipse(cx, Y((queixo + 1.02) / 2), h * lc * .85, h * (1.03 - queixo) / 2, 0, 0, 7);
      if (barba && / ?-m$/.test(nome)) { x.moveTo(cx - h * .1, Y(queixo + .05)); x.quadraticCurveTo(cx - h * .1, Y(barba + .06), cx, Y(barba)); x.quadraticCurveTo(cx + h * .1, Y(barba + .06), cx + h * .1, Y(queixo + .05)); x.closePath(); }
      x.clip(); x.drawImage(corpo, 0, -sobe); x.restore();
    }
    let alto = 1;
    de('cabeca').forEach((n, i) => {
      const [l, t, dx] = CABECA[n], w = h * lc * l, a = w * prop(n), y = Y(1 - (1 - queixo) * .25) - a * t - i * h * .075;
      poe(n, cx - w / 2 + dx * h * lc, y, w, a); alto = Math.max(alto, (chao - sobe - y) / h - (n === 'Chapéu Pontudo' ? .2 : n === 'Elmo de Chifre' ? .1 : .03));
    });
    if (P.Galinha) { const g = P.Galinha, w = 62 * tam, a = g.height * .7; x.drawImage(g, 0, 0, g.width, a, cx - w / 2, Y(alto) - w * a / g.width + 8, w, w * a / g.width); }
    segura.forEach((n, i) => arma(n, i ? M.d : M.e, i ? 1 : -1));
    if (tem('Anel Bonitinho')) { const w = 24 * tam + 4; poe('Anel Bonitinho', cx + M.d[0] - w / 2, chao - sobe + M.d[1] - w * .75, w, w * prop('Anel Bonitinho')); }
    const url = (t, q) => new Promise(ok => t.toBlob(b => ok(URL.createObjectURL(b)), 'image/webp', q));
    // retrato: a cabeça já com o chapéu
    const r = document.createElement('canvas'); r.width = r.height = 144; const lado = h * (raca && raca[0] === 'gnomo' ? .52 : raca && raca[0] === 'anao' ? .42 : .38);
    r.getContext('2d').drawImage(c, cx - lado / 2, Y(queixo) + h * .07 - lado, lado, lado, 0, 0, 144, 144);
    return [await url(c, .92), await url(r, .9)];
  }
  // devolve a figura pronta ou a última do mesmo herói, e troca na tela quando terminar
  function pegar(p, i) {
    const k = chave(p), nome = figNome(p), nu = [base(nome), base(nome, 1)];
    if (!(p.equip || []).length && !p.galinha) { ultimo.set(p.nome, [nome, nu]); return nu[i]; }
    const q = prontos.get(k); if (q) { ultimo.set(p.nome, [nome, q]); return q[i]; }
    const u = ultimo.get(p.nome), agora = u && u[0] === nome ? u[1] : nu;
    if (!fazendo.has(k)) {
      const pp = { nome: p.nome, sexo: p.sexo, classes: [...(p.classes || [])], racas: [...(p.racas || [])], equip: [...(p.equip || [])], galinha: p.galinha };
      fazendo.set(k, montar(pp).then(r => {
        prontos.set(k, r); fazendo.delete(k); if (prontos.size > 90) { const [v, L] = prontos.entries().next().value; prontos.delete(v); setTimeout(() => L.forEach(x => URL.revokeObjectURL(x)), 60000); }
        document.querySelectorAll('[data-veste]').forEach(el => { if (el.dataset.veste !== k) return; if (el.tagName === 'IMG') el.src = r[0]; else el.style.backgroundImage = `url('${r[1]}')`; });
      }).catch(() => fazendo.delete(k)));
    }
    return agora[i];
  }
  return { fig: p => pegar(p, 0), retrato: p => pegar(p, 1), chave: p => chave(p), montar, esperar: () => Promise.all(fazendo.values()) };
})();
