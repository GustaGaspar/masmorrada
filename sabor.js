// Textos de humor: frase de cada monstro, narrador e falas dos bots (nada aqui muda as regras)
const Sabor = (() => {
  // nome: [frase, família do som, sala onde mora]
  const MON = {
    'Lesma de Meia Usada': ['Deixa um rastro. Ninguém quer saber do quê.', 'gosma', 'esgoto'],
    'Rato Contador': ['Já calculou: você sai no prejuízo.', 'pequeno', 'tesouraria'],
    'Pombo Rabugento': ['Mira no chapéu. Nunca erra.', 'voador', 'corredor'],
    'Sapo Fofoqueiro': ['Não conta para ninguém. Só para o pântano inteiro.', 'gosma', 'esgoto'],
    'Carapanã de Rondônia': ['Mosquito é o que tem na sua casa. Este aqui paga IPTU.', 'voador', 'esgoto', 'Rondônia'],
    'Goblin Estagiário': ['Recebe em experiência e vale-osso.', 'pequeno', 'corredor'],
    'Cogumelo Mal-Humorado': ['Não é venenoso. É só o jeito dele.', 'gosma', 'cozinha'],
    'Morcego Insone': ['Dorme de dia, reclama de noite.', 'voador', 'cripta'],
    'Esqueleto Dançarino': ['Tem samba no pé, porque só sobrou o pé.', 'morto', 'cripta'],
    'Fantasma do Wi-Fi': ['Aparece com sinal cheio e some quando você precisa.', 'fantasma', 'biblioteca'],
    'Galinha Ninja': ['Você não viu. Ela já botou.', 'voador', 'cozinha'],
    'Cobra de Brasília': ['Trabalha de terça a quinta. Hoje, infelizmente, é quarta.', 'gosma', 'biblioteca', 'Distrito Federal'],
    'Armário Mímico': ['Guarda casacos, sapatos e aventureiros.', 'fera', 'tesouraria'],
    'Troll do Comentário': ['Não leu o seu texto, mas discorda.', 'fera', 'biblioteca'],
    'Zumbi de Escritório': ['Morreu na reunião de segunda. Ninguém notou.', 'morto', 'biblioteca'],
    'Polvo Burocrata': ['Oito braços, oito carimbos, nenhuma solução.', 'gosma', 'biblioteca'],
    'Bruxa da Planilha': ['Sua alma está na célula B7.', 'morto', 'biblioteca'],
    'Ogro Cozinheiro': ['O prato do dia acabou de abrir a porta.', 'gigante', 'cozinha'],
    'Lobisomem de Pijama': ['Lua cheia, bexiga cheia e zero paciência.', 'fera', 'corredor'],
    'Minotauro Perdido': ['Mora no labirinto há anos. Pergunte a direção e veja.', 'gigante', 'corredor'],
    'Múmia Despenteada': ['Três mil anos sem pente. Não comente.', 'morto', 'cripta'],
    'Gárgula Fofoqueira': ['Viu tudo lá de cima e vai contar.', 'fera', 'cripta'],
    'Vampiro Vegano': ['Só bebe suco de beterraba. Você está de vermelho?', 'morto', 'cripta'],
    'Golem da Burocracia': ['Só ataca com três vias autenticadas.', 'gigante', 'biblioteca'],
    'Hidra de Três Opiniões': ['Corte uma cabeça e nascem duas teorias.', 'gigante', 'covil'],
    'Kraken de Banheira': ['Não era para ter puxado a tampa.', 'gigante', 'esgoto'],
    'Dragão de Estimação': ['O dono jurou que ele não morde.', 'gigante', 'covil'],
    'Lich Aposentado': ['Só queria sossego e uma cadeira de balanço. Aí você bateu.', 'morto', 'cripta'],
    'Titã do Trânsito': ['Parou em fila dupla. Em cima de você.', 'gigante', 'covil'],
    'Golem do Cartório': ['Sem firma reconhecida, ninguém passa. Nem morto.', 'gigante', 'biblioteca'],
    'Sogra Ancestral': ['Ela não está brava. Está decepcionada há 400 anos.', 'fantasma', 'cozinha'],
    'Dragão do Pedágio': ['Aceita ouro, joias e o seu melhor item. Troco não tem.', 'gigante', 'tesouraria'],
    'Rei do Engarrafamento': ['Previsão de chegada: nunca.', 'gigante', 'covil', 'São Paulo'],
    'Meia Perdida Viva': ['Procura o par desde a última lavagem.', 'pequeno', 'corredor'],
    'Barata Fujona': ['Sobreviveu ao fim do mundo. Duas vezes.', 'pequeno', 'cozinha'],
    'Ganso de Guarda': ['Não tem dentes. Você vai achar que tem.', 'voador', 'corredor'],
    'Caranguejo de Aracaju': ['Anda de lado, mas a conta da mesa vem reto.', 'pequeno', 'cozinha', 'Sergipe'],
    'Corvo Agourento': ['Ele avisou. Ele sempre avisa.', 'voador', 'cripta'],
    'Gelatina Faminta': ['Sobremesa que come você.', 'gosma', 'cozinha'],
    'Fantasma da Sogra': ['Veio só ver se você está se alimentando bem.', 'fantasma', 'cozinha'],
    'Capivara de Curitiba': ['Não deu bom dia no elevador. O parque é dela, você está de visita.', 'fera', 'corredor', 'Paraná'],
    'Aranha Tricoteira': ['Fez um cachecol para você. Do tamanho do corpo todo.', 'pequeno', 'cripta'],
    'Cavaleiro Desmiolado': ['Perdeu a cabeça, mas não a pose.', 'morto', 'cripta'],
    'Urso de Pelúcia Possuído': ['Quer um abraço. Para sempre.', 'fera', 'corredor'],
    'Banshee Desafinada': ['O grito é mortal. O refrão é pior.', 'fantasma', 'cripta'],
    'Tubarão de Boa Viagem': ['A placa avisou. Você tirou foto com a placa e entrou.', 'fera', 'esgoto', 'Pernambuco'],
    'Esfinge Charadista': ['O que é, o que é: sem saída e cheira a medo?', 'gigante', 'tesouraria'],
    'Ciclope Míope': ['Você, ou aquela coluna. Ele vai bater nos dois.', 'gigante', 'covil'],
    'Dinossauro do Acre': ['Dizem que ele não existe. Ele diz o mesmo de você.', 'gigante', 'covil', 'Acre'],
    'ET de Varginha': ['Veio em paz, viu a fila do pão de queijo e resolveu ficar.', 'pequeno', 'corredor', 'Minas Gerais'],
    'Jacaré do Pantanal': ['Parece um tronco. Era o que o tronco queria que você pensasse.', 'fera', 'esgoto', 'Mato Grosso do Sul'],
    'Boto Galanteador': ['Chapéu branco, boa conversa e some antes da conta.', 'fera', 'esgoto', 'Amazonas'],
    'Mula sem Cabeça': ['Não adianta conversar. Ela não tem com o que ouvir.', 'fera', 'cripta'],
    'Golem do Monte Roraima': ['Levou dois bilhões de anos para levantar. Acordou de mau humor.', 'gigante', 'covil', 'Roraima'],
  };
  // cartas com graça de cada estado: nome: [estado, piada]
  const GRACA = {
    'Monstro Baiano': ['Bahia', 'Comeu um acarajé, armou a rede e avisou: luta só depois do cochilo, meu rei.'],
    'Monstro Mineiro': ['Minas Gerais', 'Uai, brigar pra quê? Ficou quietinho, comendo pelas beiradas.'],
    'Monstro Gaúcho': ['Rio Grande do Sul', 'Bah, tchê! Tomou o chimarrão fervendo e agora ninguém segura.'],
    'Monstro Carioca': ['Rio de Janeiro', 'Disse “já tô chegando” e, pela primeira vez na vida, chegou.'],
    'Companheiro Carioca': ['Rio de Janeiro', '“Me empresta um nível aí, meu parceiro? Semana que vem eu devolvo, valeu?” Nunca mais foi visto.'],
    'Monstro Paulista': ['São Paulo', 'Meu, tem outra reunião às duas. Vai te derrotar em 15 minutos, tá?'],
    'Monstro Goiano': ['Goiás', 'Comeu pequi com caroço e tudo. Agora nada mais dói nele, sô.'],
    'Calor de Cuiabá': ['Mato Grosso', 'Quarenta graus na sombra. E não tem sombra.'],
    'Bolacha ou Biscoito?': ['São Paulo × Rio de Janeiro', 'A discussão durou três horas. Você perdeu as cartas e a amizade.'],
    'Vento de Natal': ['Rio Grande do Norte', 'O chapéu já está em Fortaleza. Mandou um cartão-postal.'],
    'Meio do Mundo': ['Amapá', 'Um pé em cada hemisfério e nenhum dos dois sabe para onde ir.'],
    'Quati de Foz do Iguaçu': ['Paraná', 'Fofinho, listrado e já está com a sua mochila.'],
    'Preço de Noronha': ['Pernambuco', 'A água custou um rim. O gelo é cobrado à parte.'],
    'Ladeira de Ouro Preto': ['Minas Gerais', 'Subir é penitência. Descer é milagre.'],
    'Chuva de Belém': ['Pará', '— Antes ou depois da chuva? — Durante, pelo visto.'],
    'Jegue Turbinado': ['Ceará', 'Zero a cem quando ele quiser. Se ele quiser.'],
    'Búfalo de Marajó': ['Pará', 'Lá a polícia anda de búfalo. Correr do quê? Ele não corre.'],
    'Boi de Parintins': ['Amazonas', 'Metade da mesa torce pelo azul, metade pelo vermelho. O boi só quer capim.'],
    'Buggy das Dunas': ['Rio Grande do Norte', 'Com emoção ou sem emoção? Não existe a segunda opção.'],
    'Ema de Brasília': ['Distrito Federal', 'Mora em palácio, corre da imprensa e não responde pergunta.'],
    'Vaqueiro do Sertão': ['Pernambuco', 'Já laçou boi brabo no espinho. O dragão ele amarra no intervalo.'],
    'Motoboy Paulista': ['São Paulo', 'Chega em 8 minutos. Pelo corredor. Buzinando.'],
    'Vó Mineira': ['Minas Gerais', '“Cê tá magrinho, come mais um.” O monstro comeu nove e desistiu.'],
    'Segurança de Trio Elétrico': ['Bahia', 'Sem abadá não passa. Nem monstro.'],
    'Estagiário sem Bolsa': ['São Paulo', 'Vai ganhar visibilidade. Principalmente para o monstro.'],
    'Cajuína Gelada': ['Piauí', 'Existirmos, a que será que se destina? A beber isto bem gelado.'],
    'Moqueca Capixaba': ['Espírito Santo', 'Moqueca é capixaba. O resto é peixada. Quem discordar, lute.'],
    'Caldinho de Sururu': ['Alagoas', 'Levanta até defunto. Já foi testado na cripta.'],
    'Fervedouro do Jalapão': ['Tocantins', 'Ninguém afunda aqui. Nem o monstro alcança.'],
    'Chimarrão da Amizade': ['Rio Grande do Sul', 'A roda é sagrada: enquanto tem mate, ninguém briga. Só não mexe na bomba.'],
    'Tereré Gelado': ['Mato Grosso do Sul', 'É chimarrão? Não. Pergunte de novo e a briga é com você.'],
    'Rapadura Cearense': ['Ceará', 'É doce, mas não é mole não.'],
    'Pimenta Baiana': ['Bahia', '“Quente ou frio?” Pense bem antes de responder “quente”.'],
    'Cochilo na Rede': ['Ceará', 'Só cinco minutinhos. Acordou um nível acima e com a marca da rede na cara.'],
    'Pão de Queijo Quentinho': ['Minas Gerais', 'Saiu do forno trem bão. Comeu um. Comeu onze.'],
    'Açaí de Verdade': ['Pará', 'Com peixe e farinha. Quem pedir granola desce dois níveis.'],
    'Carnaval de Salvador': ['Bahia', 'Atrás do trio elétrico só não vai quem já morreu. E uns três esqueletos.'],
    'São João de Campina Grande': ['Paraíba', 'Olha a cobra! É mentira. Olha o monstro! Não é.'],
    'Lençóis Maranhenses': ['Maranhão', 'Lindo, enorme e nenhuma porta para se esconder atrás.'],
    'Floresta Amazônica': ['Amazonas', 'O sinal de celular acabou há três dias. Os bichos, não.'],
    'Pizzaria de Brasília': ['Distrito Federal', 'Meia investigação, meia calabresa. No fim, ninguém paga.'],
    'Feira de Caruaru': ['Pernambuco', 'De tudo que há no mundo, nela tem para vender. Até a sua espada.'],
    'Geada de São Joaquim': ['Santa Catarina', 'Os turistas acham lindo. O dragão espirrou e saiu granizo.'],
    'Churrascada Gaúcha': ['Rio Grande do Sul', '“Só mais uma costelinha.” Isso foi às onze da manhã.'],
    'Orc': ['', 'Pediu para falar baixo. A parede caiu.'],
    'Bardo': ['', 'Toca Raul? Toca. Ninguém pediu, mas toca.'],
  };
  // {p} quem fez, {a} o outro, {m} o monstro
  const NAR = {
    portaMonstro: ['{p} abriu a porta sem bater. {m} notou.', 'Atrás da porta: {m}. Atrás de {p}: ninguém.', '{m} estava em casa. Que azar, {p}.', 'Era só uma porta, {p}. Era só não abrir.'],
    chefe: ['O chão treme. {m} acordou e {p} está na frente.', 'Silêncio na masmorra. Até os ratos foram embora.'],
    maldicao: ['A masmorra tem senso de humor. {p} não achou graça.', '{p} pisou onde não devia. De novo.', 'Dizem que azar passa. O de {p} estacionou.'],
    vitoria: ['{m} vai virar história. {p} vai aumentar a história.', '{p} venceu. Ninguém está mais surpreso do que {p}.', 'Aplausos para {p}. Baixinho, tem mais monstro dormindo.'],
    ajudou: ['{p} e {a}, amigos para sempre. Ou até a divisão do tesouro.', 'Amizade é linda quando paga em tesouro.'],
    escapou: ['{p} correu. Os bardos vão chamar de recuo tático.', 'Coragem é importante. Perna também, né, {p}?', '{p} fugiu com tanto estilo que quase pareceu plano.'],
    pego: ['{p} correu. {m} corre melhor.', 'Um tropeço clássico de {p}.', '{m} mandou lembranças. {p} recebeu todas.'],
    traicao: ['{p} mexeu na luta. As amizades desta mesa já foram melhores.', 'Anotem o nome: {p}. Vai ter volta.', '{p} sorri. Isso nunca é bom sinal.'],
    morte: ['{p} morreu. Os amigos já estão olhando a mochila.', 'Descanse em paz, {p}. Por uns dois minutos.'],
    recusa: ['{p} de repente ficou muito ocupado.', '{p} vai torcer daqui mesmo. De longe.'],
    venda: ['{p} descobriu que experiência se compra.', 'O caixa fecha, o nível sobe. Parabéns, {p}.'],
    quase: ['{p} está a um passo da glória. Olhem os outros guardando cartas.', 'Todo mundo odeia {p} a partir de agora. É tradição.'],
    saque: ['{p} revirou a sala e fingiu que não achou nada.', 'Nenhum monstro. {p} levou até o tapete.'],
    roubo: ['{p} tem mãos rápidas e consciência lenta.', 'Contem os anéis. {p} passou por aqui.'],
  };
  const PERSO = {
    covarde: ['🐔', 'covarde', 'Foge fácil e quase nunca procura briga.'],
    traidor: ['😈', 'traidor', 'Adora atrapalhar na última chance.'],
    ganancioso: ['💰', 'ganancioso', 'Ajuda, mas cobra caro.'],
    bondoso: ['😇', 'bondoso', 'Ajuda quase sempre e cobra pouco.'],
    valentao: ['💪', 'valentão', 'Procura encrenca com qualquer um.'],
    esperto: ['🧠', 'esperto', 'Joga com calma e faz as contas.'],
  };
  const FALA = {
    covarde: { venceu: ['Eu venci? EU VENCI?'], fugiu: ['Pernas, para que te quero!'], apanhou: ['Eu sabia! EU SABIA!'], recusou: ['Briga? Tenho dentista.'], ajudou: ['Eu fico atrás, tá?'] },
    traidor: { venceu: ['Fácil demais.'], fugiu: ['Isso não acaba aqui.'], apanhou: ['Vocês me pagam.'], recusou: ['Boa sorte. Vai precisar.'], ajudou: ['Confia em mim…'], traiu: ['Ops. Escapou da mão.', 'Nada pessoal!'] },
    ganancioso: { venceu: ['Cadê o meu ouro?'], fugiu: ['Salvei as moedas!'], apanhou: ['Meu lucro!'], recusou: ['Pagam mal aqui.'], ajudou: ['Aceito adiantado.'] },
    bondoso: { venceu: ['Desculpa, seu monstro!'], fugiu: ['Fica para outro dia!'], apanhou: ['Ele não fez por mal.'], recusou: ['Queria tanto ajudar…'], ajudou: ['Conta comigo!'] },
    valentao: { venceu: ['PRÓXIMO!'], fugiu: ['Fui só me aquecer!'], apanhou: ['Nem doeu. Doeu.'], recusou: ['Essa eu deixo para você.'], ajudou: ['Sai que eu bato!'] },
    esperto: { venceu: ['Como calculado.'], fugiu: ['A conta não fechava.'], apanhou: ['Erro de arredondamento.'], recusou: ['Não compensa.'], ajudou: ['É vantajoso para os dois.'] },
  };
  // som de cada carta usada na luta, de cada arma e de cada peça de roupa
  const SOM = {
    'Poção de Fogo': 'c_fogo', 'Cajuína Gelada': 'c_bebida', 'Granada de Purpurina': 'c_confete', 'Pimenta Baiana': 'c_fogo', 'Poção Esquisita': 'c_veneno', 'Pedra Afiada': 'c_pedra', 'Banana Escorregadia': 'c_escorrega',
    'Spray de Água Benta': 'c_agua', 'Torta na Cara': 'c_torta', 'Bomba de Fedor': 'c_veneno', 'Moqueca Capixaba': 'c_comida', 'Caldinho de Sururu': 'c_comida', 'Tereré Gelado': 'c_gelo', 'Rapadura Cearense': 'c_comida',
    'Pó de Fumaça': 'c_vento', 'Fervedouro do Jalapão': 'c_agua', 'Rojão de Festa Junina': 'c_explosao', 'Chimarrão da Amizade': 'c_bebida', 'Apito do Juiz': 'c_raio', 'Lâmpada do Gênio': 'c_magia', 'Poção de Virar Pato': 'c_clone', 'Varinha de Sapo': 'c_magia',
    'Espelho Clonador': 'c_clone', 'Anel do Desejo': 'c_sagrado', 'Olho Grego': 'c_sagrado', 'Pizza da Vitória': 'c_comida', 'Açaí de Verdade': 'c_comida', 'Pão de Queijo Quentinho': 'c_comida', 'Casal de Monstros': 'c_clone', 'Monstro Gaúcho': 'c_fogo',
    'Lençóis Maranhenses': 'c_vento', 'Floresta Amazônica': 'c_vento', 'Geada de São Joaquim': 'c_gelo', 'Churrascada Gaúcha': 'c_fogo', 'São João de Campina Grande': 'c_explosao', 'Carnaval de Salvador': 'c_confete', 'Pizzaria de Brasília': 'c_comida', 'Feira de Caruaru': 'moedas',
    guerreiro: 'eq_espada', barbaro: 'eq_espada', feiticeiro: 'c_magia', ladino: 'corte', clerigo: 'c_sagrado', bardo: 'reforco',
  };
  const ARMA = {
    'Espada de Isopor': 'corte', 'Adaga Sorrateira': 'corte', 'Machado Enorme': 'corte', 'Lança Comprida': 'corte', 'Guarda-Chuva Pontudo': 'corte', 'Arco de Folhas': 'flecha', 'Estilingue de Bolso': 'flecha', 'Bumerangue': 'flecha',
    'Varinha Rachada': 'magia', 'Vela Abençoada': 'magia', 'Cajado de Vassoura': 'magia',
  };
  const VESTE = {
    'Capacete de Panela': 'eq_elmo', 'Elmo de Chifre': 'eq_elmo', 'Peruca Mágica': 'eq_magico', 'Tiara de Princesa': 'eq_magico', 'Armadura de Papelão': 'eq_pano', 'Moletom do Herói': 'eq_pano', 'Túnica Sagrada': 'eq_magico', 'Colete de Couro Velho': 'eq_pano',
    'Frigideira de Combate': 'eq_metal', 'Escudo de Tampa de Lixo': 'eq_metal', 'Canhão de Confete': 'c_confete', 'Anel Bonitinho': 'eq_magico', 'Capa da Sombra': 'eq_pano', 'Amuleto da Sorte': 'eq_magico', 'Carrinho de Mão Blindado': 'eq_metal', 'Escada Dobrável': 'eq_madeira', 'Buggy das Dunas': 'eq_metal',
  };
  // quanto o monstro assusta: 0 fraco, 1 médio, 2 forte, 3 chefe
  const grau = c => c.chefe || c.nivel >= 14 ? 3 : c.nivel >= 10 ? 2 : c.nivel >= 5 ? 1 : 0;
  const somArma = p => {
    const L = p.equip.filter(k => k.slot === 'mao').sort((a, b) => (b.bonus || 0) - (a.bonus || 0));
    return L.length ? ARMA[L[0].nome] || 'pancada' : p.classes.some(k => k.cl === 'feiticeiro') ? 'magia' : p.classes.some(k => k.cl === 'ladino') ? 'corte' : 'pancada';
  };
  const somVeste = k => VESTE[k.nome] || { cabeca: 'eq_pano', armadura: 'eq_armadura', pes: 'eq_bota', montaria: 'eq_montaria', capanga: 'reforco', mao: { corte: 'eq_espada', magia: 'eq_magico' }[ARMA[k.nome]] || 'eq_madeira' }[k.slot] || 'eq_pano';
  const ult = {};
  const sorteia = (L, k) => { if (!L || !L.length) return ''; let i = Math.random() * L.length | 0; if (L.length > 1 && i === ult[k]) i = (i + 1) % L.length; ult[k] = i; return L[i]; };
  return {
    grau, somArma, somVeste, mapaSom: () => [SOM, ARMA, VESTE].flatMap(Object.keys), somCarta: k => k ? SOM[k.nome] || SOM[k.cl] || '' : '',
    vozDe: c => c.chefe ? (/Sogra/.test(c.nome) ? 'fantasma' : 'gigante') : (MON[c.nome] || [, 'fera'])[1],
    frase: n => (MON[n] || [(GRACA[n] || [])[1] || ''])[0], estado: n => (MON[n] || [])[3] || (GRACA[n] || [''])[0] || (n === 'Mula sem Cabeça' ? 'Folclore brasileiro' : ''), familia: n => (MON[n] || [, 'fera'])[1], casa: n => (MON[n] || [])[2], MON,
    narrar: (k, d) => sorteia(NAR[k], k).replace(/\{(\w)\}/g, (_, x) => d[x] || 'alguém'),
    perso: k => PERSO[k], falar: (k, s) => sorteia((FALA[k] || {})[s], k + s),
  };
})();
if (typeof module !== 'undefined') module.exports = Sabor;
