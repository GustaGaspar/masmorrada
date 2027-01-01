// Antes da luta, o monstro solta uma frase zoando o herói, a raça, a classe ou o item dele. Só enfeite.
const Provoca = (() => {
  // {homem|mulher} vira a palavra certa para o herói; {p} é o nome dele
  const PROPRIA = {
    'Lesma de Meia Usada': ['Pode correr, {p}. Eu chego lá em março.', 'Cheira essa meia e me diz se ainda quer brigar.'],
    'Rato Contador': ['Fiz as contas: o seu enterro não cabe no seu orçamento.', 'Você está no vermelho, {p}. E vai piorar.'],
    'Pombo Rabugento': ['Bonito penteado, {p}. Seria uma pena se eu passasse em cima.', 'Já almocei. Você vai descobrir o quê.'],
    'Sapo Fofoqueiro': ['{p}, sabe o que falam de você na mesa? Nada. Você nem é assunto.', 'Me contaram do seu velório. Semana que vem, parece.'],
    'Carapanã de Rondônia': ['Passou repelente? Que fofo. Eu uso de tempero.', 'Um litro seu e eu deixo passar. Dois, com nota fiscal.'],
    'Goblin Estagiário': ['Se eu te matar, eles me efetivam. Não é pessoal.', 'Meu chefe mandou começar por alguém fácil.'],
    'Cogumelo Mal-Humorado': ['Me come então. O último viu Deus e não voltou.', 'Hoje eu não estou bom. Aliás, nunca estive.'],
    'Morcego Insone': ['Eu não durmo desde 2009. Você vai dormir para sempre. Que inveja.', 'Fala baixo, {p}. Ou morre baixo.'],
    'Esqueleto Dançarino': ['Dieta boa é a minha. Quer o telefone da nutricionista?', 'Daqui a uns meses você fica com o meu corpinho.'],
    'Fantasma do Wi-Fi': ['A sua esperança está com sinal fraco, {p}.', 'Procurando coragem… nenhuma rede encontrada.'],
    'Galinha Ninja': ['Quantos parentes meus você já comeu no domingo?', 'Hoje quem vai para a panela é você, {p}.'],
    'Cobra de Brasília': ['Por dez por cento eu finjo que não te vi.', 'Sua morte já foi aprovada em dois turnos.'],
    'Armário Mímico': ['Entra, {p}. Tem espaço do lado dos outros.', 'Guardo roupa, sapato e gente curiosa.'],
    'Troll do Comentário': ['Nem li a sua ficha, mas está tudo errado.', 'Herói? Meu primo de 5 anos faz melhor.'],
    'Gelatina Faminta': ['Tem sempre espaço para a sobremesa. A sobremesa é você.', 'Vou te digerir devagar. Chama a família para ver.'],
    'Zumbi de Escritório': ['Essa sua morte podia ter sido um e-mail.', 'Eu morri numa segunda e ninguém notou. Você vai morrer numa quarta.'],
    'Ogro Cozinheiro': ['Carne de segunda. Mas com alho vai.', 'Calma, {p}, não fica tens{o|a}. Endurece a carne.'],
    'Bruxa da Planilha': ['Filtrei por “vai morrer hoje”. Só deu você.', 'Você é a célula que eu vou apagar, {p}.'],
    'Lobisomem de Pijama': ['Me acordaram para isso?', 'Dez minutos: eu te mato e volto para a cama.'],
    'Múmia Despenteada': ['Eu estou morta há três mil anos e com a cara melhor que a sua.', 'Vou te embrulhar para presente. Para o coveiro.'],
    'Gárgula Fofoqueira': ['Menin{o|a}, te contar: disseram que você não passa de hoje.', 'Eu vi o que você fez na sala anterior. E já contei.'],
    'Vampiro Vegano': ['Não bebo sangue. Mas no seu caso eu faço por esporte.', 'Nenhum animal será ferido hoje. Você eu não garanto.'],
    'Golem da Burocracia': ['Morreu sem reconhecer firma? Vai ter que morrer de novo.', 'Sua vida está em análise. Prazo: dois minutos.'],
    'Hidra de Três Opiniões': ['Discutimos muito, mas nisso as três concordam: você morre.', 'Eu quero a perna. Eu quero o braço. Eu sou alérgica.'],
    'Kraken de Banheira': ['Entra, {p}. A água está ótima. O último ainda está aqui.', 'Tenho oito braços e nenhum vai te ajudar.'],
    'Dragão de Estimação': ['Meu dono disse que eu não mordo. Meu dono já morreu.', 'Joga a bolinha, {p}. Eu trago o seu braço.'],
    'Lich Aposentado': ['Eu parei de matar. Por você eu volto da aposentadoria.', 'Morrer é fácil. Difícil é o INSS reconhecer.'],
    'Titã do Trânsito': ['Vou passar por cima e ainda buzinar.', 'Deu seta, {p}? Não deu. Agora aguenta.'],
    'Aranha Tricoteira': ['Estou fazendo um cachecol. Falta só o cabelo. O seu serve.', 'Que medida você usa? É para a mortalha.'],
    'Vaca do Vizinho': ['Pulei a cerca por menos que isso.', 'Muuuito prazer. Muuuito fraquinh{o|a}.'],
    'Extintor Possuído': ['Estou vencido desde 2011. Você vence hoje.', 'Vou apagar você, {p}. É o meu trabalho.'],
    'Ciclope Míope': ['Você é {o|a} {p} ou o cabideiro? Tanto faz, vou bater.', 'Não enxergo nada. Por isso eu bato em tudo.'],
    'Dinossauro do Acre': ['Dizem que eu não existo. Vai dizer isso para o seu enterro.', 'Sobrevivi ao meteoro. Você não sobrevive a mim.'],
    'Esfinge Charadista': ['O que é, o que é: entrou de pé e sai deitad{o|a}?', 'Vou fazer uma pergunta fácil. Mentira.'],
    'Banshee Desafinada': ['Ensaiei uma música para o seu velório. Quer ouvir?', 'Essa vai para {p}, que está nos deixando.'],
    'Tubarão de Boa Viagem': ['A placa avisava. Você não leu, {p}.', 'Adoro turista. Vem com protetor e tudo.'],
    'Toureiro de Araque': ['Olé! Já enterrei gente mais ágil.', 'Matei vinte touros. Todos de pelúcia, mas matei.'],
    'Boto Galanteador': ['Que rostinho, {p}. Deixa eu ver o que vou estragar.', 'Nove meses depois ninguém me acha. Você, nem hoje.'],
    'Urso de Pelúcia Possuído': ['Me dá um abraço, {p}. O último ainda está dando.', 'A minha antiga dona também dizia que eu era fofo.'],
    'Corvo Agourento': ['Eu só venho quando alguém vai morrer. Oi, {p}.', 'Não é agouro, é agenda.'],
    'Anão de Jardim Invejoso': ['Um dia você também vai ficar parad{o|a} num jardim. Embaixo dele.', 'Você tem pernas e vai usar para isso?'],
    'Caranguejo de Aracaju': ['Aqui quem quebra perna a martelo sou eu.', 'Hoje é dia de caranguejada, e eu não sou o prato.'],
    'Barata Fujona': ['Sobrevivi à bomba atômica. Você trouxe o quê, um chinelo?', 'Pisa, {p}. Eu tenho quatrocentos primos.'],
    'Capivara de Curitiba': ['Não cumprimento desconhecido. Morre em silêncio, por favor.', 'Você atrapalhou o meu banho. Não tem perdão.'],
    'Mula sem Cabeça': ['Perdi a cabeça e mesmo assim penso melhor que você.', 'Vou te dar um coice que o seu neto vai sentir.'],
    'Cavaleiro Desmiolado': ['Já esqueci quem você é. Vou bater por garantia.', 'Eu tinha um plano. Agora tenho uma espada.'],
    'Minotauro Perdido': ['Me diz onde é a saída e eu te mato rapidinho.', 'Estou andando em círculos há seis anos. Preciso descontar em alguém.'],
    'Meia Perdida Viva': ['Você me perdeu na máquina em 2015. Eu lembro, {p}.', 'O meu par morreu no seu pé. Vim cobrar.'],
    'Fantasma da Sogra': ['Engordou, hein, {p}? Morto não repara, mas eu reparo.', 'Eu avisei que você não servia para nada. Vim provar.'],
    'Jorge da Moto': ['Sai da frente que eu estou atrasado, e o freio também.', 'Santo eu sou só no feriado, {p}.'],
    'Polvo Burocrata': ['Oito vias, oito braços e nenhuma pressa.', 'Falta um documento seu: o atestado de óbito.'],
    'Golem do Monte Roraima': ['Tenho dois bilhões de anos. Você não chega na sexta.', 'Gente escala em mim. Você vai descer.'],
    'Ganso de Guarda': ['Cachorro? Rebaixaram o cachorro. Agora sou eu.', 'Corre, {p}. Eu adoro quando corre.'],
    'ET de Varginha': ['Viajei quarenta anos-luz e me recebem com isso?', 'Levar você para estudo? Não compensa a gasolina.'],
    'Jacaré do Pantanal': ['Estou parado há três dias. Você achou que era tronco, né?', 'Pode nadar, {p}. Comida com exercício fica mais macia.'],
    'Golem do Cartório': ['Seu óbito sai em três vias. Autenticadas.', 'Vocês trouxeram cópia do RG? Então morrem na próxima senha.'],
    'Sogra Ancestral': ['É com essa roupa que vocês vêm me enfrentar?', 'Não levantem. Nem vão conseguir depois.'],
    'Dragão do Pedágio': ['São R$ 14,90 por cabeça. Ou a cabeça.', 'Passou sem pagar? Eu cobro em órgãos.'],
    'Rei do Engarrafamento': ['Daqui ninguém sai. Eu garanto, faço isso desde 1970.', 'Vão morrer parados, na faixa do meio.'],
  };
  const RACA = {
    elfo: ['Um elfo! Cuidado para não quebrar a unha no meu dente.', 'Trezentos anos de vida para acabar aqui, orelhud{o|a}?', 'Com essa orelha você ouviu eu chegar e veio assim mesmo?'],
    anao: ['Cadê o resto de você, {p}?', 'Vou precisar me abaixar. Já comecei com raiva.', 'Caixão pequeno sai mais barato. Pensa pelo lado bom.'],
    gnomo: ['Isso é um herói ou um lanche?', 'Halfling eu como de dois em dois. Cadê o outro?', 'Pé peludo desse e a coragem careca.'],
    gnome: ['Faz uma ilusão aí: finge que você tem chance.', 'Achei que era enfeite de jardim. Ainda acho.', 'Truque bom é sumir, {p}. Aproveita.'],
    orc: ['Feio desse jeito e o monstro sou eu?', 'A gente é parente, {p}? Não conta para ninguém.', 'Com esse bafo eu quase desisti. Quase.'],
    draconato: ['Lagartixa grande ainda é lagartixa.', 'Bolsa, sapato, cinto… dá para aproveitar tudo de você.', 'Cospe fogo, é? Ótimo, já vem assad{o|a}.'],
    minotauro: ['Quanto está a arroba hoje, {p}?', 'Olha o churrasco chegando sozinho.', 'Com esse chifre, quem te traiu: a sorte ou o grupo?'],
    nenhuma: ['Nem raça você tem? É o modelo de fábrica?', 'Human{o|a} comum. O pão francês dos heróis.'],
  };
  const CLASSE = {
    barbaro: ['Músculo eu estou vendo. E a cabeça, deixou em casa?', 'Guerreir{o|a}, né? Dá para ver que pensar não era opção.', 'Grita mais alto, {p}. Medo passa com grito.'],
    feiticeiro: ['Vai tirar um coelho da cartola ou vai morrer logo?', 'Mag{o|a} de festa infantil eu como com brigadeiro.', 'Abracadabra, {p}: você sumiu do testamento.'],
    ladino: ['Ladrão que entra na minha casa sai em saquinho.', 'Pode levar tudo. Você não vai sair mesmo.', 'Mão leve, perna mole. Conheço o tipo.'],
    clerigo: ['Reza aí, {p}. Eu espero o amém.', 'Seu deus visualizou e não respondeu.', 'Já trouxe a água benta do próprio velório? Prático.'],
    bardo: ['Se tocar “aquela”, eu te mato primeiro.', 'Canta, {p}. Quero um motivo.', 'Músico? Então já está acostumad{o|a} a passar fome e apanhar.'],
    nenhuma: ['E você faz o quê da vida? Ah, morre.', 'Sem classe nenhuma. Nos dois sentidos.'],
  };
  const ITEM = {
    'Capacete de Panela': ['Já veio com a panela. Só falta eu acender o fogo.', 'Panela na cabeça, feijão no lugar do cérebro.'],
    'Frigideira de Combate': ['Trouxe frigideira? Ótimo, eu como bem passado.'],
    'Rolo de Macarrão': ['Um rolo de macarrão. Vai me matar ou me abrir em massa?'],
    'Armadura de Papelão': ['Essa armadura veio com geladeira dentro?', 'Cuidado, {p}: se chover, você fica pelad{o|a}.'],
    'Espada de Isopor': ['Espada de isopor. Eu vou morrer… de rir.'],
    'Coroa de Papelão': ['Majestade! O rei do combo infantil.'],
    'Escudo de Tampa de Lixo': ['Trouxe a tampa. O lixo veio junto, pelo visto.'],
    'Bigode Postiço': ['Seu bigode está caindo, {p}. A coragem também.'],
    'Joelheiras do Carisma': ['Joelheira? Já veio pront{o|a} para implorar.', 'Com essa joelheira eu já sei como você subiu de nível.'],
    'Unhas de Gel': ['Essa unha em gel vai ficar linda no meu prato.'],
    'Vestido de Gala Blindado': ['Tod{o|a} de gala! Vai direto para o caixão sem trocar de roupa.'],
    'Peruca Mágica': ['Essa peruca engana o espelho. A mim, não.'],
    'Meia na Cabeça': ['Meia na cabeça? Assalto é na outra porta.'],
    'Gorro de Jardim': ['Gorro bonito. O carrinho de mão ficou lá fora?'],
    'Chapéu Pontudo': ['O chapéu tem ponta. A inteligência, não.'],
    'Chapéu de Sofrência': ['Com esse chapéu, a traição chegou antes de mim.'],
    'Elmo de Chifre': ['Esse chifre é do elmo ou já era seu?'],
    'Tiara de Princesa': ['Princesa, o dragão mandou dizer que não vem. Vim eu.'],
    'Auréola de Arame': ['Já está de auréola? Adiantou o serviço.'],
    'Bandana do Valentão': ['Bandana de valente, perna de gelatina.'],
    'Pantufa de Dragão': ['Veio lutar de pantufa. Quer um chazinho antes de morrer?'],
    'Chinelo Veloz': ['Veio de chinelo? É luta, não é padaria.'],
    'Galochas de Jardineiro': ['Galocha boa. Vai precisar: o chão vai ficar molhado.'],
    'Sapatilha de Folha': ['Sapato de folha. Nem o outono te respeita.'],
    'Botas de Mola': ['Bota de mola: vai bater no teto antes de bater em mim.'],
    'Botas de Pisar Forte': ['Pisa forte, bate fraco.'],
    'Guarda-Chuva Pontudo': ['Guarda-chuva? Hoje a previsão é de você em pedaços.'],
    'Lança Comprida': ['Lança desse tamanho… está compensando o quê, {p}?'],
    'Machado Enorme': ['Machado enorme, bracinho de miojo.'],
    'Canhão de Confete': ['Confete! Que bom, eu adoro velório animado.'],
    'Taco de Golfe': ['Taco de golfe? Veio me matar ou fechar negócio?'],
    'Violão Desafinado': ['Larga esse violão, {p}. Tem convenção contra isso.'],
    'Regador de Combate': ['Vai me regar? Eu cresço, hein.'],
    'Escada Dobrável': ['Trouxe escada? Boa: já sobe para o céu.'],
    'Varinha Rachada': ['A varinha está rachada. Combina com o plano.'],
    'Cajado de Vassoura': ['Já que trouxe a vassoura, varre os seus restos depois.'],
    'Marreta de Obra': ['Marreta na mão e nenhum tijolo na cabeça.'],
    'Tacape de Osso': ['Esse osso eu conheço. Era do meu almoço.'],
    'Avental de Cozinheiro': ['De avental! Então a comida veio se servindo.'],
    'Moletom do Herói': ['Moletom? Veio lutar ou comprar pão?'],
    'Colete de Couro Velho': ['Couro velho por fora, carne velha por dentro.'],
    'Cota de Tampinhas': ['Quantas cervejas custou essa armadura, {p}?'],
    'Armadura Brilhante': ['Brilha bem. Vou usar de talher.'],
    'Capa da Sombra': ['Capa da Sombra, é? Eu estou te vendo, {p}.'],
    'Manto Vermelho': ['Vermelho disfarça o sangue. Escolheu bem.'],
    'Pochete de Ouro': ['Pochete? Morre de qualquer jeito, mas morre brega.'],
    'Anel Bonitinho': ['Bonitinho o anel. O dedo eu devolvo.'],
    'Argola de Nariz': ['Essa argola facilita: eu te puxo por ela.'],
    'Amuleto da Sorte': ['Esse amuleto é de sorte? Pede reembolso.'],
    'Colar de Dentes': ['Bonito colar de dentes. Já, já completo com os seus.'],
    'Vela Abençoada': ['Trouxe a vela? Só falta o caixão.'],
    'Vó Mineira': ['Deixa a vó sentar, {p}. Ela não precisa ver isso.', 'Vó, tem café? Depois que eu matar {o|a} menin{o|a}.'],
    'Motoboy Paulista': ['O motoboy entrega o corpo? Quanto é o frete?'],
    'Estagiário sem Bolsa': ['Trouxe o estagiário para morrer de graça? Que empresa boa.'],
    'Segurança de Trio Elétrico': ['Até o segurança está olhando para a saída.'],
    'Vaqueiro do Sertão': ['O vaqueiro pelo menos sabe a hora de correr.'],
    'Jegue Turbinado': ['Dois jegues. Qual dos dois está montado?'],
    'Pônei de Guerra': ['Um pônei! Trouxe entrada e prato principal.'],
    'Ema de Brasília': ['Montad{o|a} na ema? Ela vai fugir antes de você.'],
    'Boi de Parintins': ['O boi é Garantido. Você, não.'],
    'Búfalo de Marajó': ['Desce do búfalo e pede desculpa para ele.'],
    'Buggy das Dunas': ['Com emoção ou sem emoção, {p}? Vai ser sem perna.'],
    'Túnica Sagrada': ['Túnica sagrada? Já veio vestid{o|a} de santinho de velório.'],
    'Adaga Sorrateira': ['Essa adaga é para mim ou para passar manteiga?'],
    'Arco de Folhas': ['Arco de folha? Vai me matar de alergia?'],
    'Bengala do Cavalheiro': ['De bengala! Veio lutar ou renovar a carteirinha do ônibus?'],
    'Martelo de Forja': ['Martelo bonito. Já fez o próprio caixão?'],
    'Carrinho de Mão Blindado': ['O carrinho já serve para levar o que sobrar.'],
  };
  const SIT = {
    raiva: ['Olha quem voltou, ainda com a marca da última surra.', 'Está bravinh{o|a}? Da outra vez também estava, e correu.'],
    nivel1: ['Nível 1? Mandaram a amostra grátis?', 'Nível 1. Nem vou sujar a garra inteira.'],
    quase: ['Falta um nível, né, {p}? Falta. E vai continuar faltando.', 'Tão perto da vitória. Dá até pena. Mentira.'],
    nu: ['Veio lutar só de roupa do corpo? Coragem ou pobreza?', 'Nenhum item, {p}? Até o rato daqui tem uma colher.'],
    cheio: ['Tanta tralha, {p}. Vai lutar ou abrir um brechó?', 'Obrigad{o|a} por trazer o meu salário todo no corpo.'],
    galinha: ['Tem uma galinha na sua cabeça, e ela parece mais inteligente.'],
    coop: ['Vieram em grupo? Desconto de funerária é a partir de três.', 'Pode chamar os amigos. Tenho freezer.'],
  };
  const FORTE = ['Ajoelha, {p}, que fica mais fácil de alcançar.', 'Já matei melhores. Já matei piores. Nunca matei tão mal vestid{o|a}.'];
  // conta igual em todos os aparelhos: a mesa inteira lê a mesma frase
  const sorte = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ h >>> 13) >>> 0; };
  function grupos(E, j, mon) {
    const p = E.jog[j], G = [], L = (a, n = 1) => { if (a) for (let i = 0; i < n; i++) G.push(a); }, lutou = (p.equip || []).filter(k => ITEM[k.nome]);
    L(PROPRIA[mon.nome], 2);
    if (mon.chefe) return G;
    if (p.racas.length) p.racas.forEach(r => L(RACA[r.ra])); else if (p.nivel > 2) L(RACA.nenhuma);
    if (p.classes.length) p.classes.forEach(c => L(CLASSE[c.cl])); else if (p.nivel > 2) L(CLASSE.nenhuma);
    lutou.slice(-3).forEach(k => L(ITEM[k.nome]));
    if (p.galinha) L(SIT.galinha, 2);
    if (p.raiva) L(SIT.raiva);
    if (p.nivel === 1) L(SIT.nivel1);
    if (!E.modo && p.nivel >= E.meta - 1) L(SIT.quase, 2);
    if (!p.equip.length && p.nivel > 1) L(SIT.nu); else if (p.equip.length > 5) L(SIT.cheio);
    if (E.modo === 'coop') L(SIT.coop);
    if (mon.nivel >= 14) L(FORTE);
    return G;
  }
  function frase(E, j, mon) {
    const p = E.jog[j], G = grupos(E, j, mon); if (!G.length) return '';
    const s = sorte([mon.nome, p.nome, p.nivel, p.equip.length, E.portas.length, (E.combate || {}).inicio].join('|')), g = G[s % G.length];
    return g[(s >>> 8) % g.length].replace(/\{p\}/g, p.nome.replace(/ 🤖$/, '')).replace(/\{([^|{}]*)\|([^|{}]*)\}/g, (_, m, f) => p.sexo === 'f' ? f : m);
  }
  // ----- balão -----
  let el = null, tEnt = 0, tSai = 0, qual = '';
  function calar() { clearTimeout(tEnt); clearTimeout(tSai); qual = ''; if (el) el.classList.remove('on'); }
  function falar(espera) {
    calar(); const c = E && E.combate, m = c && c.monstros[0] && c.monstros[0].carta; if (!m || Aula.on) return;
    const t = frase(E, c.quem, m), id = m.id; if (!t) return; qual = id;
    tEnt = setTimeout(() => mostrar(t, id), espera);
  }
  function mostrar(t, id) {
    // maldição, carta ou janela na frente: espera sair
    if (Date.now() < cenaAte || document.querySelector('.malG,.cenaG') || lendo() === 2) { tEnt = setTimeout(() => mostrar(t, id), 300); return; }
    const alvo = document.querySelector(`#arena .mon[data-mid="${id}"]`); if (!alvo || !E || !E.combate || E.combate.fuga) return;
    if (!el) { el = document.createElement('div'); el.id = 'provoca'; document.body.appendChild(el); }
    el.textContent = '“' + t + '”'; posicao(alvo); el.classList.add('on');
    tSai = setTimeout(calar, (2600 + t.length * 45) * ritmo());
  }
  // computador: no vão entre o herói e o monstro; celular: no alto dos dois quadros. Nunca em cima de número ou botão
  function posicao(alvo) {
    const q = alvo.getBoundingClientRect(), her = [...document.querySelectorAll('#arena .heroi')].map(x => x.getBoundingClientRect()), esq = Math.max(...her.map(r => r.right)), vao = q.left - esq;
    el.style.cssText = ''; el.className = '';
    if (vao > 190) {
      const meio = [...document.querySelectorAll('#arena .cabo,#arena .cmb-acoes,#arena .resBar,#arena .motivo,#arena .espera')].map(x => x.getBoundingClientRect()).filter(r => r.width && r.left > esq - 30 && r.right < q.left + 30);
      el.style.width = Math.min(vao - 26, 340) + 'px'; el.style.left = esq + vao / 2 + 'px';
      const h = el.offsetHeight, y = Math.max(q.top, ...meio.map(r => r.bottom)) + 14;
      if (y <= q.bottom - h + 8) { el.style.top = Math.min(y, q.bottom - h) + 'px'; return; }
      // vão cheio de botões: o balão sobe para o alto do quadro do monstro
      el.className = 'cima'; el.style.width = q.width - 16 + 'px'; el.style.left = q.left + q.width / 2 + 'px'; el.style.top = q.top - 14 + 'px';
    } else {
      // começa depois dos itens do herói, que ficam no canto
      const ini = her.length === 1 && q.top < her[0].bottom ? her[0].left + 46 : q.left + 8; el.className = 'cima';
      el.style.width = q.right - 8 - ini + 'px'; el.style.left = (ini + q.right - 8) / 2 + 'px'; 
      // quadro baixo (Chefão): fica acima do nome, sem o bico
      const nome = alvo.querySelector('.qnome'), n = nome ? nome.getBoundingClientRect().top : 1e4, h = el.offsetHeight;
      if (n < q.top + h + 24) el.className = 'cima sembico';
      el.style.top = Math.min(q.top + 7, n - h - 4) + 'px';
    }
  }
  return { falar, calar, frase, PROPRIA, RACA, CLASSE, ITEM, SIT, FORTE, get qual() { return qual; } };
})();
if (typeof module !== 'undefined') module.exports = Provoca;
