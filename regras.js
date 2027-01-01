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
  ['Carapanã de Rondônia', 2, 1, { niveis: 1 }, '🦟', { fuga: -1 }],
  ['Goblin Estagiário', 3, 1, { niveis: 1 }, '👺', { fuga: 1 }],
  ['Cogumelo Mal-Humorado', 3, 1, { slot: 'pes' }, '🍄', { contra: { raca: 'gnome', bonus: -2 } }],
  ['Morcego Insone', 3, 1, { cartas: 2 }, '🦇', { mv: true }],
  ['Esqueleto Dançarino', 4, 2, { niveis: 1 }, '💀', { mv: true }],
  ['Fantasma do Wi-Fi', 4, 2, { mao: true }, '👻', { mv: true, contra: { classe: 'feiticeiro', bonus: 3 } }],
  ['Galinha Ninja', 5, 2, { niveis: 2 }, '🐔', { fuga: -1 }],
  ['Cobra de Brasília', 5, 2, { slot: 'armadura' }, '🐍', { contra: { sexo: 'm', bonus: 3 } }],
  ['Armário Mímico', 6, 2, { maior: true }, '🗄️', { contra: { raca: 'anao', bonus: 3 } }],
  ['Troll do Comentário', 6, 2, { niveis: 2 }, '🧌', { contra: { raca: 'orc', bonus: 3 } }],
  ['Zumbi de Escritório', 7, 2, { slot: 'armadura', niveis: 1 }, '🧟', { mv: true }],
  ['Polvo Burocrata', 7, 2, { item: true, niveis: 1 }, '🐙'],
  ['Bruxa da Planilha', 8, 2, { niveis: 2 }, '🧙‍♀️', { contra: { classe: 'feiticeiro', bonus: 4 } }],
  ['Ogro Cozinheiro', 8, 2, { mao: true, niveis: 1 }, '👹', { contra: { raca: 'gnomo', bonus: 4 } }],
  ['Lobisomem de Pijama', 9, 3, { niveis: 2 }, '🐺'],
  ['Minotauro Perdido', 10, 3, { item: true, niveis: 2 }, '🐂', { contra: [{ classe: 'barbaro', bonus: 3 }, { raca: 'minotauro', bonus: -3 }] }],
  ['Múmia Despenteada', 10, 3, { niveis: 3 }, '🤕', { mv: true, poupa: 2 }],
  ['Gárgula Fofoqueira', 11, 3, { niveis: 2, slot: 'cabeca' }, '🗿', { poupa: 2 }],
  ['Vampiro Vegano', 12, 3, { niveis: 3 }, '🧛', { mv: true, poupa: 2, contra: { classe: 'clerigo', bonus: -3 } }],
  ['Golem da Burocracia', 12, 3, { niveis: 3 }, '🤖', { fuga: -1, poupa: 3 }],
  ['Hidra de Três Opiniões', 14, 4, { morte: true }, '🦕', { nv: 2, poupa: 3 }],
  ['Kraken de Banheira', 15, 4, { morte: true }, '🦑', { nv: 2, poupa: 3, contra: { raca: 'elfo', bonus: 3 } }],
  ['Dragão de Estimação', 16, 4, { morte: true }, '🐲', { nv: 2, fuga: -1, poupa: 4, contra: { raca: 'draconato', bonus: -4 } }],
  ['Lich Aposentado', 18, 5, { morte: true }, '☠️', { nv: 2, mv: true, poupa: 4 }],
  ['Titã do Trânsito', 20, 5, { morte: true }, '🚌', { nv: 2, poupa: 4, fuga: -1 }],
  ['Meia Perdida Viva', 1, 1, { pequeno: true }, '🧦', { fuga: 1 }],
  ['Barata Fujona', 1, 1, { cartas: 1 }, '🪳', { contra: { sexo: 'm', bonus: 2 } }],
  ['Ganso de Guarda', 2, 1, { niveis: 1 }, '🪿', { fuga: -2 }],
  ['Caranguejo de Aracaju', 2, 1, { imposto: true }, '🦀', { contra: { raca: 'gnomo', bonus: 3 } }],
  ['Corvo Agourento', 3, 1, { galinha: true }, '🐦‍⬛', { contra: { classe: 'clerigo', bonus: 2 } }],
  ['Gelatina Faminta', 4, 2, { slot: 'armadura' }, '🟩', { fuga: -1, contra: { raca: 'anao', bonus: -2 } }],
  ['Fantasma da Sogra', 5, 2, { niveis: 1, cartas: 2 }, '🫥', { mv: true, contra: { sexo: 'm', bonus: 2 } }],
  ['Capivara de Curitiba', 6, 2, { niveis: 1, slot: 'pes' }, '🦫', { contra: { raca: 'elfo', bonus: -3 } }],
  ['Aranha Tricoteira', 7, 2, { mao: true }, '🕷️', { fuga: -1, contra: { classe: 'ladino', bonus: 3 } }],
  ['Cavaleiro Desmiolado', 8, 2, { slot: 'cabeca', niveis: 1 }, '🏇', { mv: true }],
  ['Urso de Pelúcia Possuído', 9, 3, { maior: true, niveis: 1 }, '🧸', { contra: { sexo: 'f', bonus: 3 } }],
  ['Banshee Desafinada', 10, 3, { niveis: 2 }, '😱', { mv: true, poupa: 1, contra: { classe: 'barbaro', bonus: -3 } }],
  ['Tubarão de Boa Viagem', 11, 3, { niveis: 2 }, '🦈', { fuga: -2, poupa: 2 }],
  ['Esfinge Charadista', 12, 3, { niveis: 2, classe: true }, '🦁', { poupa: 2, contra: { classe: 'feiticeiro', bonus: 3 } }],
  ['Ciclope Míope', 13, 4, { niveis: 3 }, '👁️', { fuga: 2, poupa: 3 }],
  ['Dinossauro do Acre', 17, 4, { morte: true }, '🦖', { nv: 2, poupa: 4, fuga: -1, contra: { raca: 'gnomo', bonus: -3 } }],
  ['ET de Varginha', 5, 2, { cartas: 2 }, '👽', { contra: { raca: 'orc', bonus: 3 } }],
  ['Jacaré do Pantanal', 8, 2, { slot: 'pes', niveis: 1 }, '🐊', { fuga: 1, contra: { classe: 'bardo', bonus: 3 } }],
  ['Boto Galanteador', 9, 3, { item: true, niveis: 1 }, '🐬', { contra: { sexo: 'f', bonus: 3 } }],
  ['Mula sem Cabeça', 10, 3, { slot: 'cabeca', niveis: 2 }, '🐴', { fuga: -1, poupa: 1, contra: { classe: 'clerigo', bonus: 3 } }],
  ['Golem do Monte Roraima', 14, 4, { morte: true }, '⛰️', { nv: 2, fuga: 1, poupa: 3, contra: { raca: 'anao', bonus: -3 } }],
  // apaga: a Baforada vale só 1; fugaRa: só essa raça foge pior
  ['Extintor Possuído', 4, 2, { cartas: 2 }, '🧯', { apaga: true, contra: { raca: 'draconato', bonus: 3 } }],
  ['Jorge da Moto', 12, 3, { niveis: 2, maior: true }, '🏍️', { poupa: 2, contra: { raca: 'draconato', bonus: 4 } }],
  ['Vaca do Vizinho', 6, 2, { item: true }, '🐄', { contra: { raca: 'minotauro', bonus: -3 } }],
  ['Toureiro de Araque', 8, 2, { slot: 'armadura', niveis: 1 }, '💃', { fugaRa: { raca: 'minotauro', v: -1 }, contra: { raca: 'minotauro', bonus: 4 } }],
  ['Anão de Jardim Invejoso', 5, 2, { slot: 'cabeca', niveis: 1 }, '🍄', { contra: { raca: 'gnome', bonus: 3 } }],
];
const MALDICOES = [
  ['Pisou no Lego', { slot: 'pes' }, '🧱'],
  ['Chapéu Encantado', { slot: 'cabeca' }, '🎩'],
  ['Calor de Cuiabá', { slot: 'armadura' }, '🥵'],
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
  ['Bolacha ou Biscoito?', { cartas: 2 }, '🍪'],
  ['Vento de Natal', { slot: 'cabeca' }, '🌬️'],
  ['Meio do Mundo', { espelho: true }, '🌐'],
  ['Quati de Foz do Iguaçu', { item: true }, '🦝'],
  ['Preço de Noronha', { imposto: true }, '🏝️'],
  ['Ladeira de Ouro Preto', { niveis: 1 }, '🫠'],
  ['Chuva de Belém', { slot: 'pes' }, '🌧️'],
  ['Dev Maldito', { dev: true }, '💻'],
];
// quem faz o jogo, reconhecido pelo nick
const DEVS = ['kirito'];
const ehDev = p => DEVS.includes(String(p.nome).trim().toLowerCase());
const CLASSES = {
  barbaro: ['Guerreiro', '🪓', 'Fúria: em combate, descarte até 3 cartas, +1 de força cada. Vence os empates.'],
  feiticeiro: ['Mago', '🔮', 'Voo: descarte até 3 cartas, +1 em cada fuga por carta. Encanto: na sua luta, descarte a mão inteira (3+) para encantar um monstro e ficar com os tesouros dele (sem nível).'],
  ladino: ['Ladrão', '🗡️', 'Punhalada: descarte 1 carta para dar −2 a quem estiver lutando (uma vez por luta). Roubo: descarte 1 carta e role: 4+ você rouba um item pequeno de alguém; senão perde 1 nível.'],
  clerigo: ['Clérigo', '✨', 'Expulsar: contra mortos-vivos, descarte até 3 cartas, +3 de força cada. Ressurreição: ao comprar cartas abertas (a porta, ou os tesouros de uma luta com ajuda), pode pegar do topo do descarte, descartando 1 carta da mão por carta pega.'],
  bardo: ['Bardo', '🎵', 'Serenata: na sua luta, descarte 1 carta e role: 3+ obriga um jogador a ajudar você de graça. Show solo: quando vence uma luta sozinho, ganha 1 tesouro a mais.'],
};
const RACAS = {
  elfo: ['Elfo', '🧝', '+1 nas fugas. Ganha 1 nível por monstro que ajudar a derrotar.'],
  anao: ['Anão', '🧔', 'Pode ter 6 cartas na mão e usar qualquer número de itens grandes.'],
  gnomo: ['Halfling', '🦶', 'Uma vez por rodada, vende 1 item pelo dobro (volta no começo do seu turno). Uma vez por luta, se o dado da fuga falhar, pode descartar 1 carta e rolar de novo.'],
  orc: ['Orc', '👊', 'Briga sozinho: +2 de força quando luta sem ajudante. Casca grossa: quando uma maldição pega você, role um dado: com 5 ou 6 ela não faz nada.'],
  // a chave gnomo já é do Halfling
  gnome: ['Gnomo', '🍄', 'Ilusão: uma vez por luta sua, jogue um monstro da mão, some o nível dele à sua força e compre 1 carta de Porta. Ou descarte até 2 cartas: cada uma vira uma cópia sua, +2 de força. Gringo vacinado: +2 de força contra monstro brasileiro.'],
  draconato: ['Draconato', '🐲', 'Baforada: na luta, descarte até 2 cartas, +2 de força cada. Ganância: +1 de força por item equipado (até +3), mas só ajuda por metade dos tesouros mais 1. Orgulho: −2 se aceitar ajuda. −1 nas fugas.'],
  minotauro: ['Minotauro', '🐂', 'Viu Vermelho: +2 de força por carta que jogarem contra você na sua luta. Cria do Labirinto: ao abrir a porta, pode descartar 1 carta para trocar por outra porta. O chifre não deixa usar nada na cabeça.'],
};
// monstros e reforços com nacionalidade brasileira
const BRASIL = new Set(['Carapanã de Rondônia', 'Cobra de Brasília', 'Caranguejo de Aracaju', 'Capivara de Curitiba', 'Tubarão de Boa Viagem', 'Dinossauro do Acre', 'ET de Varginha', 'Jacaré do Pantanal', 'Boto Galanteador', 'Mula sem Cabeça', 'Golem do Monte Roraima', 'Rei do Engarrafamento',
  'Monstro Gaúcho', 'Monstro Carioca', 'Monstro Goiano', 'Monstro Paulista', 'Monstro Baiano', 'Monstro Mineiro']);
const ehBr = m => BRASIL.has(m.carta.nome) || m.ref.some(r => BRASIL.has(r.nome));
// masmorras: valem para a mesa toda até outra entrar no lugar
// fuga = todas as fugas, mon = cada monstro, tes = cada luta vencida, dupla = heróis com ajudante, blinda = maldições não pegam, venda = ouro a mais por venda, mao = limite da mão
const MASMORRAS = [
  ['Carnaval de Salvador', { tes: 1, fuga: -1 }, '🎉', 'Ninguém corre no meio do bloco: −1 em todas as fugas. Mas chove brinde do trio: +1 tesouro em cada luta vencida.'],
  ['São João de Campina Grande', { dupla: 2 }, '🔥', 'Quadrilha se dança em par: com ajudante na luta, os heróis ganham +2 de força.'],
  ['Lençóis Maranhenses', { fuga: 1 }, '🏜️', 'Espaço para correr é o que não falta: +1 em todas as fugas.'],
  ['Floresta Amazônica', { mon: 2, tes: 1 }, '🌳', 'Aqui os bichos estão em casa: cada monstro ganha +2 de força. E ninguém achou o ouro ainda: +1 tesouro em cada luta vencida.'],
  ['Pizzaria de Brasília', { blinda: true }, '🍕', 'Aqui tudo acaba em pizza: nenhuma maldição pega em ninguém.'],
  ['Feira de Caruaru', { venda: 300 }, '🛍️', 'Freguês que pechincha sai ganhando: cada venda vale 300 de ouro a mais.'],
  ['Geada de São Joaquim', { mon: -2 }, '❄️', 'Os monstros não trouxeram casaco: cada um perde 2 de força.'],
  ['Churrascada Gaúcha', { mao: 2 }, '🍖', 'Sempre cabe mais um pedaço: o limite da mão de todos sobe em 2 cartas.'],
];
// cartas de porta especiais: nome, efeito, desenho, texto
const ESPECIAIS = [
  ['Monstro Errante', 'errante', '🚪', 'Jogue junto com um monstro da sua mão: ele entra no combate de alguém.'],
  ['Monstro Errante', 'errante', '🚪', 'Jogue junto com um monstro da sua mão: ele entra no combate de alguém.'],
  ['Super-Herói', 'super', '🦸', 'Fica na sua mesa, mesmo sem classe ainda: você pode ter duas classes ao mesmo tempo, com as vantagens das duas.'],
  ['Mestiço', 'mestico', '🧬', 'Fica na sua mesa, mesmo sem raça ainda: você pode ter duas raças ao mesmo tempo, com as vantagens das duas.'],
  ['Milagre Divino', 'milagre', '🙏', 'Todo Clérigo sobe 1 nível na hora (pode até vencer com isso).'],
  ['Jeitinho', 'jeitinho', '🤞', 'Prenda em um item seu, da mão ou já na mesa. Ele ignora classe, raça e sexo e não conta nos limites: vale 3ª arma, 2º capacete ou 2º item grande. Use a qualquer hora, até na luta. Fica preso até o item sair.'],
  ['Monstro Errante', 'errante', '🚪', 'Jogue junto com um monstro da sua mão: ele entra no combate de alguém.'],
  ['Jeitinho', 'jeitinho', '🤞', 'Prenda em um item seu, da mão ou já na mesa. Ele ignora classe, raça e sexo e não conta nos limites: vale 3ª arma, 2º capacete ou 2º item grande. Use a qualquer hora, até na luta. Fica preso até o item sair.'],
];
const REFORCOS = [['Monstro Gigante', 10, 2, '🦖'], ['Monstro Bravo', 5, 1, '😡'], ['Monstro Gaúcho', 5, 1, '🧉'], ['Monstro Ancião', 10, 2, '🧓'], ['Monstro Carioca', 5, 1, '😎'], ['Filhote', -5, -1, '🍼'], ['Monstro Mineiro', -5, -1, '🧀'],
  ['Monstro Goiano', 5, 1, '🤠'], ['Monstro Paulista', 10, 2, '☕'], ['Monstro Baiano', -5, -1, '😴']];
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
  ['Arco de Folhas', 'mao', 2, 0, 3, 500, '🏹', { req: { raca: 'elfo' } }],
  ['Vela Abençoada', 'mao', 1, 0, 3, 400, '🕯️', { req: { classe: 'clerigo' } }],
  ['Bengala do Cavalheiro', 'mao', 1, 0, 3, 400, '🦯', { req: { sexo: 'm' } }],
  ['Machado Enorme', 'mao', 2, 1, 4, 600, '🪓'],
  ['Lança Comprida', 'mao', 2, 0, 3, 400, '🔱'],
  ['Taco de Golfe', 'mao', 2, 0, 2, 200, '🏌️'],
  ['Pônei de Guerra', 'montaria', 0, 0, 2, 500, '🐴', { fuga: 1 }],
  ['Canhão de Confete', null, 0, 1, 3, 500, '🎉'],
  ['Escada Dobrável', null, 0, 1, 2, 400, '🪜', { req: { raca: 'gnomo' } }],
  ['Anel Bonitinho', null, 0, 0, 2, 400, '💍'],
  ['Capa da Sombra', null, 0, 0, 1, 300, '🦹', { fuga: 1, req: { classe: 'ladino' } }],
  ['Amuleto da Sorte', null, 0, 0, 1, 200, '🍀', { fuga: 1 }],
  ['Joelheiras do Carisma', null, 0, 0, 0, 600, '🦵', { joelheira: true }],
  ['Elmo de Chifre', 'cabeca', 0, 0, 3, 500, '🪖', { req: { raca: 'anao' } }],
  ['Peruca Mágica', 'cabeca', 0, 0, 1, 300, '👱', { fuga: 1 }],
  ['Tiara de Princesa', 'cabeca', 0, 0, 3, 400, '👸', { req: { sexo: 'f' } }],
  ['Túnica Sagrada', 'armadura', 0, 0, 3, 500, '🥼', { req: { classe: 'clerigo' } }],
  ['Colete de Couro Velho', 'armadura', 0, 0, 1, 200, '🦺'],
  ['Galochas de Jardineiro', 'pes', 0, 0, 2, 400, '👢'],
  ['Botas de Mola', 'pes', 0, 0, 1, 300, '👟', { fuga: 1 }],
  ['Rolo de Macarrão', 'mao', 1, 0, 2, 300, '🥖'],
  ['Guarda-Chuva Pontudo', 'mao', 1, 0, 1, 300, '☂️', { fuga: 1 }],
  ['Cajado de Vassoura', 'mao', 2, 0, 4, 600, '🧹', { req: { classe: 'feiticeiro' } }],
  ['Marreta de Obra', 'mao', 2, 1, 5, 700, '⚒️', { req: { classe: 'barbaro' } }],
  ['Carrinho de Mão Blindado', null, 0, 1, 3, 500, '🛒'],
  ['Jegue Turbinado', 'montaria', 0, 0, 2, 500, '🫏', { fuga: 1 }],
  ['Búfalo de Marajó', 'montaria', 0, 0, 4, 600, '🐃', { fuga: -1 }],
  ['Boi de Parintins', 'montaria', 0, 0, 3, 500, '🐂'],
  ['Buggy das Dunas', 'montaria', 0, 0, 1, 500, '🚙', { fuga: 2 }],
  ['Ema de Brasília', 'montaria', 0, 0, 1, 300, '🦤', { fuga: 1 }],
  ['Vaqueiro do Sertão', 'capanga', 0, 0, 2, 400, '🤠'],
  ['Motoboy Paulista', 'capanga', 0, 0, 1, 400, '🛵', { fuga: 1 }],
  ['Vó Mineira', 'capanga', 0, 0, 3, 600, '👵'],
  ['Segurança de Trio Elétrico', 'capanga', 0, 0, 4, 700, '🕶️', { req: { classe: 'bardo' } }],
  ['Estagiário sem Bolsa', 'capanga', 0, 0, 1, 200, '🧑‍💼'],
  ['Tacape de Osso', 'mao', 1, 0, 3, 500, '🦴', { req: { raca: 'orc' } }],
  ['Colar de Dentes', null, 0, 0, 2, 400, '🦷', { req: { raca: 'orc' } }],
  ['Gorro de Jardim', 'cabeca', 0, 0, 3, 500, '🍄', { req: { raca: 'gnome' } }],
  ['Regador de Combate', 'mao', 1, 0, 3, 400, '🚿', { req: { raca: 'gnome' } }],
  ['Unhas de Gel', 'mao', 1, 0, 3, 500, '💅', { req: { raca: 'draconato' } }],
  ['Pochete de Ouro', null, 0, 0, 2, 400, '👝', { req: { raca: 'draconato' } }],
  ['Manto Vermelho', 'armadura', 0, 0, 3, 500, '🧣', { req: { raca: 'minotauro' } }],
  ['Argola de Nariz', null, 0, 0, 2, 400, '💍', { req: { raca: 'minotauro' } }],
];
// itens prontos nas regras, mas ainda sem pintura: true põe todos no baralho (os testes ligam com ESPERA=1)
const LIGAR_ESPERA = true;
const ITENS_ESPERA = [
  ['Meia na Cabeça', 'cabeca', 0, 0, 3, 400, '🧦', { req: { classe: 'ladino' } }],
  ['Auréola de Arame', 'cabeca', 0, 0, 3, 500, '😇', { req: { classe: 'clerigo' } }],
  ['Violão Desafinado', 'mao', 2, 0, 3, 500, '🎸', { req: { classe: 'bardo' } }],
  ['Chapéu de Sofrência', 'cabeca', 0, 0, 2, 400, '🤠', { req: { classe: 'bardo' } }],
  ['Sapatilha de Folha', 'pes', 0, 0, 3, 400, '🍃', { req: { raca: 'elfo' } }],
  ['Avental de Cozinheiro', 'armadura', 0, 0, 3, 400, '🧑‍🍳', { req: { raca: 'gnomo' } }],
  ['Bigode Postiço', null, 0, 0, 3, 400, '🥸', { req: { sexo: 'm' } }],
];
if (LIGAR_ESPERA) ITENS.push(...ITENS_ESPERA);
// uso único: nome, bônus, ouro, desenho, efeito especial
const USOS = [
  ['Poção de Fogo', 3, 100, '🔥'], ['Cajuína Gelada', 3, 200, '🧊'], ['Granada de Purpurina', 4, 300, '✨'],
  ['Pimenta Baiana', 5, 400, '🌶️'], ['Poção Esquisita', 2, 100, '🧪'], ['Pedra Afiada', 2, 100, '🪨'],
  ['Banana Escorregadia', 3, 200, '🍌'], ['Spray de Água Benta', 2, 200, '💦'],
  ['Pó de Fumaça', 0, 200, '💨', 'fumaca'], ['Fervedouro do Jalapão', 0, 300, '🫧', 'fumaca'],
  ['Chimarrão da Amizade', 0, 200, '🧉', 'amizade'], ['Lâmpada do Gênio', 0, 500, '🪔', 'lampada'],
  ['Poção de Virar Pato', 0, 300, '🦆', 'polimorfo'], ['Espelho Clonador', 0, 0, '👯', 'duplicador'],
  ['Anel do Desejo', 0, 500, '💫', 'anel'], ['Dado Viciado', 0, 300, '🎲', 'dado'],
  ['Companheiro Carioca', 0, 0, '🫴', 'roubaNivel'], ['Baú Escondido', 0, 0, '🧰', 'bau'],
  ['Torta na Cara', 2, 100, '🥧'], ['Bomba de Fedor', 4, 300, '🦨'], ['Moqueca Capixaba', 3, 200, '🍲'], ['Caldinho de Sururu', 3, 200, '🥃'],
  ['Tereré Gelado', 2, 100, '🧉'], ['Rapadura Cearense', 4, 300, '🟫'],
  ['Apito do Juiz', 0, 200, '📯', 'amizade'], ['Rojão de Festa Junina', 0, 200, '🧨', 'fumaca'], ['Varinha de Sapo', 0, 300, '🐸', 'polimorfo'],
  ['Pé de Coelho', 0, 300, '🐇', 'dado'], ['Olho Grego', 0, 400, '🧿', 'anel'], ['Mapa do Tesouro', 0, 0, '🗺️', 'bau'],
];
const TXT_USO = {
  fumaca: 'Guarde na mão. Na fuga, se o dado falhar contra um monstro, use para escapar dele mesmo assim.',
  amizade: 'Em combate: os monstros viram amigos e vão embora. Ninguém ganha nada.',
  lampada: 'Em combate: um monstro some. Se era o único, quem luta fica com os tesouros dele (sem nível).',
  polimorfo: 'Em combate: um monstro vira pato e vai embora, sem deixar tesouro.',
  duplicador: 'Em combate (se você estiver lutando): sua força dobra nesta luta.',
  anel: 'Fica na mão: cancela sozinho a próxima maldição que for mesmo afetar você.',
  dado: 'Guarde na mão. Na fuga, se o dado falhar contra um monstro, use para virar 6 e escapar dele.',
  roubaNivel: 'Tire 1 nível de alguém e suba 1 nível (não serve para o nível da vitória).',
  bau: 'Pegue 3 tesouros escondidos.',
};
const NIVEIS = [['Pizza da Vitória', '🍕'], ['Diploma Duvidoso', '📜'], ['Cochilo na Rede', '🛏️'], ['Açaí de Verdade', '🫐'], ['Elogio da Mãe', '💌'], ['Pão de Queijo Quentinho', '🧀'], ['Subornar o Narrador', '💸'], ['Matar a Saudade', '🫂'], ['Aniversário Surpresa', '🎂'], ['Medalha de Participação', '🏅']];
// chefões do modo Todos Juntos: nome, força por herói, desenho, regra, texto
//   fases = vezes que precisa ser vencido, semId = bônus por herói sem classe/raça, taxa = o melhor item de cada herói não conta, furia = bônus por ponto de Fúria
const CHEFES = [
  ['Golem do Cartório', 16, '🗿', { fases: 2 }, 'Falta um carimbo: precisa ser derrotado duas vezes.', 'Golem da Burocracia'],
  ['Sogra Ancestral', 20, '👵', { semId: 2 }, 'Repara em tudo: +2 para cada herói sem classe e +2 para cada herói sem raça.', 'Fantasma da Sogra'],
  ['Dragão do Pedágio', 17, '🐉', { taxa: true }, 'Cobra pedágio: o melhor item de cada herói não conta nesta luta.', 'Dragão de Estimação'],
  ['Rei do Engarrafamento', 14, '🚗', { furia: 2 }, 'Vive de engarrafamento: +2 para cada ponto de Fúria da masmorra.', 'Titã do Trânsito'],
];
// dificuldade do Todos Juntos: vidas da turma, cochilos no baralho da Masmorra, quanto a Fúria sobe por turno, força do chefão
const DIFS = { facil: { lotada: 3, vidas: 6, cochilos: 14, ritmo: 1 / 3, chefe: .85 }, normal: { lotada: 3, vidas: 5, cochilos: 10, ritmo: .5, chefe: 1 }, dificil: { lotada: 3, vidas: 4, cochilos: 6, ritmo: .5, chefe: 1.08 } };
// mesa maior se ajuda mais e chega mais forte: o Chefão acompanha
const CHEFE_MESA = { 3: 1.12, 4: 1.24, 5: 1.24, 6: 1.24 };
const TXT_LADRAO_COOP = 'Punhalada: descarte 1 carta para dar −2 a um monstro (uma vez por luta). +1 nas fugas.';

