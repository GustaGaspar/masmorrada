// Prepara os heróis de mãos vazias e as peças que eles vestem
// Uso: node arte/montar-vestir.js <pasta com vestir/*.png>   (PLAYWRIGHT: caminho do pacote)
const fs = require('fs'), path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const raiz = path.join(__dirname, '..'), origem = path.join(process.argv[2], 'vestir');
const RACAS = ['humano', 'elfo', 'anao', 'gnomo'];
// quadro do herói: largura, altura e linha do chão
const LARG = 440, ALT = 500, CHAO = 490;
const CORPOS = {
  ...Object.fromEntries(['barbaro', 'feiticeiro', 'ladino', 'clerigo'].map(c => ['corpo-' + c, ['m', 'f'].flatMap(s => RACAS.map(r => `${c}-${r}-${s}`))])),
  'corpo-novato': ['m', 'f'].flatMap(s => [1, 2, 3, 4].map(n => `novato-humano${n}-${s}`)),
  'corpo-bardo': ['m', 'f'].flatMap(s => RACAS.map(r => `bardo-${r}-${s}`)),
  'corpo-orc': ['m', 'f'].flatMap(s => ['barbaro', 'feiticeiro', 'ladino', 'clerigo'].map(c => `${c}-orc-${s}`)),
  'corpo-orc2': ['novato-orc-m', 'novato-orc-f', 'bardo-orc-m', 'bardo-orc-f'],
  'corpo-gnome': ['m', 'f'].flatMap(s => ['barbaro', 'feiticeiro', 'ladino', 'clerigo'].map(c => `${c}-gnome-${s}`)),
  'corpo-gnome2': ['novato-gnome-m', 'novato-gnome-f', 'bardo-gnome-m', 'bardo-gnome-f'],
  'corpo-minotauro': ['m', 'f'].flatMap(s => ['barbaro', 'feiticeiro', 'ladino', 'clerigo'].map(c => `${c}-minotauro-${s}`)),
  'corpo-minotauro2': ['novato-minotauro-m', 'novato-minotauro-f', 'bardo-minotauro-m', 'bardo-minotauro-f'],
  ...Object.fromEntries([['a', 'barbaro', 'feiticeiro'], ['b', 'ladino', 'clerigo'], ['c', 'novato', 'bardo']].map(([l, ...C]) => ['corpo-draconato-' + l, C.flatMap(c => [`${c}-draconato-m`, `${c}-draconato-f`])])), // uma fila só de 4
  'corpo-racas': ['m', 'f'].flatMap(s => ['elfo', 'anao', 'gnomo', null].map(r => r && `novato-${r}-${s}`)),
  // mestiços: homens em cima, mulheres embaixo; null = figura trocada pela da folha mix-g ou peça de roupa
  ...Object.fromEntries(Object.entries({
    'mix-a': ['draconato_elfo', 'elfo_minotauro', 'elfo_orc', 'anao_elfo'], 'mix-b': ['draconato_minotauro', 'draconato_orc', 'minotauro_orc', 'anao_draconato*'],
    'mix-c': ['elfo_gnomo', 'gnomo_orc', 'draconato_gnomo', 'gnomo_minotauro'], 'mix-d': ['elfo_gnome', 'gnome_orc', 'draconato_gnome', 'gnome_minotauro'],
    'mix-e': ['anao_orc', 'anao_minotauro*', 'anao_gnomo', 'anao_gnome*'], 'mix-f': ['gnome_gnomo', null, null, null],
  }).map(([k, L]) => [k, ['m', 'f'].flatMap(s => L.map(r => r && !(s === 'f' && r.endsWith('*')) ? `novato-${r.replace('*', '')}-${s}` : null))])),
  'mix-g': ['novato-anao_draconato-f', 'novato-anao_minotauro-f', 'novato-anao_gnome-f'],
};
// mestiços já vestidos com a roupa da classe: uma folha por mistura (homens em cima, mulheres embaixo); o que saiu errado foi refeito nas folhas barba e extra
const CLS = ['barbaro', 'feiticeiro', 'ladino', 'clerigo'], semBarba = { anao_draconato: 'LC', anao_orc: 'LC', anao_minotauro: 'LC', anao_gnome: 'LC', elfo_gnome: 'LC', gnome_gnomo: 'LC', draconato_gnome: 'C', gnome_minotauro: 'C', anao_gnomo: 'C', gnome_orc: 'FC' };
for (const r of ['draconato_minotauro', 'anao_elfo', 'draconato_elfo', 'elfo_minotauro', 'elfo_orc', 'draconato_orc', 'minotauro_orc', 'anao_draconato', 'elfo_gnomo', 'gnomo_orc', 'draconato_gnomo', 'gnomo_minotauro', 'anao_orc', 'anao_minotauro', 'anao_gnomo', 'anao_gnome', 'elfo_gnome', 'gnome_orc', 'draconato_gnome', 'gnome_minotauro', 'gnome_gnomo'])
  CORPOS['cls-' + r] = ['m', 'f'].flatMap(s => CLS.map(c => (s === 'm' && (semBarba[r] || '').includes(c[0].toUpperCase())) || (s === 'f' && (r === 'minotauro_orc' || r + c === 'gnome_orcfeiticeiro')) ? null : `${c}-${r}-${s}`));
