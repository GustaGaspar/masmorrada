// Regras da Masmorrada (sem tela): roda no navegador e no node
(function (G) {
'use strict';

// ===== Baralhos próprios =====
// monstros: nome, nível, tesouros, coisa ruim, desenho, extras
//   mv = morto-vivo, nv = níveis ganhos, fuga = ajuste na fuga, contra = bônus contra classe/raça/sexo, poupa = não persegue quem tem nível até N
const MONSTROS = [
  ['Lesma de Meia Usada', 1, 1, { slot: 'pes' }, '🐌'],
  ['Rato Contador', 1, 1, { niveis: 1 }, '🐀', { contra: { raca: 'elfo', bonus: 2 } }],
  ['Pombo Rabugento', 2, 1, { slot: 'cabeca' }, '🐦'],
  ['Sapo Fofoqueiro', 2, 1, { mao: true }, '🐸', { contra: { sexo: 'f', bonus: 2 } }],
  ['Abelha Brava', 2, 1, { niveis: 1 }, '🐝', { fuga: -1 }],
  ['Goblin Estagiário', 3, 1, { niveis: 1 }, '👺', { fuga: 1 }],
  ['Cogumelo Mal-Humorado', 3, 1, { slot: 'pes' }, '🍄'],
  ['Morcego Insone', 3, 1, { cartas: 2 }, '🦇', { mv: true }],
  ['Esqueleto Dançarino', 4, 2, { niveis: 1 }, '💀', { mv: true }],
  ['Fantasma do Wi-Fi', 4, 2, { mao: true }, '👻', { mv: true, contra: { classe: 'feiticeiro', bonus: 3 } }],
  ['Galinha Ninja', 5, 2, { niveis: 2 }, '🐔', { fuga: -1 }],
  ['Cobra de Gravata', 5, 2, { slot: 'armadura' }, '🐍', { contra: { sexo: 'm', bonus: 3 } }],
  ['Armário Mímico', 6, 2, { maior: true }, '🗄️', { contra: { raca: 'anao', bonus: 3 } }],
  ['Troll do Comentário', 6, 2, { niveis: 2 }, '🧌'],
  ['Zumbi de Escritório', 7, 2, { slot: 'armadura', niveis: 1 }, '🧟', { mv: true }],
  ['Polvo Burocrata', 7, 2, { item: true, niveis: 1 }, '🐙'],
  ['Bruxa da Planilha', 8, 2, { niveis: 2 }, '🧙‍♀️', { contra: { classe: 'feiticeiro', bonus: 4 } }],
  ['Ogro Cozinheiro', 8, 2, { mao: true, niveis: 1 }, '👹', { contra: { raca: 'gnomo', bonus: 4 } }],
  ['Lobisomem de Pijama', 9, 3, { niveis: 2 }, '🐺'],
  ['Minotauro Perdido', 10, 3, { item: true, niveis: 2 }, '🐂', { contra: { classe: 'barbaro', bonus: 3 } }],
  ['Múmia Despenteada', 10, 3, { niveis: 3 }, '🤕', { mv: true, poupa: 3 }],
  ['Gárgula Fofoqueira', 11, 3, { niveis: 2, slot: 'cabeca' }, '🗿', { poupa: 3 }],
  ['Vampiro Vegano', 12, 3, { niveis: 3 }, '🧛', { mv: true, poupa: 3, contra: { classe: 'clerigo', bonus: -3 } }],
  ['Golem da Burocracia', 12, 3, { niveis: 3 }, '🤖', { fuga: -1, poupa: 4 }],
  ['Hidra de Três Opiniões', 14, 4, { morte: true }, '🦕', { nv: 2, poupa: 4 }],
  ['Kraken de Banheira', 15, 4, { morte: true }, '🦑', { nv: 2, poupa: 4, contra: { raca: 'elfo', bonus: 3 } }],
  ['Dragão de Estimação', 16, 4, { morte: true }, '🐲', { nv: 2, fuga: -1, poupa: 5 }],
  ['Lich Aposentado', 18, 5, { morte: true }, '☠️', { nv: 2, mv: true, poupa: 5 }],
  ['Titã do Trânsito', 20, 5, { morte: true }, '🚌', { nv: 2, poupa: 5, fuga: -1 }],
];
const MALDICOES = [
  ['Pisou no Lego', { slot: 'pes' }, '🧱'],
  ['Chapéu Encantado', { slot: 'cabeca' }, '🎩'],
  ['Ferrugem Repentina', { slot: 'armadura' }, '🦠'],
  ['Sono Profundo', { niveis: 1 }, '😴'],
  ['Segunda-Feira', { niveis: 1 }, '📅'],
  ['Pato da Desgraça', { niveis: 2 }, '🦆'],
  ['Esquecimento', { classe: true }, '🌀'],
  ['Crise de Identidade', { raca: true }, '🪞'],
  ['Mão Furada', { cartas: 2 }, '🕳️'],
  ['Azar Supremo', { melhor: true }, '🐈‍⬛'],
  ['Cupim Faminto', { maior: true }, '🪲'],
  ['Mão Leve do Destino', { pequeno: true }, '🫳'],
  ['Feitiço do Avesso', { sexo: true }, '⚧️'],
  ['Galinha na Cabeça', { galinha: true }, '🐓'],
  ['Espelho Malvado', { espelho: true }, '🪞'],
  ['Leão da Receita', { imposto: true }, '🧾'],
];
const CLASSES = {
  barbaro: ['Guerreiro', '🪓', 'Fúria: em combate, descarte até 3 cartas, +1 de força cada. Vence os empates.'],
  feiticeiro: ['Mago', '🔮', 'Voo: descarte até 3 cartas, +1 em cada fuga por carta. Encanto: descarte a mão inteira (3+) para encantar um monstro sozinho e ficar com os tesouros dele (sem nível).'],
  ladino: ['Ladrão', '🗡️', 'Punhalada: descarte 1 carta para dar −2 a quem estiver lutando (uma vez por luta). Roubo: descarte 1 carta e role: 4+ você rouba um item pequeno de alguém; senão perde 1 nível.'],
  clerigo: ['Clérigo', '✨', 'Expulsar: contra mortos-vivos, descarte até 3 cartas, +3 de força cada.'],
};
const RACAS = {
  elfo: ['Elfo', '🧝', '+1 nas fugas. Ganha 1 nível por monstro que ajudar a derrotar.'],
  anao: ['Anão', '🧔', 'Pode ter 6 cartas na mão e usar qualquer número de itens grandes.'],
  gnomo: ['Halfling', '🦶', 'Uma vez por turno, vende 1 item pelo dobro. Se falhar a primeira fuga, descarta 1 carta e rola de novo.'],
};
// cartas de porta especiais: nome, efeito, desenho, texto
const ESPECIAIS = [
  ['Monstro Errante', 'errante', '🚪', 'Jogue junto com um monstro da sua mão: ele entra no combate de alguém.'],
  ['Monstro Errante', 'errante', '🚪', 'Jogue junto com um monstro da sua mão: ele entra no combate de alguém.'],
  ['Super-Herói', 'super', '🦸', 'Você pode ter duas classes ao mesmo tempo (fica com as vantagens das duas).'],
  ['Mestiço', 'mestico', '🧬', 'Você pode ter duas raças ao mesmo tempo (fica com as vantagens das duas).'],
  ['Milagre Divino', 'milagre', '🙏', 'Todo Clérigo sobe 1 nível na hora (pode até chegar ao 10).'],
  ['Jeitinho', 'jeitinho', '🤞', 'Escolha um item da mão: você pode equipá-lo mesmo sem cumprir o requisito.'],
];
const REFORCOS = [['Monstro Gigante', 10, 2, '🦖'], ['Monstro Bravo', 5, 1, '😡'], ['Monstro Bravo', 5, 1, '😡'], ['Monstro Ancião', 10, 2, '🧓'], ['Monstro Espertinho', 5, 1, '🤓'], ['Filhote', -5, -1, '🍼'], ['Filhote', -5, -1, '🍼']];
// itens: nome, lugar, mãos, grande, bônus, ouro, desenho, extras (req classe/raça/sexo, fuga, joelheira)
const ITENS = [
  ['Capacete de Panela', 'cabeca', 0, 0, 1, 200, '🍳'],
  ['Bandana do Valentão', 'cabeca', 0, 0, 2, 400, '🎽', { req: { classe: 'barbaro' } }],
  ['Coroa de Papelão', 'cabeca', 0, 0, 2, 300, '👑'],
  ['Chapéu Pontudo', 'cabeca', 0, 0, 3, 400, '🧙', { req: { classe: 'feiticeiro' } }],
  ['Armadura de Papelão', 'armadura', 0, 0, 1, 200, '📦'],
  ['Cota de Tampinhas', 'armadura', 0, 0, 2, 400, '🥫'],
  ['Armadura Brilhante', 'armadura', 0, 1, 3, 600, '🛡️'],
  ['Moletom do Herói', 'armadura', 0, 0, 1, 300, '🧥', { fuga: 1 }],
  ['Vestido de Gala Blindado', 'armadura', 0, 0, 3, 400, '👗', { req: { sexo: 'f' } }],
  ['Chinelo Veloz', 'pes', 0, 0, 0, 400, '🩴', { fuga: 2 }],
  ['Botas de Pisar Forte', 'pes', 0, 0, 2, 400, '🥾'],
  ['Pantufa de Dragão', 'pes', 0, 0, 1, 200, '🐾'],
  ['Espada de Isopor', 'mao', 1, 0, 1, 100, '🗡️'],
  ['Frigideira de Combate', 'mao', 1, 0, 2, 300, '🍳'],
  ['Escudo de Tampa de Lixo', 'mao', 1, 0, 2, 300, '🛡️', { req: { classe: 'barbaro' } }],
  ['Varinha Rachada', 'mao', 1, 0, 3, 500, '🪄', { req: { classe: 'feiticeiro' } }],
  ['Adaga Sorrateira', 'mao', 1, 0, 3, 400, '🔪', { req: { classe: 'ladino' } }],
  ['Martelo de Forja', 'mao', 1, 0, 3, 500, '🔨', { req: { raca: 'anao' } }],
  ['Estilingue de Bolso', 'mao', 1, 0, 2, 200, '🎯', { req: { raca: 'gnomo' } }],
  ['Arco de Folhas', 'mao', 2, 0, 3, 500, '🏹', { req: { raca: 'elfo' } }],
  ['Vela Abençoada', 'mao', 1, 0, 3, 400, '🕯️', { req: { classe: 'clerigo' } }],
  ['Bengala do Cavalheiro', 'mao', 1, 0, 3, 400, '🦯', { req: { sexo: 'm' } }],
  ['Machado Enorme', 'mao', 2, 1, 4, 600, '🪓'],
  ['Lança Comprida', 'mao', 2, 0, 3, 400, '🔱'],
  ['Taco de Golfe', 'mao', 2, 0, 2, 200, '🏌️'],
  ['Pônei de Guerra', null, 0, 1, 2, 500, '🐴', { fuga: 1 }],
  ['Canhão de Confete', null, 0, 1, 3, 500, '🎉'],
  ['Escada Dobrável', null, 0, 1, 2, 400, '🪜', { req: { raca: 'gnomo' } }],
  ['Anel Bonitinho', null, 0, 0, 2, 400, '💍'],
  ['Capa da Sombra', null, 0, 0, 1, 300, '🦹', { fuga: 1, req: { classe: 'ladino' } }],
  ['Amuleto da Sorte', null, 0, 0, 1, 200, '🍀', { fuga: 1 }],
  ['Joelheiras do Carisma', null, 0, 0, 0, 600, '🦵', { joelheira: true }],
];
// uso único: nome, bônus, ouro, desenho, efeito especial
const USOS = [
  ['Poção de Fogo', 3, 100, '🔥'], ['Poção Gelada', 3, 200, '🧊'], ['Granada de Purpurina', 4, 300, '✨'],
  ['Bomba de Pimenta', 5, 400, '🌶️'], ['Poção Esquisita', 2, 100, '🧪'], ['Pedra Afiada', 2, 100, '🪨'],
  ['Banana Escorregadia', 3, 200, '🍌'], ['Spray de Água Benta', 2, 200, '💦'],
  ['Pó de Fumaça', 0, 200, '💨', 'fumaca'], ['Muro Instantâneo', 0, 300, '🧱', 'fumaca'],
  ['Chá da Amizade', 0, 200, '🍵', 'amizade'], ['Lâmpada do Gênio', 0, 500, '🪔', 'lampada'],
  ['Poção de Virar Pato', 0, 300, '🦆', 'polimorfo'], ['Espelho Clonador', 0, 0, '👯', 'duplicador'],
  ['Anel do Desejo', 0, 500, '💫', 'anel'], ['Dado Viciado', 0, 300, '🎲', 'dado'],
  ['Pegar Emprestado um Nível', 0, 0, '🫴', 'roubaNivel'], ['Baú Escondido', 0, 0, '🧰', 'bau'],
];
const TXT_USO = {
  fumaca: 'Em combate (se você estiver lutando): você escapa sem rolar o dado.',
  amizade: 'Em combate: os monstros viram amigos e vão embora. Ninguém ganha nada.',
  lampada: 'Em combate: um monstro some. Se era o único, quem luta fica com os tesouros dele (sem nível).',
  polimorfo: 'Em combate: um monstro vira pato e vai embora, sem deixar tesouro.',
  duplicador: 'Em combate (se você estiver lutando): sua força dobra nesta luta.',
  anel: 'Fica na mão: cancela automaticamente a próxima maldição que pegar você.',
  dado: 'Fica na mão: se você falhar numa fuga, vira 6 automaticamente.',
  roubaNivel: 'Tire 1 nível de alguém e suba 1 nível (não serve para chegar ao 10).',
  bau: 'Pegue 3 tesouros escondidos.',
};
const NIVEIS = [['Pizza da Vitória', '🍕'], ['Diploma Duvidoso', '📜'], ['Boa Noite de Sono', '🛏️'], ['Cupom de Nível', '🎟️'], ['Elogio da Mãe', '💌'], ['Café Bem Forte', '☕'], ['Subornar o Narrador', '💸'], ['Matar a Saudade', '🫂']];

const SLOT_NOME = { cabeca: 'cabeça', armadura: 'armadura', pes: 'pés', mao: 'mão' };
const nomeReq = r => r.classe ? CLASSES[r.classe][0] : r.raca ? RACAS[r.raca][0] : (r.sexo === 'f' ? 'heroína' : 'herói');
function textoMal(m) {
  if (m.morte) return 'Você morre: perde todos os itens e a mão.';
  const t = [];
  if (m.niveis) t.push(`perde ${m.niveis} ${m.niveis > 1 ? 'níveis' : 'nível'}`);
  if (m.slot) t.push(`perde o item da ${SLOT_NOME[m.slot]}`);
  if (m.maior) t.push('perde um item grande');
  if (m.pequeno) t.push('perde um item pequeno');
  if (m.melhor) t.push('perde o seu melhor item');
  if (m.item) t.push('perde um item ao acaso');
  if (m.mao) t.push('descarta a mão inteira');
  if (m.cartas) t.push(`descarta ${m.cartas} cartas ao acaso`);
  if (m.classe) t.push('perde a classe');
  if (m.raca) t.push('perde a raça');
  if (m.sexo) t.push('troca de sexo e tem −5 na próxima luta');
  if (m.galinha) t.push('fica com −1 em todas as lutas até morrer');
  if (m.espelho) t.push('na próxima luta só conta o nível');
  if (m.imposto) t.push('perde o item de maior valor');
  const s = t.join(' e '); return s[0].toUpperCase() + s.slice(1) + '.';
}
function textoMonstro(x) {
  const t = [];
  if (x.mv) t.push('Morto-vivo.');
  if (x.contra) { const k = x.contra; t.push(`${k.bonus > 0 ? '+' : ''}${k.bonus} contra ${k.classe ? CLASSES[k.classe][0] : k.raca ? RACAS[k.raca][0] : (k.sexo === 'f' ? 'mulheres' : 'homens')}.`); }
  if (x.fuga) t.push(`${x.fuga > 0 ? '+' : ''}${x.fuga} na fuga.`);
  if (x.poupa) t.push(`Não persegue nível ${x.poupa} ou menos.`);
  return t.join(' ');
}

function baralhos() {
  let n = 0; const id = p => p + (n++).toString(36);
  const portas = [], tes = [];
  for (const [nome, nivel, t, mal, e, x = {}] of MONSTROS) portas.push({ id: id('m'), tipo: 'monstro', nome, nivel, tes: t, mal, e, mv: !!x.mv, nv: x.nv || 1, fuga: x.fuga || 0, contra: x.contra || null, poupa: x.poupa || 0, esp: textoMonstro(x), txt: textoMal(mal) });
  for (const [nome, mal, e] of MALDICOES) portas.push({ id: id('c'), tipo: 'maldicao', nome, mal, e, txt: textoMal(mal) });
  for (const k in CLASSES) for (let i = 0; i < 3; i++) portas.push({ id: id('k'), tipo: 'classe', cl: k, nome: CLASSES[k][0], e: CLASSES[k][1], txt: CLASSES[k][2] });
  for (const k in RACAS) for (let i = 0; i < 3; i++) portas.push({ id: id('r'), tipo: 'raca', ra: k, nome: RACAS[k][0], e: RACAS[k][1], txt: RACAS[k][2] });
  for (const [nome, b, t, e] of REFORCOS) portas.push({ id: id('f'), tipo: 'reforco', nome, bonus: b, tes: t, e, txt: `Jogue num monstro em combate: ${b > 0 ? '+' : ''}${b} de nível e ${t > 0 ? '+' : ''}${t} ${Math.abs(t) > 1 ? 'tesouros' : 'tesouro'}.` });
  portas.push({ id: id('f'), tipo: 'reforco', nome: 'Casal de Monstros', dobra: true, bonus: 0, tes: 0, e: '💞', txt: 'Jogue num monstro em combate: chega o par dele. Força e tesouros em dobro (e o dobro de níveis).' });
  for (const [nome, ef, e, txt] of ESPECIAIS) portas.push({ id: id('w'), tipo: ef === 'errante' ? 'errante' : 'especial', ef, nome, e, txt });
  for (const [nome, slot, maos, grande, bonus, valor, e, x = {}] of ITENS) {
    let txt = (slot ? (slot === 'mao' ? (maos === 2 ? 'Duas mãos' : 'Uma mão') : SLOT_NOME[slot][0].toUpperCase() + SLOT_NOME[slot].slice(1)) : 'Acessório') + (grande ? ' · Grande' : ' · Pequeno');
    if (x.req) txt += ' · Só ' + nomeReq(x.req);
    if (x.fuga) txt += ` · +${x.fuga} na fuga`;
    if (x.joelheira) txt += ' · Quem ajuda você não pode cobrar tesouros (menos Clérigos)';
    tes.push({ id: id('i'), tipo: 'item', nome, slot, maos, grande: !!grande, bonus, valor, e, req: x.req || null, fugaB: x.fuga || 0, joelheira: !!x.joelheira, txt });
  }
  for (const [nome, b, valor, e, ef] of USOS) tes.push({ id: id('u'), tipo: 'uso', nome, bonus: b, valor, e, ef: ef || null, txt: ef ? TXT_USO[ef] : `Uso único em combate: +${b} para qualquer lado.` });
  for (const [nome, e] of NIVEIS) tes.push({ id: id('n'), tipo: 'nivel', nome, e, valor: 0, txt: 'Suba 1 nível (não serve para chegar ao 10).' });
  return { portas, tes };
}

// ===== Utilidades =====
const embaralhar = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
const soma = (a, f) => a.reduce((s, x) => s + f(x), 0);
const d6 = () => 1 + (Math.random() * 6 | 0);
function log(E, t) { E.log.push(t); if (E.log.length > 80) E.log.shift(); }
function puxar(E, qual) {
  const m = qual === 'porta' ? 'portas' : 'tesouros', d = qual === 'porta' ? 'descPorta' : 'descTes';
  if (!E[m].length) { E[m] = embaralhar(E[d]); E[d] = []; }
  return E[m].shift() || null;
}
const ehTesouro = c => c.tipo === 'item' || c.tipo === 'uso' || c.tipo === 'nivel';
function descartar(E, c) { if (c) { delete c.jeitinho; (ehTesouro(c) ? E.descTes : E.descPorta).push(c); } }
const tirar = (lista, id) => { const i = lista.findIndex(c => c.id === id); return i < 0 ? null : lista.splice(i, 1)[0]; };

function novoEstado(cfg) {
  const b = baralhos();
  const E = { portas: embaralhar(b.portas), tesouros: embaralhar(b.tes), descPorta: [], descTes: [], vez: 0, fase: 'inicio', combate: null, log: [], n: 0, fim: false, venceu: null, dado: null, aberta: null };
  E.jog = cfg.map(c => ({ nome: c.nome, bot: !!c.bot, uid: c.uid || null, sexo: c.sexo || (Math.random() < .5 ? 'm' : 'f'), nivel: 1, mao: [], equip: [], classes: [], racas: [], super: null, mestico: null, galinha: false, espelho: false, penal: 0, vendeu: false }));
  for (const p of E.jog) for (let i = 0; i < 4; i++) { p.mao.push(puxar(E, 'porta')); p.mao.push(puxar(E, 'tes')); }
  E.vez = Math.random() * E.jog.length | 0;
  log(E, `A masmorra abriu! ${E.jog[E.vez].nome} começa.`);
  return E;
}

// ===== Força e combate =====
const temCl = (p, k) => p.classes.some(c => c.cl === k);
const temRa = (p, k) => p.racas.some(c => c.ra === k);
const reqOk = (p, it) => !it.req || !!it.jeitinho || (it.req.classe ? temCl(p, it.req.classe) : it.req.raca ? temRa(p, it.req.raca) : p.sexo === it.req.sexo);
function forcaJog(E, j) {
  const p = E.jog[j]; let f = p.nivel;
  if (!p.espelho) f += soma(p.equip, it => reqOk(p, it) ? it.bonus : 0);
  f += p.penal - (p.galinha ? 1 : 0);
  if (E.combate && E.combate.dobro && E.combate.dobro[j]) f *= 2;
  return Math.max(0, f);
}
function participantes(c) { return c.ajudante != null ? [c.quem, c.ajudante] : [c.quem]; }
function forcaHerois(E) { const c = E.combate; return c.her + soma(participantes(c), j => forcaJog(E, j)); }
function forcaMonstro(E, m) {
  let f = m.carta.nivel + soma(m.ref, r => r.bonus);
  const k = m.carta.contra;
  if (k && participantes(E.combate).some(j => { const p = E.jog[j]; return k.classe ? temCl(p, k.classe) : k.raca ? temRa(p, k.raca) : p.sexo === k.sexo; })) f += k.bonus;
  if (m.ref.some(r => r.dobra)) f *= 2;
  return Math.max(1, f);
}
function forcaMonstros(E) { const c = E.combate; return soma(c.monstros, m => forcaMonstro(E, m)) + c.mon; }
function vence(E) {
  const c = E.combate; if (!c || !c.monstros.length) return false;
  const h = forcaHerois(E), m = forcaMonstros(E);
  return h > m || (h === m && participantes(c).some(j => temCl(E.jog[j], 'barbaro')));
}
const tesMonstro = m => Math.max(0, (m.carta.tes + soma(m.ref, r => r.tes)) * (m.ref.some(r => r.dobra) ? 2 : 1));
const tesourosCombate = E => soma(E.combate.monstros, tesMonstro);
const limiteMao = p => temRa(p, 'anao') ? 6 : 5;
function bonusFuga(E, j, m) {
  const p = E.jog[j], c = E.combate;
  return (temRa(p, 'elfo') ? 1 : 0) + (temCl(p, 'ladino') ? 1 : 0) + soma(p.equip, it => reqOk(p, it) ? it.fugaB : 0) + (m ? m.carta.fuga : 0) + ((c && c.voo && c.voo[j]) || 0);
}

function iniciarCombate(E, j, carta, agora) {
  E.combate = { quem: j, ajudante: null, pede: 0, ofertas: {}, monstros: [{ carta, ref: [] }], her: 0, mon: 0, usados: [], fumaca: {}, gasto: {}, punhal: {}, voo: {}, dobro: {}, janela: null, inicio: agora, pensou: {} };
  E.fase = 'combate';
}
function fimCombate(E) {
  const c = E.combate;
  for (const m of c.monstros) { descartar(E, m.carta); m.ref.forEach(r => descartar(E, r)); }
  c.usados.forEach(u => descartar(E, u));
  for (const j of participantes(c)) { const p = E.jog[j]; p.penal = 0; p.espelho = false; }
  E.combate = null; E.fase = E.fim ? 'fim' : 'depois';
}
function subir(E, j, n, podeVencer) {
  const p = E.jog[j]; p.nivel = Math.min(podeVencer ? 10 : 9, p.nivel + n);
  if (p.nivel >= 10 && podeVencer && !E.fim) { E.fim = true; E.venceu = j; E.fase = 'fim'; log(E, `🏆 ${p.nome} chegou ao nível 10 e venceu a Masmorrada!`); }
}
function darTesouros(E, j, t) { const g = []; for (let i = 0; i < t; i++) { const x = puxar(E, 'tes'); if (x) g.push(x); } E.jog[j].mao.push(...g); return g.length; }
function vitoria(E) {
  const c = E.combate, p = E.jog[c.quem];
  const nv = soma(c.monstros, m => m.carta.nv * (m.ref.some(r => r.dobra) ? 2 : 1)), t = tesourosCombate(E);
  log(E, `⚔️ ${p.nome}${c.ajudante != null ? ' e ' + E.jog[c.ajudante].nome : ''} ${c.ajudante != null ? 'derrotaram' : 'derrotou'} ${c.monstros.map(m => m.carta.nome).join(' e ')}!`);
  const ganhos = []; for (let i = 0; i < t; i++) { const x = puxar(E, 'tes'); if (x) ganhos.push(x); }
  const ajud = c.ajudante;
  if (ajud != null) {
    const a = E.jog[ajud], k = Math.min(c.pede, ganhos.length);
    a.mao.push(...ganhos.splice(0, k)); if (k) log(E, `${a.nome} levou ${k} ${k > 1 ? 'tesouros' : 'tesouro'} pela ajuda.`);
  }
  p.mao.push(...ganhos);
  log(E, `${p.nome} sobe ${nv} ${nv > 1 ? 'níveis' : 'nível'} e pega ${ganhos.length} ${ganhos.length === 1 ? 'tesouro' : 'tesouros'}.`);
  const nm = c.monstros.length;
  fimCombate(E); subir(E, c.quem, nv, true);
  if (ajud != null && temRa(E.jog[ajud], 'elfo') && !E.fim) { subir(E, ajud, nm, true); log(E, `${E.jog[ajud].nome} ganhou ${nm} ${nm > 1 ? 'níveis' : 'nível'} por ajudar (Elfo).`); }
}
function aplicarMal(E, j, mal, ehMaldicao) {
  const p = E.jog[j];
  if (ehMaldicao) {
    const anel = p.mao.find(k => k.ef === 'anel');
    if (anel) { tirar(p.mao, anel.id); descartar(E, anel); log(E, `💫 O ${anel.nome} de ${p.nome} cancelou a maldição!`); return; }
  }
  const perder = it => { if (!it) return; tirar(p.equip, it.id); descartar(E, it); log(E, `${p.nome} perdeu ${it.nome}.`); };
  if (mal.morte) {
    p.mao.forEach(c => descartar(E, c)); p.equip.forEach(c => descartar(E, c)); p.mao = []; p.equip = []; p.galinha = false;
    for (let i = 0; i < 2; i++) { p.mao.push(puxar(E, 'porta')); p.mao.push(puxar(E, 'tes')); }
    log(E, `💀 ${p.nome} morreu! Perdeu tudo e recomeça com 4 cartas novas (mantém nível, classe e raça).`); return;
  }
  if (mal.niveis) { const a = p.nivel; p.nivel = Math.max(1, p.nivel - mal.niveis); if (a !== p.nivel) log(E, `${p.nome} perdeu ${a - p.nivel} ${a - p.nivel > 1 ? 'níveis' : 'nível'}.`); }
  if (mal.slot) perder(p.equip.find(i => i.slot === mal.slot));
  if (mal.maior) perder(p.equip.find(i => i.grande));
  if (mal.pequeno) perder(p.equip.filter(i => !i.grande).sort((a, b) => b.bonus - a.bonus)[0]);
  if (mal.melhor) perder([...p.equip].sort((a, b) => b.bonus - a.bonus)[0]);
  if (mal.imposto) perder([...p.equip].sort((a, b) => b.valor - a.valor)[0]);
  if (mal.item && p.equip.length) perder(p.equip[Math.random() * p.equip.length | 0]);
  if (mal.mao && p.mao.length) { p.mao.forEach(c => descartar(E, c)); log(E, `${p.nome} descartou a mão inteira (${p.mao.length}).`); p.mao = []; }
  if (mal.cartas) { let k = 0; for (let i = 0; i < mal.cartas && p.mao.length; i++, k++) descartar(E, p.mao.splice(Math.random() * p.mao.length | 0, 1)[0]); if (k) log(E, `${p.nome} descartou ${k} ${k > 1 ? 'cartas' : 'carta'} ao acaso.`); }
  if (mal.classe && p.classes.length) { const k = p.classes.pop(); descartar(E, k); log(E, `${p.nome} esqueceu que era ${k.nome}.`); if (!p.classes.length && p.super) { descartar(E, p.super); p.super = null; } }
  if (mal.raca && p.racas.length) { const k = p.racas.pop(); descartar(E, k); log(E, `${p.nome} deixou de ser ${k.nome}.`); if (!p.racas.length && p.mestico) { descartar(E, p.mestico); p.mestico = null; } }
  if (mal.sexo) { p.sexo = p.sexo === 'm' ? 'f' : 'm'; p.penal = -5; log(E, `${p.nome} trocou de sexo e terá −5 na próxima luta.`); }
  if (mal.galinha) { p.galinha = true; log(E, `🐓 Uma galinha pousou na cabeça de ${p.nome}: −1 em todas as lutas.`); }
  if (mal.espelho) { p.espelho = true; log(E, `🪞 Na próxima luta de ${p.nome} só conta o nível.`); }
}
function fugir(E) {
  const c = E.combate;
  for (const j of participantes(c)) {
    const p = E.jog[j];
    for (const m of c.monstros) {
      if (c.fumaca[j]) { log(E, `💨 ${p.nome} escapou de ${m.carta.nome} sem rolar.`); continue; }
      if (m.carta.poupa && p.nivel <= m.carta.poupa) { log(E, `${m.carta.nome} nem quis perseguir ${p.nome} (nível baixo).`); continue; }
      const b = bonusFuga(E, j, m); let d = d6(), ok = d + b >= 5;
      if (!ok && temRa(p, 'gnomo') && p.mao.length && !c.gnomo) {
        c.gnomo = 1; const k = p.mao.splice(p.mao.length - 1, 1)[0]; descartar(E, k);
        log(E, `🎲 ${p.nome} tirou ${d}, descartou uma carta (Halfling) e rolou de novo.`); d = d6(); ok = d + b >= 5;
      }
      if (!ok) { const dv = p.mao.find(k => k.ef === 'dado'); if (dv) { tirar(p.mao, dv.id); descartar(E, dv); log(E, `🎲 ${p.nome} usou o ${dv.nome}: virou 6!`); d = 6; ok = true; } }
      E.dado = { j, v: d, n: E.n + 1, ok };
      log(E, `🎲 ${p.nome} tirou ${d}${b ? (b > 0 ? ' +' : ' ') + b : ''} contra ${m.carta.nome}: ${ok ? 'escapou!' : 'não escapou.'}`);
      if (!ok) { log(E, `${m.carta.nome}: ${m.carta.txt}`); aplicarMal(E, j, m.carta.mal); }
    }
  }
  fimCombate(E);
}
function proximaVez(E) {
  E.jog.forEach(p => p.vendeu = false);
  E.vez = (E.vez + 1) % E.jog.length; E.fase = 'inicio'; E.combate = null;
  log(E, `Vez de ${E.jog[E.vez].nome}.`);
}
function podeEquipar(p, it) {
  if (it.tipo !== 'item') return 'não é um item';
  if (!reqOk(p, it)) return 'precisa ser ' + nomeReq(it.req);
  if (it.slot && it.slot !== 'mao' && p.equip.some(i => i.slot === it.slot)) return 'já está usando algo na ' + SLOT_NOME[it.slot];
  if (it.slot === 'mao' && soma(p.equip, i => i.maos) + it.maos > 2) return 'não tem mãos livres';
  if (it.grande && !temRa(p, 'anao') && p.equip.some(i => i.grande)) return 'só pode usar 1 item grande';
  return '';
}
const emCombate = (E, j) => !!E.combate && participantes(E.combate).includes(j);
const valorVenda = (p, it) => Math.floor((it.valor || 0) * (temRa(p, 'gnomo') ? 1.5 : 1));
function totalVenda(p, cartas) { // o Gnomo vende o item mais caro pelo dobro, uma vez por turno
  let t = soma(cartas, k => k.valor || 0);
  if (temRa(p, 'gnomo') && !p.vendeu && cartas.length) t += Math.max(...cartas.map(k => k.valor || 0));
  return t;
}
const maxClasses = p => p.super ? 2 : 1, maxRacas = p => p.mestico ? 2 : 1;

// ===== Ações =====
// devolve '' se deu certo, ou o motivo de não poder
function aplicar(E, a, agora) {
  if (E.fim) return 'a partida acabou';
  const j = a.j, p = E.jog[j]; if (!p) return 'jogador inválido';
  const c = E.combate, minha = E.vez === j;
  const r = fazer(); if (!r) E.n++; return r;
  function descartaDaMao(id) { const x = tirar(p.mao, id); if (x) descartar(E, x); return x; }
  function fazer() {
    switch (a.t) {
      case 'porta': {
        if (!minha || E.fase !== 'inicio') return 'agora não';
        const x = puxar(E, 'porta'); if (!x) return 'acabaram as portas';
        E.aberta = { c: x, n: E.n + 1 };
        if (x.tipo === 'monstro') { log(E, `🚪 ${p.nome} abriu a porta: ${x.nome} (nível ${x.nivel})!`); iniciarCombate(E, j, x, agora); }
        else if (x.tipo === 'maldicao') { log(E, `🚪 ${p.nome} abriu a porta e caiu numa maldição: ${x.nome}.`); aplicarMal(E, j, x.mal, true); descartar(E, x); E.fase = 'porta2'; }
        else if (x.ef === 'milagre') { log(E, `🚪 ${p.nome} abriu a porta: ${x.nome}!`); milagre(); descartar(E, x); E.fase = E.fim ? 'fim' : 'porta2'; }
        else { log(E, `🚪 ${p.nome} abriu a porta e achou ${x.nome}.`); p.mao.push(x); E.fase = 'porta2'; }
        return '';
      }
      case 'saquear': {
        if (!minha || E.fase !== 'porta2') return 'agora não';
        const x = puxar(E, 'porta'); if (x) p.mao.push(x);
        log(E, `${p.nome} saqueou a sala e pegou uma carta escondida.`); E.fase = 'depois'; return '';
      }
      case 'fimTurno': {
        if (!minha || (E.fase !== 'depois' && E.fase !== 'porta2')) return 'agora não';
        if (p.mao.length > limiteMao(p)) { E.fase = 'caridade'; log(E, `${p.nome} tem cartas demais e vai doar ${p.mao.length - limiteMao(p)}.`); return ''; }
        proximaVez(E); return '';
      }
      case 'dar': {
        if (!minha || E.fase !== 'caridade') return 'agora não';
        const x = tirar(p.mao, a.id); if (!x) return 'carta não está na mão';
        const outros = E.jog.map((q, i) => i).filter(i => i !== j), menor = Math.min(...outros.map(i => E.jog[i].nivel));
        if (p.nivel <= menor) { descartar(E, x); log(E, `${p.nome} descartou ${x.nome}.`); }
        else { const alvo = outros.find(i => E.jog[i].nivel === menor); E.jog[alvo].mao.push(x); log(E, `${p.nome} doou uma carta para ${E.jog[alvo].nome}.`); }
        if (p.mao.length <= limiteMao(p)) proximaVez(E);
        return '';
      }
      case 'descartar': {
        const x = descartaDaMao(a.id); if (!x) return 'carta não está na mão';
        log(E, `${p.nome} descartou ${x.nome}.`);
        if (E.fase === 'caridade' && minha && p.mao.length <= limiteMao(p)) proximaVez(E);
        return '';
      }
      case 'equipar': {
        if (emCombate(E, j)) return 'não dá para trocar de item no meio da luta';
        const x = p.mao.find(k => k.id === a.id); if (!x) return 'carta não está na mão';
        const err = podeEquipar(p, x); if (err) return err;
        tirar(p.mao, x.id); p.equip.push(x); log(E, `${p.nome} equipou ${x.nome}.`); return '';
      }
      case 'desequipar': {
        if (emCombate(E, j)) return 'não dá para trocar de item no meio da luta';
        const x = tirar(p.equip, a.id); if (!x) return 'item não está equipado';
        p.mao.push(x); return '';
      }
      case 'abandonar': { // largar classe ou raça
        if (emCombate(E, j)) return 'não no meio da luta';
        const lista = a.qual === 'raca' ? p.racas : p.classes, x = tirar(lista, a.id); if (!x) return 'não tem';
        descartar(E, x); log(E, `${p.nome} largou ${x.nome}.`);
        if (!p.classes.length && p.super) { descartar(E, p.super); p.super = null; }
        if (!p.racas.length && p.mestico) { descartar(E, p.mestico); p.mestico = null; }
        return '';
      }
      case 'vender': {
        if (!minha || !['inicio', 'porta2', 'depois'].includes(E.fase)) return 'só no seu turno, fora de combate';
        const cartas = (a.ids || []).map(id => p.mao.find(k => k.id === id) || p.equip.find(k => k.id === id));
        if (!cartas.length || cartas.some(k => !k || !(k.valor > 0))) return 'escolha só itens com valor';
        const total = totalVenda(p, cartas), nv = Math.floor(total / 1000);
        if (nv < 1) return 'precisa somar 1000 de ouro';
        if (p.nivel >= 9) return 'vender não leva ao nível 10';
        cartas.forEach(k => { tirar(p.mao, k.id) || tirar(p.equip, k.id); descartar(E, k); });
        if (temRa(p, 'gnomo')) p.vendeu = true;
        const a0 = p.nivel; subir(E, j, nv, false);
        log(E, `💰 ${p.nome} vendeu ${cartas.length} ${cartas.length > 1 ? 'itens' : 'item'} (${total} de ouro) e subiu ${p.nivel - a0} ${p.nivel - a0 > 1 ? 'níveis' : 'nível'}.`);
        return '';
      }
      case 'jogar': return jogar();
      // poderes de classe: descartam cartas da mão
      case 'furia': case 'voo': case 'expulsar': {
        const cl = { furia: 'barbaro', voo: 'feiticeiro', expulsar: 'clerigo' }[a.t];
        if (!c || !emCombate(E, j) || !temCl(p, cl)) return 'agora não';
        if (a.t === 'expulsar' && !c.monstros.some(m => m.carta.mv)) return 'só contra mortos-vivos';
        const k = a.t + j; if ((c.gasto[k] || 0) >= 3) return 'já usou 3 cartas nisso nesta luta';
        if (!descartaDaMao(a.id)) return 'carta não está na mão';
        c.gasto[k] = (c.gasto[k] || 0) + 1;
        if (a.t === 'voo') { c.voo[j] = (c.voo[j] || 0) + 1; log(E, `🔮 ${p.nome} prepara um voo (+1 na fuga).`); }
        else { c.her += a.t === 'furia' ? 1 : 3; c.janela = null; log(E, a.t === 'furia' ? `🪓 ${p.nome} entrou em fúria (+1).` : `✨ ${p.nome} expulsa os mortos-vivos (+3).`); }
        return '';
      }
      case 'encantar': {
        if (!c || c.quem !== j || !temCl(p, 'feiticeiro')) return 'agora não';
        if (c.monstros.length !== 1) return 'só funciona com um monstro sozinho';
        if (p.mao.length < 3) return 'precisa de pelo menos 3 cartas na mão';
        p.mao.forEach(k => descartar(E, k)); p.mao = [];
        const t = tesourosCombate(E); log(E, `🔮 ${p.nome} encantou ${c.monstros[0].carta.nome} e ficou com ${t} ${t === 1 ? 'tesouro' : 'tesouros'}.`);
        fimCombate(E); darTesouros(E, j, t); return '';
      }
      case 'punhalada': {
        if (!c || emCombate(E, j) || !temCl(p, 'ladino')) return 'agora não';
        if (c.punhal[j]) return 'só uma punhalada por luta';
        if (!descartaDaMao(a.id)) return 'carta não está na mão';
        c.punhal[j] = 1; c.her -= 2; c.janela = null; log(E, `🗡️ ${p.nome} deu uma punhalada nas costas de ${E.jog[c.quem].nome} (−2)!`); return '';
      }
      case 'roubar': {
        if (!temCl(p, 'ladino') || emCombate(E, j)) return 'agora não';
        const alvo = E.jog[a.alvo]; if (!alvo || a.alvo === j) return 'escolha alguém';
        const it = alvo.equip.find(k => k.id === a.item && !k.grande); if (!it) return 'escolha um item pequeno';
        if (!descartaDaMao(a.id)) return 'descarte uma carta da mão';
        const d = d6(); E.dado = { j, v: d, n: E.n + 1, ok: d >= 4 };
        if (d >= 4) { tirar(alvo.equip, it.id); p.mao.push(it); log(E, `🎲 ${p.nome} tirou ${d} e roubou ${it.nome} de ${alvo.nome}!`); }
        else { p.nivel = Math.max(1, p.nivel - 1); log(E, `🎲 ${p.nome} tirou ${d}, foi pego roubando ${alvo.nome} e perdeu 1 nível.`); }
        return '';
      }
      case 'ajuda': {
        if (!c || emCombate(E, j) || c.ajudante != null) return 'agora não';
        const q = E.jog[c.quem], joelho = q.equip.some(k => k.joelheira) && !temCl(p, 'clerigo');
        c.ofertas[j] = joelho ? 0 : Math.max(0, Math.min(10, a.pede | 0));
        log(E, `🤝 ${p.nome} ofereceu ajuda${c.ofertas[j] ? ` em troca de ${c.ofertas[j]} ${c.ofertas[j] > 1 ? 'tesouros' : 'tesouro'}` : ' de graça'}.`); return '';
      }
      case 'aceitar': {
        if (!c || c.quem !== j || c.ajudante != null || c.ofertas[a.de] == null) return 'agora não';
        c.ajudante = a.de; c.pede = c.ofertas[a.de]; c.ofertas = {}; c.janela = null;
        log(E, `${p.nome} aceitou a ajuda de ${E.jog[a.de].nome}.`); return '';
      }
      case 'recusar': { if (!c || c.quem !== j) return 'agora não'; delete c.ofertas[a.de]; return ''; }
      case 'lutar': {
        if (!c || c.quem !== j || c.janela) return 'agora não';
        if (!vence(E)) return 'você ainda está perdendo';
        c.janela = { ate: agora + 9000, ok: {} };
        log(E, `${p.nome} vai atacar! Última chance para os outros mexerem na luta.`); return '';
      }
      case 'ok': { if (!c || !c.janela || emCombate(E, j)) return 'agora não'; c.janela.ok[j] = 1; return ''; }
      case 'fugir': {
        if (!c || c.quem !== j) return 'agora não';
        log(E, `🏃 ${p.nome} tenta fugir!`); fugir(E); return '';
      }
    }
    return 'ação desconhecida';
  }
  function milagre() {
    E.jog.forEach((q, i) => { if (temCl(q, 'clerigo')) { subir(E, i, 1, true); log(E, `🙏 ${q.nome} (Clérigo) subiu 1 nível.`); } });
  }
  function jogar() {
    const x = p.mao.find(k => k.id === a.id); if (!x) return 'carta não está na mão';
    const usar = () => tirar(p.mao, x.id);
    const meteu = () => { c.usados.push(x); c.janela = null; };
    switch (x.tipo) {
      case 'classe': case 'raca': {
        if (emCombate(E, j)) return 'não no meio da luta';
        const lista = x.tipo === 'classe' ? p.classes : p.racas, max = x.tipo === 'classe' ? maxClasses(p) : maxRacas(p);
        if (lista.some(k => (k.cl || k.ra) === (x.cl || x.ra))) return 'você já é ' + x.nome;
        usar(); if (lista.length >= max) descartar(E, lista.shift());
        lista.push(x); log(E, `${p.nome} agora é ${lista.map(k => k.nome).join(' e ')}.`); return '';
      }
      case 'especial': {
        if (x.ef === 'super' || x.ef === 'mestico') {
          if (emCombate(E, j)) return 'não no meio da luta';
          const k = x.ef === 'super' ? 'super' : 'mestico', lista = x.ef === 'super' ? p.classes : p.racas;
          if (p[k]) return 'você já tem essa carta';
          if (!lista.length) return x.ef === 'super' ? 'precisa ter uma classe' : 'precisa ter uma raça';
          usar(); p[k] = x; log(E, `${x.e} ${p.nome} jogou ${x.nome}: agora pode ter duas ${x.ef === 'super' ? 'classes' : 'raças'}.`); return '';
        }
        if (x.ef === 'milagre') { usar(); log(E, `${p.nome} jogou ${x.nome}.`); milagre(); descartar(E, x); return ''; }
        if (x.ef === 'jeitinho') {
          const it = p.mao.find(k => k.id === a.item && k.tipo === 'item') || p.equip.find(k => k.id === a.item);
          if (!it || !it.req) return 'escolha um item com requisito';
          usar(); descartar(E, x); it.jeitinho = true; log(E, `🤞 ${p.nome} deu um jeitinho e pode usar ${it.nome}.`); return '';
        }
        return 'não dá';
      }
      case 'nivel': {
        if (p.nivel >= 9) return 'não serve para chegar ao 10';
        usar(); descartar(E, x); subir(E, j, 1, false); log(E, `${x.e} ${p.nome} usou ${x.nome} e subiu para o nível ${p.nivel}.`); return '';
      }
      case 'maldicao': {
        const alvo = E.jog[a.alvo]; if (!alvo) return 'escolha alguém';
        usar(); log(E, `${x.e} ${p.nome} jogou ${x.nome} em ${alvo.nome}!`); aplicarMal(E, a.alvo, x.mal, true); descartar(E, x); return '';
      }
      case 'monstro': {
        if (!minha || E.fase !== 'porta2') return 'monstro só se joga para procurar encrenca (depois de abrir a porta) ou com Monstro Errante';
        usar(); log(E, `${p.nome} foi procurar encrenca com ${x.nome} (nível ${x.nivel})!`); iniciarCombate(E, j, x, agora); return '';
      }
      case 'errante': {
        if (!c) return 'só em combate';
        const m = p.mao.find(k => k.id === a.id2 && k.tipo === 'monstro'); if (!m) return 'escolha um monstro da mão';
        usar(); tirar(p.mao, m.id); meteu(); c.monstros.push({ carta: m, ref: [] });
        log(E, `🚪 ${p.nome} soltou um monstro errante: ${m.nome} entrou na luta!`); return '';
      }
      case 'reforco': {
        if (!c) return 'só em combate';
        const m = c.monstros[a.alvo | 0]; if (!m) return 'escolha um monstro';
        if (x.dobra && m.ref.some(r => r.dobra)) return 'esse monstro já tem par';
        usar(); m.ref.push(x); c.janela = null; log(E, `${x.e} ${p.nome} jogou ${x.nome} em ${m.carta.nome}.`); return '';
      }
      case 'uso': {
        if (x.ef === 'anel' || x.ef === 'dado') return 'essa carta age sozinha quando precisar';
        if (x.ef === 'bau') { usar(); descartar(E, x); const n = darTesouros(E, j, 3); log(E, `🧰 ${p.nome} abriu um ${x.nome} e pegou ${n} tesouros.`); return ''; }
        if (x.ef === 'roubaNivel') {
          const alvo = E.jog[a.alvo]; if (!alvo || a.alvo === j) return 'escolha alguém';
          if (p.nivel >= 9) return 'não serve para chegar ao 10';
          usar(); descartar(E, x); alvo.nivel = Math.max(1, alvo.nivel - 1); subir(E, j, 1, false);
          log(E, `🫴 ${p.nome} pegou emprestado um nível de ${alvo.nome}.`); return '';
        }
        if (!c) return 'só em combate';
        if (x.ef === 'fumaca') {
          if (!emCombate(E, j)) return 'só quem está lutando';
          usar(); c.usados.push(x); c.fumaca[j] = 1; log(E, `💨 ${p.nome} usou ${x.nome}!`);
          if (j === c.quem) fugir(E); return '';
        }
        if (x.ef === 'duplicador') { if (!emCombate(E, j)) return 'só quem está lutando'; if (c.dobro[j]) return 'já dobrou'; usar(); meteu(); c.dobro[j] = 1; log(E, `👯 ${p.nome} se clonou: força em dobro!`); return ''; }
        if (x.ef === 'amizade') { usar(); c.usados.push(x); log(E, `🍵 ${p.nome} serviu ${x.nome}: os monstros foram embora felizes.`); fimCombate(E); return ''; }
        if (x.ef === 'lampada' || x.ef === 'polimorfo') {
          const i = a.alvo | 0, m = c.monstros[i]; if (!m) return 'escolha um monstro';
          usar(); c.usados.push(x); c.monstros.splice(i, 1); c.janela = null; descartar(E, m.carta); m.ref.forEach(r => descartar(E, r));
          log(E, x.ef === 'lampada' ? `🪔 O gênio sumiu com ${m.carta.nome}.` : `🦆 ${m.carta.nome} virou pato e foi embora.`);
          if (!c.monstros.length) {
            const q = c.quem; fimCombate(E);
            if (x.ef === 'lampada') { const n = darTesouros(E, q, tesMonstro(m)); log(E, `${E.jog[q].nome} ficou com ${n} ${n === 1 ? 'tesouro' : 'tesouros'}.`); }
          }
          return '';
        }
        usar(); meteu();
        if (a.lado === 'mon') { c.mon += x.bonus; log(E, `${x.e} ${p.nome} usou ${x.nome} a favor do monstro (+${x.bonus}).`); }
        else { c.her += x.bonus; log(E, `${x.e} ${p.nome} usou ${x.nome} a favor dos heróis (+${x.bonus}).`); }
        return '';
      }
      case 'item': return 'para usar, equipe o item';
    }
    return 'não dá para jogar essa carta agora';
  }
}

// quem não tem carta para mexer na luta não precisa confirmar
function podeInterferir(E, j) {
  const p = E.jog[j], c = E.combate; if (!c || emCombate(E, j)) return false;
  if (temCl(p, 'ladino') && p.mao.length && !c.punhal[j]) return true;
  return p.mao.some(k => k.tipo === 'reforco' || (k.tipo === 'uso' && !['anel', 'dado', 'bau', 'roubaNivel', 'fumaca', 'duplicador'].includes(k.ef)) || (k.tipo === 'errante' && p.mao.some(x => x.tipo === 'monstro')));
}
// passagem do tempo: fecha a última chance do combate
function tique(E, agora) {
  const c = E.combate; if (E.fim || !c || !c.janela) return false;
  const outros = E.jog.map((q, i) => i).filter(i => !emCombate(E, i));
  if (agora < c.janela.ate && !outros.every(i => c.janela.ok[i] || !podeInterferir(E, i))) return false;
  if (vence(E)) vitoria(E); else { c.janela = null; log(E, 'A luta virou! Os monstros estão mais fortes agora.'); }
  E.n++; return true;
}

// ===== Bots =====
const lider = (E, exceto) => E.jog.map((q, i) => i).filter(i => i !== exceto).sort((a, b) => E.jog[b].nivel - E.jog[a].nivel)[0];
function valorCarta(p, k) {
  if (k.tipo === 'item') return 5 + k.bonus + (reqOk(p, k) ? 2 : 0);
  if (k.tipo === 'uso') return 6 + k.bonus; if (k.tipo === 'nivel') return 12;
  if (k.tipo === 'monstro') return 2; if (k.tipo === 'maldicao' || k.tipo === 'reforco') return 3;
  return 1;
}
const lixoDe = p => [...p.mao].sort((a, b) => valorCarta(p, a) - valorCarta(p, b))[0];
function botAgir(E, agora) {
  if (E.fim) return null;
  const c = E.combate, v = E.vez, pv = E.jog[v];
  if (pv.bot && E.fase === 'caridade') return { t: 'dar', j: v, id: lixoDe(pv).id };
  if (c) {
    for (let j = 0; j < E.jog.length; j++) {
      const p = E.jog[j]; if (!p.bot || emCombate(E, j)) continue;
      const alvo = E.jog[c.quem], perigoso = alvo.nivel >= 7 || (alvo.nivel >= 5 && c.quem === lider(E, -1));
      if (c.janela && !c.janela.ok[j]) {
        if (perigoso || Math.random() < 0.25) {
          const ref = p.mao.find(k => k.tipo === 'reforco' && k.bonus > 0), uso = p.mao.find(k => k.tipo === 'uso' && !k.ef && k.bonus > 0);
          const err = p.mao.find(k => k.tipo === 'errante'), mon = p.mao.find(k => k.tipo === 'monstro');
          if (ref) return { t: 'jogar', j, id: ref.id, alvo: 0 };
          if (uso && perigoso) return { t: 'jogar', j, id: uso.id, lado: 'mon' };
          if (err && mon && perigoso) return { t: 'jogar', j, id: err.id, id2: mon.id };
          if (temCl(p, 'ladino') && !c.punhal[j] && p.mao.length && perigoso) return { t: 'punhalada', j, id: lixoDe(p).id };
        }
        return { t: 'ok', j };
      }
      if (!c.janela && c.ajudante == null && !c.pensou[j] && !vence(E)) {
        c.pensou[j] = 1;
        const junto = forcaHerois(E) + forcaJog(E, j);
        if (!perigoso && junto > forcaMonstros(E) && Math.random() < 0.5) return { t: 'ajuda', j, pede: Math.ceil(tesourosCombate(E) / 2) };
      }
    }
    const q = c.quem, p = E.jog[q]; if (!p.bot || c.janela) return null;
    if (vence(E)) return { t: 'lutar', j: q };
    const falta = forcaMonstros(E) - forcaHerois(E) + (participantes(c).some(i => temCl(E.jog[i], 'barbaro')) ? 0 : 1);
    const usos = p.mao.filter(k => k.tipo === 'uso' && !k.ef && k.bonus > 0).sort((a, b) => b.bonus - a.bonus);
    const resto = p.mao.length - usos.length;
    const furia = temCl(p, 'barbaro') ? Math.min(3 - (c.gasto['furia' + q] || 0), resto) : 0;
    const expulsa = temCl(p, 'clerigo') && c.monstros.some(m => m.carta.mv) ? 3 * Math.min(3 - (c.gasto['expulsar' + q] || 0), resto) : 0;
    const dup = p.mao.find(k => k.ef === 'duplicador');
    if (dup && !c.dobro[q] && forcaJog(E, q) >= falta) return { t: 'jogar', j: q, id: dup.id };
    if (soma(usos, k => k.bonus) + furia + expulsa >= falta) {
      const lixo = p.mao.filter(k => !usos.includes(k)).sort((a, b) => valorCarta(p, a) - valorCarta(p, b))[0];
      if (expulsa && lixo && (c.gasto['expulsar' + q] || 0) < 3) return { t: 'expulsar', j: q, id: lixo.id };
      if (furia && lixo && (c.gasto['furia' + q] || 0) < 3) return { t: 'furia', j: q, id: lixo.id };
      if (usos.length) return { t: 'jogar', j: q, id: usos[0].id, lado: 'her' };
    }
    const ofs = Object.keys(c.ofertas).map(Number).filter(i => forcaJog(E, i) >= falta).sort((a, b) => c.ofertas[a] - c.ofertas[b]);
    if (ofs.length && c.ajudante == null) return { t: 'aceitar', j: q, de: ofs[0] };
    const humanosFora = E.jog.some((h, i) => !h.bot && !emCombate(E, i));
    if (humanosFora && agora - c.inicio < 5000) return null; // espera um pouco por ajuda
    const morte = c.monstros.some(m => m.carta.mal.morte || (m.carta.mal.niveis || 0) >= 2);
    if (temCl(p, 'feiticeiro') && c.monstros.length === 1 && p.mao.length >= 3 && morte) return { t: 'encantar', j: q };
    const salva = p.mao.find(k => ['lampada', 'polimorfo', 'amizade'].includes(k.ef)); if (salva && morte) return { t: 'jogar', j: q, id: salva.id, alvo: 0 };
    const fum = p.mao.find(k => k.ef === 'fumaca'); if (fum && morte) return { t: 'jogar', j: q, id: fum.id };
    if (temCl(p, 'feiticeiro') && (c.gasto['voo' + q] || 0) < 3 && p.mao.length > 2) return { t: 'voo', j: q, id: lixoDe(p).id };
    return { t: 'fugir', j: q };
  }
  if (!pv.bot) return null;
  const j = v, p = pv;
  for (const k of p.mao) if (k.tipo === 'item' && !podeEquipar(p, k)) return { t: 'equipar', j, id: k.id };
  for (const k of p.mao) if (k.tipo === 'item' && reqOk(p, k) && k.slot && k.slot !== 'mao') {
    const atual = p.equip.find(i => i.slot === k.slot);
    if (atual && k.bonus + k.fugaB > atual.bonus + atual.fugaB && !podeEquipar({ ...p, equip: p.equip.filter(i => i !== atual) }, k)) return { t: 'desequipar', j, id: atual.id };
  }
  const cl = p.mao.find(k => k.tipo === 'classe' && !temCl(p, k.cl)); if (cl && p.classes.length < maxClasses(p)) return { t: 'jogar', j, id: cl.id };
  const ra = p.mao.find(k => k.tipo === 'raca' && !temRa(p, k.ra)); if (ra && p.racas.length < maxRacas(p)) return { t: 'jogar', j, id: ra.id };
  const es = p.mao.find(k => (k.ef === 'super' && p.classes.length && !p.super) || (k.ef === 'mestico' && p.racas.length && !p.mestico) || k.ef === 'milagre' && temCl(p, 'clerigo')); if (es) return { t: 'jogar', j, id: es.id };
  const jt = p.mao.find(k => k.ef === 'jeitinho'), itr = jt && p.mao.find(k => k.tipo === 'item' && !reqOk(p, k)); if (itr) return { t: 'jogar', j, id: jt.id, item: itr.id };
  const bau = p.mao.find(k => k.ef === 'bau'); if (bau) return { t: 'jogar', j, id: bau.id };
  const nv = p.mao.find(k => k.tipo === 'nivel'); if (nv && p.nivel < 9) return { t: 'jogar', j, id: nv.id };
  const rn = p.mao.find(k => k.ef === 'roubaNivel'); if (rn && p.nivel < 9) return { t: 'jogar', j, id: rn.id, alvo: lider(E, j) };
  if (p.nivel < 9) {
    const sobra = p.mao.filter(k => k.tipo === 'item' && podeEquipar(p, k));
    if (totalVenda(p, sobra) >= 1000) return { t: 'vender', j, ids: sobra.map(k => k.id) };
  }
  if (E.fase === 'inicio') {
    const mal = p.mao.find(k => k.tipo === 'maldicao'), l = lider(E, j);
    if (mal && E.jog[l].nivel >= p.nivel) return { t: 'jogar', j, id: mal.id, alvo: l };
    if (temCl(p, 'ladino') && p.mao.length > 3 && Math.random() < .3) {
      const vit = E.jog[l].equip.find(k => !k.grande); if (vit) return { t: 'roubar', j, id: lixoDe(p).id, alvo: l, item: vit.id };
    }
    return { t: 'porta', j };
  }
  if (E.fase === 'porta2') {
    const m = p.mao.filter(k => k.tipo === 'monstro' && k.nivel < forcaJog(E, j) - 1).sort((a, b) => b.nv - a.nv || b.tes - a.tes)[0];
    if (m) return { t: 'jogar', j, id: m.id };
    return { t: 'saquear', j };
  }
  if (E.fase === 'depois') return { t: 'fimTurno', j };
  return null;
}

const R = { baralhos, novoEstado, aplicar, tique, botAgir, podeInterferir, forcaJog, forcaHerois, forcaMonstros, forcaMonstro, vence, podeEquipar, reqOk, limiteMao, bonusFuga, valorVenda, totalVenda, emCombate, participantes, tesourosCombate, temCl, temRa, maxClasses, maxRacas, SLOT_NOME, CLASSES, RACAS };
if (typeof module !== 'undefined') module.exports = R; else G.R = R;
})(typeof window !== 'undefined' ? window : globalThis);