const SLOT_NOME = { cabeca: 'cabeça', armadura: 'armadura', pes: 'pés', mao: 'mão', montaria: 'montaria', capanga: 'capanga' };
const SLOT_DA = { cabeca: 'da cabeça', armadura: 'da armadura', pes: 'dos pés', mao: 'da mão', montaria: 'da montaria', capanga: 'do capanga' }, SLOT_NA = { cabeca: 'na cabeça', armadura: 'na armadura', pes: 'nos pés', mao: 'na mão', montaria: 'como montaria', capanga: 'como capanga' };
const nomeReq = r => r.classe ? CLASSES[r.classe][0] : r.raca ? RACAS[r.raca][0] : (r.sexo === 'f' ? 'heroína' : 'herói');
function textoMal(m) {
  if (m.morte) return 'Você morre: perde todos os itens e a mão.';
  if (m.dev) return 'Todo mundo perde 1 nível, menos os devs do jogo, que sobem 1 (serve até para vencer).';
  const t = [];
  if (m.niveis) t.push(`perde ${m.niveis} ${m.niveis > 1 ? 'níveis' : 'nível'}`);
  if (m.slot) t.push(`perde o item ${SLOT_DA[m.slot]}`);
  if (m.maior) t.push('perde um item grande (você escolhe)');
  if (m.pequeno) t.push('perde um item pequeno (você escolhe)');
  if (m.melhor) t.push('perde o seu melhor item');
  if (m.item) t.push('perde um item ao acaso');
  if (m.mao) t.push('descarta a mão inteira');
  if (m.cartas) t.push(`descarta ${m.cartas} ${m.cartas > 1 ? 'cartas' : 'carta'} ao acaso`);
  if (m.classe) t.push('perde a classe');
  if (m.raca) t.push('perde a raça');
  if (m.sexo) t.push('troca de sexo e tem −5 na próxima luta');
  if (m.galinha) t.push('fica com −1 em todas as lutas até morrer');
  if (m.espelho) t.push('na próxima luta só conta o nível');
  if (m.imposto) t.push('perde o item de maior valor');
  const s = t.join(' e '); return s[0].toUpperCase() + s.slice(1) + '.';
}
// um monstro pode reagir a mais de um tipo de herói
const reacoes = x => [].concat(x.contra || []);
const contraVale = (p, k) => k.classe ? temCl(p, k.classe) : k.raca ? temRa(p, k.raca) : p.sexo === k.sexo;
function textoMonstro(x, nome) {
  const t = [];
  if (BRASIL.has(nome)) t.push('Brasileiro.');
  if (x.mv) t.push('Morto-vivo.');
  for (const k of reacoes(x)) t.push(`${k.bonus > 0 ? '+' : ''}${k.bonus} contra ${nomeContra(k)}.`);
  if (x.apaga) t.push('Cada carta da Baforada dá só +1.');
  if (x.fugaRa) t.push(`${RACAS[x.fugaRa.raca][0]} foge com ${x.fugaRa.v}.`);
  if (x.fuga) t.push(`${x.fuga > 0 ? '+' : ''}${x.fuga} na fuga.`);
  if (x.poupa) t.push(`Não persegue nível ${x.poupa} ou menos.`);
  return t.join(' ');
}

function baralhos() {
  let n = 0; const id = p => p + (n++).toString(36);
  const portas = [], tes = [];
  for (const [nome, nivel, t, mal, e, x = {}] of MONSTROS) portas.push({ id: id('m'), tipo: 'monstro', nome, nivel, tes: t, mal, e, mv: !!x.mv, nv: x.nv || 1, fuga: x.fuga || 0, contra: x.contra || null, apaga: !!x.apaga, fugaRa: x.fugaRa || null, poupa: x.poupa || 0, esp: textoMonstro(x, nome), txt: textoMal(mal) });
  for (const [nome, mal, e] of MALDICOES) portas.push({ id: id('c'), tipo: 'maldicao', nome, mal, e, txt: textoMal(mal) });
  for (const k in CLASSES) for (let i = 0; i < 3; i++) portas.push({ id: id('k'), tipo: 'classe', cl: k, nome: CLASSES[k][0], e: CLASSES[k][1], txt: CLASSES[k][2] });
  for (const k in RACAS) for (let i = 0; i < 3; i++) portas.push({ id: id('r'), tipo: 'raca', ra: k, nome: RACAS[k][0], e: RACAS[k][1], txt: RACAS[k][2] });
  for (const [nome, b, t, e] of REFORCOS) portas.push({ id: id('f'), tipo: 'reforco', nome, bonus: b, tes: t, e, txt: `Jogue num monstro em combate: ${b > 0 ? '+' : ''}${b} de nível e ${t > 0 ? '+' : ''}${t} ${Math.abs(t) > 1 ? 'tesouros' : 'tesouro'}.` });
  portas.push({ id: id('f'), tipo: 'reforco', nome: 'Casal de Monstros', dobra: true, bonus: 0, tes: 0, e: '💞', txt: 'Jogue num monstro em combate: entra outro monstro igual, com os mesmos reforços. São dois para vencer (nível e tesouros de cada um) ou dois para fugir.' });
  for (const [nome, ef, e, txt] of ESPECIAIS) portas.push({ id: id('w'), tipo: ef === 'errante' ? 'errante' : 'especial', ef, nome, e, txt });
  for (const [nome, regra, e, txt] of MASMORRAS) portas.push({ id: id('l'), tipo: 'masmorra', nome, regra, e, txt });
  for (const [nome, slot, maos, grande, bonus, valor, e, x = {}] of ITENS) {
    let txt = (slot ? (slot === 'mao' ? (maos === 2 ? 'Duas mãos' : 'Uma mão') : SLOT_NOME[slot][0].toUpperCase() + SLOT_NOME[slot].slice(1)) : 'Acessório') + (slot === 'montaria' || slot === 'capanga' ? '' : grande ? ' · Grande' : ' · Pequeno');
    if (x.req) txt += ' · Só ' + nomeReq(x.req);
    if (x.fuga) txt += ` · ${x.fuga > 0 ? '+' : '−'}${Math.abs(x.fuga)} na fuga`;
    if (slot === 'capanga') txt += ' · Se o dado da fuga falhar, você pode deixar o capanga no seu lugar: ele vai embora e você escapa';
    if (x.joelheira) txt += ' · Quem ajuda você não pode cobrar tesouros (menos Clérigos)';
    tes.push({ id: id('i'), tipo: 'item', nome, slot, maos, grande: !!grande, bonus, valor, e, req: x.req || null, fugaB: x.fuga || 0, joelheira: !!x.joelheira, txt });
  }
  for (const [nome, b, valor, e, ef] of USOS) tes.push({ id: id('u'), tipo: 'uso', nome, bonus: b, valor, e, ef: ef || null, txt: ef ? TXT_USO[ef].replace('pato', /Sapo/.test(nome) ? 'sapo' : 'pato') : `Uso único em combate: +${b} para qualquer lado.` });
  for (const [nome, e] of NIVEIS) tes.push({ id: id('n'), tipo: 'nivel', nome, e, valor: 0, txt: 'Suba 1 nível (não serve para o nível da vitória).' });
  return { portas, tes };
}