CORPOS['cls-barba1'] = ['anao_draconato', 'anao_orc', 'anao_minotauro', 'anao_gnome'].flatMap(r => [`ladino-${r}-m`, `clerigo-${r}-m`]);
CORPOS['cls-barba2'] = ['ladino-elfo_gnome-m', 'clerigo-elfo_gnome-m', 'ladino-gnome_gnomo-m', 'clerigo-gnome_gnomo-m', ...['draconato_gnome', 'gnome_minotauro', 'anao_gnomo', 'gnome_orc'].map(r => `clerigo-${r}-m`)];
CORPOS['cls-extra'] = [...CLS.map(c => c + '-minotauro_orc-f'), 'bardo-gnome_gnomo-m', 'bardo-gnome_gnomo-f', 'feiticeiro-gnome_orc-f', 'feiticeiro-gnome_orc-m'];
Object.entries({ a: ['draconato_elfo', 'elfo_minotauro', 'elfo_orc', 'anao_elfo'], b: ['draconato_minotauro', 'draconato_orc', 'minotauro_orc', 'anao_draconato'], c: ['elfo_gnomo', 'gnomo_orc', 'draconato_gnomo', 'gnomo_minotauro'], d: ['elfo_gnome', 'gnome_orc', 'draconato_gnome', 'gnome_minotauro'], e: ['anao_orc', 'anao_minotauro', 'anao_gnomo', 'anao_gnome'] })
  .forEach(([l, M]) => { CORPOS['cls-bardo-' + l] = ['m', 'f'].flatMap(s => M.map(r => `bardo-${r}-${s}`)); });
// mãos que a manga larga ou a cauda escondem da medida: [x, altura] das duas, em % da altura do herói
const MAO_CERTA = { 'novato-draconato_gnome-m': [-27.6, 25, 27.6, 25], 'novato-draconato_gnome-f': [-27.8, 25, 27.8, 25], 'feiticeiro-draconato_minotauro-f': [-24.9, 38.4, 24.9, 38.4], 'feiticeiro-draconato_elfo-m': [-20.9, 42.3, 21.2, 42.3], 'feiticeiro-draconato_elfo-f': [-20.5, 44.9, 20.2, 44.9], 'feiticeiro-elfo_minotauro-f': [-21.4, 41.6, 17, 41.6], 'feiticeiro-elfo_orc-f': [-19, 46.3, 18.8, 46.3], 'clerigo-anao_gnomo-m': [-21.9, 34.2, 22.1, 35.3],
  'barbaro-draconato_gnome-m': [-26.3, 32, 26.3, 32], 'barbaro-draconato_gnome-f': [-25.6, 32, 25.6, 32], 'feiticeiro-draconato_gnome-m': [-26.7, 32, 26.7, 32], 'ladino-draconato_gnome-f': [-20.2, 30.7, 19.3, 30.7], 'bardo-draconato_elfo-f': [-16.7, 42.6, 16.7, 42.6] };
// refeitos por último: trocam a figura da folha da mistura
CORPOS['cls-ajuste'] = ['bardo-elfo_orc-f', 'clerigo-anao_gnomo-m', 'barbaro-draconato_orc-m', 'ladino-draconato_gnome-f'];
// folhas pintadas grandes: encolhe (o Gnomo fica mais baixo que o Halfling)
const ESCALA = { 'corpo-gnome': .78, 'corpo-gnome2': .82, 'corpo-draconato-a': .575, 'corpo-draconato-b': .57, 'corpo-draconato-c': .565, 'corpo-minotauro2': .86,
  'mix-a': 1, 'mix-b': 1, 'mix-c': .8, 'mix-d': .8, 'mix-e': .88, 'mix-f': .72, 'mix-g': .47 };
