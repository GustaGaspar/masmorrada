// Gerado por arte/montar-pinturas.js: cartas e salas com ilustração pintada
(function (G) {
'use strict';
const V = 'my0pnnbg', eu = G.document && document.currentScript, BASE = eu ? eu.src.replace(/pinturas\.js.*$/, '') : '';
const CARTAS = {
 "Abelha Brava": "abelha-brava",
 "Cavaleiro Desmiolado": "cavaleiro-desmiolado",
 "Cogumelo Mal-Humorado": "cogumelo-mal-humorado",
 "Esqueleto Dançarino": "esqueleto-dancarino",
 "Goblin Estagiário": "goblin-estagiario",
 "Kraken de Banheira": "kraken-de-banheira",
 "Lesma de Meia Usada": "lesma-de-meia-usada",
 "Morcego Insone": "morcego-insone",
 "Pé de Coelho": "pe-de-coelho",
 "Sapo Fofoqueiro": "sapo-fofoqueiro",
 "Torta na Cara": "torta-na-cara",
 "Vampiro Vegano": "vampiro-vegano"
};
const SALAS = ["biblioteca","corredor","covil","cozinha","cripta","esgoto","tesouraria"];
const A = G.Arte, antes = A.ilustracao;
A.pintura = c => c && CARTAS[c.nome] ? BASE + 'img/cartas/' + CARTAS[c.nome] + '.webp?v=' + V : '';
A.salaPintada = t => SALAS.includes(t) ? BASE + 'img/salas/' + t + '.webp?v=' + V : '';
A.ilustracao = c => A.pintura(c) || antes(c);
// baixa as imagens aos poucos, para a carta não aparecer vazia no meio da partida
A.baixarPinturas = () => {
  const L = [...SALAS.map(A.salaPintada), ...Object.keys(CARTAS).map(nome => A.pintura({ nome }))]; let i = 0;
  const vai = () => { if (i >= L.length) return; const im = new Image(); im.onload = im.onerror = vai; im.src = L[i++]; };
  for (let k = 0; k < 3; k++) vai();
};
})(typeof window !== 'undefined' ? window : globalThis);