// ===== Utilidades =====
const embaralhar = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return misturar(a); };
// tipo que conta para não repetir (classe e raça contam juntas)
const grupo = k => k.tipo === 'raca' ? 'classe' : k.tipo === 'especial' ? 'errante' : k.tipo;
// depois de embaralhar: nunca 3 cartas seguidas do mesmo tipo (troca a 3ª por uma de outro tipo mais à frente)
function misturar(a) {
  // ida e volta: o que sobra junto no fim é desfeito na volta
  for (let k = 0; k < 4; k++) { passada(a); a.reverse(); }
  return a;
}
function passada(a) {
  for (let i = 2; i < a.length; i++) {
    const g = grupo(a[i]); if (g !== grupo(a[i - 1]) || g !== grupo(a[i - 2])) continue;
    const opc = []; for (let j = i + 1; j < a.length; j++) if (grupo(a[j]) !== g) opc.push(j);
    if (!opc.length) break;
    const j = opc[Math.random() * opc.length | 0];[a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const nomesE = (E, L) => { const n = L.map(i => E.jog[i].nome); return n.length > 1 ? n.slice(0, -1).join(', ') + ' e ' + n[n.length - 1] : n[0]; };
const soma = (a, f) => a.reduce((s, x) => s + f(x), 0);
const d6 = () => 1 + (Math.random() * 6 | 0);
function log(E, t) { E.log.push(t); if (E.log.length > 80) E.log.shift(); }
// contas da partida, para os prêmios do fim
function fez(E, j, k, n = 1) { const f = E.jog[j].fez || (E.jog[j].fez = {}); if (n > 0) f[k] = (f[k] || 0) + n; }
// j sacaneou quem está na luta (ajudante e parceiro não contam)
function sacaneou(E, j) { const c = E.combate; if (c && !participantes(c).includes(j) && !aliados(E, j, c.quem)) fez(E, j, 'traiu'); }
function puxar(E, qual) {
  const m = qual === 'porta' ? 'portas' : 'tesouros', d = qual === 'porta' ? 'descPorta' : 'descTes';
  if (!E[m].length) { E[m] = embaralhar(E[d]); E[d] = []; }
  return E[m].shift() || null;
}
const ehTesouro = c => c.tipo === 'item' || c.tipo === 'uso' || c.tipo === 'nivel';
// cartas que só servem para atrapalhar: no Todos Juntos são da Masmorra
const hostil = k => k.tipo === 'maldicao' || k.tipo === 'errante' || k.tipo === 'cochilo' || (k.tipo === 'reforco' && (k.bonus > 0 || !!k.dobra));
// o Jeitinho fica preso ao item e vai para o descarte quando o item sai de quem usou
function soltarJeitinho(E, it) { if (it) delete it.guardou; const k = it && it.jeitinho; if (!k) return; delete it.jeitinho; if (k.id) E.descPorta.push(k); }
// cópia do Casal de Monstros não é carta de verdade: some no fim, sem ir para o descarte
function descartar(E, c) {
  if (!c || c.copia || c.chefe) return;
  soltarJeitinho(E, c);
  if (E.descMald && hostil(c)) E.descMald.push(c); else (ehTesouro(c) ? E.descTes : E.descPorta).push(c);
}
const tirar = (lista, id) => { const i = lista.findIndex(c => c.id === id); return i < 0 ? null : lista.splice(i, 1)[0]; };

// ===== Modos: clássico (sem E.modo), duplas (times de E.tam: 2, ou 3 no Trio) e coop (Todos Juntos) =====
const doTime = (E, dupla, trio) => E.tam === 3 ? trio : dupla;
const emTime = E => E.modo === 'duplas' || E.modo === 'coop';
const aliados = (E, a, b) => a !== b && (E.modo === 'coop' || (E.modo === 'duplas' && E.jog[a].time === E.jog[b].time));
const timeDe = (E, j) => E.jog.map((p, i) => i).filter(i => i === j || aliados(E, i, j));
const somaTime = (E, j) => soma(timeDe(E, j), i => E.jog[i].nivel);
const inimigos = (E, j) => E.jog.map((p, i) => i).filter(i => i !== j && !aliados(E, i, j));
const somaNiveis = E => soma(E.jog, p => p.nivel);

const meta = E => E.meta || 10;
// até que nível j pode chegar agora (vence = este ganho pode dar a vitória)
function teto(E, j, vence) {
  const mt = meta(E);
  if (E.modo === 'coop') return mt;
  if (E.modo === 'duplas') return Math.min(mt, E.alvo - (vence ? 0 : 1) - somaTime(E, j) + E.jog[j].nivel);
  return vence ? mt : mt - 1;
}
// '' se j ainda pode subir sem lutar; senão o motivo
function naoSobe(E, j, oque) {
  if (E.jog[j].nivel < teto(E, j, false)) return '';
  if (E.modo === 'coop' || E.jog[j].nivel >= meta(E)) return `o nível máximo é ${meta(E)}`;
  return E.modo === 'duplas' ? `o último nível ${doTime(E, 'da dupla', 'do trio')} só vem derrotando um monstro` : `${oque} ${meta(E)}`;
}
// falta 1 nível para j (ou o time dele) vencer
const quaseVence = (E, j) => E.modo === 'coop' ? false : E.modo === 'duplas' ? somaTime(E, j) >= E.alvo - 1 : E.jog[j].nivel >= meta(E) - 1;
// a porta do Chefão já pode ser aberta
const chefeLivre = E => E.modo === 'coop' && !!E.chefeAberto && E.turnos >= E.chefeEm;
// força do chefão contra a turma inteira, fora da luta (para decidir se vale abrir a porta)
function forcaChefe(E) { const m = { carta: E.chefe, ref: [] }; return E.chefe.nivel + soma(extrasMonstro(E, m), x => x[1]); }
function forcaTurma(E) {
  const tx = E.chefe.regra.taxa && !(E.combate && E.combate.taxa); // na luta, forcaJog já desconta
  return soma(E.jog.map((p, j) => forcaJog(E, j) - (tx && !p.espelho ? Math.max(0, ...p.equip.map(it => reqOk(p, it) ? it.bonus : 0)) : 0)), x => x);
}
const furiaBonus = E => E.modo === 'coop' ? E.furia || 0 : 0;
const dif = E => ({ ...(DIFS[E.dif] || DIFS.normal), ...(E.difX || {}) });

function novoEstado(cfg, opcoes) {
  const op = opcoes || {}, n = cfg.length;
  const modo = op.modo === 'coop' ? 'coop' : (op.modo === 'duplas' && (n === 4 || n === 6)) || (op.modo === 'trio' && n === 6) ? 'duplas' : '';
  const b = baralhos();
  // partida curta: todos podem ter 2 raças e 2 classes, então Super-Herói e Mestiço saem do baralho
  if (op.curta) for (const k in b) b[k] = b[k].filter(x => x.ef !== 'super' && x.ef !== 'mestico');
  const E = { portas: embaralhar(b.portas), tesouros: embaralhar(b.tes), descPorta: [], descTes: [], vez: 0, fase: 'inicio', combate: null, log: [], n: 0, fim: false, venceu: null, dado: null, aberta: null, meta: modo ? 10 : Math.max(4, Math.min(20, op.meta | 0 || 10)) };
  if (modo === 'duplas') {
    // parceiros sentam alternados: time 0, time 1, (time 2), time 0…
    const tam = op.modo === 'trio' ? 3 : 2, nt = n / tam, T = Array.from({ length: nt }, () => []), sem = [];
    cfg.forEach(c => { const t = c.time | 0; if (c.time != null && t >= 0 && t < nt && T[t].length < tam) T[t].push(c); else sem.push(c); });
    for (const t of T) while (t.length < tam) t.push(sem.shift());
    cfg = Array.from({ length: tam }, (_, k) => k).flatMap(k => T.map((t, i) => ({ ...t[k], time: i })));
    E.modo = modo; E.tam = tam; E.alvo = Math.max(6, Math.min(10 * tam, op.alvo | 0 || 9 * tam));
  }
  E.jog = cfg.map(c => ({ nome: c.nome, bot: !!c.bot, uid: c.uid || null, sexo: c.sexo || (Math.random() < .5 ? 'm' : 'f'), nivel: 1, mao: [], equip: [], classes: [], racas: [], super: null, mestico: null, galinha: false, espelho: false, penal: 0, vendeu: false }));
  if (modo === 'duplas') cfg.forEach((c, i) => { E.jog[i].time = c.time; });
  if (op.curta) E.jog.forEach(p => { p.duas = true; });
  if (modo === 'coop') {
    E.modo = modo; E.dif = DIFS[op.dif] ? op.dif : 'normal'; if (op.difX) E.difX = op.difX; // difX: ajustes para os testes de equilíbrio
    const D = dif(E), x = CHEFES.find(k => k[0] === op.chefe) || CHEFES[Math.random() * CHEFES.length | 0];
    // tudo que só atrapalha sai das portas e vira o baralho da Masmorra
    E.maldades = E.portas.filter(hostil); E.portas = misturar(E.portas.filter(k => !hostil(k)));
    for (let i = 0; i < D.cochilos; i++) E.maldades.push({ id: 'z' + i, tipo: 'cochilo', nome: 'Cochilo da Masmorra', e: '😴', txt: 'A Masmorra dormiu no ponto: nada de maldade nesta luta.' });
    E.maldades = embaralhar(E.maldades); E.descMald = [];
    E.vidas = E.vidasMax = D.vidas; E.furia = 0; E.turnos = 0;
    // níveis somados que abrem a porta do Chefão (mesa cheia precisa de menos por herói, para a partida não se arrastar)
    // partida curta: a porta abre 2 níveis por herói mais cedo e o Chefão vem mais fraco
    E.chefeAlvo = Math.max(3, Math.min(9, op.porHeroi | 0 || (n > 4 ? 6 : 7) - (op.curta ? 2 : 0))) * n; E.chefeAberto = false; E.chefeEm = 0; E.chefeFases = x[3].fases || 1;
    E.chefe = { id: 'chefe', tipo: 'monstro', chefe: true, nome: x[0], nivel: Math.round(x[1] * n * D.chefe * (CHEFE_MESA[n] || 1) * (op.curta ? .78 : 1)), tes: 0, mal: {}, e: x[2], mv: false, nv: 0, fuga: 0, contra: null, poupa: 0, regra: x[3], esp: x[4], arte: x[5], txt: 'Se a turma recuar, perde 2 vidas e ele volta depois de uma volta da mesa.' };
    for (const k of [...E.portas, ...E.tesouros]) if (k.cl === 'ladino') k.txt = TXT_LADRAO_COOP;
  }
  for (const p of E.jog) for (let i = 0; i < 4; i++) { p.mao.push(puxar(E, 'porta')); p.mao.push(puxar(E, 'tes')); }
  E.vez = Math.random() * E.jog.length | 0;
  log(E, `A masmorra abriu! ${E.jog[E.vez].nome} começa. ${modo === 'coop' ? `Juntem ${E.chefeAlvo} níveis para achar o Chefão: a turma tem ${E.vidas} vidas.` : modo === 'duplas' ? `Vence ${doTime(E, 'a dupla', 'o trio')} que juntar ${E.alvo} níveis.` : `Vence quem chegar ao nível ${E.meta}.`}`);
  if (op.curta) log(E, '🧬 Partida curta: todo mundo pode ter 2 raças e 2 classes ao mesmo tempo.');
  return E;
}

// ===== Força e combate =====
const temCl = (p, k) => p.classes.some(c => c.cl === k);
const temRa = (p, k) => p.racas.some(c => c.ra === k);
// o chifre do Minotauro não deixa usar nada na cabeça
const chifre = (p, it) => it.slot === 'cabeca' && temRa(p, 'minotauro');
const reqOk = (p, it) => !!it.jeitinho || (!chifre(p, it) && (!it.req || (it.req.classe ? temCl(p, it.req.classe) : it.req.raca ? temRa(p, it.req.raca) : p.sexo === it.req.sexo)));
// regra da masmorra em jogo (0 se ela não mexe nisso)
const daMasm = (E, k) => (E.masm && E.masm.regra[k]) || 0;
// Draconato: +1 por item que conta (até 3); -2 se aceitou ajuda (no Chefão a turma entra sozinha, não conta)
const ganancia = p => temRa(p, 'draconato') && !p.espelho ? Math.min(3, p.equip.filter(it => reqOk(p, it)).length) : 0;
const orgulho = (E, j) => temRa(E.jog[j], 'draconato') && !!E.combate && E.combate.quem === j && !E.combate.chefe && ajudantes(E.combate).length ? -2 : 0;
// o que o Draconato cobra para ajudar: metade dos tesouros mais 1
const precoDragao = E => { const t = tesourosCombate(E); return Math.min(t, Math.floor(t / 2) + 1); };
const orcSozinho = (E, j) => temRa(E.jog[j], 'orc') && !!E.combate && E.combate.quem === j && !ajudantes(E.combate).length;
// Dragão do Pedágio: o melhor item de cada herói não conta na luta contra ele
const taxa = (E, j) => { const p = E.jog[j]; return E.combate && E.combate.taxa && !p.espelho ? Math.max(0, ...p.equip.map(it => reqOk(p, it) ? it.bonus : 0)) : 0; };
// Gnomo: +2 na luta contra monstro brasileiro
const ilusoes = (c, j) => [].concat((c.ilusao || {})[j] || []);
const gnomoBr = (E, j) => temRa(E.jog[j], 'gnome') && !!E.combate && emCombate(E, j) && E.combate.monstros.some(ehBr);
// ===== Colocação e ajuda para quem está mal =====
// força de sempre: nível + itens; item forte guardado na mão ainda conta, para ninguém se fingir de fraco
function forcaFixa(E, j) {
  const p = E.jog[j], b = k => k.bonus && reqOk(p, k) ? k.bonus : 0;
  return Math.max(0, p.nivel + soma(p.equip, b) + soma(p.mao.filter(k => k.guardou === j), b) + ganancia({ ...p, espelho: false }) - (p.galinha ? 1 : 0));
}
// colocação: o que vale é o nível; cada 5 de força além dele conta como 1 nível (quanto menor, pior)
const colocacao = (E, j) => (4 * E.jog[j].nivel + forcaFixa(E, j)) / 5;
// Cesta Básica (menos no Todos Juntos): o pior colocado, se estiver longe do primeiro, ganha 1 tesouro no começo do turno
// Duplas e Trio: compara a média dos times, e só o mais fraco do time em último ganha
const CESTA = 1, CESTA_LONGE = 2, CESTA_LONGE_TIME = 2;
const mediaTimes = E => Array.from({ length: E.jog.length / E.tam }, (_, t) => soma(E.jog.map((p, i) => p.time === t ? colocacao(E, i) : 0), x => x) / E.tam);
// time na mira dos monstros: o de maior média, sozinho na frente (null = ninguém)
function miraTime(E) {
  if (E.modo !== 'duplas') return null;
  const T = mediaTimes(E), mx = Math.max(...T); return T.filter(v => v > mx - 1e-9).length === 1 ? T.indexOf(mx) : null;
}
function temCesta(E, j) {
  if (E.modo === 'coop' || E.aula) return false; // na aula as cartas já estão combinadas
  const L = E.jog.map((p, i) => colocacao(E, i));
  if (E.modo === 'duplas') {
    const T = mediaTimes(E), v0 = T[E.jog[j].time];
    return v0 < Math.min(...T) + 1e-9 && Math.max(...T) - v0 >= CESTA_LONGE_TIME - 1e-9 && !L.some((v, i) => aliados(E, i, j) && v < L[j]);
  }
  return L[j] === Math.min(...L) && Math.max(...L) - L[j] >= CESTA_LONGE - 1e-9;
}
// Sangue nos Olhos (menos no Todos Juntos): cada luta sua que acaba em fuga dá +2 na próxima, até +6; vencer zera
const RAIVA = 2, RAIVA_MAX = 6;
const raiva = (E, j) => E.modo !== 'coop' && (!E.combate || E.combate.quem === j) ? E.jog[j].raiva || 0 : 0;
function forcaJog(E, j) {
  const p = E.jog[j]; let f = p.nivel;
  if (!p.espelho) f += soma(p.equip, it => reqOk(p, it) ? it.bonus : 0);
  f += p.penal - (p.galinha ? 1 : 0) + (orcSozinho(E, j) ? 2 : 0) + (gnomoBr(E, j) ? 2 : 0) + ganancia(p) + orgulho(E, j) - taxa(E, j) + (E.combate ? raiva(E, j) : 0);
  if (E.combate && E.combate.dobro && E.combate.dobro[j]) f *= 2;
  return Math.max(0, f);
}
// mesmas contas de forcaJog, linha por linha (a soma dos valores = forcaJog)
function detalheForca(E, j) {
  const p = E.jog[j], L = [{ rotulo: 'Nível', valor: p.nivel }];
  if (p.espelho) L.push({ rotulo: 'Espelho: itens não contam', valor: 0 });
  else for (const it of p.equip) if (it.bonus && reqOk(p, it)) L.push({ rotulo: it.nome, valor: it.bonus });
  if (p.penal) L.push({ rotulo: 'Troca de sexo', valor: p.penal });
  if (p.galinha) L.push({ rotulo: 'Galinha na cabeça', valor: -1 });
  if (orcSozinho(E, j)) L.push({ rotulo: 'Orc sem ajudante', valor: 2 });
  if (gnomoBr(E, j)) L.push({ rotulo: 'Gnomo contra brasileiro', valor: 2 });
  if (ganancia(p)) L.push({ rotulo: 'Ganância de dragão', valor: ganancia(p) });
  if (orgulho(E, j)) L.push({ rotulo: 'Orgulho ferido (aceitou ajuda)', valor: -2 });
  if (E.combate && raiva(E, j)) L.push({ rotulo: 'Sangue nos Olhos', valor: raiva(E, j) });
  if (taxa(E, j)) L.push({ rotulo: 'Taxa do Síndico', valor: -taxa(E, j) });
  let t = soma(L, x => x.valor);
  if (E.combate && E.combate.dobro && E.combate.dobro[j]) { L.push({ rotulo: 'Clone (força em dobro)', valor: t }); t *= 2; }
  if (t < 0) L.push({ rotulo: 'Mínimo é 0', valor: -t });
  return L;
}
// só um herói ajuda por luta; no Trio entram os dois parceiros; no Todos Juntos entra quem quiser
const ajudantes = c => c.ajudantes || (c.ajudantes = []);
const temVaga = E => { const L = ajudantes(E.combate); return E.modo === 'coop' || !L.length || (E.tam === 3 && L.length < 2 && L.every(i => aliados(E, i, E.combate.quem))); };
// o time de j está na mira: decidido no começo de cada turno e avisado a todos
const naFrente = (E, j) => E.modo === 'duplas' && E.mira != null && E.mira === E.jog[j].time;
// Duplas e Trio: cada parceiro na luta dá ao monstro +25% do nível dele (só força); +50% se o time começou a luta na frente
const parceirosNaLuta = E => E.modo === 'duplas' && E.combate ? ajudantes(E.combate).filter(i => aliados(E, i, E.combate.quem)).length : 0;
const pctTime = E => parceirosNaLuta(E) * (E.combate && E.combate.naFrente ? 50 : 25);
const bonusTime = (E, m) => Math.ceil(m.carta.nivel * pctTime(E) / 100);
function participantes(c) { return [c.quem, ...ajudantes(c)]; }
const bonusDupla = E => ajudantes(E.combate).length ? daMasm(E, 'dupla') : 0;
function forcaHerois(E) { const c = E.combate; return c.her + bonusDupla(E) + soma(participantes(c), j => forcaJog(E, j)); }
// o que soma na força do monstro além do nível e dos reforços: [rótulo, valor]
function extrasMonstro(E, m) {
  const L = [], x = m.carta;
  if (x.chefe) {
    const r = x.regra || {}, H = E.combate ? participantes(E.combate).map(j => E.jog[j]) : E.jog;
    if (r.semId) { const v = r.semId * soma(H, p => (p.classes.length ? 0 : 1) + (p.racas.length ? 0 : 1)); if (v) L.push(['Heróis sem classe ou raça', v]); }
    if (r.furia && E.furia) L.push(['Fúria da masmorra', r.furia * E.furia]);
    return L;
  }
  if (daMasm(E, 'mon')) L.push([E.masm.nome, daMasm(E, 'mon')]);
  if (furiaBonus(E)) L.push(['Fúria da masmorra', furiaBonus(E)]);
  if (bonusTime(E, m)) L.push([`${doTime(E, 'Dupla', 'Trio')}${E.combate.naFrente ? ' na mira' : ''}, ${parceirosNaLuta(E) + 1} na luta (${pctTime(E)}%)`, bonusTime(E, m)]);
  return L;
}
function forcaMonstro(E, m) {
  let f = m.carta.nivel + soma(extrasMonstro(E, m), x => x[1]) + soma(m.ref, r => r.bonus);
  for (const k of reacoes(m.carta)) if (participantes(E.combate).some(j => contraVale(E.jog[j], k))) f += k.bonus;
  return Math.max(1, f);
}
// Todos Juntos: cada ajudante além do primeiro deixa os monstros mais bravos (no Chefão não conta)
const bonusLotada = E => { const c = E.combate; return E.modo === 'coop' && c && !c.chefe ? Math.max(0, ajudantes(c).length - 1) * dif(E).lotada : 0; };
function forcaMonstros(E) { const c = E.combate; return soma(c.monstros, m => forcaMonstro(E, m)) + c.mon + bonusLotada(E); }
const nomeContra = k => k.classe ? CLASSES[k.classe][0] : k.raca ? RACAS[k.raca][0] : (k.sexo === 'f' ? 'mulheres' : 'homens');
// m pode ser o índice do monstro no combate ou o próprio objeto {carta, ref}
function detalheMonstro(E, m) {
  if (typeof m === 'number') m = E.combate.monstros[m];
  const L = [{ rotulo: m.carta.chefe ? 'Chefão' : 'Nível', valor: m.carta.nivel }];
  for (const [rotulo, valor] of extrasMonstro(E, m)) L.push({ rotulo, valor });
  for (const r of m.ref) if (r.bonus) L.push({ rotulo: r.nome, valor: r.bonus });
  for (const k of reacoes(m.carta)) if (participantes(E.combate).some(j => contraVale(E.jog[j], k))) L.push({ rotulo: 'Contra ' + nomeContra(k), valor: k.bonus });
  const t = soma(L, x => x.valor);
  if (t < 1) L.push({ rotulo: 'Mínimo é 1', valor: 1 - t });
  return L;
}
// efeitos jogados na luta (c.ef) + o que sobrar sem rótulo
function efeitosLado(c, lado) {
  const L = (c.ef || []).filter(x => x.lado === lado).map(x => ({ rotulo: x.rotulo, valor: x.valor }));
  const resto = (lado === 'her' ? c.her : c.mon) - soma(L, x => x.valor);
  if (resto) L.push({ rotulo: 'Outros efeitos', valor: resto });
  return L;
}
function detalheHerois(E) {
  const c = E.combate; if (!c) return [];
  return [...participantes(c).map(j => ({ rotulo: E.jog[j].nome, valor: forcaJog(E, j), j })), ...(bonusDupla(E) ? [{ rotulo: E.masm.nome, valor: bonusDupla(E) }] : []), ...efeitosLado(c, 'her')];
}
function detalheMonstros(E) {
  const c = E.combate; if (!c) return [];
  return [...c.monstros.map((m, i) => ({ rotulo: m.carta.nome, valor: forcaMonstro(E, m), i })), ...(bonusLotada(E) ? [{ rotulo: 'Luta lotada', valor: bonusLotada(E) }] : []), ...efeitosLado(c, 'mon')];
}
function vence(E) {
  const c = E.combate; if (!c || !c.monstros.length) return false;
  const h = forcaHerois(E), m = forcaMonstros(E);
  return h > m || (h === m && participantes(c).some(j => temCl(E.jog[j], 'barbaro')));
}
const tesMonstro = m => Math.max(0, m.carta.tes + soma(m.ref, r => r.tes));
// guarda: tesouros de monstro encantado que ficam na luta para pagar o ajudante
const tesourosCombate = E => soma(E.combate.monstros, tesMonstro) + daMasm(E, 'tes') + (E.combate.guarda || 0);
const filaAjuda = c => ajudantes(c).map(i => ({ para: i, n: (c.acordo[i] || {}).pede || 0, escolhe: !!(c.acordo[i] || {}).escolhe })).filter(x => x.n > 0);
// a luta acabou sem vitória, mas com tesouros: o combinado com o ajudante vale do mesmo jeito
function recolher(E, t) {
  const c = E.combate, g = []; for (let i = 0; i < t; i++) { const x = puxar(E, 'tes'); if (x) g.push(x); }
  const n = g.length; dividir(E, c.quem, g, filaAjuda(c)); return n;
}
// folga e feira vêm da masmorra em jogo
const limiteMao = p => (temRa(p, 'anao') ? 6 : 5) + (p.folga || 0);
function trocarMasm(E, x) {
  if (E.masm) descartar(E, E.masm);
  E.masm = x; for (const p of E.jog) { p.folga = x.regra.mao || 0; p.feira = x.regra.venda || 0; }
}
// o Extintor abafa o fogo do Draconato
const valorBafo = E => E.combate && E.combate.monstros.some(m => m.carta.apaga) ? 1 : 2;
function bonusFuga(E, j, m) {
  const p = E.jog[j], c = E.combate;
  return (temRa(p, 'elfo') ? 1 : 0) - (temRa(p, 'draconato') ? 1 : 0) + (temCl(p, 'ladino') ? 1 : 0) + soma(p.equip, it => reqOk(p, it) ? it.fugaB : 0) + (m ? m.carta.fuga + (m.carta.fugaRa && temRa(p, m.carta.fugaRa.raca) ? m.carta.fugaRa.v : 0) : 0) + ((c && c.voo && c.voo[j]) || 0) + daMasm(E, 'fuga');
}

function iniciarCombate(E, j, carta, agora) {
  E.combate = { quem: j, ajudantes: [], acordo: {}, ofertas: {}, contras: {}, monstros: [{ carta, ref: [] }], her: 0, mon: 0, ef: [], usados: [], fumaca: {}, gasto: {}, punhal: {}, voo: {}, dobro: {}, gnomo: {}, janela: null, inicio: agora, pensou: {}, voto: {} };
  E.fase = 'combate'; if (naFrente(E, j)) E.combate.naFrente = true; // vale até o fim da luta
  if (E.modo === 'coop') {
    const c = E.combate;
    // a Masmorra joga no começo de cada luta; com a Fúria alta, joga mais
    c.maldades = Math.min(3, 1 + Math.floor(E.furia / 4));
    if (carta.chefe) { c.chefe = true; c.taxa = !!carta.regra.taxa; c.ajudantes = E.jog.map((p, i) => i).filter(i => i !== j); c.ajudantes.forEach(i => { c.acordo[i] = { pede: 0, livre: true }; }); }
  }
}
// Minotauro lutando: cada carta de adversário contra ele vale +2 (j = -1: a Masmorra)
const provoca = (E, j) => { const c = E.combate; return !!c && !c.fuga && temRa(E.jog[c.quem], 'minotauro') && (j < 0 || (!participantes(c).includes(j) && !aliados(E, j, c.quem))); };
function verVermelho(E, c) {
  if (E.fim || E.combate !== c) return;
  const n = E.jog[c.quem].nome; c.her += 2; (c.ef || (c.ef = [])).push({ lado: 'her', rotulo: `Viu Vermelho de ${n}`, valor: 2 }); log(E, `🐂 ${n} viu vermelho (+2)!`);
}
// a Masmorra vira a próxima carta do baralho dela e joga na luta
function maldade(E) {
  const c = E.combate, q = c.quem, p = E.jog[q]; let x = null;
  for (let i = 0; i < 8 && !x; i++) {
    if (!E.maldades.length) { E.maldades = embaralhar(E.descMald); E.descMald = []; }
    const k = E.maldades.shift(); if (!k) return;
    // no Chefão não entra outro monstro
    if (c.chefe && (k.tipo === 'errante' || k.dobra)) E.descMald.push(k); else x = k;
  }
  if (!x) return;
  const forte = c.monstros.reduce((b, m) => forcaMonstro(E, m) > forcaMonstro(E, b) ? m : b, c.monstros[0]);
  const touro = x.tipo !== 'cochilo' && !(x.mal && x.mal.dev && ehDev(p)) && provoca(E, -1);
  if (x.tipo === 'cochilo') { E.descMald.push(x); log(E, '😴 A Masmorra cochilou: nada de maldade nesta luta.'); }
  else if (x.tipo === 'maldicao') { if (x.mal.dev) { log(E, `${x.e} A Masmorra jogou ${x.nome} na mesa toda!`); devMaldito(E, x); } else { log(E, `${x.e} A Masmorra jogou ${x.nome} em ${p.nome}!`); aplicarMal(E, q, x.mal, true, x); } E.descMald.push(x); }
  else if (x.tipo === 'errante') {
    const i = E.portas.findIndex(k => k.tipo === 'monstro'), m = i < 0 ? null : E.portas.splice(i, 1)[0];
    c.usados.push(x); if (!m) return log(E, '🚪 A Masmorra procurou um monstro errante, mas não achou nenhum.');
    c.monstros.push({ carta: m, ref: [] }); log(E, `🚪 A Masmorra soltou um monstro errante: ${m.nome} entrou na luta!`);
  }
  else if (x.dobra) {
    c.usados.push(x); const copia = k => ({ ...k, id: k.id + '~' + x.id, copia: true });
    c.monstros.splice(c.monstros.indexOf(forte) + 1, 0, { carta: copia(forte.carta), ref: forte.ref.map(copia) });
    log(E, `${x.e} A Masmorra jogou ${x.nome} em ${forte.carta.nome}: chegou outro igual!`);
  }
  else { forte.ref.push(x); log(E, `${x.e} A Masmorra jogou ${x.nome} em ${forte.carta.nome}.`); }
  if (touro) verVermelho(E, c);
}
// Todos Juntos: a turma perde vidas quando um monstro pega alguém; sem vidas, a Masmorra vence
function perderVida(E, n, porque) {
  E.vidas = Math.max(0, E.vidas - n);
  log(E, `💔 ${porque}: a turma perdeu ${n} ${n > 1 ? 'vidas' : 'vida'} (${E.vidas === 1 ? 'resta 1' : 'restam ' + E.vidas}).`);
  if (E.vidas > 0 || E.fim) return;
  E.fim = true; E.derrota = true; E.venceu = null; E.vencedores = [];
  log(E, '☠️ A turma ficou sem vidas: a Masmorra venceu!');
  if (E.combate) fimCombate(E); E.fase = 'fim';
}
function fimCombate(E) {
  const c = E.combate;
  for (const m of c.monstros) { descartar(E, m.carta); m.ref.forEach(r => descartar(E, r)); }
  c.usados.forEach(u => descartar(E, u));
  for (const j of participantes(c)) { const p = E.jog[j]; p.penal = 0; p.espelho = false; if (p.marcas) { delete p.marcas.penal; delete p.marcas.espelho; } }
  // fugiu (escapando ou não): volta com mais raiva
  if (c.fuga && c.monstros.length && E.modo !== 'coop' && !E.fim) {
    const p = E.jog[c.quem], r = p.raiva || 0; p.raiva = Math.min(RAIVA_MAX, r + RAIVA);
    if (p.raiva > r) log(E, `😡 ${p.nome} ficou com sangue nos olhos: +${p.raiva} na próxima luta.`);
  }
  E.combate = null; E.fase = E.fim ? 'fim' : 'depois';
}
// espera = true: só sobe; quem chama confere a vitória depois (para dois subirem juntos)
function subir(E, j, n, podeVencer, espera) {
  const p = E.jog[j]; p.nivel = Math.max(p.nivel, Math.min(teto(E, j, podeVencer), p.nivel + n));
  if (podeVencer && !espera) coroar(E, [j]);
}
// fim da partida: todos da lista que chegaram ao último nível vencem juntos
function coroar(E, js) {
  if (E.fim || E.modo === 'coop') return;
  const mt = meta(E), dp = E.modo === 'duplas', j0 = dp ? js.find(j => somaTime(E, j) >= E.alvo) : -1;
  const v = dp ? (j0 == null ? [] : timeDe(E, j0)) : js.filter(j => E.jog[j].nivel >= mt); if (!v.length) return;
  E.fim = true; E.venceu = v[0]; E.vencedores = v; E.fase = 'fim';
  const nomes = v.map(j => E.jog[j].nome);
  log(E, dp ? `🏆 ${nomesE(E, v)} juntaram ${E.alvo} níveis e venceram a Masmorrada!` : v.length > 1 ? `🏆 Empate! ${nomes.slice(0, -1).join(', ')} e ${nomes[nomes.length - 1]} chegaram juntos ao nível ${mt} e venceram a Masmorrada!` : `🏆 ${nomes[0]} chegou ao nível ${mt} e venceu a Masmorrada!`);
}
function darTesouros(E, j, t) { const g = []; for (let i = 0; i < t; i++) { const x = puxar(E, 'tes'); if (x) g.push(x); } E.jog[j].mao.push(...g); return g.length; }
// quantos tesouros o Clérigo pode trazer do descarte
const maxRessus = E => Math.min(tesourosCombate(E), E.descTes.length, E.jog[E.combate.quem].mao.length);
const nomesL = L => L.length > 1 ? L.slice(0, -1).join(', ') + ' e ' + L[L.length - 1] : L[0];
function vitoria(E) {
  const c = E.combate, p = E.jog[c.quem];
  if (!c.chefe && ajudantes(c).length && temCl(p, 'clerigo') && maxRessus(E) > 0) {
    c.janela = null; E.ressus = { j: c.quem, n0: E.n + 1 };
    return log(E, `✨ ${p.nome} venceu e decide se ressuscita tesouros do descarte.`);
  }
  premiar(E, 0, []);
}
// n: tesouros trazidos do topo do descarte; paga: cartas da mão dadas em troca
function premiar(E, n, paga) {
  const c = E.combate, p = E.jog[c.quem];
  const nv = soma(c.monstros, m => m.carta.nv), t = tesourosCombate(E);
  const aj = [...ajudantes(c)], nomes = [p.nome, ...aj.map(i => E.jog[i].nome)];
  log(E, `⚔️ ${nomes.length > 1 ? nomes.slice(0, -1).join(', ') + ' e ' + nomes[nomes.length - 1] + ' derrotaram' : p.nome + ' derrotou'} ${c.monstros.map(m => m.carta.nome).join(' e ')}!`);
  const forte = c.monstros.map(m => m.carta).sort((a, b) => b.nivel - a.nivel)[0], f = p.fez || (p.fez = {});
  fez(E, c.quem, 'venceu'); if (!c.chefe) fez(E, c.quem, aj.length ? 'carregado' : 'sozinho');
  if (!f.maior || forte.nivel > f.maior.nivel) f.maior = { nome: forte.nome, nivel: forte.nivel };
  aj.forEach(i => { fez(E, i, 'ajudou'); fez(E, i, 'cobrou', (c.acordo[i] || {}).pede || 0); });
  if (c.chefe) {
    const x = c.monstros[0].carta; fimCombate(E);
    if (--E.chefeFases > 0) { E.chefeEm = E.turnos + 1; E.chefeJa = true; E.fase = 'depois'; return log(E, `📜 Faltou um carimbo! ${x.nome} volta já na próxima porta.`); }
    E.fim = true; E.venceu = c.quem; E.vencedores = E.jog.map((q, i) => i); E.fase = 'fim';
    return log(E, `🏆 A turma derrotou ${x.nome} e venceu a Masmorrada!`);
  }
  const ganhos = []; for (let i = 0; i < n; i++) ganhos.push(E.descTes.pop());
  if (n) { log(E, `✨ ${p.nome} descartou ${n} ${n > 1 ? 'cartas' : 'carta'} e ressuscitou ${nomesL(ganhos.map(k => k.nome))} do descarte.`); paga.forEach(k => descartar(E, tirar(p.mao, k.id))); }
  for (let i = n; i < t; i++) { const x = puxar(E, 'tes'); if (x) ganhos.push(x); }
  const fila = filaAjuda(c);
  // aliado que ajudou: quem lutou divide os tesouros como quiser
  const livres = aj.filter(i => (c.acordo[i] || {}).livre), livre = livres[0];
  log(E, `${p.nome} sobe ${nv} ${nv > 1 ? 'níveis' : 'nível'} e ${fila.length || livre != null ? 'revela' : 'pega'} ${ganhos.length} ${ganhos.length === 1 ? 'tesouro' : 'tesouros'}.`);
  if (livre != null && ganhos.length) { E.partilha = { de: c.quem, para: livre, paras: livres, dono: c.quem, n: 0, livre: true, cartas: ganhos, fila: [] }; log(E, `${p.nome} divide os tesouros com ${nomesE(E, livres)}.`); }
  else dividir(E, c.quem, ganhos, fila);
  const nm = c.monstros.length;
  fimCombate(E); p.raiva = 0;
  // quem lutou e o ajudante Elfo sobem ao mesmo tempo: os dois podem vencer juntos
  subir(E, c.quem, nv, true, true);
  const elfos = aj.filter(i => temRa(E.jog[i], 'elfo'));
  elfos.forEach(i => { subir(E, i, nm, true, true); log(E, `${E.jog[i].nome} ganhou ${nm} ${nm > 1 ? 'níveis' : 'nível'} por ajudar (Elfo).`); });
  // show solo do Bardo: venceu sem ajudante
  if (!aj.length && temCl(p, 'bardo') && darTesouros(E, c.quem, 1)) log(E, `🎵 ${p.nome} venceu sozinho e ganhou 1 tesouro a mais (Bardo).`);
  coroar(E, [c.quem, ...elfos]);
  // partida acabou com tesouros por dividir: o combinado é entregue sozinho
  while (E.fim && E.partilha) { const P = E.partilha; E.partilha = null; const vai = P.cartas.splice(0, P.n); E.jog[P.para].mao.push(...vai); dividir(E, P.dono, P.cartas, P.fila || []); }
}
// divide os tesouros: um ajudante por vez, na ordem em que entrou; o que sobra fica com quem lutou
function dividir(E, dono, cartas, fila) {
  while (fila.length) {
    const x = fila.shift(), n = Math.min(x.n, cartas.length); if (!n) continue;
    if (n < cartas.length) {
      const de = x.escolhe ? x.para : dono;
      E.partilha = { de, para: x.para, dono, n, cartas, fila };
      log(E, de === x.para ? `${E.jog[x.para].nome} escolhe primeiro ${n} ${n > 1 ? 'tesouros' : 'tesouro'}.` : `${E.jog[dono].nome} escolhe ${n} ${n > 1 ? 'tesouros' : 'tesouro'} para ${E.jog[x.para].nome}.`);
      return;
    }
    E.jog[x.para].mao.push(...cartas.splice(0, n)); log(E, `${E.jog[x.para].nome} levou ${n} ${n > 1 ? 'tesouros' : 'tesouro'} pela ajuda.`);
  }
  E.jog[dono].mao.push(...cartas);
}
// ===== Perdas: com mais de uma opção, quem perde escolhe (só é sorteio quando a carta diz "ao acaso") =====
// E.perdas = [{ n0, j, q: o que perde, n: quantas, por: nome da carta }]
function opcoesPerda(p, q) {
  const eq = p.equip, maximo = (L, f) => L.filter(k => f(k) === Math.max(...L.map(f)));
  if (q.startsWith('slot:')) return eq.filter(k => k.slot === q.slice(5));
  return { pequeno: () => eq.filter(k => !k.grande), maior: () => eq.filter(k => k.grande), melhor: () => maximo(eq, k => k.bonus), imposto: () => maximo(eq, k => k.valor), classe: () => p.classes, raca: () => p.racas }[q]();
}
function pedirPerda(E, j, q, n = 1) {
  const p = E.jog[j], L = opcoesPerda(p, q); if (!L.length) return;
  if (L.length <= n) return perderCartas(E, j, q, [...L]);
  (E.perdas || (E.perdas = [])).push({ n0: E.n + 1, j, q, n });
  log(E, `🤔 ${p.nome} vai escolher ${{ classe: 'qual classe perde', raca: 'qual raça perde' }[q] || 'qual item perde'}.`);
}
function perderCartas(E, j, q, L) {
  const p = E.jog[j], de = q === 'classe' ? p.classes : q === 'raca' ? p.racas : p.equip;
  L.forEach(k => { tirar(de, k.id); descartar(E, k); }); if (de === p.equip) fez(E, j, 'perdeu', L.length);
  L.forEach(k => log(E, q === 'classe' ? `${p.nome} esqueceu que era ${k.nome}.` : q === 'raca' ? `${p.nome} deixou de ser ${k.nome}.` : `${p.nome} perdeu ${k.nome}.`));
}
function aplicarMal(E, j, mal, ehMaldicao, carta) {
  const p = E.jog[j], marca = q => [q.nivel, q.equip.length, q.mao.length, q.classes.length, q.racas.length, q.sexo, q.galinha, q.espelho, (E.perdas || []).length].join(), np = (E.perdas || []).length;
  const antes = marca(p), nv = p.nivel; if (aplicarMal0(E, j, mal, ehMaldicao) === false) return;
  if (ehMaldicao) fez(E, j, 'mal'); fez(E, j, 'caiu', nv - p.nivel);
  if (carta) (E.perdas || []).slice(np).forEach(x => { x.por = carta.nome; });
  // guarda a carta do efeito que fica no jogador, para mostrar depois
  if (carta) for (const [k, tem] of [['galinha', mal.galinha && p.galinha], ['espelho', mal.espelho && p.espelho], ['penal', mal.sexo && p.penal]]) if (tem) (p.marcas = p.marcas || {})[k] = carta;
  if (marca(p) === antes) log(E, `Não aconteceu nada com ${p.nome}.`);
}
// Dev Maldito: pega a mesa inteira
function devMaldito(E, x) {
  if (daMasm(E, 'blinda')) return log(E, '🍕 Acabou em pizza: a maldição não pegou em ninguém.');
  const devs = E.jog.map((p, i) => i).filter(i => ehDev(E.jog[i]));
  E.jog.forEach((p, i) => { if (!devs.includes(i) && p.nivel > 1) aplicarMal(E, i, { niveis: 1 }, true, x); });
  devs.forEach(i => { const p = E.jog[i], a = p.nivel; subir(E, i, 1, true, true); if (p.nivel > a) log(E, `💻 ${p.nome} é dev do jogo e subiu 1 nível.`); });
  coroar(E, devs);
}
// a maldição mudaria alguma coisa neste jogador?
function malAfeta(p, mal) {
  const eq = p.equip;
  return !!(mal.morte || mal.sexo || (mal.niveis && p.nivel > 1) || (mal.slot && eq.some(i => i.slot === mal.slot)) || (mal.maior && eq.some(i => i.grande)) || (mal.pequeno && eq.some(i => !i.grande))
    || ((mal.melhor || mal.imposto || mal.item) && eq.length) || ((mal.mao || mal.cartas) && p.mao.length) || (mal.classe && p.classes.length) || (mal.raca && p.racas.length) || (mal.galinha && !p.galinha) || (mal.espelho && !p.espelho));
}
function aplicarMal0(E, j, mal, ehMaldicao) {
  const p = E.jog[j];
  if (ehMaldicao) {
    if (daMasm(E, 'blinda')) { log(E, `🍕 Acabou em pizza: a maldição não pegou em ${p.nome}.`); return false; }
    if (malAfeta(p, mal) && temRa(p, 'orc')) {
      const d = d6(); if (d >= 5) { log(E, `👊 ${p.nome} tirou ${d}: a casca grossa de Orc segurou a maldição!`); return false; }
      log(E, `👊 ${p.nome} tirou ${d}: a casca grossa de Orc não segurou.`);
    }
    // a proteção só é gasta se a maldição for mesmo afetar
    const anel = malAfeta(p, mal) && p.mao.find(k => k.ef === 'anel');
    if (anel) { tirar(p.mao, anel.id); descartar(E, anel); log(E, `💫 O ${anel.nome} de ${p.nome} cancelou a maldição!`); return false; }
  }
  if (mal.morte) {
    fez(E, j, 'morreu'); p.mao.forEach(c => descartar(E, c)); p.equip.forEach(c => descartar(E, c)); p.mao = []; p.equip = []; p.galinha = false; if (p.marcas) delete p.marcas.galinha;
    for (let i = 0; i < 2; i++) { p.mao.push(puxar(E, 'porta')); p.mao.push(puxar(E, 'tes')); }
    log(E, `💀 ${p.nome} morreu! Perdeu tudo e recomeça com 4 cartas novas (mantém nível, classe e raça).`); return;
  }
  if (mal.niveis) { const a = p.nivel; p.nivel = Math.max(1, p.nivel - mal.niveis); if (a !== p.nivel) log(E, `${p.nome} perdeu ${a - p.nivel} ${a - p.nivel > 1 ? 'níveis' : 'nível'}.`); }
  if (mal.slot) pedirPerda(E, j, 'slot:' + mal.slot);
  for (const q of ['maior', 'pequeno', 'melhor', 'imposto']) if (mal[q]) pedirPerda(E, j, q);
  if (mal.item && p.equip.length) perderCartas(E, j, 'item', [p.equip[Math.random() * p.equip.length | 0]]);
  if (mal.mao && p.mao.length) { p.mao.forEach(c => descartar(E, c)); log(E, `${p.nome} descartou a mão inteira (${p.mao.length}).`); p.mao = []; }
  if (mal.cartas) { let k = 0; for (let i = 0; i < mal.cartas && p.mao.length; i++, k++) descartar(E, p.mao.splice(Math.random() * p.mao.length | 0, 1)[0]); if (k) log(E, `${p.nome} descartou ${k} ${k > 1 ? 'cartas' : 'carta'} ao acaso.`); }
  if (mal.classe) pedirPerda(E, j, 'classe');
  if (mal.raca) pedirPerda(E, j, 'raca');
  if (mal.sexo) { p.sexo = p.sexo === 'm' ? 'f' : 'm'; p.penal = -5; log(E, `${p.nome} trocou de sexo e terá −5 na próxima luta.`); }
  if (mal.galinha) { p.galinha = true; log(E, `🐓 Uma galinha pousou na cabeça de ${p.nome}: −1 em todas as lutas.`); }
  if (mal.espelho) { p.espelho = true; log(E, `🪞 Na próxima luta de ${p.nome} só conta o nível.`); }
}
// fuga: um monstro por vez, na ordem que quem corre escolher
// combate.fuga = { ordem: quem corre, k: de quem é a vez, feito: monstros já resolvidos por ele, pend: dado que falhou e espera decisão }
const quemCorre = c => c && c.fuga ? c.fuga.ordem[c.fuga.k] : null;
// já terminou de correr e nenhum monstro pegou: saiu da luta
const jaSaiu = (c, j) => { const f = c.fuga, i = f ? f.ordem.indexOf(j) : -1; return i >= 0 && i < f.k && !(f.preso || {})[j]; };
const faltaFugir = c => c.monstros.filter(m => !c.fuga.feito.includes(m.carta.id));
// o dado falhou: cartas de fuga, descarte do Halfling e voo do Feiticeiro que ainda salvam
const capangas = p => p.equip.filter(k => k.slot === 'capanga' && reqOk(p, k));
function saidasFuga(E, j) {
  const c = E.combate, f = c && c.fuga, pd = f && f.pend; if (!pd || quemCorre(c) !== j) return null;
  const p = E.jog[j], m = c.monstros.find(x => x.carta.id === pd.mid); if (!m) return null;
  const falta = 5 - pd.d - bonusFuga(E, j, m), voo = temCl(p, 'feiticeiro') ? Math.min(3 - (c.gasto['voo' + j] || 0), p.mao.length) : 0;
  return { m, falta, cartas: [...p.mao.filter(k => k.ef === 'dado' || k.ef === 'fumaca'), ...capangas(p)], halfling: temRa(p, 'gnomo') && !(c.gnomo || {})[j] && p.mao.length > 0, voo: voo >= falta ? falta : 0 };
}
function comecarFuga(E) {
  const c = E.combate;
  c.fuga = { ordem: participantes(c).slice(), k: 0, feito: [], pend: null };
  c.ofertas = {}; c.contras = {}; c.voto = {}; c.votoAte = 0; c.janela = null;
  poupados(E);
}
// monstro que não persegue quem tem nível baixo
function poupados(E) {
  const c = E.combate, f = c.fuga, p = E.jog[f.ordem[f.k]];
  for (const m of faltaFugir(c)) if (m.carta.poupa && p.nivel <= m.carta.poupa) { log(E, `${m.carta.nome} nem quis perseguir ${p.nome} (nível baixo).`); f.feito.push(m.carta.id); }
}
function livrou(E, m) { const f = E.combate.fuga; f.pend = null; if (!f.feito.includes(m.carta.id)) f.feito.push(m.carta.id); }
function pegou(E, j, m) {
  const c = E.combate; (c.fuga.preso || (c.fuga.preso = {}))[j] = 1; fez(E, j, 'pego');
  log(E, `${m.carta.nome}: ${m.carta.txt}`); aplicarMal(E, j, m.carta.mal, false, m.carta); livrou(E, m);
  // quem morreu não corre de mais ninguém
  if (m.carta.mal.morte) c.fuga.feito = c.monstros.map(x => x.carta.id);
  if (E.modo === 'coop') perderVida(E, m.carta.mal.morte ? 2 : 1, `${m.carta.nome} pegou ${E.jog[j].nome}`);
}
// rola o dado contra um monstro; se falhar e ainda houver saída, espera a decisão de quem corre
function rolarFuga(E, j, m, antes) {
  const c = E.combate, p = E.jog[j], b = bonusFuga(E, j, m), d = (E.dados && E.dados.shift()) || d6(), ok = d + b >= 5; // E.dados: dados combinados da aula
  E.dado = { j, v: d, n: E.n + 1, ok }; if (d === 1) fez(E, j, 'um'); if (ok) fez(E, j, 'fugiu');
  const tx = `${antes || `🎲 ${p.nome} tirou`} ${d}${b ? (b > 0 ? ' +' : ' ') + b : ''} contra ${m.carta.nome}: `;
  if (ok) { log(E, tx + 'escapou!'); return livrou(E, m); }
  c.fuga.pend = { mid: m.carta.id, d };
  const s = saidasFuga(E, j);
  if (s.cartas.length || s.halfling || s.voo) return log(E, tx + 'o dado falhou…');
  log(E, tx + 'não escapou.'); pegou(E, j, m);
}
// passa a vez de correr; quando ninguém mais corre, a luta acaba
function andarFuga(E) {
  const c = E.combate, f = c && c.fuga; if (!f) return;
  if (f.pend && !c.monstros.some(m => m.carta.id === f.pend.mid)) f.pend = null;
  while (!f.pend && !faltaFugir(c).length) {
    f.k++; f.feito = [];
    if (f.k >= f.ordem.length || !c.monstros.length) return fimCombate(E);
    log(E, `🏃 ${E.jog[f.ordem[f.k]].nome} também tenta fugir!`); poupados(E);
  }
}
// item na mão ou equipado
// troca: lista de ids sem repetir (aceita um id só) e os itens dela; null se algum não está com o jogador
const listaIds = x => [...new Set(Array.isArray(x) ? x : x ? [x] : [])];
function itensDe(p, x) { const L = listaIds(x).map(id => [...p.mao, ...p.equip].find(k => k.id === id)); return L.every(Boolean) ? L : null; }
const nomesDe = L => L.map(k => k.nome).join(' + ');
function acharItem(p, id) { return [...p.mao, ...p.equip].find(k => k.id === id && k.tipo === 'item'); }
function tirarItem(p, k) { if (!tirar(p.mao, k.id)) tirar(p.equip, k.id); }
// a carta doada vai para o pior colocado (empate: menos cartas na mão, depois o próximo na mesa)
function alvoCaridade(E, j) {
  const n = E.jog.length, outros = Array.from({ length: n - 1 }, (_, k) => (j + 1 + k) % n).filter(i => E.modo !== 'duplas' || aliados(E, i, j));
  // quem já está no limite da mão não recebe; ninguém pode = descarta
  return outros.filter(i => E.jog[i].mao.length < limiteMao(E.jog[i])).sort((a, b) => colocacao(E, a) - colocacao(E, b) || E.jog[a].mao.length - E.jog[b].mao.length || ((a - j + n) % n) - ((b - j + n) % n))[0];
}
function proximaVez(E) {
  E.vez = (E.vez + 1) % E.jog.length; E.jog[E.vez].vendeu = false; // Halfling: um item em dobro por rodada, volta na vez dele
  E.fase = 'inicio'; E.combate = null;
  if (E.modo === 'coop') {
    E.turnos++;
    const D = dif(E), f = Math.min(D.max || 30, Math.floor(E.turnos * D.ritmo));
    if (f > E.furia) { E.furia = f; log(E, `😈 A Fúria da masmorra subiu para ${f}: todo monstro ganha +${f}.`); }
    if (!E.chefeAberto && somaNiveis(E) >= E.chefeAlvo) { E.chefeAberto = true; E.chefeDesde = E.turnos; log(E, `👑 A turma juntou ${E.chefeAlvo} níveis: a porta do Chefão abriu! Quem está na vez escolhe quando enfrentar ${E.chefe.nome}.`); }
  }
  const mira = miraTime(E), antes = E.mira == null ? null : E.mira; E.mira = mira;
  if (mira !== antes) log(E, mira == null ? '👹 Os monstros se acalmaram: nenhum time está na frente.' : `👹 Os monstros estão com raiva de ${nomesE(E, E.jog.map((_, i) => i).filter(i => E.jog[i].time === mira))}: ${doTime(E, 'a dupla', 'o trio')} está na frente.`);
  log(E, `Vez de ${E.jog[E.vez].nome}.`);
  if (temCesta(E, E.vez)) { const n = darTesouros(E, E.vez, CESTA); if (n) fez(E, E.vez, 'cesta'); if (n) log(E, `🧺 ${E.jog[E.vez].nome} ${E.modo ? 'é do time em último' : 'está em último'} e ganhou uma Cesta Básica: ${n} ${n > 1 ? 'tesouros' : 'tesouro'}.`); }
}
function podeEquipar(p, it) {
  if (it.tipo !== 'item') return 'não é um item';
  if (!it.jeitinho && chifre(p, it)) return 'o chifre do Minotauro não deixa';
  if (!reqOk(p, it)) return 'precisa ser ' + nomeReq(it.req);
  if (it.jeitinho) return '';
  const eq = p.equip.filter(i => !i.jeitinho);
  if (it.slot && it.slot !== 'mao' && eq.some(i => i.slot === it.slot)) return 'já está usando algo ' + SLOT_NA[it.slot];
  if (it.slot === 'mao' && soma(eq, i => i.maos) + it.maos > 2) return 'não tem mãos livres';
  if (it.grande && !temRa(p, 'anao') && eq.some(i => i.grande)) return 'só pode usar 1 item grande';
  return '';
}
const emCombate = (E, j) => !!E.combate && participantes(E.combate).includes(j);
// quem está correndo do monstro não mexe em mais nada: o castigo vale sobre o que tinha
const fugindo = (E, j) => !!E.combate && !!E.combate.fuga && emCombate(E, j);
const valorVenda = (p, it) => Math.floor((it.valor || 0) * (temRa(p, 'gnomo') ? 1.5 : 1));
function totalVenda(p, cartas) { // o Halfling vende o item mais caro pelo dobro, uma vez por rodada
  let t = soma(cartas, k => k.valor || 0);
  if (temRa(p, 'gnomo') && !p.vendeu && cartas.length) t += Math.max(...cartas.map(k => k.valor || 0));
  return t + (cartas.length ? p.feira || 0 : 0);
}
const maxClasses = p => p.super || p.duas ? 2 : 1, maxRacas = p => p.mestico || p.duas ? 2 : 1; // duas = partida curta

// ===== Ações =====
// devolve '' se deu certo, ou o motivo de não poder
// retrato da luta: se mudar, as ofertas de ajuda deixam de valer
const retratoLuta = E => [forcaHerois(E), forcaMonstros(E), tesourosCombate(E), E.combate.monstros.map(m => m.carta.id).join()].join('|');
function aplicar(E, a, agora) {
  const c0 = E.combate, s0 = c0 ? saldo(E) : 0, r0 = c0 ? retratoLuta(E) : '', f0 = {};
  if (c0) Object.keys(c0.ofertas).forEach(k => { f0[k] = forcaJog(E, +k); });
  const r = aplicar0(E, a, agora);
  if (!r && E.combate && E.combate.fuga) andarFuga(E);
  if (!r && c0 && E.combate === c0 && !c0.fuga && !ajudantes(c0).length) {
    const tudo = retratoLuta(E) !== r0, caiu = Object.keys(f0).filter(k => c0.ofertas[k] != null && (tudo || forcaJog(E, +k) !== f0[k]));
    for (const k of caiu) {
      delete c0.ofertas[k]; delete c0.pensou['c' + k]; (c0.expirou || (c0.expirou = {}))[k] = 1;
      for (const q of ['contras', 'escolhe', 'contraEsc', 'contraEm', 'voto']) if (c0[q]) delete c0[q][k];
    }
    if (caiu.length) { const nomes = caiu.map(k => E.jog[k].nome); log(E, `⌛ A luta mudou: ${nomes.length > 1 ? 'as ofertas de ajuda de ' + nomes.slice(0, -1).join(', ') + ' e ' + nomes[nomes.length - 1] + ' expiraram' : 'a oferta de ajuda de ' + nomes[0] + ' expirou'}.`); }
  }
  if (!r && E.trocas && E.trocas.length) E.trocas = E.trocas.filter(t => itensDe(E.jog[t.de], t.dou) && itensDe(E.jog[t.para], t.quero));
  if (E.fim) delete E.perdas;
  // mudou a força de quem luta na última chance: os outros podem reagir de novo
  if (!r && c0 && E.combate === c0 && c0.janela && ['vender', 'abandonar', 'propor', 'aceitarTroca', 'jogar', 'equipar'].includes(a.t) && saldo(E) !== s0) c0.janela = null;
  // a luta piorou: quem disse que não ajudava pode responder de novo
  if (!r && c0 && E.combate === c0 && saldo(E) < s0) { c0.voto = {}; c0.contras = {}; }
  // caridade: se a mão já cabe, passa a vez
  if (!r && !E.fim && E.fase === 'caridade' && E.jog[E.vez].mao.length <= limiteMao(E.jog[E.vez])) proximaVez(E);
  return r;
}
function aplicar0(E, a, agora) {
  if (E.fim) return 'a partida acabou';
  const j = a.j, p = E.jog[j]; if (!p) return 'jogador inválido';
  const c = E.combate, minha = E.vez === j;
  // a jogada pode vir de outro aparelho: lugar de jogador ou de monstro é sempre um número inteiro
  if ([a.alvo, a.de, a.t === 'mostrar' ? a.para : null].some(x => x != null && !(Number.isInteger(x) && x >= 0 && x < 100))) return 'alvo inválido';
  if (E.perdas && E.perdas.length && a.t !== 'perder') return E.perdas[0].j === j ? 'escolha primeiro o que você vai perder' : `esperando ${E.jog[E.perdas[0].j].nome} escolher o que perde`;
  if (E.partilha && a.t !== 'partilhar') return E.partilha.de === j ? 'escolha primeiro os tesouros da ajuda' : 'esperando a divisão dos tesouros';
  if (E.labir && a.t !== 'labirinto') return E.labir.j === j ? 'escolha primeiro se fica com esta porta' : `esperando ${E.jog[E.labir.j].nome} escolher a porta`;
  if (E.ressus && a.t !== 'ressuscitar') return E.ressus.j === j ? 'escolha primeiro o que ressuscitar' : `esperando ${E.jog[E.ressus.j].nome} escolher os tesouros`;
  // na fuga ninguém mais mexe na luta
  if (c && c.maldades > 0 && ['lutar', 'encantar', 'fugir'].includes(a.t)) return 'espere a Masmorra jogar';
  if (c && c.fuga && ['lutar', 'encantar', 'ajuda', 'aceitar', 'recusar', 'contra', 'aceitarContra', 'recusarContra', 'semAjuda', 'furia', 'baforada', 'serenata', 'ilusao', 'expulsar', 'punhalada'].includes(a.t)) return 'a luta já virou fuga';
  const r = fazer(); if (!r) E.n++; return r;
  // monstro escolhido: pelo id quando veio (a posição muda se outro entra ou sai da luta)
  function qualMonstro(padrao) { return a.mid != null ? c.monstros.findIndex(m => m.carta.id === a.mid) : a.alvo == null ? padrao : a.alvo; }
  function descartaDaMao(id) { const x = tirar(p.mao, id); if (x) descartar(E, x); return x; }
  function fazer() {
    switch (a.t) {
      case 'porta': {
        if (!minha || E.fase !== 'inicio') return 'agora não';
        // porta do Chefão: quem está na vez escolhe entre ela e a porta comum (na 2ª fase do Dragão não tem escolha)
        if (a.chefe && !chefeLivre(E)) return 'a porta do Chefão ainda está fechada';
        if (chefeLivre(E) && (a.chefe || E.chefeJa)) {
          const k = E.chefe; E.aberta = { c: k, n: E.n + 1 }; E.chefeJa = false;
          log(E, `🚪 ${p.nome} abriu a porta: ${k.nome} (nível ${k.nivel})!`); log(E, `👑 É o Chefão! A turma inteira entra na luta. ${k.esp}`);
          iniciarCombate(E, j, k, agora); return '';
        }
        // Clérigo: em vez de comprar, traz a carta do topo do descarte
        let paga = null;
        if (a.ress) {
          const topo = E.descPorta[E.descPorta.length - 1];
          if (!temCl(p, 'clerigo')) return 'só o Clérigo ressuscita cartas';
          if (!topo) return 'o descarte de portas está vazio';
          if (a.carta && a.carta !== topo.id) return 'o topo do descarte mudou, escolha de novo';
          paga = tirar(p.mao, a.id); if (!paga) return 'descarte uma carta da mão';
          log(E, `✨ ${p.nome} descartou ${paga.nome} e ressuscitou ${topo.nome} do descarte.`);
        }
        const x = a.ress ? E.descPorta.pop() : puxar(E, 'porta'); if (!x) return 'acabaram as portas';
        if (paga) descartar(E, paga);
        // Minotauro: vê a porta e decide se fica com ela
        if (!a.ress && temRa(p, 'minotauro') && p.mao.length) { E.labir = { j, c: x, n: 1, n0: E.n + 1 }; log(E, `🐂 ${p.nome} espiou atrás da porta: ${x.nome}.`); return ''; }
        return abrirPorta(x, paga);
      }
      case 'labirinto': {
        const X = E.labir; if (!X || X.j !== j) return 'agora não';
        if (!a.id) { delete E.labir; return abrirPorta(X.c, null); }
        const fora = descartaDaMao(a.id); if (!fora) return 'carta não está na mão';
        delete E.labir; E.portas.push(X.c); log(E, `🐂 ${p.nome} descartou ${fora.nome} e deu meia-volta no labirinto: ${X.c.nome} foi para o fundo do baralho.`);
        return abrirPorta(puxar(E, 'porta'), null);
      }
      case 'maldade': {
        if (E.modo !== 'coop' || !c || !(c.maldades > 0) || c.fuga) return 'agora não';
        c.maldades--; maldade(E); return '';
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
        // fora da caridade, no seu turno: doa em vez de jogar fora
        const sobra = E.fase === 'caridade';
        if (!minha || c || !(sobra || ['inicio', 'porta2', 'depois'].includes(E.fase))) return 'só dá para doar no seu turno, fora das lutas';
        const alvo = alvoCaridade(E, j);
        if (!sobra && alvo == null) return 'ninguém tem espaço na mão';
        const x = tirar(p.mao, a.id); if (!x) return 'carta não está na mão';
        if (alvo == null) { descartar(E, x); log(E, `${p.nome} descartou uma carta (ninguém tem espaço na mão).`); }
        else { soltarJeitinho(E, x); E.jog[alvo].mao.push(x); fez(E, j, 'doou'); log(E, `${p.nome} doou uma carta para ${E.jog[alvo].nome}.`); }
        if (sobra && p.mao.length <= limiteMao(p)) proximaVez(E);
        return '';
      }
      case 'partilhar': {
        const P = E.partilha; if (!P || P.de !== j) return 'agora não';
        const ids = listaIds(a.ids);
        if (!ids.every(id => P.cartas.some(k => k.id === id))) return 'tesouro não está na divisão';
        if (P.livre) {
          // para = { id da carta: quem recebe }; sem isso, vai para o primeiro ajudante
          const paras = P.paras || [P.para], destino = id => { const d = (a.para || {})[id]; return d == null ? P.para : d; };
          if (!ids.every(id => paras.includes(destino(id)))) return 'só quem ajudou recebe';
          E.partilha = null; p.mao.push(...P.cartas.filter(k => !ids.includes(k.id)));
          for (const i of paras) {
            const vai = P.cartas.filter(k => ids.includes(k.id) && destino(k.id) === i); if (!vai.length) continue;
            E.jog[i].mao.push(...vai); log(E, `${p.nome} deu ${vai.length} ${vai.length > 1 ? 'tesouros' : 'tesouro'} para ${E.jog[i].nome}.`);
          }
          if (!ids.length) log(E, `${p.nome} ficou com todos os tesouros.`); return '';
        }
        if (ids.length !== P.n) return `escolha ${P.n} ${P.n > 1 ? 'tesouros' : 'tesouro'}`;
        const vai = P.cartas.filter(k => ids.includes(k.id)), fica = P.cartas.filter(k => !ids.includes(k.id));
        const dn = P.dono != null ? P.dono : P.de;
        E.jog[P.para].mao.push(...vai); E.partilha = null;
        log(E, P.de === P.para ? `${p.nome} ficou com ${vai.map(k => k.nome).join(', ')}.` : `${p.nome} deu ${vai.map(k => k.nome).join(', ')} para ${E.jog[P.para].nome}.`);
        dividir(E, dn, fica, P.fila || []); return '';
      }
      // troca de cartas entre jogadores, até no meio da luta: propor, aceitar ou recusar
      case 'propor': {
        const q = E.jog[a.alvo]; if (!q || a.alvo === j) return 'escolha alguém';
        if (fugindo(E, j) || fugindo(E, a.alvo)) return 'a luta já virou fuga';
        const dou = itensDe(p, a.dou), quero = itensDe(q, a.quero);
        if (!dou || !quero) return 'alguma dessas cartas já mudou de lugar';
        if (!dou.length) return 'escolha o que você dá';
        if (!quero.length && !a.presente) return 'escolha o item que você quer';
        if (!quero.length && aliados(E, j, a.alvo)) {
          for (const k of dou) { tirarItem(p, k); soltarJeitinho(E, k); q.mao.push(k); }
          log(E, `🎁 ${p.nome} deu ${nomesDe(dou)} para ${q.nome}.`); return '';
        }
        const T = E.trocas || (E.trocas = []);
        if (T.some(t => t.de === j && t.para === a.alvo)) return 'você já tem uma proposta esperando resposta';
        T.push({ id: 't' + (E.n + 1), de: j, para: a.alvo, dou: dou.map(k => k.id), quero: quero.map(k => k.id) });
        log(E, quero.length ? `🔄 ${p.nome} propôs a ${q.nome}: ${nomesDe(dou)} por ${nomesDe(quero)}.` : `🎁 ${p.nome} quer dar ${nomesDe(dou)} para ${q.nome}.`); return '';
      }
      case 'aceitarTroca': case 'recusarTroca': case 'cancelarTroca': {
        const T = E.trocas || [], t = T.find(x => x.id === a.id);
        if (!t || (a.t === 'cancelarTroca' ? t.de !== j : t.para !== j)) return 'proposta não existe mais';
        E.trocas = T.filter(x => x !== t);
        if (a.t !== 'aceitarTroca') { if (a.t === 'recusarTroca') log(E, `${p.nome} recusou a troca de ${E.jog[t.de].nome}.`); return ''; }
        if (fugindo(E, t.de) || fugindo(E, j)) { E.trocas.push(t); return 'a luta já virou fuga'; }
        const A = E.jog[t.de], dou = itensDe(A, t.dou), quero = itensDe(p, t.quero);
        if (!dou || !quero) return 'os itens já mudaram de lugar';
        for (const [L, de, para] of [[dou, A, p], [quero, p, A]]) for (const k of L) { tirarItem(de, k); soltarJeitinho(E, k); para.mao.push(k); }
        if (quero.length) { fez(E, t.de, 'trocou'); fez(E, j, 'trocou'); }
        log(E, quero.length ? `🔄 ${A.nome} e ${p.nome} trocaram ${nomesDe(dou)} por ${nomesDe(quero)}.` : `🎁 ${A.nome} deu ${nomesDe(dou)} para ${p.nome}.`); return '';
      }
      // mostra uma carta sua para todos ou para uma pessoa (a.para); ela não sai do lugar
      case 'mostrar': {
        const x = [...p.mao, ...p.equip, ...p.classes, ...p.racas].find(k => k.id === a.id); if (!x) return 'essa carta não está com você';
        const para = a.para == null ? null : a.para; if (para != null && (para === j || !E.jog[para])) return 'escolha alguém';
        const u = E.mostra, faz = u ? agora - u.em : -1;
        if (faz >= 0 && faz < (u.j === j ? 10000 : 5000)) return u.j === j ? 'espere um pouco para mostrar outra carta' : 'espere a outra carta sair da tela';
        E.mostra = { n: E.n + 1, j, para, em: agora, c: JSON.parse(JSON.stringify(x)) };
        log(E, para == null ? `👁️ ${p.nome} mostrou a carta ${x.nome} para todos.` : `👁️ ${p.nome} mostrou uma carta só para ${E.jog[para].nome}.`); return '';
      }
      case 'equipar': {
        if (fugindo(E, j)) return 'a luta já virou fuga';
        const x = p.mao.find(k => k.id === a.id); if (!x) return 'carta não está na mão';
        // a.tira: itens vestidos que voltam para a mão para este caber
        const sai = listaIds(a.tira).map(id => p.equip.find(k => k.id === id)); if (sai.some(k => !k)) return 'esse item não está mais equipado';
        const err = podeEquipar({ ...p, equip: p.equip.filter(k => !sai.includes(k)) }, x); if (err) return err;
        // na luta só sai o que ocupa o lugar do novo: ninguém esconde item do castigo
        if (emCombate(E, j) && sai.some(s => !podeEquipar({ ...p, equip: p.equip.filter(k => k === s || !sai.includes(k)) }, x))) return 'na luta só sai o item que ocupa o lugar do novo';
        sai.forEach(k => { tirar(p.equip, k.id); p.mao.push(k); if (k.bonus > x.bonus) k.guardou = j; });
        p.mao.forEach(k => { if (k.slot === x.slot && k.bonus <= x.bonus) delete k.guardou; });
        tirar(p.mao, x.id); delete x.guardou; p.equip.push(x); log(E, `${p.nome} equipou ${x.nome}${sai.length ? ` e guardou ${nomesDe(sai)}` : ''}.`); return '';
      }
      case 'desequipar': {
        if (emCombate(E, j)) return fugindo(E, j) ? 'a luta já virou fuga' : 'na luta não dá para só tirar: troque por outro item';
        const x = p.equip.find(k => k.id === a.id); if (!x) return 'item não está equipado';
        // a.volta: desfazer uma troca, o que tinha saído volta para o corpo
        const eq = p.equip.filter(k => k !== x), volta = listaIds(a.volta).map(id => p.mao.find(k => k.id === id));
        for (const k of volta) { const err = k ? podeEquipar({ ...p, equip: eq }, k) : 'carta não está na mão'; if (err) return err; eq.push(k); }
        volta.forEach(k => { tirar(p.mao, k.id); delete k.guardou; }); p.equip = eq; p.mao.push(x); if (!volta.length || soma(volta, k => k.bonus) < x.bonus) x.guardou = j; return '';
      }
      case 'abandonar': { // largar classe ou raça
        if (fugindo(E, j)) return 'a luta já virou fuga';
        const lista = a.qual === 'raca' ? p.racas : p.classes, x = tirar(lista, a.id); if (!x) return 'não tem';
        descartar(E, x); log(E, `${p.nome} largou ${x.nome}.`);
        return '';
      }
      case 'vender': {
        if (fugindo(E, j)) return 'a luta já virou fuga';
        const cartas = listaIds(a.ids).map(id => p.mao.find(k => k.id === id) || p.equip.find(k => k.id === id));
        if (!cartas.length || cartas.some(k => !k || !(k.valor > 0))) return 'escolha só itens com valor';
        const total = totalVenda(p, cartas), nv = Math.floor(total / 1000);
        if (nv < 1) return 'precisa somar 1000 de ouro';
        const nao = naoSobe(E, j, 'vender não leva ao nível'); if (nao) return nao;
        cartas.forEach(k => { tirar(p.mao, k.id) || tirar(p.equip, k.id); descartar(E, k); });
        if (temRa(p, 'gnomo')) p.vendeu = true;
        const a0 = p.nivel; subir(E, j, nv, false); fez(E, j, 'vendeu', cartas.length); fez(E, j, 'semLuta', p.nivel - a0);
        log(E, `💰 ${p.nome} vendeu ${cartas.length} ${cartas.length > 1 ? 'itens' : 'item'} (${total} de ouro) e subiu ${p.nivel - a0} ${p.nivel - a0 > 1 ? 'níveis' : 'nível'}.`);
        return '';
      }
      case 'jogar': return jogar();
      case 'perder': {
        const P = (E.perdas || [])[0]; if (!P || P.j !== j) return 'agora não';
        const ids = listaIds(a.ids), L = opcoesPerda(p, P.q).filter(k => ids.includes(k.id));
        if (ids.length !== P.n || L.length !== P.n) return `escolha ${P.n} ${P.n > 1 ? 'cartas' : 'carta'}`;
        E.perdas.shift(); perderCartas(E, j, P.q, L);
        // a próxima da fila pode ter ficado sem opção
        while (E.perdas.length) {
          const x = E.perdas[0], op = opcoesPerda(E.jog[x.j], x.q); if (op.length > x.n) break;
          E.perdas.shift(); if (op.length) perderCartas(E, x.j, x.q, [...op]);
        }
        if (c && c.janela) c.janela.ate = Math.max(c.janela.ate, agora + 9000);
        return '';
      }
      // poderes de classe: descartam cartas da mão
      // Draconato: até 2 cartas por luta, +2 cada
      case 'baforada': {
        if (!c || !emCombate(E, j) || !temRa(p, 'draconato')) return 'agora não';
        const k = 'baforada' + j; if ((c.gasto[k] || 0) >= 2) return 'já usou 2 cartas nisso nesta luta';
        if (!descartaDaMao(a.id)) return 'carta não está na mão';
        c.gasto[k] = (c.gasto[k] || 0) + 1; const v = valorBafo(E); c.her += v; efeito('her', `Baforada de ${p.nome}`, v); c.janela = null; log(E, `🐲 ${p.nome} soltou uma baforada de fogo (+${v})!`); return '';
      }
      case 'furia': case 'voo': case 'expulsar': {
        const cl = { furia: 'barbaro', voo: 'feiticeiro', expulsar: 'clerigo' }[a.t];
        if (!c || !emCombate(E, j) || !temCl(p, cl)) return 'agora não';
        if (a.t === 'expulsar' && !c.monstros.some(m => m.carta.mv)) return 'só contra mortos-vivos';
        const k = a.t + j; if ((c.gasto[k] || 0) >= 3) return 'já usou 3 cartas nisso nesta luta';
        if (!descartaDaMao(a.id)) return 'carta não está na mão';
        c.gasto[k] = (c.gasto[k] || 0) + 1;
        if (a.t === 'voo') {
          c.voo[j] = (c.voo[j] || 0) + 1; log(E, `🔮 ${p.nome} prepara um voo (+1 na fuga).`);
          const s = saidasFuga(E, j);
          if (s && s.falta <= 0) { log(E, `🔮 ${p.nome} voou e escapou de ${s.m.carta.nome}!`); fez(E, j, 'fugiu'); livrou(E, s.m); }
        }
        else { const v = a.t === 'furia' ? 1 : 3; c.her += v; efeito('her', a.t === 'furia' ? `Fúria de ${p.nome}` : `Expulsar de ${p.nome}`, v); c.janela = null; log(E, a.t === 'furia' ? `🪓 ${p.nome} entrou em fúria (+1).` : `✨ ${p.nome} expulsa os mortos-vivos (+3).`); }
        return '';
      }
      // Gnomo: um monstro da mão vira ilusão (soma o nível e compra porta), ou até 2 cartas viram cópias dele (+2 cada)
      case 'ilusao': {
        if (!c || c.quem !== j || !temRa(p, 'gnome')) return 'agora não';
        if (c.chefe) return 'o Chefão não cai em ilusão';
        const g = ilusoes(c, j); if (g.length >= 2 || g.some(x => x.n)) return 'já fez sua ilusão nesta luta';
        const k = p.mao.find(x => x.id === a.id); if (!k) return p.mao.length ? 'escolha uma carta da mão' : 'você não tem carta na mão';
        const mon = k.tipo === 'monstro'; if (mon && g.length) return 'já fez uma cópia sua nesta luta';
        const v = mon ? k.nivel : 2; descartaDaMao(k.id); (c.ilusao || (c.ilusao = {}))[j] = [...g, mon ? { id: k.id, n: k.nome } : { id: k.id }];
        c.her += v; efeito('her', mon ? `Ilusão de ${k.nome}` : 'Ilusão', v); c.janela = null;
        if (!mon) { log(E, `🎭 ${p.nome} gastou ${k.nome} e fez uma cópia de si (+2)!`); return ''; }
        log(E, `🎭 ${p.nome} fez uma ilusão de ${k.nome} (+${v})!`);
        const nova = puxar(E, 'porta'); if (nova) { p.mao.push(nova); log(E, `${p.nome} comprou 1 carta de Porta.`); } return '';
      }
      // Bardo: 3+ no dado obriga alguém a ajudar de graça
      case 'serenata': {
        if (!c || c.quem !== j || !temCl(p, 'bardo')) return 'agora não';
        if (E.modo === 'coop' ? !temVaga(E) : ajudantes(c).length) return 'você já tem ajudante nesta luta';
        const q = E.jog[a.alvo]; if (!q || a.alvo === j) return 'escolha um jogador';
        if (emCombate(E, a.alvo)) return `${q.nome} já está na luta`;
        if (!descartaDaMao(a.id)) return 'descarte uma carta da mão';
        const d = d6(), deu = d >= 3; E.dado = { j, v: d, n: E.n + 1, ok: deu };
        if (deu) { entra(a.alvo, 0, false); voto()[a.alvo] = 1; fez(E, j, 'serenata'); }
        log(E, deu ? `🎲 ${p.nome} tirou ${d}: a serenata conquistou ${q.nome}, que vai ajudar de graça!` : `🎲 ${p.nome} tirou ${d}: ${q.nome} não ligou para a serenata.`);
        return '';
      }
      // Clérigo: na divisão com ajudante os tesouros são abertos, e ele pode trazer os do topo do descarte
      case 'ressuscitar': {
        const X = E.ressus; if (!X || X.j !== j) return 'agora não';
        const n = Math.max(0, a.n | 0), ids = listaIds(a.ids).slice(), L = ids.map(id => p.mao.find(k => k.id === id)).filter(Boolean);
        if (n > maxRessus(E)) return 'não dá para trazer tantas';
        if (L.length !== n || new Set(ids).size !== n) return `descarte ${n} ${n === 1 ? 'carta' : 'cartas'} da mão`;
        delete E.ressus; premiar(E, n, L); return '';
      }
      case 'encantar': {
        if (!c || c.quem !== j || !temCl(p, 'feiticeiro')) return 'agora não';
        if (c.chefe) return 'o Chefão não cai nessa';
        if (p.mao.length < 3) return 'precisa de pelo menos 3 cartas na mão';
        const i = c.monstros.length > 1 || a.mid != null ? qualMonstro(-1) : 0, m = c.monstros[i]; if (!m) return a.mid != null ? 'esse monstro já saiu da luta' : 'escolha qual monstro encantar';
        p.mao.forEach(k => descartar(E, k)); p.mao = [];
        const t = c.monstros.length > 1 ? tesMonstro(m) : tesourosCombate(E), fala = n => log(E, `🔮 ${p.nome} encantou ${m.carta.nome} e ficou com ${n} ${n === 1 ? 'tesouro' : 'tesouros'}.`);
        if (c.monstros.length < 2) { fala(Math.max(0, t - soma(filaAjuda(c), x => x.n))); recolher(E, t); fimCombate(E); return ''; }
        // com mais monstros, só este vai embora e a luta continua; o que faltar para pagar o ajudante fica na luta
        c.monstros.splice(i, 1); c.janela = null; descartar(E, m.carta); m.ref.forEach(r => descartar(E, r));
        const g = Math.min(t, Math.max(0, soma(filaAjuda(c), x => x.n) - tesourosCombate(E))); c.guarda = (c.guarda || 0) + g;
        fala(t - g); if (g) log(E, `🤝 ${g} ${g > 1 ? 'tesouros ficam guardados' : 'tesouro fica guardado'} para pagar a ajuda.`);
        darTesouros(E, j, t - g); return '';
      }
      case 'punhalada': {
        if (E.modo === 'coop') {
          if (!c || c.fuga || !temCl(p, 'ladino')) return 'agora não';
          if (c.punhal[j + ':m']) return 'já deu a punhalada nesta luta';
          if (!descartaDaMao(a.id)) return 'carta não está na mão';
          c.punhal[j + ':m'] = 1; c.mon -= 2; efeito('mon', `Punhalada de ${p.nome}`, -2); c.janela = null; log(E, `🗡️ ${p.nome} deu uma punhalada no monstro (−2)!`); return '';
        }
        if (!c || emCombate(E, j) || !temCl(p, 'ladino')) return 'agora não';
        const v = a.alvo == null ? c.quem : a.alvo;
        if (!emCombate(E, v)) return 'só em quem está lutando';
        if (aliados(E, j, v)) return 'não dá para apunhalar o parceiro';
        if (c.punhal[j + ':' + v]) return `já apunhalou ${E.jog[v].nome} nesta luta`;
        if (!descartaDaMao(a.id)) return 'carta não está na mão';
        c.punhal[j + ':' + v] = 1; fez(E, j, 'traiu'); c.her -= 2; efeito('her', `Punhalada de ${p.nome}`, -2); c.janela = null; log(E, `🗡️ ${p.nome} deu uma punhalada nas costas de ${E.jog[v].nome} (−2)!`); return '';
      }
      case 'roubar': {
        if (!temCl(p, 'ladino') || emCombate(E, j)) return 'agora não';
        const alvo = E.jog[a.alvo]; if (!alvo || a.alvo === j) return 'escolha alguém';
        if (aliados(E, j, a.alvo)) return E.modo === 'coop' ? 'no Todos Juntos ninguém rouba os amigos' : 'não dá para roubar o parceiro';
        const it = alvo.equip.find(k => k.id === a.item && !k.grande); if (!it) return 'escolha um item pequeno';
        if (!descartaDaMao(a.id)) return 'descarte uma carta da mão';
        const d = d6();
        if (d >= 4 && c && emCombate(E, a.alvo)) c.janela = null; // mexeu na luta: quem luta pode reagir
        E.dado = { j, v: d, n: E.n + 1, ok: d >= 4 };
        if (d >= 4) { tirar(alvo.equip, it.id); soltarJeitinho(E, it); p.mao.push(it); fez(E, j, 'roubou'); log(E, `🎲 ${p.nome} tirou ${d} e roubou ${it.nome} de ${alvo.nome}!`); }
        else { const caiu = p.nivel > 1; p.nivel = Math.max(1, p.nivel - 1); fez(E, j, 'flagrado'); fez(E, j, 'caiu', +caiu); log(E, `🎲 ${p.nome} tirou ${d} e foi pego roubando ${alvo.nome}${caiu ? ' (perdeu 1 nível)' : ''}.`); }
        return '';
      }
      case 'ajuda': {
        if (!c || emCombate(E, j) || !temVaga(E)) return 'agora não';
        if (emTime(E)) {
          if (!aliados(E, j, c.quem)) return doTime(E, 'nas duplas só o parceiro pode ajudar', 'no Trio só quem é do seu trio pode ajudar');
          entra(j, 0, false); c.acordo[j].livre = true; voto()[j] = 1;
          const b = pctTime(E); log(E, `🤝 ${p.nome} entrou na luta para ajudar ${E.jog[c.quem].nome}.${b ? ` 😤 ${c.naFrente ? doTime(E, 'A dupla', 'O trio') + ' está na mira: ' : ''}${c.monstros.length > 1 ? (c.naFrente ? 'os' : 'Os') + ' monstros ficam' : (c.naFrente ? 'o' : 'O') + ' monstro fica'} com +${b}%.` : ''}`); return '';
        }
        const pediu = temRa(p, 'draconato') ? precoDragao(E) : Math.max(0, Math.min(10, a.pede | 0));
        c.ofertas[j] = joelho(j) ? 0 : pediu;
        // pediu tesouro e a joelheira zerou: o registro só conta depois que a ajuda for aceita
        (c.carisma || (c.carisma = {}))[j] = pediu > 0 && !c.ofertas[j];
        (c.escolhe || (c.escolhe = {}))[j] = !!(a.escolhe && c.ofertas[j]);
        delete contras()[j]; delete (c.contraEsc || {})[j]; delete (c.expirou || {})[j]; voto()[j] = 1; negociando(j);
        log(E, `🤝 ${p.nome} ofereceu ajuda${c.ofertas[j] ? ` em troca de ${c.ofertas[j]} ${c.ofertas[j] > 1 ? 'tesouros' : 'tesouro'}${c.escolhe[j] ? ', escolhendo primeiro' : ''}` : c.carisma[j] ? '' : ' de graça'}.`); return '';
      }
      case 'aceitar': {
        if (!c || c.quem !== j || ajudantes(c).length || c.ofertas[a.de] == null) return 'agora não';
        if (!vence(E) && faltaVotar(E).length) return 'espere todos responderem';
        if (!cabe(c.ofertas[a.de])) return 'os tesouros não dão para pagar mais essa ajuda';
        entra(a.de, c.ofertas[a.de], !!(c.escolhe || {})[a.de]);
        log(E, `${p.nome} aceitou a ajuda de ${E.jog[a.de].nome}.`);
        if ((c.carisma || {})[a.de]) log(E, `🦵 ${E.jog[a.de].nome} caiu no carisma de ${p.nome} e ofereceu ajuda de graça sem perceber!`);
        return '';
      }
      case 'semAjuda': {
        if (!c || emCombate(E, j) || !temVaga(E)) return 'agora não';
        voto()[j] = 1; delete c.ofertas[j]; delete contras()[j]; delete (c.expirou || {})[j]; fez(E, j, 'recusou');
        log(E, `${p.nome} não vai ajudar.`); return '';
      }
      case 'recusar': {
        if (!c || c.quem !== j || c.ofertas[a.de] == null) return 'agora não';
        delete c.ofertas[a.de]; delete contras()[a.de]; log(E, `${p.nome} dispensou a ajuda de ${E.jog[a.de].nome}.`); return '';
      }
      // contraoferta: quem luta propõe outro preço a quem ofereceu ajuda
      case 'contra': {
        if (!c || c.quem !== j || ajudantes(c).length || c.ofertas[a.de] == null) return 'agora não';
        if (!vence(E) && faltaVotar(E).length) return 'espere todos responderem';
        if (temRa(E.jog[a.de], 'draconato')) return 'o Draconato não negocia o preço';
        (c.contraEm || (c.contraEm = {}))[a.de] = agora; negociando(a.de);
        const v = joelho(a.de) ? 0 : Math.max(0, Math.min(10, a.pede | 0));
        contras()[a.de] = v;
        // quem luta pode exigir escolher primeiro os tesouros
        const euEsc = !!(a.euEscolho && (c.escolhe || {})[a.de] && v); (c.contraEsc || (c.contraEsc = {}))[a.de] = euEsc;
        log(E, `🤝 ${p.nome} propôs a ${E.jog[a.de].nome}: ajuda por ${v ? `${v} ${v > 1 ? 'tesouros' : 'tesouro'}` : 'nada'}${euEsc ? `, com ${p.nome} escolhendo primeiro` : ''}.`); return '';
      }
      case 'aceitarContra': {
        if (!c || emCombate(E, j) || ajudantes(c).length || contras()[j] == null) return 'agora não';
        if (!cabe(c.contras[j])) return 'os tesouros não dão para pagar mais essa ajuda';
        entra(j, c.contras[j], !!(c.escolhe || {})[j] && !(c.contraEsc || {})[j]);
        log(E, `${p.nome} topou a proposta e vai ajudar ${E.jog[c.quem].nome}.`); return '';
      }
      case 'recusarContra': {
        if (!c || contras()[j] == null) return 'agora não';
        delete c.contras[j]; log(E, `${p.nome} recusou a proposta de ${E.jog[c.quem].nome}.`); return '';
      }
      case 'lutar': {
        if (!c || c.quem !== j || c.janela) return 'agora não';
        if (!vence(E)) return 'você ainda está perdendo';
        c.janela = { ate: agora + 9000, ok: {} };
        log(E, `${p.nome} vai atacar! Última chance para os outros mexerem na luta.`); return '';
      }
      case 'ok': { if (!c || !c.janela || emCombate(E, j)) return 'agora não'; c.janela.ok[j] = 1; return ''; }
      // fugir de um monstro (mid); o primeiro pedido de quem luta começa a fuga de todos
      case 'fugir': {
        if (!c || c.janela) return 'agora não';
        if (c.chefe) {
          if (c.quem !== j) return 'só quem abriu a porta decide recuar';
          const k = c.monstros[0].carta; log(E, `🏳️ ${p.nome} mandou recuar: ${k.nome} continua lá.`);
          fimCombate(E); E.chefeEm = E.turnos + E.jog.length; perderVida(E, 2, `A turma recuou de ${k.nome}`); return '';
        }
        const comecou = !c.fuga;
        if (comecou) { if (c.quem !== j) return 'agora não'; log(E, `🏃 ${p.nome} tenta fugir!`); comecarFuga(E); andarFuga(E); if (!E.combate || quemCorre(c) !== j) return ''; }
        else if (quemCorre(c) !== j) return 'espere a sua vez de correr';
        if (c.fuga.pend) return 'decida primeiro o que fazer com o dado que falhou';
        const resta = faltaFugir(c), m = a.mid == null ? resta[0] : resta.find(x => x.carta.id === a.mid);
        // toque repetido: esse monstro já foi resolvido e o dado não vai para outro
        if (!m) return comecou ? '' : 'você já se livrou desse monstro';
        if (m.carta.poupa && p.nivel <= m.carta.poupa) { log(E, `${m.carta.nome} nem quis perseguir ${p.nome} (nível baixo).`); livrou(E, m); }
        else rolarFuga(E, j, m);
        return '';
      }
      // o dado falhou: usa uma carta de fuga ou o descarte do Halfling
      case 'fugaUsa': {
        const s = c && saidasFuga(E, j); if (!s) return 'agora não';
        const x = p.mao.find(k => k.id === a.id) || (!a.halfling && capangas(p).find(k => k.id === a.id)), m = s.m; if (!x) return 'carta não está na mão';
        if (a.halfling) {
          if (!s.halfling) return 'o Halfling só rola de novo uma vez por luta';
          usarNaFuga(); (c.gnomo && typeof c.gnomo === 'object' ? c.gnomo : (c.gnomo = {}))[j] = 1; c.fuga.pend = null;
          rolarFuga(E, j, m, `🎲 ${p.nome} descartou ${x.nome} (Halfling), rolou de novo e tirou`);
        } else if (x.ef === 'dado') {
          usarNaFuga(); E.dado = { j, v: 6, n: E.n + 1, ok: true };
          log(E, `🎲 ${p.nome} usou ${x.nome}: virou 6 contra ${m.carta.nome}: escapou!`); fez(E, j, 'fugiu'); livrou(E, m);
        } else if (x.ef === 'fumaca') { usarNaFuga(); log(E, `💨 ${p.nome} usou ${x.nome} e escapou de ${m.carta.nome}!`); fez(E, j, 'fugiu'); livrou(E, m); }
        else if (x.slot === 'capanga' && p.equip.includes(x)) { tirar(p.equip, x.id); descartar(E, x); log(E, `🫡 ${p.nome} deixou ${x.nome} no lugar e escapou de ${m.carta.nome}!`); fez(E, j, 'fugiu'); livrou(E, m); }
        else return 'essa carta não ajuda na fuga';
        return '';
        function usarNaFuga() { tirar(p.mao, x.id); descartar(E, x); }
      }
      case 'fugaAceita': {
        const s = c && saidasFuga(E, j); if (!s) return 'agora não';
        log(E, `😵 ${p.nome} não escapou de ${s.m.carta.nome}.`); pegou(E, j, s.m); return '';
      }
    }
    return 'ação desconhecida';
  }
  function joelho(i) { return E.jog[c.quem].equip.some(k => k.joelheira) && !temCl(E.jog[i], 'clerigo'); }
  function abrirPorta(x, paga) {
    E.aberta = { c: x, n: E.n + 1 };
    if (x.tipo === 'monstro') { log(E, `🚪 ${p.nome} abriu a porta: ${x.nome} (nível ${x.nivel})!`); iniciarCombate(E, j, x, agora); }
    else if (x.tipo === 'maldicao') { log(E, `🚪 ${p.nome} abriu a porta e caiu numa maldição: ${x.nome}.`);
      if (x.mal.dev) devMaldito(E, x); else aplicarMal(E, j, x.mal, true, x);
      // ressuscitada, vai para o fundo do descarte, como o Milagre
      if (paga && x.mal.dev && E.descPorta.length) E.descPorta.unshift(x); else descartar(E, x);
      E.fase = E.fim ? 'fim' : 'porta2'; }
    else if (x.tipo === 'masmorra') { log(E, `🚪 ${p.nome} abriu a porta e saiu em outro lugar: ${x.nome}.`); trocarMasm(E, x); E.fase = 'porta2'; }
    else if (x.ef === 'milagre') { log(E, `🚪 ${p.nome} abriu a porta: ${x.nome}!`); milagre(); // ressuscitado, o Milagre vai para o fundo: no topo ele seria usado sem fim
      if (!paga) descartar(E, x); else if (E.descPorta.length) E.descPorta.unshift(x); else E.portas.push(x);
      E.fase = E.fim ? 'fim' : 'porta2'; }
    else { log(E, `🚪 ${p.nome} abriu a porta e achou ${x.nome}.`); p.mao.push(x); E.fase = 'porta2'; }
    return '';
  }
  function contras() { return c.contras || (c.contras = {}); }
  // quem ajuda entra na luta com o que foi combinado
  function entra(i, pede, escolhe) {
    ajudantes(c).push(i); (c.acordo || (c.acordo = {}))[i] = { pede, escolhe };
    c.ofertas = {}; c.contras = {};
    // na última chance o relógio continua, com um mínimo para reagir
    if (c.janela) c.janela.ate = Math.max(c.janela.ate, agora + 10000);
  }
  // oferta feita na última chance: a luta espera a resposta (até o tempo acabar)
  function negociando(i) { if (c.janela) (c.janela.neg || (c.janela.neg = {}))[i] = 1; }
  // o que já foi prometido mais isso cabe nos tesouros da luta
  function cabe(n) { return !n || soma(ajudantes(c), i => (c.acordo[i] || {}).pede || 0) + n <= tesourosCombate(E); }
  function voto() { return c.voto || (c.voto = {}); }
  function efeito(lado, rotulo, valor) { (c.ef || (c.ef = [])).push({ lado, rotulo, valor }); }
  function milagre() {
    const cls = E.jog.map((q, i) => i).filter(i => temCl(E.jog[i], 'clerigo'));
    cls.forEach(i => { log(E, `🙏 ${E.jog[i].nome} (Clérigo) subiu 1 nível.`); subir(E, i, 1, true, true); });
    coroar(E, cls);
  }
  function jogar() {
    const x = p.mao.find(k => k.id === a.id); if (!x) return 'carta não está na mão';
    const usar = () => tirar(p.mao, x.id);
    const meteu = () => { c.usados.push(x); c.janela = null; };
    switch (x.tipo) {
      case 'classe': case 'raca': {
        if (fugindo(E, j)) return 'a luta já virou fuga';
        const lista = x.tipo === 'classe' ? p.classes : p.racas, max = x.tipo === 'classe' ? maxClasses(p) : maxRacas(p);
        if (lista.some(k => (k.cl || k.ra) === (x.cl || x.ra))) return 'você já é ' + x.nome;
        if (lista.length >= max) {
          const sai = lista.length > 1 ? lista.find(k => k.id === a.troca) : lista[0]; if (!sai) return 'escolha qual carta sai';
          tirar(lista, sai.id); descartar(E, sai);
        }
        usar(); fez(E, j, 'mudou');
        lista.push(x); log(E, `${p.nome} agora é ${lista.map(k => k.nome).join(' e ')}.`); return '';
      }
      case 'masmorra': {
        if (!minha || c || !['inicio', 'porta2', 'depois'].includes(E.fase)) return 'só no seu turno, fora de combate';
        usar(); trocarMasm(E, x); log(E, `🗺️ ${p.nome} levou todo mundo para ${x.nome}!`); return '';
      }
      case 'especial': {
        if (x.ef === 'super' || x.ef === 'mestico') {
          if (fugindo(E, j)) return 'a luta já virou fuga';
          const k = x.ef === 'super' ? 'super' : 'mestico';
          if (p[k]) return 'você já tem essa carta';
          usar(); p[k] = x; log(E, `${x.e} ${p.nome} jogou ${x.nome}: agora pode ter duas ${x.ef === 'super' ? 'classes' : 'raças'}.`); return '';
        }
        if (x.ef === 'milagre') { usar(); log(E, `${p.nome} jogou ${x.nome}.`); milagre(); descartar(E, x); return ''; }
        if (x.ef === 'jeitinho') {
          const it = acharItem(p, a.item); if (!it) return 'escolha um item seu';
          if (it.jeitinho) return 'esse item já tem um Jeitinho';
          if (fugindo(E, j) && p.mao.includes(it)) return 'a luta já virou fuga';
          usar(); it.jeitinho = x;
          const novo = !!tirar(p.mao, it.id); if (novo) p.equip.push(it);
          log(E, `🤞 ${p.nome} deu um jeitinho e ${novo ? 'equipou' : 'liberou'} ${it.nome}.`);
          if (c && emCombate(E, j)) c.janela = null; // mexeu na luta: os outros podem reagir
          return '';
        }
        return 'não dá';
      }
      case 'nivel': {
        const nao = naoSobe(E, j, 'não serve para chegar ao'); if (nao) return nao;
        usar(); descartar(E, x); subir(E, j, 1, false); fez(E, j, 'semLuta'); log(E, `${x.e} ${p.nome} usou ${x.nome} e subiu para o nível ${p.nivel}.`); return '';
      }
      case 'maldicao': {
        if (x.mal.dev) { usar(); log(E, `${x.e} ${p.nome} jogou ${x.nome} na mesa toda!`); fez(E, j, 'traiu'); const bravo = provoca(E, j) && !ehDev(E.jog[c.quem]); devMaldito(E, x); descartar(E, x); if (c) c.janela = null; if (bravo) verVermelho(E, c); return ''; }
        const alvo = E.jog[a.alvo]; if (!alvo) return 'escolha alguém';
        if (aliados(E, j, a.alvo)) return 'não dá para amaldiçoar quem é do seu time';
        const bravo = c && a.alvo === c.quem && provoca(E, j);
        usar(); log(E, `${x.e} ${p.nome} jogou ${x.nome} em ${alvo.nome}!`); if (a.alvo !== j) fez(E, j, 'traiu'); aplicarMal(E, a.alvo, x.mal, true, x); descartar(E, x); if (bravo) verVermelho(E, c);
        if (c && emCombate(E, a.alvo)) c.janela = null; // mexeu na luta: quem luta pode reagir
        return '';
      }
      case 'monstro': {
        if (!minha || E.fase !== 'porta2') return 'monstro só se joga para procurar encrenca (depois de abrir a porta) ou com Monstro Errante';
        usar(); log(E, `${p.nome} foi procurar encrenca com ${x.nome} (nível ${x.nivel})!`); iniciarCombate(E, j, x, agora); return '';
      }
      case 'errante': {
        if (!c) return 'só em combate';
        if (c.fuga) return 'a luta já virou fuga';
        const m = p.mao.find(k => k.id === a.id2 && k.tipo === 'monstro'); if (!m) return 'escolha um monstro da mão';
        usar(); tirar(p.mao, m.id); meteu(); c.monstros.push({ carta: m, ref: [] }); sacaneou(E, j);
        log(E, `🚪 ${p.nome} soltou um monstro errante: ${m.nome} entrou na luta!`); if (provoca(E, j)) verVermelho(E, c); return '';
      }
      case 'reforco': {
        if (!c) return 'só em combate';
        if (c.fuga) return 'a luta já virou fuga';
        const m = c.monstros[qualMonstro(0)]; if (!m) return a.mid != null ? 'esse monstro já saiu da luta' : 'escolha um monstro';
        // Casal: entra outro monstro igual, com os mesmos reforços
        if (x.dobra) {
          usar(); meteu(); sacaneou(E, j); const copia = k => ({ ...k, id: k.id + '~' + x.id, copia: true });
          c.monstros.splice(c.monstros.indexOf(m) + 1, 0, { carta: copia(m.carta), ref: m.ref.map(copia) });
          log(E, `${x.e} ${p.nome} jogou ${x.nome} em ${m.carta.nome}: chegou outro igual!`); if (provoca(E, j)) verVermelho(E, c); return '';
        }
        usar(); m.ref.push(x); c.janela = null; if (x.bonus > 0) sacaneou(E, j); log(E, `${x.e} ${p.nome} jogou ${x.nome} em ${m.carta.nome}.`); if (x.bonus > 0 && provoca(E, j)) verVermelho(E, c); return '';
      }
      case 'uso': {
        if (x.ef === 'anel') return 'essa carta age sozinha quando precisar';
        if (x.ef === 'dado' || x.ef === 'fumaca') return 'guarde na mão: ela serve na fuga, quando o dado falhar';
        if (x.ef === 'bau') { usar(); descartar(E, x); const n = darTesouros(E, j, 3); log(E, `🧰 ${p.nome} abriu um ${x.nome} e pegou ${n} tesouros.`); return ''; }
        if (x.ef === 'roubaNivel') {
          const alvo = E.jog[a.alvo]; if (!alvo || a.alvo === j) return 'escolha alguém';
          if (E.modo === 'duplas' && aliados(E, j, a.alvo)) return 'não dá para tirar nível do parceiro';
          const nao = naoSobe(E, j, 'não serve para chegar ao'); if (nao) return nao;
          if (alvo.nivel <= 1) return 'ninguém tem nível para emprestar';
          usar(); descartar(E, x); alvo.nivel = Math.max(1, alvo.nivel - 1); subir(E, j, 1, false); fez(E, j, 'roubou'); fez(E, a.alvo, 'caiu'); fez(E, j, 'semLuta');
          if (c && emCombate(E, a.alvo)) c.janela = null;
          log(E, `🫴 ${p.nome} pegou emprestado um nível de ${alvo.nome}.`); if (c && a.alvo === c.quem && provoca(E, j)) verVermelho(E, c); return '';
        }
        if (!c) return 'só em combate';
        if (c.fuga && !['amizade', 'lampada', 'polimorfo'].includes(x.ef)) return 'a luta já virou fuga';
        if (c.chefe && ['amizade', 'lampada', 'polimorfo'].includes(x.ef)) return 'o Chefão não cai nessa';
        if (x.ef === 'duplicador') { if (!emCombate(E, j)) return 'só quem está lutando'; if (c.dobro[j]) return 'já dobrou'; usar(); meteu(); c.dobro[j] = 1; log(E, `👯 ${p.nome} se clonou: força em dobro!`); return ''; }
        if (x.ef === 'amizade') { usar(); c.usados.push(x); log(E, `🍵 ${p.nome} serviu ${x.nome}: os monstros foram embora felizes.`); fimCombate(E); return ''; }
        if (x.ef === 'lampada' || x.ef === 'polimorfo') {
          const i = qualMonstro(0), m = c.monstros[i]; if (!m) return a.mid != null ? 'esse monstro já saiu da luta' : 'escolha um monstro';
          usar(); c.usados.push(x); c.monstros.splice(i, 1); c.janela = null; descartar(E, m.carta); m.ref.forEach(r => descartar(E, r));
          log(E, x.ef === 'lampada' ? `🪔 ${p.nome} usou ${x.nome}: o gênio sumiu com ${m.carta.nome}.` : `🦆 ${p.nome} usou ${x.nome}: ${m.carta.nome} virou ${/Sapo/.test(x.nome) ? 'sapo' : 'pato'} e foi embora.`);
          if (!c.monstros.length) {
            const q = c.quem;
            if (x.ef === 'lampada') { const t = tesMonstro(m) + (c.guarda || 0), n = Math.max(0, t - soma(filaAjuda(c), k => k.n)); log(E, `${E.jog[q].nome} ficou com ${n} ${n === 1 ? 'tesouro' : 'tesouros'}.`); recolher(E, t); }
            fimCombate(E);
          }
          return '';
        }
        usar(); meteu();
        efeito(a.lado === 'mon' ? 'mon' : 'her', x.nome, x.bonus);
        if (a.lado === 'mon') { c.mon += x.bonus; sacaneou(E, j); log(E, `${x.e} ${p.nome} usou ${x.nome} a favor do monstro (+${x.bonus}).`); if (provoca(E, j)) verVermelho(E, c); }
        else { c.her += x.bonus; log(E, `${x.e} ${p.nome} usou ${x.nome} a favor dos heróis (+${x.bonus}).`); }
        return '';
      }
      case 'item': return 'para usar, equipe o item';
    }
    return 'não dá para jogar essa carta agora';
  }
}

// quem não tem carta para mexer na luta não precisa confirmar
// quem está de fora e ainda não disse se ajuda ou não
function faltaVotar(E) {
  const c = E.combate; if (!c || c.fuga || !temVaga(E)) return [];
  const v = c.voto || {};
  return E.jog.map((p, i) => i).filter(i => !emCombate(E, i) && !v[i] && c.ofertas[i] == null && (!emTime(E) || aliados(E, i, c.quem)));
}
function alvosPunhal(E, j) { const c = E.combate; return c && E.modo !== 'coop' ? participantes(c).filter(v => !c.punhal[j + ':' + v] && !aliados(E, j, v)) : []; }
function podeInterferir(E, j) {
  const p = E.jog[j], c = E.combate; if (!c || emCombate(E, j)) return false;
  // aliado não atrapalha: a luta não espera por ele
  if (aliados(E, j, c.quem)) return false;
  if (temCl(p, 'ladino') && p.mao.length && alvosPunhal(E, j).length) return true;
  // ladrão rouba item de quem luta; nível emprestado de quem luta
  if (temCl(p, 'ladino') && p.mao.length && participantes(c).some(i => E.jog[i].equip.some(k => !k.grande && k.bonus))) return true;
  if (p.nivel < meta(E) - 1 && p.mao.some(k => k.ef === 'roubaNivel') && participantes(c).some(i => E.jog[i].nivel > 1)) return true;
  return p.mao.some(k => k.tipo === 'reforco' || k.tipo === 'maldicao' || (k.tipo === 'uso' && !['anel', 'dado', 'bau', 'roubaNivel', 'fumaca', 'duplicador'].includes(k.ef)) || (k.tipo === 'errante' && p.mao.some(x => x.tipo === 'monstro')));
}
// passagem do tempo: fecha a última chance do combate
function tique(E, agora) {
  const c = E.combate; if (E.fim || !c || !c.janela || E.ressus || (E.perdas && E.perdas.length)) return false;
  const outros = E.jog.map((q, i) => i).filter(i => !emCombate(E, i));
  const espera = Object.keys(c.janela.neg || {}).some(i => c.ofertas[i] != null);
  if (agora < c.janela.ate && (espera || !outros.every(i => c.janela.ok[i] || !podeInterferir(E, i)))) return false;
  if (vence(E)) vitoria(E); else { c.janela = null; log(E, 'A luta virou! Os monstros estão mais fortes agora.'); }
  E.n++; return true;
}

// ===== Bots =====
// o adversário de nível mais alto (nos times, aliado não conta)
const lider = (E, exceto) => (exceto >= 0 ? inimigos(E, exceto) : E.jog.map((q, i) => i)).sort((a, b) => E.jog[b].nivel - E.jog[a].nivel)[0];
const VALOR_EF = { anel: 9, dado: 8, lampada: 10, polimorfo: 9, amizade: 8, fumaca: 7, duplicador: 9, bau: 13, roubaNivel: 11 };
// quanto o bot quer guardar a carta (menor = lixo)
function valorCarta(p, k) {
  switch (k.tipo) {
    case 'item': return reqOk(p, k) ? 4 + k.bonus + k.fugaB : 2 + k.valor / 400;
    case 'uso': return k.ef ? VALOR_EF[k.ef] || 5 : 5 + k.bonus;
    case 'nivel': return 12;
    case 'classe': return temCl(p, k.cl) ? 0 : p.classes.length < maxClasses(p) ? 8 : 2;
    case 'raca': return temRa(p, k.ra) ? 0 : p.racas.length < maxRacas(p) ? 8 : 2;
    case 'especial': return k.ef === 'milagre' ? (temCl(p, 'clerigo') ? 9 : 1) : 5;
    case 'maldicao': case 'errante': return 4;
    case 'reforco': return k.bonus > 0 || k.dobra ? 4 : 2;
    case 'monstro': return 3;
    case 'masmorra': return 3;
  }
  return 1;
}
// personalidade dos bots: só muda o que eles preferem fazer
const PERSO = { Brutus: 'valentao', 'Dona Zica': 'ganancioso', Tobias: 'covarde', 'Maga Lu': 'esperto', 'Seu Juca': 'bondoso', Pipoca: 'traidor' };
const personalidade = p => (p.bot && !p.uid && PERSO[p.nome.replace(/ 🤖$/, '')]) || 'esperto';
// o que vale ouro ainda pode virar nível: sai por último
const guarda = (p, k) => valorCarta(p, k) + (p.nivel < 9 ? (k.valor || 0) / 250 : 0);
const lixoDe = (p, fora) => p.mao.filter(k => !fora || !fora.includes(k)).sort((a, b) => guarda(p, a) - guarda(p, b))[0];
// carta demais na mão: doa o que menos falta faz e menos ajuda o inimigo (ao parceiro, o que mais serve para ele)
function doacaoBot(E, j) {
  const p = E.jog[j], i = alvoCaridade(E, j), q = i == null ? null : E.jog[i], s = !q ? 0 : aliados(E, i, j) ? -.7 : .7;
  const v = k => guarda(p, k) + (q ? s * valorCarta(q, k) : 0); return [...p.mao].sort((a, b) => v(a) - v(b))[0];
}
// melhor venda do bot: cada nível vale 12 (mais com a mão cheia) e cada carta custa o que faz de falta; null = não compensa
function vendaBot(E, j) {
  const p = E.jog[j], max = teto(E, j, false) - p.nivel, aperto = E.fase === 'depois' && p.mao.length > limiteMao(p); if (max < 1 || naoSobe(E, j, '')) return null;
  const custo = k => p.equip.includes(k) ? (reqOk(p, k) ? 2 + 3 * utilItem(k) : 1) : k.tipo === 'item' ? 1 + utilItem(k) * .3 : (k.ef ? VALOR_EF[k.ef] || 5 : 4 + k.bonus) * (aperto ? .5 : 1);
  // no Todos Juntos, equipamento e poção valem mais contra o Chefão do que um nível
  const serve = k => E.modo !== 'coop' || k.tipo === 'item' && !p.equip.includes(k) || p.equip.includes(k) && !reqOk(p, k) || aperto && k.tipo === 'uso' && !k.ef;
  const L = [...p.mao, ...p.equip].filter(k => serve(k) && k.valor > 0 && !k.jeitinho && (k.tipo === 'item' || k.tipo === 'uso')).map(k => ({ k, c: custo(k) })).sort((a, b) => a.c / a.k.valor - b.c / b.k.valor).slice(0, 11);
  if (totalVenda(p, L.map(x => x.k)) < 1000) return null;
  let melhor = null, nota = 0;
  for (let m = 1; m < 1 << L.length; m++) {
    const S = L.filter((x, i) => m >> i & 1), nv = Math.min(max, Math.floor(totalVenda(p, S.map(x => x.k)) / 1000)); if (!nv) continue;
    const n = (aperto ? 15 : 12) * nv - soma(S, x => x.c); if (n > nota) { nota = n; melhor = S; }
  }
  return melhor && { t: 'vender', j, ids: melhor.map(x => x.k.id) };
}
// venda no meio da luta: os níveis que faltam para o bot vencer, sem tirar nada do corpo (null = não dá)
function vendaNaLuta(E, j, falta) {
  const p = E.jog[j]; if (naoSobe(E, j, '') || falta > teto(E, j, false) - p.nivel) return null;
  const L = p.mao.filter(k => k.valor > 0 && !k.jeitinho && (k.tipo === 'item' || k.tipo === 'uso' && !k.ef)).sort((a, b) => valorCarta(p, a) / a.valor - valorCarta(p, b) / b.valor), S = [];
  for (const k of L) { S.push(k); if (totalVenda(p, S) >= falta * 1000) return { t: 'vender', j, ids: S.map(x => x.id) }; }
  return null;
}
// classe ou raça da mão que faz o bot virar a luta
function trocaNaLuta(E, j) {
  const p = E.jog[j];
  for (const k of p.mao.filter(k => k.tipo === 'classe' ? !temCl(p, k.cl) : k.tipo === 'raca' && !temRa(p, k.ra))) {
    const q = k.tipo === 'classe' ? 'classes' : 'racas', L = p[q], cheio = L.length >= (q === 'classes' ? maxClasses(p) : maxRacas(p));
    for (const sai of cheio ? L : [null]) {
      p[q] = [...L.filter(x => x !== sai), k]; const s = saldo(E); p[q] = L;
      if (s > 0) return { t: 'jogar', j, id: k.id, ...(sai ? { troca: sai.id } : {}) };
    }
  }
  return null;
}
// item da mão que mais ajuda o bot na luta: se não der para vencer, só veste o que não piora a fuga
function equipaNaLuta(E, j) {
  const p = E.jog[j], eq = p.equip; let melhor = null, nota = saldo(E);
  for (const k of p.mao.filter(k => k.tipo === 'item' && reqOk(p, k))) for (const sai of podeEquipar(p, k) ? trocasPara(p, k) : [[]]) {
    p.equip = [...eq.filter(i => !sai.includes(i)), k]; const s = saldo(E); p.equip = eq;
    if (s <= nota || s <= 0 && soma(sai, i => i.fugaB) > k.fugaB) continue;
    nota = s; melhor = { t: 'equipar', j, id: k.id, ...(sai.length ? { tira: sai.map(i => i.id) } : {}) };
  }
  return melhor;
}
// saldo > 0: os heróis vencem agora
function saldo(E) { const c = E.combate; return forcaHerois(E) - forcaMonstros(E) + (participantes(c).some(j => temCl(E.jog[j], 'barbaro')) ? 1 : 0); }
function comAjudante(E, j, f) { const L = ajudantes(E.combate); L.push(j); try { return f(); } finally { L.pop(); } }
const nvCombate = c => soma(c.monstros, m => m.carta.nv);
// i está perto de vencer (do ponto de vista de eu)
function ameaca(E, i, eu) {
  if (i === eu || E.modo === 'coop' || aliados(E, i, eu)) return false;
  if (E.modo === 'duplas') { const t = somaTime(E, i); return t >= E.alvo - 3 || (t >= 4 * (E.tam || 2) && t >= somaTime(E, eu) + 2 * (E.tam || 2)); }
  const q = E.jog[i];
  return q.nivel >= meta(E) - (meta(E) > 8 ? 2 : 1) || (i === lider(E, -1) && q.nivel >= 4 && q.nivel >= E.jog[eu].nivel + 2);
}
// ganhar esta luta dá a vitória a alguém
function lutaDecisiva(E) {
  const c = E.combate, mt = meta(E);
  if (E.modo === 'coop') return !!c.chefe;
  if (E.modo === 'duplas') return somaTime(E, c.quem) + nvCombate(c) + soma(ajudantes(c), i => temRa(E.jog[i], 'elfo') ? c.monstros.length : 0) >= E.alvo;
  if (E.jog[c.quem].nivel + nvCombate(c) >= mt) return true;
  return ajudantes(c).some(i => temRa(E.jog[i], 'elfo') && E.jog[i].nivel + c.monstros.length >= mt);
}
// quanto uma maldição tira da força de i agora
function danoMal(E, i, mal) {
  const p = E.jog[i]; if (daMasm(E, 'blinda') || p.mao.some(k => k.ef === 'anel')) return 0;
  const eq = p.equip, b = it => it && !p.espelho && reqOk(p, it) ? it.bonus : 0;
  let d = 0;
  if (mal.niveis) d += Math.min(mal.niveis, p.nivel - 1);
  if (mal.slot) d += b(eq.find(it => it.slot === mal.slot));
  if (mal.maior) d += b(eq.find(it => it.grande));
  if (mal.pequeno) d += b(eq.filter(it => !it.grande).sort((x, y) => x.bonus - y.bonus)[0]);
  if (mal.melhor) d += b([...eq].sort((x, y) => y.bonus - x.bonus)[0]);
  if (mal.imposto) d += b([...eq].sort((x, y) => y.valor - x.valor)[0]);
  if (mal.sexo && !p.penal) d += 5;
  if (mal.galinha && !p.galinha) d += 1;
  if (mal.espelho && !p.espelho) d += soma(eq, it => reqOk(p, it) ? it.bonus : 0);
  return d;
}
// estrago geral de uma maldição fora de luta
const estragoMal = (E, i, mal) => daMasm(E, 'blinda') ? 0 : danoMal(E, i, mal) + (mal.mao ? E.jog[i].mao.length : 0) + Math.min(mal.cartas || 0, E.jog[i].mao.length) + ((mal.classe && E.jog[i].classes.length) || (mal.raca && E.jog[i].racas.length) ? 2 : 0);
// cartas que j pode usar para os monstros ganharem: v = quanto tira do saldo
function opcoesContra(E, j) {
  const c = E.combate, p = E.jog[j], L = [];
  const forte = c.monstros.reduce((b, m, i) => forcaMonstro(E, m) > forcaMonstro(E, c.monstros[b]) ? i : b, 0);
  for (const k of p.mao) {
    if (k.tipo === 'reforco' && k.bonus > 0) L.push({ v: k.bonus, a: { t: 'jogar', j, id: k.id, alvo: forte }, custo: 3 });
    else if (k.tipo === 'reforco' && k.dobra) {
      L.push({ v: forcaMonstro(E, c.monstros[forte]), a: { t: 'jogar', j, id: k.id, alvo: forte }, custo: 4 });
    } else if (k.tipo === 'uso' && !k.ef && k.bonus > 0) L.push({ v: k.bonus, a: { t: 'jogar', j, id: k.id, lado: 'mon' }, custo: 5 + k.bonus });
    else if (k.tipo === 'maldicao') {
      // parceiro encantado pelo Bardo rival está do lado de lá: ele não pode ser o alvo
      const alvo = participantes(c).filter(i => !aliados(E, i, j)).sort((x, y) => danoMal(E, y, k.mal) - danoMal(E, x, k.mal))[0]; if (alvo == null) continue;
      const v = danoMal(E, alvo, k.mal) * (c.dobro[alvo] ? 2 : 1);
      if (v > 0) L.push({ v, a: { t: 'jogar', j, id: k.id, alvo }, custo: 4 });
    } else if (k.tipo === 'errante') {
      const m = p.mao.filter(x => x.tipo === 'monstro').sort((x, y) => y.nivel - x.nivel)[0];
      if (m) L.push({ v: forcaMonstro(E, { carta: m, ref: [] }), a: { t: 'jogar', j, id: k.id, id2: m.id }, custo: 6 });
    } else if (k.ef === 'amizade' || (k.ef === 'polimorfo' && c.monstros.length === 1)) L.push({ v: 99, a: { t: 'jogar', j, id: k.id, alvo: 0 }, custo: 9 });
  }
  // carta contra o Minotauro devolve 2 de força para ele
  if (provoca(E, j)) L.forEach(o => { if (o.v < 99 && (o.a.alvo == null || o.a.alvo === c.quem || o.a.t !== 'jogar' || p.mao.find(k => k.id === o.a.id).tipo !== 'maldicao')) o.v -= 2; });
  if (temCl(p, 'ladino') && p.mao.length) for (const v of alvosPunhal(E, j)) L.push({ v: 2, a: { t: 'punhalada', j, id: lixoDe(p).id, alvo: v }, custo: 2 });
  return L;
}
// chance de escapar de um monstro (0 a 1)
function chanceFuga(E, j, m) {
  const p = E.jog[j]; if (m.carta.poupa && p.nivel <= m.carta.poupa) return 1;
  if (p.mao.some(k => k.ef === 'dado' || k.ef === 'fumaca') || capangas(p).length) return 1;
  const q = Math.max(0, Math.min(1, (bonusFuga(E, j, m) + 2) / 6));
  return temRa(p, 'gnomo') && p.mao.length > 1 ? 1 - (1 - q) * (1 - q) : q;
}
// o quanto dói a coisa ruim de um monstro
function gravidade(E, j, mal) {
  const p = E.jog[j]; if (mal.morte) return 15 + p.equip.length;
  // coisa ruim de monstro pega mesmo na Pizzaria
  const M = E.masm; E.masm = null; const est = estragoMal(E, j, mal); E.masm = M;
  return Math.min(mal.niveis || 0, p.nivel - 1) * 3 + est + (mal.item ? 2 : 0) + (mal.galinha ? 2 : 0);
}
const utilItem = it => it.bonus + it.fugaB * 0.5 + (it.joelheira ? 1 : 0);
// itens que saem para k caber (null se nem assim cabe)
function aRemover(p, k) {
  let eq = p.equip.filter(i => !i.jeitinho); const sai = [];
  const tira = a => { sai.push(a); eq = eq.filter(i => i !== a); };
  if (k.slot && k.slot !== 'mao') { const a = eq.find(i => i.slot === k.slot); if (a) tira(a); }
  if (k.slot === 'mao') {
    const maos = eq.filter(i => i.maos > 0).sort((a, b) => utilItem(a) - utilItem(b));
    while (2 - soma(eq, i => i.maos) < k.maos && maos.length) tira(maos.shift());
  }
  if (k.grande && !temRa(p, 'anao')) { const g = eq.find(i => i.grande); if (g) tira(g); }
  return podeEquipar({ ...p, equip: eq }, k) ? null : sai;
}
// jeitos de fazer k caber: cada um é a lista (a menor possível) do que sai do corpo
function trocasPara(p, k) {
  if (k.tipo !== 'item' || !podeEquipar(p, k) || podeEquipar({ ...p, equip: [] }, k)) return [];
  const L = p.equip.filter(i => !i.jeitinho && (i.slot === k.slot || i.maos > 0 && k.maos > 0 || i.grande && k.grande)), r = [];
  for (let b = 1; b < 1 << L.length; b++) {
    const sai = L.filter((_, i) => b >> i & 1);
    if (!podeEquipar({ ...p, equip: p.equip.filter(i => !sai.includes(i)) }, k)) r.push(sai);
  }
  return r.filter(a => !r.some(b => b !== a && b.length < a.length && b.every(i => a.includes(i)))).sort((a, b) => soma(a, utilItem) - soma(b, utilItem));
}
// item que mais ganha força com o Jeitinho: um da mão que não cabe ou um parado na mesa
function alvoJeitinho(p) {
  return [...p.mao.filter(k => k.tipo === 'item' && !k.jeitinho && podeEquipar(p, k)), ...p.equip.filter(k => !reqOk(p, k))].sort((a, b) => utilItem(b) - utilItem(a))[0];
}
// quanto a força de p sobe se ele equipar k (trocando o que precisar sair)
function ganhoItem(p, k) {
  if (!reqOk(p, k)) return 0;
  if (!podeEquipar(p, k)) return utilItem(k);
  const sai = aRemover(p, k); return sai ? utilItem(k) - soma(sai, utilItem) : 0;
}
function botEquipar(E, j) {
  const p = E.jog[j];
  const cand = p.mao.filter(k => k.tipo === 'item' && reqOk(p, k)).sort((a, b) => utilItem(b) - utilItem(a));
  for (const k of cand) {
    if (!podeEquipar(p, k)) continue;
    const sai = aRemover(p, k);
    if (sai && sai.length && utilItem(k) > soma(sai, utilItem)) return { t: 'desequipar', j, id: sai[0].id };
  }
  for (const k of cand) if (!podeEquipar(p, k)) return { t: 'equipar', j, id: k.id };
  return null;
}
// bot fora da luta: ajuda, contraproposta e última chance
function botDeFora(E, j, agora) {
  const c = E.combate, p = E.jog[j], herois = participantes(c);
  if (aliados(E, j, c.quem)) return botAliado(E, j, agora);
  const cj = c.contras && c.contras[j];
  if (cj != null && !ajudantes(c).length) return cj >= (c.ofertas[j] || 0) - 1 || temRa(p, 'elfo') || Math.random() < 0.4 ? { t: 'aceitarContra', j } : { t: 'recusarContra', j };
  if (c.janela) {
    if (c.janela.ok[j]) return null;
    const s = saldo(E), decisivo = lutaDecisiva(E);
    // só atrapalha com UMA carta que vira a luta sozinha; cartas fortes só se o bot também está perto
    if (s > 0) {
      const mt = meta(E), perto = E.modo === 'duplas' ? somaTime(E, j) >= E.alvo - 3 : p.nivel >= mt - 2, ja = c.bloq || 0;
      let L = opcoesContra(E, j).filter(o => o.v >= s && (o.v < 99 || (perto && decisivo)));
      let chance = 0;
      if (decisivo) chance = ja ? 0 : perto ? 0.7 : 0.35;
      else if (herois.some(i => ameaca(E, i, j))) { chance = ja ? 0 : 0.3; L = L.filter(o => o.custo <= 4); }
      else if (s <= 3 && E.jog[c.quem].nivel >= p.nivel) { chance = 0.1; L = L.filter(o => o.custo <= 4); }
      const jeito = personalidade(p);
      chance *= jeito === 'traidor' ? 2 : jeito === 'bondoso' ? .4 : jeito === 'covarde' ? .7 : 1;
      if (L.length && Math.random() < chance) {
        c.bloq = ja + 1;
        return L.sort((x, y) => x.custo - y.custo || x.v - y.v)[0].a;
      }
    }
    return { t: 'ok', j };
  }
  if (ajudantes(c).length || emTime(E)) return null;
  if ((c.voto || {})[j] || c.ofertas[j] != null || saldo(E) > 0) return null;
  const nao = { t: 'semAjuda', j };
  const mt = meta(E), t = tesourosCombate(E), elfo = temRa(p, 'elfo');
  if (E.jog[c.quem].nivel + nvCombate(c) >= mt || herois.some(i => ameaca(E, i, j))) return nao;
  if (comAjudante(E, j, () => saldo(E)) <= 0 || (!t && !elfo) || Math.random() < ({ bondoso: .04, covarde: .4, traidor: .3 }[personalidade(p)] || .2)) return nao;
  const euVenco = elfo && p.nivel + c.monstros.length >= mt;
  const jeito = personalidade(p), gula = jeito === 'ganancioso' ? 1 : jeito === 'bondoso' ? -1 : Math.random() < 0.35 ? 1 : 0;
  const pede = euVenco ? 0 : elfo ? Math.floor(t / 2) : Math.min(t, Math.max(1, Math.ceil(t / 2) + gula));
  return { t: 'ajuda', j, pede, escolhe: pede > 0 && pede < t && Math.random() < 0.3 };
}
// poções e poderes que o bot q ainda pode somar nesta luta (poder de classe só para quem está nela)
function arsenal(E, q) {
  const c = E.combate, p = E.jog[q], mons = c.monstros, dentro = emCombate(E, q);
  const usos = p.mao.filter(k => k.tipo === 'uso' && !k.ef && k.bonus > 0).sort((a, b) => a.bonus - b.bonus);
  // ilusão do Gnomo: os monstros da mão, do mais fraco ao mais forte, ou cópias se renderem mais
  const gno = dentro && c.quem === q && temRa(p, 'gnome') && !c.chefe, jaIlu = gno ? ilusoes(c, q) : [];
  const lixoG = gno && !jaIlu.some(x => x.n) ? Math.min(2 - jaIlu.length, p.mao.filter(k => k.tipo !== 'monstro' && valorCarta(p, k) <= 5 && !usos.includes(k)).length) : 0;
  let ilu = gno && !jaIlu.length ? p.mao.filter(k => k.tipo === 'monstro').sort((a, b) => a.nivel - b.nivel) : []; if (ilu.length && ilu[ilu.length - 1].nivel < 2 * lixoG) ilu = [];
  const vIlu = ilu.length ? ilu[ilu.length - 1].nivel : 0, nCop = ilu.length ? 0 : lixoG;
  const junk = p.mao.filter(k => valorCarta(p, k) <= 5 && !usos.includes(k) && !(vIlu && k === ilu[ilu.length - 1]));
  const nPun = E.modo === 'coop' && temCl(p, 'ladino') && !c.punhal[q + ':m'] && junk.length > nCop ? 1 : 0;
  const nExp = dentro && temCl(p, 'clerigo') && mons.some(m => m.carta.mv) ? Math.min(3 - (c.gasto['expulsar' + q] || 0), junk.length - nCop - nPun) : 0;
  const nFur = dentro && temCl(p, 'barbaro') ? Math.min(3 - (c.gasto['furia' + q] || 0), junk.length - nCop - nPun - nExp) : 0;
  const nBaf = dentro && temRa(p, 'draconato') ? Math.max(0, Math.min(2 - (c.gasto['baforada' + q] || 0), junk.length - nCop - nPun - nExp - Math.max(0, nFur))) : 0;
  const dup = dentro && p.mao.find(k => k.ef === 'duplicador'), vDup = dup && !c.dobro[q] ? forcaJog(E, q) : 0;
  return { usos, nPun, nExp, nFur, nBaf, dup, vDup, ilu, nCop, total: vIlu + 2 * nCop + 2 * nPun + 3 * nExp + nFur + valorBafo(E) * nBaf + soma(usos, k => k.bonus) + vDup };
}
// a próxima jogada do arsenal para cobrir a falta
function usarArsenal(E, q, A, falta) {
  const p = E.jog[q], lixo = () => lixoDe(p, A.usos).id;
  if (A.ilu.length) return { t: 'ilusao', j: q, id: (A.ilu.find(k => k.nivel >= falta) || A.ilu[A.ilu.length - 1]).id };
  if (A.nCop > 0) return { t: 'ilusao', j: q, id: lixoDe({ ...p, mao: p.mao.filter(k => k.tipo !== 'monstro') }, A.usos).id };
  if (A.nPun > 0) return { t: 'punhalada', j: q, id: lixo() };
  if (A.nExp > 0) return { t: 'expulsar', j: q, id: lixo() };
  if (A.nBaf > 0) return { t: 'baforada', j: q, id: lixo() };
  if (A.nFur > 0) return { t: 'furia', j: q, id: lixo() };
  const u1 = A.usos.find(k => k.bonus >= falta); if (u1) return { t: 'jogar', j: q, id: u1.id, lado: 'her' };
  if (A.vDup >= falta) return { t: 'jogar', j: q, id: A.dup.id };
  if (A.usos.length) return { t: 'jogar', j: q, id: A.usos[A.usos.length - 1].id, lado: 'her' };
  if (A.vDup) return { t: 'jogar', j: q, id: A.dup.id };
  return null;
}
// bot do mesmo time de quem luta: entra na luta, joga poção ou diz que não ajuda
function botAliado(E, j, agora) {
  const c = E.combate, q = c.quem, dentro = emCombate(E, j), v = c.voto || {};
  if (c.fuga || c.maldades > 0) return null;
  if (c.janela) return dentro || c.janela.ok[j] ? null : { t: 'ok', j };
  const s = saldo(E); if (s > 0) return null;
  const veste = dentro && equipaNaLuta(E, j); if (veste) return veste;
  const falta = 1 - s, livre = temVaga(E);
  const bots = E.jog.map((x, i) => i).filter(i => E.jog[i].bot && i !== q && aliados(E, i, q));
  const proprio = E.jog[q].bot ? arsenal(E, q).total : 0, reservas = soma(bots, i => arsenal(E, i).total);
  // quem entra: o bot que mais soma (entrar pode até piorar, por causa do bônus do monstro)
  let G = 0, melhor = -1;
  if (livre) {
    // no Todos Juntos soma um por um, do que mais ajuda para o que menos ajuda
    const L = ajudantes(c), n0 = L.length; let base = s;
    for (let k = 0; k < (E.modo === 'coop' ? bots.length : (E.tam || 2) - 1 - n0); k++) {
      let g = 0, x = -1; for (const i of bots) if (!emCombate(E, i)) { const v = comAjudante(E, i, () => saldo(E)) - base; if (v > g) { g = v; x = i; } }
      if (x < 0) break; if (melhor < 0) melhor = x; G += g; base += g; L.push(x);
    }
    L.length = n0;
  }
  const da = proprio + reservas + G >= falta, nao = !dentro && livre && !v[j] ? { t: 'semAjuda', j } : null;
  if (!da) {
    // luta do chefão com gente na mesa: espera as pessoas jogarem antes de desistir
    return nao;
  }
  // gente do time que ainda não respondeu: espera um pouco antes de passar na frente
  if (livre && E.jog.some((h, i) => !h.bot && !emCombate(E, i) && aliados(E, i, q) && !v[i]) && agora - c.inicio < 6000) return null;
  if (melhor >= 0) return melhor === j ? { t: 'ajuda', j } : null;
  if (falta <= proprio) return nao;
  const A = arsenal(E, j); if (A.total > 0) return usarArsenal(E, j, A, falta - proprio);
  return nao;
}
// bot vencendo: aceita ajuda de graça, ou paga pouco se a luta vale a vitória
function botNaJanela(E) {
  const c = E.combate, q = c.quem, L = Object.keys(c.ofertas).map(Number).sort((a, b) => c.ofertas[a] - c.ofertas[b]);
  if (!L.length || ajudantes(c).length) return null;
  const i = L[0], v = c.ofertas[i], elfo = temRa(E.jog[i], 'elfo');
  const serve = elfo ? lutaDecisiva(E) && E.jog[i].nivel + c.monstros.length < meta(E) : true;
  return { t: serve && (!v || (lutaDecisiva(E) && v <= Math.floor(tesourosCombate(E) / 2))) ? 'aceitar' : 'recusar', j: q, de: i };
}
// bot Bardo: canta para quem resolve a luta, sem dar a vitória a um Elfo
function botSerenata(E, q) {
  const c = E.combate, p = E.jog[q]; if (!temCl(p, 'bardo') || (E.modo === 'coop' ? !temVaga(E) : ajudantes(c).length) || !p.mao.length) return null;
  const lixo = lixoDe(p); if (valorCarta(p, lixo) > 5) return null;
  const L = E.jog.map((x, i) => i).filter(i => !emCombate(E, i) && !(temRa(E.jog[i], 'elfo') && !aliados(E, i, q) && (E.modo === 'duplas' ? somaTime(E, i) + c.monstros.length >= E.alvo : E.jog[i].nivel + c.monstros.length >= meta(E))));
  const v = i => comAjudante(E, i, () => saldo(E)), alvo = L.sort((a, b) => v(b) - v(a))[0];
  return alvo != null && v(alvo) > 0 ? { t: 'serenata', j: q, id: lixo.id, alvo } : null;
}
// bot Clérigo: vale trazer a carta do topo das portas?
function botRessus(E, j) {
  const p = E.jog[j], x = E.descPorta[E.descPorta.length - 1]; if (!temCl(p, 'clerigo') || !x || !p.mao.length) return null;
  const lixo = lixoDe(p); if (valorCarta(p, lixo) > 4) return null;
  const vale = x.tipo === 'monstro' ? forcaJog(E, j) >= x.nivel + 4 : ['classe', 'raca', 'especial'].includes(x.tipo) && valorCarta(p, x) >= 8;
  return vale ? { t: 'porta', j, ress: true, id: lixo.id, carta: x.id } : null;
}
// bot que está lutando
function botLutando(E, agora) {
  const c = E.combate, q = c.quem, p = E.jog[q], mons = c.monstros, mt = meta(E);
  const usos = p.mao.filter(k => k.tipo === 'uso' && !k.ef && k.bonus > 0).sort((a, b) => a.bonus - b.bonus);
  const s = saldo(E);
  if (s > 0) {
    // luta que vale a vitória: guarda folga contra quem vai atrapalhar
    if (lutaDecisiva(E) && !c.chefe && s < 4 && usos.length) return { t: 'jogar', j: q, id: usos[0].id, lado: 'her' };
    return { t: 'lutar', j: q };
  }
  const falta = 1 - s, veste = equipaNaLuta(E, q); if (veste) return veste;
  // vários monstros: tirar um resolve?
  if (mons.length > 1) for (const k of p.mao) if (k.ef === 'lampada' || k.ef === 'polimorfo') {
    const i = mons.map((m, i) => i).filter(i => forcaMonstro(E, mons[i]) >= falta).sort((a, b) => forcaMonstro(E, mons[a]) - forcaMonstro(E, mons[b]))[0];
    if (i != null) return { t: 'jogar', j: q, id: k.id, alvo: i };
  }
  const jt = !p.espelho && p.mao.find(k => k.ef === 'jeitinho'), itj = jt && alvoJeitinho(p);
  if (itj && itj.bonus >= falta) return { t: 'jogar', j: q, id: jt.id, item: itj.id };
  const A = arsenal(E, q);
  if (A.total >= falta) { const a = usarArsenal(E, q, A, falta); if (a) return a; }
  const muda = trocaNaLuta(E, q) || vendaNaLuta(E, q, falta); if (muda) return muda;
  // chefão: recua se nem todo mundo junto dá conta (com gente na luta, espera um pouco por elas)
  if (c.chefe) {
    if (E.jog.some((h, i) => !h.bot && i !== q) && agora - c.inicio < 25000) return null;
    return { t: 'fugir', j: q };
  }
  if (emTime(E) && faltaVotar(E).length) return null;
  const canta = botSerenata(E, q); if (canta) return canta;
  // ajuda: a mais barata que resolve; pechincha uma vez
  if (!ajudantes(c).length) {
    if (faltaVotar(E).length) return null;
    const t = tesourosCombate(E), justo = Math.floor(t / 2), contras = c.contras || {};
    const ofs = Object.keys(c.ofertas).map(Number)
      .filter(i => comAjudante(E, i, () => saldo(E)) > 0 && !(temRa(E.jog[i], 'elfo') && E.jog[i].nivel + mons.length >= mt))
      .sort((a, b) => c.ofertas[a] - c.ofertas[b]);
    if (ofs.length) {
      const i = ofs[0];
      if (contras[i] != null) { if (agora - ((c.contraEm || {})[i] || c.inicio) < 45000) return null; return { t: 'aceitar', j: q, de: i }; }
      if (c.ofertas[i] > justo && !c.pensou['c' + i] && !temRa(E.jog[i], 'draconato')) {
        c.pensou['c' + i] = 1;
        return { t: 'contra', j: q, de: i, euEscolho: Math.random() < 0.5, pede: Math.max(0, Math.min(justo, c.ofertas[i] - 1 - (Math.random() < 0.5 ? 1 : 0))) };
      }
      return { t: 'aceitar', j: q, de: i };
    }
  }
  const humanosFora = E.jog.some((h, i) => !h.bot && !emCombate(E, i));
  if (humanosFora && agora - c.inicio < 5000) return null; // espera um pouco por ajuda
  // fugir: quanto se espera perder?
  const perda = soma(mons, m => (1 - chanceFuga(E, q, m)) * gravidade(E, q, m.carta.mal));
  const morte = mons.some(m => m.carta.mal.morte && chanceFuga(E, q, m) < 1);
  if (perda >= 3 || morte) {
    if (temCl(p, 'feiticeiro') && mons.length === 1 && p.mao.length >= 3 && (morte || perda >= p.mao.length + 2)) return { t: 'encantar', j: q };
    const pior = mons.map((m, i) => i).sort((a, b) => gravidade(E, q, mons[b].carta.mal) * (1 - chanceFuga(E, q, mons[b])) - gravidade(E, q, mons[a].carta.mal) * (1 - chanceFuga(E, q, mons[a])))[0];
    const lamp = p.mao.find(k => k.ef === 'lampada') || p.mao.find(k => k.ef === 'polimorfo');
    if (lamp) return { t: 'jogar', j: q, id: lamp.id, alvo: pior };
    const sai = p.mao.find(k => k.ef === 'amizade');
    if (sai) return { t: 'jogar', j: q, id: sai.id };
  }
  if (temCl(p, 'feiticeiro') && (c.gasto['voo' + q] || 0) < 3 && perda > 0) {
    const lixo = lixoDe(p); if (lixo && valorCarta(p, lixo) <= 5 && p.mao.length > 1) return { t: 'voo', j: q, id: lixo.id };
  }
  return botFuga(E, q);
}
// bot correndo: o pior monstro primeiro; só gasta carta de fuga quando a coisa ruim dói
function botFuga(E, j) {
  const c = E.combate, p = E.jog[j], s = saidasFuga(E, j), dor = m => gravidade(E, j, m.carta.mal);
  if (!s) {
    const resta = c.fuga ? faltaFugir(c) : c.monstros.slice();
    return { t: 'fugir', j, mid: resta.sort((a, b) => dor(b) - dor(a))[0].carta.id };
  }
  const g = dor(s.m), lixo = lixoDe(p, s.cartas);
  if (g > 0 && s.halfling && lixo && (valorCarta(p, lixo) <= 6 || g >= 3)) return { t: 'fugaUsa', j, id: lixo.id, halfling: true };
  if (g >= 2 * s.voo && s.voo && lixo && valorCarta(p, lixo) <= 5 && p.mao.filter(k => !s.cartas.includes(k)).length >= s.voo) return { t: 'voo', j, id: lixo.id };
  if (s.cartas.length && g >= (personalidade(p) === 'covarde' ? 2 : 3)) return { t: 'fugaUsa', j, id: (s.cartas.find(k => k.ef === 'fumaca') || s.cartas.find(k => k.ef) || s.cartas.sort((x, y) => x.bonus - y.bonus)[0]).id };
  return { t: 'fugaAceita', j };
}
// bots acham que dá para vencer o Chefão: força de todos, poções da mão e uma folga para a maldade da Masmorra
function prontoChefe(E) {
  // poções, clone e poderes de classe de cada um
  const extra = soma(E.jog.map((p, j) => {
    const lixo = Math.min(3, p.mao.filter(k => k.tipo !== 'uso').length);
    return soma(p.mao, k => k.tipo === 'uso' && !k.ef ? k.bonus : 0) + (p.mao.some(k => k.ef === 'duplicador') ? forcaJog(E, j) : 0) + (temCl(p, 'barbaro') ? lixo : 0) + (temRa(p, 'draconato') ? 2 * Math.min(2, lixo) : 0) + (temCl(p, 'ladino') && lixo ? 2 : 0);
  }), x => x), prox = E.maldades[0];
  const maldade = prox && prox.tipo === 'reforco' ? prox.bonus : prox && prox.tipo === 'cochilo' ? 0 : 2;
  // quanto mais a turma espera, mais os bots topam arriscar
  const pressa = Math.max(0, E.turnos - (E.chefeDesde || 0) - E.jog.length);
  return forcaTurma(E) + extra + pressa >= forcaChefe(E) + maldade;
}
// Dev Maldito compensa para o bot? níveis que os rivais perdem, menos os do time dele; dev rival na mesa atrapalha
function valeDev(E, j) {
  return soma(E.jog.map((q, i) => i), i => { const meu = i === j || aliados(E, i, j), d = ehDev(E.jog[i]) ? 2 : E.jog[i].nivel > 1 ? -1 : 0; return meu ? d : -d; });
}
// bot Minotauro: foge de maldição e troca carta fraca pela chance de achar um monstro
function botLabirinto(E) {
  const { j, c: x } = E.labir, p = E.jog[j], lixo = lixoDe(p), vL = valorCarta(p, lixo);
  const troca = x.tipo === 'monstro' ? false : x.tipo === 'maldicao' ? vL <= 4 && (x.mal.dev ? !ehDev(p) : estragoMal(E, j, x.mal) > 0)
    : vL <= 5 && valorCarta(p, x) <= 5 && !p.mao.some(k => k.tipo === 'monstro' && forcaJog(E, j) > k.nivel);
  return troca ? { t: 'labirinto', j, id: lixo.id } : { t: 'labirinto', j };
}
// bot na vez dele, fora de luta
function botTurno(E, j) {
  const p = E.jog[j], mt = meta(E), outros = inimigos(E, j), sobe = !naoSobe(E, j, '');
  const eq = botEquipar(E, j); if (eq) return eq;
  // time: item que não serve para mim e melhora um aliado vai de presente
  if (emTime(E)) for (const k of p.mao.filter(k => k.tipo === 'item' && !k.jeitinho && utilItem(k) >= 2 && (!reqOk(p, k) || podeEquipar(p, k)))) {
    const para = timeDe(E, j).filter(i => i !== j && reqOk(E.jog[i], k) && E.jog[i].mao.length < limiteMao(E.jog[i]) && ganhoItem(E.jog[i], k) >= 1).sort((a, b) => ganhoItem(E.jog[b], k) - ganhoItem(E.jog[a], k))[0];
    if (para != null && (!reqOk(p, k) || ganhoItem(E.jog[para], k) > ganhoItem(p, k))) return { t: 'propor', j, alvo: para, dou: [k.id], quero: [], presente: true };
  }
  const cl = p.mao.find(k => k.tipo === 'classe' && !temCl(p, k.cl)); if (cl && p.classes.length < maxClasses(p)) return { t: 'jogar', j, id: cl.id };
  const ra = p.mao.find(k => k.tipo === 'raca' && !temRa(p, k.ra)); if (ra && p.racas.length < maxRacas(p)) return { t: 'jogar', j, id: ra.id };
  const sp = p.mao.find(k => (k.ef === 'super' && !p.super) || (k.ef === 'mestico' && !p.mestico));
  if (sp) return { t: 'jogar', j, id: sp.id };
  const lug = p.mao.find(k => k.tipo === 'masmorra'); if (lug) return { t: 'jogar', j, id: lug.id };
  const mil = p.mao.find(k => k.ef === 'milagre');
  if (mil && temCl(p, 'clerigo') && !outros.some(i => temCl(E.jog[i], 'clerigo') && E.jog[i].nivel >= mt - 1)) return { t: 'jogar', j, id: mil.id };
  const jt = p.mao.find(k => k.ef === 'jeitinho');
  const itr = jt && alvoJeitinho(p);
  if (itr && utilItem(itr) >= 2) return { t: 'jogar', j, id: jt.id, item: itr.id };
  const bau = p.mao.find(k => k.ef === 'bau'); if (bau) return { t: 'jogar', j, id: bau.id };
  const nv = p.mao.find(k => k.tipo === 'nivel'); if (nv && sobe) return { t: 'jogar', j, id: nv.id };
  const alvoRuim = outros.filter(i => ameaca(E, i, j)).sort((a, b) => E.jog[b].nivel - E.jog[a].nivel)[0];
  const l = alvoRuim != null ? alvoRuim : lider(E, j);
  const rn = p.mao.find(k => k.ef === 'roubaNivel'); if (rn && sobe && l != null && E.jog[l].nivel > 1) return { t: 'jogar', j, id: rn.id, alvo: l };
  const sobra = p.mao.length > limiteMao(p);
  const ven = vendaBot(E, j); if (ven) return ven;
  // maldições: em quem está perto de vencer; as de luta ficam guardadas para a hora
  for (const k of p.mao.filter(k => k.tipo === 'maldicao')) {
    if (k.mal.dev) { if (valeDev(E, j) >= 1 && (sobra || p.nivel < 2 || (alvoRuim != null && !ehDev(E.jog[alvoRuim])))) return { t: 'jogar', j, id: k.id }; continue; }
    const deLuta = k.mal.espelho || k.mal.sexo;
    if (alvoRuim != null && (!deLuta || sobra) && (sobra || Math.random() < 0.3) && estragoMal(E, alvoRuim, k.mal) > 0) return { t: 'jogar', j, id: k.id, alvo: alvoRuim };
    if (alvoRuim == null && l != null && (E.jog[l].nivel > p.nivel || sobra) && (!deLuta || sobra) && estragoMal(E, l, k.mal) > 0) return { t: 'jogar', j, id: k.id, alvo: l };
  }
  if (E.fase === 'inicio') {
    if (chefeLivre(E) && (E.chefeJa || prontoChefe(E))) return { t: 'porta', j, chefe: true };
    if (temCl(p, 'ladino') && l != null && p.nivel > 1 && p.mao.length > 3 && Math.random() < 0.3) {
      const vit = E.jog[l].equip.filter(k => !k.grande && k.bonus >= 2).sort((a, b) => b.bonus - a.bonus)[0];
      const lixo = lixoDe(p); if (vit && valorCarta(p, lixo) <= 5) return { t: 'roubar', j, id: lixo.id, alvo: l, item: vit.id };
    }
    return botRessus(E, j) || { t: 'porta', j };
  }
  if (E.fase === 'porta2') {
    // procurar encrenca só com folga (os outros podem atrapalhar)
    // mão lotada: conta as poções da mão para não ficar parado doando cartas
    const f = forcaJog(E, j) + raiva(E, j) + (temRa(p, 'orc') ? 2 : 0) + (sobra ? soma(p.mao.filter(k => k.tipo === 'uso' && !k.ef && k.bonus > 0), k => k.bonus) : 0), visado = outros.some(i => ameaca(E, j, i));
    const m = p.mao.filter(k => k.tipo === 'monstro').filter(k => {
      // no Todos Juntos conta a Fúria e a maldade que a Masmorra vai jogar
      const fm = k.nivel + daMasm(E, 'mon') + soma(reacoes(k).filter(x => contraVale(p, x)), x => x.bonus) + furiaBonus(E) + (E.modo === 'coop' ? 3 : 0);
      // a um passo da vitória arrisca mais
      if (quaseVence(E, j)) return f >= fm + 1 + (k.mal.morte ? 2 : 0);
      return f >= fm + ({ valentao: 1, covarde: 5 }[personalidade(p)] || 3) + (k.mal.morte || (k.mal.niveis || 0) >= 2 ? 3 : 0) + (visado ? 2 : 0);
    }).sort((a, b) => b.nv - a.nv || b.tes - a.tes)[0];
    if (m) return { t: 'jogar', j, id: m.id };
    return { t: 'saquear', j };
  }
  if (E.fase === 'depois') return { t: 'fimTurno', j };
  return null;
}
function botAgir(E, agora) {
  if (E.fim) return null;
  const c = E.combate, v = E.vez, pv = E.jog[v];
  // perda com escolha: o bot entrega o que vale menos para ele
  const pd = (E.perdas || [])[0];
  if (pd) { const q = E.jog[pd.j]; return q.bot ? { t: 'perder', j: pd.j, ids: [...opcoesPerda(q, pd.q)].sort((a, b) => valorCarta(q, a) - valorCarta(q, b)).slice(0, pd.n).map(k => k.id) } : null; }
  if (E.labir) return E.jog[E.labir.j].bot ? botLabirinto(E) : null;
  // bot Clérigo: troca lixo por tesouro bom do descarte
  if (E.ressus) {
    const j = E.ressus.j, q = E.jog[j]; if (!q.bot) return null;
    const mao = [...q.mao].sort((a, b) => valorCarta(q, a) - valorCarta(q, b)), max = maxRessus(E); let n = 0;
    while (n < max && valorCarta(q, E.descTes[E.descTes.length - 1 - n]) >= 8 && valorCarta(q, mao[n]) <= 4) n++;
    return { t: 'ressuscitar', j, n, ids: mao.slice(0, n).map(k => k.id) };
  }
  // bot que venceu com ajuda dá os tesouros que valem menos para ele
  const P = E.partilha;
  if (P && P.livre && E.jog[P.de].bot) {
    // partes iguais: cada ajudante, na sua vez, leva o que vale mais para ele do que para quem lutou
    const q = E.jog[P.de], paras = P.paras || [P.para], resta = [...P.cartas], para = {}, n = Math.floor(resta.length / (paras.length + 1)) || (resta.length > 1 ? 1 : 0);
    for (let k = 0; k < n; k++) for (const i of paras) {
      if (resta.length < 2) break;
      const d = x => valorCarta(E.jog[i], x) - valorCarta(q, x), x = resta.sort((a, b) => d(b) - d(a)).shift(); para[x.id] = i;
    }
    return { t: 'partilhar', j: P.de, ids: Object.keys(para), para };
  }
  if (P) { if (!E.jog[P.de].bot) return null; const q = E.jog[P.de]; const ord = [...P.cartas].sort((a, b) => valorCarta(q, a) - valorCarta(q, b)); if (P.de === P.para) ord.reverse(); return { t: 'partilhar', j: P.de, ids: ord.slice(0, P.n).map(k => k.id) }; }
  // bot responde propostas de troca: aceita se sai ganhando
  for (const t of E.trocas || []) {
    const q = E.jog[t.para]; if (!q.bot || fugindo(E, t.de) || fugindo(E, t.para)) continue;
    const dou = itensDe(E.jog[t.de], t.dou), quero = itensDe(q, t.quero);
    // do que recebe, só o melhor conta inteiro: um monte de tralha não compra um item bom
    const vale = dou.map(k => ['item', 'classe', 'raca', 'nivel', 'uso', 'especial'].includes(k.tipo) ? valorCarta(q, k) : 1).sort((a, b) => b - a), ganha = soma(vale, (v, i) => i ? v * 0.6 : v) - soma(quero, k => valorCarta(q, k) + (q.equip.includes(k) ? 0.5 : 0));
    // lutando, o bot não entrega o que está vestindo
    const veste = c && emCombate(E, t.para) && quero.some(k => q.equip.includes(k));
    return { t: !veste && ganha > 0.5 || !quero.length ? 'aceitarTroca' : 'recusarTroca', j: t.para, id: t.id };
  }
  if (pv.bot && E.fase === 'caridade' && pv.mao.length) return { t: 'dar', j: v, id: (E.modo === 'coop' ? lixoDe(pv) : doacaoBot(E, v)).id };
  if (c) {
    if (c.fuga) return E.jog[quemCorre(c)].bot ? botFuga(E, quemCorre(c)) : null;
    // a Masmorra joga primeiro (quem manda é o laço do anfitrião)
    if (c.maldades > 0) return { t: 'maldade', j: c.quem };
    for (let j = 0; j < E.jog.length; j++) {
      if (!E.jog[j].bot || j === c.quem) continue;
      // quem já está ajudando só age nos modos de time
      const a = emCombate(E, j) ? (aliados(E, j, c.quem) ? botAliado(E, j, agora) : null) : botDeFora(E, j, agora); if (a) return a;
    }
    if (!E.jog[c.quem].bot) return null;
    if (c.janela) return botNaJanela(E);
    return botLutando(E, agora);
  }
  if (!pv.bot) return null;
  return botTurno(E, v);
}

const R = { reacoes, valorBafo, jaSaiu, precoDragao, ehDev, LIGAR_ESPERA, ehBr, BRASIL, maxRessus, baralhos, novoEstado, aplicar, tique, botAgir, podeInterferir, forcaJog, forcaHerois, forcaMonstros, forcaMonstro, vence, podeEquipar, trocasPara, reqOk, limiteMao, bonusFuga, valorVenda, totalVenda, emCombate, participantes, tesourosCombate, temCl, temRa, maxClasses, maxRacas, SLOT_NOME, CLASSES, RACAS, MASMORRAS, bonusDupla,
  meta, chefeLivre, forcaChefe, forcaTurma, teto, naoSobe, quaseVence, emTime, aliados, timeDe, somaTime, somaNiveis, inimigos, furiaBonus, hostil, CHEFES, DIFS, comAjudante, chanceFuga, faltaVotar, alvoCaridade, alvosPunhal, temVaga, naFrente, bonusTime, bonusLotada, nomesE, acharItem, listaIds, opcoesPerda, quemCorre, faltaFugir, saidasFuga, malAfeta, detalheForca, detalheMonstro, detalheHerois, detalheMonstros, lider, colocacao, forcaFixa, temCesta, mediaTimes, miraTime, fugindo, RAIVA_MAX, saldo, lutaDecisiva, nvCombate, valorCarta, personalidade };
if (typeof module !== 'undefined') module.exports = R; else G.R = R;
})(typeof window !== 'undefined' ? window : globalThis);