const FOLHA = { 'mix-g': [3, 1], 'cls-ajuste': [4, 1] }; // colunas e linhas, quando não é 4 x 2
// folhas de peças; * = fica só com o maior pedaço
const PECAS = {
  cabeca: [4, 2, ['Capacete de Panela', 'Bandana do Valentão', 'Coroa de Papelão', 'Chapéu Pontudo', 'Elmo de Chifre', 'Peruca Mágica', 'Tiara de Princesa', '*Galinha']],
  tronco: [4, 2, ['*Armadura de Papelão', 'Cota de Tampinhas', 'Armadura Brilhante', '*Moletom do Herói', 'Vestido de Gala Blindado', 'Túnica Sagrada', 'Colete de Couro Velho', 'Capa da Sombra']],
  mao1: [6, 2, ['Espada de Isopor', 'Frigideira de Combate', 'Escudo de Tampa de Lixo', 'Varinha Rachada', 'Adaga Sorrateira', 'Martelo de Forja', 'Estilingue de Bolso', 'Vela Abençoada', 'Bengala do Cavalheiro', 'Rolo de Macarrão', 'Guarda-Chuva Pontudo', 'Bumerangue']],
  mao2: [6, 1, ['Arco de Folhas', 'Machado Enorme', 'Lança Comprida', 'Taco de Golfe', 'Cajado de Vassoura', 'Marreta de Obra']],
  'pes-extras': [4, 3, ['Chinelo Veloz', 'Botas de Pisar Forte', 'Pantufa de Dragão', 'Botas de Mola', 'Joelheiras do Carisma', 'Amuleto da Sorte', 'Anel Bonitinho', 'Escada Dobrável', 'Pônei de Guerra', 'Canhão de Confete', 'Carrinho de Mão Blindado', 'Mochila']],
  'corpo-orc2': [4, 2, ['', '', '', '', 'Vaqueiro do Sertão', 'Motoboy Paulista', 'Vó Mineira', 'Segurança de Trio Elétrico']],
  'corpo-gnome2': [4, 2, ['', '', '', '', 'Gorro de Jardim', 'Ombreira de Pneu', 'Avental de Cozinheiro', 'Violão Desafinado']],
  'pecas-novas': [4, 3, ['Regador de Combate', 'Tacape de Osso', 'Galochas de Jardineiro', 'Colar de Dentes', 'Meia na Cabeça', 'Auréola de Arame', 'Chapéu de Sofrência', 'Sapatilha de Folha', '', '', 'Barba de Aço', 'Bigode Postiço']],
  'corpo-draconato2': [4, 2, ['', '', '', '', 'Unhas de Gel', 'Pochete de Ouro', '', '']],
  'corpo-minotauro2': [4, 2, ['', '', '', '', 'Manto Vermelho', '', 'Argola de Nariz', '']],
  montarias: [3, 2, ['Jegue Turbinado', 'Búfalo de Marajó', 'Boi de Parintins', 'Buggy das Dunas', 'Ema de Brasília', '']],
  estagiario: [1, 1, ['Estagiário sem Bolsa']],
};
const slug = n => n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
const b64 = f => 'data:image/png;base64,' + fs.readFileSync(path.join(origem, f + '.png')).toString('base64');
const grava = (rel, d) => { const f = path.join(raiz, 'img', rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, Buffer.from(d, 'base64')); };
(async () => {
  const b = await chromium.launch({ headless: true });
  try {
    const p = await b.newPage();
    await p.evaluate(() => {
      const W = window;
      W.tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; return [c, x]; };
      W.sai = (c, q) => c.toDataURL('image/webp', q).split(',')[1];
      // tira só o magenta ligado ao fundo: pedras cor-de-rosa dentro do contorno ficam
      W.recorta = async u => {
        const im = new Image(); im.src = u; await im.decode();
        const [c, x] = tela(im.width, im.height); x.drawImage(im, 0, 0);
        const w = c.width, h = c.height, D = x.getImageData(0, 0, w, h), d = D.data, vis = new Uint8Array(w * h), pilha = [];
        const m = i => Math.min(d[i * 4], d[i * 4 + 2]) - d[i * 4 + 1];
        for (let i = 0; i < w * h; i++) if (d[i * 4] > 215 && d[i * 4 + 1] < 60 && d[i * 4 + 2] > 215) { vis[i] = 1; pilha.push(i); }
        while (pilha.length) { const q = pilha.pop(), X = q % w; for (const t of [X && q - 1, X < w - 1 && q + 1, q - w, q + w]) if (t > 0 && t < w * h && !vis[t] && m(t) > 26) { vis[t] = 1; pilha.push(t); } }
        for (let i = 0; i < w * h; i++) {
          if (!vis[i]) continue; const o = i * 4, a = Math.max(0, 1 - (m(i) - 26) / 160);
          if (a <= .06) { d[o + 3] = 0; continue; }
          const g = d[o + 1]; d[o] = Math.max(0, Math.min(255, (d[o] - (1 - a) * 255) / a)); d[o + 2] = Math.max(0, Math.min(255, (d[o + 2] - (1 - a) * 255) / a)); d[o + 1] = Math.min(255, g / a);
          const m2 = Math.min(d[o], d[o + 2]) - d[o + 1]; if (m2 > 0) { d[o] -= m2; d[o + 2] -= m2; } d[o + 3] = 255 * a;
        }
        return [c, D];
      };
      // restos de magenta presos em buracos (só onde não existe rosa de verdade)
      W.limpa = k => { const x = k.getContext('2d'), I = x.getImageData(0, 0, k.width, k.height), d = I.data; for (let o = 0; o < d.length; o += 4) { const m = Math.min(d[o], d[o + 2]) - d[o + 1]; if (m > 40 && d[o] > 90 && Math.abs(d[o] - d[o + 2]) < 70) { d[o + 3] *= Math.max(0, 1 - (m - 40) / 70); d[o] -= m; d[o + 2] -= m; } } x.putImageData(I, 0, 0); return k; };
      W.separa = async (u, nc, nl, so) => {
        const [c, D] = await recorta(u), w = c.width, h = c.height, d = D.data, marca = new Int32Array(w * h).fill(-1), comp = [];
        for (let s = 0; s < w * h; s++) {
          if (marca[s] >= 0 || d[s * 4 + 3] < 60) continue;
          const pilha = [s]; marca[s] = comp.length; let k = 0, sx = 0, sy = 0;
          while (pilha.length) { const q = pilha.pop(), X = q % w; k++; sx += X; sy += q / w | 0; for (const t of [X && q - 1, X < w - 1 && q + 1, q - w, q + w]) if (t > 0 && t < w * h && marca[t] < 0 && d[t * 4 + 3] >= 60) { marca[t] = marca[s]; pilha.push(t); } }
          comp.push({ k, cel: Math.min(nl - 1, sy / k / h * nl | 0) * nc + Math.min(nc - 1, sx / k / w * nc | 0) });
        }
        return Array.from({ length: nc * nl }, (_, i) => {
          let L = comp.map((q, id) => [q, id]).filter(([q]) => q.cel === i && q.k > 40).sort((a, b) => b[0].k - a[0].k); if (so[i]) L = L.slice(0, 1);
          const ids = new Set(L.map(x => x[1])); let x0 = w, y0 = h, x1 = 0, y1 = 0;
          for (let q = 0; q < w * h; q++) if (ids.has(marca[q])) { const X = q % w, Y = q / w | 0; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; }
          x0 = Math.max(1, x0 - 2); y0 = Math.max(1, y0 - 2); x1 = Math.min(w - 2, x1 + 2); y1 = Math.min(h - 2, y1 + 2);
          const [k, x] = tela(x1 - x0 + 1, y1 - y0 + 1), I = x.createImageData(k.width, k.height);
          for (let Y = 0; Y < k.height; Y++) for (let X = 0; X < k.width; X++) { const o = (Y + y0) * w + X + x0; if ([o, o - 1, o + 1, o - w, o + w].some(t => ids.has(marca[t]))) for (let z = 0; z < 4; z++) I.data[(Y * k.width + X) * 4 + z] = d[o * 4 + z]; }
          x.putImageData(I, 0, 0); return [k, I.data];
        });
      };
    });
    const corpos = {}, pecas = {};
    for (const [f, L] of Object.entries(CORPOS)) {
      const R = await p.evaluate(async ([u, W, H, C, es0, gn0, cauda, chifre, nc, nl, mix, alvos]) => (await separa(u, nc, nl, [])).map(([k, d], i) => {
        // vestido da classe: mesma altura do corpo sem classe
        const alvo = alvos && alvos[i], es = alvos ? alvo ? alvo[0] / k.height : 1 : es0, gn = alvo ? alvo[1] : gn0;
        limpa(k); if (es) { const [z, y] = tela(Math.round(k.width * es), Math.round(k.height * es)); y.drawImage(k, 0, 0, z.width, z.height); k = z; d = y.getImageData(0, 0, z.width, z.height).data; } const w = k.width, h = k.height, op = (x, y) => d[(y * w + x) * 4 + 3] > 120;
        // meio do corpo pelas pernas; mãos = parte de baixo do braço, a mais de fora
        let a = w, z = 0; for (let y = h * (mix ? .965 : cauda ? .92 : .8) | 0; y < h; y++) for (let x = 0; x < w; x++) if (op(x, y)) { a = Math.min(a, x); z = Math.max(z, x); }
        const cx = (a + z) / 2, r = h * .047; let e = w, dd = 0; for (let y = h * (alvo ? .48 : .3) | 0; y < h * .7; y++) for (let x = 0; x < w; x++) if (op(x, y)) { e = Math.min(e, x); dd = Math.max(dd, x); }
        const mao = s => { const x = Math.round(s < 0 ? e + r * .9 : dd - r * .9); let y = h * (gn ? .84 : .72) | 0; while (y > h * .35 && !op(x, y)) y--; return [x - cx, y - r - h]; };
        const [c, x] = tela(W, H); x.drawImage(k, Math.round(W / 2 - cx), C - h);
        // larguras do corpo a cada 5% da altura, de baixo para cima
        const lg = Array.from({ length: 20 }, (_, i) => { const y = Math.min(h - 1, h - 1 - Math.round(h * i / 20)); let l = cx | 0, r2 = l; if (!op(l, y)) return 0; while (l > 0 && op(l - 1, y)) l--; while (r2 < w - 1 && op(r2 + 1, y)) r2++; return r2 - l; });
        const lado = gn ? h * .5 : alvo ? h * .42 : chifre ? h * .47 : h > 260 ? h * .34 : h * .46, [rt, q] = tela(144, 144); q.drawImage(k, cx - lado / 2, -lado * .1, lado, lado, 0, 0, 144, 144);
        return [sai(c, .9), { h, pe: z - a, e: mao(-1), d: mao(1), lg }, sai(rt, .88)];
      }), [b64(f), LARG, ALT, CHAO, ESCALA[f], /gnome/.test(f), /^corpo-draconato/.test(f), /^corpo-minotauro/.test(f), ...(FOLHA[f] || [4, /^corpo-draconato/.test(f) ? 1 : 2]), /^(mix|cls)/.test(f), /^cls/.test(f) ? L.map(n => n && [corpos[n.replace(/^[a-z]+/, 'novato')].h, /gnome/.test(n)]) : null]);
      R.forEach(([img, m, rt], i) => { if (!L[i]) return; const mc = MAO_CERTA[L[i]]; if (mc) { m.e = [mc[0] * m.h / 100, -mc[1] * m.h / 100]; m.d = [mc[2] * m.h / 100, -mc[3] * m.h / 100]; } for (const k of ['e', 'd']) m[k] = m[k].map(Math.round); corpos[L[i]] = m; grava(`herois/${L[i]}.webp`, img); grava(`herois/${L[i]}-r.webp`, rt); });
    }
    for (const [f, [nc, nl, L]] of Object.entries(PECAS)) {
      const R = await p.evaluate(async ([u, nc, nl, so, lim]) => (await separa(u, nc, nl, so)).map(([k], i) => [sai(lim[i] ? limpa(k) : k, .9), k.width, k.height]), [b64(f), nc, nl, L.map(n => n[0] === '*'), L.map(n => ['Capa da Sombra', 'Botas de Mola', 'Capacete de Panela', 'Carrinho de Mão Blindado'].includes(n))]);
      R.forEach(([img, w, h], i) => { const n = L[i].replace('*', ''); if (!n) return; pecas[n] = [slug(n), w, h]; grava(`vestir/${slug(n)}.webp`, img); });
    }
    fs.writeFileSync(path.join(raiz, 'pecas.js'), `// Gerado por arte/montar-vestir.js: medidas dos corpos (altura e mãos, a partir dos pés) e das peças\nconst PECAS = { V: '${Date.now().toString(36)}', L: ${LARG}, A: ${ALT}, CHAO: ${CHAO},\n  corpos: ${JSON.stringify(corpos)},\n  pecas: ${JSON.stringify(pecas)} };\n`);
    console.log('corpos', Object.keys(corpos).length, 'peças', Object.keys(pecas).length);
  } finally { await b.close(); }
})();
