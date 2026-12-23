// Textos de humor: frase de cada monstro, narrador e falas dos bots (nada aqui muda as regras)
const Sabor = (() => {
  // nome: [frase, família do som, sala onde mora]
  const MON = {
    'Lesma de Meia Usada': ['Deixa um rastro. Ninguém quer saber do quê.', 'gosma', 'esgoto'],
    'Rato Contador': ['Já calculou: você sai no prejuízo.', 'pequeno', 'tesouraria'],
    'Pombo Rabugento': ['Mira no chapéu. Nunca erra.', 'voador', 'corredor'],
    'Sapo Fofoqueiro': ['Não conta para ninguém. Só para o pântano inteiro.', 'gosma', 'esgoto'],
    'Abelha Brava': ['Trabalha de sol a sol e está de mau humor.', 'voador', 'corredor'],
    'Goblin Estagiário': ['Recebe em experiência e vale-osso.', 'pequeno', 'corredor'],
    'Cogumelo Mal-Humorado': ['Não é venenoso. É só o jeito dele.', 'gosma', 'cozinha'],
    'Morcego Insone': ['Dorme de dia, reclama de noite.', 'voador', 'cripta'],
    'Esqueleto Dançarino': ['Tem samba no pé, porque só sobrou o pé.', 'morto', 'cripta'],
    'Fantasma do Wi-Fi': ['Aparece com sinal cheio e some quando você precisa.', 'fantasma', 'biblioteca'],
    'Galinha Ninja': ['Você não viu. Ela já botou.', 'voador', 'cozinha'],
    'Cobra de Gravata': ['Veio falar de uma oportunidade imperdível.', 'gosma', 'biblioteca'],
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
    'Meia Perdida Viva': ['Procura o par desde a última lavagem.', 'pequeno', 'corredor'],
    'Barata Fujona': ['Sobreviveu ao fim do mundo. Duas vezes.', 'pequeno', 'cozinha'],
    'Ganso de Guarda': ['Não tem dentes. Você vai achar que tem.', 'voador', 'corredor'],
    'Caranguejo Cobrador': ['Anda de lado, mas a conta vem reto.', 'pequeno', 'tesouraria'],
    'Corvo Agourento': ['Ele avisou. Ele sempre avisa.', 'voador', 'cripta'],
    'Gelatina Faminta': ['Sobremesa que come você.', 'gosma', 'cozinha'],
    'Fantasma da Sogra': ['Veio só ver se você está se alimentando bem.', 'fantasma', 'cozinha'],
    'Javali Atropelador': ['Freio? Nunca ouviu falar.', 'fera', 'corredor'],
    'Aranha Tricoteira': ['Fez um cachecol para você. Do tamanho do corpo todo.', 'pequeno', 'cripta'],
    'Cavaleiro Desmiolado': ['Perdeu a cabeça, mas não a pose.', 'morto', 'cripta'],
    'Urso de Pelúcia Possuído': ['Quer um abraço. Para sempre.', 'fera', 'corredor'],
    'Banshee Desafinada': ['O grito é mortal. O refrão é pior.', 'fantasma', 'cripta'],
    'Tubarão de Piscina': ['Respeita a regra de não correr na borda.', 'fera', 'esgoto'],
    'Esfinge Charadista': ['O que é, o que é: sem saída e cheira a medo?', 'gigante', 'tesouraria'],
    'Ciclope Míope': ['Você, ou aquela coluna. Ele vai bater nos dois.', 'gigante', 'covil'],
    'Verme Colossal': ['O início ninguém sabe. O fim é você.', 'gigante', 'covil'],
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
  const ult = {};
  const sorteia = (L, k) => { if (!L || !L.length) return ''; let i = Math.random() * L.length | 0; if (L.length > 1 && i === ult[k]) i = (i + 1) % L.length; ult[k] = i; return L[i]; };
  return {
    frase: n => (MON[n] || [''])[0], familia: n => (MON[n] || [, 'fera'])[1], casa: n => (MON[n] || [])[2], MON,
    narrar: (k, d) => sorteia(NAR[k], k).replace(/\{(\w)\}/g, (_, x) => d[x] || 'alguém'),
    perso: k => PERSO[k], falar: (k, s) => sorteia((FALA[k] || {})[s], k + s),
  };
})();
if (typeof module !== 'undefined') module.exports = Sabor;
